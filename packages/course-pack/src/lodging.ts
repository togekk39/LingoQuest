import { z } from 'zod';

const minute = z.number().int().min(0).max(1439);
const phrase = z.string().min(1).max(2000);
const room = z.enum(['single', 'double']);
const price = z.enum(['original', 'extra']);
const terms = z
  .object({
    room,
    guests: z.number().int().positive(),
    nights: z.number().int().positive(),
    price,
  })
  .strict();
const booking = terms.extend({ reference: phrase, status: z.literal('confirmed'), before: minute });
const timeline = z
  .object({
    arrival: minute,
    discovery: minute,
    report: minute,
    witness: phrase,
    background: phrase,
    issue: phrase,
    impact: phrase,
  })
  .strict()
  .refine((t) => t.arrival < t.discovery && t.discovery < t.report);
const remedy = terms.extend({ location: phrase, available: minute });
const commitment = z
  .object({ owner: phrase, action: phrase, by: minute, status: z.literal('promised') })
  .strict();
const counter = z.object({ condition: phrase, commitment, pending: phrase }).strict();
export const lodgingBranchSchema = z.enum(['here', 'nearby']);
export type LodgingBranch = z.infer<typeof lodgingBranchSchema>;
const inquiry = z.enum(['repair', 'double', 'nights', 'fee']);
const inquiries = z
  .object({ repair: phrase, double: phrase, nights: phrase, fee: phrase })
  .strict();
const offers = z.object({ single: remedy, here: remedy, nearby: remedy }).strict();
const record = z.object({ version: z.literal(1), booking, timeline }).strict();
export const lodgingDefinitionSchema = record.extend({
  inquiries,
  offers,
  counters: z.object({ here: counter, nearby: counter }).strict(),
});
export type LodgingDefinition = z.infer<typeof lodgingDefinitionSchema>;
export const lodgingTurnSchema = z.enum([
  'account',
  'ask',
  'complain',
  'offers',
  'select',
  'counter',
  'details',
  'condition',
  'accept',
  'message',
  'reply',
  'write',
]);
export type LodgingTurn = z.infer<typeof lodgingTurnSchema>;
export const lodgingStateSchema = record.extend({
  account: phrase.optional(),
  asked: z.array(inquiry).max(4),
  confirmed: inquiries.partial(),
  unknown: z.array(inquiry).max(4),
  complaint: phrase.optional(),
  offered: offers.optional(),
  feasible: z.array(lodgingBranchSchema).max(2).optional(),
  proposal: lodgingBranchSchema.optional(),
  counteroffer: counter.partial({ commitment: true, pending: true }).optional(),
  heardCounter: z.literal(true).optional(),
  details: phrase.optional(),
  conditional: phrase.optional(),
  agreement: z
    .object({
      branch: lodgingBranchSchema,
      terms: remedy,
      accepted: phrase,
      commitment,
      pending: phrase,
      service: z.literal('pending'),
    })
    .strict()
    .optional(),
  heardMessage: z.literal(true).optional(),
  checkedReply: z.literal(true).optional(),
  written: phrase.optional(),
  snapshot: z.literal(true).optional(),
});
export type LodgingState = z.infer<typeof lodgingStateSchema>;
