import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chapterReferenceRevision, parseChapterPack } from '@lingoquest/course-pack';
import { type CourseData, OFFLINE_STATE_KEY, OfflineEngine, type OfflineState } from '../src';

const publicPacks = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const readPack = (revision: number) =>
  parseChapterPack(readFileSync(new URL(`${revision}/miami.json`, publicPacks), 'utf8'), 'miami');
const bundle = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);

test('Miami upgrades the adventure while preserving reference-card and U07 evidence', async () => {
  const original = readPack(7);
  const current = readPack(23);
  let installed = original;
  let serialized: string | undefined;
  const player = new OfflineEngine({
    getContent: () => bundle.payload as CourseData,
    getChapterCards: async (id) => (id === 'miami' ? installed : null),
    store: {
      getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
      setItem: async (key, value) => {
        if (key === OFFLINE_STATE_KEY) serialized = value;
      },
    },
  });
  const card = (id: string) =>
    player.request<{ recorded: boolean }>('/v1/learning/chapter-card', {
      id,
      chapterId: 'miami',
      revision: installed.revision,
      cardNumber: 1,
      stage: 'question',
      selected: installed.lesson.question.answerIndex,
    });
  const saved = (): OfflineState => JSON.parse(serialized!);

  assert.equal(await card('miami-card-legacy').then((result) => result.recorded), true);
  const before = saved();
  before.completedLessons.push('u07_l01', 'u07_l03');
  serialized = JSON.stringify(before);
  installed = current;
  await player.request('/v1/travel?chapter=miami&source=study');
  await player.request('/v1/story?chapter=miami');
  assert.equal(await card('miami-card-upgrade').then((result) => result.recorded), true);

  const next = saved();
  assert.deepEqual(next.completedLessons, before.completedLessons);
  assert.deepEqual(next.chapterProgress?.miami.travel.completed, {});
  assert.equal(next.chapterProgress?.miami.travel.stamps.miami, undefined);
  assert.equal(chapterReferenceRevision(current), 7);
  assert.deepEqual(current.unit, original.unit);
  assert.deepEqual(current.lesson, original.lesson);
  const evidence = next.unifiedLearning.evidence.filter(({ id }) =>
    id.startsWith('chapter-card:miami-card-'),
  );
  assert.equal(evidence.length, 2);
  assert.deepEqual(evidence[0], before.unifiedLearning.evidence[0]);
  for (const event of evidence) {
    assert.equal(event.materialVersion, 'miami:7');
    assert.equal(event.independent, false);
    assert.ok(event.targets.every(({ targetId }) => targetId.startsWith('published.miami.')));
  }
});
