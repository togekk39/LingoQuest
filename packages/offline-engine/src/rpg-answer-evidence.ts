import {
  exerciseAnswerKey,
  type Answer,
  type AnswerOutcome,
  type LearningError,
} from '@lingoquest/contracts';
import { unifiedMasteryKey, type UnifiedEvidenceTarget } from './learning-evidence';
import type { TravelExerciseStep } from './travel-content';

export interface RpgAnswerEvidence {
  answers: readonly string[];
  targets: readonly UnifiedEvidenceTarget[];
}

function matchingGroups(
  step: TravelExerciseStep,
  groups: readonly RpgAnswerEvidence[],
  text: string,
) {
  const key = exerciseAnswerKey(step.exercise, text);
  return key
    ? groups.filter(({ answers }) =>
        answers.some((model) => exerciseAnswerKey(step.exercise, model) === key),
      )
    : [];
}

export function exactRpgAnswerEvidence(step: TravelExerciseStep) {
  const groups = step.answerEvidence;
  if (!groups)
    return (
      !step.exercise.lodgingEnglish &&
      !step.exercise.projectEnglish &&
      !step.exercise.timelineEnglish &&
      !step.exercise.briefingEnglish
    );
  const exercise = step.exercise;
  if (
    !groups.length ||
    exercise.options ||
    exercise.ungradable ||
    exercise.spelling ||
    exercise.introduction ||
    step.scenarioTurn ||
    !['short_text', 'cloze', 'correction', 'reorder'].includes(exercise.type)
  )
    return false;
  const declared = new Set(step.targets?.map(unifiedMasteryKey));
  const allowed = new Set(
    exercise.acceptedAnswers.map((text) => exerciseAnswerKey(exercise, text)),
  );
  const assigned = new Set<string>();
  for (const { answers, targets } of groups) {
    const keys = targets.map(unifiedMasteryKey);
    if (
      !answers.length ||
      !keys.length ||
      new Set(keys).size !== keys.length ||
      !keys.every((key) => declared.has(key))
    )
      return false;
    const batch = new Set<string>();
    for (const text of answers) {
      if (exercise.answerIntent === 'statement' && /[?¿]/.test(text.normalize('NFKC')))
        return false;
      const key = exerciseAnswerKey(exercise, text);
      if (!key || !allowed.has(key) || assigned.has(key)) return false;
      batch.add(key);
    }
    for (const key of batch) assigned.add(key);
  }
  return allowed.size === assigned.size;
}

export function rpgAnswerTargets(
  step: TravelExerciseStep,
  answer: Answer,
  outcome: AnswerOutcome,
  error?: LearningError,
): UnifiedEvidenceTarget[] {
  if (
    (step.exercise.projectEnglish ||
      step.exercise.timelineEnglish ||
      step.exercise.briefingEnglish ||
      step.exercise.transportForms ||
      step.exercise.museumEnglish ||
      step.exercise.lodgingEnglish) &&
    outcome === 'ungradable'
  )
    return [];
  if (outcome === 'communication_only' && step.exercise.communicationOnly?.writingOnly)
    return (step.targets ?? []).filter(
      (t) =>
        t.dimension === 'writing' &&
        (!step.exercise.lodgingFollowUp || t.targetId === step.exercise.skillId),
    );
  if (step.errorTargets && (outcome === 'incorrect' || outcome === 'context_mismatch'))
    return [...(error ? (step.errorTargets[error] ?? []) : [])];
  const groups = step.answerEvidence;
  if (!groups)
    return step.exercise.lodgingEnglish || step.exercise.briefingEnglish
      ? []
      : [...(step.targets ?? [])];
  if (outcome === 'target') {
    const text = answer.text ?? answer.tokens?.join(' ');
    const matched = text ? matchingGroups(step, groups, text) : [];
    return matched.length === 1 ? [...matched[0].targets] : [];
  }
  if (
    step.exercise.projectEnglish ||
    step.exercise.timelineEnglish ||
    step.exercise.briefingEnglish ||
    step.exercise.lodgingEnglish ||
    outcome === 'ungradable' ||
    outcome === 'communication_only'
  )
    return [];
  return (groups[0]?.targets ?? []).filter((target) =>
    groups.every(({ targets }) =>
      targets.some((entry) => unifiedMasteryKey(entry) === unifiedMasteryKey(target)),
    ),
  );
}
