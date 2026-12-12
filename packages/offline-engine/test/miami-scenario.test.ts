import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseChapterPack, preparationScenarioDefinitionSchema } from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type TravelMission,
  type TravelState,
} from '../src';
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
import { listeningFixture } from './listening-fixture';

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

function turnFor(id: string) {
  const step = miamiChapter.missions.flatMap(({ steps }) => steps).find((item) => item.id === id);
  assert.ok(step?.type === 'exercise' && step.scenarioTurn?.action === 'preparation', id);
  return step.scenarioTurn;
}

test('Miami credits exact patterns only when the accepted clause contains their marker', () => {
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

test('Miami saves a date-first record through the original published mission and restores it once', async () => {
  const pack = parseChapterPack(
    readFileSync(
      new URL('../../../apps/mobile/public/chapter-packs/23/miami.json', import.meta.url),
      'utf8',
    ),
    'miami',
  );
  const bundle = JSON.parse(
    readFileSync(
      new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
      'utf8',
    ),
  );
  const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
  const mission = (pack.story!.chapter.missions as unknown as TravelMission[]).find(
    ({ id }) => id === miamiPhoto.id,
  )!;
  const voice = listeningFixture();
  let raw: string | undefined;
  let sequence = 0;
  const openEngine = () =>
    new OfflineEngine({
      ...voice.verify,
      getChapterCards: async (id) => (id === 'miami' ? pack : null),
      getContent: () => content,
      clock: () => Date.UTC(2026, 11, 12),
      randomId: () => `miami-timeline-${++sequence}`,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (raw ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          raw = value;
        },
      },
    });
  let engine = openEngine();
  const travel = (operation?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=miami&source=study', operation);
  const saved = (): OfflineState => JSON.parse(raw!);
  const active = (view: TravelState) => {
    assert.ok(view.active);
    const world = view.active.scenario;
    assert.ok(world && 'kind' in world && world.kind === 'preparation');
    return { ...view.active, world };
  };

  let progress = await travel({ action: 'start', missionId: mission.id });
  const record = 'miami-record-photo-details';
  for (const step of mission.steps) {
    assert.equal(progress.active?.stepId, step.id);
    if (step.id === record) break;
    const token = active(progress).token;
    if (step.type === 'teach') {
      for (const [index] of travelStepVocabulary(mission, step).entries())
        await travel({ action: 'word', token, position: index + 1 });
    } else if (step.type === 'exercise') {
      if (step.scenarioTurn?.action === 'preparation') {
        assert.equal(step.scenarioTurn.intent, 'detail');
        for (const [personId, text] of [
          ['kim', 'When did you take the photo?'],
          ['nico', 'When did you try kayaking?'],
        ]) {
          const turnToken = active(progress).token;
          await travel({ action: 'scenarioSpeaker', token: turnToken, personId });
          progress = await travel({ action: 'answer', token: turnToken, answer: { text } });
          assert.equal(active(progress).result?.outcome, 'target');
          progress = await travel({ action: 'advance', token: turnToken });
        }
        continue;
      }
      if (step.audio) await travel(voice.travel('miami', step, token));
      assert.ok(step.exercise.correctOptionId, step.id);
      const answered = await travel({
        action: 'answer',
        token,
        answer: { optionId: step.exercise.correctOptionId },
      });
      assert.equal(active(answered).result?.outcome, 'target', step.id);
    }
    progress = await travel({ action: 'advance', token });
  }
  const before = active(progress);
  assert.equal(before.stepId, record);
  assert.deepEqual(before.world.details, ['kim-photo', 'nico-kayak']);
  assert.deepEqual(before.world.records, []);
  const turn = turnFor(record);
  const canonical = evaluateScenarioTurn(
    miamiPhoto,
    before.world,
    turn,
    'Kim took a photo last June.',
  );
  assert.equal(canonical.verdict.outcome, 'target');
  assert.ok(
    canonical.verdict.targets?.some(({ targetId }) => targetId === 'pattern.u07_l04.dated'),
  );

  for (const text of [
    'Last June, Kim took a photo.',
    'Last June, Kim took the photo.',
    'Last June, Kim took a photo at the museum.',
    'Last June Kim took a photo.',
  ]) {
    assert.deepEqual(evaluateScenarioTurn(miamiPhoto, before.world, turn, text), canonical, text);
  }
  for (const [text, error] of [
    ['Last July, Kim took a photo.', 'miami_timeline_fact'],
    ['Last June, Nico took a photo.', 'miami_timeline_fact'],
    ['Last June, Kim has taken a photo.', 'perfect_finished_time'],
    ["Last June, Kim didn't take a photo.", 'miami_timeline_fact'],
    ['Last June, Kim took a photo at Oleta River State Park.', 'miami_timeline_fact'],
    ['Last June, Kim tried kayaking at the museum.', 'miami_timeline_fact'],
    ['Last June, Kim took a photo last July.', 'miami_timeline_fact'],
  ]) {
    const failed = evaluateScenarioTurn(miamiPhoto, before.world, turn, text);
    assert.equal(failed.verdict.error, error, text);
    assert.equal(failed.state, undefined, text);
    assert.equal(failed.reply, undefined, text);
  }

  const text = 'Last June, Kim took the photo.';
  const token = before.token;
  await travel({ action: 'draft', token, answer: { text } });
  const draftBackup = await engine.request<unknown>('/v1/me/export');
  engine = openEngine();
  await engine.request('/v1/me/import', { backup: draftBackup });
  const recovered = active(await travel());
  assert.equal(recovered.token, token);
  assert.deepEqual(recovered.answer, { text });
  assert.deepEqual(recovered.world, before.world);

  const submit = { action: 'answer', token, answer: { text } } as const;
  const accepted = active(await travel(submit));
  assert.equal(accepted.result?.outcome, 'target');
  assert.deepEqual(accepted.world, canonical.state);
  assert.deepEqual(accepted.scenarioReply, canonical.reply);

  const submittedBackup = await engine.request<unknown>('/v1/me/export');
  engine = openEngine();
  await engine.request('/v1/me/import', { backup: submittedBackup });
  assert.deepEqual(active(await travel(submit)), accepted);
  const events = saved().unifiedLearning.evidence.filter(({ exerciseId }) => exerciseId === record);
  assert.equal(events.length, 1);
  assert.equal(events[0].id, token);
  assert.equal(events[0].outcome, 'target');
  assert.equal(events[0].independent, true);
  assert.deepEqual(events[0].targets, canonical.verdict.targets);

  const second = active(await travel({ action: 'advance', token }));
  const question = active(
    await travel({
      action: 'answer',
      token: second.token,
      answer: { text: 'Nico tried kayaking last July?!' },
    }),
  );
  assert.equal(question.result?.outcome, 'ungradable');
  assert.equal(question.result?.errorType, undefined);
  assert.deepEqual(question.world, accepted.world);
  assert.match(question.result?.feedbackEs ?? '', /Escribe una afirmación para registrarla/);
  const uncertain = saved().unifiedLearning.evidence.find(({ id }) => id === second.token);
  assert.ok(!uncertain || (uncertain.outcome === 'ungradable' && !uncertain.targets.length));
});

test('Miami clarifies interrogative statements before committing any scenario action', () => {
  const defineTurn =
    (definition: typeof miamiReady, step: string) =>
    (before: PreparationScenarioState, text: string, person?: string) =>
      evaluateScenarioTurn(definition, before, turnFor(step), text, person);
  function changed(result: ScenarioEvaluation) {
    assert.equal(result.verdict.outcome, 'target');
    assert.ok(result.state && 'kind' in result.state && result.state.kind === 'preparation');
    return result.state;
  }
  const ready = startScenario(miamiReady);
  const check = defineTurn(miamiReady, 'miami-check-supplies');
  const checked = changed(check(ready, 'Have you printed the tickets yet?', 'kim'));
  assert.deepEqual(checked.checked, ['printed-ticket']);
  const informed = changed(check(checked, 'Have you brought your passport yet?', 'nico'));
  const commit = defineTurn(miamiReady, 'miami-divide-preparations');
  const firstCommit = changed(commit(informed, "I'll pack the bag."));
  const assigned = changed(commit(firstCommit, 'Sam will bring the water.'));
  const adjust = defineTurn(miamiReady, 'miami-adjust-preparations');
  const adjusted = changed(
    adjust(assigned, "I'll bring the water instead, and Sam will pack the bag."),
  );
  const delivered = advancePreparationTurn(adjusted, true);
  const complete = defineTurn(miamiReady, 'miami-complete-preparations');
  const playerDone = changed(complete(delivered, "I've brought the water."));
  const bothDone = changed(complete(playerDone, 'Sam has packed the bag.'));

  const ask = defineTurn(miamiExperiences, 'miami-ask-experiences');
  const explored = changed(
    ask(startScenario(miamiExperiences), 'Have you ever tried kayaking?', 'nico'),
  );
  assert.deepEqual(explored.known, ['nico-kayak']);
  const detail = defineTurn(miamiPhoto, 'miami-ask-photo-details');
  const confirmed = changed(
    detail(startScenario(miamiPhoto), 'When did you take the photo?', 'kim'),
  );
  assert.deepEqual(confirmed.details, ['kim-photo']);

  for (const [evaluate, before, text] of [
    [
      defineTurn(miamiPhoto, 'miami-record-photo-details'),
      confirmed,
      'Last June, Kim took a photo',
    ],
    [commit, informed, "I'll pack the bag"],
    [adjust, assigned, "I'll bring the water instead, and Sam will pack the bag"],
    [complete, delivered, "I've brought the water"],
    [complete, delivered, 'I have brought the water'],
    [complete, delivered, 'Sam has packed the bag'],
    [defineTurn(miamiReady, 'miami-confirm-preparations'), bothDone, 'We are ready'],
  ] as const) {
    const world = structuredClone(before);
    for (const ending of ['?', '?!', '!? ']) {
      const response = evaluate(before, text + ending);
      assert.deepEqual(
        response.verdict,
        {
          outcome: 'ungradable',
          feedbackEs:
            'La respuesta termina con un signo de interrogación. Escribe una afirmación para registrarla.',
        },
        text + ending,
      );
      assert.equal(response.state, undefined, text + ending);
      assert.equal(response.reply, undefined, text + ending);
      assert.deepEqual(before, world, text + ending);
    }
    const expected = evaluate(before, `${text}.`);
    assert.equal(expected.verdict.outcome, 'target', text);
    assert.ok(expected.state && expected.reply, text);
    assert.deepEqual(evaluate(before, `${text}!`), expected, text);
    assert.deepEqual(evaluate(before, text), expected, text);
  }
  const departure = defineTurn(miamiReady, 'miami-confirm-preparations');
  assert.equal(changed(departure(bothDone, 'We are ready.')).phase, 'complete');
});
