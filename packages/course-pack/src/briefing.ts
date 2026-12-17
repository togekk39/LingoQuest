import { z } from 'zod';
const text = z.string().min(1).max(2000);
const original = z
  .object({
    notice: text,
    minute: z.literal(840),
    place: z.literal('main'),
    item: z.literal('pass'),
  })
  .strict();
const update = z
  .object({
    notice: text,
    minute: z.literal(840),
    place: z.literal('north'),
    reason: z.literal('heat'),
    exception: z.literal('ramp'),
    alternative: z.literal('main'),
  })
  .strict();
const person = z.enum(['sam', 'luz']);
const question = z.enum(['sam', 'luz', 'guide']);
const version = z.literal(1);
const profile = z.object({ name: text, ramp: z.boolean() }).strict();
export const briefingDefinitionSchema = z
  .object({
    version,
    original,
    current: update,
    profiles: z.object({ sam: profile, luz: profile }).strict(),
    guide: z.literal('inside'),
    actions: z.tuple([z.literal('bring'), z.literal('show'), z.literal('join')]),
    prohibition: z.literal('no-exhibition-before-check-in'),
    misunderstanding: text,
    question: text,
  })
  .strict();
export const briefingTurnSchema = z.enum([
  'original',
  'notice',
  'ask',
  'sam',
  'luz',
  'bring',
  'sequence',
  'ban',
  'misunderstanding',
  'correct',
  'people',
  'coordinator',
  'question',
  'clarify',
  'finalUpdate',
  'compare',
  'write',
  'workshop',
  'transfer',
]);
const delivery = z.object({ text, acknowledged: z.boolean() }).strict();
const audience = z.enum(['people', 'coordinator']);
export const briefingStateSchema = z
  .object({
    version,
    original,
    snapshot: z.literal(true).optional(),
    read: z.literal(true).optional(),
    current: update.optional(),
    asked: z.array(question).max(3),
    known: z.record(person, z.boolean()),
    guide: z.literal('inside').optional(),
    routes: z.record(
      person,
      z
        .object({ place: z.enum(['main', 'north']), minute: z.literal(840), message: delivery })
        .strict(),
    ),
    relay: z
      .object({
        bring: text.optional(),
        sequence: text.optional(),
        ban: text.optional(),
        acknowledged: z.literal(true).optional(),
      })
      .strict(),
    misunderstanding: text.optional(),
    correction: delivery.optional(),
    audiences: z.record(audience, delivery),
    question: text.optional(),
    clarification: delivery.optional(),
    finalUpdate: z.literal(true).optional(),
    compared: z.literal(true).optional(),
    final: delivery.optional(),
    workshop: z.literal(true).optional(),
    transfer: text.optional(),
  })
  .strict()
  .refine(
    (s) =>
      new Set(s.asked).size === s.asked.length &&
      s.asked.includes('guide') === !!s.guide &&
      (['sam', 'luz'] as const).every(
        (id) =>
          s.asked.includes(id) === (s.known[id] !== undefined) &&
          (!s.routes[id] ||
            (s.known[id] !== undefined &&
              s.routes[id]?.place === (s.known[id] ? 'main' : 'north'))),
      ) &&
      (!s.current || s.read || s.snapshot) &&
      (!s.asked.length || s.current) &&
      (!s.relay.acknowledged || (s.relay.bring && s.relay.sequence && s.relay.ban)) &&
      (!s.correction || s.misunderstanding) &&
      (!s.clarification || s.question) &&
      (!s.final || (s.compared && s.finalUpdate)) &&
      (!s.transfer || s.workshop),
  );
export type BriefingTurn = z.infer<typeof briefingTurnSchema>;
export type BriefingDefinition = z.infer<typeof briefingDefinitionSchema>;
export type BriefingState = z.infer<typeof briefingStateSchema>;
