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
import { rpgAnswerTargets } from '../src/rpg-answer-evidence';
import { HONG_KONG_TRAVEL_TRACK } from '../src/travel-challenges';
import type { TravelExerciseStep } from '../src/travel-content';
import { listeningFixture } from './listening-fixture';

const chapter = 'new-york';
const pack = parseChapterPack(
  readFileSync(
    new URL('../../../apps/mobile/public/chapter-packs/20/new-york.json', import.meta.url),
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
      assert.equal(step.scenarioTurn, undefined, step.id);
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
