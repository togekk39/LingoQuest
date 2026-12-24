import { z } from 'zod';

export const riskInquiries = ['map', 'needs'] as const;
export const riskTurnSchema = z.enum([
  'forecast',
  'advisory',
  'compare',
  'closure',
  'gusts',
  'unknown',
  'update',
  'sam',
  'luz',
  'follow',
  'although',
  'whereas',
  'even',
  ...riskInquiries,
  'propose',
  'first',
  'second',
  'unless',
  'precaution',
  'request',
  'dispatch',
  'brief',
  'weigh',
  'revise',
  'defend',
  'trigger',
  'notify',
  'outlook',
  'venue',
  'askRoom',
  'capacity',
  'move',
  'objection',
  'amend',
  'announce',
]);
export type RiskTurn = z.infer<typeof riskTurnSchema>;
const text = z.string().min(1).max(2000);
const time = z.string().regex(/^2042-05-1[67]T(?:[01]\d|2[0-3]):[0-5]\d$/);
const source = z
  .object({
    id: text,
    turn: riskTurnSchema,
    author: text,
    issued: time,
    effective: time,
    place: text,
    topic: z.enum([
      'weather',
      'exposed',
      'sheltered',
      'service',
      'group',
      'wind',
      'access',
      'capacity',
      'venue',
      'deadline',
    ]),
    type: z.enum([
      'forecast',
      'notice',
      'preference',
      'concern',
      'map',
      'requirement',
      'recommendation',
      'inquiry',
      'impression',
    ]),
    scope: text,
    proposition: text,
    certainty: z.enum([
      'unknown',
      'possible',
      'likely',
      'expected',
      'confirmed',
      'unavailable',
      'personal',
    ]),
    condition: text.optional(),
    related: text.optional(),
    supersedes: text.optional(),
  })
  .strict();
export const riskSourcesSchema = z.array(source).min(1).max(60);
export type RiskSource = z.infer<typeof source>;
const plan = z.enum(['ferry', 'shelter', 'postpone']);
const event = z.enum(['library', 'sessions', 'postpone']);
export const riskStateSchema = z
  .object({
    snapshot: z.boolean(),
    original: text,
    history: z
      .array(
        z
          .object({
            turn: riskTurnSchema,
            answer: text,
            reply: text.optional(),
            sources: z.array(text).max(10),
          })
          .strict(),
      )
      .max(45),
    service: z.enum(['unknown', 'running', 'suspended']),
    sailing: z.enum(['ten', 'eleven', 'noon']).optional(),
    proposed: plan.optional(),
    invalidated: plan.optional(),
    revised: plan.optional(),
    objection: text.optional(),
    defense: text.optional(),
    trigger: text.optional(),
    agreed: plan.optional(),
    handover: text.optional(),
    eventPlan: event.optional(),
    eventFinal: event.optional(),
    writing: z.record(text),
    invitation: z.boolean(),
  })
  .strict();
export type RiskState = z.infer<typeof riskStateSchema>;
