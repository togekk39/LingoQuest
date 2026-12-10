import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  assessmentRecordingKey,
  assessmentVoiceKey,
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  findVoiceAsset,
  npcVoiceKey,
  parseChapterPack,
  parseVoicePackManifest,
  PRODUCTION_VOICE_PROFILE_VERSION,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
  voicePackFiles,
  voicePackManifestSchema,
  type VoicePackReference,
} from '@lingoquest/course-pack';
import registry from '../content/voice/profiles.v1.json';
import { getVoiceProfile } from '../content/voice/registry';
import { buildVoiceChunks, digest, isProductionMp3, writeImmutable } from './chapter-voice-packs';
import {
  loadVoiceCandidates,
  readJson,
  requestKey,
  type VerifiedVoiceQuality,
  type VoiceRequest,
} from './neural-voice-candidates';

const chapterId = 'miami';
const coreRevision = 23;
const voiceRevision = 4;
const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const qualityFile = new URL('../docs/PHASE_5D_MIAMI_VOICE_QUALITY.json', import.meta.url);
const priorQualityFile = new URL('../docs/PHASE_5D_VOICE_QUALITY.json', import.meta.url);
const file = (path: string) => new URL(path, root);
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

async function publish(inventoryFile: string, candidateDirs: string[]) {
  assert.equal(CHAPTER_CATALOG_FILE, 'catalog-v21.json');
  const catalog = chapterCatalogSchema.parse(await readJson(file('catalog-v20.json')));
  const previousEntry = catalog.chapters[chapterId];
  const previousReference = previousEntry.voicePack;
  assert.ok(previousReference);
  const previous = parseVoicePackManifest(
    await readFile(file(voiceManifestPath(previousReference)), 'utf8'),
    previousReference,
  );
  assert.equal(previous.profileVersion, PRODUCTION_VOICE_PROFILE_VERSION);
  const coreBody = await readFile(file(`${coreRevision}/${chapterId}.json`));
  const core = parseChapterPack(coreBody.toString('utf8'), chapterId);
  assert.equal(core.revision, coreRevision);
  assert.equal(core.voicePack?.materialRevision, coreRevision);
  assert.deepEqual(core.audio, {});
  assert.ok(core.story);
  const assets = { ...previous.assets };
  const aliases = { ...previous.aliases[chapterId] };
  const quality: Record<string, VerifiedVoiceQuality> = {};
  const { quality: priorQuality } = (await readJson(priorQualityFile)) as {
    quality: Record<string, VerifiedVoiceQuality>;
  };
  const optionalAliases = new Map<string, Set<string>>();
  const inventory = (await readJson(inventoryFile)) as VoiceRequest[];
  assert.ok(inventory.length && inventory.every((request) => request.chapterId === chapterId));
  const { rendered } = await loadVoiceCandidates(candidateDirs);

  for (const request of inventory) {
    const { activityId, characterId, purpose, text, recordingContext, pronunciationContext } =
      request;
    const key = requestKey(request);
    const assessment = purpose === 'assessment';
    const profile = getVoiceProfile(characterId);
    assert.ok(profile && 'approval' in profile && profile.licenseReview === 'upstream-apache-2.0');
    if (assessment && !recordingContext) {
      const historical = assets[aliases[assessmentVoiceKey(text)]];
      assert.ok(historical && historical.sha256 === request.historicalSha256, key);
      continue;
    }
    const context = assessment ? recordingContext : request.context;
    const lookup = {
      phrase: text,
      characterId,
      profileId: profile.voiceProfileId,
      locale: profile.locale,
      accent: profile.accent,
      purpose,
      context,
      assessment,
    };
    const reusable =
      !assessment && !pronunciationContext && findVoiceAsset(previous, chapterId, lookup);
    if (reusable) continue;

    const render = rendered.get(key);
    assert.ok(render, `Missing verified render: ${key}`);
    const { id, clip, dir } = render;
    const { normalizedText, phonemes, audio } = clip;
    let asset = clip.asset;
    assert.equal(asset.profileId, lookup.profileId, key);
    assert.equal(asset.characterId, characterId, key);
    assert.equal(asset.locale, lookup.locale, key);
    assert.equal(asset.accent, lookup.accent, key);
    assert.equal(asset.engine, profile.engine, key);
    assert.equal(asset.modelVersion, profile.modelVersion, key);
    assert.equal(asset.lexiconVersion, profile.pronunciationLexiconVersion, key);
    assert.equal(asset.purpose, purpose, key);
    assert.equal(asset.context, context, key);
    assert.equal(asset.text, text, key);
    const priorRecording = priorQuality[id];
    if (priorRecording) {
      assert.equal(priorRecording.normalizedText, normalizedText, key);
      assert.equal(priorRecording.phonemes, phonemes, key);
      assert.equal(priorRecording.voiceProfileId, asset.profileId, key);
      assert.equal(priorRecording.voiceId, profile.voiceId, key);
      const sha256 = priorRecording.sha256;
      const bytes = await readFile(file(voiceAssetPath({ sha256 })));
      asset = { ...asset, sha256, sizeBytes: bytes.length };
      assert.ok(verifyVoiceAsset(bytes, asset) && isProductionMp3(bytes), key);
    }
    if (assets[id]) assert.deepEqual(assets[id], asset, key);
    else if (!priorRecording) {
      const bytes = await readFile(join(dir, 'assets', `${asset.sha256}.mp3`));
      assert.ok(verifyVoiceAsset(bytes, asset) && isProductionMp3(bytes), key);
      await writeImmutable(file(voiceAssetPath(asset)), bytes);
      quality[id] = {
        normalizedText,
        phonemes,
        audio,
        sha256: asset.sha256,
        voiceProfileId: asset.profileId,
        voiceId: profile.voiceId,
        status: 'automated-verified',
        listeningReview: 'pending',
      };
    }
    assets[id] = asset;
    if (assessment) {
      assert.ok(recordingContext, activityId);
      const alias = assessmentRecordingKey(text, recordingContext);
      if (aliases[alias]) assert.equal(aliases[alias], id, key);
      aliases[alias] = id;
    } else {
      const alias = purpose === 'npc-reply' ? npcVoiceKey(text) : text;
      const candidates = optionalAliases.get(alias) ?? new Set<string>();
      candidates.add(id);
      optionalAliases.set(alias, candidates);
    }
  }

  for (const [alias, ids] of optionalAliases) {
    if (Object.hasOwn(aliases, alias)) continue;
    const [id] = ids;
    const first = assets[id];
    if (
      [...ids].every(
        (candidate) =>
          assets[candidate].sha256 === first.sha256 &&
          assets[candidate].characterId === first.characterId,
      )
    )
      aliases[alias] = id;
  }

  const previousCoreBody = await readFile(file(`${previousEntry.revision}/${chapterId}.json`));
  assert.equal(digest(previousCoreBody), previousEntry.sha256);
  const previousCore = parseChapterPack(previousCoreBody.toString('utf8'), chapterId);
  for (const text of core.voicePack?.audioKeys ?? []) {
    if (Object.hasOwn(aliases, text)) continue;
    const media = previousCore.audio[text];
    assert.ok(media?.mimeType === 'audio/mpeg', `Missing compatibility audio: ${text}`);
    const bytes = Buffer.from(media.dataBase64, 'base64');
    const sha256 = digest(bytes);
    const id = `legacy.miami.${digest(text)}`;
    const asset = {
      text,
      profileId: 'legacy-chapter-audio',
      locale: 'en-US',
      accent: 'en-US',
      purpose: 'legacy',
      modelVersion: 'unknown',
      lexiconVersion: 'legacy',
      engine: 'legacy-unknown',
      sha256,
      sizeBytes: bytes.length,
    };
    assert.ok(verifyVoiceAsset(bytes, asset), text);
    await writeImmutable(file(voiceAssetPath(asset)), bytes);
    assets[id] = asset;
    aliases[text] = id;
  }

  const manifest = voicePackManifestSchema.parse({
    ...previous,
    revision: voiceRevision,
    compatibleChapters: { [chapterId]: [coreRevision] },
    assets,
    aliases: { [chapterId]: aliases },
    chunks: undefined,
  });
  manifest.chunks = await buildVoiceChunks(root, manifest);
  const body = json(manifest);
  const reference: VoicePackReference = {
    id: chapterId,
    revision: voiceRevision,
    sha256: digest(body),
    sizeBytes: Buffer.byteLength(body),
    totalAssetBytes: [...voicePackFiles(manifest).values()].reduce(
      (sum, asset) => sum + asset.sizeBytes,
      0,
    ),
  };
  parseVoicePackManifest(body, reference);
  await writeImmutable(file(voiceManifestPath(reference)), body);
  await writeImmutable(
    qualityFile,
    json({
      schemaVersion: 1,
      profileVersion: PRODUCTION_VOICE_PROFILE_VERSION,
      rendererVersion: 'v1',
      model: registry.models['kokoro-v1.0-int8'],
      quality,
      exceptions: [],
    }),
  );
  catalog.chapters[chapterId] = {
    revision: coreRevision,
    sha256: digest(coreBody),
    sizeBytes: coreBody.length,
    voicePack: reference,
  };
  await writeImmutable(file(CHAPTER_CATALOG_FILE), json(catalog));
  console.log(
    `${chapterId}: ${inventory.length} requirements, ${Object.keys(quality).length} newly verified voice identities, ${manifest.chunks.length} chunks`,
  );
}

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide the Miami inventory and candidate directories.',
);
void publish(inventory, directories).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
