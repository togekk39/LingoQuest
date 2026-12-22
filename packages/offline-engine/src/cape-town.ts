import { z } from 'zod';
import {
  equivalentExerciseAnswer,
  exercisePhraseKey,
  judgeAnswer,
  type Answer,
} from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelExerciseStep } from './travel-content';

const witness = z.enum(['Lebo', 'Sofia']);
const note = z.string().min(1).max(2000);
export const sourceNotebook = z
  .object({
    first: witness.optional(),
    second: witness.optional(),
    publication: z
      .object({
        plan: z.enum(['A', 'B']),
        message: note,
        objection: note,
        response: note.optional(),
      })
      .strict()
      .optional(),
    verified: z.literal(true).optional(),
  })
  .strict();
type Notebook = z.infer<typeof sourceNotebook>;

export function copiedCapeSource(
  evidence: readonly LearningEvidence[],
  sources: ReadonlyMap<string, ChapterPractice>,
  step: TravelExerciseStep,
  text: string | undefined,
  now: number,
) {
  if (!text || !step.exercise.projectEnglish) return false;
  const key = (s: string) => exercisePhraseKey(step.exercise, s);
  const actual = key(text);
  return evidence.some((e) => {
    if (
      e.activity !== 'introduced' ||
      !e.modelShownDigest ||
      e.timestamp > now ||
      now - e.timestamp >= 86400000 ||
      !e.exerciseId
    )
      return false;
    const source = sources.get(e.exerciseId)?.step;
    const shown = e.aids.includes('transcript') ? source?.transcript : source?.exercise.passage;
    if (!shown || sha256Hex(shown) !== e.modelShownDigest) return false;
    return key(shown) === actual || shown.split(/[.!?]\s+|\n+/).some((s) => key(s) === actual);
  });
}

export function assessCapeTown(
  step: TravelExerciseStep,
  answer: Answer,
  book?: Notebook,
): ScenarioVerdict {
  const ex = step.exercise;
  const text = answer.text ?? '';
  const key = exercisePhraseKey(ex, text);
  const [fact, form] = ex.learning?.errors ?? [];
  const models = ex.acceptedAnswers;
  const match = (s: string) => equivalentExerciseAnswer(ex, text, s);
  const index = models.findIndex(match);
  const branch = Number(book?.publication?.plan === 'B');
  const dependent = step.id === 'cape-rebut' || step.id === 'cape-release';
  const other = step.id === 'cape-again';
  if (
    (dependent && !book?.publication) ||
    (step.id === 'cape-release' && !book?.verified) ||
    (other && !book?.first)
  )
    return {
      outcome: 'ungradable',
      feedbackEs: 'Vuelve a la misión para consultar las fuentes y tu decisión.',
    };
  let outcome = judgeAnswer(ex, answer);
  let feedbackEs = ex.feedbackEs;
  let error;
  const expected = other ? Number(book?.first === 'Lebo') : dependent ? branch : Math.max(0, index);
  if (
    outcome === 'target' &&
    ((dependent && index % 2 !== branch) || (other && index !== expected))
  )
    outcome = 'context_mismatch';
  if (
    outcome === 'communication_only' &&
    dependent &&
    !match(ex.communicationOnly!.answers[branch])
  )
    outcome = 'context_mismatch';
  if (outcome === 'incorrect') {
    // Substitutions diagnose conflicts only. Only reviewed answers can earn credit.
    // Las sustituciones solo detectan conflictos. Solo las respuestas revisadas dan crédito.
    const slots = (s: string) =>
      s
        .replace(/\b(lebo|sofia)\b/g, '@')
        .replace(/\b(boarding|departure)\b/g, '#')
        .replace(/\b(three thirty(?: eight)?|3:3[08])\b/g, '%');
    if (
      (!book?.verified &&
        /\b(?:the log confirms departure|the ferry left) at [a-z0-9]/.test(key)) ||
      models.some((m) => slots(exercisePhraseKey(ex, m)) === slots(key))
    )
      outcome = 'context_mismatch';
    else if (form && /\b(has not been confirm|are currently check|did you saw)\b/.test(key))
      error = form;
    else outcome = 'ungradable';
  }
  if (outcome === 'context_mismatch') {
    error = fact;
    feedbackEs =
      (other
        ? 'Ya consultaste a esa persona. '
        : dependent
          ? 'Sigue la decisión de tu libreta. '
          : 'Revisa qué respalda la fuente. ') + feedbackEs;
  } else if (outcome === 'ungradable')
    feedbackEs =
      'No pude comprobar esta formulación. Conservé tu texto. Prueba con las expresiones de la consigna. ' +
      feedbackEs;
  else if (outcome === 'communication_only') feedbackEs = ex.communicationOnly!.feedbackEs;
  return {
    outcome,
    error,
    feedbackEs,
    model: models[expected],
    targets: rpgAnswerTargets(step, answer, outcome, error),
  };
}
