import { exerciseAnswerKey, type Answer } from '@lingoquest/contracts';
import { canonicalStringify, type MuseumDefinition, type Visit } from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { assessMuseum } from './museum-assessment';
import { storyReplyIndex } from './transport';

export const visitPracticeMessage = 'Caso de práctica';
const options = ['photos', 'workshop'] as const;
const questions = ['Nina', 'Alex', 'access', 'deadline'] as const;

export function feasibleVisit(program: MuseumDefinition, id: keyof MuseumDefinition['activities']) {
  const a = program.activities[id],
    g = program.group;
  return (
    a.places >= g.size &&
    (!g.stepFree || a.accessible) &&
    g.ready + a.walk <= a.start &&
    a.start + a.duration + a.walk <= g.deadline
  );
}

export function beginVisit(
  program: MuseumDefinition,
  mission: TravelMission,
  saved?: Visit,
  study = false,
): Visit {
  const { visitors, ...schedule } = program;
  const fresh: Visit = { program: schedule, starts: [], guesses: [], asked: [], interests: {} };
  const visit =
    saved && canonicalStringify(schedule) === canonicalStringify(saved.program)
      ? { ...saved }
      : fresh;
  const turns = mission.steps.flatMap((s) =>
    s.type === 'exercise' && s.visitTurn ? [s.visitTurn] : [],
  );
  if (turns.includes('guess')) return fresh;
  if (turns.includes('ask')) return { ...fresh, guesses: visit.guesses };
  if (turns.includes('recommend') || turns.includes('propose')) {
    delete visit.proposal;
    delete visit.decision;
    delete visit.tradeoff;
    delete visit.deferred;
    delete visit.sent;
    if (turns.includes('recommend')) {
      delete visit.original;
      delete visit.followUp;
    }
  }
  // Practice briefs never populate the interview log.
  // Los casos de práctica nunca completan el registro de preguntas.
  if (study && !visit.matched) visit.snapshot = true;
  if (study && turns.includes('send') && (!visit.original || !visit.decision)) {
    const v = visitors[0];
    visit.original ??= {
      visitor: v.name,
      activity: v.choice,
      reasons: v.reasons,
      message: visitPracticeMessage,
    };
    visit.proposal = visit.decision ?? options[1];
    visit.decision = visit.proposal;
    visit.deferred = options.find((id) => id !== visit.decision);
    visit.tradeoff = program.activities[visit.deferred!].title;
    visit.snapshot = true;
  }
  return visit;
}

export function evaluateVisit(
  program: MuseumDefinition,
  previous: Visit | undefined,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; visit?: Visit } {
  const retry = (feedbackEs: string) => ({
    verdict: { outcome: 'ungradable' as const, feedbackEs },
  });
  if (
    !previous ||
    canonicalStringify({ ...previous.program, visitors: program.visitors }) !==
      canonicalStringify(program)
  )
    return retry('Vuelve a abrir la visita para consultar el programa actualizado.');
  const visit = { ...previous },
    text = answer.text ?? '',
    turn = step.visitTurn;
  const original = visit.original;
  const guest = program.visitors.findIndex(
    (v) =>
      v.name === original?.visitor &&
      v.choice === original.activity &&
      canonicalStringify(v.reasons) === canonicalStringify(original.reasons),
  );
  const decision = options.findIndex((item) => item === visit.decision);
  const complete =
    questions.every((q) => visit.asked.includes(q)) &&
    program.visitors.every((v) => visit.interests[v.name] === v.interest) &&
    visit.access === program.group.stepFree &&
    visit.deadline === program.group.deadline;
  const snapshot = study && !!visit.snapshot;
  if ((turn === 'match' || (turn === 'recommend' && !snapshot)) && !complete)
    return retry('Pregunta por ambos intereses, el acceso y la hora de regreso.');
  if ((turn === 'follow' || turn === 'send') && guest < 0)
    return retry('Revisa la ficha del visitante y la recomendación inicial.');
  if (
    turn === 'send' &&
    (decision < 0 ||
      visit.proposal !== visit.decision ||
      visit.deferred !== options[1 - decision] ||
      visit.tradeoff !== program.activities[options[1 - decision]].title ||
      !feasibleVisit(program, options[decision]) ||
      (!snapshot && (!visit.matched || !complete || !visit.followUp)))
  )
    return retry('Confirma la decisión y la información del grupo antes de escribir.');
  const branch =
    turn === 'follow'
      ? guest
      : turn === 'confirm'
        ? options.findIndex((item) => item === visit.proposal)
        : turn === 'send'
          ? guest * 2 + decision
          : undefined;
  if (branch !== undefined && branch < 0) return retry('Revisa la propuesta del grupo.');
  const verdict = assessMuseum(step, answer, branch);
  if (turn === 'ask' && verdict.outcome === 'ungradable') {
    const pending = questions.findIndex((q) => !visit.asked.includes(q));
    if (pending >= 0)
      verdict.feedbackEs =
        'Pregunta por un dato pendiente. Por ejemplo · ' + step.exercise.acceptedAnswers[pending];
  }
  if (verdict.outcome !== 'target') return { verdict };
  const reply = storyReplyIndex(step, text);
  if (
    step.storyReplies &&
    (reply < 0 || exerciseAnswerKey(step.exercise, text) !== 'frame:' + reply)
  )
    return retry('Revisa la pregunta de la conversación.');
  switch (turn) {
    case 'guess':
      visit.guesses = [options[reply]];
      break;
    case 'artists':
      visit.guesses = [...visit.guesses, 'carving'];
      break;
    case 'ask': {
      if (reply >= questions.length) {
        const activity = (['workshop', 'photos', 'carving'] as const)[reply - questions.length];
        if (!activity || visit.starts.includes(activity))
          return retry('Consulta la hora en tus notas y pregunta por otro dato.');
        visit.starts = [...visit.starts, activity];
        verdict.evidenceContext = activity;
        break;
      }
      const key = questions[reply];
      if (visit.asked.includes(key))
        return retry('Ese dato ya está en tu libreta. Pregunta por uno pendiente.');
      visit.asked = [...visit.asked, key];
      if (key === 'access') visit.access = program.group.stepFree;
      else if (key === 'deadline') visit.deadline = program.group.deadline;
      else visit.interests = { ...visit.interests, [key]: program.visitors[reply].interest };
      verdict.evidenceContext = key;
      break;
    }
    case 'match':
      visit.matched = true;
      break;
    case 'recommend': {
      const v = program.visitors[reply];
      if (!snapshot && (!visit.matched || visit.interests[v.name] !== v.interest))
        return retry('Compara las respuestas con el folleto antes de recomendar.');
      visit.original = { visitor: v.name, activity: v.choice, reasons: v.reasons, message: text };
      break;
    }
    case 'follow':
      visit.followUp = text;
      break;
    case 'propose':
    case 'confirm': {
      const choice = options[reply];
      if (!feasibleVisit(program, choice))
        return {
          verdict: {
            outcome: 'context_mismatch',
            error: 'visit_constraint',
            targets: step.errorTargets?.visit_constraint,
            feedbackEs: 'Revisa cupo, hora y acceso.',
          },
        };
      if (turn === 'propose') visit.proposal = choice;
      else {
        visit.decision = choice;
        visit.deferred = options[1 - reply];
        visit.tradeoff = program.activities[visit.deferred].title;
      }
      break;
    }
    case 'send':
      visit.sent = text;
      break;
  }
  return { verdict, visit };
}
