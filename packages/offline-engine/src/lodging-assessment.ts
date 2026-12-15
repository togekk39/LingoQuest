import {
  exerciseAnswerKey,
  judgeAnswer,
  matchMessageFrame,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelExerciseStep } from './travel-content';
import { learningErrorFeedback } from './travel-learning';

type Change = (text: string) => string;
const fixes: Partial<Record<LearningError, Change>> = {
  past_be: (s) =>
    s
      .replace(/\b(i|maya|sam|luz|she|he) were\b/g, '$1 was')
      .replace(/\b(we|they|you) was\b/g, '$1 were'),
  ongoing_form: (s) =>
    s.replace(/\b(was|were) (unpack|read|check|wait|cross)(?:ed|s)?\b/g, '$1 $2ing'),
  interruption_form: (s) =>
    s
      .replace(/\b(notice|receive|call|report|arrive)(?:s)?\b/g, (v) => {
        const base = v.replace(/s$/, '');
        return base + (base.endsWith('e') ? 'd' : 'ed');
      })
      .replace(/\bsee\b/g, 'saw')
      .replace(/\bhear\b/g, 'heard')
      .replace(/\bring(?:s)?\b/g, 'rang'),
  time_clause: (s) =>
    s
      .replace(/\b(?:when while|while when) (i|we) (was|were)/g, 'while $1 $2')
      .replace(/\b(?:when while|while when) (i|we) (noticed|heard|saw)/g, 'when $1 $2'),
  possible_request: (s) =>
    s.replace(
      /\bwould it be possible (?:to )?(moving|move[ds]?|arranging|arrange[ds]?|sending|send[s]?|sent|getting|get)\b/g,
      (_, verb: string) =>
        'would it be possible to ' +
        (verb.startsWith('mov')
          ? 'move'
          : verb.startsWith('arrang')
            ? 'arrange'
            : verb.startsWith('get')
              ? 'get'
              : 'send'),
    ),
  could_request: (s) =>
    s.replace(
      /\bcould (we|you) (?:to )?(arrange[ds]?|arranging|move[ds]?|moving|send[s]?|sent|sending|confirm(?:s|ed|ing)?|check(?:s|ed|ing)?)\b/g,
      (_, subject: string, v: string) =>
        'could ' +
        subject +
        ' ' +
        (v.startsWith('arrang')
          ? 'arrange'
          : v.startsWith('mov')
            ? 'move'
            : v.startsWith('sen')
              ? 'send'
              : v.startsWith('check')
                ? 'check'
                : 'confirm'),
    ),
  room_condition: (s) =>
    s
      .replace(/\bif the price (?:will stay|stay)\b/g, 'if the price stays')
      .replace(/\bwe could (?:to )?(wait|walk|accept)(?:ed|ing|s)?\b/g, 'we could $1'),
  cohesive_reference: (s) =>
    s
      .replace(/\b(send|check) (them|him|her|these)\b/g, '$1 it')
      .replace(/\bconfirm (them|these|he|she)\b/g, 'confirm this'),
};
const clock =
  /\b(?:\d{1,2}:\d{2}|three(?: (?:ten|fifteen|twenty|thirty|forty(?: five)?|fifty))?|four|five|six|half past three|quarter to four)(?: ?[ap]\.?m)?\b/g;
const room = (s: string) =>
  s.replace(
    /\b(?:(?:a|the|another|one|two|2) )?(?:(?:single|double|twin|triple) )?rooms?\b/g,
    '<room>',
  );
const person = (s: string) =>
  s
    .replace(/\b(i|we|you|they|maya|deniz|sam|luz|she|he|reception)\b/g, '<person>')
    .replace(/\b(was|were)\b/g, '<be>');
const fees = (s: string) =>
  s.replace(
    /\b(at the original price|at a higher price|for free|for a refund|with (?:an? |no )?(?:extra |additional )?(?:fee|charge|refund)|there is (?:an?|no) extra fee|the price (?:stays the same|changes|increases))\b/g,
    '<fee>',
  );
const facts: Partial<Record<LearningError, Change>> = {
  incident_time: (s) => s.replace(clock, '<time>'),
  incident_person: person,
  incident_order: (s) => s.replace(/\b(when|while|before|after|until)\b/g, '<link>'),
  room_type: room,
  room_nights: (s) => s.replace(/\b(one|both|two|three|four|[1-9]) (?:nights?|days?)\b/g, '<stay>'),
  room_fee: fees,
  promise_owner: person,
  promise_deadline: (s) => s.replace(/\b(by|before|after) \d{1,2}:\d\d\b/g, 'by <time>'),
  room_offer: (s) =>
    s
      .replace(clock, '<time>')
      .replace(/\b(here|nearby|at (?:this|the other) hotel)\b/g, '<location>')
      .replace(/\b(wait in the lobby|walk there|wait here|walk to the hotel)\b/g, '<action>'),
  promise_status: (s) =>
    s
      .replace(
        /\b(is still pending|is pending|has been sent|is ready|has been resolved|is resolved|is complete|is completed|was sent|has arrived)\b/g,
        '<status>',
      )
      .replace(/\b(will be ready|is ready|was ready)\b/g, '<ready>'),
};

function diagnose(step: TravelExerciseStep, text: string): LearningError | undefined {
  const ex = step.exercise;
  const normalize = (s: string) => exerciseAnswerKey({ ...ex, messageFrames: undefined }, s);
  const key = normalize(text);
  if (!key || /[<>]/.test(key)) return;
  const frames = (
    ex.messageFrames ?? [[[...ex.acceptedAnswers, ...(ex.communicationOnly?.answers ?? [])]]]
  ).map((frame) => frame.map((slot) => slot.map(normalize)));
  const checks = (e: LearningError) => !!step.errorTargets?.[e]?.length;
  const matches = (s: string, compare: Change = (value) => value) =>
    !!matchMessageFrame(compare(s), frames, compare);
  const fact = (s: string) => {
    for (const [name, compare] of Object.entries(facts)) {
      const error = name as LearningError;
      if (checks(error) && compare(s) !== s && matches(s, compare)) return error;
    }
  };
  for (const [name, fix] of Object.entries(fixes)) {
    const error = name as LearningError;
    if (!checks(error)) continue;
    const fixed = fix(key);
    if (fixed !== key && (matches(fixed) || fact(fixed))) return error;
  }
  const error = fact(key);
  if (error) return error;
  if (
    checks('incident_order') &&
    /^(?:i noticed (?:the|a) leak (?:before|after) i (?:was unpacking|unpacked)|i was noticing (?:the|a) leak when i unpacked)$/.test(
      key,
    )
  )
    return 'incident_order';
  if (
    checks('promise_status') &&
    /\b(?:already (?:sent|stored|received)|has been (?:sent|repaired)|repair is (?:done|complete)|receipt (?:arrived|is ready)|room is ready now)\b/.test(
      key,
    )
  )
    return 'promise_status';
  if (
    checks('room_offer') &&
    /^(?:we (?:accept|prefer|agree)|if the price stays the same|could you (?:send|confirm)|we reported a leak|i am writing to confirm)/.test(
      key,
    )
  ) {
    if (
      checks('room_type') &&
      step.lodgingTurn &&
      /\b(?:single room|two rooms|twin room)\b/.test(key)
    )
      return 'room_type';
    if (
      checks('room_nights') &&
      step.lodgingTurn &&
      /\b(?:one night|two days|three nights)\b/.test(key)
    )
      return 'room_nights';
    if (
      checks('room_fee') &&
      step.lodgingTurn &&
      /\b(?:for free|refund|an extra fee|additional charge|free accommodation)\b/.test(key)
    )
      return 'room_fee';
    if (
      step.lodgingBranch === 'here'
        ? /\b(?:nearby|address and directions|walk there)\b/.test(key)
        : step.lodgingBranch === 'nearby' &&
          /\b(?:room here|store our bags|wait in the lobby)\b/.test(key)
    )
      return 'room_offer';
  }
  if (checks('room_promise')) {
    for (const frame of frames)
      for (let i = 0; i < frame.length; i++) {
        if (matchMessageFrame(key, [frame.filter((_, j) => j !== i)], (s) => s))
          return 'room_promise';
      }
  }
}

export function assessLodging(step: TravelExerciseStep, answer: Answer): ScenarioVerdict {
  const ex = step.exercise;
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  if (outcome === 'incorrect' || outcome === 'context_mismatch') {
    error = ex.options
      ? ex.learning?.optionErrors?.[answer.optionId ?? '']
      : diagnose(step, answer.text ?? '');
    if (!error) outcome = 'ungradable';
    else if (!ex.options) outcome = fixes[error] ? 'incorrect' : 'context_mismatch';
  }
  const feedbackEs = error
    ? learningErrorFeedback[error] + ' ' + ex.feedbackEs
    : outcome === 'ungradable'
      ? 'No pude verificar la respuesta completa. ' +
        ex.feedbackEs +
        ' Modelo para practicar · ' +
        ex.acceptedAnswers[0]
      : outcome === 'communication_only'
        ? ex.communicationOnly?.feedbackEs
        : undefined;
  return { outcome, error, feedbackEs, targets: rpgAnswerTargets(step, answer, outcome, error) };
}
