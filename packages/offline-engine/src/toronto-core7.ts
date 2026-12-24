import {
  attemptSchema,
  equivalentAnswerText,
  judgeAnswer,
  normalizeAnswerText,
} from '@lingoquest/contracts';
import * as en from '../../../content/source/prerequisites/toronto-answers';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';

type Correction = {
  targetId: string;
  models: string[];
  clockHours?: number[];
  statement?: boolean;
};
// Reconstruct only the reviewed Core 7 contexts. Practice names were mutable, not snapshotted.
// Reconstruye solo los contextos revisados del núcleo 7. El apellido podía cambiar y no se guardó con el intento.
function correction(key: string, i: number): Correction | undefined {
  const ref = ['T42', 'T17', 'T25', 'T63'][i],
    hour = [10, 9, 11, 8][i];
  const person = i % 2 ? 'Luz' : 'Sam',
    next = 14 + i;
  switch (key) {
    case 'arrangement-try-practice':
      return { targetId: 'pattern.toronto.move', models: en.move('Luz', 13), clockHours: [13] };
    case 'a2-check-try-practice':
      return { targetId: 'pattern.toronto.return', models: en.exchange('pen', 'red', 'Monday') };
    case 'invite-try-practice':
      return {
        targetId: 'lq-toronto-messages.invite',
        models: en.reply(14, 15),
        clockHours: [14, 15],
      };
    case 'facilities':
      return {
        targetId: 'lq-toronto-signup.exist',
        models: en.describeRoom(['B', 'C', 'A', 'D'][i], [6, 3, 4, 2][i]),
      };
    case 'exchange': {
      const item = ['bag', 'pen', 'notebook', 'bag'][i];
      return {
        targetId: 'pattern.toronto.return',
        models: en.exchange(
          item,
          ['blue', 'red', 'red', 'blue'][i],
          ['Friday', 'Monday', 'Saturday', 'Tuesday'][i],
        ),
      };
    }
    case 'move':
      return {
        targetId: 'pattern.toronto.move',
        models: en.move(person, next),
        clockHours: [next],
      };
    case 'request':
      return {
        targetId: 'lq-toronto-messages.book',
        models: en.booking(ref, hour),
        clockHours: [hour],
      };
    case 'confirm-booking': {
      const clockHours = i ? [hour] : [10, 11];
      return {
        targetId: 'pattern.toronto.slot',
        models: clockHours.flatMap((h) => en.confirmBooking(ref, h, [5, 3, 4, 5][i])),
        clockHours,
        statement: true,
      };
    }
    case 'schedule':
      return {
        targetId: 'lq-toronto-messages.arrangement',
        models: en.schedule(person, next, i % 2 ? 'Sam' : 'Luz', next + 1),
        clockHours: [next, next + 1],
        statement: true,
      };
    case 'reply': {
      const earlier = [18, 14, 16, 15][i];
      return {
        targetId: 'lq-toronto-messages.invite',
        models: en.reply(earlier, earlier + 1),
        clockHours: [earlier, earlier + 1],
      };
    }
  }
}
// A fixed cloze exposes one known fragment even when the free text is unavailable.
// Un espacio fijo evalúa un fragmento conocido aun cuando falta el texto libre.
const clozeTargets = [
  ['lq-toronto-signup.exist', 'singular'],
  ['lq-toronto-signup.exist', 'plural'],
  ['lq-toronto-signup.rules', 'optional'],
  ['pattern.toronto.pronoun', 'it'],
  ['lq-toronto-messages.arrangement', 'progressive'],
  ['lq-toronto-messages.invite', 'because'],
];
export function migrateTorontoEvidence(
  event: LearningEvidence,
  attempts: OfflineState['attempts'],
): LearningEvidence {
  if (event.materialVersion !== 'toronto:7' || event.activity !== 'answer') return event;
  if (
    event.source === 'challenge' &&
    event.materialId === 'toronto_journey' &&
    event.format === 'cloze' &&
    /^toronto-cloze-[0-5]$/.test(event.exerciseId)
  ) {
    const [broad, form] = clozeTargets[Number(event.exerciseId.at(-1))];
    if (
      event.targets.length === 1 &&
      event.targets[0].targetId === broad &&
      event.targets[0].dimension === 'grammar_production'
    )
      return {
        ...event,
        previousIdentity: event.previousIdentity ?? { targets: event.targets },
        targets: [{ targetId: 'pattern.toronto.' + form, dimension: 'grammar_production' }],
      };
  }
  if (event.format !== 'short_text' || !['incorrect', 'target'].includes(event.outcome ?? ''))
    return event;
  const match =
    /^toronto-(facilities|exchange|move|request|confirm-booking|schedule|reply|(?:arrangement|a2-check|invite)-try-practice)(?:-(guided|confirm|later))?$/.exec(
      event.exerciseId,
    );
  if (!match || !Object.hasOwn(attempts, event.id)) return event;
  const saved = attempts[event.id];
  if (saved.result.outcome !== event.outcome || saved.result.errorType !== event.error)
    return event;
  let attempt;
  try {
    attempt = attemptSchema.parse(JSON.parse(saved.fingerprint));
  } catch {
    return event;
  }
  const text = attempt.answer.text;
  if (
    !text ||
    attempt.clientAttemptId !== event.id ||
    attempt.exerciseId !== event.exerciseId ||
    attempt.lessonId !== event.materialId
  )
    return event;
  const fix = correction(match[1], ['', 'guided', 'confirm', 'later'].indexOf(match[2] ?? ''));
  if (!fix) return event;
  if (event.outcome === 'target') {
    if (
      !['lq-toronto-signup.exist', 'pattern.toronto.return', 'pattern.toronto.move'].includes(
        fix.targetId,
      ) ||
      !fix.models.some((m) => equivalentAnswerText(text, m))
    )
      return event;
    if (
      fix.targetId === 'pattern.toronto.return' &&
      /^could i (?:please )?exchange it for /i.test(normalizeAnswerText(text))
    )
      return event;
    if (
      fix.targetId === 'pattern.toronto.move' &&
      /^could we move /i.test(normalizeAnswerText(text))
    )
      return event;
  } else if (
    !fix.clockHours ||
    judgeAnswer(
      {
        type: 'short_text',
        clockHours: fix.clockHours,
        acceptedAnswers: fix.models,
        answerIntent: fix.statement ? 'statement' : undefined,
      },
      { text },
    ) !== 'target'
  )
    return event;
  const targets = event.targets.filter(
    (t) =>
      t.targetId !== fix.targetId ||
      (t.dimension !== 'grammar_production' &&
        (event.outcome === 'target' || t.dimension !== 'writing')),
  );
  if (targets.length === event.targets.length) return event;
  return {
    ...event,
    targets,
    previousIdentity: event.previousIdentity ?? { targets: event.targets, teaches: event.teaches },
  };
}
