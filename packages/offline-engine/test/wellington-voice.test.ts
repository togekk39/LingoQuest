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
import { travelListeningItem, type TravelStep } from '../src';

const chapter = 'new-zealand';
const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, packs), 'utf8');

function release(version: number) {
  const catalog = chapterCatalogSchema.parse(JSON.parse(read(`catalog-v${version}.json`)));
  const entry = catalog.chapters[chapter];
  assert.ok(entry.voicePack);
  return {
    entry,
    manifest: parseVoicePackManifest(read(voiceManifestPath(entry.voicePack)), entry.voicePack),
  };
}

test('Wellington review audio matches the name spoken in each synthesis recording', () => {
  const previous = release(52);
  const { entry, manifest } = release(53);
  assert.equal(entry.sha256, previous.entry.sha256);
  assert.equal(manifest.revision, 4);
  assert.deepEqual(
    manifest.chunks?.slice(0, previous.manifest.chunks!.length),
    previous.manifest.chunks,
  );
  const core = parseChapterPack(read(`${entry.revision}/${chapter}.json`), chapter);
  const practice = core.story!.practice as TravelStep[];
  for (const stage of ['guided', 'confirm', 'later']) {
    const id = 'wellington-synthesis-' + stage;
    const step = practice.find((item) => item.id === id);
    assert.ok(step?.type === 'exercise' && step.audio, id);
    // Use the introduction in the script as the independent source of the speaker's name.
    // Toma el nombre del hablante directamente de la presentación en el guion.
    const speaker = /^This is (Sam|Luz)\./.exec(step.audio)?.[1].toLowerCase();
    assert.ok(speaker, id);
    const { phrase, context } = travelListeningItem(chapter, id, step.audio);
    const request = { phrase, context, assessment: true };
    const prior = findVoiceAsset(previous.manifest, chapter, request);
    const current = findVoiceAsset(manifest, chapter, request);
    assert.equal(prior?.asset.characterId, 'narrator', id);
    assert.ok(current, id);
    assert.equal(current.asset.characterId, speaker, id);
    assert.equal(current.asset.profileId, speaker + '.us.v1', id);
    assert.notEqual(current.asset.sha256, prior?.asset.sha256, id);
    const bytes = readFileSync(new URL(voiceAssetPath(current.asset), packs));
    assert.ok(verifyVoiceAsset(bytes, current.asset), id);
  }
});
