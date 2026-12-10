import assert from 'node:assert/strict';
import test from 'node:test';
import { preparationScenarioDefinitionSchema } from '@lingoquest/course-pack';
import { miamiChapter } from '../../../content/source/miami-missions';
import { miamiScenarioPaths } from '../../../content/source/miami-scenario-review';
import {
  miamiExperiences,
  miamiPhoto,
  miamiPicnic,
  miamiReady,
} from '../../../content/source/miami-scenarios';
import {
  advancePreparationTurn,
  continuePreparationScenario,
  preparationScenarioVoiceLines,
  preparationTurnReady,
  type PreparationScenarioState,
} from '../src/preparation-scenario';
import { evaluateScenarioTurn, startScenario, type ScenarioEvaluation } from '../src/scenario';
import {
  emptyTravel,
  parseTravelOperation,
  travelStateSchema,
  updateTravel,
  type TravelOperation,
} from '../src/travel';

test('Miami accepts both orderings and complete allocations without mutating rejected turns', () => {
  for (const { scenario, steps } of miamiChapter.missions) {
    if (!scenario || !('kind' in scenario) || scenario.kind !== 'preparation') continue;
    assert.ok(preparationScenarioDefinitionSchema.safeParse(scenario).success, scenario.id);
    const turns = steps.flatMap((step) =>
      step.type === 'exercise' && step.scenarioTurn?.action === 'preparation'
        ? [step.scenarioTurn]
        : [],
    );
    for (const path of miamiScenarioPaths[scenario.id]) {
      let state: PreparationScenarioState = startScenario(scenario);
      let index = 0;
      for (const probe of path) {
        const turn = turns[index];
        const before = structuredClone(state);
        const next: ScenarioEvaluation = evaluateScenarioTurn(
          scenario,
          state,
          turn,
          probe.input,
          probe.person,
        );
        const want = probe.outcome ?? 'target';
        assert.equal(next.verdict.outcome, want, `${scenario.id}: ${probe.input}`);
        assert.deepEqual(state, before);
        if (want !== 'target' && want !== 'communication_only') {
          assert.equal(next.state, undefined);
          assert.equal(next.reply, undefined);
          continue;
        }
        if (want === 'communication_only') assert.deepEqual(next.verdict.targets, []);
        assert.ok(next.state && 'kind' in next.state && next.state.kind === 'preparation');
        assert.ok(next.reply);
        assert.ok(
          preparationScenarioVoiceLines(scenario, turn).some(
            (entry) => JSON.stringify(entry) === JSON.stringify(next.reply),
          ),
          probe.input,
        );
        state = next.state;
        assert.equal(preparationTurnReady(turn, state), !probe.repeat, probe.input);
        if (!probe.repeat) {
          index++;
          state = advancePreparationTurn(state, turns[index]?.intent === 'complete');
        }
      }
      assert.equal(index, turns.length);
      if (!scenario.items.length) continue;
      assert.equal(state.phase, 'complete');
      assert.ok(
        state.work
          .filter(({ itemId }) =>
            scenario.items.some(({ id, assignable }) => id === itemId && assignable),
          )
          .every(({ status }) => status === 'done'),
      );
      if (scenario.id === miamiReady.id) {
        assert.ok(state.adjusted);
        assert.equal(
          state.work.find(({ itemId }) => itemId === 'printed-ticket')?.status,
          'pending',
        );
        assert.equal(state.work.find(({ itemId }) => itemId === 'digital-ticket')?.status, 'done');
      }
    }
  }
});

test('Miami follows fixed facts across missions and uses a deterministic direct Study context', () => {
  const study = startScenario(miamiPhoto);
  assert.deepEqual(study.known, ['kim-photo', 'nico-kayak']);
  assert.deepEqual(study.details, []);
  const story = continuePreparationScenario(miamiPhoto, study, {
    ...startScenario(miamiExperiences),
    known: ['nico-kayak', 'kim-kayak', 'kim-photo', 'nico-abroad'],
  });
  assert.deepEqual(story.known, ['nico-kayak', 'kim-kayak', 'kim-photo', 'nico-abroad']);
  assert.deepEqual(startScenario(miamiPicnic).known, []);
  assert.deepEqual(miamiPhoto.facts, miamiReady.facts);
});

test('Miami restores a selected witness, draft and outcome and guards repeated submissions', () => {
  const chapter = miamiChapter;
  const mission = chapter.missions.find(({ scenario }) => scenario?.id === miamiReady.id)!;
  const travel = emptyTravel();
  let sequence = 0;
  let submissions = 0;
  const now = Date.UTC(2026, 11, 10);
  const apply = (operation: TravelOperation, entry?: string) =>
    updateTravel(
      travel,
      parseTravelOperation(operation),
      now,
      () => `miami-test-${++sequence}`,
      (_input, _aids, conditions) => {
        submissions++;
        const outcome = conditions.scenarioVerdict?.outcome ?? 'target';
        return {
          correct: outcome === 'target',
          outcome,
          ...(outcome === 'communication_only' && { communicationOnly: true }),
          feedbackEs: conditions.scenarioVerdict?.feedbackEs ?? '',
          xpAwarded: outcome === 'target' ? 4 : 0,
          pending: false,
        };
      },
      () => {},
      entry,
      undefined,
      chapter,
      undefined,
      true,
    );
  apply({ action: 'start', missionId: mission.id }, 'miami-check-supplies');
  assert.ok(travel.active?.scenario && 'kind' in travel.active.scenario);
  const token = travel.active.token;
  apply({ action: 'scenarioSpeaker', token, personId: 'nico' });
  apply({ action: 'draft', token, answer: { text: 'Have you brought your' } });
  apply({ action: 'start', missionId: chapter.missions[0].id });
  assert.deepEqual(travel.paused?.[mission.id].answer, { text: 'Have you brought your' });
  Object.assign(travel, travelStateSchema.parse(JSON.parse(JSON.stringify(travel))));
  apply({ action: 'start', missionId: mission.id });
  assert.equal(travel.active?.token, token);
  assert.equal(travel.active?.scenarioSpeaker, 'nico');
  assert.deepEqual(travel.active?.answer, { text: 'Have you brought your' });
  const answer = {
    action: 'answer',
    token,
    answer: { text: 'Have you brought your passport yet?' },
  } as const;
  apply(answer);
  const committed = structuredClone(travel);
  apply(answer);
  assert.equal(submissions, 1);
  assert.deepEqual(travel, committed);
  const state = travel.active?.scenario;
  assert.ok(state && 'kind' in state && state.kind === 'preparation');
  assert.deepEqual(state.checked, ['passport']);
  assert.equal(travel.active?.scenarioReply?.speaker, 'Nico');
  assert.match(travel.active?.scenarioReply?.line.en ?? '', /just brought my passport/);
  assert.ok(travelStateSchema.safeParse(committed).success);
  const check = mission.steps.find((step) => step.id === 'miami-check-supplies');
  assert.ok(check?.type === 'exercise' && check.scenarioTurn?.action === 'preparation');
  const malformed = evaluateScenarioTurn(
    miamiReady,
    { ...state, work: [] },
    check.scenarioTurn,
    'Have you printed the tickets yet?',
    'kim',
  );
  assert.equal(malformed.verdict.outcome, 'context_mismatch');
  assert.equal(malformed.state, undefined);
});

test('Miami credits exact patterns only when the accepted clause contains their marker', () => {
  function turnFor(id: string) {
    const step = miamiChapter.missions.flatMap(({ steps }) => steps).find((item) => item.id === id);
    assert.ok(step?.type === 'exercise' && step.scenarioTurn?.action === 'preparation', id);
    return step.scenarioTurn;
  }

  const commit = turnFor('miami-divide-preparations');
  const playerCommitment = evaluateScenarioTurn(
    miamiReady,
    startScenario(miamiReady),
    commit,
    "I'll pack the bag.",
  ).state;
  assert.ok(
    playerCommitment && 'kind' in playerCommitment && playerCommitment.kind === 'preparation',
  );
  const bothCommitted = evaluateScenarioTurn(
    miamiReady,
    playerCommitment,
    commit,
    'Sam will bring the water.',
  ).state;
  assert.ok(bothCommitted && 'kind' in bothCommitted && bothCommitted.kind === 'preparation');
  const delivery = advancePreparationTurn(bothCommitted, true);
  const timeline = { ...startScenario(miamiPhoto), details: ['kim-photo'] };

  const cases = [
    {
      step: 'miami-ask-experiences',
      scenario: miamiExperiences,
      state: startScenario(miamiExperiences),
      person: 'kim',
      exact: 'pattern.u07_l02.experience',
      objective: 'grammar.perfect_experiences',
      matching: ['Have you ever taken a photo?'],
      missing: ['Have you taken a photo before?'],
      alternate: 'Did you ever take a photo?',
    },
    {
      step: 'miami-record-photo-details',
      scenario: miamiPhoto,
      state: timeline,
      exact: 'pattern.u07_l04.dated',
      objective: 'grammar.past_vs_perfect',
      matching: [
        'Kim took a photo last June.',
        'Kim took a photo last June at the museum.',
        'Kim took a photo at the museum last June.',
      ],
      missing: ['Kim took a photo at the museum.'],
    },
    {
      step: 'miami-check-supplies',
      scenario: miamiReady,
      state: startScenario(miamiReady),
      person: 'kim',
      exact: 'pattern.miami.ready-question',
      objective: 'grammar.mia_preparation_status',
      matching: ['Have you printed the tickets yet?'],
      missing: [
        'Have you printed the tickets?',
        'Have you already printed the tickets?',
        'Have you printed the tickets already?',
        'Have you just printed the tickets?',
      ],
      alternate: 'Did you print the tickets yet?',
    },
    {
      step: 'miami-complete-preparations',
      scenario: miamiReady,
      state: delivery,
      exact: 'pattern.miami.ready-update',
      objective: 'grammar.mia_preparation_status',
      matching: ["I've already packed the bag.", 'Sam has just brought the water.'],
      missing: ['I have packed the bag.', "Sam's brought the water."],
      alternate: 'Sam just brought the water.',
    },
  ];

  for (const {
    step,
    scenario,
    state,
    person,
    exact,
    objective,
    matching,
    missing,
    alternate,
  } of cases) {
    const turn = turnFor(step);
    for (const [inputs, targetIds] of [
      [matching, [objective, exact]],
      [missing, [objective]],
    ] as const) {
      for (const input of inputs) {
        const result = evaluateScenarioTurn(scenario, state, turn, input, person);
        assert.equal(result.verdict.outcome, 'target', input);
        assert.ok(result.state && result.reply, input);
        assert.deepEqual(
          result.verdict.targets
            ?.map(({ targetId, dimension }) => `${targetId}:${dimension}`)
            .sort(),
          targetIds.flatMap((id) => [`${id}:grammar_production`, `${id}:writing`]).sort(),
          input,
        );
      }
    }
    if (alternate) {
      const result = evaluateScenarioTurn(scenario, state, turn, alternate, person);
      assert.equal(result.verdict.outcome, 'communication_only', alternate);
      assert.ok(result.state && result.reply, alternate);
      assert.deepEqual(result.verdict.targets, [], alternate);
    }
  }
});
