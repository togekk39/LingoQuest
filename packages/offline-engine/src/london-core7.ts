import { attemptSchema } from '@lingoquest/contracts';
import type { OfflineState } from './index';
import type { ChapterPractice } from './learning-persistence';
import type { LearningEvidence } from './learning-evidence';
import { assessTransport } from './transport-assessment';

// Only fixed prompts survived in full. A later journey cannot prove the earlier branch.
// Solo se conservaron completas las consignas fijas. Un viaje posterior no prueba la ruta anterior.
function correction(
  event: LearningEvidence,
  attempts: OfflineState['attempts'],
  item?: ChapterPractice,
): LearningEvidence {
  if (
    !item?.reviewedDigest ||
    item.version !== 'london:8' ||
    event.previousIdentity ||
    event.materialVersion !== 'london:7' ||
    event.activity !== 'answer' ||
    event.format !== 'short_text' ||
    !['target', 'communication_only', 'incorrect'].includes(event.outcome ?? '') ||
    !Object.hasOwn(attempts, event.id)
  )
    return event;
  const { step } = item;
  const { exercise } = step;
  const context = exercise.learning?.contextId;
  if (
    !exercise.transportForms ||
    !context ||
    step.lessonId !== event.materialId ||
    step.journeyTurn === 'revise' ||
    step.journeyTurn === 'send' ||
    !event.targets.length ||
    event.targets.some(
      (t) =>
        t.targetId !== exercise.skillId || !['grammar_production', 'writing'].includes(t.dimension),
    )
  )
    return event;
  const oldExit =
    step.journeyTurn === 'ask' &&
    event.outcome === 'target' &&
    event.practiceKey === 'exit' &&
    event.contextId === context + ':exit';
  if (!oldExit && (event.practiceKey || event.contextId !== context)) return event;
  const saved = attempts[event.id];
  if (
    saved.result.outcome !== event.outcome ||
    saved.result.errorType !== event.error ||
    saved.result.correct !== (event.outcome === 'target')
  )
    return event;
  let input;
  try {
    input = attemptSchema.parse(JSON.parse(saved.fingerprint));
  } catch {
    return event;
  }
  if (
    !input.answer.text ||
    input.clientAttemptId !== event.id ||
    input.exerciseId !== event.exerciseId ||
    input.lessonId !== event.materialId ||
    JSON.stringify(input) !== saved.fingerprint
  )
    return event;
  const verdict = assessTransport(step, input.answer);
  const previousIdentity = {
    targets: event.targets,
    error: event.error,
    errors: event.errors,
    languageOutcome: event.languageOutcome,
  };
  if (event.outcome === 'incorrect') {
    if (verdict.outcome === 'target' || verdict.outcome === 'communication_only')
      return {
        ...event,
        previousIdentity,
        targets: [],
        error: undefined,
        errors: [],
        languageOutcome: 'ungradable',
      };
    if (
      verdict.error &&
      verdict.targets?.length &&
      (event.error !== verdict.error ||
        JSON.stringify(event.targets) !== JSON.stringify(verdict.targets))
    )
      return {
        ...event,
        previousIdentity,
        targets: [...verdict.targets],
        error: verdict.error,
        errors: [verdict.error],
      };
  }
  if (
    verdict.outcome === 'communication_only' &&
    (oldExit || (event.outcome === 'communication_only' && event.languageOutcome === 'target'))
  )
    return {
      ...event,
      previousIdentity,
      targets: event.targets.filter((t) => t.dimension === 'writing'),
      languageOutcome: 'communication_only',
    };
  return event;
}
export function migrateLondonEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  state.unifiedLearning.evidence = state.unifiedLearning.evidence.map((event) =>
    correction(event, state.attempts, exercises.get(event.exerciseId)),
  );
}
