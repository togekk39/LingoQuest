import { format } from 'prettier';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  assessmentRecordingKey,
  assessmentVoiceKey,
  chapterCatalogSchema,
  chapterReferenceRevision,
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
import type { TravelExerciseStep } from '../packages/offline-engine/src/travel-content';
import {
  buildVoiceChunks,
  checkSplitVoicePack,
  digest,
  isProductionMp3,
  writeImmutable,
} from './chapter-voice-packs';
import {
  loadVoiceCandidates,
  readJson,
  requestKey,
  type VerifiedVoiceQuality,
  type VoiceRequest,
} from './neural-voice-candidates';

const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const file = (path: string) => new URL(path, root);
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

type AdventureVoiceRelease = {
  chapterId: string;
  coreRevision: number;
  voiceRevision: number;
  catalogVersion: number;
  qualityFile: string;
  priorQualityFiles?: string[];
  extendQualityReport?: boolean;
  retainPreviousCore?: boolean;
  replaceTeachingExamples?: boolean;
  narratorCorrections?: Readonly<Record<string, string>>;
};

export async function publishAdventureVoice(
  {
    chapterId,
    coreRevision,
    voiceRevision,
    catalogVersion,
    qualityFile,
    priorQualityFiles = [],
    extendQualityReport = false,
    retainPreviousCore = false,
    replaceTeachingExamples = false,
    narratorCorrections,
  }: AdventureVoiceRelease,
  inventoryFile: string,
  candidateDirs: string[],
) {
  const catalog = chapterCatalogSchema.parse(
    await readJson(file(`catalog-v${catalogVersion - 1}.json`)),
  );
  const previousEntry = catalog.chapters[chapterId];
  const previousReference = previousEntry.voicePack;
  assert.ok(previousReference);
  const voiceOnly = coreRevision === previousEntry.revision;
  if (narratorCorrections || replaceTeachingExamples) {
    assert.ok(retainPreviousCore && extendQualityReport);
    assert.ok(voiceOnly || (replaceTeachingExamples && coreRevision > previousEntry.revision));
  } else assert.ok(coreRevision > previousEntry.revision);
  assert.ok(voiceRevision > previousReference.revision);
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
  const previousCoreBody = await readFile(file(`${previousEntry.revision}/${chapterId}.json`));
  assert.equal(previousCoreBody.length, previousEntry.sizeBytes);
  assert.equal(digest(previousCoreBody), previousEntry.sha256);
  const previousCore = parseChapterPack(previousCoreBody.toString('utf8'), chapterId);
  assert.equal(previousCore.revision, previousEntry.revision);
  if (retainPreviousCore) {
    assert.equal(chapterReferenceRevision(core), chapterReferenceRevision(previousCore));
    for (const key of ['lesson', 'additionalLessons', 'unit'] as const)
      assert.deepEqual(core[key], previousCore[key]);
    await checkSplitVoicePack(root, previousCore, previousReference);
  }
  const assets = { ...previous.assets };
  const aliases = { ...previous.aliases[chapterId] };
  const quality: Record<string, VerifiedVoiceQuality> = {};
  const priorQuality: Record<string, VerifiedVoiceQuality> = {};
  for (const path of ['PHASE_5D_VOICE_QUALITY.json', ...priorQualityFiles]) {
    const report = (await readJson(new URL(`../docs/${path}`, import.meta.url))) as {
      quality: Record<string, VerifiedVoiceQuality>;
    };
    Object.assign(priorQuality, report.quality);
  }
  const { rendered } = await loadVoiceCandidates(candidateDirs);
  const reportUrl = new URL(`../docs/${qualityFile}`, import.meta.url);
  const retained: Record<string, VerifiedVoiceQuality> = {};
  if (extendQualityReport) {
    assert.ok(retainPreviousCore);
    const report = (await readJson(reportUrl)) as { quality: Record<string, VerifiedVoiceQuality> };
    for (const [id, item] of Object.entries(report.quality)) {
      if (replaceTeachingExamples && !previous.assets[id]) {
        const candidate = [...rendered.values()].find((render) => render.id === id);
        assert.equal(candidate?.clip.asset.sha256, item.sha256, id);
        continue;
      }
      assert.equal(previous.assets[id].sha256, item.sha256, id);
      retained[id] = priorQuality[id] = item;
    }
  }
  const optionalAliases = new Map<string, Set<string>>();
  const inventory = (await readJson(inventoryFile)) as VoiceRequest[];
  assert.ok(inventory.length && inventory.every((request) => request.chapterId === chapterId));
  const superseded = new Set<string>();
  const correctedAliases = new Map<string, string>();
  if (narratorCorrections) {
    assert.deepEqual(
      inventory.map(({ activityId }) => activityId).sort(),
      Object.keys(narratorCorrections).sort(),
    );
    const practice = core.story.practice as TravelExerciseStep[];
    for (const request of inventory) {
      assert.equal(request.purpose, 'assessment');
      assert.equal(request.characterId, narratorCorrections[request.activityId]);
      const step = practice.find(({ id }) => id === request.activityId);
      assert.equal(step?.audio, request.text);
    }
  }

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
    const replace = replaceTeachingExamples && purpose === 'grammar-example';
    if (retainPreviousCore && !replace) {
      const existing = findVoiceAsset(previous, chapterId, lookup);
      if (
        existing &&
        existing.asset.context === context &&
        priorQuality[existing.assetId]?.sha256 === existing.asset.sha256
      ) {
        if (assessment)
          assert.equal(
            aliases[assessmentRecordingKey(text, recordingContext!)],
            existing.assetId,
            key,
          );
        continue;
      }
    }
    const reusable =
      !replace &&
      !assessment &&
      !pronunciationContext &&
      findVoiceAsset(previous, chapterId, lookup);
    if (reusable && (purpose !== 'npc-reply' || !context || reusable.asset.context === context))
      continue;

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
    if (replace) {
      const old = findVoiceAsset(previous, chapterId, lookup);
      assert.ok(old && old.assetId === aliases[text], key);
      assert.notEqual(old.asset.sha256, asset.sha256, key);
      assert.notEqual(old.assetId, id, key);
      superseded.add(old.assetId);
      delete assets[old.assetId];
      delete retained[old.assetId];
      aliases[text] = id;
      correctedAliases.set(text, id);
    } else if (assessment) {
      assert.ok(recordingContext, activityId);
      const alias = assessmentRecordingKey(text, recordingContext);
      if (narratorCorrections) {
        // Keep the recording key so offline clients can use either manifest.
        // Conserva la clave para que los dispositivos sin conexión puedan usar ambos manifiestos.
        const old = previous.assets[previous.aliases[chapterId][alias]];
        assert.equal(old?.characterId, 'narrator', key);
        assert.equal(old.purpose, 'assessment', key);
        assert.equal(old.context, recordingContext, key);
        assert.equal(old.text, text, key);
        assert.notEqual(old.sha256, asset.sha256, key);
        correctedAliases.set(alias, id);
      } else if (aliases[alias]) assert.equal(aliases[alias], id, key);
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

  for (const text of core.voicePack?.audioKeys ?? []) {
    if (Object.hasOwn(aliases, text)) continue;
    const media = previousCore.audio[text];
    assert.ok(media?.mimeType === 'audio/mpeg', `Missing compatibility audio: ${text}`);
    const bytes = Buffer.from(media.dataBase64, 'base64');
    const sha256 = digest(bytes);
    const id = `legacy.${chapterId}.${digest(text)}`;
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
    compatibleChapters: {
      [chapterId]: voiceOnly
        ? previous.compatibleChapters[chapterId]
        : retainPreviousCore
          ? [...previous.compatibleChapters[chapterId], coreRevision]
          : [coreRevision],
    },
    assets,
    aliases: { [chapterId]: aliases },
    chunks: undefined,
  });
  const files = voicePackFiles(manifest);
  const reusableChunks = previous.chunks?.filter((chunk) =>
    chunk.assets.every((sha) => files.has(sha)),
  );
  manifest.chunks = await buildVoiceChunks(
    root,
    manifest,
    retainPreviousCore ? reusableChunks : undefined,
  );
  const body =
    catalogVersion >= 41
      ? await format(json(manifest), { filepath: 'manifest.json', printWidth: 100 })
      : json(manifest);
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
  if (narratorCorrections) assert.equal(correctedAliases.size, inventory.length);
  await writeImmutable(file(voiceManifestPath(reference)), body);
  await checkSplitVoicePack(root, core, reference);
  if (retainPreviousCore) {
    await checkSplitVoicePack(root, previousCore, reference);
    for (const [id, asset] of Object.entries(previous.assets))
      if (!superseded.has(id)) assert.deepEqual(manifest.assets[id], asset, id);
    for (const [key, id] of Object.entries(previous.aliases[chapterId]))
      assert.equal(manifest.aliases[chapterId][key], correctedAliases.get(key) ?? id, key);
  }
  const saveReport = extendQualityReport ? writeFile : writeImmutable;
  await saveReport(
    reportUrl,
    json({
      schemaVersion: 1,
      profileVersion: PRODUCTION_VOICE_PROFILE_VERSION,
      rendererVersion: 'v1',
      model: registry.models['kokoro-v1.0-int8'],
      quality: { ...retained, ...quality },
      exceptions: [],
    }),
  );
  catalog.chapters[chapterId] = {
    revision: coreRevision,
    sha256: digest(coreBody),
    sizeBytes: coreBody.length,
    voicePack: reference,
  };
  await writeImmutable(file(`catalog-v${catalogVersion}.json`), json(catalog));
  console.log(
    `${chapterId}: ${inventory.length} requirements, ${Object.keys(quality).length} newly verified voice identities, ${voicePackFiles(manifest).size} distinct MP3 files, ${manifest.chunks.length} chunks`,
  );
}
