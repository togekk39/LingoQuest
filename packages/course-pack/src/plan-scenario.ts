import { z } from 'zod';
import { learningErrorSchema } from '@lingoquest/contracts';

const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/)
  .max(100);
const text = z.string().trim().min(1).max(500);
const line = z.object({ en: text, es: text }).strict();
const minute = z.number().int().min(0).max(1440);
const hours = z.tuple([minute, minute]).refine(([start, end]) => start < end);
export const planSlotSchema = z.object({ venueId: id, start: minute }).strict();

export const planActionSchema = z.enum([
  'ask-plan',
  'availability',
  'invite',
  'proposal',
  'agreement',
  'confirm',
  'offer',
  'notify',
]);
const referenceTargets = z
  .array(
    z
      .object({
        targetId: text,
        dimension: z.enum(['grammar_production', 'writing', 'vocabulary_recall']),
      })
      .strict(),
  )
  .max(12);

export const planScenarioDefinitionSchema = z
  .object({
    kind: z.literal('plan'),
    id,
    carryFrom: id.optional(),
    resumeDigests: z
      .array(z.string().regex(/^[a-f0-9]{64}$/))
      .max(4)
      .optional(),
    entry: z.enum(['draft', 'confirmed', 'changed']),
    eventOnEntry: z.literal(true).optional(),
    day: z.enum(['tomorrow', 'saturday']),
    dayLabel: line,
    activity: line,
    activityAliases: z.array(text).min(1),
    duration: z.number().int().min(15).max(120),
    original: planSlotSchema,
    participants: z
      .array(
        z
          .object({
            id,
            name: text,
            free: hours,
            schedule: line,
            plans: z
              .array(z.object({ action: text, reply: line }).strict())
              .max(12)
              .optional(),
          })
          .strict(),
      )
      .min(2)
      .max(8),
    venues: z
      .array(
        z
          .object({
            id,
            name: line,
            aliases: z.array(text).min(1),
            hours,
            indoors: z.boolean(),
            note: line,
            contact: id,
            art: id.optional(),
          })
          .strict(),
      )
      .min(3)
      .max(8),
    notificationRecipients: z.array(text).min(1).max(8),
    event: z
      .object({
        id,
        notice: line,
        reason: line,
        reasonAliases: z.array(text).min(1),
        blockedVenues: z.array(id).min(1),
      })
      .strict(),
    planReply: line,
  })
  .strict()
  .refine(({ participants, venues, original, event, entry, eventOnEntry, carryFrom }) => {
    const people = new Set(participants.map(({ id }) => id));
    const places = new Set(venues.map(({ id }) => id));
    return (
      people.size === participants.length &&
      places.size === venues.length &&
      places.has(original.venueId) &&
      venues.every(({ contact }) => people.has(contact)) &&
      event.blockedVenues.includes(original.venueId) &&
      event.blockedVenues.every((venueId) => places.has(venueId)) &&
      (!eventOnEntry || (entry === 'changed' && !!carryFrom))
    );
  });

export const planScenarioTurnSchema = z
  .object({
    action: z.literal('plan'),
    intent: planActionSchema,
    requiredPeople: z.number().int().min(2).max(8).optional(),
    requiredOptions: z.number().int().min(2).max(8).optional(),
    targets: z.record(z.string(), referenceTargets),
    errorTargets: z.record(learningErrorSchema, referenceTargets).optional(),
  })
  .strict();

export type PlanScenarioDefinition = z.infer<typeof planScenarioDefinitionSchema>;
export type PlanScenarioTurn = z.infer<typeof planScenarioTurnSchema>;
export type PlanSlot = z.infer<typeof planSlotSchema>;
