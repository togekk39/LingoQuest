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
  const { revision, voicePack } = catalog(version).kenya;
  assert.ok(voicePack);
  return {
    pack: parseChapterPack(read(revision + '/kenya.json'), 'kenya'),
    manifest: parseVoicePackManifest(read(voiceManifestPath(voicePack)), voicePack),
  };
}

test('Nairobi keeps the original card, its recordings and the other destinations', () => {
  const { kenya: old, ...prior } = catalog(53);
  const { kenya: current, ...next } = catalog(54);
  assert.deepEqual(next, prior);
  const before = release(53);
  const after = release(54);
  assert.equal(after.pack.referenceRevision, old.revision);
  assert.equal(current.revision, 7);
  assert.equal(after.manifest.revision, 3);
  // Core 6 revised the Spanish copy. Pin both releases and compare the original English conversation.
  // El núcleo 6 revisó la redacción en español. Fija ambas versiones y compara el diálogo original en inglés.
  assert.equal(
    sha256Hex(read('1/kenya.json')),
    '02eab024485e809cec5dd2293cdafc8c01f8b0563ba739749a8f77be0e0a0743',
  );
  assert.equal(
    sha256Hex(read('6/kenya.json')),
    '81bfe5f511b25a47ccbdddd54db984b1e777611a4fcb15aebb108ac09e3ea65f',
  );
  const original = parseChapterPack(read('1/kenya.json'), 'kenya').lesson;
  const conversation = (lesson: typeof original) =>
    lesson.dialogue.map(({ speaker, en }) => ({ speaker, en }));
  assert.deepEqual(conversation(after.pack.lesson), conversation(original));
  assert.deepEqual(after.pack.lesson, before.pack.lesson);
  assert.deepEqual(
    after.manifest.chunks?.slice(0, before.manifest.chunks!.length),
    before.manifest.chunks,
  );
  for (const [id, asset] of Object.entries(before.manifest.assets))
    assert.deepEqual(after.manifest.assets[id], asset, id);
  for (const [key, id] of Object.entries(before.manifest.aliases.kenya))
    assert.equal(after.manifest.aliases.kenya[key], id);
});

test('Nairobi resolves both handovers, replies and all listening tasks from installed chunks', () => {
  const { pack, manifest } = release(54);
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
    const result = findVoiceAsset(manifest, 'kenya', request);
    assert.ok(result, request.phrase);
    assert.ok(installed.has(result.asset.sha256));
    return result.asset;
  };
  const steps = [
    ...pack.story!.chapter.missions.flatMap((m) => m.steps),
    ...pack.story!.practice,
  ] as TravelStep[];
  const listening = steps.filter((s) => s.type === 'exercise' && s.audio);
  assert.equal(listening.length, 19);
  for (const step of steps) {
    if (step.type === 'speak' && step.acceptedPhrases) {
      assert.equal(step.acceptedPhrases.length, 2);
      for (const [i, phrase] of step.acceptedPhrases.entries()) {
        assert.equal(phrase.includes('Sam'), i === 1);
        lookup({ phrase, characterId: 'narrator', purpose: 'pronunciation' });
      }
    }
    if (step.type !== 'exercise') continue;
    if (step.audio) {
      const { phrase, context } = travelListeningItem('kenya', step.id, step.audio);
      const audio = lookup({ phrase, context, assessment: true });
      assert.equal(audio.context, context);
      const original = pack.lesson.dialogue.find((line) => line.en === phrase);
      if (original) {
        const characterId = getVoiceCharacterId('kenya', original.speaker);
        assert.equal(audio.characterId, characterId);
        assert.equal(
          audio.sha256,
          lookup({ phrase, characterId, purpose: 'lesson-dialogue' }).sha256,
        );
      }
    }
    for (const { speaker, line } of step.storyReplies ??
      (step.storyReply ? [step.storyReply] : [])) {
      const characterId = getVoiceCharacterId('kenya', speaker);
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
            ['nairobi-confirm', 'nairobi-handover', 'nairobi-agreement-journal-free'].includes(
              step.id,
            )
              ? 2
              : 1,
          );
    for (const value of models)
      for (const phrase of value.split('\n\n'))
        lookup({ phrase, characterId: 'narrator', purpose: 'grammar-example' });
  }
});
