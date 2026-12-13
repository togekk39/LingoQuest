import { equivalentAnswerText, type LearningError } from '@lingoquest/contracts';
import type { RouteScenarioDefinition, RouteScenarioTurn } from '@lingoquest/course-pack';
import { z } from 'zod';
import type { ScenarioEvaluation, ScenarioReply } from './scenario';

const id = z.string().min(1).max(100);
const text = z.string().min(1).max(500);
const plan = z
  .object({
    travelerId: id,
    routeId: id,
    entrance: z.enum(['north', 'south']),
    arrival: z.number().int().min(0).max(1439),
    reason: z.object({ en: text, es: text }).strict(),
  })
  .strict();

export const routeScenarioStateSchema = z
  .object({
    kind: z.literal('route'),
    scenarioId: id,
    definitionDigest: z.string().regex(/^[a-f0-9]{64}$/),
    phase: z.enum(['gathering', 'complete']),
    known: z.array(id).max(6),
    travelerId: id.optional(),
    original: plan.optional(),
    announcementId: id.optional(),
    proposal: plan.optional(),
    directions: id.optional(),
    confirmed: plan.optional(),
    sent: z.object({ plan, message: text }).strict().optional(),
  })
  .strict();
export type RouteScenarioState = z.infer<typeof routeScenarioStateSchema>;

type Definition = RouteScenarioDefinition;
type State = RouteScenarioState;
type Turn = RouteScenarioTurn;
type Plan = z.infer<typeof plan>;
type Route = Definition['routes'][number];
type Traveler = Definition['travelers'][number];
type Answer = Turn['answers'][number];
type Identity = Pick<State, 'scenarioId' | 'definitionDigest'>;

export function routePlanDetails(definition: Definition, route: Route) {
  const closed = definition.announcement?.entrance === route.entrance;
  const path = closed && route.revised ? route.revised : route;
  return {
    ...path,
    stepFree: path.stepFree && definition.announcement?.entrance !== path.entrance,
    arrival: definition.departure + path.duration,
  };
}

function makePlan(
  definition: Definition,
  travelerId: string,
  route: Route,
  reason: Plan['reason'],
): Plan {
  const { entrance, arrival } = routePlanDetails(definition, route);
  return { travelerId, routeId: route.id, entrance, arrival, reason };
}

export function startRouteScenario(definition: Definition, identity: Identity): State {
  const snapshot = definition.snapshot?.original;
  const route = definition.routes.find(({ id }) => id === snapshot?.routeId);
  const original =
    snapshot &&
    route &&
    makePlan(
      { ...definition, announcement: undefined },
      snapshot.travelerId,
      route,
      snapshot.reason,
    );
  return {
    ...identity,
    kind: 'route',
    phase: 'gathering',
    known: [...(definition.snapshot?.known ?? [])],
    ...(snapshot && { travelerId: snapshot.travelerId }),
    ...(original && { original }),
    ...(definition.announcement && { announcementId: definition.announcement.id }),
  };
}

export function continueRouteScenario(definition: Definition, fresh: State, prior: State): State {
  if (definition.carryFrom !== prior.scenarioId) return fresh;
  return {
    ...fresh,
    known: [...prior.known],
    travelerId: prior.travelerId,
    original: prior.original,
  };
}

export function routeTurnReady(definition: Definition, turn: Turn, state?: State) {
  return (
    turn.intent !== 'inquire' ||
    (!!state && definition.travelers.every(({ id }) => state.known.includes(id)))
  );
}

function suitable(definition: Definition, route: Route, traveler: Traveler) {
  const path = routePlanDetails(definition, route);
  return (
    route.fare <= traveler.budget &&
    path.arrival <= traveler.deadline &&
    route.bags >= traveler.bags &&
    (!traveler.stepFree || path.stepFree)
  );
}

function rankRoute(definition: Definition, traveler: Traveler, route: Route) {
  switch (traveler.priority) {
    case 'time':
      return routePlanDetails(definition, route).arrival;
    case 'fare':
      return route.fare;
    case 'bags':
      return -route.bags;
  }
}

function replyFor(definition: Definition, turn: Turn, answer: Answer): ScenarioReply | undefined {
  const traveler = definition.travelers.find(({ id }) => id === answer.travelerId);
  if (turn.intent === 'inquire' && traveler)
    return { speaker: traveler.name, line: traveler.needs };
  const line = answer.reply;
  return line ? { speaker: definition.speaker, line } : undefined;
}

export function routeScenarioReplyLines(definition: Definition, turn: Turn): ScenarioReply[] {
  return turn.answers.flatMap((answer) => {
    const reply = replyFor(definition, turn, answer);
    return reply ? [reply] : [];
  });
}

const clarification =
  'Escribe una afirmación completa para registrar tu decisión. Si tienes una duda, revisa los datos de la libreta.';
const contextFeedback: Record<Turn['intent'], string> = {
  inquire: 'Haz una pregunta sobre las necesidades de la persona que seleccionaste.',
  'choose-traveler': 'Pregunta primero a las dos personas. Después, indica a cuál vas a ayudar.',
  recommend:
    'Revisa a quién ayudas, sus límites de tiempo y presupuesto, el equipaje y el acceso. Explica las dos razones de tu elección.',
  propose:
    'Comprueba la entrada, el aviso y las necesidades de la persona que ayudas antes de proponer otra ruta.',
  directions:
    'Revisa los dos pasos de la ruta propuesta. Comprueba el orden, el punto de referencia y la entrada.',
  confirm:
    'Confirma la misma ruta del plan propuesto, con la entrada y la hora de llegada actualizadas.',
  notify:
    'Envía la ruta confirmada y la hora de llegada actualizada. Usa because para indicar la causa.',
};
function reject(turn: Turn, feedbackEs: string, error?: LearningError): ScenarioEvaluation<State> {
  return {
    verdict: {
      outcome: error === turn.formError && error ? 'incorrect' : 'context_mismatch',
      feedbackEs,
      ...(error && { error, targets: turn.errorTargets?.[error] ?? [] }),
    },
  };
}

export function evaluateRouteTurn(
  definition: Definition,
  state: State,
  turn: Turn,
  raw = '',
  personId?: string,
): ScenarioEvaluation<State> {
  const { intent } = turn;
  const mismatch = () => reject(turn, contextFeedback[intent], turn.error);
  if (intent !== 'inquire' && /[?¿]/.test(raw.normalize('NFKC')))
    return { verdict: { outcome: 'ungradable', feedbackEs: clarification } };
  const accepted = turn.answers.find(
    (entry) =>
      (intent !== 'inquire' || entry.travelerId === personId) &&
      entry.expected.some((expected) => equivalentAnswerText(raw, expected)),
  );
  const malformed =
    !accepted && intent === 'recommend' && turn.formError
      ? turn.answers.find(({ formErrorAnswers }) =>
          formErrorAnswers?.some((expected) => equivalentAnswerText(raw, expected)),
        )
      : undefined;
  const answer = accepted ?? malformed;
  if (!answer) {
    if (
      turn.formError &&
      ((intent === 'recommend' &&
        !turn.answers.some(({ formErrorAnswers }) => formErrorAnswers) &&
        /\b(?:more cheaper|more faster|most cheapest|most fastest)\b/i.test(raw)) ||
        (intent === 'notify' &&
          /\b(?:out of service because we|because of the elevator is)\b/i.test(raw)))
    )
      return reject(turn, contextFeedback[intent], turn.formError);
    return mismatch();
  }
  const travelerId = answer.travelerId ?? state.travelerId;
  const traveler = definition.travelers.find(({ id }) => id === travelerId);
  if (!traveler) return mismatch();
  const route = definition.routes.find(({ id }) => id === answer.routeId);
  let next: State;
  switch (intent) {
    case 'inquire':
      if (state.known.includes(traveler.id))
        return reject(turn, 'Ya conoces sus necesidades. Pregúntale a la otra persona.');
      next = { ...state, known: [...state.known, traveler.id] };
      break;
    case 'choose-traveler':
      if (!definition.travelers.every(({ id }) => state.known.includes(id)) || state.travelerId)
        return mismatch();
      next = { ...state, travelerId: traveler.id };
      break;
    case 'recommend':
      if (
        state.original ||
        state.announcementId ||
        traveler.id !== state.travelerId ||
        !route ||
        !answer.reason ||
        !suitable(definition, route, traveler) ||
        definition.routes.some(
          (other) =>
            suitable(definition, other, traveler) &&
            rankRoute(definition, traveler, other) < rankRoute(definition, traveler, route),
        )
      )
        return mismatch();
      if (malformed)
        return reject(
          turn,
          'Usa una sola forma para expresar el superlativo, como the fastest o the best.',
          turn.formError,
        );
      next = { ...state, original: makePlan(definition, traveler.id, route, answer.reason) };
      break;
    case 'propose':
      if (
        !state.announcementId ||
        !state.original ||
        state.proposal ||
        traveler.id !== state.travelerId ||
        !route ||
        !answer.reason ||
        definition.announcement?.entrance !== state.original.entrance ||
        !suitable(definition, route, traveler)
      )
        return mismatch();
      next = { ...state, proposal: makePlan(definition, traveler.id, route, answer.reason) };
      break;
    case 'directions':
      if (
        !route ||
        route.id !== state.proposal?.routeId ||
        state.directions ||
        traveler.id !== state.travelerId
      )
        return mismatch();
      next = { ...state, directions: route.id };
      break;
    case 'confirm':
      if (
        !route ||
        route.id !== state.proposal?.routeId ||
        route.id !== state.directions ||
        state.confirmed ||
        traveler.id !== state.travelerId ||
        !suitable(definition, route, traveler)
      )
        return mismatch();
      next = { ...state, confirmed: state.proposal };
      break;
    case 'notify':
      if (
        !route ||
        route.id !== state.confirmed?.routeId ||
        state.sent ||
        traveler.id !== state.travelerId
      )
        return mismatch();
      next = {
        ...state,
        phase: 'complete',
        sent: { plan: state.confirmed, message: raw.trim().replace(/\s+/g, ' ') },
      };
      break;
  }
  return {
    state: next,
    reply: replyFor(definition, turn, answer),
    verdict: {
      outcome: 'target',
      evidenceContext: `${definition.id}.${intent}.${traveler.id}${route ? '.' + route.id : ''}`,
      targets: answer.targets ?? [],
    },
  };
}
