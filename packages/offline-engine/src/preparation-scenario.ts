import type { LearningError } from '@lingoquest/contracts';
import type {
  PreparationScenarioDefinition,
  PreparationScenarioTurn,
} from '@lingoquest/course-pack';
import { z } from 'zod';
import type { ScenarioEvaluation, ScenarioReply } from './scenario';

const id = z.string().min(1).max(100);
const recordIds = z
  .array(id)
  .max(20)
  .refine((values) => new Set(values).size === values.length);
export const preparationScenarioStateSchema = z
  .object({
    kind: z.literal('preparation'),
    scenarioId: id,
    definitionDigest: z.string().regex(/^[a-f0-9]{64}$/),
    phase: z.enum(['gathering', 'complete']),
    known: recordIds,
    details: recordIds,
    records: recordIds,
    checked: recordIds,
    delivered: recordIds,
    reported: recordIds,
    adjusted: z.boolean(),
    work: z
      .array(
        z
          .object({
            itemId: id,
            ownerId: id,
            status: z.enum(['pending', 'committed', 'done']),
          })
          .strict(),
      )
      .max(12),
  })
  .strict();
export type PreparationScenarioState = z.infer<typeof preparationScenarioStateSchema>;

type Definition = PreparationScenarioDefinition;
type Turn = PreparationScenarioTurn;
type State = PreparationScenarioState;
type Fact = Definition['facts'][number];
type Item = Definition['items'][number];
type Person = Definition['participants'][number];
type Evaluation = ScenarioEvaluation<State>;
type Identity = Pick<State, 'scenarioId' | 'definitionDigest'>;
type MatchedClause = { outcome: 'target' | 'communication_only'; marker?: string };
const targetClause: MatchedClause = { outcome: 'target' };
const communicationClause: MatchedClause = { outcome: 'communication_only' };
const markersByPattern = new Map([
  ['pattern.u07_l02.experience', ['ever']],
  ['pattern.u07_l04.dated', ['finished-time']],
  ['pattern.miami.ready-question', ['yet']],
  ['pattern.miami.ready-update', ['already', 'just']],
]);
const coordinationIntents = new Set<Turn['intent']>(['commit', 'adjust', 'complete', 'confirm']);
const terminalPunctuation = /[?.!]+$/;

const normalized = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b(i|you|we|they)'ve\b/g, '$1 have')
    .replace(/\b(i|you|we|they|[a-z]+)'ll\b/g, '$1 will')
    .replace(/\b(he|she|[a-z]+)'s (?=already |just |done |[a-z]+)/g, '$1 has ')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\bhasn't\b/g, 'has not')
    .replace(/\bhaven't\b/g, 'have not')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(terminalPunctuation, '');
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alternatives = (values: readonly string[]) =>
  '(?:' + values.map((value) => escape(normalized(value))).join('|') + ')';
const line = (en: string, es: string) => ({ en, es });
const append = (values: readonly string[], value: string) =>
  values.includes(value) ? [...values] : [...values, value];

export function startPreparationScenario(definition: Definition, identity: Identity): State {
  return {
    ...identity,
    kind: 'preparation',
    phase: 'gathering',
    known: [...(definition.snapshot?.known ?? [])],
    details: [...(definition.snapshot?.details ?? [])],
    records: [...(definition.snapshot?.records ?? [])],
    checked: [],
    delivered: [],
    reported: [],
    adjusted: false,
    work: definition.items.map(({ id: itemId, initial, contactId, assignable }) => ({
      itemId,
      ownerId: assignable ? 'unassigned' : contactId,
      status: initial,
    })),
  };
}

export function continuePreparationScenario(definition: Definition, state: State, earlier: State) {
  if (definition.carryFrom !== earlier.scenarioId) return state;
  const ids = new Set(definition.facts.map(({ id }) => id));
  return {
    ...state,
    known: earlier.known.filter((id) => ids.has(id)),
    details: earlier.details.filter((id) => ids.has(id)),
    records: earlier.records.filter((id) => ids.has(id)),
  };
}

export function preparationTurnReady(turn: Turn, state?: State) {
  if (!state) return false;
  const ids = {
    experience: state.known,
    detail: state.details,
    record: state.records,
    check: state.checked,
    commit: state.work.flatMap(({ itemId, status }) => (status === 'committed' ? [itemId] : [])),
    adjust: state.adjusted ? ['adjusted'] : [],
    complete: state.reported,
    confirm: state.phase === 'complete' ? ['complete'] : [],
  }[turn.intent];
  return (
    ids.filter((id) => !turn.ids || turn.ids.includes(id) || turn.intent === 'adjust').length >=
    (turn.minimum ?? 1)
  );
}

export function preparationCanSelect(turn: Turn) {
  return ['experience', 'detail', 'check'].includes(turn.intent);
}

export function preparationQuestionNeedsClarification(turn: Turn, raw: string | undefined) {
  const ending = terminalPunctuation.exec(raw?.trim() ?? '')?.[0];
  return !preparationCanSelect(turn) && !!ending?.includes('?');
}

export function advancePreparationTurn(state: State, enteringCompletion: boolean): State {
  if (
    state.delivered.length ||
    !enteringCompletion ||
    !state.work.some(({ ownerId, status }) => status === 'committed' && ownerId === 'player')
  )
    return state;
  const delivered = state.work
    .filter(({ ownerId, status }) => status === 'committed' && ownerId !== 'player')
    .map(({ itemId }) => itemId);
  return {
    ...state,
    delivered,
    work: state.work.map((entry) =>
      delivered.includes(entry.itemId) ? { ...entry, status: 'done' } : entry,
    ),
  };
}

const explanations: Partial<Record<LearningError, string>> = {
  perfect_agreement: 'Usa have con I y you. Usa has con he, she o un solo nombre.',
  perfect_auxiliary: 'Incluye have o has antes del participio.',
  perfect_participle:
    'Después de have o has, usa el participio. Revisa la diferencia entre took y taken.',
  perfect_adverb:
    'Usa yet al final de una pregunta o una negación. Usa already o just antes del participio en una afirmación.',
  perfect_word_order: 'En la pregunta, coloca Have antes de you y ever antes del participio.',
  perfect_finished_time: 'Con un tiempo terminado como last June, usa el pasado simple.',
  miami_preparation_state: 'Distingue entre preguntar, prometer y registrar algo que ya se hizo.',
  miami_timeline_fact: 'Comprueba la fecha o el lugar en la línea de tiempo.',
  miami_experience_fact: 'Compara la persona, la acción y el dato exacto con tu libreta.',
  did_base: 'Después de did, usa el verbo base.',
  will_base: 'Después de will, usa el verbo base.',
};
function rejected(
  turn: Turn,
  feedbackEs: string,
  error?: LearningError,
  mismatch = true,
): Evaluation {
  return {
    verdict: {
      outcome: error && !mismatch ? 'incorrect' : mismatch ? 'context_mismatch' : 'ungradable',
      feedbackEs,
      ...(error && { error, targets: turn.errorTargets?.[error] ?? [] }),
    },
  };
}

function accepted(
  definition: Definition,
  turn: Turn,
  state: State,
  reply: ScenarioReply,
  evidenceId: string,
  clause = targetClause,
): Evaluation {
  const targets =
    clause.outcome === 'target'
      ? (turn.targets[turn.intent] ?? []).filter(({ targetId }) => {
          const markers = markersByPattern.get(targetId);
          return !markers || markers.includes(clause.marker ?? '');
        })
      : [];
  return {
    state,
    reply,
    verdict: {
      outcome: clause.outcome,
      evidenceContext: `${definition.id}.${turn.intent}.${evidenceId}`,
      targets,
    },
  };
}

function languageError(
  definition: Definition,
  input: string,
  turn: Turn,
): LearningError | undefined {
  const names = alternatives([...definition.participants.map(({ name }) => name), 'he', 'she']);
  const verbs = [...definition.facts, ...definition.items].map(({ verb }) => verb);
  const wrongParticiples = alternatives(
    verbs
      .filter(({ base, past, participle }) => base !== participle || past !== participle)
      .flatMap(({ base, past, participle }) =>
        [base, past].filter(
          (form) => form !== participle && !verbs.some((verb) => verb.participle === form),
        ),
      ),
  );
  const wrongBaseForms = alternatives(
    verbs.flatMap(({ base, past, participle }) =>
      [past, participle].filter((form) => form !== base),
    ),
  );
  if (new RegExp(`^(?:has (?:you|i)|i has|have ${names}|${names} have)\\b`).test(input))
    return 'perfect_agreement';
  if (/\b(?:last \w+|yesterday|in [0-9]{4})\b/.test(input) && /\b(?:have|has)\b/.test(input))
    return 'perfect_finished_time';
  if (
    new RegExp(
      `\\b(?:have|has|have you|has ${names}) (?:ever |already |just )?${wrongParticiples} `,
    ).test(input)
  )
    return 'perfect_participle';
  if (/^(?:you (?:ever|have ever)|have ever you)\b/.test(input))
    return /\bhave\b/.test(input) ? 'perfect_word_order' : 'perfect_auxiliary';
  if (new RegExp(`^(?:when|where) did you ${wrongBaseForms}\\b`).test(input)) return 'did_base';
  if (new RegExp(`\\bwill ${wrongBaseForms}\\b`).test(input)) return 'will_base';
  if (
    /\b(?:have|has|have you) yet\b/.test(input) ||
    (turn.intent === 'complete' &&
      /\byet\b/.test(input) &&
      /\b(?:have|has)\b/.test(input) &&
      !/\bnot\b/.test(input))
  )
    return 'perfect_adverb';
  if (/\b(?:never|not)\b/.test(input) && ['record', 'complete', 'commit'].includes(turn.intent))
    return 'miami_preparation_state';
  if (turn.intent === 'complete' && new RegExp(`^(?:i|${names}) (?:already|just)\\b`).test(input))
    return 'perfect_auxiliary';
}

function matchesExperience(fact: Fact, input: string): MatchedClause | undefined {
  const objects = alternatives(fact.objects);
  const perfect = new RegExp(
    `^have you (?:(ever) )?${fact.verb.participle} ${objects}(?: before)?$`,
  ).exec(input);
  if (perfect) return { ...targetClause, marker: perfect[1] };
  if (
    new RegExp(
      `^did you (?:ever )?${fact.pastQuestionVerb ?? fact.verb.base} ${objects}(?: before)?$`,
    ).test(input)
  )
    return communicationClause;
}

function matchesDetail(fact: Fact, input: string) {
  const objects = alternatives([...fact.objects, 'it']);
  const focus = fact.detail?.place ? '(?:when|where)' : 'when';
  return !!fact.detail && new RegExp(`^${focus} did you ${fact.verb.base} ${objects}$`).test(input);
}

function matchesRecord(fact: Fact, speaker: Person, input: string): MatchedClause | undefined {
  if (!fact.detail) return;
  const object = alternatives([...fact.objects, 'it']);
  const time = alternatives(fact.detail.time);
  const place = fact.detail.place && `(?:at |in )?${alternatives(fact.detail.place)}`;
  const factStatement = `${escape(normalized(speaker.name))} ${fact.verb.past} ${object}`;
  const dateFirst = new RegExp(`^${time},? ${factStatement}${place ? `(?: ${place})?` : ''}$`);
  if (dateFirst.test(input)) return { ...targetClause, marker: 'finished-time' };

  const firstDate = `(${time})`;
  const details = place ? `(?:${firstDate}(?: ${place})?|${place}(?: (${time}))?)` : firstDate;
  const match = new RegExp(`^${factStatement} ${details}$`).exec(input);
  if (!match) return;
  const [, dateBeforePlace, dateAfterPlace] = match;
  return {
    ...targetClause,
    marker: dateBeforePlace || dateAfterPlace ? 'finished-time' : undefined,
  };
}

function experienceTurn(
  definition: Definition,
  state: State,
  turn: Turn,
  input: string,
  person: Person,
): Evaluation {
  const { intent } = turn;
  const candidates = definition.facts.filter(
    ({ id, personId }) =>
      (!turn.ids || turn.ids.includes(id)) && (intent === 'record' || personId === person.id),
  );
  for (const fact of candidates) {
    const { id, detail } = fact;
    const witness = definition.participants.find((candidate) => candidate.id === fact.personId)!;
    const clause =
      intent === 'experience'
        ? matchesExperience(fact, input)
        : intent === 'detail'
          ? matchesDetail(fact, input) && targetClause
          : matchesRecord(fact, witness, input);
    if (!clause) continue;
    const field = intent === 'experience' ? 'known' : intent === 'detail' ? 'details' : 'records';
    if (state[field].includes(id))
      return rejected(turn, 'Ya anotaste ese dato. Consulta el siguiente de la libreta.');
    if (intent === 'detail' && !state.known.includes(id))
      return rejected(
        turn,
        'Primero pregunta si esa persona tiene esa experiencia.',
        'miami_experience_fact',
      );
    if (intent === 'record' && !state.details.includes(id))
      return rejected(
        turn,
        'Primero comprueba el detalle con la persona que lo vivió.',
        'miami_experience_fact',
      );
    const reply =
      intent === 'experience'
        ? { speaker: witness.name, line: fact.experience }
        : intent === 'detail'
          ? { speaker: witness.name, line: detail!.reply }
          : {
              speaker: definition.participants.find(({ id }) => id === definition.coordinatorId)!
                .name,
              line: detail!.record,
            };
    return accepted(
      definition,
      turn,
      { ...state, [field]: append(state[field], id) },
      reply,
      id,
      clause,
    );
  }
  const error = languageError(definition, input, turn);
  return error
    ? rejected(turn, explanations[error]!, error, false)
    : rejected(
        turn,
        'Verifica la persona, la actividad y, si corresponde, el momento o el lugar registrado.',
        intent === 'record' ? 'miami_timeline_fact' : 'miami_experience_fact',
      );
}

function pendingReply(item: Item, person: Person, state: State): ScenarioReply {
  const current = state.work.find(({ itemId }) => item.id === itemId)!;
  if (current.ownerId === person.id && current.status === 'done' && item.assignable)
    return {
      speaker: person.name,
      line: line(
        `I've just ${item.verb.participle} ${item.objects[0]}.`,
        `Acabo de terminar esta tarea: ${item.label.es.toLowerCase()}.`,
      ),
    };
  if (current.ownerId === person.id && current.status === 'committed')
    return {
      speaker: person.name,
      line: line(
        `I'll ${item.verb.base} ${item.objects[0]}. I haven't done it yet.`,
        `Me encargo de la tarea. Todavía falta: ${item.label.es.toLowerCase()}.`,
      ),
    };
  if (item.assignable && current.status === 'done')
    return {
      speaker: person.name,
      line: line(`Yes, it's ready. I've checked the list.`, 'Sí, ya está listo. Revisé la lista.'),
    };
  if (item.assignable && current.ownerId !== person.id && current.ownerId !== 'unassigned')
    return {
      speaker: person.name,
      line: line(
        `It's on the list, but it isn't ready yet.`,
        'Está en la lista y todavía no está listo.',
      ),
    };
  return { speaker: person.name, line: item.reply };
}

function checkTurn(
  definition: Definition,
  state: State,
  turn: Turn,
  input: string,
  person: Person,
): Evaluation {
  for (const item of definition.items) {
    if ((turn.ids && !turn.ids.includes(item.id)) || item.contactId !== person.id) continue;
    const objects = alternatives(item.objects);
    const predicate = `${item.verb.participle} ${objects}`;
    const target = new RegExp(
      `^have you (?:(already|just) ${predicate}|${predicate}(?: (already|yet))?)$`,
    ).exec(input);
    const alternative = new RegExp(`^did you ${item.verb.base} ${objects}(?: yet)?$`).test(input);
    if (!target && !alternative) continue;
    if (state.checked.includes(item.id))
      return rejected(turn, 'Esta verificación ya está en tu lista.');
    return accepted(
      definition,
      turn,
      { ...state, checked: append(state.checked, item.id) },
      pendingReply(item, person, state),
      item.id,
      target ? { ...targetClause, marker: target[1] ?? target[2] } : communicationClause,
    );
  }
  const error = languageError(definition, input, turn);
  return error
    ? rejected(turn, explanations[error]!, error, false)
    : rejected(
        turn,
        'Pregunta por un elemento indicado a la persona encargada de revisarlo.',
        'miami_preparation_state',
      );
}

function assignmentReply(definition: Definition, item: Item, ownerId: string): ScenarioReply {
  const partner = definition.participants.find(({ id }) => id === definition.coWorkerId)!;
  return ownerId === 'player'
    ? {
        speaker: partner.name,
        line: line(
          `Thanks. You’re going to ${item.verb.base} ${item.objects[0]}.`,
          `Gracias. Tú te encargas: ${item.label.es.toLowerCase()}.`,
        ),
      }
    : {
        speaker: partner.name,
        line: line(
          `I'll ${item.verb.base} ${item.objects[0]}.`,
          `Yo me encargo: ${item.label.es.toLowerCase()}.`,
        ),
      };
}

function adjustmentReply(
  definition: Definition,
  playerItem: Item,
  partnerItem: Item,
): ScenarioReply {
  const partner = definition.participants.find(({ id }) => id === definition.coWorkerId)!;
  return {
    speaker: partner.name,
    line: line(
      `Okay. You’ll ${playerItem.verb.base} ${playerItem.objects[0]}, and I’ll ${partnerItem.verb.base} ${partnerItem.objects[0]}.`,
      `De acuerdo. Tú te encargas de esta tarea: ${playerItem.label.es.toLowerCase()}. Yo me encargo de esta otra: ${partnerItem.label.es.toLowerCase()}.`,
    ),
  };
}

function completionReply(definition: Definition, item: Item, ownerId: string): ScenarioReply {
  const partner = definition.participants.find(({ id }) => id === definition.coWorkerId)!;
  return ownerId === 'player'
    ? {
        speaker: partner.name,
        line: line(
          `Thanks. You've ${item.verb.participle} ${item.objects[0]}.`,
          `Gracias. Ya registré la tarea que terminaste: ${item.label.es.toLowerCase()}.`,
        ),
      }
    : {
        speaker: partner.name,
        line: line(
          `Yes, I've just ${item.verb.participle} ${item.objects[0]}.`,
          `Sí. Acabo de terminar esta tarea: ${item.label.es.toLowerCase()}.`,
        ),
      };
}

function coordinatorReply(definition: Definition): ScenarioReply {
  return {
    speaker: definition.participants.find(({ id }) => id === definition.coordinatorId)!.name,
    line: definition.confirm!,
  };
}

function workTurn(definition: Definition, state: State, turn: Turn, input: string): Evaluation {
  const partner = definition.participants.find(({ id }) => id === definition.coWorkerId);
  if (!partner) return rejected(turn, 'No hay un reparto de tareas en esta actividad.');
  const allowed = definition.items.filter(
    (item) => item.assignable && (!turn.ids || turn.ids.includes(item.id)),
  );
  const partnerName = escape(normalized(partner.name));
  const command = (item: Item) => `${item.verb.base} ${alternatives(item.objects)}`;
  if (turn.intent === 'adjust') {
    for (const playerItem of allowed) {
      const partnerItem = allowed.find(({ id }) => id !== playerItem.id);
      if (!partnerItem || state.adjusted || state.delivered.length) continue;
      const original = state.work.find(({ itemId }) => itemId === playerItem.id);
      const other = state.work.find(({ itemId }) => itemId === partnerItem.id);
      if (
        original?.status !== 'committed' ||
        other?.status !== 'committed' ||
        original.ownerId !== partner.id ||
        other.ownerId !== 'player'
      )
        continue;
      const swap = new RegExp(
        `^i will ${command(playerItem)} instead,? and ${partnerName} will ${command(partnerItem)}$`,
      );
      if (!swap.test(input)) continue;
      const work = state.work.map((entry) =>
        entry.itemId === playerItem.id
          ? { ...entry, ownerId: 'player' }
          : entry.itemId === partnerItem.id
            ? { ...entry, ownerId: partner.id }
            : entry,
      );
      return accepted(
        definition,
        turn,
        { ...state, work, adjusted: true },
        adjustmentReply(definition, playerItem, partnerItem),
        playerItem.id,
      );
    }
    const error = languageError(definition, input, turn);
    return error
      ? rejected(turn, explanations[error]!, error, false)
      : rejected(
          turn,
          'Indica quién hará cada una de las dos tareas. Solo puedes cambiarlas antes de la entrega.',
          'miami_preparation_state',
        );
  }
  for (const item of allowed) {
    const workItem = state.work.find(({ itemId }) => itemId === item.id)!;
    if (turn.intent === 'commit') {
      const assignment = new RegExp(`^(i|${partnerName}) will ${command(item)}$`).exec(input);
      if (!assignment) continue;
      const ownerId = assignment[1] === 'i' ? 'player' : partner.id;
      if (
        workItem.status !== 'pending' ||
        state.work.some(
          ({ ownerId: other, status, itemId }) =>
            itemId !== item.id &&
            other === ownerId &&
            status !== 'pending' &&
            definition.items.some(({ id, assignable }) => id === itemId && assignable),
        )
      )
        return rejected(
          turn,
          'Cada persona debe encargarse de una tarea pendiente. Revisa el reparto.',
          'miami_preparation_state',
        );
      const work = state.work.map((entry) =>
        entry.itemId === item.id ? { ...entry, ownerId, status: 'committed' as const } : entry,
      );
      return accepted(
        definition,
        turn,
        { ...state, work },
        assignmentReply(definition, item, ownerId),
        item.id,
      );
    }
    if (turn.intent === 'complete') {
      const owner = workItem.ownerId === 'player' ? 'i' : partnerName;
      const auxiliary = owner === 'i' ? 'have' : 'has';
      const objects = alternatives(item.objects);
      const target = new RegExp(
        `^${owner} ${auxiliary} (?:(already|just) )?${item.verb.participle} ${objects}$`,
      ).exec(input);
      const alternative = new RegExp(`^${owner} (?:just )?${item.verb.past} ${objects}$`).test(
        input,
      );
      if (!target && !alternative) continue;
      const canDeliver =
        workItem.ownerId === 'player' &&
        workItem.status === 'committed' &&
        state.delivered.length > 0;
      if ((!canDeliver && !state.delivered.includes(item.id)) || state.reported.includes(item.id))
        return rejected(
          turn,
          'La tarea aún no se ha entregado o ya está registrada. Verifica la lista.',
          'miami_preparation_state',
        );
      const work = state.work.map((entry) =>
        entry.itemId === item.id ? { ...entry, status: 'done' as const } : entry,
      );
      return accepted(
        definition,
        turn,
        {
          ...state,
          work,
          reported: append(state.reported, item.id),
          delivered: append(state.delivered, item.id),
        },
        completionReply(definition, item, workItem.ownerId),
        item.id,
        target ? { ...targetClause, marker: target[1] } : communicationClause,
      );
    }
  }
  const error = languageError(definition, input, turn);
  return error
    ? rejected(turn, explanations[error]!, error, false)
    : rejected(
        turn,
        'Comprueba quién se encarga, qué debe hacer y si la tarea ya se entregó.',
        'miami_preparation_state',
      );
}

function compatibleState(definition: Definition, state: State) {
  const work = new Map(state.work.map((entry) => [entry.itemId, entry]));
  return (
    state.work.length === definition.items.length &&
    definition.items.every((item) => {
      const entry = work.get(item.id);
      if (!entry) return false;
      if (!item.assignable)
        return entry.ownerId === item.contactId && entry.status === item.initial;
      if (entry.status === 'pending') return entry.ownerId === 'unassigned';
      return (
        (entry.ownerId === 'player' || entry.ownerId === definition.coWorkerId) &&
        (entry.status !== 'done' || state.delivered.includes(item.id))
      );
    })
  );
}

export function evaluatePreparationTurn(
  definition: Definition,
  state: State,
  turn: Turn,
  raw: string | undefined,
  personId?: string,
): Evaluation {
  if (!compatibleState(definition, state))
    return rejected(turn, 'Vuelve a abrir la actividad para recuperar la libreta.');
  const input = normalized(raw ?? '');
  if (!input || !/[a-z]/.test(input))
    return rejected(turn, 'Escribe una respuesta en inglés.', undefined, false);
  if (state.phase === 'complete') return rejected(turn, 'Esta salida ya quedó registrada.');
  if (preparationQuestionNeedsClarification(turn, raw))
    return rejected(
      turn,
      'La respuesta termina con un signo de interrogación. Escribe una afirmación para registrarla.',
      undefined,
      false,
    );
  if (turn.intent === 'confirm') {
    if (
      !definition.confirm ||
      (definition.experienceAssignments ?? []).some(
        ({ factId }) => !state.records.includes(factId),
      ) ||
      definition.items.some(
        (item) =>
          item.required &&
          (!state.work.some(({ itemId, status }) => itemId === item.id && status === 'done') ||
            (item.assignable && !state.reported.includes(item.id))),
      )
    )
      return rejected(
        turn,
        'Antes de confirmar, registra las tareas obligatorias y las notas del grupo.',
        'miami_preparation_state',
      );
    if (!['we are ready to go', 'we are ready', 'everything is ready'].includes(input))
      return rejected(turn, 'Confirma que el grupo ya puede salir.', 'miami_preparation_state');
    return accepted(
      definition,
      turn,
      { ...state, phase: 'complete' },
      coordinatorReply(definition),
      'group',
    );
  }
  if (coordinationIntents.has(turn.intent)) return workTurn(definition, state, turn, input);
  const person = definition.participants.find(
    ({ id }) => id === (personId ?? definition.participants[0].id),
  );
  if (!person)
    return rejected(turn, 'Selecciona a una persona del grupo.', 'miami_experience_fact');
  return turn.intent === 'check'
    ? checkTurn(definition, state, turn, input, person)
    : experienceTurn(definition, state, turn, input, person);
}

export function preparationScenarioVoiceLines(definition: Definition, turn: Turn) {
  const allowed = (id: string) => !turn.ids || turn.ids.includes(id);
  const coordinator = definition.participants.find(({ id }) => id === definition.coordinatorId)!;
  const partner = definition.participants.find(({ id }) => id === definition.coWorkerId);
  if (turn.intent === 'confirm') return definition.confirm ? [coordinatorReply(definition)] : [];
  if (turn.intent === 'experience' || turn.intent === 'detail' || turn.intent === 'record')
    return definition.facts
      .filter(({ id, detail }) => allowed(id) && (turn.intent === 'experience' || !!detail))
      .map((fact) => ({
        speaker:
          turn.intent === 'record'
            ? coordinator.name
            : definition.participants.find(({ id }) => id === fact.personId)!.name,
        line:
          turn.intent === 'experience'
            ? fact.experience
            : turn.intent === 'detail'
              ? fact.detail!.reply
              : fact.detail!.record,
      }));
  const items = definition.items.filter(
    ({ id, assignable }) => allowed(id) && (turn.intent === 'check' || assignable),
  );
  if (turn.intent === 'check') {
    const initial = startPreparationScenario(definition, {
      scenarioId: definition.id,
      definitionDigest: '',
    });
    return items.flatMap((item) => {
      const contact = definition.participants.find(({ id }) => id === item.contactId)!;
      if (!item.assignable) return [pendingReply(item, contact, initial)];
      return [
        pendingReply(item, contact, initial),
        ...(['committed', 'done'] as const).flatMap((status) =>
          [contact.id, 'player'].map((ownerId) =>
            pendingReply(item, contact, {
              ...initial,
              work: [{ itemId: item.id, ownerId, status }],
            }),
          ),
        ),
      ];
    });
  }
  if (!partner) return [];
  if (turn.intent === 'adjust')
    return items.flatMap((item) =>
      items
        .filter(({ id }) => id !== item.id)
        .map((other) => adjustmentReply(definition, item, other)),
    );
  const reply = turn.intent === 'commit' ? assignmentReply : completionReply;
  return items.flatMap((item) =>
    ['player', partner.id].map((ownerId) => reply(definition, item, ownerId)),
  );
}
