import { z } from 'zod';
import {
  planSlotSchema,
  type PlanScenarioDefinition,
  type PlanScenarioTurn,
  type PlanSlot,
} from '@lingoquest/course-pack';
import type { LearningError } from '@lingoquest/contracts';
import type { ScenarioEvaluation } from './scenario';
import { normalizePlanText, planDayPeriods, readPlanLanguage } from './plan-language';

const id = z.string().min(1).max(100);
const status = z.enum(['draft', 'proposed', 'confirmed', 'cancelled', 'superseded']);
const proposalLimit = 24;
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
    proposals: z.array(proposal).max(proposalLimit),
    selected: z
      .number()
      .int()
      .min(0)
      .max(proposalLimit - 1)
      .optional(),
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
        bring: z.literal('accepted').optional(),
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

export function planChangeModel(definition: PlanScenarioDefinition, state: PlanScenarioState) {
  const original = definition.venues.find(({ id }) => id === definition.original.venueId);
  const confirmed = definition.venues.find(({ id }) => id === state.confirmed?.venueId);
  if (!original || !confirmed || !state.confirmed || !state.change) return;
  const day = definition.day === 'saturday' ? 'on Saturday' : 'tomorrow';
  return `Éste es el plan de tu libreta. We were going to meet at the ${original.name.en.toLowerCase()} ${day} at ${formatPlanTime(definition.original.start)}. We’re going to meet at the ${confirmed.name.en.toLowerCase()} ${day} at ${formatPlanTime(state.confirmed.start)} instead because ${definition.event.reason.en.toLowerCase().replace(/\.$/, '')}. ${state.help.text === 'done' ? 'I texted the group.' : 'I’ll text the group.'}`;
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

function replaceableProposal(state: PlanScenarioState, original: PlanSlot, candidate: PlanSlot) {
  const cancelled = state.proposals.findIndex(
    (entry, index) =>
      entry.status === 'cancelled' && index !== state.selected && !sameSlot(entry, original),
  );
  if (cancelled >= 0) return cancelled;
  return state.proposals.findIndex(
    (entry, index) =>
      entry.status === 'proposed' &&
      index !== state.selected &&
      entry.responses.player !== 'accepted' &&
      (entry.venueId === candidate.venueId ||
        state.proposals.some(
          (other) =>
            other !== entry && other.status === 'proposed' && other.venueId === entry.venueId,
        )),
  );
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
  if ('mismatch' in parsed)
    return reject('La frase no expresa la acción o un detalle que corresponde a este turno.');
  const person =
    definition.participants.find(({ id }) => id === personId) ?? definition.participants[0];
  const venue = (id: string | undefined) => definition.venues.find((item) => item.id === id);
  const requestedVenue = venue(parsed.venueId);
  if (parsed.isIndoors && requestedVenue && !requestedVenue.indoors)
    return reject('Ese lugar está al aire libre.', 'plan_availability');
  const matchingTimes = parsed.time?.clock.candidates ?? [];
  const arrival = (start: number, hours: readonly number[]) =>
    start >= hours[0] && start + definition.duration <= hours[1];
  const nearStoryHours = matchingTimes.filter((start) =>
    definition.participants.some(
      ({ free }) =>
        start >= Math.floor(free[0] / 720) * 720 &&
        start < (Math.floor((free[1] - 1) / 720) + 1) * 720,
    ),
  );
  const isDecision = ['confirm', 'notify', 'agreement', 'proposal', 'invite'].includes(turn.intent);
  if (parsed.time && parsed.time.relation !== 'at' && isDecision)
    return reject('Indica una sola hora exacta para el encuentro.', undefined, false);
  const matchingFeasible = matchingTimes.filter(
    (time) =>
      definition.participants.every(({ free }) => arrival(time, free)) &&
      (!requestedVenue || arrival(time, requestedVenue.hours)),
  );
  const knownStarts = [
    ...(turn.intent === 'agreement'
      ? state.proposals.filter(({ status }) => status === 'proposed').map(({ start }) => start)
      : []),
    ...(turn.intent === 'confirm' && state.selected !== undefined
      ? [state.proposals[state.selected]?.start]
      : []),
    ...(turn.intent === 'notify' ? [state.confirmed?.start] : []),
  ];
  const matchingKnown = matchingTimes.filter((time) => knownStarts.includes(time));
  const requestedRange =
    turn.intent === 'availability' && parsed.time?.relation === 'from'
      ? matchingTimes.flatMap((begin) => {
          const end = parsed.time?.through?.candidates.find((candidate) => candidate > begin);
          return end === undefined ? [] : [{ begin, end }];
        })
      : [];
  const coveredRanges = requestedRange.filter(
    ({ begin, end }) => begin >= person.free[0] && end <= person.free[1],
  );
  const rangesOnStoryHours = requestedRange.filter(({ begin }) => nearStoryHours.includes(begin));
  const range = [requestedRange, coveredRanges, rangesOnStoryHours].find(
    (ranges) => ranges.length === 1,
  )?.[0];
  const start = [matchingTimes, matchingKnown, matchingFeasible, nearStoryHours].find(
    (times) => times.length === 1,
  )?.[0];
  if (parsed.time && (parsed.time.relation === 'from' ? !range : start === undefined))
    return reject('Indica si es a.m. o p.m. para aclarar la hora.', undefined, false);
  const succeed = (
    next: PlanScenarioState,
    en: string,
    es: string,
    feedbackEs?: string,
    speaker = person.name,
    evidenceContext?: string,
  ): ScenarioEvaluation<PlanScenarioState> => {
    const targets = [
      ...new Map(
        [...parsed.forms, ...(start !== undefined ? ['time'] : [])]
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
        ...(evidenceContext && { evidenceContext }),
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
  const responding = turn.intent === 'agreement' && ['accept', 'decline'].includes(parsed.intent);
  const sending = turn.intent === 'notify' && parsed.intent === 'describe';
  const confirming = turn.intent === 'confirm' && parsed.intent === 'describe' && !parsed.greeting;
  if (parsed.negative && !responding)
    return reject(
      'La frase dice que el grupo no va a reunirse. Confirma el plan que sigue vigente.',
      'plan_history',
    );
  if (parsed.intent !== turn.intent && !responding && !sending && !confirming)
    return reject('Revisa qué necesita el grupo en este turno.', 'plan_agreement');

  if (turn.intent === 'ask-plan' && parsed.question) {
    const { subject, focus, action } = parsed.question;
    const asked =
      subject === 'you'
        ? person
        : definition.participants.find(
            ({ id, name }) => subject === id || subject === normalizePlanText(name),
          );
    if (!asked && subject !== 'we' && subject !== 'i')
      return reject(
        'Aclara de quién hablas. Usa el nombre de la persona o pregunta por todo el grupo.',
      );
    if (subject === 'i')
      return succeed(
        state,
        'Check your notebook for your own plans.',
        'Consulta tus propios planes en la libreta.',
        undefined,
        person.name,
        `question:player:${focus ?? 'yes-no'}:${action}`,
      );
    const known = asked?.plans?.find((fact) => normalizePlanText(fact.action) === action);
    if (known)
      return succeed(
        state,
        known.reply.en,
        known.reply.es,
        undefined,
        asked?.name,
        `question:${asked?.id}:${action}`,
      );
    if (subject !== 'we' || !['meet', 'do', 'arrive'].includes(action))
      return succeed(
        state,
        "I don't know yet. Ask the person about their plan.",
        'Todavía no lo sé. Pregúntale a la persona por su plan.',
        undefined,
        person.name,
        `question:${subject}:${action}`,
      );
    const slot = state.confirmed ?? definition.original;
    const place = venue(slot.venueId)!;
    const context = `group-question:${focus ?? 'yes-no'}:${action}`;
    const awaitingPlan = !!state.eventId && !state.confirmed;
    if (focus === 'where')
      return succeed(
        state,
        awaitingPlan
          ? "We haven't picked a new place yet."
          : `The meeting point is ${place.name.en}.`,
        awaitingPlan
          ? 'Todavía falta elegir un lugar.'
          : `El punto de encuentro es ${place.name.es}.`,
        undefined,
        person.name,
        context,
      );
    if (focus === 'when' || focus === 'what time')
      return succeed(
        state,
        awaitingPlan
          ? "We haven't picked a new time yet."
          : `The meeting is at ${formatPlanTime(slot.start)}.`,
        awaitingPlan
          ? 'Todavía falta elegir una hora.'
          : `El encuentro es a las ${formatPlanTime(slot.start)}.`,
        undefined,
        person.name,
        context,
      );
    if (!focus && (parsed.venueId || start !== undefined)) {
      const matches =
        (!parsed.venueId || parsed.venueId === slot.venueId) &&
        (start === undefined || start === slot.start);
      if (awaitingPlan)
        return succeed(
          state,
          matches
            ? "No. The original meeting was cancelled. We haven't confirmed a new plan yet."
            : "We haven't confirmed a new plan yet.",
          matches
            ? 'No. El encuentro original se canceló. Todavía no hemos confirmado otro plan.'
            : 'Todavía no hemos confirmado otro plan.',
          undefined,
          person.name,
          context,
        );
      return succeed(
        state,
        matches ? "Yes, that's the plan." : "No, that's a different plan.",
        matches ? 'Sí, ese es el plan.' : 'No, ese es otro plan.',
        undefined,
        person.name,
        context,
      );
    }
    return succeed(
      state,
      definition.planReply.en,
      definition.planReply.es,
      undefined,
      person.name,
      context,
    );
  }
  if (turn.intent === 'availability') {
    if (parsed.venueId || parsed.activity || parsed.hasReason)
      return reject('Pregunta cuándo está libre esta persona.');
    const consulted = [...new Set([...state.consulted, person.id])];
    const period = parsed.period && planDayPeriods[parsed.period];
    const [begin, end] = person.free;
    const overlaps = (lower: number, upper: number) =>
      Math.min(upper, end) - Math.max(lower, begin) >= definition.duration;
    const relation = parsed.time?.relation;
    const free = range
      ? range.begin >= begin && range.end <= end
      : start !== undefined
        ? relation === 'at'
          ? arrival(start, person.free)
          : relation === 'until'
            ? end >= start && start - begin >= definition.duration
            : relation === 'before'
              ? overlaps(0, start)
              : overlaps(start, 1440)
        : period
          ? overlaps(period[0], period[1])
          : undefined;
    const consultedState = { ...state, consulted };
    return succeed(
      consultedState,
      free === undefined
        ? person.schedule.en
        : `${free ? "Yes, I'm free then." : "No, I can't make it then."} ${person.schedule.en}`,
      free === undefined
        ? person.schedule.es
        : `${free ? 'Sí, estoy libre a esa hora.' : 'No, a esa hora no puedo.'} ${person.schedule.es}`,
      undefined,
      person.name,
      `availability:${person.id}:${relation ?? parsed.period ?? 'schedule'}:${range ? `${range.begin}-${range.end}` : (start ?? 'any')}`,
    );
  }
  if (turn.intent === 'invite') {
    const time = start ?? definition.original.start;
    const venueId = parsed.venueId ?? definition.original.venueId;
    if (venueId !== definition.original.venueId || time !== definition.original.start)
      return reject('Invita a tu compañero al encuentro del plan original.', 'plan_history');
    const works = arrival(time, person.free);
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
    if (!parsed.offer || parsed.activity || start !== undefined || parsed.venueId)
      return reject('Indica la ayuda que puedes ofrecer ahora.');
    const offer = parsed.offer;
    const answers = {
      text: [
        'Thanks! Please text the group when we have a confirmed plan.',
        'Gracias. Avísale al grupo cuando el plan esté confirmado.',
      ],
      carry: ['Thanks! I can carry the other one.', 'Gracias. Puedo cargar el otro.'],
      check: ['Thanks! We can check it together.', 'Gracias. Podemos revisarlo juntos.'],
      bring: ['Thanks for offering to bring the books.', 'Gracias por ofrecer traer los libros.'],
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
    const candidates = state.proposals.filter(({ status }) => status === 'proposed');
    const carrier = candidates.length === 1 ? candidates[0] : undefined;
    const venueId =
      parsed.venueId ?? (state.eventId ? carrier?.venueId : definition.original.venueId);
    const time = start ?? (state.eventId ? carrier?.start : definition.original.start);
    if ((!parsed.venueId && start === undefined) || !venueId || time === undefined)
      return reject('Di la hora y el lugar de esta opción.');
    if (!state.eventId && !sameSlot(definition.original, { venueId, start: time }))
      return reject('Usa la hora y el lugar del encuentro original.', 'plan_history');
    const candidate = { venueId, start: time };
    const check = checkSlot(definition, state, candidate);
    const existed = state.proposals.some((entry) => sameSlot(entry, candidate));
    let next = state;
    const historyFull = state.proposals.length >= proposalLimit;
    if (!existed && (!historyFull || !check.problem)) {
      const index = historyFull
        ? replaceableProposal(state, definition.original, candidate)
        : state.proposals.length;
      if (index < 0) return reject('Compara las opciones que ya figuran en la libreta.');
      const proposals = [...state.proposals];
      proposals[index] = {
        ...candidate,
        status: check.problem ? 'cancelled' : 'proposed',
        responses: 'responses' in check ? check.responses : {},
      };
      next = { ...state, proposals };
    }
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
      `proposal:${venueId}:${time}`,
    );
  }
  if (turn.intent === 'agreement') {
    const pending = state.proposals.flatMap((entry, index) =>
      entry.status === 'proposed' &&
      (!state.eventId || !definition.event.blockedVenues.includes(entry.venueId)) &&
      (start === undefined || start === entry.start) &&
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
        selected: declined ? (state.selected === selected ? undefined : state.selected) : selected,
        proposals: state.proposals.map((entry, index) =>
          index === selected
            ? {
                ...entry,
                responses: { ...entry.responses, player: declined ? 'declined' : 'accepted' },
              }
            : !declined && entry.responses.player === 'accepted'
              ? { ...entry, responses: { ...entry.responses, player: 'declined' } }
              : entry,
        ),
      },
      reply[0],
      reply[1],
    );
  }
  const selected = state.selected === undefined ? undefined : state.proposals[state.selected];
  const slot = turn.intent === 'notify' ? state.confirmed : selected;
  if (!slot || !parsed.explicitDay || !parsed.activity || start === undefined || !parsed.venueId)
    return reject(
      'Incluye la fecha, la hora, el lugar y el nombre de la actividad que acordó el grupo.',
      'plan_history',
    );
  if (!sameSlot(slot, { start, venueId: parsed.venueId }))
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
  if (
    selected?.status !== 'proposed' ||
    selected.responses.player !== 'accepted' ||
    !definition.participants.every(({ id }) => selected.responses[id] === 'accepted') ||
    checkSlot(definition, state, slot).problem
  )
    return reject('Primero elige una propuesta que acepte todo el grupo.', 'plan_agreement');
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
