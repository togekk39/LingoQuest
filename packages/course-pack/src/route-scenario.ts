import { learningErrorSchema } from '@lingoquest/contracts';
import { z } from 'zod';

const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/)
  .max(100);
const text = z.string().trim().min(1).max(500);
const line = z.object({ en: text, es: text }).strict();
const clock = z.number().int().min(0).max(1439);
const count = z.number().int().min(1).max(1000);
const entrance = z.enum(['north', 'south']);
const travelers = z
  .array(
    z
      .object({
        id,
        name: text,
        needs: line,
        budget: count,
        deadline: clock,
        bags: count,
        stepFree: z.boolean(),
        priority: z.enum(['time', 'fare', 'bags']),
      })
      .strict(),
  )
  .min(2)
  .max(6);
const routes = z
  .array(
    z
      .object({
        id,
        name: line,
        label: text,
        fare: count,
        duration: count,
        distance: count,
        bags: count,
        stepFree: z.boolean(),
        entrance,
        revised: z.object({ duration: count, entrance, stepFree: z.boolean() }).strict().optional(),
        directions: line.optional(),
      })
      .strict(),
  )
  .min(2)
  .max(6);
const selection = z.object({ travelerId: id, routeId: id, reason: line }).strict();
export const routeScenarioDefinitionSchema = z
  .object({
    kind: z.literal('route'),
    id,
    carryFrom: id.optional(),
    title: line,
    start: text,
    destination: text,
    speaker: text,
    departure: clock,
    travelers,
    routes,
    announcement: z.object({ id, entrance, message: line }).strict().optional(),
    snapshot: z
      .object({ known: z.array(id), original: selection.optional() })
      .strict()
      .optional(),
  })
  .strict()
  .refine(
    ({ id: scenarioId, carryFrom, routes, travelers, snapshot }) =>
      scenarioId !== carryFrom &&
      new Set(routes.map(({ id }) => id)).size === routes.length &&
      new Set(travelers.map(({ id }) => id)).size === travelers.length &&
      (!snapshot ||
        (!!carryFrom &&
          snapshot.known.every((id) => travelers.some((person) => person.id === id)) &&
          (!snapshot.original ||
            (snapshot.known.includes(snapshot.original.travelerId) &&
              routes.some(({ id }) => id === snapshot.original?.routeId))))),
  );

const target = z
  .object({
    targetId: z.string().min(1).max(100),
    dimension: z.enum(['grammar_production', 'writing', 'vocabulary_recall']),
  })
  .strict();
const answer = z
  .object({
    travelerId: id.optional(),
    routeId: id.optional(),
    expected: z.array(text).min(1).max(32),
    formErrorAnswers: z.array(text).min(1).max(32).optional(),
    reason: line.optional(),
    reply: line.optional(),
    targets: z.array(target).max(12).optional(),
  })
  .strict();
export const routeScenarioTurnSchema = z
  .object({
    action: z.literal('route'),
    intent: z.enum([
      'inquire',
      'choose-traveler',
      'recommend',
      'propose',
      'directions',
      'confirm',
      'notify',
    ]),
    answers: z.array(answer).min(1).max(20),
    error: learningErrorSchema.optional(),
    formError: learningErrorSchema.optional(),
    errorTargets: z.record(learningErrorSchema, z.array(target).max(12)).optional(),
  })
  .strict();

export type RouteScenarioDefinition = z.infer<typeof routeScenarioDefinitionSchema>;
export type RouteScenarioTurn = z.infer<typeof routeScenarioTurnSchema>;

export function validRouteTurns(
  definition: RouteScenarioDefinition,
  turns: readonly RouteScenarioTurn[],
) {
  return (
    turns.length > 0 &&
    turns.every(({ intent, answers, formError }) =>
      answers.every(({ travelerId, routeId, reason, reply, formErrorAnswers }) => {
        const traveler = definition.travelers.some(({ id }) => id === travelerId);
        const route = definition.routes.some(({ id }) => id === routeId);
        if (formErrorAnswers && (intent !== 'recommend' || !formError)) return false;
        if (intent === 'inquire' || intent === 'choose-traveler') return traveler && !routeId;
        if (intent === 'recommend') return traveler && route && !!reason && !!reply;
        return !!definition.announcement && route && !!reply && (!travelerId || traveler);
      }),
    )
  );
}
