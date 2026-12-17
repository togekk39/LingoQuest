import { z } from 'zod';

const text = z.string().min(1).max(2000);
const instructions = z
  .object({
    source: text,
    when: text,
    place: text,
    material: text,
    condition: text,
  })
  .strict();
const situation = z
  .object({
    subject: text,
    issue: text,
    onset: text,
    days: z.number().int().positive(),
    frequency: text.nullable(),
    ongoing: z.boolean(),
    change: text.nullable(),
    event: text.nullable(),
  })
  .strict();
const version = z.literal(1);
export const followupDefinitionSchema = z
  .object({
    version,
    date: text,
    throat: situation,
    head: situation,
    cough: situation,
    camera: situation,
    original: instructions,
    update: instructions,
    service: instructions,
    collection: instructions,
    accounts: z
      .object({
        throat: text,
        head: text,
        log: text,
        pattern: text,
        booking: text,
        notice: text,
        confusion: text,
        incident: text,
        service: text,
        collection: text,
      })
      .strict(),
  })
  .strict();
export const inquiryTurns = ['onset', 'frequency', 'log'] as const;
export const followupTurnSchema = z.enum([
  'howLong',
  'throat',
  'head',
  'timeline',
  'quote',
  'entry',
  ...inquiryTurns,
  'clarify',
  'pattern',
  'activity',
  'report',
  'booking',
  'notice',
  'check',
  'confusion',
  'correct',
  'relay',
  'condition',
  'inform',
  'message',
  'incident',
  'fault',
  'shutdown',
  'service',
  'collection',
  'sample',
  'ticket',
]);
const flag = z.enum(['unknown', 'yes', 'no']);
export const followupStateSchema = z
  .object({
    version,
    date: text,
    snapshot: z.boolean(),
    subject: text,
    speaker: text,
    history: z
      .array(
        z.object({ turn: followupTurnSchema, source: text, text, reply: text.optional() }).strict(),
      )
      .max(40),
    asked: z.array(followupTurnSchema).max(10),
    throat: situation.optional(),
    head: situation.optional(),
    cough: situation.optional(),
    camera: situation.optional(),
    continuous: flag,
    checkInChanged: flag,
    callIfMissing: flag,
    sampleOptional: flag,
    original: instructions.optional(),
    current: instructions.optional(),
    misunderstanding: text.optional(),
    corrected: z.boolean(),
    informed: z.boolean(),
    confirmation: text.optional(),
    service: instructions.optional(),
    collection: instructions.optional(),
    transfer: text.optional(),
  })
  .strict();
export type FollowupTurn = z.infer<typeof followupTurnSchema>;
export type FollowupDefinition = z.infer<typeof followupDefinitionSchema>;
export type FollowupState = z.infer<typeof followupStateSchema>;
