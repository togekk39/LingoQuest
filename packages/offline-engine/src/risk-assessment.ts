import {
  createPhraseNormalizer,
  exercisePhraseKey,
  judgeAnswer,
  matchMessageFrame,
  type LearningError,
  type Answer,
} from '@lingoquest/contracts';
import type { TravelExerciseStep } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import { learningErrorFeedback } from './travel-learning';

// Repair one local error within a reviewed construction. Never advance on a repair.
// Corrige un solo error en una estructura revisada. La corrección nunca permite avanzar.
type Repair = [LearningError, RegExp, ...string[]];
const repairs: Repair[] = [
  ['risk_source', /\b(?:sam|luz|mia|the guide)\b/, 'leo'],
  [
    'risk_status',
    /\bthe (group|team|class|crew) (?:is not tired|cannot participate|is unable to participate)\b/,
    'the $1 is tired',
  ],
  ['risk_status', /\b(remains|is still) (?:closed|open)\b/, '$1 open', '$1 closed'],
  ['risk_alternative', /\b(is|'s) suspended\b/, '$1 running'],
  ['risk_time', /\bbefore noon\b/, 'after noon'],
  ['risk_status', /\bstrong winds\b/, 'light winds'],
  ['risk_double', /\bbut /, ''],
  ['risk_first', /\bwill (?:be|is) (suspended|running|not running|not operating)\b/, 'is $1'],
  ['risk_first', /\bif (the (?:\w+ ){0,3}\w+) will (change|close|stop)\b/, 'if $1 $2s'],
  ['risk_first', /\bwe (would |will to )?(postpone|put off|take|check)\b/, 'we will $2'],
  ['risk_would', /\bwould to /, 'would '],
  ['risk_second', /\bif i (am|would be|will be) organizing/, 'if i were organizing'],
  ['risk_second', /\bi will check/, 'i would check'],
  [
    'risk_recommend',
    /\b(recommend|suggest) (?:to )?(take|use|postpone|book|put off)\b/,
    '$1 taking',
    '$1 using',
    '$1 postponing',
    '$1 booking',
    '$1 putting off',
  ],
  [
    'question_order',
    /\b(if|whether) is (the (?:\w+ ){0,5}\w+)(?= (?:still closed|running|operating)\b)/,
    '$1 $2 is',
  ],
  ['question_order', /\bdoes (the \w+) has\b/, 'does $1 have'],
  ['question_order', /\b(if|whether) does (the \w+) have\b/, '$1 $2 has'],
  [
    'risk_source',
    /\b(?:sam|luz|mia|leo|the operator|the radio|the guide|the forecast) (says|confirms)\b/,
    'the advisory $1',
    'the notice $1',
    'the bulletin $1',
    'the report $1',
  ],
  [
    'risk_probability',
    /\b(?:might be|may be|could be|is probably|is likely to be) closed\b/,
    'is closed',
  ],
  [
    'risk_probability',
    /\b(?:will definitely|will|must|are expected to|are certain to) (occur|hit)\b/,
    'could $1',
  ],
  ['risk_probability', /\bthere (?:will|will definitely|must) be gusts\b/, 'there might be gusts'],
  [
    'risk_status',
    /\b(?:is (?:probably )?open|is crowded|is safe|is not closed|has been (?:opened|closed)|is closed)\b/,
    'is closed',
    'is open',
  ],
  [
    'risk_scope',
    /\b(?:entire coastal route|whole trail|sheltered trail|sheltered route|exposed section|trail|park|bridge|beach|library|studio|garden)\b/,
    'exposed section',
    'sheltered trail',
    'bridge',
    'beach',
    'park',
    'library',
    'studio',
    'garden',
  ],
  [
    'risk_location',
    /\b(?:hall|studio|library|school|garden|park)\b/,
    'hall',
    'studio',
    'library',
    'school',
  ],
  ['risk_time', /\b(?:eleven|ten|noon|two|nine|three|midnight)\b/, 'eleven', 'ten', 'noon', 'two'],
  [
    'risk_unless',
    /\b(?:if|unless) (the (?:\w+ ){0,3}\w+) is (?:not )?suspended\b/,
    'unless $1 is suspended',
  ],
  ['risk_precaution', /\b(?:if|unless|when)\b/, 'in case'],
  ['risk_status', /\b(?:delayed|canceled|cancelled|crowded)\b/, 'suspended'],
  ['risk_reverse', /\bis (?:running|operating|not suspended)\b/, 'is suspended'],
  ['risk_reverse', /\b(?:we will not|we would not|we should not) /, 'we will ', 'we should '],
  [
    'risk_reverse',
    /\b(?:take it|take the (?:harbor )?ferry|cancel the (?:outing|trip|walk|workshop))\b/,
    'postpone the outing',
    'postpone the trip',
    'postpone the walk',
    'postpone the workshop',
  ],
  ['risk_reverse', /\bunless /, 'if '],
  [
    'risk_reverse',
    /\b(?:not recommend|not suggest|canceling)\b/,
    'recommend',
    'suggest',
    'postponing',
  ],
  ['risk_concession', /\b(?:although|even if|whereas)\b/, 'although', 'even if'],
  ['risk_contrast', /\b(?:although|even if)\b/, 'whereas'],
  [
    'risk_access',
    /\b(?:ten|six|five|eight|twelve|twenty|sixteen)\b/,
    'ten',
    'six',
    'five',
    'eight',
    'twelve',
    'twenty',
    'sixteen',
  ],
  [
    'risk_inference',
    /\b(?:is (?:definitely )?(?:not )?(?:running|operating)|has been cancel(?:l)?ed|is suspended|is confirmed)\b/,
    'might still be running',
    'has not been confirmed',
  ],
];
export const indirectQuestion = (text: string) => /\b(?:if|whether)\b/.test(text);

export function riskQuestionForm(id: string) {
  switch (id.replace(/-(guided|confirm|later)$/, '')) {
    case 'sydney-askRoom':
      return {
        prompt: 'Formula la pregunta con Does y have.',
        feedback: 'Usa Does, el sujeto y luego have sin la s final.',
      };
    case 'sydney-request':
      return {
        prompt: 'Pregunta con if o whether y la expresión is running.',
        feedback: 'Después de check if o check whether, escribe el sujeto y luego is running.',
      };
    case 'sydney-dispatch':
      return {
        prompt: 'Haz una pregunta directa con Is y running.',
        feedback: 'Empieza con Is, indica el horario y el servicio y termina con running?',
      };
    case 'sydney-follow':
      return {
        indirectOnly: true,
        prompt: 'Usa una pregunta indirecta con if o whether.',
        feedback: 'Después de if o whether, coloca el sujeto antes de is.',
      };
  }
}
// Keep the modal and connector of the requested construction in feedback and guided practice.
// Conserva el modal y el conector solicitados tanto en la corrección como en la práctica guiada.
export function riskCorrection(id: string, error: LearningError) {
  if (error === 'question_order') return riskQuestionForm(id)?.feedback;
  if (error !== 'risk_first') return;
  switch (id.replace(/-(guided|confirm|later)$/, '')) {
    case 'sydney-trigger':
      return 'Para esta condición futura usa el presente después de if y conserva we should en la recomendación.';
    case 'sydney-unless':
      return 'Para esta condición futura usa el presente después de unless y will en la consecuencia.';
    case 'sydney-precaution':
      return 'Usa el presente después de in case y will para la medida de precaución.';
  }
}

export function riskFailure(
  step: TravelExerciseStep,
  answer: Answer,
  error: LearningError,
): ScenarioVerdict {
  const grammar = step.errorTargets?.[error]?.some((t) => t.dimension === 'grammar_production');
  const outcome = grammar || step.exercise.options ? 'incorrect' : 'context_mismatch';
  return {
    outcome,
    error,
    feedbackEs:
      outcome === 'context_mismatch'
        ? learningErrorFeedback[error] + ' ' + step.exercise.feedbackEs
        : step.exercise.feedbackEs,
    targets: rpgAnswerTargets(step, answer, outcome, error),
  };
}
function diagnose(step: TravelExerciseStep, key: string): LearningError | undefined {
  const ex = step.exercise;
  const norm = createPhraseNormalizer(ex);
  // Keep authored sentence boundaries for the same attribution rules as grading.
  // Conserva los límites originales para aplicar las mismas reglas de atribución al evaluar.
  const frames = ex.messageFrames?.slice(0, ex.acceptedAnswers.length) ?? [];
  const matches = (text: string) =>
    !!matchMessageFrame(text, frames, norm, true, ex.messageDetails);
  const tests = (e: LearningError) => !!step.errorTargets?.[e];
  if (
    tests('risk_first') &&
    /^if the (?:harbou?r )?(?:ferry|train|bus|lift) will be suspended we will wait$/.test(key)
  )
    return 'risk_first';
  if (
    tests('risk_double') &&
    /^although the (?:exposed |sheltered |coastal )?(?:route|section|trail|path|bridge|park|garden|library|studio) is (?:open|closed) but we can (?:use|take) it$/.test(
      key,
    )
  )
    return 'risk_double';
  const proposals = frames.filter((f) => f.length === 4 && tests('risk_recommend'));
  const compact = (text: string) =>
    proposals.some((f) => matchMessageFrame(text, [f.slice(1, 3)], norm, true));
  if (compact(key)) return 'risk_evidence';
  if (
    step.id === 'sydney-revise' &&
    proposals.some((f) =>
      matchMessageFrame(
        key,
        [
          [
            f[0],
            f[1],
            ['taking', 'using'],
            ['the sheltered trail', 'the sheltered route', 'the sheltered path'],
            [
              'because it has seats',
              'because it has step free access',
              'because it has step-free access',
            ],
          ],
        ],
        norm,
        true,
      ),
    )
  )
    return 'risk_superseded';
  if (
    step.id === 'sydney-amend' &&
    /^(?:i (?:would )?suggest booking|we could (?:book|use)) the hall for (?:two|both) sessions$/.test(
      key,
    )
  )
    return 'risk_superseded';
  // Substitute one named service from the task and require the whole message to match.
  // Se cambia un servicio por otro de la tarea y se exige que coincida todo el mensaje.
  if (key.includes(' service') && (tests('risk_scope') || tests('risk_alternative'))) {
    const service = /\bthe (?:(?:harbor )?ferry|bus|train|lift) service\b/g;
    const choices = new Set(frames.flat(2).flatMap((phrase) => norm(phrase).match(service) ?? []));
    for (const m of key.matchAll(service)) {
      if (choices.has(m[0])) continue;
      for (const subject of choices) {
        if (matches(key.slice(0, m.index) + subject + key.slice(m.index + m[0].length)))
          return tests('risk_scope') ? 'risk_scope' : 'risk_alternative';
      }
    }
  }
  if (tests('risk_location')) {
    for (const place of key.matchAll(
      /\b(?:at|in|near|from) (?:sydney|wellington|tokyo|circular quay|bondi)\b/g,
    )) {
      if (
        matches(
          (key.slice(0, place.index) + key.slice(place.index + place[0].length))
            .replace(/ +/g, ' ')
            .trim(),
        )
      )
        return 'risk_location';
    }
  }
  if (
    tests('risk_time') &&
    /^gusts are expected at (ten|eleven|two|noon)$/.test(key) &&
    !matches(key.replace('are expected', 'may occur'))
  )
    return 'risk_time';
  if (tests('risk_status')) {
    const suffix = key.match(
      / (?:but |and )?(the (?:exposed section|sheltered trail|south entrance|ferry|bus|service|park|bridge|beach|lift|train)) (is (?:definitely )?open|is closed|is suspended|is running|is safe|has been cancelled)$/,
    );
    if (suffix) {
      const [, subject, status] = suffix;
      const prefix = key.slice(0, suffix.index).replace(/ \.$/, '');
      // Only diagnose a conflict with the same subject. Unrecognized additions stay neutral.
      // Solo se marca un conflicto con el mismo sujeto. Otros datos desconocidos quedan sin evaluar.
      if (
        matches(prefix) &&
        ((prefix.includes(subject + ' is closed') && status.endsWith('open')) ||
          (prefix.includes(subject + ' is open') && status === 'is closed') ||
          (prefix.includes(subject + ' is running') &&
            ['is suspended', 'has been cancelled'].includes(status)))
      )
        return 'risk_status';
    }
  }
  for (const [error, pattern, ...fixes] of repairs) {
    if (!tests(error)) continue;
    for (const m of key.matchAll(new RegExp(pattern, 'g'))) {
      for (const fix of fixes) {
        const replacement = fix.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? '');
        const repaired = key.slice(0, m.index) + replacement + key.slice(m.index + m[0].length);
        if (matches(repaired) || (error === 'risk_recommend' && compact(repaired))) return error;
      }
    }
  }
  for (const frame of frames) {
    if (frame.length < 2) continue;
    for (let n = 0; n < frame.length; n++) {
      if (frame[n].includes('')) continue;
      const start = frame[n - 1]?.includes('') ? n - 1 : n;
      const rest = [...frame.slice(0, start), ...frame.slice(n + 1)];
      if (!matchMessageFrame(key, [rest], norm, true, ex.messageDetails)) continue;
      if (tests('risk_counter') && n === 0) return 'risk_counter';
      if (tests('risk_trigger') && (n >= 2 || norm(frame[n][0]).startsWith('if ')))
        return 'risk_trigger';
      if (tests('risk_evidence')) return 'risk_evidence';
    }
    if (
      tests('risk_trigger') &&
      frame.length === 4 &&
      matchMessageFrame(key, [frame.slice(0, 2)], norm, true)
    )
      return 'risk_trigger';
  }
}
export function assessRisk(
  step: TravelExerciseStep,
  answer: Answer,
  form?: ReturnType<typeof riskQuestionForm>,
): ScenarioVerdict {
  const ex = step.exercise,
    raw = answer.text ?? '';
  let outcome = judgeAnswer(ex, answer);
  const norm = (s: string) => exercisePhraseKey(ex, s);
  if (outcome === 'target' && step.id.startsWith('sydney-notify')) {
    const parts = raw.trim().split(/\r?\n\s*\r?\n/);
    if (parts.length === 1) return riskFailure(step, answer, 'risk_paragraph');
    if (
      parts.length !== 2 ||
      !ex.messageFrames?.some(
        (f) =>
          matchMessageFrame(norm(parts[0]), [f.slice(0, 1)], norm) &&
          matchMessageFrame(norm(parts[1]), [f.slice(1)], norm),
      )
    )
      return riskFailure(step, answer, 'risk_grouping');
  }
  if (outcome === 'incorrect') {
    const error = ex.options
      ? ex.learning?.optionErrors?.[answer.optionId ?? '']
      : diagnose(step, norm(raw));
    if (error) return riskFailure(step, answer, error);
    outcome = 'ungradable';
  }
  const feedbackEs =
    outcome === 'ungradable'
      ? 'No pude verificar el mensaje completo. ' + ex.feedbackEs
      : outcome === 'communication_only'
        ? ex.communicationOnly?.feedbackEs
        : undefined;
  const targets = rpgAnswerTargets(step, answer, outcome);
  if (form?.indirectOnly) {
    // The complete question must already match. Only the requested construction can repair order.
    // Ya se verificó la pregunta completa. Solo la estructura pedida permite corregir el orden.
    const indirect = (text: string) => indirectQuestion(norm(text));
    const model = ex.messageFrames?.[0]?.[0]?.find(indirect);
    return {
      outcome,
      model,
      feedbackEs,
      targets:
        outcome === 'target' && !indirect(raw)
          ? targets.filter((t) => t.dimension !== 'grammar_production')
          : targets,
    };
  }
  return { outcome, targets, feedbackEs };
}
