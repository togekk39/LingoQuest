import {
  canonicalStringify,
  inquiryTurns,
  type FollowupDefinition,
  type FollowupState,
  type FollowupTurn,
} from '@lingoquest/course-pack';
import type { Answer } from '@lingoquest/contracts';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { assessTimeline } from './timeline-assessment';

const sequence: FollowupTurn[][] = [
  ['howLong', 'throat', 'head', 'timeline', 'quote', 'entry'],
  [...inquiryTurns, 'clarify', 'pattern', 'activity', 'report'],
  ['booking', 'notice', 'check'],
  ['confusion', 'correct', 'relay', 'condition', 'inform', 'message'],
  ['incident', 'fault', 'shutdown', 'service', 'collection', 'sample', 'ticket'],
];
export const inquiry = (turn?: FollowupTurn): turn is (typeof inquiryTurns)[number] =>
  inquiryTurns.some((t) => turn === t);
export const learned = (state: FollowupState, turn: FollowupTurn) =>
  state.history.some((h) => h.turn === turn);
const same = (a: unknown, b: unknown) => canonicalStringify(a) === canonicalStringify(b);
export function beginFollowup(
  def: FollowupDefinition,
  mission: TravelMission,
  saved?: FollowupState,
  study = false,
): FollowupState {
  const first = mission.steps.find((s) => s.type === 'exercise' && s.followupTurn);
  const turn = first?.type === 'exercise' ? first.followupTurn : undefined;
  if (!study && saved && !saved.snapshot) return saved;
  const brief = study && turn === 'confusion';
  return {
    version: def.version,
    date: def.date,
    snapshot: study,
    subject: turn === 'incident' ? 'camera' : 'Noah',
    speaker: turn === 'booking' ? 'Aisha' : turn === 'incident' ? 'Sam' : 'Noah',
    history: [],
    asked: [],
    continuous: 'unknown',
    callIfMissing: 'unknown',
    sampleOptional: 'unknown',
    corrected: false,
    informed: false,
    checkInChanged: brief ? 'yes' : 'unknown',
    ...(brief && { original: def.original, current: def.update }),
  };
}
function eligible(state: FollowupState, turn: FollowupTurn) {
  const index = sequence.findIndex((group) => group.includes(turn));
  if (index < 0 || learned(state, turn)) return false;
  if (!state.snapshot && index > 0 && !learned(state, sequence[index - 1].at(-1)!)) return false;
  if (inquiry(turn)) return true;
  const group = sequence[index];
  return group.slice(0, group.indexOf(turn)).every((t) => learned(state, t));
}

export function evaluateFollowup(
  def: FollowupDefinition,
  previous: FollowupState | undefined,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; state?: FollowupState } {
  const turn = step.followupTurn;
  const blocked = {
    verdict: {
      outcome: 'ungradable' as const,
      targets: [],
      feedbackEs: 'Comprueba los datos pendientes en tu libreta antes de dar este paso.',
    },
  };
  if (
    !turn ||
    !previous ||
    previous.snapshot !== study ||
    previous.version !== def.version ||
    previous.date !== def.date ||
    !eligible(previous, turn)
  )
    return blocked;
  const source = def.accounts[turn as keyof typeof def.accounts];
  if (source && source !== (step.audio ?? step.exercise.passage)) return blocked;
  const state = { ...previous };
  if (
    (state.throat && !same(def.throat, state.throat)) ||
    (state.head && !same(def.head, state.head)) ||
    (state.cough && !same(def.cough, state.cough)) ||
    (state.camera && !same(def.camera, state.camera)) ||
    (state.original && !same(def.original, state.original)) ||
    (state.current && !same(def.update, state.current)) ||
    (state.service && !same(def.service, state.service)) ||
    (state.collection && !same(def.collection, state.collection))
  )
    return blocked;
  const verdict = assessTimeline(step, answer);
  if (verdict.outcome !== 'target') return { verdict };
  const text = answer.text ?? step.exercise.options?.find((o) => o.id === answer.optionId)?.text;
  if (!text) return blocked;
  const reply = step.storyReply;
  if (['howLong', 'onset', 'frequency', 'clarify', 'check', 'condition', 'sample'].includes(turn)) {
    if (!reply || state.asked.includes(turn)) return blocked;
    state.asked = [...state.asked, turn];
  }
  if (sequence[3].includes(turn) && (!state.current || state.checkInChanged !== 'yes'))
    return blocked;
  const equipment = sequence[4].includes(turn);
  state.subject = equipment ? 'camera' : 'Noah';
  const from = step.audio
    ? turn === 'booking'
      ? 'Aisha'
      : turn === 'service'
        ? 'Support'
        : 'Noah'
    : step.exercise.passage
      ? turn === 'notice'
        ? 'Aisha'
        : turn === 'collection'
          ? 'Support'
          : 'log'
      : 'traveler';
  state.speaker = reply?.speaker ?? from;
  state.history = [
    ...state.history,
    { turn, source: from, text, ...(reply && { reply: reply.line.en }) },
  ];
  switch (turn) {
    case 'throat':
      state.throat = def.throat;
      break;
    case 'head':
      state.head = def.head;
      break;
    case 'timeline':
      if (!state.head || !state.throat) return blocked;
      break;
    case 'clarify':
      if (reply?.speaker !== 'Noah') return blocked;
      state.continuous = 'no';
      break;
    case 'pattern':
      if (state.continuous !== 'no') return blocked;
      state.cough = def.cough;
      break;
    case 'activity':
    case 'report':
      if (!state.cough) return blocked;
      break;
    case 'booking':
      state.original = def.original;
      break;
    case 'notice':
      if (!state.original) return blocked;
      state.current = def.update;
      state.checkInChanged = state.current.place === state.original.place ? 'no' : 'yes';
      break;
    case 'check':
      if (!state.current) return blocked;
      break;
    case 'confusion':
      state.misunderstanding = def.accounts.confusion;
      break;
    case 'correct':
      if (state.misunderstanding !== def.accounts.confusion) return blocked;
      state.corrected = true;
      break;
    case 'relay':
      if (!state.corrected) return blocked;
      break;
    case 'condition':
      if (reply?.speaker !== 'Aisha') return blocked;
      state.callIfMissing = 'yes';
      break;
    case 'inform':
      if (state.callIfMissing !== 'yes') return blocked;
      state.informed = true;
      break;
    case 'message':
      if (!state.informed || state.callIfMissing !== 'yes') return blocked;
      state.confirmation = text;
      break;
    case 'incident':
      if (!study && !state.confirmation) return blocked;
      state.camera = def.camera;
      break;
    case 'fault':
    case 'shutdown':
      if (!state.camera) return blocked;
      break;
    case 'service':
      state.service = def.service;
      state.sampleOptional = 'no';
      break;
    case 'collection':
      if (!state.service) return blocked;
      state.collection = def.collection;
      break;
    case 'sample':
      if (!state.collection) return blocked;
      break;
    case 'ticket':
      if (!state.collection || state.sampleOptional !== 'no' || !state.asked.includes('sample'))
        return blocked;
      state.transfer = text;
      break;
  }
  return { verdict, state };
}
