import {
  riskInquiries,
  type RiskSource,
  type RiskTurn,
  type RiskState,
} from '@lingoquest/course-pack';
import { equivalentExerciseAnswer, type Answer, type LearningError } from '@lingoquest/contracts';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { assessRisk, riskFailure } from './risk-assessment';
import { storyReplyIndex } from './transport';

const turns: RiskTurn[][] = [
  ['forecast'],
  ['advisory', 'compare', 'closure', 'gusts', 'unknown', 'update'],
  ['sam', 'luz', 'follow', 'although', 'whereas', 'even'],
  [...riskInquiries, 'propose'],
  ['first', 'second', 'unless', 'precaution', 'request', 'dispatch'],
  ['brief', 'weigh', 'revise', 'defend', 'trigger', 'notify'],
  ['outlook', 'venue', 'askRoom', 'capacity', 'move', 'objection', 'amend', 'announce'],
];
export const isRiskInquiry = (t?: RiskTurn): t is (typeof riskInquiries)[number] =>
  riskInquiries.some((r) => r === t);
export const learnedRisk = (state: RiskState, turn: RiskTurn) =>
  state.history.some((h) => h.turn === turn);
export function beginRisk(mission: TravelMission, previous?: RiskState, study = false): RiskState {
  if (previous && !study && !previous.snapshot) return previous;
  const decision = study && mission.id === 'sydney-decision';
  return {
    snapshot: study,
    original: 'Fotografiar la costa de Bondi después de las nueve.',
    history: [],
    writing: {},
    invitation: false,
    service: decision ? 'running' : 'unknown',
    ...(decision && { sailing: 'ten', proposed: 'shelter' }),
  };
}
function allowed(state: RiskState, t: RiskTurn) {
  const index = turns.findIndex((row) => row.includes(t));
  if (index < 0 || learnedRisk(state, t)) return false;
  if (
    !state.snapshot &&
    !turns
      .slice(0, index)
      .flat()
      .every((k) => learnedRisk(state, k))
  )
    return false;
  return (
    isRiskInquiry(t) ||
    turns[index].slice(0, turns[index].indexOf(t)).every((k) => learnedRisk(state, k))
  );
}
export function currentRiskSources(history: RiskSource[], at: string) {
  const effective = history.filter((s) => s.issued <= at && s.effective <= at);
  return effective.filter(
    (old) =>
      !effective.some(
        (s) =>
          (s.supersedes === old.id || (s.supersedes === 'check' && old.id === 'pending')) &&
          s.topic === old.topic &&
          s.place === old.place &&
          s.issued >= old.issued &&
          s.effective >= old.effective &&
          s.type === 'notice' &&
          (s.scope === old.scope || old.type === 'inquiry') &&
          ((s.author === 'Operador' && s.topic === 'service') ||
            (s.author === 'Parque' && s.topic === 'access') ||
            (s.author === 'Administración' && ['access', 'capacity'].includes(s.topic))),
      ),
  );
}
export function riskNotebook(state: RiskState, sources: RiskSource[]) {
  const ids = new Set(state.history.flatMap((h) => h.sources));
  return sources.filter((s) => ids.has(s.id));
}
const sailings = ['ten', 'eleven', 'noon'] as const;
export function riskChoices(state: RiskState, sources: RiskSource[]) {
  const facts = currentRiskSources(riskNotebook(state, sources), '2042-05-16T09:30');
  const has = (id: string) => facts.some((s) => s.id === id);
  const canWalk = has('path') && has('open') && has('group') && !has('detour');
  const canSail =
    state.service === 'running' &&
    state.sailing === 'ten' &&
    ((has('ten') && has('group')) || state.snapshot);
  return { canWalk, canSail };
}
export function riskModelIndex(state: RiskState, turn?: RiskTurn) {
  switch (turn) {
    case 'revise':
      return state.service === 'running' ? 0 : 1;
    case 'defend':
      return state.revised === 'postpone' ? 2 : 0;
    case 'notify':
      return state.agreed === 'postpone' ? 2 : 0;
    case 'objection':
      return state.eventPlan === 'postpone' ? 1 : 0;
    case 'announce':
      return state.eventFinal === 'postpone' ? 1 : 0;
    default:
      return 0;
  }
}
export function evaluateRisk(
  previous: RiskState | undefined,
  sources: RiskSource[],
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { state?: RiskState; verdict: ScenarioVerdict } {
  const t = step.riskTurn;
  const blocked = {
    verdict: {
      outcome: 'ungradable' as const,
      feedbackEs: 'Consulta primero las fuentes pendientes en la libreta.',
      targets: [],
    },
  };
  if (!previous || !t || study !== previous.snapshot || !allowed(previous, t)) return blocked;
  const verdict = assessRisk(step, answer);
  if (verdict.outcome !== 'target') return { verdict };
  const ex = step.exercise;
  const text = ex.options?.find((o) => o.id === answer.optionId)?.text ?? answer.text;
  if (!text) return blocked;
  const index = ex.acceptedAnswers.findIndex((a) => equivalentExerciseAnswer(ex, text, a));
  if (!ex.options && index < 0) return blocked;
  const replyIndex = storyReplyIndex(step, text);
  const reply = step.storyReplies?.[replyIndex] ?? step.storyReply;
  if (step.storyReplies && !reply) return blocked;
  const state: RiskState = { ...previous, history: [...previous.history] };
  const fail = (error: LearningError) => ({ verdict: riskFailure(step, answer, error) });
  if (t === 'dispatch') {
    if (!reply || !learnedRisk(state, 'request')) return blocked;
    state.sailing = sailings[replyIndex];
  }
  const learned = sources.filter(
    (s) => s.turn === t && (t !== 'dispatch' || s.id === state.sailing),
  );
  state.history.push({
    turn: t,
    answer: text,
    sources: learned.map((s) => s.id),
    ...(reply && { reply: reply.line.en }),
  });
  const choices = riskChoices(state, sources);
  switch (t) {
    case 'propose':
      state.proposed = (['ferry', 'shelter', 'postpone'] as const)[replyIndex];
      if (!state.proposed || (!study && state.proposed === 'shelter' && !choices.canWalk))
        return blocked;
      break;
    case 'dispatch': {
      const result = learned.find(
        (s) =>
          s.type === 'notice' &&
          s.author === 'Operador' &&
          s.topic === 'service' &&
          s.place === 'Circular Quay',
      );
      if (!result) return blocked;
      state.service =
        result.certainty === 'confirmed'
          ? 'running'
          : result.certainty === 'unavailable'
            ? 'suspended'
            : 'unknown';
      if (state.proposed === 'ferry' && state.service !== 'running') state.invalidated = 'ferry';
      break;
    }
    case 'brief':
      if (state.proposed === 'shelter' && !choices.canWalk) state.invalidated = 'shelter';
      break;
    case 'revise':
      if (!state.proposed || !state.sailing || !reply) return blocked;
      if (replyIndex === 0 && !choices.canSail)
        return fail(state.service === 'unknown' ? 'risk_inference' : 'risk_superseded');
      state.revised = replyIndex === 0 ? 'ferry' : 'postpone';
      state.objection = reply.line.en;
      break;
    case 'defend':
      if (!state.objection || !state.revised) return blocked;
      if (index < 2 !== (state.revised === 'ferry')) return fail('risk_counter');
      state.defense = text;
      break;
    case 'trigger':
      if (!state.defense || !state.revised || !reply) return blocked;
      state.trigger = text;
      state.agreed = state.revised;
      break;
    case 'notify':
      if (!state.agreed || !state.trigger || !reply) return blocked;
      if (index < 2 !== (state.agreed === 'ferry')) return fail('risk_alternative');
      state.handover = text;
      break;
    case 'move':
      if (!learnedRisk(state, 'askRoom') || !reply) return blocked;
      state.eventPlan = replyIndex === 0 ? 'sessions' : 'postpone';
      break;
    case 'objection':
      if (!state.eventPlan || !reply) return blocked;
      if ((index === 0) !== (state.eventPlan === 'sessions')) return fail('risk_counter');
      break;
    case 'amend':
      if (!reply || !riskNotebook(state, sources).some((s) => s.id === 'single')) return blocked;
      state.eventFinal = replyIndex === 0 ? 'library' : 'postpone';
      break;
    case 'announce':
      if (!state.eventFinal || (!state.snapshot && !state.handover)) return blocked;
      if ((index === 0) !== (state.eventFinal === 'library')) return fail('risk_alternative');
      state.invitation = !study;
      break;
  }
  const branched = step.storyReplies || ['defend', 'notify', 'objection', 'announce'].includes(t);
  return { state, verdict: branched ? { ...verdict, model: ex.acceptedAnswers[index] } : verdict };
}
