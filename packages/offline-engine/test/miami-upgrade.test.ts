import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  assessmentRecordingKey,
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  chapterReferenceRevision,
  parseChapterPack,
  parseVoicePackManifest,
  voiceManifestPath,
} from '@lingoquest/course-pack';
import {
  type CourseData,
  type FormalListeningPlayback,
  OFFLINE_STATE_KEY,
  OfflineEngine,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
  travelListeningItem,
  travelStepVocabulary,
} from '../src';

const publicPacks = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const readPack = (revision: number) =>
  parseChapterPack(readFileSync(new URL(`${revision}/miami.json`, publicPacks), 'utf8'), 'miami');
const readEntry = (catalog: string) =>
  chapterCatalogSchema.parse(JSON.parse(readFileSync(new URL(catalog, publicPacks), 'utf8')))
    .chapters.miami;
const bundle = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);

test('Miami upgrades the adventure while preserving reference-card and U07 evidence', async () => {
  const original = readPack(7);
  const current = readPack(readEntry(CHAPTER_CATALOG_FILE).revision);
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

test('Miami voice migration preserves a Study draft and support while requiring fresh playback', async () => {
  const baseline = readEntry('catalog-v21.json');
  const latest = readEntry(CHAPTER_CATALOG_FILE);
  const original = readPack(baseline.revision);
  const current = readPack(latest.revision);
  const mission = (original.story!.chapter.missions as unknown as TravelMission[]).find(
    ({ id }) => id === 'miami-experiences',
  )!;
  const listening = mission.steps.find(({ id }) => id === 'miami-ever-listen');
  assert.ok(listening?.type === 'exercise' && listening.audio);
  const item = travelListeningItem('miami', listening.id, listening.audio);
  const readRecording = ({ voicePack }: typeof baseline) => {
    assert.ok(voicePack);
    const manifest = parseVoicePackManifest(
      readFileSync(new URL(voiceManifestPath(voicePack), publicPacks), 'utf8'),
      voicePack,
    );
    const assetId = manifest.aliases.miami[assessmentRecordingKey(item.phrase, item.context)];
    assert.ok(assetId);
    return { assetId, revision: voicePack.revision, digest: manifest.assets[assetId].sha256 };
  };
  const originalRecording = readRecording(baseline);
  const currentRecording = readRecording(latest);
  assert.equal(originalRecording.assetId, currentRecording.assetId);
  assert.equal(originalRecording.digest, currentRecording.digest);
  assert.ok(originalRecording.revision < currentRecording.revision);

  let installed = original;
  let recording = originalRecording;
  let sequence = 0;
  let serialized: string | undefined;
  let completion: { token: string; playback: FormalListeningPlayback } | undefined;
  const engine = new OfflineEngine({
    getContent: () => bundle.payload as CourseData,
    getChapterCards: async (id) => (id === 'miami' ? installed : null),
    resolveListeningRecording: async ({ activityId }) =>
      activityId === item.activityId ? recording : undefined,
    verifyListeningPlayback: async ({ attemptScope }, { runId }) =>
      completion?.token === attemptScope && completion?.playback.runId === runId,
    randomId: () => `miami-upgrade-${++sequence}`,
    store: {
      getItem: async () => serialized ?? null,
      setItem: async (_, value) => {
        serialized = value;
      },
    },
  });
  const study = (operation?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=miami&source=study', operation);
  const saved = (): OfflineState => JSON.parse(serialized!);
  let state = await study({ action: 'start', missionId: mission.id });
  for (const step of mission.steps) {
    assert.equal(state.active?.stepId, step.id);
    if (step === listening) break;
    const token = state.active!.token;
    assert.notEqual(step.type, 'exercise');
    if (step.type === 'teach') {
      for (const [index] of travelStepVocabulary(mission, step).entries())
        await study({ action: 'word', token, position: index + 1 });
    }
    state = await study({ action: 'advance', token });
  }

  const token = state.active!.token;
  const answer = { optionId: listening.exercise.correctOptionId! };
  const playback: FormalListeningPlayback = {
    ...originalRecording,
    chapterId: item.chapterId,
    activityId: item.activityId,
    phrase: item.phrase,
    mode: 'supported',
    rate: 0.75,
    runId: 'miami-old-voice-playback',
  };
  completion = { token, playback };
  await study({ action: 'listenWithHelp', token });
  assert.equal((await study({ action: 'listened', token, playback })).active?.audioPlayed, true);
  await study({ action: 'draft', token, answer });
  const evidenceBefore = saved().unifiedLearning.evidence;

  installed = current;
  recording = currentRecording;
  const resumed = (await study()).active;
  assert.equal(resumed?.token, token);
  assert.deepEqual(resumed?.answer, answer);
  assert.equal(resumed?.guidedListening, true);
  assert.equal(resumed?.audioPlayed, undefined);
  assert.equal(resumed?.listening, undefined);
  assert.deepEqual(saved().unifiedLearning.evidence, evidenceBefore);
  assert.equal(
    (await study({ action: 'listened', token, playback })).active?.audioPlayed,
    undefined,
  );
  assert.equal((await study({ action: 'answer', token, answer })).active?.result, undefined);

  const replay = {
    ...playback,
    ...currentRecording,
    mode: 'independent',
    rate: 1,
    runId: 'miami-current-voice-playback',
  } as const;
  completion = { token, playback: replay };
  await study({ action: 'listened', token, playback: replay });
  const result = await study({ action: 'answer', token, answer });
  assert.equal(result.active?.result?.outcome, 'target');
  const event = saved().unifiedLearning.evidence.find(({ id }) => id === token);
  assert.equal(event?.independent, false);
  assert.ok(event.aids.includes('guided'));
});
