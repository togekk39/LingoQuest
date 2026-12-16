import type { Answer } from '@lingoquest/contracts';
import {
  canonicalStringify,
  type LodgingBranch,
  type LodgingDefinition,
  type LodgingState,
} from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import { assessLodging } from './lodging-assessment';
import { storyReplyIndex } from './transport';
import type { ScenarioVerdict } from './scenario';

const questions = ['repair', 'double', 'nights', 'fee'] as const;
const branches = ['here', 'nearby'] as const;
const same = (a: unknown, b: unknown) =>
  a !== undefined && b !== undefined && canonicalStringify(a) === canonicalStringify(b);
export function fitsBooking(def: LodgingDefinition, id: keyof LodgingDefinition['offers']) {
  const { booking, offers } = def;
  const room = offers[id];
  return (
    room.room === booking.room &&
    room.guests >= booking.guests &&
    room.nights === booking.nights &&
    room.price === booking.price &&
    room.available < booking.before
  );
}
function original(def: LodgingDefinition, state: LodgingState) {
  return (
    state.version === def.version &&
    same(state.timeline, def.timeline) &&
    same(state.booking, def.booking)
  );
}
function checked(def: LodgingDefinition, state: LodgingState) {
  return (
    state.unknown.length === 0 &&
    questions.every((q) => state.asked.includes(q) && state.confirmed[q] === def.inquiries[q])
  );
}
function options(def: LodgingDefinition) {
  return { offered: def.offers, feasible: branches.filter((id) => fitsBooking(def, id)) };
}
function agreement(
  def: LodgingDefinition,
  branch: LodgingBranch,
  accepted: string,
): NonNullable<LodgingState['agreement']> {
  const { commitment, pending } = def.counters[branch];
  return { branch, terms: def.offers[branch], accepted, commitment, pending, service: 'pending' };
}
export function beginLodging(
  def: LodgingDefinition,
  mission: TravelMission,
  saved?: LodgingState,
  study = false,
): LodgingState {
  const fresh: LodgingState = {
    version: def.version,
    timeline: def.timeline,
    booking: def.booking,
    asked: [],
    unknown: [...questions],
    confirmed: {},
  };
  const first = mission.steps.find((s) => s.type === 'exercise' && s.lodgingTurn);
  if (first?.type !== 'exercise' || first.lodgingTurn === 'account') return fresh;
  const prior = saved && original(def, saved) ? saved : fresh;
  if (first.lodgingTurn === 'ask')
    return {
      ...fresh,
      ...(prior.account ? { account: prior.account } : study ? { snapshot: true as const } : {}),
    };
  const inquiry = {
    ...fresh,
    asked: prior.asked,
    unknown: prior.unknown,
    confirmed: prior.confirmed,
    ...(prior.account && { account: prior.account }),
    ...(study && (!checked(def, prior) || !prior.account) && { snapshot: true as const }),
  };
  if (first.lodgingTurn === 'complain') return inquiry;
  const context = {
    ...inquiry,
    ...(prior.complaint && { complaint: prior.complaint }),
    ...(prior.offered && { offered: prior.offered, feasible: prior.feasible }),
  };
  if (first.lodgingTurn === 'select')
    return study && !context.offered ? { ...context, ...options(def), snapshot: true } : context;
  if (study && !prior.agreement) {
    // A practice agreement is a brief. Its inquiry log stays empty on direct entry.
    // El acuerdo de práctica es una ficha. Al entrar directamente, el historial de consultas queda vacío.
    const b = 'nearby';
    return {
      ...context,
      ...options(def),
      snapshot: true,
      proposal: b,
      counteroffer: def.counters[b],
      agreement: agreement(def, b, 'Caso de práctica'),
    };
  }
  const next = { ...prior };
  delete next.heardMessage;
  delete next.checkedReply;
  delete next.written;
  return next;
}

export function evaluateLodging(
  def: LodgingDefinition,
  previous: LodgingState | undefined,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; state?: LodgingState } {
  const retry = (
    feedbackEs = 'Revisa las condiciones y confirma los datos pendientes antes de continuar.',
  ) => ({ verdict: { outcome: 'ungradable' as const, feedbackEs, targets: [] } });
  if (!previous || !original(def, previous) || (!study && previous.snapshot)) return retry();
  const state = { ...previous };
  const turn = step.lodgingTurn,
    branch = state.proposal,
    snapshot = study && state.snapshot;
  if (step.lodgingBranch && step.lodgingBranch !== branch) return retry();
  const complete = checked(def, state) && !!state.account;
  const offered = same(state.offered, def.offers) && same(state.feasible, options(def).feasible);
  if (turn !== 'ask' && turn !== 'account' && !snapshot && !complete) return retry();
  if (branch) {
    const counter = def.counters[branch];
    const disclosed = state.details || state.agreement ? counter : { condition: counter.condition };
    if (!offered || !fitsBooking(def, branch) || !same(state.counteroffer, disclosed))
      return retry();
  }
  if (turn === 'message' || turn === 'reply' || turn === 'write') {
    const accepted = state.agreement;
    if (
      !branch ||
      !accepted ||
      !same(accepted, agreement(def, branch, accepted.accepted)) ||
      (!snapshot &&
        (!state.heardCounter || !state.details || !state.conditional || !state.complaint))
    )
      return retry();
  }
  const verdict = assessLodging(step, answer);
  const text = answer.text ?? '';
  if (verdict.outcome !== 'target') {
    if (turn === 'ask' && verdict.outcome === 'ungradable' && state.unknown.length)
      verdict.feedbackEs =
        'Consulta un solo dato pendiente. Modelo para practicar · ' +
        step.exercise.acceptedAnswers[questions.indexOf(state.unknown[0])];
    return { verdict };
  }
  const index = storyReplyIndex(step, text);
  if (step.storyReplies && index < 0) return retry();
  switch (turn) {
    case 'account':
      state.account = text;
      break;
    case 'ask': {
      const key = questions[index];
      if (!key || !state.unknown.includes(key) || state.asked.includes(key))
        return retry('Ese dato ya está confirmado. Haz otra pregunta.');
      if (step.storyReplies?.[index].line.en !== def.inquiries[key]) return retry();
      state.asked = [...state.asked, key];
      state.unknown = state.unknown.filter((k) => k !== key);
      state.confirmed = { ...state.confirmed, [key]: def.inquiries[key] };
      verdict.evidenceContext = key;
      break;
    }
    case 'complain':
      state.complaint = text;
      break;
    case 'offers':
      if (!state.complaint) return retry();
      Object.assign(state, options(def));
      break;
    case 'select': {
      const choice = branches[index];
      if (
        !choice ||
        !offered ||
        !state.feasible?.includes(choice) ||
        !fitsBooking(def, choice) ||
        state.agreement
      )
        return retry();
      state.proposal = choice;
      state.counteroffer = { condition: def.counters[choice].condition };
      verdict.evidenceContext = choice;
      break;
    }
    case 'counter':
      if (!branch) return retry();
      state.heardCounter = true;
      break;
    case 'details':
      if (!branch || !state.heardCounter) return retry();
      state.counteroffer = def.counters[branch];
      state.details = text;
      break;
    case 'condition':
      if (!state.details) return retry();
      state.conditional = text;
      break;
    case 'accept':
      if (!branch || !state.heardCounter || !state.details || !state.conditional || state.agreement)
        return retry();
      state.agreement = agreement(def, branch, text);
      break;
    case 'message':
      state.heardMessage = true;
      break;
    case 'reply':
      if (!state.heardMessage) return retry();
      state.checkedReply = true;
      break;
    case 'write':
      if (!state.heardMessage || !state.checkedReply || state.written) return retry();
      state.written = text;
      break;
    default:
      return retry();
  }
  return { state, verdict };
}
