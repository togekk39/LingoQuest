import {
  exerciseAnswerKey,
  judgeAnswer,
  matchMessageFrame,
  type Answer,
  type AnswerKey,
  type LearningError,
} from '@lingoquest/contracts';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelExerciseStep } from './travel-content';

type Comparison = (key: string) => string;

// A diagnostic substitution must recover a whole reviewed message, never just a keyword.
// Una sustitución diagnóstica debe recuperar un mensaje completo revisado, nunca solo una palabra.
const repairs: Partial<Record<LearningError, Comparison>> = {
  indirect_order: (key) =>
    key
      .replace(
        /\b(when|what time|which (?:exit|platform)|what platform|where) (?:does|do) (the (?:bus|train|coach)) (?:leave|depart)\b/g,
        '$1 $2 leaves',
      )
      .replace(
        /\b(whether|if|where) is (the (?:lift|(?:north |south )?entrance|bus stop))\b/g,
        '$1 $2 is',
      )
      .replace(/\b(whether|if) does (the lift) work\b/g, '$1 $2 works')
      .replace(/\bwhich exit should we use\b/g, 'which exit we should use'),
  transport_passive: (key) =>
    key
      .replace(/\b(service|tube) (?:are|am|be) suspended\b/g, '$1 is suspended')
      .replace(/\b(service|tube) is (?:suspend|suspending)\b/g, '$1 is suspended')
      .replace(/\b(service|tube) suspended between\b/g, '$1 is suspended between'),
  transport_verb: (key) =>
    key
      .replace(/\b(bus|train|coach) (?:leave|depart)\b/g, '$1 leaves')
      .replace(/\blift work\b/g, 'lift works')
      .replace(/\b(bus|train|lift|entrance|path|station|there) (?:are|am)\b/g, '$1 is')
      .replace(/\bwe (arrive|leave|get|take|use)s\b/g, 'we $1')
      .replace(/\bwe misses\b/g, 'we miss'),
  will_base: (key) =>
    key
      .replace(/\bwill (walk|take|arrive|call|leave|catch|go|expect)(?:s|ing|ed)\b/g, 'will $1')
      .replace(/\bwill (?:to )?(tak|leav|arriv)ing\b/g, 'will $1e')
      .replace(/\bwill to (walk|take|arrive|call|leave|catch|go|expect)\b/g, 'will $1'),
  transport_link: (key) =>
    key.replace(
      /\b(if|when|because|in case) (we|the (?:bus|train|path|station)) will (be |(?=arrive|leave|get|miss|take))/g,
      (_, link, subject, be) => link + ' ' + subject + (be ? ' is ' : ' '),
    ),
};

// In an optional embedded question, retain form evidence only for the requested subject.
// En una pregunta indirecta opcional, conserva evidencia de forma solo para el sujeto solicitado.
export function demonstratesTransportFragment(exercise: AnswerKey, text: string) {
  const actual = exerciseAnswerKey(exercise, text);
  return exercise.acceptedAnswers.some((model) => {
    const expected = exerciseAnswerKey(exercise, model);
    return (
      actual === expected ||
      Object.values(repairs).some((repair) => repair('when ' + actual) === 'when ' + expected)
    );
  });
}

const links = (key: string) => key.replace(/\b(?:if|when|in case|because)\b/g, '<link>');
const clock =
  /\bat (?:[0-2]?\d:[0-5]\d|(?:a )?quarter (?:to|past) (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)|half past (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?: (?:oh |twenty |thirty |forty |fifty )?(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty))?)(?: ?[ap]\.?m)?\b/g;
const times: Comparison = (key) => key.replace(clock, 'at <time>');
const risk =
  /\b(?:the (?:bus|train|path|station|coach) is (?:full|closed|late|delayed|open|empty)|we miss the (?:bus|train)|there is another delay)\b/g;
const action =
  /\b(?:walk|go on foot|(?:take|catch) (?:a |the )?(?:bus|train|taxi|coach|map)|leave early|wait)\b/g;
const vehicle = /\bthe (?:next )?(?:replacement )?(?:bus|train|coach|tram|tube)\b/g;
function access(key: string) {
  return key
    .replace(/\b(?:exit|platform|entrance) \d+\b/g, '<access>')
    .replace(/\b(?:north|south|east|west) (?:entrance|exit)\b/g, '<entrance>')
    .replace(/\blift is (?:closed|working|not working|open|out of order)\b/g, 'lift is <status>')
    .replace(/\b(?:lift|escalator)\b/g, '<lift>')
    .replace(/\b(which|what) (?:platform|exit|entrance)\b/g, '$1 <place>');
}
function facts(key: string) {
  return key
    .replace(
      /\bbetween [a-z]+(?: [a-z]+)? and [a-z]+(?: [a-z]+)? (?=(?:please )?leave platform)/g,
      '<section> ',
    )
    .replace(risk, '<reason>')
    .replace(action, '<action>')
    .replace(vehicle, '<vehicle>')
    .replace(/\b(?:we )?(?:arrive|leave|get there)\b/g, '<event>')
    .replace(/\bcall (?:the office|sam|luz|robin|ellis|you|me)\b/g, 'call <person>');
}
function certainty(key: string) {
  return times(key)
    .replace(
      /\b(train|bus) (?:will (?:definitely )?|may |might |is guaranteed to |is confirmed to |definitely )?(?:run|leave|depart)s? at <time>/g,
      '$1 <prediction>',
    )
    .replace(
      /\bthe train time is (?:only an estimate|not confirmed|confirmed|guaranteed)\b/g,
      '<estimate>',
    )
    .replace(/\b(?:expect to arrive|will arrive|arrive|should arrive) at <time>/g, '<arrival>');
}
const factsByError: Partial<Record<LearningError, Comparison>> = {
  transport_access: access,
  transport_clock: times,
  transport_certainty: certainty,
  transport_trigger: (key) => key.replace(risk, '<condition>').replace(action, '<action>'),
  transport_fact: facts,
};

function diagnosis(
  step: TravelExerciseStep,
  text: string,
  branch?: number,
): LearningError | undefined {
  const { exercise } = step;
  const checks = (error: LearningError) => !!step.errorTargets?.[error]?.length;
  const phrase = (s: string) => exerciseAnswerKey({ ...exercise, messageFrames: undefined }, s);
  const key = phrase(text);
  if (!key || /[<>]/.test(key)) return;
  const source = exercise.messageFrames ?? [[exercise.acceptedAnswers]];
  const frames = (branch === undefined ? source : source.slice(branch, branch + 1)).map((frame) =>
    frame.map((slot) => [...new Set(slot.map(phrase))]),
  );
  const alternatives = exercise.communicationOnly?.answers.map(phrase) ?? [];
  const matches = (candidate: string, compare: Comparison, allowAlternative = false) =>
    !!matchMessageFrame(compare(candidate), frames, compare) ||
    (allowAlternative && alternatives.some((model) => compare(model) === compare(candidate)));
  const errors = Object.keys(factsByError) as LearningError[];
  const factError = (candidate: string, allowAlternative: boolean) => {
    for (const error of errors) {
      if (!checks(error)) continue;
      const compare = factsByError[error]!;
      if (compare(candidate) !== candidate && matches(candidate, compare, allowAlternative))
        return error;
    }
    // An action and its arrival can both be wrong in one fallback.
    // Una alternativa puede tener tanto la acción como la hora incorrectas.
    if (
      checks('transport_trigger') &&
      matches(candidate, (s) => times(factsByError.transport_trigger!(s)))
    )
      return 'transport_trigger';
    if (checks('transport_fact') && matches(candidate, (s) => times(facts(s))))
      return 'transport_fact';
    return undefined;
  };
  for (const [name, repair] of Object.entries(repairs)) {
    const error = name as LearningError;
    if (!checks(error)) continue;
    const repaired = repair(key);
    if (repaired !== key && (matches(repaired, (s) => s) || factError(repaired, false)))
      return error;
  }
  if (checks('transport_link') && matches(key, links)) return 'transport_link';
  const problem = factError(key, true);
  if (problem) return problem;
  if (checks('transport_certainty') && checks('indirect_order')) {
    const parts =
      /^the (bus|train) leaves at (\d\d:\d\d) the (train|bus) (?:will (?:leave|run)|leaves|is confirmed) at <time>$/.exec(
        key.replace(clock, (token, offset) =>
          offset + token.length === key.length ? 'at <time>' : token,
        ),
      );
    if (
      parts &&
      frames[0][0].some(
        (model) =>
          model.startsWith('the ' + parts[1] + ' leaves at ' + parts[2] + ' ') &&
          model.endsWith('the ' + parts[3] + ' leaves'),
      )
    )
      return 'transport_certainty';
  }
  if (checks('transport_relay')) {
    for (const frame of frames) {
      for (let i = 0; i < frame.length; i++) {
        if (matchMessageFrame(key, [frame.slice(0, i), frame.filter((_, j) => j !== i)], (s) => s))
          return 'transport_relay';
      }
    }
  }
  return undefined;
}

export function assessTransport(
  step: TravelExerciseStep,
  answer: Answer,
  branch?: number,
): ScenarioVerdict {
  const { exercise } = step;
  const text = answer.text ?? '';
  let outcome = judgeAnswer(exercise, answer);
  let error: LearningError | undefined;
  if (
    branch !== undefined &&
    outcome === 'target' &&
    exerciseAnswerKey(exercise, text) !== 'frame:' + branch
  ) {
    outcome = 'incorrect';
    error = 'transport_trigger';
  } else if (outcome === 'incorrect') {
    error = diagnosis(step, text, branch);
    if (!error) outcome = 'ungradable';
  }
  const feedbackEs =
    outcome === 'communication_only'
      ? exercise.communicationOnly?.feedbackEs
      : outcome === 'ungradable'
        ? 'No pude comprobar el mensaje completo. Vuelve a intentarlo con los datos de la consigna. ' +
          exercise.feedbackEs
        : undefined;
  return { outcome, error, feedbackEs, targets: rpgAnswerTargets(step, answer, outcome, error) };
}
