import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RouteScenarioDefinition, RouteScenarioTurn } from '@lingoquest/course-pack';
import { hongKongChapter } from '../../../content/source/hong-kong-missions';
import { hongKongScenarioPaths } from '../../../content/source/hong-kong-scenario-review';
import {
  hongKongDisruption,
  hongKongNeeds,
  hongKongRanking,
  routeAnswers,
} from '../../../content/source/hong-kong-scenarios';
import {
  continueRouteScenario,
  routeScenarioReplyLines,
  routeTurnReady,
  type RouteScenarioState,
} from '../src/route-scenario';
import { evaluateScenarioTurn, startScenario } from '../src/scenario';
import {
  emptyTravel,
  parseTravelOperation,
  travelStateSchema,
  updateTravel,
  type TravelOperation,
  type TravelState,
} from '../src/travel';

function turnFor(missionId: string, stepId: string) {
  const mission = hongKongChapter.missions.find(({ id }) => id === missionId);
  const step = mission?.steps.find(({ id }) => id === stepId);
  assert.ok(mission?.scenario && 'kind' in mission.scenario && mission.scenario.kind === 'route');
  assert.ok(step?.type === 'exercise' && step.scenarioTurn?.action === 'route');
  return { definition: mission.scenario, turn: step.scenarioTurn };
}

function turn(intent: RouteScenarioTurn['intent']): RouteScenarioTurn {
  return { action: 'route', intent, answers: routeAnswers[intent] };
}

function answer(
  definition: RouteScenarioDefinition,
  state: RouteScenarioState,
  result: ReturnType<typeof turn>,
  input: string,
  speaker?: string,
) {
  const evaluation = evaluateScenarioTurn(definition, state, result, input, speaker);
  assert.equal(evaluation.verdict.outcome, 'target', input);
  assert.ok(evaluation.state && 'kind' in evaluation.state && evaluation.state.kind === 'route');
  return evaluation.state;
}

for (const path of hongKongScenarioPaths) {
  test(`Hong Kong ${path.travelerId}: different interviews, viable recommendation and delivered reroute`, () => {
    let state: RouteScenarioState | undefined;
    for (const step of path.steps) {
      const { definition, turn } = turnFor(step.missionId, step.stepId);
      if (!state || state.scenarioId !== definition.id)
        state = state
          ? continueRouteScenario(definition, startScenario(definition), state)
          : startScenario(definition);
      const evaluation = evaluateScenarioTurn(
        definition,
        state,
        turn,
        step.input,
        'personId' in step ? step.personId : undefined,
      );
      assert.equal(evaluation.verdict.outcome, 'target', step.input);
      assert.ok(
        evaluation.state && 'kind' in evaluation.state && evaluation.state.kind === 'route',
      );
      assert.ok(
        routeScenarioReplyLines(definition, turn).some(
          (reply) =>
            reply.speaker === evaluation.reply?.speaker &&
            reply.line.en === evaluation.reply?.line.en,
        ),
      );
      state = evaluation.state;
      const duplicate = evaluateScenarioTurn(
        definition,
        state,
        turn,
        step.input,
        'personId' in step ? step.personId : undefined,
      );
      assert.equal(duplicate.state, undefined);
      assert.notEqual(duplicate.verdict.outcome, 'target');
    }
    assert.deepEqual(state?.known, path.travelerId === 'sam' ? ['sam', 'luz'] : ['luz', 'sam']);
    assert.equal(state?.original?.routeId, path.originalRouteId);
    assert.equal(state?.original?.entrance, 'north');
    assert.equal(state?.confirmed?.routeId, path.revisedRouteId);
    assert.equal(state?.confirmed?.entrance, 'south');
    assert.equal(state?.confirmed?.arrival, path.arrival);
    assert.deepEqual(state?.sent?.plan, state?.confirmed);
    assert.equal(state?.phase, 'complete');
  });
}

test('Hong Kong rejects ambiguous and contradictory decisions, invalid routes and stale directions', () => {
  const inquiry = turn('inquire');
  const arrival = startScenario(hongKongNeeds);
  assert.equal(routeTurnReady(hongKongNeeds, inquiry, arrival), false);
  const asked = answer(hongKongNeeds, arrival, inquiry, 'What are your travel needs?', 'luz');
  assert.equal(routeTurnReady(hongKongNeeds, inquiry, asked), false);
  assert.equal(
    evaluateScenarioTurn(hongKongNeeds, asked, inquiry, 'Sam needs step-free access.', 'sam').state,
    undefined,
  );
  const rank = startScenario(hongKongRanking);
  const selected = answer(hongKongRanking, rank, turn('choose-traveler'), 'I will help Sam.');
  const recommendation = turn('recommend');
  for (const invalid of [
    'I recommend the MTR because it is the cheapest and it has step-free access.',
    'I recommend the MTR because it is the most fastest and it has step-free access.',
    'I recommend the MTR because it is not the fastest and has step-free access.',
    'I recommend the MTR because it is the fastest and has step-free access. I do not recommend the MTR.',
    'For Luz, I recommend the MTR because it is the fastest and has step-free access.',
    routeAnswers.recommend[1].expected[0],
  ])
    assert.equal(
      evaluateScenarioTurn(hongKongRanking, selected, recommendation, invalid).state,
      undefined,
      invalid,
    );
  const question = evaluateScenarioTurn(
    hongKongRanking,
    selected,
    recommendation,
    routeAnswers.recommend[0].expected[0].replace(/\.$/, '?!'),
  );
  assert.equal(question.verdict.outcome, 'ungradable');
  assert.equal(question.verdict.error, undefined);
  assert.equal(question.state, undefined);

  const disruption = startScenario(hongKongDisruption);
  const luz = answer(hongKongRanking, rank, turn('choose-traveler'), 'I will help Luz.');
  const luzOriginal = answer(
    hongKongRanking,
    luz,
    recommendation,
    routeAnswers.recommend[1].expected[0],
  );
  const luzDisruption = continueRouteScenario(hongKongDisruption, disruption, luzOriginal);
  assert.equal(
    evaluateScenarioTurn(
      hongKongDisruption,
      luzDisruption,
      turn('propose'),
      routeAnswers.propose[0].expected[0],
    ).state,
    undefined,
    'Luz cannot use a ferry that has room for one bag',
  );
  const badProposals = [
    'Let’s take the MTR to the North Entrance.',
    'Let’s take the Star Ferry to the North Entrance.',
    routeAnswers.propose[1].expected[0],
    routeAnswers.propose[0].expected[0] + ' No, let’s take a taxi.',
  ];
  for (const invalid of badProposals)
    assert.equal(
      evaluateScenarioTurn(hongKongDisruption, disruption, turn('propose'), invalid).state,
      undefined,
    );
  assert.equal(
    evaluateScenarioTurn(
      hongKongDisruption,
      disruption,
      turn('confirm'),
      routeAnswers.confirm[0].expected[0],
    ).state,
    undefined,
  );
  const proposed = answer(
    hongKongDisruption,
    disruption,
    turn('propose'),
    routeAnswers.propose[0].expected[0],
  );
  assert.equal(proposed.confirmed, undefined);
  const direction = routeAnswers.directions[0].expected[0];
  for (const invalid of [
    direction.replace('left', 'right'),
    direction.replace('ticket booth', 'taxi stop'),
    direction.replace('South Entrance', 'North Entrance'),
    direction.split('.')[0],
    'Follow the waterfront path to the South Entrance. Then turn left at the ticket booth.',
    routeAnswers.directions[1].expected[0],
  ])
    assert.equal(
      evaluateScenarioTurn(hongKongDisruption, proposed, turn('directions'), invalid).state,
      undefined,
    );
  const directed = answer(hongKongDisruption, proposed, turn('directions'), direction);
  const confirmation = routeAnswers.confirm[0].expected[0];
  assert.equal(
    evaluateScenarioTurn(
      hongKongDisruption,
      directed,
      turn('confirm'),
      confirmation.replace('10:20', '10:22'),
    ).state,
    undefined,
  );
  const confirmed = answer(hongKongDisruption, directed, turn('confirm'), confirmation);
  assert.equal(confirmed.sent, undefined);
  for (const invalid of [
    'The elevator is out of service because we’ll take the Star Ferry. We’ll arrive at 10:20.',
    'We’ll take the Star Ferry to the North Entrance because the elevator is out of service. We’ll arrive at 10:20.',
    'We’ll take the Star Ferry to the South Entrance because the elevator is out of service. We’ll arrive at 10:22.',
    'We’ll take the Star Ferry to the South Entrance because the elevator is not out of service. We’ll arrive at 10:20.',
    'We’ll take the Star Ferry to the South Entrance because the elevator is out of service. We’ll arrive at 10:20. We won’t take the ferry.',
  ])
    assert.equal(
      evaluateScenarioTurn(hongKongDisruption, confirmed, turn('notify'), invalid).state,
      undefined,
      invalid,
    );
  for (const ending of ['?', '?!']) {
    const interrogative = evaluateScenarioTurn(
      hongKongDisruption,
      confirmed,
      turn('notify'),
      `We’ll take the Star Ferry to the South Entrance because the elevator is out of service. We’ll arrive at 10:20${ending}`,
    );
    assert.equal(interrogative.verdict.outcome, 'ungradable');
    assert.equal(interrogative.verdict.error, undefined);
    assert.equal(interrogative.state, undefined);
  }
});

test('Hong Kong route checkpoints restore selected traveler and draft, then start a new Study route cleanly', () => {
  let state = emptyTravel();
  let ids = 0;
  let attempts = 0;
  const operation = (input: TravelOperation, entry?: string) =>
    updateTravel(
      state,
      parseTravelOperation(input),
      0,
      () => `hong-kong-token-${++ids}`,
      (_input, _aids, conditions) => {
        attempts++;
        const outcome = conditions.scenarioVerdict!.outcome;
        return {
          correct: outcome === 'target',
          outcome,
          xpAwarded: 0,
          pending: false,
          feedbackEs: conditions.scenarioVerdict!.feedbackEs ?? '',
        };
      },
      () => undefined,
      entry,
      undefined,
      hongKongChapter,
      undefined,
      true,
    );
  const draft = 'What do you need';
  operation({ action: 'start', missionId: 'hong-kong-arrival' }, 'hong-kong-ask-needs');
  const token = state.active!.token;
  operation({ action: 'scenarioSpeaker', token, personId: 'luz' });
  operation({ action: 'draft', token, answer: { text: draft } });
  operation({ action: 'start', missionId: 'hong-kong-route-change' }, 'hong-kong-propose');
  state = travelStateSchema.parse(JSON.parse(JSON.stringify(state))) as TravelState;
  operation({ action: 'start', missionId: 'hong-kong-arrival' }, 'hong-kong-ask-needs');
  assert.equal(state.active?.scenarioSpeaker, 'luz');
  assert.deepEqual(state.active?.answer, { text: draft });
  operation({ action: 'answer', token, answer: { text: draft + '?' } });
  const saved = state.active?.scenario;
  operation({ action: 'answer', token, answer: { text: draft + '?' } });
  assert.equal(attempts, 1);
  assert.deepEqual(state.active?.scenario, saved);
  operation({ action: 'advance', token });
  assert.notEqual(state.active?.token, token);
  operation({ action: 'answer', token, answer: { text: draft + '?' } });
  assert.equal(attempts, 1);
  const next = state.active!.token;
  operation({ action: 'answer', token: next, answer: { text: draft + '?' } });
  operation({ action: 'advance', token: next });
  assert.equal(state.active?.finished, true);
  operation({ action: 'start', missionId: 'hong-kong-arrival' }, 'hong-kong-ask-needs');
  assert.deepEqual(state.active?.scenario, startScenario(hongKongNeeds));
  assert.deepEqual(state.active?.answer, {});
  assert.equal(state.active?.scenarioSpeaker, undefined);
});

test('Story carries only route history from the authored source revision', () => {
  const ranked = startScenario(hongKongRanking);
  const selected = answer(hongKongRanking, ranked, turn('choose-traveler'), 'I’ll help Luz.');
  const original = answer(
    hongKongRanking,
    selected,
    turn('recommend'),
    routeAnswers.recommend[1].expected[0],
  );
  const restored = (definitionDigest: string) => {
    const travel = emptyTravel();
    for (const { id } of hongKongChapter.missions.slice(0, 3))
      travel.completed[id] = new Date(0).toISOString();
    travel.routeHistory = { [hongKongRanking.id]: { ...original, definitionDigest } };
    updateTravel(
      travel,
      parseTravelOperation({ action: 'start', missionId: hongKongDisruption.id }),
      0,
      () => 'route-history-review-token',
      () => assert.fail('Starting a mission should not attempt an exercise'),
      () => undefined,
      undefined,
      undefined,
      hongKongChapter,
    );
    const state = travel.active?.scenario;
    assert.ok(state && 'kind' in state && state.kind === 'route');
    return state;
  };
  assert.deepEqual(restored(original.definitionDigest).original, original.original);
  assert.notDeepEqual(restored('0'.repeat(64)).original, original.original);
});
