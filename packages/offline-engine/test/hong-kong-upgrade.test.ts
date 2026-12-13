import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  chapterReferenceRevision,
  parseChapterPack,
  parseVoicePackManifest,
  sha256Hex,
  voiceManifestPath,
  type ChapterCatalog,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  LocalError,
  miamiHongKongHandoff,
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type QuickReviewState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import { reviewRecommendations } from '../../../content/source/prerequisites/hong-kong-recommendations';
import { challengeLearningGate } from '../src/challenge-learning';
import { formalDefinitions } from '../src/learning-prerequisites';
import type { TravelExerciseStep } from '../src/travel-content';
import { listeningFixture } from './listening-fixture';

const chapterId = 'new-york';
const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, packs), 'utf8');
const catalog = (name: string) => chapterCatalogSchema.parse(JSON.parse(read(name)));
const load = (id: string, entry: ChapterCatalog['chapters'][string]) => {
  const body = read(`${entry.revision}/${id}.json`);
  assert.equal(sha256Hex(body), entry.sha256);
  assert.equal(Buffer.byteLength(body), entry.sizeBytes);
  return parseChapterPack(body, id);
};
const manifest = (entry: ChapterCatalog['chapters'][string]) => {
  assert.ok(entry.voicePack);
  return parseVoicePackManifest(read(voiceManifestPath(entry.voicePack)), entry.voicePack);
};
const bundle = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
const previous = catalog('catalog-v22.json').chapters[chapterId];

test('the published Hong Kong card and its voice manifest remain available at core 19 and voice 3', () => {
  assert.equal(previous.revision, 19);
  assert.equal(previous.voicePack?.revision, 3);
  const card = load(chapterId, previous);
  assert.equal(card.story, undefined);
  assert.equal(chapterReferenceRevision(card), 19);
  assert.equal(card.lesson.title, 'Encontrar la mejor ruta');
  assert.deepEqual(manifest(previous).compatibleChapters[chapterId], [19]);
});

test('Hong Kong upgrades a real card receipt, legacy U08 progress and the Miami passport through backup', async () => {
  const current = catalog(CHAPTER_CATALOG_FILE);
  const entry = current.chapters[chapterId];
  const priorCard = load(chapterId, previous);
  const nextPack = load(chapterId, entry);
  const miami = load('miami', current.chapters.miami);
  const previousVoice = manifest(previous);
  const nextVoice = manifest(entry);
  assert.ok(entry.revision > previous.revision);
  assert.ok(nextVoice.revision > previousVoice.revision);
  assert.ok(nextPack.story);
  assert.equal(chapterReferenceRevision(nextPack), 19);
  assert.deepEqual(nextPack.lesson, priorCard.lesson);
  assert.deepEqual(nextPack.unit, priorCard.unit);
  assert.ok(nextVoice.compatibleChapters[chapterId].includes(19));
  assert.ok(nextVoice.compatibleChapters[chapterId].includes(nextPack.revision));
  for (const [assetId, asset] of Object.entries(previousVoice.assets)) {
    assert.deepEqual(nextVoice.assets[assetId], asset, assetId);
  }
  for (const [key, assetId] of Object.entries(previousVoice.aliases[chapterId])) {
    assert.equal(nextVoice.aliases[chapterId][key], assetId, key);
  }

  let installed = priorCard;
  let serialized: string | undefined;
  const open = () =>
    new OfflineEngine({
      getContent: () => content,
      getChapterCards: async (id) => (id === chapterId ? installed : id === 'miami' ? miami : null),
      clock: () => Date.UTC(2026, 11, 12),
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          serialized = value;
        },
      },
    });
  const saved = (): OfflineState => JSON.parse(serialized!);
  const card = (engine: OfflineEngine, id: string, revision: number) =>
    engine.request<{ recorded: boolean }>('/v1/learning/chapter-card', {
      id,
      chapterId,
      revision,
      cardNumber: 1,
      stage: 'question',
      selected: priorCard.lesson.question.answerIndex,
    });
  const original = open();

  assert.equal((await card(original, 'hong-kong-card-legacy', 19)).recorded, true);
  await original.request('/v1/lessons/u08_l03/study-events', { action: 'reference' });
  await original.request('/v1/attempts', {
    clientAttemptId: 'hong-kong-u08-legacy',
    lessonId: 'u08_l03',
    exerciseId: 'u08_l03_practice_4',
    answer: { text: 'This bus is slower than that train.' },
  });
  await original.request('/v1/story?chapter=miami');
  const legacy = saved();
  const u08Event = legacy.unifiedLearning.evidence.find(
    ({ exerciseId, activity }) => exerciseId === 'u08_l03_practice_4' && activity === 'answer',
  );
  assert.equal(u08Event?.outcome, 'target');
  assert.ok(u08Event?.targets.length);
  const { targetId, dimension } = u08Event.targets[0];
  const mastery = getUnifiedMastery(legacy.unifiedLearning, targetId, dimension);
  assert.ok(mastery.nextReviewAt);
  legacy.completedLessons.push('u08_l01', 'u08_l03');
  const miamiProgress = legacy.chapterProgress!.miami;
  const { postcardId, readEvent } = miamiHongKongHandoff;
  miamiProgress.story!.inventory[postcardId] = { used: false };
  miamiProgress.story!.inventory['miami-exchange-badge'] = { used: false };
  miamiProgress.story!.events[readEvent] = true;
  serialized = JSON.stringify(legacy);

  const backup = await original.request<{ state: OfflineState }>('/v1/me/export');
  const restored = open();
  await restored.request('/v1/me', undefined, 'DELETE');
  await restored.request('/v1/me/import', { backup });
  assert.deepEqual(saved().unifiedLearning, backup.state.unifiedLearning);
  assert.deepEqual(saved().chapterProgress?.miami, backup.state.chapterProgress?.miami);

  installed = nextPack;
  await restored.request(`/v1/story?chapter=${chapterId}`);
  await restored.request(`/v1/travel?chapter=${chapterId}&source=study`);
  await assert.rejects(
    card(restored, 'hong-kong-card-stale', 19),
    (error) => error instanceof LocalError && error.status === 409,
  );
  const upgraded = saved();
  assert.deepEqual(upgraded.completedLessons, backup.state.completedLessons);
  assert.deepEqual(upgraded.unifiedLearning, backup.state.unifiedLearning);
  assert.deepEqual(getUnifiedMastery(upgraded.unifiedLearning, targetId, dimension), mastery);
  assert.deepEqual(upgraded.chapterProgress?.miami, backup.state.chapterProgress?.miami);
  const progress = upgraded.chapterProgress?.[chapterId];
  assert.ok(progress?.story);
  assert.deepEqual(progress.story.inventory[postcardId], { used: false });
  assert.equal(progress.story.events[readEvent], true);
  assert.deepEqual(progress.travel.completed, {});
  assert.deepEqual(progress.study?.completed, {});
  assert.equal(progress.travel.stamps[chapterId], undefined);
  assert.equal(progress.story.inventory['hong-kong-toronto-invitation'], undefined);

  assert.equal((await card(restored, 'hong-kong-card-upgraded', entry.revision)).recorded, true);
  const events = saved().unifiedLearning.evidence.filter(({ id }) =>
    id.startsWith('chapter-card:hong-kong-card-'),
  );
  assert.equal(events.length, 2);
  assert.deepEqual(events[0], backup.state.unifiedLearning.evidence[0]);
  for (const event of events) {
    assert.equal(event.materialVersion, 'new-york:19');
    assert.equal(event.independent, false);
    assert.ok(event.targets.every(({ targetId }) => targetId.startsWith('published.new-york.')));
  }
});

const core20 = load(chapterId, catalog('catalog-v23.json').chapters[chapterId]);
const core21 = load(chapterId, catalog('catalog-v24.json').chapters[chapterId]);
const oldReview = core20.story!.practice as unknown as TravelExerciseStep[];
const studyPath = `/v1/travel?chapter=${chapterId}&source=study`;
const reviewPath = (target: string) =>
  `/v1/reviews/quick?chapter=${chapterId}&source=unified&target=${encodeURIComponent(target)}`;

function upgradePlayer(initial = core20) {
  const voice = listeningFixture();
  let installed = initial;
  let serialized: string | undefined;
  let sequence = 0;
  const reopen = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      getChapterCards: async (id) => (id === chapterId ? installed : null),
      clock: () => Date.UTC(2026, 11, 12),
      randomId: () => `hk-core${initial.revision}-upgrade-${++sequence}`,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          serialized = value;
        },
      },
    });
  let engine = reopen();
  const state = (): OfflineState => JSON.parse(serialized!);
  return {
    voice,
    state,
    missions: initial.story!.chapter.missions as unknown as TravelMission[],
    study: (operation?: TravelOperation) => engine.request<TravelState>(studyPath, operation),
    review: (target: string, operation?: unknown) =>
      engine.request<QuickReviewState>(reviewPath(target), operation),
    export: () => engine.request<{ state: OfflineState }>('/v1/me/export'),
    restore: async (backup: unknown) => {
      engine = reopen();
      await engine.request('/v1/me', undefined, 'DELETE');
      await engine.request('/v1/me/import', { backup });
    },
    upgrade: (catalogName = 'catalog-v24.json') => {
      installed = load(chapterId, catalog(catalogName).chapters[chapterId]);
      assert.ok(installed.revision > initial.revision);
      engine = reopen();
      return installed;
    },
  };
}

type UpgradePlayer = ReturnType<typeof upgradePlayer>;
function rightAnswer(step: TravelExerciseStep) {
  const { correctOptionId, acceptedAnswers } = step.exercise;
  return correctOptionId ? { optionId: correctOptionId } : { text: acceptedAnswers[0] };
}

async function reachLegacy(
  player: UpgradePlayer,
  missionId: string,
  stop: string,
  prior?: TravelState,
) {
  const mission = player.missions.find(({ id }) => id === missionId);
  assert.ok(mission);
  let view = prior ?? (await player.study({ action: 'start', missionId }));
  const first = mission.steps.findIndex(({ id }) => id === view.active?.stepId);
  assert.ok(first >= 0);
  for (const step of mission.steps.slice(first)) {
    assert.equal(view.active?.stepId, step.id);
    const token = view.active!.token;
    if (step.id === stop) return token;
    if (step.type === 'teach')
      for (const [index] of travelStepVocabulary(mission, step).entries()) {
        await player.study({ action: 'word', token, position: index + 1 });
      }
    if (step.type === 'exercise') {
      if (step.audio) await player.study(player.voice.travel(chapterId, step, token));
      view = await player.study({ action: 'answer', token, answer: rightAnswer(step) });
      assert.equal(view.active?.result?.outcome, 'target', step.id);
    }
    view = await player.study({ action: 'advance', token });
  }
  assert.fail(`Missing activity / Falta la actividad ${stop}`);
}

function currentChallenge(
  state: OfflineState,
  pack: typeof core20,
  exerciseId: string,
  items: readonly TravelExerciseStep[],
) {
  const { story } = pack;
  assert.ok(story?.audit && story.challenges);
  const exercise = (
    story.challenges.grammar_rush as unknown as CourseData['challengePools']['grammar_rush']
  ).find(({ id }) => id === exerciseId);
  assert.ok(exercise);
  const definitions = formalDefinitions(content, [], story.audit.definitions);
  const gate = challengeLearningGate(
    state,
    content,
    items.map((step) => ({
      lessonId: step.lessonId!,
      version: `${pack.chapterId}:${pack.revision}`,
      requires: step.requires,
      targets: step.targets,
      exercise: step.exercise,
    })),
    definitions,
  );
  return gate('adventure', 'grammar_rush', [exercise], story.audit.challenges);
}

const incorrectCredits = [
  {
    mission: 'hong-kong-best-route',
    stop: 'hong-kong-best-route-speak',
    id: 'hong-kong-confirm-rank-fact',
    target: 'grammar.hong_kong_superlatives',
    answer: 'The taxi is too expensive for Vera.',
    challenge: 'hong-kong-challenge-grammar_rush-mtr-fastest',
  },
  {
    mission: 'hong-kong-volunteer',
    stop: 'hong-kong-interview-speak',
    id: 'hong-kong-confirm-interview-fact',
    target: 'pattern.hong-kong.volunteer-interest',
    answer: 'I helped at a community event last month.',
    challenge: 'hong-kong-challenge-grammar_rush-volunteer-interest',
  },
];

for (const fixture of incorrectCredits) {
  test(`Hong Kong core 20 ${fixture.id} remains an historical attempt after upgrade and restore`, async () => {
    const player = upgradePlayer();
    await reachLegacy(player, fixture.mission, fixture.stop);
    const key = `grammar_production:${fixture.target}`;
    let active = await player.review(key);
    if (active.exerciseId !== fixture.id) {
      const prior = oldReview.find(({ id }) => id === active.exerciseId);
      assert.ok(prior);
      const graded = await player.review(key, {
        action: 'answer',
        token: active.token,
        answer: rightAnswer(prior),
      });
      assert.equal(graded.result?.outcome, 'target');
      await player.review(key, { action: 'dismiss', token: active.token });
      active = await player.review(key);
    }
    assert.equal(active.exerciseId, fixture.id);
    const backup = await player.export();
    const verifiedBefore = getUnifiedMastery(
      backup.state.unifiedLearning,
      fixture.target,
      'grammar_production',
    );
    const graded = await player.review(key, {
      action: 'answer',
      token: active.token,
      answer: { text: fixture.answer },
    });
    assert.equal(graded.result?.outcome, 'target');
    const legacy = player.state();
    const bad = legacy.unifiedLearning.evidence.find(({ id }) => id === active.token);
    assert.ok(bad?.independent);
    assert.equal(bad.materialVersion, 'new-york:20');
    assert.equal(
      getUnifiedMastery(legacy.unifiedLearning, fixture.target, 'grammar_production')
        .independentSuccesses,
      verifiedBefore.independentSuccesses + 1,
    );
    const oldItem = oldReview.find(({ id }) => id === fixture.id);
    assert.ok(oldItem);
    const originalGate = currentChallenge(legacy, core20, fixture.challenge, [oldItem]);
    assert.ok(originalGate.ready, JSON.stringify(originalGate));

    const current = player.upgrade();
    const upgraded = (await player.export()).state;
    const migrated = upgraded.unifiedLearning.evidence.find(({ id }) => id === bad.id);
    assert.deepEqual(migrated, { ...bad, targets: [], previousIdentity: { targets: bad.targets } });
    assert.deepEqual(upgraded.attempts[bad.id], legacy.attempts[bad.id]);
    assert.equal(JSON.parse(upgraded.attempts[bad.id].fingerprint).answer.text, fixture.answer);
    assert.deepEqual(
      upgraded.unifiedLearning.evidence.filter(({ id }) => id !== bad.id),
      backup.state.unifiedLearning.evidence,
    );
    assert.deepEqual(
      getUnifiedMastery(upgraded.unifiedLearning, fixture.target, 'grammar_production'),
      verifiedBefore,
    );
    assert.equal(
      getUnifiedMastery(upgraded.unifiedLearning, fixture.target, 'writing').independentSuccesses,
      getUnifiedMastery(backup.state.unifiedLearning, fixture.target, 'writing')
        .independentSuccesses,
    );
    const updatedItem = (current.story!.practice as unknown as TravelExerciseStep[]).find(
      ({ id }) => id === fixture.id,
    );
    assert.ok(updatedItem);
    assert.ok(
      currentChallenge(upgraded, current, fixture.challenge, [
        updatedItem,
      ]).missingPractice.includes(fixture.challenge),
    );

    await player.restore({ ...backup, state: legacy });
    assert.deepEqual(player.state().unifiedLearning, upgraded.unifiedLearning);
    const exported = await player.export();
    await player.restore(exported);
    assert.deepEqual(player.state().unifiedLearning, upgraded.unifiedLearning);
  });
}

test('Hong Kong core 20 comparative production and challenge proof survive upgrade and restore', async () => {
  const player = upgradePlayer();
  const exerciseId = 'hong-kong-compare-write-price';
  const token = await reachLegacy(player, 'hong-kong-compare', exerciseId);
  const graded = await player.study({
    action: 'answer',
    token,
    answer: { text: 'The ferry’s cheaper than the taxi.' },
  });
  assert.equal(graded.active?.result?.outcome, 'target');
  await reachLegacy(player, 'hong-kong-best-route', 'hong-kong-rank-three');
  const before = await player.export();
  const targetId = 'grammar.comparatives';
  const verified = getUnifiedMastery(before.state.unifiedLearning, targetId, 'grammar_production');
  assert.equal(verified.independentSuccesses, 1);
  const pack = player.upgrade();
  const after = await player.export();
  assert.deepEqual(after.state.unifiedLearning, before.state.unifiedLearning);
  assert.deepEqual(
    getUnifiedMastery(after.state.unifiedLearning, targetId, 'grammar_production'),
    verified,
  );
  assert.deepEqual(after.state.attempts[token], before.state.attempts[token]);
  const exercise = (pack.story!.chapter.missions as unknown as TravelMission[])
    .flatMap(({ steps }) => steps)
    .find(({ id }) => id === exerciseId);
  assert.ok(exercise?.type === 'exercise');
  const challenge = 'hong-kong-challenge-grammar_rush-ferry-cost';
  assert.equal(currentChallenge(after.state, pack, challenge, [exercise]).ready, true);
  await player.restore(before);
  const restored = player.state();
  assert.deepEqual(restored.unifiedLearning, after.state.unifiedLearning);
  assert.equal(currentChallenge(restored, pack, challenge, [exercise]).ready, true);

  const latest = player.upgrade(CHAPTER_CATALOG_FILE);
  const updatedExercise = (latest.story!.chapter.missions as unknown as TravelMission[])
    .flatMap(({ steps }) => steps)
    .find(({ id }) => id === exerciseId);
  assert.ok(updatedExercise?.type === 'exercise');
  assert.equal(currentChallenge(restored, latest, challenge, [updatedExercise]).ready, true);
});

test('Hong Kong core 20 direction and cause failures keep their pending targets through backup and upgrade', async () => {
  const player = upgradePlayer();
  const missionId = 'hong-kong-route-change';
  const direction = await reachLegacy(player, missionId, 'hong-kong-give-directions');
  const wrongDirection = await player.study({
    action: 'answer',
    token: direction,
    answer: {
      text: 'Turn right at the ticket booth. Then follow the waterfront path to the South Entrance.',
    },
  });
  assert.equal(wrongDirection.active?.result?.errorType, 'hong_kong_notice_fact');
  const retry = (await player.study({ action: 'retry', token: direction })).active!.token;
  const correctDirection = await player.study({
    action: 'answer',
    token: retry,
    answer: {
      text: 'Turn left at the ticket booth. Then follow the waterfront path to the South Entrance.',
    },
  });
  assert.equal(correctDirection.active?.result?.outcome, 'target');
  const advanced = await player.study({ action: 'advance', token: retry });
  const notice = await reachLegacy(player, missionId, 'hong-kong-send-update', advanced);
  const wrongReason = await player.study({
    action: 'answer',
    token: notice,
    answer: {
      text: "The elevator is out of service because we'll take the Star Ferry. We'll arrive at 10:20.",
    },
  });
  assert.equal(wrongReason.active?.result?.errorType, 'hong_kong_reason_order');
  const cases = [
    { target: 'pattern.u08_l02.route', error: 'hong_kong_notice_fact', id: 'directions' },
    { target: 'pattern.u08_l04.reason', error: 'hong_kong_reason_order', id: 'reason-order' },
  ];
  const pending = (state: OfflineState) =>
    cases.flatMap(({ target }) => [
      getUnifiedMastery(state.unifiedLearning, target, 'grammar_production'),
      getUnifiedMastery(state.unifiedLearning, target, 'writing'),
    ]);
  const before = await player.export();
  assert.deepEqual(
    pending(before.state).map(({ pendingErrors }) => pendingErrors),
    cases.flatMap(({ error }) => [[error], [error]]),
  );
  for (const { target } of cases)
    await assert.rejects(player.review(`grammar_production:${target}`), { status: 404 });

  player.upgrade();
  await player.restore(before);
  assert.deepEqual(pending(player.state()), pending(before.state));
  assert.deepEqual(player.state().unifiedLearning, before.state.unifiedLearning);
  const upgraded = await player.export();
  for (const { target, error, id } of cases) {
    const guide = await player.review(`grammar_production:${target}`);
    assert.equal(guide.exerciseId, `hong-kong-repair-${id}`);
    assert.deepEqual(guide.remediation, { phase: 'support', error });
  }
  await player.restore(upgraded);
  assert.deepEqual(pending(player.state()), pending(before.state));
  assert.deepEqual(player.state().attempts[direction], before.state.attempts[direction]);
  assert.deepEqual(player.state().attempts[notice], before.state.attempts[notice]);
});

test('Hong Kong core 20 review with a revised question keeps its editable draft and support on a fresh attempt', async () => {
  const player = upgradePlayer();
  const key = 'grammar_production:grammar.hong_kong_superlatives';
  const token = await reachLegacy(player, 'hong-kong-best-route', 'hong-kong-recommend');
  const failed = await player.study({
    action: 'answer',
    token,
    answer: {
      text: 'I recommend a taxi because it has room for two bags and it has step-free access.',
    },
  });
  assert.equal(failed.active?.result?.errorType, 'hong_kong_rank_fact');
  const original = await player.review(key);
  assert.equal(original.exerciseId, 'hong-kong-repair-rank-fact');
  assert.equal((await player.review(key, { action: 'hint', token: original.token })).hint, true);
  const answer = { text: 'The ferry is too slow for Nina.' };
  await player.review(key, { action: 'draft', token: original.token, answer });
  const before = await player.export();
  const legacyCheckpoint = Object.values(before.state.travelReviewCheckpoints ?? {}).find(
    ({ token }) => token === original.token,
  );
  assert.ok(legacyCheckpoint);
  // Core 20 did not persist the reviewed digest on a review checkpoint.
  // El núcleo 20 no guardaba el resumen verificado en un punto de repaso.
  delete legacyCheckpoint.assessmentDigest;
  player.upgrade();
  await player.restore(before);

  const retried = await player.review(key, { action: 'answer', token: original.token, answer });
  assert.equal(retried.exerciseId, original.exerciseId);
  assert.notEqual(retried.exercise.promptEs, original.exercise.promptEs);
  assert.notEqual(retried.token, original.token);
  assert.equal(retried.result, undefined);
  assert.equal(retried.hint, true);
  assert.deepEqual(retried.answer, answer);
  assert.equal(player.state().attempts[original.token], undefined);
  assert.equal(player.state().attempts[retried.token], undefined);
  assert.deepEqual(player.state().unifiedLearning, before.state.unifiedLearning);
  const exported = await player.export();
  await player.restore(exported);
  const resumed = await player.review(key);
  assert.equal(resumed.token, retried.token);
  assert.equal(resumed.hint, true);
  assert.deepEqual(resumed.answer, answer);
});

const factError = 'hong_kong_rank_fact';
const superlatives = 'grammar.hong_kong_superlatives';
const originalLuz = 'I recommend a taxi because it has room for two bags and step-free access.';
const core21RejectedLuz = [
  originalLuz,
  'I recommend a taxi because it has room for two bags and has step-free access.',
  'I recommend the taxi because it has room for two bags and step-free access.',
  'I recommend a taxi because it has step-free access and room for two bags.',
];

async function recommendWithCore21(traveler: 'Sam' | 'Luz', answer: string) {
  const player = upgradePlayer(core21);
  const token = await reachLegacy(player, 'hong-kong-best-route', 'hong-kong-choose-traveler');
  const choice = await player.study({
    action: 'answer',
    token,
    answer: { text: `I'll help ${traveler}.` },
  });
  assert.equal(choice.active?.result?.outcome, 'target');
  const recommendation = await player.study({ action: 'advance', token });
  assert.equal(recommendation.active?.stepId, 'hong-kong-recommend');
  const attemptId = recommendation.active!.token;
  const before = await player.export();
  const result = await player.study({
    action: 'answer',
    token: attemptId,
    answer: { text: answer },
  });
  assert.equal(result.active?.result?.outcome, 'context_mismatch');
  assert.equal(result.active?.result?.errorType, factError);
  const old = player.state();
  const failure = old.unifiedLearning.evidence.find(({ id }) => id === attemptId);
  assert.ok(failure);
  assert.equal(failure.materialVersion, 'new-york:21');
  const selection = old.unifiedLearning.evidence.find(({ id }) => id === token);
  assert.equal(
    selection?.practiceKey,
    `hong-kong-best-route.choose-traveler.${traveler.toLowerCase()}`,
  );
  return { player, before, old, failure, selection, result };
}

function rankMastery(state: OfflineState) {
  return [
    getUnifiedMastery(state.unifiedLearning, superlatives, 'grammar_production'),
    getUnifiedMastery(state.unifiedLearning, superlatives, 'writing'),
  ];
}

test('Hong Kong core 21 proven false Luz rejections preserve their original answers without leaving a false obligation', async () => {
  for (const answer of core21RejectedLuz) {
    const { player, before, old, failure, selection, result } = await recommendWithCore21(
      'Luz',
      answer,
    );
    assert.ok(rankMastery(old).every(({ pendingErrors }) => pendingErrors.includes(factError)));
    assert.deepEqual(failure.targets, [
      { targetId: superlatives, dimension: 'grammar_production' },
      { targetId: superlatives, dimension: 'writing' },
    ]);
    assert.equal(player.upgrade(CHAPTER_CATALOG_FILE).revision, 23);
    const updated = (await player.export()).state;
    const corrected = updated.unifiedLearning.evidence.find(({ id }) => id === failure.id);
    assert.deepEqual(corrected, {
      ...failure,
      targets: [],
      previousIdentity: { targets: failure.targets },
    });
    assert.deepEqual(updated.attempts[failure.id], old.attempts[failure.id]);
    assert.equal(JSON.parse(updated.attempts[failure.id].fingerprint).answer.text, answer);
    assert.deepEqual(rankMastery(updated), rankMastery(before.state));
    assert.deepEqual(updated.chapterProgress, old.chapterProgress);
    assert.equal(updated.xp, old.xp);
    await player.restore({ ...before, state: old });
    assert.deepEqual(player.state().unifiedLearning, updated.unifiedLearning);
    const stable = await player.export();
    await player.restore(stable);
    assert.deepEqual(player.state().unifiedLearning, updated.unifiedLearning);

    if (answer === originalLuz) {
      const reopened = await player.study();
      assert.equal(reopened.active?.stepId, 'hong-kong-recommend');
      assert.deepEqual(reopened.active?.scenario, result.active?.scenario);
      assert.equal(reopened.active?.result?.outcome, 'context_mismatch');

      const noChoice = structuredClone(old);
      noChoice.unifiedLearning.evidence = noChoice.unifiedLearning.evidence.filter(
        ({ id }) => id !== selection?.id,
      );
      await player.restore({ ...before, state: noChoice });
      assert.deepEqual(player.state().unifiedLearning, noChoice.unifiedLearning);

      const noFingerprint = structuredClone(old);
      delete noFingerprint.attempts[failure.id];
      await player.restore({ ...before, state: noFingerprint });
      assert.deepEqual(player.state().unifiedLearning, noFingerprint.unifiedLearning);
    }
  }
});

test('Hong Kong core 21 genuine invalid routes keep their old rank obligations after upgrade', async () => {
  for (const [traveler, answer] of [
    ['Sam', originalLuz],
    ['Luz', 'I recommend the MTR because it is the fastest and has step-free access.'],
  ] as const) {
    const { player, before, old } = await recommendWithCore21(traveler, answer);
    assert.ok(rankMastery(old).every(({ pendingErrors }) => pendingErrors.includes(factError)));
    assert.equal(player.upgrade(CHAPTER_CATALOG_FILE).revision, 23);
    await player.restore({ ...before, state: old });
    assert.deepEqual(player.state().unifiedLearning, old.unifiedLearning);
    assert.deepEqual(rankMastery(player.state()), rankMastery(old));
  }
});

const core22 = load(chapterId, catalog('catalog-v25.json').chapters[chapterId]);
const recommendationId = 'pattern.hong-kong.route-recommendation';
const writingKey = `writing:${recommendationId}`;
const repeatedTaxi =
  'I recommend a taxi because it has room for two bags and it has step-free access.';
const repeatedFerry =
  'I recommend the ferry because it has room for two bags and it has step-free access.';

async function core22Review(phase: 'repair' | 'confirm') {
  const player = upgradePlayer(core22);
  const token = await reachLegacy(player, 'hong-kong-best-route', 'hong-kong-recommend');
  const mismatch = await player.study({ action: 'answer', token, answer: { text: originalLuz } });
  assert.equal(mismatch.active?.result?.errorType, factError);
  let review = await player.review(writingKey);
  if (phase === 'confirm') {
    const assisted = await player.review(writingKey, {
      action: 'answer',
      token: review.token,
      answer: { text: originalLuz },
    });
    assert.equal(assisted.guidedSuccess, true);
    review = await player.review(writingKey, { action: 'continue', token: review.token });
  }
  assert.equal(review.exerciseId, `hong-kong-${phase}-recommendation-fact`);
  return { player, review };
}

for (const phase of ['repair', 'confirm'] as const) {
  test(`Hong Kong Core 23 ${phase} migration models match the frozen release`, () => {
    const published = load(chapterId, catalog('catalog-v26.json').chapters[chapterId]);
    const steps = published.story!.practice as unknown as TravelExerciseStep[];
    const question = steps.find((step) => step.id === `hong-kong-${phase}-recommendation-fact`)!;
    assert.deepEqual(
      reviewRecommendations(phase === 'repair' ? 'Riley' : 'Vera'),
      question.exercise.acceptedAnswers,
    );
  });

  test(`Hong Kong Core 22 ${phase} false negatives keep provenance and require fresh independent confirmation`, async () => {
    const { player, review } = await core22Review(phase);
    const { token } = review;
    const before = await player.export();
    const answer = { text: phase === 'repair' ? repeatedTaxi : repeatedFerry };
    const failed = await player.review(writingKey, { action: 'answer', token, answer });
    assert.equal(failed.result?.outcome, 'incorrect');
    const old = player.state();
    const failure = old.unifiedLearning.evidence.find((e) => e.id === token)!;
    assert.equal(failure.materialVersion, 'new-york:22');
    assert.deepEqual(failure.targets, [{ targetId: recommendationId, dimension: 'writing' }]);
    const mastery = (state: OfflineState) =>
      getUnifiedMastery(state.unifiedLearning, recommendationId, 'writing');
    player.upgrade(CHAPTER_CATALOG_FILE);
    const updated = (await player.export()).state;
    assert.deepEqual(
      updated.unifiedLearning.evidence.find((e) => e.id === token),
      { ...failure, targets: [], previousIdentity: { targets: failure.targets } },
    );
    assert.deepEqual(updated.attempts, old.attempts);
    assert.deepEqual(updated.chapterProgress, old.chapterProgress);
    assert.equal(updated.xp, old.xp);
    assert.deepEqual(mastery(updated), mastery(before.state));
    assert.deepEqual(mastery(updated).pendingErrors, [factError]);
    assert.equal(mastery(updated).independentSuccesses, 0);
    for (const replacement of [
      undefined,
      phase === 'repair' ? repeatedFerry : repeatedTaxi,
      answer.text.replace('.', '?'),
    ]) {
      const uncertain = structuredClone(old);
      const attempt = uncertain.attempts[token];
      if (!replacement) delete uncertain.attempts[token];
      else
        attempt.fingerprint = JSON.stringify({
          ...JSON.parse(attempt.fingerprint),
          answer: { text: replacement },
        });
      await player.restore({ ...before, state: uncertain });
      assert.deepEqual(player.state().unifiedLearning, old.unifiedLearning);
    }
    await player.restore({ ...before, state: old });
    assert.deepEqual(player.state().unifiedLearning, updated.unifiedLearning);
    await player.restore(await player.export());
    assert.deepEqual(player.state().unifiedLearning, updated.unifiedLearning);
    let fresh = await player.review(writingKey);
    assert.notEqual(fresh.token, token);
    assert.equal(fresh.result, undefined);
    if (fresh.remediation?.phase === 'support') {
      const guided = await player.review(writingKey, {
        action: 'answer',
        token: fresh.token,
        answer: { text: repeatedTaxi },
      });
      assert.equal(guided.guidedSuccess, true);
      fresh = await player.review(writingKey, { action: 'continue', token: fresh.token });
    }
    assert.equal(fresh.remediation?.phase, 'confirmation');
    const response = await player.review(writingKey, {
      action: 'answer',
      token: fresh.token,
      answer: { text: repeatedFerry },
    });
    assert.equal(response.result?.outcome, 'target');
    assert.equal(mastery(player.state()).independentSuccesses, 1);
    assert.deepEqual(mastery(player.state()).pendingErrors, []);
  });

  test(`Hong Kong Core 22 ${phase} carries draft and available help without reusing assessment results`, async () => {
    const { player, review } = await core22Review(phase);
    const answer = { text: 'For ' + (phase === 'repair' ? 'Riley' : 'Vera') + ', I recommend' };
    const { token } = review;
    const hinted = await player.review(writingKey, { action: 'hint', token });
    assert.equal(hinted.hint, phase === 'repair' ? true : undefined);
    await player.review(writingKey, { action: 'draft', token, answer });
    const before = await player.export();
    player.upgrade(CHAPTER_CATALOG_FILE);
    await player.restore(before);
    const fresh = await player.review(writingKey, { action: 'answer', token, answer });
    assert.equal(fresh.exerciseId, review.exerciseId);
    assert.notEqual(fresh.token, token);
    assert.notEqual(fresh.assessmentDigest, review.assessmentDigest);
    assert.equal(fresh.result, undefined);
    assert.equal(fresh.listening, undefined);
    assert.equal(fresh.hint, hinted.hint);
    assert.deepEqual(fresh.answer, answer);
    assert.deepEqual(player.state().unifiedLearning, before.state.unifiedLearning);
    await player.restore(await player.export());
    const resumed = await player.review(writingKey);
    assert.equal(resumed.token, fresh.token);
    assert.deepEqual(resumed.answer, answer);
    const result = await player.review(writingKey, {
      action: 'answer',
      token: fresh.token,
      answer: { text: phase === 'repair' ? repeatedTaxi : repeatedFerry },
    });
    assert.equal(result.result?.outcome, 'target');
    const learning = player.state().unifiedLearning;
    assert.equal(
      learning.evidence.find((e) => e.id === fresh.token)?.independent,
      phase === 'confirm',
    );
    assert.deepEqual(
      getUnifiedMastery(learning, recommendationId, 'writing').pendingErrors,
      phase === 'repair' ? [factError] : [],
    );
  });
}

test('Hong Kong genuine Core 22 repair mistakes survive backup and retries stay supported', async () => {
  const { player, review } = await core22Review('repair');
  const response = await player.review(writingKey, {
    action: 'answer',
    token: review.token,
    answer: { text: repeatedFerry },
  });
  assert.equal(response.result?.outcome, 'incorrect');
  const original = player.state();
  const backup = await player.export();
  player.upgrade(CHAPTER_CATALOG_FILE);
  await player.restore(backup);
  assert.deepEqual(player.state().unifiedLearning, original.unifiedLearning);
  const guided = await player.review(writingKey);
  assert.notEqual(guided.token, review.token);
  assert.equal(guided.result, undefined);
  const failed = await player.review(writingKey, {
    action: 'answer',
    token: guided.token,
    answer: { text: repeatedFerry },
  });
  assert.equal(failed.result?.outcome, 'incorrect');
  const retry = await player.review(writingKey, { action: 'retry', token: guided.token });
  const corrected = await player.review(writingKey, {
    action: 'answer',
    token: retry.token,
    answer: { text: repeatedTaxi },
  });
  assert.equal(corrected.guidedSuccess, true);
  const learning = player.state().unifiedLearning;
  const attempt = learning.evidence.find((e) => e.id === retry.token)!;
  assert.equal(attempt.retry, true);
  assert.equal(attempt.independent, false);
  const mastery = getUnifiedMastery(learning, recommendationId, 'writing');
  assert.equal(mastery.independentSuccesses, 0);
  assert.deepEqual(mastery.pendingErrors, [factError]);
});
