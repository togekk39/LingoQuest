import type {
  PlanScenarioDefinition,
  PlanScenarioTurn,
  TeamScenarioDefinition,
  TeamScenarioTurn,
} from '@lingoquest/course-pack';
import { eventScenarioVoiceLines } from '../packages/offline-engine/src/event-scenario';
import {
  evaluatePlanTurn,
  formatPlanTime,
  type PlanScenarioState,
} from '../packages/offline-engine/src/plan-scenario';
import { preparationScenarioVoiceLines } from '../packages/offline-engine/src/preparation-scenario';
import { routeScenarioReplyLines } from '../packages/offline-engine/src/route-scenario';
import { menuScenarioPhrases, startScenario } from '../packages/offline-engine/src/scenario';
import {
  advanceTeamTurn,
  evaluateTeamTurn,
  teamRequiredWorkDone,
  type TeamScenarioState,
} from '../packages/offline-engine/src/team-scenario';
import type { TravelMission } from '../packages/offline-engine/src/travel-content';

type VoiceLine = { speaker: string; text: string; scope: 'authored' | 'bounded'; context?: string };

function planVoiceLines(definition: PlanScenarioDefinition, mission: TravelMission): VoiceLine[] {
  const initial = startScenario(definition);
  const hasChange = !!initial.eventId;
  const sameSlot = (slot: PlanScenarioDefinition['original']) =>
    slot.venueId === definition.original.venueId && slot.start === definition.original.start;
  const slots = definition.venues.flatMap(({ id: venueId, hours }) => {
    if (hasChange && definition.event.blockedVenues.includes(venueId)) return [];
    const start = Math.max(hours[0], ...definition.participants.map(({ free }) => free[0]));
    const end = Math.min(hours[1], ...definition.participants.map(({ free }) => free[1]));
    return Array.from(
      { length: Math.max(0, end - start - definition.duration + 1) },
      (_, offset) => ({ venueId, start: start + offset }),
    ).filter((slot) => hasChange || sameSlot(slot));
  });
  const proposals = slots.map((slot) => ({
    ...slot,
    status: 'proposed' as const,
    responses: Object.fromEntries([
      ...definition.participants.map(({ id }) => [id, 'accepted'] as const),
      ['player', 'accepted'] as const,
    ]),
  }));
  const accepted = (proposal: (typeof proposals)[number]): PlanScenarioState => ({
    ...initial,
    proposals: [proposal],
    selected: 0,
    help: { text: 'accepted' },
  });
  const place = (id: string) => {
    const alias = definition.venues.find((venue) => venue.id === id)!.aliases[0];
    return alias.startsWith('by ') ? alias : `at the ${alias}`;
  };
  const details = (slot: PlanScenarioDefinition['original']) =>
    `${place(slot.venueId)} at ${formatPlanTime(slot.start)}`;
  const day = definition.day === 'saturday' ? 'on Saturday' : 'tomorrow';
  const describe = (slot: PlanScenarioDefinition['original']) =>
    `We're going to meet ${details(slot)} ${day} for the ${definition.activityAliases[0]}`;
  const replies = new Map<string, VoiceLine>();
  let availableSpeakers = definition.participants.slice(0, 1);
  function record(turn: PlanScenarioTurn, state: PlanScenarioState, input: string, id?: string) {
    const reply = evaluatePlanTurn(definition, state, turn, input, id).reply;
    if (reply) {
      const { speaker, line } = reply;
      replies.set(JSON.stringify([speaker, line.en]), {
        speaker,
        text: line.en,
        scope: 'authored',
      });
    }
  }
  for (const item of mission.steps) {
    if (item.type !== 'exercise' || item.scenarioTurn?.action !== 'plan') continue;
    const turn = item.scenarioTurn;
    const canSelect = ['ask-plan', 'availability', 'invite'].includes(turn.intent);
    if (canSelect) availableSpeakers = definition.participants;
    for (const person of availableSpeakers) {
      const sample = (texts: readonly string[], state = initial) => {
        for (const text of texts) record(turn, state, text, person.id);
      };
      if (canSelect) sample(item.exercise.acceptedAnswers);
      switch (turn.intent) {
        case 'ask-plan':
          sample([
            `What are we going to do ${day}?`,
            'Where are we going to meet?',
            'When are we going to meet?',
            `Are we going to meet ${details(definition.original)}?`,
            'Are we going to meet at midnight?',
            'Am I going to take the tram?',
            'Are you going to visit Belém?',
            ...definition.participants.flatMap(({ name, plans }) =>
              (plans ?? []).map(({ action }) => `Is ${name} going to ${action}?`),
            ),
          ]);
          break;
        case 'availability':
          sample([
            `Are you free ${day}?`,
            `Are you free at ${formatPlanTime(person.free[0])}?`,
            `Are you free at ${formatPlanTime((person.free[0] + 720) % 1440)}?`,
          ]);
          break;
        case 'invite':
          sample(['Would you like to join us?']);
          break;
        case 'offer':
          sample([
            "I'll text the group.",
            "I'll carry the bags.",
            "I'll check the forecast.",
            "I'll bring the books.",
          ]);
          break;
        case 'proposal':
          if (person.id === definition.participants[0].id)
            sample(proposals.map((proposal) => `Let's meet ${details(proposal)}.`));
          break;
        case 'agreement':
        case 'confirm':
        case 'notify':
          for (const proposal of proposals.slice(0, 1)) {
            const state = accepted(proposal);
            if (turn.intent === 'agreement') {
              sample(['Sure, that sounds good.', "Sorry, I can't make it."], state);
            } else if (turn.intent === 'confirm') {
              sample([`${describe(proposal)}.`], state);
            } else {
              const reason = definition.event.reasonAliases[0];
              sample([`${describe(proposal)} because ${reason}.`], {
                ...state,
                confirmed: proposal,
                phase: 'settled',
              });
            }
          }
          break;
      }
    }
  }
  return [...replies.values()];
}

function teamInputs(definition: TeamScenarioDefinition, turn: TeamScenarioTurn) {
  const tasks = definition.tasks.filter(({ recordOnly }) => !recordOnly);
  const task = (id: string) => tasks.find((item) => item.id === id);
  const people = definition.participants.map(({ name }) => ({ name, be: 'is' }));
  const groups = (definition.groups ?? []).flatMap(({ members }) =>
    members.includes('player')
      ? [{ name: 'we', be: 'are' }]
      : [
          {
            name: members
              .map((id) => definition.participants.find((person) => person.id === id)!.name)
              .join(' and '),
            be: 'are',
          },
        ],
  );
  return [
    'Can I help?',
    'Can you help me, please?',
    'Could you repeat that?',
    ...people.map(({ name }) => `Can ${name} help right now?`),
    ...[...people, ...groups].flatMap(({ name, be }) => [
      `What ${be} ${name} doing?`,
      ...tasks.flatMap(({ progressive }) => [
        `${be} ${name} ${progressive.en}?`,
        `${name} ${be} ${progressive.en}.`,
      ]),
    ]),
    ...tasks.flatMap(({ command, progressive }) => [
      `Who is ${progressive.en}?`,
      `Is ${progressive.en} done?`,
      ...people.flatMap(({ name }) => [
        `Can ${name} ${command.en}?`,
        `${name}, can you ${command.en}, please?`,
      ]),
    ]),
    ...(turn.handover
      ? people.flatMap(({ name }) => {
          const current = task(turn.handover!.current);
          const next = task(turn.handover!.next);
          return current && next
            ? [
                `${name} is ${current.progressive.en}. Then ${next.command.en}.`,
                `Next, ${next.command.en}.`,
              ]
            : [];
        })
      : []),
  ];
}

function teamVoiceLines(definition: TeamScenarioDefinition, mission: TravelMission): VoiceLine[] {
  const replies = new Map<string, VoiceLine>();
  let states = [startScenario(definition)];
  for (const item of mission.steps) {
    if (item.type !== 'exercise' || item.scenarioTurn?.action !== 'team') continue;
    const turn = item.scenarioTurn;
    const inputs = [
      ...new Set([...teamInputs(definition, turn), ...item.exercise.acceptedAnswers]),
    ];
    const workKey = (state: TeamScenarioState) => JSON.stringify(state.work);
    const arrivals = new Map(states.map((state) => [workKey(state), state]));
    const advanced = new Map<string, TeamScenarioState>();
    for (const [key, state] of arrivals) {
      let gathered = state;
      for (const { id } of definition.participants) {
        for (const input of inputs) {
          const { reply, state: result } = evaluateTeamTurn(definition, gathered, turn, input, id);
          if (reply) {
            const { speaker, line } = reply;
            replies.set(JSON.stringify([speaker, line.en]), {
              speaker,
              text: line.en,
              scope: 'bounded',
            });
          }
          if (!result) continue;
          const updatedKey = workKey(result);
          if (updatedKey === key) gathered = result;
          else if (!arrivals.has(updatedKey)) arrivals.set(updatedKey, result);
          const next = advanceTeamTurn(definition, turn, result);
          if (next) advanced.set(workKey(next), next);
        }
      }
      const next = advanceTeamTurn(definition, turn, gathered);
      if (next) advanced.set(workKey(next), next);
    }
    if (!advanced.size)
      throw new Error(`Voice audit could not advance ${definition.id}/${item.id}.`);
    states = [...advanced.values()];
  }
  if (!states.every((state) => teamRequiredWorkDone(definition, state)))
    throw new Error(`Voice audit could not reach the required work states: ${definition.id}.`);
  return [...replies.values()];
}

export function scenarioVoiceLines(mission: TravelMission): VoiceLine[] {
  const { scenario } = mission;
  if (!scenario) return [];
  if (!('kind' in scenario))
    return menuScenarioPhrases(scenario).map((text) => ({
      speaker: scenario.speaker,
      text,
      scope: 'authored',
    }));
  if (scenario.kind === 'plan') return planVoiceLines(scenario, mission);
  if (scenario.kind === 'timeline')
    return eventScenarioVoiceLines(scenario).map(({ speaker, line }) => ({
      speaker,
      text: line.en,
      scope: 'authored',
    }));
  if (scenario.kind === 'route')
    return mission.steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'route'
        ? routeScenarioReplyLines(scenario, step.scenarioTurn).map(({ speaker, line }) => ({
            speaker,
            text: line.en,
            scope: 'bounded',
            context: step.id,
          }))
        : [],
    );
  if (scenario.kind === 'preparation')
    return mission.steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'preparation'
        ? preparationScenarioVoiceLines(scenario, step.scenarioTurn).map(({ speaker, line }) => ({
            speaker,
            text: line.en,
            scope: 'bounded',
            context: step.id,
          }))
        : [],
    );
  return teamVoiceLines(scenario, mission);
}
