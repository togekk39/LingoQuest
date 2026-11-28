import { z } from 'zod';
import {
  planSlotSchema,
  type PlanScenarioDefinition,
  type PlanScenarioTurn,
  type PlanSlot,
} from '@lingoquest/course-pack';
import type { LearningError } from '@lingoquest/contracts';
import type { ScenarioEvaluation } from './scenario';
import { readPlanLanguage } from './plan-language';

const id = z.string().min(1).max(100);
const status = z.enum(['draft', 'proposed', 'confirmed', 'cancelled', 'superseded']);
const proposal = planSlotSchema.extend({
  status,
  responses: z.record(z.enum(['accepted', 'declined'])),
});
export const planScenarioStateSchema = z
  .object({
    kind: z.literal('plan'),
    scenarioId: id,
    definitionDigest: z.string().regex(/^[a-f0-9]{64}$/),
    phase: z.enum(['planning', 'changed', 'settled', 'complete']),
    originalStatus: status,
    eventId: id.optional(),
    consulted: z.array(id).max(8),
    invitations: z.record(z.enum(['accepted', 'declined'])),
    proposals: z.array(proposal).max(24),
    selected: z.number().int().min(0).max(23).optional(),
    confirmed: planSlotSchema.optional(),
    change: z
      .object({ before: planSlotSchema, after: planSlotSchema, eventId: id })
      .strict()
      .optional(),
    help: z
      .object({
        text: z.enum(['accepted', 'done']).optional(),
        carry: z.literal('accepted').optional(),
        check: z.literal('accepted').optional(),
      })
      .strict(),
    notified: z.array(z.string().max(500)).max(8),
  })
  .strict();
export type PlanScenarioState = z.infer<typeof planScenarioStateSchema>;

export function formatPlanTime(minutes: number) {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
}

export function startPlanScenario(
  definition: PlanScenarioDefinition,
  identity: Pick<PlanScenarioState, 'scenarioId' | 'definitionDigest'>,
): PlanScenarioState {
  const changed = definition.entry === 'changed';
  return {
    ...identity,
    kind: 'plan',
    phase: changed ? 'changed' : 'planning',
    originalStatus: definition.entry === 'changed' ? 'cancelled' : definition.entry,
    ...(changed && { eventId: definition.event.id }),
    ...(definition.entry === 'confirmed' && { confirmed: definition.original }),
    consulted: [],
    invitations: {},
    proposals: [],
    help: definition.carryFrom && !definition.eventOnEntry ? { text: 'accepted' } : {},
    notified: [],
  };
}

export function continuePlanScenario(
  definition: PlanScenarioDefinition,
  next: PlanScenarioState,
  earlier: PlanScenarioState,
): PlanScenarioState {
  const identity = { scenarioId: next.scenarioId, definitionDigest: next.definitionDigest };
  if (!definition.eventOnEntry) return { ...earlier, ...identity };
  if (earlier.originalStatus !== 'confirmed' || earlier.eventId) return next;
  return {
    ...earlier,
    ...identity,
    phase: 'changed',
    originalStatus: 'cancelled',
    eventId: definition.event.id,
    proposals: earlier.proposals.map((item) =>
      item.status === 'confirmed' ? { ...item, status: 'cancelled' } : item,
    ),
    confirmed: undefined,
    selected: undefined,
  };
}

function checkSlot(definition: PlanScenarioDefinition, state: PlanScenarioState, slot: PlanSlot) {
  const venue = definition.venues.find(({ id }) => id === slot.venueId);
  const end = slot.start + definition.duration;
  if (!venue || (state.eventId && definition.event.blockedVenues.includes(venue.id)))
    return { problem: 'El lugar ya no está disponible. Lee el aviso y compara las alternativas.' };
  if (slot.start < venue.hours[0] || end > venue.hours[1])
    return {
      problem: `La actividad dura ${definition.duration} minutos. Consulta el horario de ${venue.name.es}.`,
    };
  const responses: z.infer<typeof proposal>['responses'] = Object.fromEntries(
    definition.participants.map(({ id, free }) => [
      id,
      slot.start >= free[0] && end <= free[1] ? 'accepted' : 'declined',
    ]),
  );
  const unavailable = definition.participants.filter(({ id }) => responses[id] === 'declined');
  return {
    venue,
    responses,
    ...(unavailable.length && {
      problem: `${unavailable.map(({ name }) => name).join(', ')} no puede asistir durante toda la actividad. Revisa sus horarios.`,
    }),
  };
}

function sameSlot(left: PlanSlot | undefined, right: PlanSlot) {
  return left?.venueId === right.venueId && left.start === right.start;
}

export function planTurnReady(
  turn: PlanScenarioTurn,
  definition: PlanScenarioDefinition,
  state?: PlanScenarioState,
) {
  if (!state) return false;
  if (turn.intent === 'offer') return !!state.help.text;
  if (turn.intent === 'agreement') return state.selected !== undefined;
  if (turn.requiredPeople) return state.consulted.length >= turn.requiredPeople;
  if (turn.requiredOptions)
    return (
      new Set(
        state.proposals
          .filter(
            ({ status, venueId }) =>
              status === 'proposed' &&
              (!state.eventId || !definition.event.blockedVenues.includes(venueId)),
          )
          .map(({ venueId }) => venueId),
      ).size >= turn.requiredOptions
    );
  return true;
}

export function evaluatePlanTurn(
  definition: PlanScenarioDefinition,
  state: PlanScenarioState,
  turn: PlanScenarioTurn,
  text?: string,
  personId?: string,
): ScenarioEvaluation<PlanScenarioState> {
  const parsed = readPlanLanguage(definition, text);
  const reject = (
    feedbackEs: string,
    error?: LearningError,
    context = true,
    next?: PlanScenarioState,
  ): ScenarioEvaluation<PlanScenarioState> => ({
    verdict: {
      outcome: context ? 'context_mismatch' : error ? 'incorrect' : 'ungradable',
      feedbackEs,
      ...(error && { error, targets: turn.errorTargets?.[error] ?? [] }),
    },
    ...(next && { state: next }),
  });
  if ('error' in parsed)
    return reject('Revisa el detalle de tu mensaje.', parsed.error, parsed.error === 'plan_time');
  if ('unclear' in parsed)
    return reject(
      'Aclara qué quieres proponer o confirmar. Indica una sola fecha, hora y lugar cuando corresponda.',
      undefined,
      false,
    );
  const person =
    definition.participants.find(({ id }) => id === personId) ?? definition.participants[0];
  const succeed = (
    next: PlanScenarioState,
    en: string,
    es: string,
    feedbackEs?: string,
    speaker = person.name,
  ): ScenarioEvaluation<PlanScenarioState> => {
    const targets = [
      ...new Map(
        [...parsed.forms, ...(parsed.start !== undefined ? ['time'] : [])]
          .flatMap((form) => turn.targets[form] ?? [])
          .map((target) => [`${target.targetId}:${target.dimension}`, target]),
      ).values(),
    ];
    return {
      verdict: {
        outcome: parsed.forms.some((form) => turn.targets[form]?.length)
          ? 'target'
          : 'communication_only',
        targets,
        feedbackEs,
      },
      state: next,
      reply: { speaker, line: { en, es } },
    };
  };
  if (parsed.intent === 'cancel')
    return reject(
      'Consulta el aviso. Solo el aviso cambia la disponibilidad del lugar.',
      'plan_event',
    );
  if (parsed.hasReason && !parsed.reason)
    return reject(
      'La oración da un motivo. Compáralo con el aviso de este encuentro.',
      'plan_reason',
    );
  const responding = turn.intent === 'agreement' && ['accept', 'decline'].includes(parsed.intent);
  if (parsed.negative && !responding)
    return reject(
      'La frase dice que el grupo no va a reunirse. Confirma el plan que sigue vigente.',
      'plan_history',
    );
  if (parsed.intent !== turn.intent && !responding)
    return reject(
      parsed.intent === 'describe' || parsed.intent === 'confirm'
        ? 'Estás contando un plan. En este turno el equipo espera otra acción.'
        : 'Revisa qué necesita el grupo en este turno.',
      turn.intent === 'offer' && parsed.intent === 'describe' ? 'future_intent' : 'plan_agreement',
    );

  if (turn.intent === 'ask-plan') {
    const subject = parsed.questionSubject;
    if (subject && !['we', 'you', ...definition.participants.map(({ id }) => id)].includes(subject))
      return reject(
        'Aclara de quién hablas. Usa el nombre de la persona o pregunta por todo el grupo.',
      );
    return succeed(state, definition.planReply.en, definition.planReply.es);
  }
  if (turn.intent === 'availability') {
    if (parsed.venueId || parsed.activity)
      return reject('Pregunta cuándo está libre esta persona.');
    const consulted = [...new Set([...state.consulted, person.id])];
    return succeed({ ...state, consulted }, person.schedule.en, person.schedule.es);
  }
  if (turn.intent === 'invite') {
    const start = parsed.start ?? definition.original.start;
    const venueId = parsed.venueId ?? definition.original.venueId;
    if (venueId !== definition.original.venueId || start !== definition.original.start)
      return reject('Invita a tu compañero al encuentro del plan original.', 'plan_history');
    const works = start >= person.free[0] && start + definition.duration <= person.free[1];
    return succeed(
      {
        ...state,
        invitations: { ...state.invitations, [person.id]: works ? 'accepted' : 'declined' },
      },
      works ? 'Sure, that sounds good.' : "Sorry, I can't make it at that time.",
      works ? 'Claro, me parece bien.' : 'Lo siento, a esa hora no puedo.',
    );
  }
  if (turn.intent === 'offer') {
    if (!parsed.offer || parsed.activity || parsed.start !== undefined || parsed.venueId)
      return reject('Indica la ayuda que puedes ofrecer ahora.');
    const offer = parsed.offer;
    const answers = {
      text: [
        'Thanks! Please text the group when we have a confirmed plan.',
        'Gracias. Avísale al grupo cuando el plan esté confirmado.',
      ],
      carry: ['Thanks! I can carry the other one.', 'Gracias. Puedo cargar el otro.'],
      check: ['Thanks! We can check it together.', 'Gracias. Podemos revisarlo juntos.'],
    };
    const [en, es] = answers[offer];
    if (offer !== 'text')
      return succeed(
        { ...state, help: { ...state.help, [offer]: 'accepted' } },
        en,
        es,
        'El equipo acepta tu ayuda. Ofrécete también a avisar al grupo.',
      );
    return succeed(
      { ...state, help: { ...state.help, text: state.help.text ?? 'accepted' } },
      en,
      es,
    );
  }
  if (turn.intent === 'proposal') {
    const carrier = state.proposals.filter(({ status }) => status === 'proposed').at(-1);
    const venueId =
      parsed.venueId ?? (state.eventId ? carrier?.venueId : definition.original.venueId);
    const start = parsed.start ?? (state.eventId ? carrier?.start : definition.original.start);
    if (!venueId || start === undefined) return reject('Di la hora y el lugar de esta opción.');
    if (!state.eventId && !sameSlot(definition.original, { venueId, start }))
      return reject('Usa la hora y el lugar del encuentro original.', 'plan_history');
    const candidate = { venueId, start };
    const check = checkSlot(definition, state, candidate);
    const existed = state.proposals.some((entry) => sameSlot(entry, candidate));
    if (state.proposals.length >= 24 && !existed)
      return reject('Compara las opciones que ya figuran en la libreta.');
    const next: PlanScenarioState = existed
      ? state
      : {
          ...state,
          proposals: [
            ...state.proposals,
            {
              ...candidate,
              status: check.problem ? 'cancelled' : 'proposed',
              responses: 'responses' in check ? check.responses : {},
            },
          ],
        };
    if (check.problem) return reject(check.problem, 'plan_availability', true, next);
    const contact =
      'venue' in check
        ? definition.participants.find(({ id }) => id === check.venue.contact)
        : undefined;
    return succeed(
      next,
      'That works for us. I can check the venue.',
      'Nos sirve. Puedo confirmar el lugar.',
      undefined,
      contact?.name,
    );
  }
  if (turn.intent === 'agreement') {
    const pending = state.proposals.flatMap((entry, index) =>
      entry.status === 'proposed' &&
      (!state.eventId || !definition.event.blockedVenues.includes(entry.venueId)) &&
      (parsed.start === undefined || parsed.start === entry.start) &&
      (!parsed.venueId || parsed.venueId === entry.venueId)
        ? [index]
        : [],
    );
    if (pending.length !== 1)
      return reject(
        'Indica qué propuesta aceptas. Si coinciden las horas, nombra el lugar.',
        'plan_agreement',
      );
    const selected = pending[0];
    const declined = parsed.intent === 'decline';
    const reply = declined
      ? ['Okay. Which option works for you?', 'De acuerdo. ¿Cuál opción te sirve?']
      : ['That works for everyone.', 'A todos les sirve esa opción.'];
    return succeed(
      {
        ...state,
        selected: declined ? undefined : selected,
        proposals: state.proposals.map((entry, index) =>
          index === selected
            ? {
                ...entry,
                responses: { ...entry.responses, player: declined ? 'declined' : 'accepted' },
              }
            : entry,
        ),
      },
      reply[0],
      reply[1],
    );
  }
  const selected = state.selected === undefined ? undefined : state.proposals[state.selected];
  const slot = turn.intent === 'notify' ? state.confirmed : selected;
  if (
    !slot ||
    !parsed.explicitDay ||
    !parsed.activity ||
    parsed.start === undefined ||
    !parsed.venueId
  )
    return reject(
      'Incluye la fecha, la hora, el lugar y el nombre de la actividad que acordó el grupo.',
      'plan_history',
    );
  if (!sameSlot(slot, { start: parsed.start, venueId: parsed.venueId }))
    return reject(
      'Compara tu mensaje con la propuesta aceptada y el plan vigente.',
      'plan_history',
    );
  if (turn.intent === 'notify') {
    if (!state.eventId || !parsed.reason || !state.help.text)
      return reject(
        'Incluye el motivo del cambio y acuerda quién se encargará del mensaje.',
        'plan_reason',
      );
    return succeed(
      {
        ...state,
        phase: 'complete',
        help: { ...state.help, text: 'done' },
        notified: definition.notificationRecipients,
      },
      'Thanks for the update. See you there!',
      'Gracias por avisar. ¡Nos vemos allá!',
      'El mensaje de la historia llegó a las personas pendientes.',
    );
  }
  const next: PlanScenarioState = {
    ...state,
    confirmed: { start: slot.start, venueId: slot.venueId },
    proposals: state.proposals.map((entry, index) => ({
      ...entry,
      status:
        index === state.selected
          ? 'confirmed'
          : entry.status === 'cancelled'
            ? 'cancelled'
            : 'superseded',
    })),
    originalStatus: state.eventId ? 'superseded' : 'confirmed',
    phase: state.eventId ? 'settled' : 'planning',
    ...(state.eventId && {
      change: {
        before: definition.original,
        after: { start: slot.start, venueId: slot.venueId },
        eventId: state.eventId,
      },
    }),
  };
  return succeed(next, "It's confirmed. See you there!", 'Ya está confirmado. ¡Nos vemos allá!');
}

export function planScenarioPhrases(definition: PlanScenarioDefinition) {
  return [
    definition.planReply.en,
    definition.event.notice.en,
    ...definition.participants.map(({ schedule }) => schedule.en),
    'Sure, that sounds good.',
    "Sorry, I can't make it at that time.",
    'Thanks! Please text the group when we have a confirmed plan.',
    'Thanks! I can carry the other one.',
    'Thanks! We can check it together.',
    'That works for us. I can check the venue.',
    'That works for everyone.',
    "It's confirmed. See you there!",
    'Thanks for the update. See you there!',
  ];
}
