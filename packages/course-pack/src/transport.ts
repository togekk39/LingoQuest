import { z } from 'zod';

const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const leg = z.object({ route: z.enum(['bus', 'walk']), departure: time, arrival: time }).strict();
const revision = z
  .object({
    primary: leg,
    backup: leg,
    trigger: z.enum(['bus-full', 'path-closed']),
    checkAt: time,
    call: z.literal('on-arrival'),
  })
  .strict();
export const transportDefinitionSchema = z
  .object({
    train: time,
    estimate: time,
    deadline: time,
    platform: z.number().int().positive(),
    plans: z.tuple([revision, revision]),
    exit: z.number().int().positive(),
    lift: z.enum(['working', 'closed']),
  })
  .strict()
  .refine(
    ({ plans: [a, b], deadline }) =>
      a.primary.route === 'bus' &&
      b.primary.route === 'walk' &&
      [a, b].every(
        (p, i) =>
          p.primary.arrival <= deadline &&
          p.primary.departure >= p.checkAt &&
          p.primary.departure < p.primary.arrival &&
          p.trigger === (i ? 'path-closed' : 'bus-full') &&
          (['departure', 'arrival', 'route'] as const).every(
            (k) => p.backup[k] === (i ? a : b).primary[k],
          ),
      ),
  );
export const journeyTurnSchema = z.enum(['choose', 'revise', 'ask', 'check', 'send']);
export const journeySchema = z
  .object({
    original: leg.optional(),
    revised: revision.optional(),
    exit: z.number().int().positive().optional(),
    lift: z.enum(['working', 'closed']).optional(),
    departure: time.optional(),
    estimate: time.optional(),
    checked: z.literal(true).optional(),
    sent: z.string().min(1).max(2000).optional(),
    snapshot: z.literal(true).optional(),
  })
  .strict();
export type TransportDefinition = z.infer<typeof transportDefinitionSchema>;
export type JourneyTurn = z.infer<typeof journeyTurnSchema>;
export type Journey = z.infer<typeof journeySchema>;
