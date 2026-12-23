import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  sha256Hex,
  chapterCatalogSchema,
  findVoiceAsset,
  parseChapterPack,
  parseVoicePackManifest,
  voiceChunkPath,
  voiceManifestPath,
  voicePackFiles,
  verifyVoiceAsset,
} from '@lingoquest/course-pack';
import { getVoiceCharacterId } from '../../../content/voice/registry';
import { travelListeningItem, type TravelStep } from '../src';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const catalog = (v: number) =>
  chapterCatalogSchema.parse(JSON.parse(read('catalog-v' + v + '.json'))).chapters;
function release(version: number) {
  const { revision, voicePack } = catalog(version)['south-africa'];
  assert.ok(voicePack);
  return {
    pack: parseChapterPack(read(revision + '/south-africa.json'), 'south-africa'),
    manifest: parseVoicePackManifest(read(voiceManifestPath(voicePack)), voicePack),
  };
}

test('Cape Town keeps the original card, its recordings and the other destinations', () => {
  const { 'south-africa': old, ...prior } = catalog(54);
  const { 'south-africa': current, ...next } = catalog(56);
  assert.deepEqual(next, prior);
  const before = release(54);
  const initial = release(55);
  const after = release(56);
  assert.equal(after.pack.referenceRevision, old.revision);
  assert.equal(initial.pack.revision, 8);
  assert.equal(initial.manifest.revision, 3);
  assert.equal(current.revision, 9);
  assert.equal(after.manifest.revision, 4);
  assert.deepEqual(after.manifest.assets, initial.manifest.assets);
  assert.deepEqual(after.manifest.aliases, initial.manifest.aliases);
  assert.deepEqual(after.manifest.chunks, initial.manifest.chunks);
  assert.deepEqual(after.pack.story!.chapter.missions, initial.pack.story!.chapter.missions);
  assert.deepEqual(after.pack.story!.practice, initial.pack.story!.practice);
  assert.deepEqual(after.pack.story!.audit, initial.pack.story!.audit);
  assert.equal(
    sha256Hex(read('1/south-africa.json')),
    'eecf659e78d4eb4e8410271547b81257559ac4625e0c86101036901268462a57',
  );
  assert.equal(
    sha256Hex(read('7/south-africa.json')),
    'f3c067e1a016506abfda057875fb9332b38d9f4a50a4b22d6d482ce8d68c122c',
  );
  const story = after.pack.story!;
  assert.equal(story.chapter.missions.length, 6);
  const beforeLog = story.chapter.missions.slice(0, 5);
  assert.doesNotMatch(JSON.stringify(beforeLog), /3:38|three thirty[- ]eight/i);
  const dialogue = beforeLog[0].steps.flatMap((s) =>
    s.type === 'exercise' && s.audio ? [s.audio] : [],
  );
  assert.deepEqual(
    dialogue,
    before.pack.lesson.dialogue.map((s) => s.en),
  );
  assert.equal(
    new Set(before.pack.lesson.dialogue.map((s) => getVoiceCharacterId('south-africa', s.speaker)))
      .size,
    2,
  );
  assert.deepEqual(after.pack.lesson, before.pack.lesson);
  assert.deepEqual(
    after.manifest.chunks?.slice(0, before.manifest.chunks!.length),
    before.manifest.chunks,
  );
  for (const [id, asset] of Object.entries(before.manifest.assets))
    assert.deepEqual(after.manifest.assets[id], asset, id);
  for (const [key, id] of Object.entries(before.manifest.aliases['south-africa']))
    assert.equal(after.manifest.aliases['south-africa'][key], id);
});

test('Cape Town resolves both publication plans, replies and all listening tasks from installed chunks', () => {
  const { pack, manifest } = release(56);
  const files = voicePackFiles(manifest);
  const installed = new Set<string>();
  for (const chunk of manifest.chunks!) {
    const bytes = readFileSync(new URL(voiceChunkPath(chunk), root));
    let offset = 0;
    for (const digest of chunk.assets) {
      const asset = files.get(digest)!;
      assert.ok(verifyVoiceAsset(bytes.subarray(offset, offset + asset.sizeBytes), asset), digest);
      installed.add(digest);
      offset += asset.sizeBytes;
    }
    assert.equal(offset, bytes.length);
  }
  assert.deepEqual(installed, new Set(files.keys()));
  const lookup = (request: Parameters<typeof findVoiceAsset>[2]) => {
    const result = findVoiceAsset(manifest, 'south-africa', request);
    assert.ok(result, request.phrase);
    assert.ok(installed.has(result.asset.sha256));
    return result.asset;
  };
  const steps = [
    ...pack.story!.chapter.missions.flatMap((m) => m.steps),
    ...pack.story!.practice,
  ] as TravelStep[];
  const listening = steps.filter((s) => s.type === 'exercise' && s.audio);
  assert.equal(listening.length, 20);
  for (const step of steps) {
    if (step.type === 'speak' && step.acceptedPhrases) {
      assert.equal(step.acceptedPhrases.length, 2);
      for (const [i, phrase] of step.acceptedPhrases.entries()) {
        assert.match(
          phrase,
          step.id === 'cape-edition-speak'
            ? i
              ? /^First report/
              : /^Update/
            : i
              ? /travelers need news/
              : /readers might worry/,
        );
        lookup({ phrase, characterId: 'narrator', purpose: 'pronunciation' });
      }
    }
    if (step.type !== 'exercise') continue;
    if (step.audio) {
      const { phrase, context } = travelListeningItem('south-africa', step.id, step.audio);
      const audio = lookup({ phrase, context, assessment: true });
      assert.equal(audio.context, context);
      const original = pack.lesson.dialogue.find((line) => line.en === phrase);
      if (original) {
        const characterId = getVoiceCharacterId('south-africa', original.speaker);
        assert.equal(audio.characterId, characterId);
        assert.equal(
          audio.sha256,
          lookup({ phrase, characterId, purpose: 'lesson-dialogue' }).sha256,
        );
      }
    }
    for (const { speaker, line } of step.storyReplies ??
      (step.storyReply ? [step.storyReply] : [])) {
      const characterId = getVoiceCharacterId('south-africa', speaker);
      assert.equal(
        lookup({ phrase: line.en, characterId, purpose: 'npc-reply', context: step.id }).context,
        step.id,
      );
    }
    const exercise = step.exercise;
    const models = exercise.passage
      ? [exercise.passage]
      : exercise.options
        ? []
        : exercise.acceptedAnswers.slice(
            0,
            [
              'cape-ask',
              'cape-again',
              'cape-decide',
              'cape-rebut',
              'cape-release',
              'cape-edition-journal-free',
            ].includes(step.id)
              ? 2
              : 1,
          );
    for (const value of models)
      for (const phrase of value.split('\n\n'))
        lookup({ phrase, characterId: 'narrator', purpose: 'grammar-example' });
  }
});
