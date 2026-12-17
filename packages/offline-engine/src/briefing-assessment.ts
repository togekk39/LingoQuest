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

// Each repair is tried once against the whole task. Never replace the saved submission.
// Cada corrección se prueba una vez contra la tarea completa. Se conserva el texto original.
const repairs: [LearningError, RegExp, string][] = [
  ['condition_agreement', /\byou needs\b/, 'you need'],
  ['condition_agreement', /\byou has\b/, 'you have'],
  ['condition_agreement', /\byou does not\b/, 'you do not'],
  [
    'reported_form',
    /\b(tell|ask|remind) to (jules|sam|luz|ana|ben|them|the group) to\b/,
    '$1 $2 to',
  ],
  [
    'reported_form',
    /\b(tell|ask|remind) (jules|sam|luz|ana|ben|them|the group) (bring|show|wait|check|leave|join|go)\b/,
    '$1 $2 to $3',
  ],
  ['reported_form', /\bto (bring|show|wait|check|leave|join)s\b/, 'to $1'],
  [
    'reported_negative',
    /\b(tell|ask|remind) (jules|sam|luz|ana|ben|them|the group) do not (enter|start)\b/,
    '$1 $2 not to $3',
  ],
  ['reported_negative', /\b(not to|to not) (enter|start)s\b/, '$1 $2'],
  ['reported_negative', /\bnot (enter|start)\b/, 'not to $1'],
];
const facts: [RegExp, string][] = [
  [/\bif you need the ramp\b/, 'unless you need the ramp'],
  [/\bunless you do not need the ramp\b/, 'unless you need the ramp'],
  [/\bif you do not need the ramp\b/, 'if you need the ramp'],
  [/\bif you need the ramp\b/, 'if you do not need the ramp'],
  [/\bunless you need the ramp\b/, 'if you need the ramp'],
  [/\bthe main entrance\b/, 'the north gate'],
  [/\bthe (north|south) gate\b/, 'the main entrance'],
  [/\bthe south gate\b/, 'the north gate'],
  [/\b(?:at|is) (?:\d{1,2}:\d{2}|one|three|four|five|six|seven|eight|nine|ten|noon)\b/, 'at two'],
  [
    /\benter the exhibition area before check in\b/,
    'do not enter the exhibition area before check in',
  ],
  [/\benter before check in\b/, 'not to enter before check in'],
  [/\bto enter before check in\b/, 'not to enter before check in'],
  [/\bafter\b/, 'before'],
  [/\bbefore\b/, 'after'],
  [
    /\bpeople who need the ramp should use the north gate\b/,
    'people who do not need the ramp should use the north gate',
  ],
  [
    /\bpeople who do not need the ramp should use the main entrance\b/,
    'people who need the ramp should use the main entrance',
  ],
  [/\broom four\b/, 'room seven'],
  [/\broom seven\b/, 'room four'],
  [/\bto start before the coordinator\b/, 'not to start before the coordinator'],
  [/\bto not bring\b/, 'to bring'],
  [/\bnot to bring\b/, 'to bring'],
  [/\boutside\b/, 'inside'],
  [/\binside\b/, 'outside'],
  [/\b(sam|luz|ana|ben|them|the group)\b/, 'jules'],
  [/\b(?:sam|luz|ana|ben|jules)\b/, 'the group'],
  [/\b(?:sam|luz|ana|ben|jules)\b/, 'them'],
  [/\b(?:sam|luz|ana|ben|jules)\b/, 'sam'],
  [/\b(?:sam|luz|ana|ben|jules)\b/, 'luz'],
];
function diagnose(
  step: TravelExerciseStep,
  text: string,
  knownMismatch: boolean,
): LearningError | undefined {
  const ex = step.exercise;
  const key = exercisePhraseKey(ex, text);
  const fact = ex.learning?.errors?.find((e) =>
    step.errorTargets?.[e]?.some((t) => t.dimension === 'writing'),
  );
  if (knownMismatch) return fact;
  const normalize = (v: string) => exercisePhraseKey(ex, v);
  const recognizable = (s: string) =>
    ['target', 'communication_only'].includes(judgeAnswer(ex, { text: s }));
  for (const [error, pattern, replacement] of repairs) {
    if (!step.errorTargets?.[error] || !pattern.test(key)) continue;
    const candidate = key.replace(pattern, replacement);
    if (recognizable(candidate)) return error;
  }
  // The short reported ban can show a form error while leaving the timing unspecified.
  // La prohibición breve puede mostrar un error de forma aunque falte indicar el momento.
  if (step.briefingTurn === 'ban' && /^(tell|remind|ask) jules do not enter$/.test(key))
    return 'reported_negative';
  if (!fact) return;
  // Test one change against the complete reviewed message, including the current scenario.
  // Prueba un solo cambio contra el mensaje completo del caso actual.
  if (ex.skillId === 'pattern.cairo.negative') {
    const polarity = /\bif you (do not )?(need|have)\b/g;
    const flip = (_: string, neg: string, verb: string) =>
      'if you ' + (neg ? '' : 'do not ') + verb;
    const clauses = [...key.matchAll(polarity)];
    if (clauses.length > 2) return;
    const flipped = key.replace(polarity, flip);
    if (
      flipped !== key &&
      (recognizable(flipped) ||
        ex.messageFrames?.some((frame) =>
          frame.some((slot) => slot.some((clause) => normalize(clause) === flipped)),
        ))
    )
      return 'route_condition';
    for (const clause of clauses) {
      const candidate =
        key.slice(0, clause.index) +
        flip(clause[0], clause[1], clause[2]) +
        key.slice(clause.index + clause[0].length);
      if (recognizable(candidate)) return 'route_condition';
    }
    if (recognizable(key.replace('the north gate', 'the south gate'))) return 'route_condition';
  }
  if (step.errorTargets?.relay_recipient && step.errorTargets.relay_order) {
    const recipient = normalize(ex.acceptedAnswers[0]).match(
      /^(?:remind|tell) (.+?) (?:not )?to /,
    )?.[1];
    if (
      recipient &&
      recognizable(
        key.replace(
          /^(?:(tell|remind|ask) )?(?:jules|sam|ana|luz|ben|them|the group)\b/,
          (_, verb: string) => (verb ? verb + ' ' : '') + recipient,
        ),
      )
    )
      return 'relay_recipient';
    if (step.errorTargets?.relay_prohibition) {
      const negative = key
        .replace(/^(tell|ask|remind) (.+?) to (enter|start)\b/, '$1 $2 not to $3')
        .replace(
          /^(?:(jules|sam|luz|ben|ana) )?(enter|start)\b/,
          (_, who: string, verb: string) => (who ? who + ' ' : '') + 'do not ' + verb,
        );
      if (negative !== key && recognizable(negative)) return 'relay_prohibition';
      if (
        recognizable(key.replace(/\bafter\b/, 'before')) ||
        recognizable(key.replace('check in before entering', 'enter before check in'))
      )
        return 'relay_order';
      if (
        ex.messageFrames?.some((frame) =>
          matchMessageFrame(negative, [frame.slice(0, -1)], normalize),
        )
      )
        return 'briefing_detail';
    }
    if (
      ex.messageFrames?.some(
        (frame) =>
          frame.length > 1 &&
          frame.some((_, i) =>
            matchMessageFrame(key, [frame.filter((_, j) => i !== j)], normalize),
          ),
      )
    )
      return 'briefing_detail';
    return;
  }
  for (const [pattern, replacement] of facts) {
    const candidate = key.replace(pattern, replacement);
    if (candidate !== key && recognizable(candidate)) return fact;
  }
  if (ex.messageFrames) {
    for (const frame of ex.messageFrames) {
      if (frame.length < 2) continue;
      for (let i = 0; i < frame.length; i++) {
        if (matchMessageFrame(key, [frame.filter((_, j) => i !== j)], normalize, true)) return fact;
      }
    }
  }
}
export function assessBriefing(step: TravelExerciseStep, answer: Answer): ScenarioVerdict {
  const ex = step.exercise;
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  if (outcome === 'incorrect' || outcome === 'context_mismatch') {
    error = ex.options
      ? ex.learning?.optionErrors?.[answer.optionId ?? '']
      : diagnose(step, answer.text ?? '', outcome === 'context_mismatch');
    if (!error) outcome = 'ungradable';
    else if (!ex.options)
      outcome = step.errorTargets?.[error]?.some((t) => t.dimension === 'grammar_production')
        ? 'incorrect'
        : 'context_mismatch';
  }
  const feedbackEs = error
    ? learningErrorFeedback[error] + ' ' + ex.feedbackEs
    : outcome === 'communication_only'
      ? ex.communicationOnly?.feedbackEs
      : outcome === 'ungradable' && !ex.ungradable
        ? 'No pude verificar el mensaje completo. Afirma los datos y reserva las preguntas para aclarar dudas. ' +
          ex.feedbackEs +
          ' Modelo para practicar · ' +
          ex.acceptedAnswers[0]
        : undefined;
  return { outcome, error, feedbackEs, targets: rpgAnswerTargets(step, answer, outcome, error) };
}
