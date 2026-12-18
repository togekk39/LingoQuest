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
    id: z.string().regex(/^[a-z][a-z-]*-exit-[a-z]+$/),
    stage: z.enum(['initial', 'delayed']).optional(),
    setting: text,
    brief: text,
    audio: text,
    reading: text,
    listening: grid,
    information: grid,
    interaction: task,
    explanation: task,
    writing: task,
    mediation: task.optional(),
    partner: text,
  })
  .strict();
export type ExitForm = z.infer<typeof exitFormSchema>;
export const exitFormsSchema = z
  .array(exitFormSchema)
  .min(2)
  .max(60)
  .refine((forms) => {
    if (forms.some((f) => f.id.startsWith('tokyo-') || f.mediation)) {
      if (
        forms.some(
          (f) =>
            !f.id.startsWith('tokyo-exit-') ||
            !f.mediation ||
            [...f.listening, ...f.information].some((q) => new Set(q.options).size !== 3),
        )
      )
        return false;
      if (new Set(forms.map((f) => f.mediation!.prompt)).size !== forms.length) return false;
    }
    const legacy =
      forms.length === 2 &&
      forms.every((f, i) => !f.stage && f.id === ['toronto-exit-library', 'toronto-exit-bikes'][i]);
    if (
      !legacy &&
      (!forms.every((f) => f.stage) ||
        ['initial', 'delayed'].some((stage) => forms.filter((f) => f.stage === stage).length < 3))
    )
      return false;
    return (
      [
        'id',
        'setting',
        'audio',
        'reading',
        'brief',
        'partner',
        'interaction',
        'explanation',
        'writing',
        'listening',
        'information',
      ] as const
    ).every((key) => new Set(forms.map((form) => JSON.stringify(form[key]))).size === forms.length);
  });
