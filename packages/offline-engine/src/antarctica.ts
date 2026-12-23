import { z } from 'zod';
import { equivalentExerciseAnswer, judgeAnswer, type Answer } from '@lingoquest/contracts';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { TravelExerciseStep } from './travel-content';
import type { ScenarioVerdict } from './scenario';

const text = z.string().trim().min(1).max(2000);
export const expeditionSchema = z
  .object({
    plan: z.enum(['visit', 'onboard']).optional(),
    objection: text.optional(),
    reply: text.optional(),
    update: z.enum(['cleared', 'pending']).optional(),
    record: text.optional(),
    outcome: z.enum(['visit', 'onboard']).optional(),
    report: text.optional(),
    handover: text.optional(),
    announcement: text.optional(),
  })
  .strict()
  .refine(
    (b) =>
      (b.outcome !== 'visit' || (b.update === 'cleared' && !!b.record)) &&
      (!b.update || !!b.record),
  );
export type Expedition = z.infer<typeof expeditionSchema>;
export function iceSnapshot(id: string): Expedition {
  if (id === 'antarctica-report-final')
    return {
      plan: 'onboard',
      objection: 'Are we giving up our chance to visit?',
      reply: 'We can still visit later.',
    };
  if (['antarctica-counterfactual', 'antarctica-audience', 'antarctica-b2-check'].includes(id))
    return {
      ...iceSnapshot('antarctica-report-final'),
      update: 'pending',
      record:
        'March seventh, ten in the morning. The lead guide has not confirmed the route. The landing is still on hold.',
      outcome: 'onboard',
    };
  return {};
}

export function assessExpedition(
  step: TravelExerciseStep,
  answer: Answer,
  book?: Expedition,
): ScenarioVerdict {
  const ex = step.exercise;
  const index = ex.acceptedAnswers.findIndex((m) =>
    equivalentExerciseAnswer(ex, answer.text ?? '', m),
  );
  const expected =
    step.id === 'antarctica-reply'
      ? book?.plan
      : step.id === 'antarctica-revision'
        ? book?.outcome
        : undefined;
  const hold =
    step.id === 'antarctica-outcome' &&
    (!book?.update || !book.record || (book.update !== 'cleared' && index === 0));
  const inContext =
    ![
      'antarctica-plan',
      'antarctica-update',
      'antarctica-reply',
      'antarctica-outcome',
      'antarctica-revision',
    ].includes(step.id) || !!book;
  if (!inContext)
    return {
      outcome: 'ungradable',
      feedbackEs: 'Abre la misión para responder según su bitácora.',
    };
  let outcome = judgeAnswer(ex, answer);
  if (hold || (expected && index >= 0 && (index === 0) !== (expected === 'visit')))
    outcome = 'context_mismatch';
  const error =
    outcome === 'target'
      ? undefined
      : ex.learning?.errors?.[step.id === 'antarctica-alternative' ? 1 : 0];
  const model =
    ex.acceptedAnswers[
      hold || expected === 'onboard' ? 1 : expected === 'visit' ? 0 : Math.max(index, 0)
    ];
  return {
    outcome,
    model,
    error,
    feedbackEs: hold
      ? 'Sin confirmación de la guía no se puede desembarcar. Mantén la sesión a bordo.'
      : ex.feedbackEs,
    targets: rpgAnswerTargets(step, answer, outcome, error),
  };
}
export function recordDecision(book: Expedition, step: TravelExerciseStep, answer: string) {
  const index = step.exercise.acceptedAnswers.findIndex((m) =>
    equivalentExerciseAnswer(step.exercise, answer, m),
  );
  const line = step.storyReplies?.[index]?.line.en;
  if (step.id === 'antarctica-plan' && line && !book.plan) {
    book.plan = index === 0 ? 'visit' : 'onboard';
    book.objection = line;
  }
  if (step.id === 'antarctica-reply') book.reply = answer;
  if (step.id === 'antarctica-update' && line && !book.update) {
    book.update = index === 0 ? 'cleared' : 'pending';
    book.record = line;
  }
  if (step.id === 'antarctica-outcome' && line && book.record && !book.outcome) {
    if (index === 0 && book.update === 'cleared') book.outcome = 'visit';
    if (index === 1 && book.update) book.outcome = 'onboard';
  }
  if (step.id === 'antarctica-revision') book.announcement = answer;
}
