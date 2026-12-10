import { z } from 'zod';

const id = z
  .string()
  .regex(/^[a-z][a-z0-9._-]*$/)
  .max(100);
const text = z.string().trim().min(1).max(500);
const line = z.object({ en: text, es: text }).strict();
const status = z.enum(['pending', 'promised', 'done']);
const taskState = z.object({ taskId: id, owner: id, status }).strict();
const reply = z.object({ speaker: text, line }).strict();
const task = z
  .object({
    id,
    label: line,
    owner: id,
    status: z.enum(['pending', 'done']),
    eligible: z.array(id).max(8).optional(),
    required: z.boolean().optional(),
  })
  .strict();
const interaction = z
  .object({
    id,
    intent: z.enum([
      'experience',
      'choose',
      'detail',
      'record',
      'check',
      'commit',
      'adjust',
      'complete',
      'confirm',
    ]),
    personId: id.optional(),
    answers: z.array(text).min(1).max(24),
    alternatives: z.array(text).max(12).optional(),
    reply,
    note: z
      .object({ kind: z.enum(['experience', 'choose', 'detail', 'record']), label: line })
      .strict()
      .optional(),
    check: id.optional(),
    needs: z.array(id).max(12).optional(),
    update: taskState.optional(),
  })
  .strict();
const distinct = (values: string[]) => new Set(values).size === values.length;

export const experienceScenarioDefinitionSchema = z
  .object({
    kind: z.literal('experience'),
    id,
    title: line,
    subtitle: line,
    participants: z
      .array(z.object({ id, name: text, role: line }).strict())
      .min(1)
      .max(8),
    interactions: z.array(interaction).min(1).max(60),
    tasks: z.array(task).max(16).optional(),
    carryFrom: z.array(id).max(4).optional(),
  })
  .strict()
  .refine(({ participants, interactions, tasks = [], carryFrom = [], id: scenarioId }) => {
    const people = new Set(['player', ...participants.map(({ id }) => id)]);
    return (
      people.size === participants.length + 1 &&
      distinct(participants.map(({ name }) => name.toLowerCase())) &&
      distinct(interactions.map(({ id }) => id)) &&
      distinct(tasks.map(({ id }) => id)) &&
      distinct(carryFrom) &&
      !carryFrom.includes(scenarioId) &&
      tasks.every(
        ({ owner, eligible = [], status, required }) =>
          people.has(owner) &&
          distinct(eligible) &&
          eligible.every((id) => people.has(id)) &&
          (!required || status === 'done' || eligible.length > 0),
      ) &&
      interactions.every(({ personId, reply, id, needs, check, update, intent }) => {
        const work = update && tasks.find(({ id }) => id === update.taskId);
        return (
          (!personId || (personId !== 'player' && people.has(personId))) &&
          participants.some(({ name }) => name === reply.speaker) &&
          (needs ?? []).every(
            (need) => need !== id && interactions.some(({ id }) => id === need),
          ) &&
          (intent === 'check' ? !!tasks.find(({ id }) => id === check) : !check) &&
          (['commit', 'adjust', 'complete'].includes(intent)
            ? work?.status === 'pending' &&
              !!update &&
              work.eligible?.includes(update.owner) &&
              update.status === (intent === 'complete' ? 'done' : 'promised')
            : !update)
        );
      })
    );
  });

export const experienceScenarioTurnSchema = z
  .object({
    action: z.literal('experience'),
    groups: z.array(z.array(id).min(1).max(16)).min(1).max(12),
    targets: z
      .array(
        z.object({ targetId: id, dimension: z.enum(['grammar_production', 'writing']) }).strict(),
      )
      .max(8),
  })
  .strict()
  .refine(({ groups }) => distinct(groups.flat()));

export type ExperienceScenarioDefinition = z.infer<typeof experienceScenarioDefinitionSchema>;
export type ExperienceScenarioTurn = z.infer<typeof experienceScenarioTurnSchema>;
export type ExperienceInteraction = z.infer<typeof interaction>;
export type ExperienceTask = z.infer<typeof task>;
export type ExperienceTaskState = z.infer<typeof taskState>;

export function validExperienceTurns(
  definition: ExperienceScenarioDefinition,
  turns: readonly ExperienceScenarioTurn[],
) {
  if (!turns.length) return false;
  const seen = new Set<string>();
  for (const turn of turns) {
    for (const actionId of turn.groups.flat()) {
      const entry = definition.interactions.find(({ id }) => id === actionId);
      if (!entry || seen.has(actionId) || entry.needs?.some((id) => !seen.has(id))) return false;
    }
    for (const actionId of turn.groups.flat()) seen.add(actionId);
  }
  return seen.size === definition.interactions.length;
}
