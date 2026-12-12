import { learningErrorSchema } from '@lingoquest/contracts';
import { z } from 'zod';

const id = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/)
  .max(100);
const text = z.string().trim().min(1).max(500);
const line = z.object({ en: text, es: text }).strict();
const verb = z.object({ base: text, past: text, participle: text }).strict();
const ids = z
  .array(id)
  .max(20)
  .refine((values) => new Set(values).size === values.length);
const aliases = z.array(text).min(1).max(12);
const fact = z
  .object({
    id,
    personId: id,
    activity: line,
    verb,
    pastQuestionVerb: text.optional(),
    objects: aliases,
    experience: line,
    detail: z
      .object({
        time: aliases,
        place: aliases.optional(),
        reply: line,
        record: line,
      })
      .strict()
      .optional(),
  })
  .strict();
const item = z
  .object({
    id,
    label: line,
    verb,
    objects: aliases,
    contactId: id,
    initial: z.enum(['pending', 'done']),
    reply: line,
    assignable: z.literal(true).optional(),
    required: z.literal(true).optional(),
  })
  .strict();

export const preparationScenarioDefinitionSchema = z
  .object({
    kind: z.literal('preparation'),
    id,
    carryFrom: id.optional(),
    title: line,
    participants: z
      .array(z.object({ id, name: text, role: line }).strict())
      .min(2)
      .max(8),
    facts: z.array(fact).min(2).max(20),
    items: z.array(item).max(12),
    snapshot: z.object({ known: ids, details: ids, records: ids }).strict().optional(),
    experienceAssignments: z
      .array(z.object({ factId: id, role: line }).strict())
      .max(12)
      .optional(),
    coordinatorId: id,
    coWorkerId: id.optional(),
    confirm: line.optional(),
  })
  .strict()
  .refine(
    ({
      id: scenarioId,
      carryFrom,
      participants,
      facts,
      items,
      snapshot,
      experienceAssignments,
      coordinatorId,
      coWorkerId,
      confirm,
    }) => {
      const people = new Set(participants.map(({ id }) => id));
      const experiences = new Set(facts.map(({ id }) => id));
      const detailIds = new Set(facts.filter(({ detail }) => detail).map(({ id }) => id));
      const work = items.filter(({ assignable }) => assignable);
      return (
        carryFrom !== scenarioId &&
        !people.has('player') &&
        people.size === participants.length &&
        experiences.size === facts.length &&
        new Set(items.map(({ id }) => id)).size === items.length &&
        people.has(coordinatorId) &&
        facts.every(({ personId }) => people.has(personId)) &&
        items.every(
          ({ contactId, assignable, required, initial }) =>
            people.has(contactId) &&
            (!required || initial === 'done' || assignable) &&
            (!assignable || (initial === 'pending' && required)),
        ) &&
        (work.length
          ? work.length === 2 && !!coWorkerId && people.has(coWorkerId) && !!confirm
          : !coWorkerId) &&
        (!snapshot ||
          (!!carryFrom &&
            snapshot.known.every((id) => experiences.has(id)) &&
            snapshot.details.every((id) => snapshot.known.includes(id) && detailIds.has(id)) &&
            snapshot.records.every((id) => snapshot.details.includes(id)))) &&
        (experienceAssignments ?? []).every(({ factId }) => detailIds.has(factId))
      );
    },
  );

const intent = z.enum([
  'experience',
  'detail',
  'record',
  'check',
  'commit',
  'adjust',
  'complete',
  'confirm',
]);
const references = z
  .array(
    z
      .object({
        targetId: text,
        dimension: z.enum(['grammar_production', 'writing', 'vocabulary_recall']),
      })
      .strict(),
  )
  .max(12);

export const preparationScenarioTurnSchema = z
  .object({
    action: z.literal('preparation'),
    intent,
    ids: ids.optional(),
    minimum: z.number().int().min(1).max(20).optional(),
    targets: z.record(z.string(), references),
    errorTargets: z.record(learningErrorSchema, references).optional(),
  })
  .strict();

export type PreparationScenarioDefinition = z.infer<typeof preparationScenarioDefinitionSchema>;
export type PreparationScenarioTurn = z.infer<typeof preparationScenarioTurnSchema>;

export function validPreparationTurns(
  definition: PreparationScenarioDefinition,
  turns: readonly PreparationScenarioTurn[],
) {
  const itemIntents = ['check', 'commit', 'adjust', 'complete'];
  return (
    !!turns.length &&
    turns.every((turn) => {
      if (turn.intent === 'confirm') return !!definition.confirm && !turn.ids && !turn.minimum;
      const eligible = itemIntents.includes(turn.intent)
        ? definition.items.filter((item) => turn.intent === 'check' || item.assignable)
        : definition.facts.filter((fact) => turn.intent === 'experience' || fact.detail);
      const allowed = turn.ids ?? eligible.map(({ id }) => id);
      return (
        allowed.length >= (turn.minimum ?? 1) &&
        allowed.every((id) => eligible.some((entry) => entry.id === id))
      );
    })
  );
}
