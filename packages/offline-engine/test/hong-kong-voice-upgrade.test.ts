import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  chapterCatalogSchema,
  findVoiceAsset,
  parseChapterPack,
  parseVoicePackManifest,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
} from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelListeningItem,
  travelStepVocabulary,
  type CourseData,
  type FormalListeningPlayback,
  type ListeningItem,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';

const chapter = 'new-york';
const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, packs), 'utf8');

function installedRelease(version: number) {
  const { chapters } = chapterCatalogSchema.parse(JSON.parse(read(`catalog-v${version}.json`)));
  const entry = chapters[chapter];
  assert.ok(entry.voicePack);
  return {
    core: parseChapterPack(read(`${entry.revision}/${chapter}.json`), chapter),
    manifest: parseVoicePackManifest(read(voiceManifestPath(entry.voicePack)), entry.voicePack),
  };
}

async function checkVoiceUpgrade(catalog: number, previousVoice: number, currentVoice: number) {
  const previous = installedRelease(catalog);
  const current = installedRelease(catalog + 1);
  let installed = previous;
  const recording = ({ phrase, context }: Omit<ListeningItem, 'attemptScope'>) => {
    const match = findVoiceAsset(installed.manifest, chapter, {
      phrase,
      context,
      characterId: 'new-york.mei',
      assessment: true,
    });
    assert.ok(match && match.asset.context === context);
    assert.ok(
      verifyVoiceAsset(readFileSync(new URL(voiceAssetPath(match.asset), packs)), match.asset),
    );
    return {
      assetId: match.assetId,
      digest: match.asset.sha256,
      revision: installed.manifest.revision,
    };
  };
  const bundle = JSON.parse(
    readFileSync(
      new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
      'utf8',
    ),
  );
  const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
  let serialized: string | undefined;
  let sequence = 0;
  const completed = new Map<string, { item: ListeningItem; playback: FormalListeningPlayback }>();
  const open = () =>
    new OfflineEngine({
      getContent: () => content,
      getChapterCards: async (id) => (id === chapter ? installed.core : null),
      resolveListeningRecording: async (item) => recording(item),
      verifyListeningPlayback: async (item, playback) => {
        const receipt = completed.get(playback.runId);
        return (
          !!receipt &&
          receipt.item.attemptScope === item.attemptScope &&
          Object.entries(receipt.playback).every(
            ([key, value]) => playback[key as keyof FormalListeningPlayback] === value,
          )
        );
      },
      randomId: () => `hong-kong-voice-upgrade-${++sequence}`,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          serialized = value;
        },
      },
    });
  let engine = open();
  const study = (op?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=new-york&source=study', op);
  const evidence = () => (JSON.parse(serialized!) as OfflineState).unifiedLearning.evidence;
  const mission = (previous.core.story!.chapter.missions as unknown as TravelMission[]).find(
    ({ id }) => id === 'hong-kong-compare',
  );
  assert.ok(mission);
  const activityId = 'hong-kong-compare-listen';
  const exercise = mission.steps.find((step) => step.id === activityId);
  assert.ok(exercise?.type === 'exercise' && exercise.audio && exercise.exercise.correctOptionId);
  let opened = await study({ action: 'start', missionId: mission.id });
  for (const step of mission.steps) {
    assert.equal(opened.active?.stepId, step.id);
    if (step.id === activityId) break;
    const token = opened.active!.token;
    if (step.type === 'teach') {
      for (const [position] of travelStepVocabulary(mission, step).entries()) {
        await study({ action: 'word', token, position: position + 1 });
      }
    }
    if (step.type === 'exercise') {
      const answer = { text: step.exercise.acceptedAnswers[0] };
      assert.equal(
        (await study({ action: 'answer', token, answer })).active?.result?.outcome,
        'target',
      );
    }
    opened = await study({ action: 'advance', token });
  }
  assert.equal(opened.active?.prerequisiteInstruction, undefined);
  const originalToken = opened.active!.token;
  const answer = { optionId: exercise.exercise.correctOptionId };
  const item = travelListeningItem(chapter, activityId, exercise.audio);
  const finish = (attemptScope: string, rate: FormalListeningPlayback['rate']) => {
    const playback = {
      ...recording(item),
      chapterId: chapter,
      activityId,
      phrase: item.phrase,
      rate,
      mode: rate === 1 ? 'independent' : 'supported',
      runId: `hong-kong-voice-${++sequence}`,
    } satisfies FormalListeningPlayback;
    completed.set(playback.runId, { item: { ...item, attemptScope }, playback });
    return playback;
  };
  await study({ action: 'draft', token: originalToken, answer });
  await study({ action: 'listenWithHelp', token: originalToken });
  const oldProof = finish(originalToken, 0.75);
  assert.equal(oldProof.revision, previousVoice);
  assert.deepEqual(
    (await study({ action: 'listened', token: originalToken, playback: oldProof })).active
      ?.listening,
    oldProof,
  );
  const lateCallback = finish(originalToken, 0.75);
  const beforeUpgrade = evidence();

  installed = current;
  engine = open();
  const restored = (await study()).active;
  assert.equal(restored?.stepId, activityId);
  assert.equal(restored?.token, originalToken);
  const token = originalToken;
  assert.deepEqual(restored?.answer, answer);
  assert.equal(restored?.guidedListening, true);
  assert.equal(restored?.listening, undefined);
  assert.equal(restored?.audioPlayed, undefined);
  assert.equal(
    (await study({ action: 'listened', token, playback: lateCallback })).active?.listening,
    undefined,
  );
  assert.equal((await study({ action: 'answer', token, answer })).active?.result, undefined);
  assert.deepEqual(evidence(), beforeUpgrade);

  const replay = finish(token, 1);
  assert.equal(replay.revision, currentVoice);
  assert.equal(replay.assetId, oldProof.assetId);
  assert.equal(replay.digest, oldProof.digest);
  await study({ action: 'listened', token, playback: replay });
  assert.equal(
    (await study({ action: 'answer', token, answer })).active?.result?.outcome,
    'target',
  );
  const credit = evidence().find(({ id }) => id === token);
  assert.equal(credit?.assistedListening, true);
  assert.equal(credit?.independent, false);
  assert.deepEqual(credit?.listening, replay);
  const after = evidence();
  await study({ action: 'answer', token, answer });
  assert.deepEqual(evidence(), after);
}

for (const [catalog, previousVoice, currentVoice] of [
  [23, 4, 5],
  [24, 5, 6],
  [25, 6, 7],
] as const) {
  test(`a Hong Kong listening draft survives catalog ${catalog} to ${catalog + 1} while old playback expires`, () =>
    checkVoiceUpgrade(catalog, previousVoice, currentVoice));
}

test('Hong Kong voice 7 extends compatibility without changing any voice 6 media or aliases', () => {
  const old = installedRelease(25).manifest;
  const current = installedRelease(26).manifest;
  assert.deepEqual(current, {
    ...old,
    revision: 7,
    compatibleChapters: { [chapter]: [19, 20, 21, 22, 23] },
  });
});
