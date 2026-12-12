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
  type CourseData,
  type OfflineState,
} from '../src';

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
