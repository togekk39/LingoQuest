import {
  equivalentExerciseAnswer,
  exercisePhraseKey,
  judgeAnswer,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import type { LearningEvidence } from './learning-evidence';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelExerciseStep } from './travel-content';
import type { TravelState } from './travel';

export function exhibitionPlan(travel: TravelState) {
  const deal = travel.agreements?.['wellington-exhibition'];
  return deal?.kind === 'exhibition' ? deal.plan : undefined;
}

export function assessWellington(
  step: TravelExerciseStep,
  answer: Answer,
  plan?: 'A' | 'B',
): ScenarioVerdict {
  const ex = step.exercise;
  const replies = ex.acceptedAnswers;
  const submitted = answer.text ?? '';
  const matches = (model: string) => equivalentExerciseAnswer(ex, submitted, model);
  const dependent = step.id === 'wellington-objection' || step.id === 'wellington-handover';
  const branch = plan === 'B' ? 1 : 0;
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  const fact = ex.learning?.errors?.[0];
  if (dependent) {
    if (!plan)
      return { outcome: 'ungradable', feedbackEs: 'Vuelve a la reserva para elegir un plan.' };
    if (outcome === 'target' && !replies.some((model, i) => i % 2 === branch && matches(model)))
      outcome = 'context_mismatch';
  }
  if (outcome === 'context_mismatch') error = fact;
  if (outcome === 'incorrect') {
    const key = exercisePhraseKey(ex, submitted);
    if (
      ex.learning?.errors?.includes('perfect_participle') &&
      /\bhad (?:already )?send\b/.test(key)
    )
      error = 'perfect_participle';
    else outcome = 'ungradable';
  }
  const model = dependent ? replies[branch] : (replies.find(matches) ?? replies[0]);
  const feedbackEs =
    outcome === 'ungradable'
      ? 'No pude verificar toda la respuesta. Prueba con la estructura de la consigna. ' +
        ex.feedbackEs
      : outcome === 'communication_only'
        ? ex.communicationOnly?.feedbackEs
        : outcome === 'context_mismatch' && dependent
          ? 'Tu respuesta no coincide con el plan guardado. ' + ex.feedbackEs
          : ex.feedbackEs;
  return {
    outcome,
    error,
    model,
    feedbackEs,
    targets: rpgAnswerTargets(step, answer, outcome, error),
  };
}

export function usedWellingtonModel(
  evidence: readonly LearningEvidence[],
  step: TravelExerciseStep,
  text: string | undefined,
  now: number,
) {
  const { exercise, transcript } = step;
  return evidence.some((e) => {
    if (e.exerciseId !== step.id || e.materialId !== step.lessonId) return false;
    if (
      transcript &&
      e.activity === 'introduced' &&
      e.aids.includes('transcript') &&
      e.timestamp <= now &&
      now - e.timestamp < 86400000 &&
      e.modelShownDigest === sha256Hex(transcript)
    )
      return true;
    return (
      !!text &&
      !!e.modelShownAt &&
      e.modelShownAt <= now &&
      now - e.modelShownAt < 86400000 &&
      exercise.acceptedAnswers.some(
        (m) => sha256Hex(m) === e.modelShownDigest && equivalentExerciseAnswer(exercise, text, m),
      )
    );
  });
}
