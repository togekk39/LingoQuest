import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { challengeQuestionCount, judgeAnswer, type RunView } from '@lingoquest/contracts';
import { chapterMaterialRevision, parseChapterPack } from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelListeningItem,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type QuickReviewState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import {
  bagRecommendation,
  recommendationForms,
  reviewRecommendations,
} from '../../../content/source/prerequisites/hong-kong-recommendations';
import { evaluateScenarioTurn, startScenario } from '../src/scenario';
import { rpgAnswerTargets } from '../src/rpg-answer-evidence';
import { HONG_KONG_TRAVEL_TRACK } from '../src/travel-challenges';
import type { TravelExerciseStep } from '../src/travel-content';
import { listeningFixture } from './listening-fixture';

const chapter = 'new-york';
const pack = parseChapterPack(
  readFileSync(
    new URL('../../../apps/mobile/public/chapter-packs/23/new-york.json', import.meta.url),
    'utf8',
  ),
  chapter,
);
const bundled = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const items = [
  ...missions.flatMap(({ steps }) => steps),
  ...(pack.story!.practice as TravelMission['steps']),
];

function item(id: string): TravelExerciseStep {
  const step = items.find((candidate) => candidate.id === id);
  assert.ok(step?.type === 'exercise', id);
  return step;
}

function fixture() {
  const voice = listeningFixture();
  const unavailable = new Set<string>();
  let serialized: string | undefined;
  let sequence = 0;
  const engine = new OfflineEngine({
    ...voice.verify,
    resolveListeningRecording: (target) =>
      unavailable.has(target.activityId)
        ? Promise.resolve(undefined)
        : voice.verify.resolveListeningRecording(target),
    getChapterCards: async (id) => (id === chapter ? pack : null),
    getContent: () => content,
    clock: () => Date.UTC(2026, 11, 12),
    randomId: () => `hong-kong-learning-${++sequence}`,
    store: {
      getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
      setItem: async (key, value) => {
        assert.equal(key, OFFLINE_STATE_KEY);
        serialized = value;
      },
    },
  });
  return {
    engine,
    voice,
    unavailable,
    state: (): OfflineState => JSON.parse(serialized!),
    study: (operation: TravelOperation) =>
      engine.request<TravelState>('/v1/travel?chapter=new-york&source=study', operation),
    review: (target: string, operation?: unknown) =>
      engine.request<QuickReviewState>(
        `/v1/reviews/quick?source=unified&chapter=new-york&target=${encodeURIComponent(target)}`,
        operation,
      ),
  };
}

type Fixture = ReturnType<typeof fixture>;
const writtenDimensions = ['grammar_production', 'writing'] as const;
const writtenTargets = (...targets: string[]) =>
  targets.flatMap((targetId) => writtenDimensions.map((dimension) => ({ targetId, dimension })));
function savedEvidence(state: OfflineState, token: string) {
  const event = state.unifiedLearning.evidence.find(({ id }) => id === token);
  assert.ok(event, token);
  return event;
}
const rightAnswer = (step: TravelExerciseStep) =>
  step.exercise.correctOptionId
    ? { optionId: step.exercise.correctOptionId }
    : { text: step.exercise.acceptedAnswers[0] };

async function reach({ study, voice }: Fixture, missionId: string, stop: string) {
  const mission = missions.find(({ id }) => id === missionId);
  assert.ok(mission);
  let travel = await study({ action: 'start', missionId });
  const start = mission.steps.findIndex(({ id }) => id === travel.active?.stepId);
  assert.ok(start >= 0);
  for (const step of mission.steps.slice(start)) {
    assert.equal(travel.active?.stepId, step.id);
    if (stop === step.id) return travel.active!;
    const token = travel.active!.token;
    if (step.type === 'teach') {
      for (const [index] of travelStepVocabulary(mission, step).entries())
        await study({ action: 'word', token, position: index + 1 });
    }
    if (step.type === 'exercise') {
      assert.equal(travel.active?.prerequisiteInstruction, undefined, step.id);
      assert.equal(travel.active?.prerequisiteUnavailable, undefined, step.id);
      if (step.scenarioTurn) assert.equal(step.scenarioTurn.action, 'route', step.id);
      if (step.audio) await study(voice.travel(chapter, step, token));
      travel = await study({ action: 'answer', token, answer: rightAnswer(step) });
      assert.equal(travel.active?.result?.outcome, 'target', step.id);
    }
    travel = await study({ action: 'advance', token });
  }
  throw new Error(`Missing step ${stop}`);
}

test('Hong Kong grades the complete statement and records only the form used', () => {
  for (const { id, accepted, rejected } of [
    {
      id: 'hong-kong-compare-write-price',
      accepted: ['The ferry’s cheaper than the taxi.', "The taxi's more expensive than the ferry."],
      rejected: [
        'The taxi is cheaper than the ferry.',
        'The ferry is not cheaper than the taxi.',
        'The ferry is more cheaper than the taxi.',
        'The ferry is cheaper than the taxi?!',
        'The ferry is cheaper than the taxi. Actually, the taxi is cheaper.',
      ],
    },
    {
      id: 'hong-kong-best-route-write',
      accepted: ['The ferry’s the cheapest option. It’s too slow for Nina.'],
      rejected: [
        'The taxi is the cheapest option, but it is too slow for Nina.',
        'The ferry is the fastest option, but it is too slow for Nina.',
        'The ferry is the most cheapest option, but it is too slow for Nina.',
        'The ferry is the cheapest option, but it is not too slow for Nina.',
        'The ferry is the cheapest option, but it is too slow for Vera.',
      ],
    },
    {
      id: 'hong-kong-routes-write',
      accepted: [
        'The North Entrance elevator is out of service, so we’ll use the South Entrance. The ferry arrives at 11:25.',
        'We’ll use the South Entrance because the North Entrance elevator is out of service. At 11:25, the ferry arrives.',
      ],
      rejected: [
        'The North Entrance elevator is out of service because we will use the South Entrance. The ferry arrives at 11:25.',
        'We will use the North Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:25.',
        'We will use the South Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:20.',
      ],
    },
    {
      id: 'hong-kong-interview-write',
      accepted: [
        'I’d like to volunteer. At 2:00 p.m., I can help. Last week, I helped at a photo event.',
      ],
      rejected: [
        'I would like volunteer. I can help at 2:00 p.m. I helped at a photo event last week.',
        'I would like to volunteer. I can help at 4:00 p.m. I helped at a photo event last week.',
        'I would like to volunteer. I can help at 2:00 p.m. I helped at a photo event last month.',
      ],
    },
  ]) {
    const { exercise } = item(id);
    for (const text of accepted) assert.equal(judgeAnswer(exercise, { text }), 'target', text);
    for (const text of rejected) assert.notEqual(judgeAnswer(exercise, { text }), 'target', text);
  }
  const price = item('hong-kong-compare-write-price');
  assert.equal(
    judgeAnswer(price.exercise, { text: 'The ferry is cheaper than the taxi?!' }),
    'ungradable',
  );
  const forms = (text: string) =>
    rpgAnswerTargets(price, { text }, 'target').map(({ targetId }) => targetId);
  assert.ok(forms('The ferry’s cheaper than the taxi.').includes('pattern.u08_l03.compare'));
  assert.ok(
    !forms('The ferry’s cheaper than the taxi.').includes('pattern.hong-kong.comparative-more'),
  );
  assert.ok(
    forms("The taxi's more expensive than the ferry.").includes(
      'pattern.hong-kong.comparative-more',
    ),
  );
  assert.ok(
    !forms("The taxi's more expensive than the ferry.").includes('pattern.u08_l03.compare'),
  );
  const update = item('hong-kong-routes-write');
  const result = rpgAnswerTargets(
    update,
    {
      text: 'The North Entrance elevator is out of service, so we’ll use the South Entrance. The ferry arrives at 11:25.',
    },
    'target',
  );
  assert.ok(result.some(({ targetId }) => targetId === 'pattern.hong-kong.result'));
  assert.ok(!result.some(({ targetId }) => targetId === 'pattern.u08_l04.reason'));
  assert.equal(
    judgeAnswer(item('hong-kong-volunteer-shift-question').exercise, {
      text: 'What time does the shift start?',
    }),
    'target',
  );
});

test('Hong Kong repairs a comparative after hinted practice and leaves other errors pending', async () => {
  const f = fixture();
  const { state, study, voice, review } = f;
  const initial = item('hong-kong-compare-listen');
  const primary = 'grammar.comparatives';
  assert.equal(
    initial.targets?.find(({ dimension }) => dimension === 'listening')?.targetId,
    primary,
  );
  const playbackToken = await reach(f, 'hong-kong-compare', initial.id);
  const listenError = 'hong_kong_route_fact';
  const formError = 'hong_kong_comparative_form';
  const thanError = 'hong_kong_comparative_than';
  const mastery = (dimension: 'listening' | 'writing' | 'grammar_production') =>
    getUnifiedMastery(state().unifiedLearning, primary, dimension);
  const evidence = (token: string) => {
    const event = state().unifiedLearning.evidence.find(({ id }) => id === token);
    assert.ok(event, token);
    return event;
  };

  const { token } = playbackToken;
  await study(voice.travel(chapter, initial, token));
  const wrongListening = await study({ action: 'answer', token, answer: { optionId: '1' } });
  assert.equal(wrongListening.active?.result?.errorType, listenError);
  const retry = (await study({ action: 'retry', token })).active!.token;
  await study({ action: 'listenWithHelp', token: retry });
  const assistedClip = voice.complete(
    {
      ...travelListeningItem(chapter, initial.id, initial.audio!),
      attemptScope: retry,
    },
    0.75,
  );
  await study({ action: 'listened', token: retry, playback: assistedClip });
  await study(voice.travel(chapter, initial, retry));
  assert.equal(
    (await study({ action: 'answer', token: retry, answer: rightAnswer(initial) })).active?.result
      ?.outcome,
    'target',
  );
  let travel = await study({ action: 'advance', token: retry });
  assert.equal(travel.active?.stepId, 'hong-kong-compare-read');
  const read = item('hong-kong-compare-read');
  await study({ action: 'answer', token: travel.active!.token, answer: rightAnswer(read) });
  assert.deepEqual(
    evidence(travel.active!.token).targets.map(({ dimension }) => dimension),
    ['reading'],
  );
  travel = await study({ action: 'advance', token: travel.active!.token });

  assert.equal(travel.active?.stepId, 'hong-kong-compare-write-price');
  assert.equal(travel.active?.prerequisiteInstruction, undefined);
  const failedToken = travel.active!.token;
  const failed = await study({
    action: 'answer',
    token: failedToken,
    answer: { text: 'The ferry is more cheaper than the taxi.' },
  });
  assert.equal(failed.active?.result?.errorType, formError);
  const writingRetry = await study({ action: 'retry', token: failedToken });
  assert.ok(writingRetry.active?.hint);
  const assistedToken = writingRetry.active!.token;
  const corrected = await study({
    action: 'answer',
    token: assistedToken,
    answer: { text: 'The ferry’s cheaper than the taxi.' },
  });
  assert.equal(corrected.active?.result?.outcome, 'target');
  assert.equal(evidence(assistedToken).independent, false);
  assert.ok(evidence(assistedToken).aids.includes('hint'));
  travel = await study({ action: 'advance', token: assistedToken });
  assert.equal(travel.active?.stepId, 'hong-kong-compare-write-time');
  const wrongThan = await study({
    action: 'answer',
    token: travel.active!.token,
    answer: { text: 'The taxi is faster the ferry.' },
  });
  assert.equal(wrongThan.active?.result?.errorType, thanError);

  const grammar = mastery('grammar_production');
  const writing = mastery('writing');
  const listening = mastery('listening');
  assert.deepEqual(grammar.pendingErrors, [formError, thanError]);
  assert.deepEqual(writing.pendingErrors, [formError, thanError]);
  assert.deepEqual(listening.pendingErrors, [listenError]);
  assert.ok(listening.pendingListeningConfirmation?.length);
  const oldFailure = evidence(failedToken);
  const oldAssistance = evidence(assistedToken);

  const key = `grammar_production:${primary}`;
  const guided = await review(key);
  assert.equal(guided.exerciseId, 'hong-kong-repair-comparative-form');
  assert.deepEqual(guided.remediation, { phase: 'support', error: formError });
  assert.equal(guided.prerequisiteInstruction, undefined);
  assert.equal((await review(key, { action: 'hint', token: guided.token })).hint, true);
  assert.equal(
    (
      await review(key, {
        action: 'answer',
        token: guided.token,
        answer: { text: 'The ferry’s cheaper than the taxi.' },
      })
    ).guidedSuccess,
    true,
  );
  const support = evidence(guided.token);
  assert.equal(support.independent, false);
  assert.deepEqual(new Set(support.aids), new Set(['hint', 'guided']));
  assert.equal(mastery('grammar_production').independentSuccesses, grammar.independentSuccesses);
  assert.equal(mastery('writing').independentSuccesses, writing.independentSuccesses);

  const confirmation = await review(key, { action: 'continue', token: guided.token });
  assert.equal(confirmation.exerciseId, 'hong-kong-confirm-comparative-form');
  assert.equal(confirmation.prerequisiteInstruction, undefined);
  assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error: formError });
  const request = {
    action: 'answer',
    token: confirmation.token,
    answer: { text: 'The MTR’s faster than the taxi.' },
  };
  const confirmed = await review(key, request);
  assert.equal(confirmed.result?.outcome, 'target');
  const success = evidence(confirmation.token);
  assert.equal(success.independent, true);
  assert.equal(success.source, 'remediation');
  assert.equal(success.materialVersion, `new-york:${chapterMaterialRevision(pack)}`);
  assert.deepEqual(success.aids, []);
  for (const [dimension, before] of [
    ['grammar_production', grammar],
    ['writing', writing],
  ] as const) {
    const after = mastery(dimension);
    assert.deepEqual(after.pendingErrors, [thanError]);
    assert.equal(after.independentSuccesses, before.independentSuccesses + 1);
    assert.equal(after.retention, 'unverified');
    assert.deepEqual(after.errorCounts, before.errorCounts);
  }
  assert.deepEqual(mastery('listening'), listening);
  assert.deepEqual(evidence(failedToken), oldFailure);
  assert.deepEqual(evidence(assistedToken), oldAssistance);
  assert.deepEqual(evidence(guided.token), support);
  const ledger = state().unifiedLearning.evidence;
  await review(key, request);
  assert.deepEqual(state().unifiedLearning.evidence, ledger);
});

test('revised Hong Kong confirmations only score forms in a complete answer', async (t) => {
  const cases = [
    {
      id: 'rank-fact',
      mission: 'best-route',
      main: 'best-route-write',
      mainWrong: 'The taxi is the cheapest option, but it is too slow for Nina.',
      error: 'hong_kong_rank_fact',
      primary: 'grammar.hong_kong_superlatives',
      second: 'grammar.hong_kong_thresholds',
      oldAnswer: 'The taxi is too expensive for Vera.',
      newAnswer: 'The taxi’s the fastest option. It’s too expensive for Vera.',
    },
    {
      id: 'interview-fact',
      mission: 'volunteer',
      main: 'interview-write',
      mainWrong:
        'I would like to volunteer. I can help at 4:00 p.m. I helped at a photo event last week.',
      error: 'hong_kong_interview_fact',
      primary: 'pattern.hong-kong.volunteer-interest',
      second: 'pattern.u07_l04.dated',
      oldAnswer: 'I helped at a community event last month.',
      newAnswer: 'I’d like to volunteer. Last month, I helped at a community event.',
    },
  ];
  for (const entry of cases) {
    for (const outcome of ['partial', 'complete'] as const) {
      await t.test(`${entry.id}: ${outcome}`, async () => {
        const f = fixture();
        const { state, study, review } = f;
        const { token } = await reach(f, `hong-kong-${entry.mission}`, `hong-kong-${entry.main}`);
        const wrong = await study({ action: 'answer', token, answer: { text: entry.mainWrong } });
        assert.equal(wrong.active?.result?.outcome, 'context_mismatch');
        assert.equal(wrong.active?.result?.errorType, entry.error);
        const evidence = (id: string) => savedEvidence(state(), id);
        assert.deepEqual(evidence(token).targets, writtenTargets(entry.primary));
        const mastery = (targetId: string, dimension: (typeof writtenDimensions)[number]) =>
          getUnifiedMastery(state().unifiedLearning, targetId, dimension);
        const key = `grammar_production:${entry.primary}`;
        const guided = await review(key);
        assert.equal(guided.exerciseId, `hong-kong-repair-${entry.id}`);
        assert.deepEqual(guided.remediation, { phase: 'support', error: entry.error });
        const helped = await review(key, {
          action: 'answer',
          token: guided.token,
          answer: rightAnswer(item(guided.exerciseId)),
        });
        assert.equal(helped.guidedSuccess, true);
        assert.equal(evidence(guided.token).independent, false);
        const confirmation = await review(key, { action: 'continue', token: guided.token });
        assert.equal(confirmation.exerciseId, `hong-kong-confirm-${entry.id}`);
        assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error: entry.error });
        assert.equal(confirmation.prerequisiteInstruction, undefined);
        const responded = await review(key, {
          action: 'answer',
          token: confirmation.token,
          answer: { text: outcome === 'complete' ? entry.newAnswer : entry.oldAnswer },
        });
        for (const dimension of writtenDimensions) {
          const observed = mastery(entry.primary, dimension);
          assert.equal(observed.independentSuccesses, outcome === 'complete' ? 1 : 0);
          assert.deepEqual(observed.pendingErrors, outcome === 'complete' ? [] : [entry.error]);
          assert.equal(
            mastery(entry.second, dimension).independentSuccesses,
            outcome === 'complete' ? 1 : 0,
          );
        }
        if (outcome === 'complete') {
          assert.equal(responded.result?.outcome, 'target');
          assert.equal(evidence(confirmation.token).independent, true);
          assert.ok(evidence(confirmation.token).aids.length === 0);
          assert.deepEqual(
            evidence(confirmation.token).targets,
            writtenTargets(entry.primary, entry.second),
          );
        } else {
          assert.equal(responded.result?.outcome, 'incorrect');
          assert.equal(evidence(confirmation.token).outcome, 'incorrect');
        }
      });
    }
  }
});

test('Hong Kong directions and reasons recover from real route turns on their own evidence targets', async () => {
  const f = fixture();
  const { state, study, voice, review } = f;
  const mission = 'hong-kong-route-change';
  const directionId = 'pattern.u08_l02.route';
  const reasonId = 'pattern.u08_l04.reason';
  const alternativeId = 'pattern.hong-kong.result';
  const updateId = 'pattern.hong-kong.route-update';
  const mastery = (targetId: string, dimension: Parameters<typeof getUnifiedMastery>[2]) =>
    getUnifiedMastery(state().unifiedLearning, targetId, dimension);
  const evidence = (token: string) => savedEvidence(state(), token);

  const compare = await reach(f, 'hong-kong-compare', 'hong-kong-compare-write-time');
  await study({
    action: 'answer',
    token: compare.token,
    answer: { text: 'The taxi is faster the ferry.' },
  });
  const otherGrammar = mastery('grammar.comparatives', 'grammar_production');
  assert.deepEqual(otherGrammar.pendingErrors, ['hong_kong_comparative_than']);

  const listening = item('hong-kong-routes-listen');
  const heard = await reach(f, mission, listening.id);
  await study(voice.travel(chapter, listening, heard.token));
  const wrong = listening.exercise.options!.find(
    ({ id }) => id !== listening.exercise.correctOptionId,
  )!;
  await study({ action: 'answer', token: heard.token, answer: { optionId: wrong.id } });
  const repeat = (await study({ action: 'retry', token: heard.token })).active!.token;
  await study({ action: 'listenWithHelp', token: repeat });
  await study({ action: 'answer', token: repeat, answer: rightAnswer(listening) });
  await study({ action: 'advance', token: repeat });
  const pendingListening = mastery(updateId, 'listening');
  assert.ok(pendingListening.pendingListeningConfirmation?.length);

  const directions = await reach(f, mission, 'hong-kong-give-directions');
  const wrongDirection =
    'Turn right at the ticket booth. Then follow the waterfront path to the South Entrance.';
  const incorrect = await study({
    action: 'answer',
    token: directions.token,
    answer: { text: wrongDirection },
  });
  assert.equal(incorrect.active?.result?.outcome, 'context_mismatch');
  assert.equal(incorrect.active?.result?.errorType, 'hong_kong_notice_fact');
  const directionFailure = evidence(directions.token);
  assert.deepEqual(directionFailure.targets, writtenTargets(directionId));
  assert.deepEqual(incorrect.active?.scenario, directions.scenario);
  const directionRetry = (await study({ action: 'retry', token: directions.token })).active!.token;
  await study({
    action: 'answer',
    token: directionRetry,
    answer: rightAnswer(item('hong-kong-give-directions')),
  });
  assert.equal(evidence(directionRetry).independent, false);
  assert.ok(evidence(directionRetry).aids.includes('retry'));
  await study({ action: 'advance', token: directionRetry });

  const update = await reach(f, mission, 'hong-kong-send-update');
  const reversed =
    "The elevator is out of service because we'll take the Star Ferry. We'll arrive at 10:20.";
  const reversal = await study({
    action: 'answer',
    token: update.token,
    answer: { text: reversed },
  });
  assert.equal(reversal.active?.result?.outcome, 'incorrect');
  assert.equal(reversal.active?.result?.errorType, 'hong_kong_reason_order');
  const reasonFailure = evidence(update.token);
  assert.deepEqual(reasonFailure.targets, writtenTargets(reasonId));
  assert.deepEqual(reversal.active?.scenario, update.scenario);
  const reasonRetry = (await study({ action: 'retry', token: update.token })).active!.token;
  await study({
    action: 'answer',
    token: reasonRetry,
    answer: rightAnswer(item('hong-kong-send-update')),
  });
  assert.equal(evidence(reasonRetry).independent, false);
  assert.ok(evidence(reasonRetry).aids.includes('retry'));

  const preserveUnrelated = () => {
    assert.deepEqual(mastery(updateId, 'listening'), pendingListening);
    assert.deepEqual(mastery('grammar.comparatives', 'grammar_production'), otherGrammar);
    assert.deepEqual(evidence(directions.token), directionFailure);
    assert.deepEqual(evidence(update.token), reasonFailure);
    assert.equal(
      JSON.parse(state().attempts[directions.token].fingerprint).answer.text,
      wrongDirection,
    );
    assert.equal(JSON.parse(state().attempts[update.token].fingerprint).answer.text, reversed);
  };

  for (const entry of [
    {
      target: directionId,
      id: 'directions',
      error: 'hong_kong_notice_fact',
      answer: 'Turn left at the crosswalk, then go straight to the West Entrance.',
    },
    {
      target: reasonId,
      id: 'reason-order',
      error: 'hong_kong_reason_order',
      answer: 'We’ll use the North Entrance because the South Entrance elevator is out of service.',
    },
  ]) {
    const key = `grammar_production:${entry.target}`;
    const before = {
      grammar_production: mastery(entry.target, 'grammar_production').independentSuccesses,
      writing: mastery(entry.target, 'writing').independentSuccesses,
    };
    for (const dimension of writtenDimensions) {
      const pending = mastery(entry.target, dimension);
      assert.deepEqual(pending.pendingErrors, [entry.error]);
    }
    const guide = await review(key);
    assert.equal(guide.exerciseId, `hong-kong-repair-${entry.id}`);
    assert.deepEqual(guide.remediation, { phase: 'support', error: entry.error });
    assert.equal(guide.prerequisiteInstruction, undefined);
    assert.equal((await review(key, { action: 'hint', token: guide.token })).hint, true);
    const repaired = await review(key, {
      action: 'answer',
      token: guide.token,
      answer: rightAnswer(item(guide.exerciseId)),
    });
    assert.equal(repaired.guidedSuccess, true);
    assert.equal(evidence(guide.token).independent, false);
    for (const dimension of writtenDimensions)
      assert.equal(mastery(entry.target, dimension).independentSuccesses, before[dimension]);
    let confirmation = await review(key, { action: 'continue', token: guide.token });
    assert.equal(confirmation.exerciseId, `hong-kong-confirm-${entry.id}`);
    if (entry.target === reasonId) {
      const result = await review(key, {
        action: 'answer',
        token: confirmation.token,
        answer: {
          text: 'The East Entrance elevator is out of service, so we’ll use the North Entrance.',
        },
      });
      assert.equal(result.result?.outcome, 'target');
      assert.equal(evidence(confirmation.token).independent, true);
      assert.deepEqual(evidence(confirmation.token).targets, writtenTargets(alternativeId));
      for (const dimension of writtenDimensions) {
        assert.equal(mastery(reasonId, dimension).independentSuccesses, before[dimension]);
        assert.deepEqual(mastery(reasonId, dimension).pendingErrors, [entry.error]);
        assert.equal(mastery(alternativeId, dimension).independentSuccesses, 1);
      }
      await review(key, { action: 'dismiss', token: confirmation.token });
      confirmation = await review(key);
      assert.equal(confirmation.exerciseId, 'hong-kong-confirm-reason-order-north');
    }
    assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error: entry.error });
    assert.equal(confirmation.prerequisiteInstruction, undefined);
    const request = { action: 'answer', token: confirmation.token, answer: { text: entry.answer } };
    assert.equal((await review(key, request)).result?.outcome, 'target');
    assert.equal(evidence(confirmation.token).independent, true);
    assert.deepEqual(evidence(confirmation.token).targets, writtenTargets(entry.target));
    assert.deepEqual(evidence(confirmation.token).aids, []);
    for (const dimension of writtenDimensions) {
      const observed = mastery(entry.target, dimension);
      assert.deepEqual(observed.pendingErrors, []);
      assert.equal(observed.independentSuccesses, before[dimension] + 1);
      if (entry.target === directionId)
        assert.deepEqual(mastery(reasonId, dimension).pendingErrors, ['hong_kong_reason_order']);
    }
    preserveUnrelated();
    const ledger = state().unifiedLearning.evidence;
    await review(key, request);
    assert.deepEqual(state().unifiedLearning.evidence, ledger);
  }
});

test('Hong Kong recommendation facts and superlative errors recover independently', () =>
  recoverRecommendations(false));
test('Hong Kong repair and confirmation both accept repeated clauses', () =>
  recoverRecommendations(true));

async function recoverRecommendations(repeated: boolean) {
  const f = fixture();
  const { state, study, review } = f;
  const choice = await reach(f, 'hong-kong-best-route', 'hong-kong-choose-traveler');
  const selected = await study({
    action: 'answer',
    token: choice.token,
    answer: { text: 'I’ll help Luz.' },
  });
  assert.equal(selected.active?.result?.outcome, 'target');
  const recommendation = (await study({ action: 'advance', token: choice.token })).active!;
  assert.equal(recommendation.stepId, 'hong-kong-recommend');
  const evidence = (token: string) => savedEvidence(state(), token);
  const fact = 'pattern.hong-kong.route-recommendation';
  const superlative = 'grammar.hong_kong_superlatives';
  const because = 'pattern.u08_l04.reason';
  const grammarError = 'hong_kong_rank_form';
  const factError = 'hong_kong_rank_fact';
  const factTarget = [{ targetId: fact, dimension: 'writing' }];
  const mastery = (targetId: string, dimension: (typeof writtenDimensions)[number]) =>
    getUnifiedMastery(state().unifiedLearning, targetId, dimension);

  const malformed = await study({
    action: 'answer',
    token: recommendation.token,
    answer: {
      text: 'A taxi is the most best option for Luz because it has room for two bags and step-free access.',
    },
  });
  assert.equal(malformed.active?.result?.outcome, 'incorrect');
  assert.equal(malformed.active?.result?.errorType, grammarError);
  assert.deepEqual(malformed.active?.scenario, recommendation.scenario);
  assert.deepEqual(evidence(recommendation.token).targets, writtenTargets(superlative));
  assert.deepEqual(mastery(fact, 'writing').pendingErrors, []);

  const wrongToken = (await study({ action: 'retry', token: recommendation.token })).active!.token;
  const mismatch = await study({
    action: 'answer',
    token: wrongToken,
    answer: {
      text: 'I recommend the Star Ferry because it has room for two bags and step-free access.',
    },
  });
  assert.equal(mismatch.active?.result?.outcome, 'context_mismatch');
  assert.equal(mismatch.active?.result?.errorType, factError);
  assert.deepEqual(mismatch.active?.scenario, recommendation.scenario);
  assert.deepEqual(evidence(wrongToken).targets, factTarget);
  const grammarPending = mastery(superlative, 'grammar_production');
  assert.deepEqual(grammarPending.pendingErrors, [grammarError]);
  assert.deepEqual(mastery(fact, 'writing').pendingErrors, [factError]);
  assert.deepEqual(mastery(because, 'grammar_production').pendingErrors, []);

  const supportKey = `writing:${fact}`;
  const beforeBecause = writtenDimensions.map((d) => mastery(because, d));
  const guide = await review(supportKey);
  assert.equal(guide.exerciseId, 'hong-kong-repair-recommendation-fact');
  assert.deepEqual(guide.remediation, { phase: 'support', error: factError });
  assert.equal(guide.prerequisiteInstruction, undefined);
  const guided = await review(supportKey, {
    action: 'answer',
    token: guide.token,
    answer: repeated
      ? { text: 'I recommend a taxi because it has room for two bags and it has step-free access.' }
      : rightAnswer(item(guide.exerciseId)),
  });
  assert.equal(guided.guidedSuccess, true);
  assert.equal(evidence(guide.token).independent, false);
  assert.deepEqual(evidence(guide.token).targets, factTarget);
  assert.deepEqual(mastery(fact, 'writing').pendingErrors, [factError]);
  assert.equal(mastery(fact, 'writing').independentSuccesses, 0);
  const confirmation = await review(supportKey, { action: 'continue', token: guide.token });
  assert.equal(confirmation.exerciseId, 'hong-kong-confirm-recommendation-fact');
  assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error: factError });
  const response = {
    action: 'answer',
    token: confirmation.token,
    answer: {
      text: repeated
        ? 'I recommend the ferry because it has room for two bags and it has step-free access.'
        : 'I recommend the ferry because it has step-free access and room for two bags.',
    },
  };
  assert.equal((await review(supportKey, response)).result?.outcome, 'target');
  assert.equal(evidence(confirmation.token).independent, true);
  assert.deepEqual(evidence(confirmation.token).targets, factTarget);
  assert.deepEqual(mastery(fact, 'writing').pendingErrors, []);
  assert.equal(mastery(fact, 'writing').independentSuccesses, 1);
  assert.deepEqual(mastery(superlative, 'grammar_production'), grammarPending);
  assert.deepEqual(
    writtenDimensions.map((d) => mastery(because, d)),
    beforeBecause,
  );
  const ledger = state().unifiedLearning.evidence;
  await review(supportKey, response);
  assert.deepEqual(state().unifiedLearning.evidence, ledger);

  const grammarKey = `grammar_production:${superlative}`;
  const grammarGuide = await review(grammarKey);
  assert.equal(grammarGuide.exerciseId, 'hong-kong-repair-rank-form');
  assert.deepEqual(grammarGuide.remediation, { phase: 'support', error: grammarError });
  const grammarHelp = await review(grammarKey, {
    action: 'answer',
    token: grammarGuide.token,
    answer: rightAnswer(item(grammarGuide.exerciseId)),
  });
  assert.equal(grammarHelp.guidedSuccess, true);
  const grammarConfirm = await review(grammarKey, {
    action: 'continue',
    token: grammarGuide.token,
  });
  assert.equal(grammarConfirm.exerciseId, 'hong-kong-confirm-rank-form');
  assert.deepEqual(grammarConfirm.remediation, { phase: 'confirmation', error: grammarError });
  await review(grammarKey, {
    action: 'answer',
    token: grammarConfirm.token,
    answer: { text: 'The taxi’s the fastest option.' },
  });
  assert.equal(evidence(grammarConfirm.token).independent, true);
  assert.deepEqual(evidence(grammarConfirm.token).targets, writtenTargets(superlative));
  assert.deepEqual(mastery(superlative, 'grammar_production').pendingErrors, []);
  assert.equal(mastery(fact, 'writing').independentSuccesses, 1);
}

test('all four Hong Kong listening targets require their own recording and a distinct confirmation', async (t) => {
  for (const [mission, topic] of [
    ['compare', 'compare'],
    ['best-route', 'best-route'],
    ['route-change', 'routes'],
    ['volunteer', 'interview'],
  ] as const) {
    await t.test(topic, async () => {
      const f = fixture();
      const { state, study, voice, review, unavailable } = f;
      const baseId = `hong-kong-${topic}-listen`;
      const primary = item(baseId);
      const target = primary.targets!.find(({ dimension }) => dimension === 'listening')!.targetId;
      const right = primary.exercise.correctOptionId!;
      const wrong = primary.exercise.options!.find(({ id }) => id !== right)!.id;
      const error = primary.exercise.learning?.optionErrors?.[wrong];
      assert.ok(error);
      const mastery = () => getUnifiedMastery(state().unifiedLearning, target, 'listening');
      const key = `listening:${target}`;
      const active = await reach(f, `hong-kong-${mission}`, baseId);
      const token = active.token;
      assert.equal(active.prerequisiteInstruction, undefined);
      assert.equal(active.prerequisiteUnavailable, undefined);
      const wrongClip = voice.travel(chapter, item(`${baseId}-guided`), token);
      assert.equal((await study(wrongClip)).active?.audioPlayed, undefined);
      assert.equal(
        (await study({ action: 'answer', token, answer: { optionId: right } })).active?.result,
        undefined,
      );

      const full = voice.travel(chapter, primary, token);
      const absent = { ...full, playback: { ...full.playback, runId: 'unfinished-packet' } };
      assert.equal((await study(absent)).active?.audioPlayed, undefined);
      const staleRevision = {
        ...full,
        playback: { ...full.playback, revision: full.playback.revision + 1 },
      };
      assert.equal((await study(staleRevision)).active?.audioPlayed, undefined);
      await study(full);
      assert.equal(
        (await study({ action: 'answer', token, answer: { optionId: wrong } })).active?.result
          ?.errorType,
        error,
      );
      const retry = (await study({ action: 'retry', token })).active!.token;
      const staleCallback = voice.travel(chapter, primary, token);
      const afterStale = await study({ ...staleCallback, token: retry });
      assert.equal(afterStale.active?.listening?.runId, full.playback.runId);
      assert.notEqual(afterStale.active?.listening?.runId, staleCallback.playback.runId);
      await study({ action: 'listenWithHelp', token: retry });
      const slowed = voice.complete(
        { ...travelListeningItem(chapter, baseId, primary.audio!), attemptScope: retry },
        0.75,
      );
      await study({ action: 'listened', token: retry, playback: slowed });
      await study(voice.travel(chapter, primary, retry));
      const corrected = await study({
        action: 'answer',
        token: retry,
        answer: { optionId: right },
      });
      assert.equal(corrected.active?.result?.outcome, 'target');
      assert.equal(corrected.active?.listening?.mode, 'supported');
      assert.ok(mastery().pendingListeningConfirmation?.length);
      assert.equal(mastery().independentSuccesses, 0);

      const guide = await review(key);
      assert.equal(guide.exerciseId, `${baseId}-guided`);
      assert.deepEqual(guide.remediation, { phase: 'support', error });
      const introduced = voice.review(guide, 0.75);
      await review(key, { action: 'listenWithHelp', token: guide.token });
      await review(key, introduced);
      assert.equal(
        (
          await review(key, {
            action: 'answer',
            token: guide.token,
            answer: rightAnswer(item(guide.exerciseId)),
          })
        ).guidedSuccess,
        true,
      );
      assert.equal(mastery().independentSuccesses, 0);
      if (topic === 'routes') {
        unavailable.add(`${baseId}-confirm`);
        unavailable.add(`${baseId}-later`);
        const waiting = await review(key, { action: 'continue', token: guide.token });
        assert.equal(waiting.waitingForConfirmation, true);
        assert.ok(mastery().pendingListeningConfirmation?.length);
        unavailable.clear();
      }
      const confirmation = await review(key, { action: 'continue', token: guide.token });
      assert.ok([`${baseId}-confirm`, `${baseId}-later`].includes(confirmation.exerciseId));
      assert.notEqual(confirmation.audio, primary.audio);
      assert.notEqual(confirmation.audio, guide.audio);
      assert.equal(confirmation.listeningConfirmation, true);
      const designated = voice.review(confirmation);
      assert.notEqual(designated.playback.digest, introduced.playback.digest);
      await review(key, designated);
      assert.equal(
        (
          await review(key, {
            action: 'answer',
            token: confirmation.token,
            answer: rightAnswer(item(confirmation.exerciseId)),
          })
        ).result?.outcome,
        'target',
      );
      assert.deepEqual(mastery().pendingErrors, []);
      assert.equal(mastery().pendingListeningConfirmation, undefined);
      assert.equal(mastery().independentSuccesses, 1);
      assert.equal(mastery().retention, 'unverified');
    });
  }
});

test('Hong Kong challenge admission requires current teaching and matching independent practice', async () => {
  const f = fixture();
  const { engine, state } = f;
  const trackPath = '/v1/challenges/tracks?source=travel';
  const track = async () => {
    const { tracks } = await engine.request<{
      tracks: {
        id: string;
        chapterId?: string;
        unlocked: boolean;
        needsEvidence: boolean;
        completedLessons: number;
      }[];
    }>(trackPath);
    const entry = tracks.find(({ id }) => id === HONG_KONG_TRAVEL_TRACK);
    assert.ok(entry);
    return entry;
  };
  assert.deepEqual((await track()).chapterId, chapter);
  assert.equal((await track()).unlocked, false);
  const packs = pack.story!.challenges as unknown as CourseData['challengePools'];
  const run = (type: keyof typeof packs) =>
    engine.request<RunView>('/v1/challenges/runs', {
      clientRequestId: `hk-challenge-${type}`,
      trackId: HONG_KONG_TRAVEL_TRACK,
      level: 1,
      mode: 'practice',
      type,
      relaxed: true,
    });
  for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest'] as const)
    await assert.rejects(run(type), { code: 'CHALLENGE_LOCKED' });
  const objectives = [
    ['compare', 'compare', 'compare-speak'],
    ['best-route', 'best-route', 'best-route-speak'],
    ['route-change', 'routes', 'routes-speak'],
    ['volunteer', 'interview', 'volunteer-shift-question'],
  ] as const;
  for (const [mission, topic] of objectives)
    await reach(f, `hong-kong-${mission}`, `hong-kong-${topic}-listen`);
  assert.ok(
    state().unifiedLearning.evidence.some(
      ({ activity, teaches }) =>
        activity === 'introduced' && teaches?.some(({ id }) => id === 'grammar.comparatives'),
    ),
  );
  assert.equal((await track()).unlocked, false);
  assert.equal((await track()).needsEvidence, true);
  assert.equal((await track()).completedLessons, 0);
  for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest'] as const)
    await assert.rejects(run(type), { code: 'CHALLENGE_LOCKED' });
  for (const [mission, , stop] of objectives)
    await reach(f, `hong-kong-${mission}`, `hong-kong-${stop}`);
  assert.equal((await track()).unlocked, true);
  await assert.rejects(run('grammar_rush'), { code: 'CHALLENGE_LOCKED' });
  await assert.rejects(run('cloze_battle'), { code: 'CHALLENGE_LOCKED' });
  await reach(f, 'hong-kong-route-change', 'hong-kong-confirm-route');
  for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest'] as const) {
    const { levels } = await engine.request<{
      levels: { unlocked: boolean; needsEvidence: boolean }[];
    }>(`/v1/challenges/tracks/${HONG_KONG_TRAVEL_TRACK}/levels?type=${type}`);
    assert.ok(levels[0]?.unlocked, `${type}: ${JSON.stringify(levels[0])}`);
    const practice = await run(type);
    assert.equal(practice.questionsTotal, challengeQuestionCount(type));
    assert.equal(practice.deadlineAt, null);
    assert.ok(packs[type].some(({ id }) => id === practice.question?.id));
  }
});

test('Hong Kong recommendation matrix grades the same structures against each published scene', () => {
  const scenario = missions.find(({ id }) => id === 'hong-kong-best-route')!.scenario!;
  const choose = item('hong-kong-choose-traveler').scenarioTurn!;
  const main = item('hong-kong-recommend').scenarioTurn!;
  const fact = { targetId: 'pattern.hong-kong.route-recommendation', dimension: 'writing' };
  const reasons = writtenTargets('pattern.u08_l04.reason');
  const rank = writtenTargets('grammar.hong_kong_superlatives');
  const sam = {
    traveler: 'Sam',
    transport: 'MTR',
    articles: ['the'],
    allowImplicitTraveler: true,
    reasons: 'speed-and-access',
  } as const;
  const models = {
    Sam: (['recommend', 'best'] as const).flatMap(
      (form) => recommendationForms({ ...sam, form }).expected,
    ),
    Luz: (['recommend', 'best'] as const).flatMap(
      (form) => bagRecommendation('Luz', form).expected,
    ),
    Riley: reviewRecommendations('Riley'),
    Vera: reviewRecommendations('Vera'),
  };
  for (const traveler of ['Sam', 'Luz'] as const) {
    const selected = evaluateScenarioTurn(
      scenario,
      startScenario(scenario),
      choose,
      `I would like to help ${traveler}.`,
    ).state!;
    assert.equal(new Set(models[traveler]).size, traveler === 'Sam' ? 18 : 48);
    for (const text of models[traveler]) {
      const { state, verdict } = evaluateScenarioTurn(scenario, selected, main, text);
      assert.equal(verdict.outcome, 'target', text);
      assert.deepEqual(
        verdict.targets,
        [...(/the (best|fastest)/.test(text) ? rank : []), ...reasons, fact],
        text,
      );
      assert.ok(state && 'kind' in state && state.kind === 'route');
      assert.equal(state.original?.routeId, traveler === 'Sam' ? 'mtr' : 'taxi');
    }
    for (const text of models[traveler === 'Sam' ? 'Luz' : 'Sam'])
      assert.equal(evaluateScenarioTurn(scenario, selected, main, text).state, undefined, text);
  }
  for (const [traveler, phase, route, other] of [
    ['Riley', 'repair', 'taxi', 'Vera'],
    ['Vera', 'confirm', 'ferry', 'Riley'],
  ] as const) {
    const step = item(`hong-kong-${phase}-recommendation-fact`);
    const { exercise } = step;
    const expected = models[traveler];
    assert.equal(new Set(expected).size, 48);
    assert.deepEqual(exercise.acceptedAnswers, expected);
    const independent = models.Luz.map((text) =>
      text.replace('Luz', traveler).replace('taxi', route),
    );
    assert.deepEqual(new Set(expected), new Set(independent));
    for (const text of expected) {
      const outcome = judgeAnswer(exercise, { text });
      assert.equal(outcome, 'target', text);
      assert.deepEqual(rpgAnswerTargets(step, { text }, outcome), [fact]);
    }
    for (const text of models[other])
      assert.notEqual(judgeAnswer(exercise, { text }), 'target', text);
    for (const article of ['a', 'the']) {
      for (const reason of [
        'it has room for two bags and step-free access',
        'it has room for two bags and has step-free access',
        'it has room for two bags and it has step-free access',
        'it has step-free access and room for two bags',
        'it has step-free access and has room for two bags',
        'it has step-free access and it has room for two bags',
      ]) {
        const text = `I recommend ${article} ${route} because ${reason}.`;
        assert.equal(judgeAnswer(exercise, { text }), 'target', text);
        assert.equal(judgeAnswer(exercise, { text: `For ${traveler}, ${text}` }), 'target', text);
      }
    }
    assert.equal(
      judgeAnswer(exercise, {
        text: `THE ${route}’s the best option for ${traveler} because it has step-free access and room for two bags!`,
      }),
      'target',
    );
    for (const text of [
      `I recommend the ${route} because it has room for one bag and step-free access.`,
      `I recommend the ${route} because it has room for two bags and only has stairs.`,
      `I recommend the ${route} because it has room for two bags.`,
      `I recommend the ${route} because it has step-free access.`,
      `I don't recommend the ${route} because it has room for two bags and step-free access.`,
      `I recommend the ${route} because it has room for two bags and it doesn't have step-free access.`,
      `The ${route} has room for two bags and step-free access because I recommend it.`,
      `I recommend the ${route} because it has room for two bags and step-free access. It only fits one bag.`,
      `For ${other}, I recommend the ${route} because it has room for two bags and step-free access.`,
      `The ${route} is the most best option for ${traveler} because it has room for two bags and step-free access.`,
      `I recommend the ${route} because it is more faster and has room for two bags and step-free access.`,
      `I recommend the ${route} because it has room for two bags and step-free access?`,
    ])
      assert.notEqual(judgeAnswer(exercise, { text }), 'target', text);
  }
});
