import { z } from 'zod';

const text = z.string().min(1).max(1500);
const question = z
  .object({
    prompt: text,
    options: z.array(text).length(3),
    correct: z.number().int().min(0).max(2),
    critical: z.boolean(),
  })
  .strict();
const grid = z
  .array(question)
  .length(4)
  .refine((items) => items.some((q) => q.critical));
const task = z.object({ prompt: text, conditions: z.array(text).min(2).max(6) }).strict();
export const exitFormSchema = z
  .object({
    id: z.string().regex(/^toronto-exit-[a-z]+$/),
    setting: text,
    brief: text,
    audio: text,
    reading: text,
    listening: grid,
    information: grid,
    interaction: task,
    explanation: task,
    writing: task,
    partner: text,
  })
  .strict();
export const exitFormsSchema = z
  .array(exitFormSchema)
  .length(2)
  .refine(
    ([a, b]) =>
      a.id !== b.id && a.setting !== b.setting && a.audio !== b.audio && a.reading !== b.reading,
  );
export type ExitForm = z.infer<typeof exitFormSchema>;
