import { z } from 'zod';

const minute = z.number().int().min(0).max(1439);
const label = z.string().trim().min(1).max(200);
const activity = z
  .object({
    title: label,
    feature: label,
    audience: label,
    start: minute,
    duration: z.number().int().positive().max(180),
    walk: z.number().int().nonnegative().max(60),
    places: z.number().int().positive(),
    accessible: z.boolean(),
  })
  .strict();
const activityId = z.enum(['photos', 'carving', 'workshop']);
const visitor = z.enum(['Nina', 'Alex']);
const plan = z.enum(['photos', 'workshop']);
export const museumDefinitionSchema = z
  .object({
    version: z.number().int().positive(),
    activities: z.object({ photos: activity, carving: activity, workshop: activity }).strict(),
    visitors: z
      .array(
        z
          .object({
            name: visitor,
            interest: label,
            choice: activityId,
            reasons: z.tuple([label, label]),
          })
          .strict(),
      )
      .length(2),
    group: z
      .object({
        ready: minute,
        deadline: minute,
        size: z.number().int().positive(),
        stepFree: z.boolean(),
      })
      .strict(),
    preferences: z.object({ Sam: plan, Luz: plan }).strict(),
  })
  .strict();
export type MuseumDefinition = z.infer<typeof museumDefinitionSchema>;
export const visitTurnSchema = z.enum([
  'guess',
  'artists',
  'ask',
  'match',
  'recommend',
  'follow',
  'propose',
  'confirm',
  'send',
]);
export type VisitTurn = z.infer<typeof visitTurnSchema>;
export const visitSchema = z
  .object({
    program: museumDefinitionSchema.omit({ visitors: true }),
    starts: z.array(activityId).max(3),
    guesses: z.array(activityId).max(2),
    asked: z.array(z.enum(['Nina', 'Alex', 'access', 'deadline'])).max(4),
    interests: z.object({ Nina: label.optional(), Alex: label.optional() }).strict(),
    access: z.boolean().optional(),
    deadline: minute.optional(),
    matched: z.boolean().optional(),
    original: z
      .object({
        visitor,
        activity: activityId,
        reasons: z.tuple([label, label]),
        message: z.string().max(2000),
      })
      .strict()
      .optional(),
    followUp: z.string().max(2000).optional(),
    proposal: plan.optional(),
    decision: plan.optional(),
    tradeoff: label.optional(),
    deferred: plan.optional(),
    sent: z.string().max(2000).optional(),
    snapshot: z.literal(true).optional(),
  })
  .strict();
export type Visit = z.infer<typeof visitSchema>;
