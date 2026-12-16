import { exercisePhraseKey, type Answer } from '@lingoquest/contracts';
import {
  canonicalStringify,
  type BriefingDefinition,
  type BriefingState,
} from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import { assessBriefing } from './briefing-assessment';
import type { ScenarioVerdict } from './scenario';
import { storyReplyIndex } from './transport';

const inquiries = ['sam', 'luz', 'guide'] as const;
export function routeVisitor(current: BriefingState['current'], ramp?: boolean) {
  if (!current) return { action: 'update' } as const;
  if (ramp === undefined) return { action: 'ask' } as const;
  return {
    action: 'route',
    place: ramp ? current.alternative : current.place,
    minute: current.minute,
    ...(ramp && { guide: 'inside' as const }),
  } as const;
}
const same = (a: unknown, b: unknown) => canonicalStringify(a) === canonicalStringify(b);
export function beginBriefing(
  def: BriefingDefinition,
  mission: TravelMission,
  saved?: BriefingState,
  study = false,
): BriefingState {
  const first = mission.steps.find((s) => s.type === 'exercise' && s.briefingTurn);
  const opening = first?.type === 'exercise' && first.briefingTurn === 'original';
  const fresh: BriefingState = {
    version: def.version,
    original: def.original,
    asked: [],
    known: {},
    routes: {},
    relay: {},
    audiences: {},
  };
  // A direct practice entry supplies only the current brief. Nobody has answered yet.
  // Al entrar a una práctica solo se entrega el aviso vigente. Nadie ha respondido todavía.
  if (study) return { ...fresh, snapshot: true, ...(!opening && { current: def.current }) };
  if (opening || !saved || saved.snapshot || !same(saved.original, def.original)) return fresh;
  return saved;
}
export function evaluateBriefing(
  def: BriefingDefinition,
  previous: BriefingState | undefined,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; state?: BriefingState } {
  const retry = (feedbackEs = 'Consulta primero el aviso vigente y los datos que faltan.') => ({
    verdict: { outcome: 'ungradable' as const, feedbackEs, targets: [] },
  });
  if (
    !previous ||
    previous.version !== def.version ||
    !!previous.snapshot !== study ||
    !same(previous.original, def.original) ||
    (previous.current && !same(previous.current, def.current))
  )
    return retry();
  const state = { ...previous },
    turn = step.briefingTurn;
  const text = answer.text ?? '';
  let verdict: ScenarioVerdict;
  const delivery = { text, acknowledged: true };
  if (turn !== 'original' && turn !== 'notice' && !state.current) return retry();
  if (
    (['sam', 'luz'] as const).some(
      (id) => state.known[id] !== undefined && state.known[id] !== def.profiles[id].ramp,
    )
  )
    return retry();
  if (turn === 'sam' || turn === 'luz') {
    const route = routeVisitor(state.current, state.known[turn]);
    if (route.action !== 'route' || state.routes[turn] || (state.known[turn] && !state.guide))
      return retry('Pregunta por la necesidad de la persona y confirma dónde espera la guía.');
    // Select the reviewed directions from the revealed need, even if the profiles change.
    // Elige las indicaciones revisadas según la necesidad revelada, aunque cambien los perfiles.
    const name = def.profiles[turn].name;
    const place = route.place === 'north' ? 'north gate' : 'main entrance';
    const key = (input: string) => exercisePhraseKey(step.exercise, input);
    const expected = new Set(
      ['use', 'go to'].map((verb) => key(name + ', ' + verb + ' the ' + place)),
    );
    const { exercise } = step;
    if (!exercise.contextMismatch || !step.answerEvidence?.length) return retry();
    const variants = [...exercise.acceptedAnswers, ...exercise.contextMismatch.answers];
    const acceptedAnswers = variants.filter((v) => expected.has(key(v)));
    if (!acceptedAnswers.length) return retry();
    verdict = assessBriefing(
      {
        ...step,
        exercise: {
          ...exercise,
          acceptedAnswers,
          contextMismatch: {
            ...exercise.contextMismatch,
            answers: variants.filter((v) => !expected.has(key(v))),
          },
        },
        answerEvidence: [{ ...step.answerEvidence[0], answers: acceptedAnswers }],
      },
      answer,
    );
    if (verdict.outcome === 'target') {
      state.routes = {
        ...state.routes,
        [turn]: { place: route.place, minute: route.minute, message: delivery },
      };
    }
  } else verdict = assessBriefing(step, answer);
  if (verdict.outcome !== 'target') return { verdict };
  switch (turn) {
    case 'original':
      if (state.read || step.exercise.passage !== def.original.notice) return retry();
      state.read = true;
      break;
    case 'notice':
      if (!state.read || state.current || step.audio !== def.current.notice) return retry();
      state.current = def.current;
      break;
    case 'ask': {
      const index = storyReplyIndex(step, text),
        q = inquiries[index];
      if (!q || state.asked.includes(q))
        return retry('Ese dato ya está confirmado. Consulta otro dato pendiente.');
      if (q === 'guide') state.guide = def.guide;
      else state.known = { ...state.known, [q]: def.profiles[q].ramp };
      state.asked = [...state.asked, q];
      verdict.evidenceContext = q;
      break;
    }
    case 'sam':
    case 'luz':
      break;
    case 'bring':
      if (!study && (!state.routes.sam || !state.routes.luz)) return retry();
      state.relay = { bring: text };
      break;
    case 'sequence':
      if (!state.relay.bring) return retry();
      state.relay = { ...state.relay, sequence: text };
      break;
    case 'ban':
      if (!state.relay.bring || !state.relay.sequence) return retry();
      state.relay = { ...state.relay, ban: text, acknowledged: true };
      break;
    case 'misunderstanding':
      if (!state.relay.acknowledged || step.audio !== def.misunderstanding) return retry();
      state.misunderstanding = def.misunderstanding;
      break;
    case 'correct':
      if (
        state.misunderstanding !== def.misunderstanding ||
        state.correction ||
        !state.relay.acknowledged
      )
        return retry();
      state.correction = delivery;
      break;
    case 'people':
    case 'coordinator':
      if ((!study && !state.correction) || state.audiences[turn]) return retry();
      state.audiences = { ...state.audiences, [turn]: delivery };
      break;
    case 'question':
      if (!state.audiences.people || !state.audiences.coordinator || step.audio !== def.question)
        return retry();
      state.question = def.question;
      break;
    case 'clarify':
      if (state.question !== def.question || state.clarification) return retry();
      state.clarification = delivery;
      break;
    case 'finalUpdate':
      if (!study && !state.clarification) return retry();
      state.finalUpdate = true;
      break;
    case 'compare':
      if (!state.finalUpdate) return retry();
      state.compared = true;
      break;
    case 'write':
      if (!state.finalUpdate || !state.compared || state.final) return retry();
      state.final = delivery;
      break;
    case 'workshop':
      if (!state.final) return retry();
      state.workshop = true;
      break;
    case 'transfer':
      if (!state.workshop || state.transfer) return retry();
      state.transfer = text;
      break;
    default:
      return retry();
  }
  return { verdict, state };
}
