import { format } from 'prettier';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CHAPTER_CATALOG_FILE,
  PRODUCTION_VOICE_PROFILE_VERSION,
  chapterCatalogSchema,
  parseChapterPack,
  parseVoicePackManifest,
  voiceManifestPath,
  type VoicePackReference,
} from '@lingoquest/course-pack';
import { matchProductionVoice, voiceRequirements } from './audit-voice-requirements';
import { checkSplitVoicePack, digest, writeImmutable } from './chapter-voice-packs';

const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const file = (path: string) => new URL(path, root);
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

async function publish(chapterId: string, coreRevision: number, voiceRevision: number) {
  const catalogVersion = Number(/^catalog-v(\d+)\.json$/.exec(CHAPTER_CATALOG_FILE)?.[1]);
  assert.ok(Number.isSafeInteger(catalogVersion) && catalogVersion > 2, CHAPTER_CATALOG_FILE);
  const catalog = chapterCatalogSchema.parse(
    JSON.parse(await readFile(file(`catalog-v${catalogVersion - 1}.json`), 'utf8')),
  );
  assert.ok(Object.hasOwn(catalog.chapters, chapterId), `Unknown chapter: ${chapterId}`);
  const previous = catalog.chapters[chapterId];
  const previousVoice = previous.voicePack;
  assert.ok(previousVoice, `${chapterId}: previous voice pack unavailable`);
  assert.ok(coreRevision > previous.revision, `${chapterId}: choose a new core revision`);
  assert.ok(voiceRevision > previousVoice.revision, `${chapterId}: choose a new voice revision`);

  const historicalCore = await readFile(file(`${previous.revision}/${chapterId}.json`));
  assert.equal(historicalCore.length, previous.sizeBytes);
  assert.equal(digest(historicalCore), previous.sha256);
  const oldCore = parseChapterPack(historicalCore.toString('utf8'), chapterId);
  assert.equal(oldCore.revision, previous.revision);
  await checkSplitVoicePack(root, oldCore, previousVoice);

  const manifest = parseVoicePackManifest(
    await readFile(file(voiceManifestPath(previousVoice)), 'utf8'),
    previousVoice,
  );
  assert.equal(manifest.profileVersion, PRODUCTION_VOICE_PROFILE_VERSION);
  assert.ok(manifest.chunks?.length, `${chapterId}: previous voice chunks unavailable`);

  const coreBody = await readFile(file(`${coreRevision}/${chapterId}.json`));
  const core = parseChapterPack(coreBody.toString('utf8'), chapterId);
  assert.equal(core.revision, coreRevision);
  assert.equal(core.voicePack?.id, previousVoice.id);
  assert.deepEqual(core.audio, {});
  for (const key of core.voicePack?.audioKeys ?? [])
    assert.ok(Object.hasOwn(manifest.aliases[chapterId], key), `Missing voice alias: ${key}`);
  const requirements = voiceRequirements({ [chapterId]: core }).filter(
    (requirement) => requirement.chapterId === chapterId,
  );
  assert.ok(requirements.length, `${chapterId}: no voice requirements`);
  for (const requirement of requirements)
    assert.ok(
      matchProductionVoice(manifest, requirement),
      `Missing compatible recording: ${chapterId}/${requirement.activityId}: ${requirement.text}`,
    );

  const body = await format(
    json({
      ...manifest,
      revision: voiceRevision,
      compatibleChapters: {
        ...manifest.compatibleChapters,
        [chapterId]: [...new Set([...manifest.compatibleChapters[chapterId], coreRevision])],
      },
    }),
    { filepath: 'manifest.json', printWidth: 100 },
  );
  const reference: VoicePackReference = {
    id: previousVoice.id,
    revision: voiceRevision,
    sha256: digest(body),
    sizeBytes: Buffer.byteLength(body),
    totalAssetBytes: previousVoice.totalAssetBytes,
  };
  parseVoicePackManifest(body, reference);
  await writeImmutable(file(voiceManifestPath(reference)), body);
  catalog.chapters[chapterId] = {
    revision: coreRevision,
    sha256: digest(coreBody),
    sizeBytes: coreBody.length,
    voicePack: reference,
  };
  await writeImmutable(file(CHAPTER_CATALOG_FILE), json(catalog));
  console.log(
    `${chapterId}: voice revision ${voiceRevision} covers ${requirements.length} playback requirements using ${manifest.chunks.length} existing chunks.`,
  );
}

const [, , chapterId, core, voice] = process.argv;
assert.ok(chapterId && /^[a-z][a-z-]{0,39}$/.test(chapterId));
assert.ok([core, voice].every((revision) => /^[1-9]\d{0,5}$/.test(revision)));
void publish(chapterId, Number(core), Number(voice)).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
