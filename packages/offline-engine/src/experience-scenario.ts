import { z } from 'zod';
import {
  equivalentAnswerText,
  normalizeAnswerText,
  type LearningError,
} from '@lingoquest/contracts';
import type {
  ExperienceInteraction,
  ExperienceScenarioDefinition,
  ExperienceScenarioTurn,
} from '@lingoquest/course-pack';
import type { ScenarioEvaluation, ScenarioReply } from './scenario';

const id = z.string().min(1).max(100);
const line = z.object({ en: z.string().min(1).max(500), es: z.string().min(1).max(500) }).strict();
const note = z
  .object({
    id,
    kind: z.enum(['experience', 'choose', 'detail', 'record']),
    label: line,
  })
  .strict();
export const experienceScenarioStateSchema = z
  .object({
    kind: z.literal('experience'),
    scenarioId: id,
    definitionDigest: z.string().regex(/^[0-9a-f]{64}$/),
    phase: z.enum(['open', 'complete']),
    notes: z.array(note).max(40),
    work: z
      .array(
        z
          .object({ taskId: id, owner: id, status: z.enum(['pending', 'promised', 'done']) })
          .strict(),
      )
      .max(16),
    checked: z.array(id).max(16),
    submitted: z.array(z.object({ actionId: id, answer: z.string().max(2000) }).strict()).max(60),
  })
  .strict();
export type ExperienceScenarioState = z.infer<typeof experienceScenarioStateSchema>;

export function startExperienceScenario(
  definition: ExperienceScenarioDefinition,
  identity: Pick<ExperienceScenarioState, 'scenarioId' | 'definitionDigest'>,
): ExperienceScenarioState {
  return {
    ...identity,
    kind: 'experience',
    phase: 'open',
    notes: [],
    work: (definition.tasks ?? []).map(({ id: taskId, owner, status }) => ({
      taskId,
      owner,
      status,
    })),
    checked: [],
    submitted: [],
  };
}

export function continueExperienceScenario(
  definition: ExperienceScenarioDefinition,
  fresh: ExperienceScenarioState,
  history: Readonly<Record<string, ExperienceScenarioState>> = {},
): ExperienceScenarioState {
  const notes = new Map(
    (definition.carryFrom ?? []).flatMap((id) =>
      (history[id]?.notes ?? []).map((entry) => [entry.id, entry] as const),
    ),
  );
  return { ...fresh, notes: [...notes.values()] };
}

export function experienceTurnReady(
  turn: ExperienceScenarioTurn,
  state: ExperienceScenarioState | undefined,
) {
  return turn.groups.every((group) =>
    state?.submitted.some(({ actionId }) => group.includes(actionId)),
  );
}

export function experienceTurnHasSpeaker(
  definition: ExperienceScenarioDefinition,
  turn: ExperienceScenarioTurn,
) {
  return definition.interactions.some(
    ({ id, personId }) => !!personId && turn.groups.some((group) => group.includes(id)),
  );
}

function feedback(
  feedbackEs: string,
  error: LearningError,
  outcome: 'incorrect' | 'context_mismatch' = 'context_mismatch',
): ScenarioEvaluation<ExperienceScenarioState> {
  return { verdict: { outcome, feedbackEs, error } };
}

function errorForAttempt(
  input: string,
  action: ExperienceInteraction['intent'],
): ScenarioEvaluation<ExperienceScenarioState> {
  const text = normalizeAnswerText(input);
  if (
    /\b(?:have|has)(?:n't)? (?:i|we|you|they|he|she|kim|nico|maya|leo)? ?(?:ever |never |already |just |not )?(?:took|went)\b/.test(
      text,
    )
  )
    return feedback(
      'Usa el participio después de have o has: taken o been, según el verbo.',
      'perfect_participle',
      'incorrect',
    );
  if (
    /(?:\b(?:have|has)\b|'ve\b|'s (?:already |just )?(?:taken|brought|been|packed)).*\b(?:last (?:may|june|april|july|year)|yesterday|in \d{4})\b/.test(
      text,
    )
  )
    return feedback(
      'Ese período ya terminó. Usa el pasado simple para ubicar el hecho.',
      'perfect_finished_time',
      'incorrect',
    );
  if (
    /^has (?:i|we|you|they)\b|^(?:i|we|you|they) has\b|^have (?:kim|nico|maya|leo|he|she)\b|^(?:kim|nico|maya|leo|he|she) have\b/.test(
      text,
    )
  )
    return feedback(
      'Revisa quién realiza la acción y la forma de have que le corresponde.',
      'perfect_agreement',
      'incorrect',
    );
  if (/^when did \w+ (?:took|bought|brought|tried|went|packed)\b/.test(text))
    return feedback('Después de did, usa la forma base del verbo.', 'did_base', 'incorrect');
  if (/^\w+ will (?:checked|brought|packed)\b/.test(text))
    return feedback('Después de will, usa la forma base del verbo.', 'will_base', 'incorrect');
  if ((action === 'experience' || action === 'check') && /^\w+ (?:have|has)\b/.test(text))
    return feedback(
      'Tu respuesta está en forma de afirmación. Pon have o has antes del sujeto para preguntar.',
      'perfect_order',
      'incorrect',
    );
  if (
    (action === 'experience' || action === 'check') &&
    /^\w+ (?:ever |already |just )?(?:taken|been|packed|printed|checked|brought)\b/.test(text)
  )
    return feedback(
      'Incluye have o has antes del sujeto y del participio.',
      'perfect_auxiliary',
      'incorrect',
    );
  if (
    action === 'complete' ||
    action === 'check' ||
    action === 'commit' ||
    action === 'adjust' ||
    action === 'confirm'
  ) {
    if (
      /\b(?:have|has) yet (?:checked|brought|packed|printed)\b/.test(text) ||
      /\b(?:already just|just already|already yet|just yet)\b/.test(text) ||
      (action === 'complete' && /\byet$/.test(text) && !/\b(?:not|haven't|hasn't)\b/.test(text))
    )
      return feedback(
        'Comprueba la posición de already, just o yet y el estado exacto del objeto.',
        'perfect_adverb',
        'incorrect',
      );
    return feedback(
      'Verifica el objeto, quién se encarga y qué está realmente terminado en el cuaderno.',
      'miami_preparation',
    );
  }
  return feedback(
    'Compara la persona, la acción y el dato concreto con las pistas del cuaderno.',
    'miami_fact',
  );
}

export function evaluateExperienceTurn(
  definition: ExperienceScenarioDefinition,
  state: ExperienceScenarioState,
  turn: ExperienceScenarioTurn,
  input: string | undefined,
  personId?: string,
): ScenarioEvaluation<ExperienceScenarioState> {
  if (!input?.trim()) return { verdict: { outcome: 'ungradable' } };
  const reject = (result: ScenarioEvaluation<ExperienceScenarioState>) => ({
    verdict: { ...result.verdict, targets: turn.targets },
  });
  const selected = personId ?? definition.participants[0].id;
  const turnIds = new Set(turn.groups.flat());
  const choices = definition.interactions.filter(({ id }) => turnIds.has(id));
  const matching = choices.flatMap((choice) =>
    choice.answers.some((model) => equivalentAnswerText(input, model))
      ? [{ choice, target: true }]
      : (choice.alternatives ?? []).some((model) => equivalentAnswerText(input, model))
        ? [{ choice, target: false }]
        : [],
  );
  const accepted = matching.find(({ choice }) => !choice.personId || choice.personId === selected);
  if (!accepted) {
    if (matching.length)
      return reject(
        feedback(
          'Selecciona a la persona que conoce ese dato y vuelve a hacerle la pregunta.',
          'miami_fact',
        ),
      );
    return choices[0]
      ? reject(errorForAttempt(input, choices[0].intent))
      : { verdict: { outcome: 'ungradable' } };
  }
  const { choice, target } = accepted;
  const submitted = (id: string) => state.submitted.some(({ actionId }) => actionId === id);
  if (choice.needs?.some((id) => !submitted(id)))
    return reject(
      feedback('Primero verifica el dato con la persona que vivió esa experiencia.', 'miami_fact'),
    );

  const update = choice.update;
  const current = update && state.work.find(({ taskId }) => taskId === update.taskId);
  const duplicate = submitted(choice.id);
  if (
    duplicate &&
    (!update || (current?.owner === update.owner && current.status === update.status))
  )
    return {
      verdict: {
        outcome: 'communication_only',
        duplicate: true,
        feedbackEs: 'Ese dato ya está en el cuaderno.',
      },
      reply: choice.reply,
    };

  if (state.phase === 'complete')
    return reject(
      feedback('Esta lista ya está cerrada. Revisa lo que quedó registrado.', 'miami_preparation'),
    );
  if (
    update &&
    (!current ||
      (choice.intent === 'commit' && current.status !== 'pending') ||
      (choice.intent === 'adjust' &&
        (current.status !== 'promised' || current.owner === update.owner)) ||
      (choice.intent === 'complete' &&
        (current.status !== 'promised' || current.owner !== update.owner)))
  ) {
    return reject(
      feedback(
        'Mira quién tiene el encargo y su estado. Cambia la persona solo si hay un compromiso pendiente.',
        'miami_preparation',
      ),
    );
  }
  if (
    choice.intent === 'confirm' &&
    (definition.tasks ?? []).some(
      ({ id, required }) =>
        required && !state.work.some(({ taskId, status }) => taskId === id && status === 'done'),
    )
  ) {
    return reject(
      feedback('Confirma cada tarea obligatoria antes de cerrar la lista.', 'miami_preparation'),
    );
  }

  return {
    verdict: {
      outcome: target ? 'target' : 'communication_only',
      evidenceContext: `${definition.id}.${choice.id}`,
      feedbackEs: target
        ? 'El cuaderno refleja la información que confirmaste.'
        : 'Tu respuesta permite avanzar. Practica la construcción de esta actividad en otra pregunta.',
      targets: target ? turn.targets : [],
    },
    state: {
      ...state,
      phase: choice.intent === 'confirm' ? 'complete' : state.phase,
      notes: choice.note ? [...state.notes, { id: choice.id, ...choice.note }] : state.notes,
      work: update
        ? state.work.map((entry) => (entry.taskId === update.taskId ? update : entry))
        : state.work,
      checked:
        choice.check && !state.checked.includes(choice.check)
          ? [...state.checked, choice.check]
          : state.checked,
      submitted: [...state.submitted, { actionId: choice.id, answer: input.trim() }],
    },
    reply: choice.reply,
  };
}

export function experienceScenarioPhrases(
  definition: ExperienceScenarioDefinition,
): ScenarioReply[] {
  return definition.interactions.map(({ reply }) => reply);
}
