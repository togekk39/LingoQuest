import { attemptSchema, exercisePhraseKey } from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';
import { assessRisk } from './risk-assessment';
import type { TravelExerciseStep } from './travel-content';

// Compare the actual wording within a shared answer frame.
// Se compara la redacción de cada respuesta dentro de un marco común.
export function copiedSydneyExample(
  prior: readonly LearningEvidence[],
  step: TravelExerciseStep,
  text: string,
  now: number,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  if (!step.exercise.projectEnglish) return false;
  const key = (s: string) => exercisePhraseKey(step.exercise, s).replace(/ \?$/, '');
  const actual = key(text);
  const copied = (source?: string) =>
    !!source &&
    (key(source) === actual || source.split(/[.!?]\s+|\n+/).some((s) => key(s) === actual));
  return prior.some((e) => {
    if (
      !/^australia:(20|21|22)$/.test(e.materialVersion) ||
      e.timestamp > now ||
      now - e.timestamp >= 86_400_000
    )
      return false;
    if (e.activity === 'introduced' && e.format === 'instruction')
      return e.teaches?.some(({ id, form }) => id.startsWith('lex.sydney-') && copied(form));
    if (e.activity !== 'answer' || e.contextId !== e.exerciseId) return false;
    const source = exercises.get(e.exerciseId);
    if (!source?.reviewedDigest || source.step.lessonId !== e.materialId) return false;
    // A recording alone does not establish that its transcript was displayed.
    // Escuchar la grabación no implica que se haya mostrado la transcripción.
    return (
      copied(source.step.exercise.passage) ||
      (e.aids.includes('transcript') && copied(source.step.transcript))
    );
  });
}

function candidate(event: LearningEvidence) {
  return (
    (event.materialVersion === 'australia:20' || event.materialVersion === 'australia:21') &&
    event.activity === 'answer' &&
    event.format === 'short_text' &&
    ['story', 'study', 'review', 'remediation'].includes(event.source) &&
    event.contextId === event.exerciseId &&
    !event.practiceKey &&
    !event.previousIdentity &&
    !event.languageOutcome &&
    /^sydney-(closure|unknown|gusts|update|first|propose|request|dispatch|defend|trigger|askRoom|capacity|objection|announce|precaution|unless)(-(guided|confirm|later))?$/.test(
      event.exerciseId,
    ) &&
    ((event.outcome === 'target' && !event.error) ||
      (event.outcome === 'ungradable' && !event.error) ||
      (event.outcome === 'context_mismatch' &&
        (event.error === 'risk_status' || event.error === 'risk_location')) ||
      (event.outcome === 'incorrect' && event.error === 'risk_first'))
  );
}
export function hasSydneyCorrections(state: OfflineState) {
  return state.unifiedLearning.evidence.some(candidate);
}

// Keep the original fingerprint, verdict, branch and history. Never award a retroactive pass.
// Se conservan envío, resultado, ruta e historial. No se otorgan aciertos retroactivos.
export function migrateSydneyEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  const evidence = state.unifiedLearning.evidence;
  for (const [index, event] of evidence.entries()) {
    if (!candidate(event) || !Object.hasOwn(state.attempts, event.id)) continue;
    const item = exercises.get(event.exerciseId);
    if (
      !item?.reviewedDigest ||
      (item.version !== 'australia:22' &&
        !(item.version === 'australia:21' && event.materialVersion === 'australia:20')) ||
      item.step.lessonId !== event.materialId ||
      !item.step.exercise.projectEnglish ||
      item.step.exercise.learning?.contextId !== event.contextId
    )
      continue;
    const { fingerprint, result } = state.attempts[event.id];
    if (
      result.outcome !== event.outcome ||
      result.errorType !== event.error ||
      result.correct !== (event.outcome === 'target')
    )
      continue;
    let input;
    try {
      input = attemptSchema.parse(JSON.parse(fingerprint));
    } catch {
      continue;
    }
    const text = input.answer.text;
    if (
      !text ||
      input.clientAttemptId !== event.id ||
      input.exerciseId !== event.exerciseId ||
      input.lessonId !== event.materialId ||
      JSON.stringify(input) !== fingerprint
    )
      continue;
    const name = event.exerciseId.split('-')[1];
    const from20 = event.materialVersion === 'australia:20';
    const originalId =
      from20 && name === 'capacity' ? 'pattern.sydney.move' : item.step.exercise.skillId;
    if (
      event.targets.some(
        (t) =>
          t.targetId !== originalId || !['writing', 'grammar_production'].includes(t.dimension),
      )
    )
      continue;
    const verdict = assessRisk(item.step, input.answer);
    const previousIdentity = {
      targets: event.targets,
      error: event.error,
      errors: event.errors,
      independent: event.independent,
      aids: event.aids,
    };
    if (event.outcome === 'target') {
      if (verdict.outcome !== 'target' || !event.targets.some((t) => t.dimension === 'writing'))
        continue;
      const targets = event.targets.flatMap((t) => {
        if (t.dimension === 'writing') return [{ ...t, targetId: item.step.exercise.skillId }];
        return !(from20 && name === 'askRoom') &&
          verdict.targets?.some((v) => v.dimension === t.dimension)
          ? [t]
          : [];
      });
      const copied =
        event.independent &&
        !event.aids.length &&
        copiedSydneyExample(evidence.slice(0, index), item.step, text, event.timestamp, exercises);
      if (
        !copied &&
        targets.length === event.targets.length &&
        originalId === item.step.exercise.skillId
      )
        continue;
      event.previousIdentity = previousIdentity;
      event.targets = targets;
      if (copied) {
        event.independent = false;
        event.aids = ['answer_shown'];
      }
      continue;
    }
    if (event.error) {
      if (
        event.targets.length !== 1 ||
        (event.error === 'risk_first'
          ? name !== 'first' ||
            event.targets[0].dimension !== 'grammar_production' ||
            verdict.outcome !== 'communication_only'
          : event.targets[0].dimension !== 'writing' || verdict.outcome !== 'target')
      )
        continue;
      event.previousIdentity = previousIdentity;
      event.targets = [];
      delete event.error;
      event.errors = [];
      event.languageOutcome = 'ungradable';
      event.independent = false;
    } else if (event.targets.length || verdict.outcome !== 'target') continue;

    const progress = state.chapterProgress?.australia;
    const path =
      event.source === 'story'
        ? progress?.travel
        : event.source === 'study'
          ? progress?.study
          : undefined;
    for (const active of [path?.active, ...Object.values(path?.paused ?? {})]) {
      if (
        !active ||
        active.finished ||
        active.token !== event.id ||
        active.stepId !== event.exerciseId ||
        active.answer.text !== text ||
        !active.result ||
        active.result.outcome !== result.outcome ||
        active.result.errorType !== result.errorType
      )
        continue;
      active.token = 'syd' + item.version.split(':')[1] + '-' + sha256Hex(fingerprint);
      active.retry = true;
      delete active.result;
    }
  }
}
