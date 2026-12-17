import {
  exercisePhraseKey,
  judgeAnswer,
  matchMessageFrame,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import type { TravelExerciseStep } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import { learningErrorFeedback } from './travel-learning';

type Repair = [LearningError, RegExp, ...string[]];
const formRepairs: Repair[] = [
  ['since_for', /\bsince (?=(?:one|two|three|four|a few|a) (?:days?|hours?|weeks?)\b)/, 'for '],
  [
    'since_for',
    /\bfor (?=(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|last night|yesterday)\b)/,
    'since ',
  ],
  ['perfect_agreement', /\b(i|you|we|they|the cameras) has\b/, '$1 have'],
  ['perfect_agreement', /\b(he|she|noah|ben|ana|it|the camera) have\b/, '$1 has'],
  ['perfect_agreement', /\bhow long has you\b/, 'how long have you'],
  ['perfect_participle', /\b(?:have|'ve|has) have\b/, 'have had', 'has had'],
  ['perfect_participle', /\bi've have\b/, 'i have had'],
  ['perfect_participle', /\bhave you have\b/, 'have you had'],
  ['continuing_state', /\b(have|has) been having\b/, '$1 had'],
  ['continuing_state', /\b(i|you|they) have (?=a |this |the )/, '$1 have had '],
  ['continuing_state', /\b(he|she|noah|the camera|it) has (?=a |this |the )/, '$1 has had '],
  ['perfect_auxiliary', /\b(i|you|they|the cameras) (been|had)\b/, '$1 have $2'],
  ['perfect_auxiliary', /\b(he|she|it|noah|ana|ben|the camera) (been|had)\b/, '$1 has $2'],
  ['perfect_auxiliary', /\bi am (?=coughing|sleeping)/, 'i have been '],
  ['progressive_been', /\b(have|has|have you) (?=coughing|sleeping|feeling|shutting)/, '$1 been '],
  ['progressive_been', /\bi\x27ve (?=coughing|sleeping)/, 'i have been '],
  ['progressive_ing', /\bbeen (?:cough|coughed)\b/, 'been coughing'],
  ['progressive_ing', /\bbeen (?:sleep|slept)\b/, 'been sleeping'],
  ['progressive_ing', /\bbeen (?:shut|shuting)\b/, 'been shutting'],
  [
    'perfect_finished_time',
    /\b(?:yesterday|last night)\b/,
    'for two days',
    'since monday',
    'since tuesday',
    'since wednesday',
    'since friday',
  ],
  ['how_long', /^how long you have /, 'how long have you '],
  [
    'how_long',
    /^how long (?:do )?you (?:have |had )?/,
    'how long have you had ',
    'how long have you ',
  ],
  ['how_long', /^how long have you /, 'how long have you had '],
  ['question_order', /^how often you (?:do )?/, 'how often do you '],
  ['question_order', /^you did /, 'did you '],
  ['did_base', /^did you (coughed|slept)\b/, 'did you cough', 'did you sleep'],
  ['checkback_order', /\bshould (i|noah|he) to /, 'should $1 '],
  [
    'checkback_order',
    /\bshould (i|noah|he) (brings|bringing|takes|taking|calls|calling|uploads|uploading)\b/,
    'should $1 bring',
    'should $1 take',
    'should $1 call',
    'should $1 upload',
  ],
  ['reported_form', /\b(told|asked) you (bring|check)\b/, '$1 you to $2'],
];
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const facts: Repair[] = [
  ['timeline_subject', /\bshould noah (bring|take) his\b/, 'should i $1 my'],
  ['timeline_subject', /\bshould i (bring|take) my\b/, 'should noah $1 his'],
  ['timeline_time', /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/, ...days],
  [
    'timeline_time',
    /\b(?:a|one|two|three|four|five|six|seven|\d+) (?:day|week|hour|night)s?\b/,
    'one day',
    'two days',
    'three days',
    'four days',
  ],
  ['timeline_time', /\b(?:morning|afternoon|evening)\b/, 'morning', 'afternoon'],
  [
    'timeline_time',
    /\b(?:last night|yesterday|today|on (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/,
    'yesterday',
    'last night',
    ...days.map((d) => 'on ' + d),
  ],
  [
    'timeline_frequency',
    /\b(?:every night|all day|all the time|once|during the day|every day)\b/,
    'at night',
    'on and off',
    'on and off at night',
  ],
  ['timeline_status', /\b(?:no longer|not|never) /, ''],
  [
    'timeline_status',
    /\b(?:i|he|she|noah) coughed last night$/,
    'i have been coughing for two days',
  ],
  [
    'timeline_subject',
    /\b(?:i|you|noah|he|she|ana|ben|we|they|it) (?:have|has)\b/,
    'i have',
    'he has',
    'she has',
    'they have',
    'it has',
  ],
  [
    'timeline_subject',
    /\b(?:i|you|noah|he|she|ana|ben|they|aisha|it|sam|luz)\b/,
    'i',
    'you',
    'noah',
    'he',
    'ana',
    'ben',
    'aisha',
    'they',
    'it',
  ],
  ['timeline_subject', /\b(?:my|his|her|your)\b/, 'my', 'his', 'your'],
  [
    'followup_update',
    /\bcheck in at the front desk\b/,
    'check in at the east desk',
    'check in at the west desk',
  ],
  [
    'followup_place',
    /\b(?:front desk|east desk|west desk|support desk|studio|reception|north desk|south desk)\b/,
    'east desk',
    'front desk',
    'west desk',
    'studio',
    'support desk',
  ],
  [
    'followup_material',
    /\b(?:ticket is|pass is|file is|(?:symptom )?notes are)(?= missing\b)/,
    'ticket is',
    'pass is',
    'notes are',
  ],
  [
    'followup_material',
    /\b(?:pass|ticket|camera|file|recording sample|symptom notes|sample|notes|recording|document)\b/,
    'pass',
    'notes',
    'ticket',
    'recording sample',
    'sample',
    'recording',
    'file',
  ],
  ['followup_polarity', /\b(?:do not |not to )bring\b/, 'bring', 'to bring'],
  ['followup_polarity', /\bdo not (call|check in)\b/, '$1'],
  ['followup_condition', /\b(?:is|are) not (missing|too large)\b/, 'is $1', 'are $1'],
  ['followup_condition', /\btoo small\b/, 'too large'],
  ['followup_condition', /\bunless\b/, 'if'],
  ['followup_condition', /\bshould (i|noah|he) not /, 'should $1 '],
];

// Only a single change that recovers a complete frame can diagnose the original.
// Solo un cambio que recupera un marco completo permite diagnosticar el original.
function diagnose(step: TravelExerciseStep, raw: string): LearningError | undefined {
  const ex = step.exercise;
  const normalize = (text: string) => exercisePhraseKey(ex, text);
  const key = normalize(raw);
  if (!key) return;
  const frames = ex.messageFrames ?? ex.acceptedAnswers.map((text) => [[text]]);
  const normalized = frames.map((frame) => frame.map((slot) => slot.map(normalize)));
  const matches = (candidate: string) => !!matchMessageFrame(candidate, normalized, (s) => s, true);
  for (const [error, pattern, ...substitutions] of [...formRepairs, ...facts]) {
    if (!step.errorTargets?.[error]) continue;
    for (const m of key.matchAll(new RegExp(pattern, 'g'))) {
      for (const replacement of substitutions) {
        // Older frames may omit the article or relative date. Neither proves a different duration.
        // Los marcos anteriores pueden omitir el artículo o la fecha relativa sin que cambie el plazo.
        if (
          error === 'timeline_time' &&
          ((m[0] === 'a day' && replacement === 'one day') ||
            (m[0] === 'yesterday' &&
              replacement.startsWith('on ') &&
              /\bfor (?:a|one) day\b/.test(key)))
        )
          continue;
        // A fuller name for the same material can never prove a material error.
        // Un nombre más preciso del mismo objeto nunca demuestra un error de material.
        if (
          error === 'followup_material' &&
          ((/^symptom notes(?: are)?$/.test(m[0]) &&
            replacement === m[0].slice('symptom '.length)) ||
            (m[0] === 'recording sample' && replacement === 'sample'))
        )
          continue;
        const value = replacement.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? '');
        const candidate = key.slice(0, m.index) + value + key.slice(m.index + m[0].length);
        if (candidate !== key && matches(candidate)) return error;
      }
    }
  }
  if (
    step.errorTargets?.followup_condition &&
    /^(?:is that right|should i (?:call the front desk|upload the (?:recording )?sample)) *(?:\?)?$/.test(
      key,
    )
  )
    return 'followup_condition';
  if (
    step.errorTargets?.briefing_detail &&
    normalized.some(
      (frame) =>
        frame.length > 1 &&
        frame.some((_, i) =>
          matchMessageFrame(key, [frame.filter((_, n) => n !== i)], (s) => s, true),
        ),
    )
  )
    return 'briefing_detail';
}

export function assessTimeline(step: TravelExerciseStep, answer: Answer): ScenarioVerdict {
  const ex = step.exercise;
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  if (outcome === 'incorrect') {
    error = ex.options
      ? ex.learning?.optionErrors?.[answer.optionId ?? '']
      : diagnose(step, answer.text ?? '');
    if (!error) outcome = 'ungradable';
    else if (!ex.options)
      outcome = step.errorTargets?.[error]?.some((t) => t.dimension === 'grammar_production')
        ? 'incorrect'
        : 'context_mismatch';
  }
  const feedbackEs = error
    ? (outcome === 'context_mismatch' ? learningErrorFeedback[error] + ' ' : '') + ex.feedbackEs
    : outcome === 'communication_only'
      ? ex.communicationOnly?.feedbackEs
      : outcome === 'ungradable'
        ? 'No pude verificar la respuesta completa. Revisa quién habla, los datos y dónde termina cada pregunta. ' +
          ex.feedbackEs
        : undefined;
  return { outcome, error, feedbackEs, targets: rpgAnswerTargets(step, answer, outcome, error) };
}
