import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  assessmentRecordingKey,
  assessmentVoiceKey,
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  MAX_VOICE_CHUNK_BYTES,
  npcVoiceKey,
  parseChapterPack,
  parseVoicePackManifest,
  PRODUCTION_VOICE_PROFILE_VERSION,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceChunkPath,
  voiceManifestPath,
  voicePackFiles,
  voicePackManifestSchema,
  type VoiceAsset,
  type VoicePackManifest,
  type VoicePackReference,
} from '@lingoquest/course-pack';
import { getVoiceProfile } from '../content/voice/registry';
import registry from '../content/voice/profiles.v1.json';
import { digest, isProductionMp3, writeImmutable } from './chapter-voice-packs';

const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const priorFile = 'catalog-v17.json';
const nextFile = 'catalog-v18.json';
const revision = 2;
const qualityFile = new URL('../docs/PHASE_5D_VOICE_QUALITY.json', import.meta.url);

type Request = {
  chapterId: string;
  activityId: string;
  purpose: string;
  text: string;
  characterId: string;
  context?: string;
  recordingContext?: string;
  pronunciationContext?: string;
  previousExactAssetId?: string;
  historicalSha256?: string;
  historicalEngine?: string;
  historicalModelVersion?: string;
};

type Clip = {
  status: 'candidate';
  asset: VoiceAsset;
  normalizedText: string;
  phonemes: string;
  audio: {
    durationSeconds: number;
    peakDbfs: number;
    rmsDbfs: number;
    sampleRateHz: number;
    bitrate: string;
  };
};

type Candidate = {
  version: string;
  assets: Record<string, Clip>;
  requirements: (Request & { assetId?: string; error?: string })[];
};
type Rendered = { id: string; clip: Clip; dir: string };
type Scope = { chapterId: string; coreFile: string };
type Quality = Record<
  string,
  Omit<Clip, 'asset' | 'status'> & {
    sha256: string;
    voiceProfileId: string;
    voiceId: string;
    status: 'automated-verified';
    listeningReview: 'pending';
  }
>;
type HistoricalException = {
  chapterId: string;
  activityId: string;
  assetId: string;
  sha256?: string;
  engine?: string;
  reason: string;
};

function hasVerifiedSignal({ asset, normalizedText, phonemes, audio }: Clip) {
  return (
    asset.engine === 'kokoro-onnx' &&
    normalizedText &&
    phonemes &&
    audio.sampleRateHz === 24000 &&
    audio.bitrate === '48k' &&
    audio.durationSeconds >= 0.12 &&
    audio.durationSeconds <= 120 &&
    audio.peakDbfs < 0 &&
    audio.peakDbfs >= -32 &&
    audio.rmsDbfs >= -45 &&
    audio.rmsDbfs <= -8
  );
}

const recordingKey = ({ asset, phonemes }: Clip) =>
  JSON.stringify([
    asset.profileId,
    asset.characterId,
    asset.modelVersion,
    asset.lexiconVersion,
    phonemes,
  ]);

const readJson = async (input: URL | string): Promise<unknown> =>
  JSON.parse(await readFile(input, 'utf8'));

const requestKey = (request: Request) =>
  JSON.stringify([
    request.chapterId,
    request.activityId,
    request.text,
    request.characterId,
    request.purpose,
    request.context ?? '',
    request.recordingContext ?? '',
    request.pronunciationContext ?? '',
  ]);

async function makeChunks(manifest: VoicePackManifest) {
  const files = [...voicePackFiles(manifest).values()].sort((a, b) =>
    a.sha256.localeCompare(b.sha256),
  );
  const chunks: NonNullable<VoicePackManifest['chunks']> = [];
  let group: VoiceAsset[] = [];
  let size = 0;
  const flush = async () => {
    if (!group.length) return;
    const assets = group.map(({ sha256 }) => sha256);
    const body = Buffer.concat(
      await Promise.all(group.map((asset) => readFile(new URL(voiceAssetPath(asset), root)))),
    );
    const chunk = { assets, sha256: digest(body), sizeBytes: body.length };
    await writeImmutable(new URL(voiceChunkPath(chunk), root), body);
    chunks.push(chunk);
    group = [];
    size = 0;
  };
  for (const asset of files) {
    if (size + asset.sizeBytes > MAX_VOICE_CHUNK_BYTES) await flush();
    group.push(asset);
    size += asset.sizeBytes;
  }
  await flush();
  return chunks;
}

async function publish(inventoryFile: string, candidateDirs: string[], scope?: Scope) {
  const newCatalog = scope ? CHAPTER_CATALOG_FILE : nextFile;
  const version = Number(/^catalog-v(\d+)\.json$/.exec(newCatalog)?.[1]);
  assert.ok(Number.isSafeInteger(version));
  const previousCatalog = scope ? `catalog-v${version - 1}.json` : priorFile;
  const catalog = chapterCatalogSchema.parse(await readJson(new URL(previousCatalog, root)));
  const inventory = (await readJson(inventoryFile)) as Request[];
  if (scope) assert.ok(inventory.every(({ chapterId }) => chapterId === scope.chapterId));
  const existing = scope
    ? ((await readJson(qualityFile)) as { quality: Quality; exceptions: HistoricalException[] })
    : undefined;
  const quality: Quality = existing?.quality ?? {};
  const readManifest = async (reference: VoicePackReference | undefined) =>
    reference &&
    parseVoicePackManifest(
      await readFile(new URL(voiceManifestPath(reference), root), 'utf8'),
      reference,
    );
  const scopedPrevious =
    scope && (await readManifest(catalog.chapters[scope.chapterId]?.voicePack));
  const rendered = new Map<string, Rendered>();
  const recordings = new Map<string, Rendered>();
  for (const dir of candidateDirs) {
    const report = (await readJson(join(dir, 'candidate-manifest.json'))) as Candidate;
    assert.equal(report.version, 'v1', 'Unexpected renderer version');
    for (const outcome of report.requirements) {
      if (!outcome.assetId || outcome.error) continue;
      const clip = report.assets[outcome.assetId];
      assert.ok(clip, 'Candidate report refers to a missing asset');
      if (!hasVerifiedSignal(clip)) continue;
      const render = { id: outcome.assetId, clip, dir };
      rendered.set(requestKey(outcome), render);
      const signature = recordingKey(clip);
      const existing = recordings.get(signature);
      if (
        !existing ||
        Math.abs(clip.audio.rmsDbfs + 22) < Math.abs(existing.clip.audio.rmsDbfs + 22)
      )
        recordings.set(signature, render);
    }
  }
  for (const request of inventory) {
    if (request.purpose === 'assessment' && !(scope && request.recordingContext)) continue;
    const key = requestKey(request);
    if (rendered.has(key)) continue;
    const id = request.previousExactAssetId;
    const asset = id && scopedPrevious && scopedPrevious.assets[id];
    const prior = id && quality[id];
    assert.ok(id && asset && prior, `Missing render: ${key}`);
    assert.equal(asset.sha256, prior.sha256);
    const clip: Clip = { ...prior, asset, status: 'candidate' };
    assert.ok(hasVerifiedSignal(clip), `Invalid previous recording: ${id}`);
    const reused = { id, clip, dir: '' };
    rendered.set(key, reused);
    const signature = recordingKey(clip);
    if (!recordings.has(signature)) recordings.set(signature, reused);
  }

  const publishedRecordings = new Map<
    string,
    { sha256: string; bytes: Buffer; audio: Clip['audio'] }
  >();
  for (const { id, clip } of rendered.values()) {
    const published = quality[id];
    if (!published) continue;
    assert.equal(published.voiceProfileId, clip.asset.profileId);
    assert.equal(published.phonemes, clip.phonemes);
    const signature = recordingKey(clip);
    const reused = publishedRecordings.get(signature);
    if (reused) assert.equal(reused.sha256, published.sha256);
    else
      publishedRecordings.set(signature, {
        sha256: published.sha256,
        bytes: await readFile(new URL(voiceAssetPath(published), root)),
        audio: published.audio,
      });
  }
  const exceptions = (existing?.exceptions ?? []).filter(
    ({ chapterId }) => chapterId !== scope?.chapterId,
  );
  const written = new Set<string>();
  const targets = scope ? [scope.chapterId] : Object.keys(catalog.chapters);
  for (const chapterId of targets) {
    const entry = catalog.chapters[chapterId];
    assert.ok(entry, `Unknown chapter: ${chapterId}`);
    const coreText = await readFile(
      scope?.coreFile ?? new URL(`${entry.revision}/${chapterId}.json`, root),
      'utf8',
    );
    const core = parseChapterPack(coreText, chapterId);
    if (scope) {
      assert.equal(core.revision, entry.revision + 1);
      assert.equal(core.voicePack?.id, chapterId);
      assert.equal(core.voicePack?.materialRevision, core.revision);
    }
    const voiceRevision = scope ? (entry.voicePack?.revision ?? 0) + 1 : revision;
    const previous = scope ? scopedPrevious : await readManifest(entry.voicePack);
    const requests = inventory.filter((request) => request.chapterId === chapterId);
    assert.ok(requests.length, `No voice inventory for ${chapterId}`);
    const assets: VoicePackManifest['assets'] = {};
    const aliases: Record<string, string> = {};
    const canonicalAliases = new Map<string, string[]>();
    const offerAlias = (key: string, id: string) => {
      const ids = canonicalAliases.get(key) ?? [];
      ids.push(id);
      canonicalAliases.set(key, ids);
    };
    for (const request of requests) {
      const { activityId, text, characterId, purpose, historicalSha256 } = request;
      const recordingContext = scope ? request.recordingContext : undefined;
      if (purpose === 'assessment' && !recordingContext) {
        const key = assessmentVoiceKey(text);
        const previousId = previous?.aliases[chapterId]?.[key];
        let id: string;
        if (previous && previousId) {
          id = previousId;
          assets[id] = previous.assets[id];
        } else {
          const embedded = core.audio[text];
          assert.ok(embedded, `Missing historical stimulus: ${chapterId}/${activityId}`);
          const data = Buffer.from(embedded.dataBase64, 'base64');
          id = `embedded:${chapterId}:${digest(text)}`;
          const asset = {
            text,
            engine: request.historicalEngine ?? 'legacy-unknown',
            modelVersion: request.historicalModelVersion ?? 'unknown',
            profileId: 'legacy-chapter-audio',
            lexiconVersion: 'legacy',
            locale: 'en-US',
            accent: 'en-US',
            purpose,
            sha256: digest(data),
            sizeBytes: data.length,
          };
          await writeImmutable(new URL(voiceAssetPath(asset), root), data);
          assets[id] = asset;
        }
        assert.equal(
          assets[id].sha256,
          historicalSha256,
          `Changed assessment: ${chapterId}/${activityId}`,
        );
        aliases[key] = id;
        exceptions.push({
          chapterId,
          activityId,
          assetId: id,
          sha256: historicalSha256,
          engine: request.historicalEngine,
          reason: 'preserve-released-assessment-stimulus',
        });
        continue;
      }
      const { id, clip } = rendered.get(requestKey(request))!;
      const signature = recordingKey(clip);
      const { clip: recording, dir } = recordings.get(signature)!;
      const published = publishedRecordings.get(signature);
      const asset = {
        ...clip.asset,
        sha256: published?.sha256 ?? recording.asset.sha256,
        sizeBytes: published?.bytes.length ?? recording.asset.sizeBytes,
      };
      const { normalizedText, phonemes } = clip;
      const profile = getVoiceProfile(characterId);
      assert.ok(
        profile &&
          'licenseReview' in profile &&
          profile.licenseReview === 'upstream-apache-2.0' &&
          (scope || 'approval' in profile),
        `Missing license or profile provenance: ${characterId}`,
      );
      assert.equal(asset.profileId, profile.voiceProfileId);
      assert.equal(asset.characterId, characterId);
      assert.equal(asset.locale, profile.locale);
      assert.equal(asset.accent, profile.accent);
      assert.equal(asset.engine, 'kokoro-onnx');
      assert.equal(asset.modelVersion, profile.modelVersion);
      assert.equal(asset.lexiconVersion, profile.pronunciationLexiconVersion);
      assert.equal(asset.purpose, purpose);
      assert.equal(asset.context, recordingContext ?? request.context);
      assert.equal(asset.text, text);
      if (!written.has(asset.sha256)) {
        const bytes =
          published?.bytes ?? (await readFile(join(dir, 'assets', `${asset.sha256}.mp3`)));
        assert.ok(
          verifyVoiceAsset(bytes, asset) && isProductionMp3(bytes),
          `Invalid candidate: ${id}`,
        );
        await writeImmutable(new URL(voiceAssetPath(asset), root), bytes);
        written.add(asset.sha256);
      }
      assets[id] = asset;
      quality[id] = {
        normalizedText,
        phonemes,
        audio: published?.audio ?? recording.audio,
        sha256: asset.sha256,
        voiceProfileId: asset.profileId,
        voiceId: profile.voiceId,
        status: 'automated-verified',
        listeningReview: 'pending',
      };
      if (recordingContext) {
        const key = assessmentRecordingKey(text, recordingContext);
        assert.ok(!Object.hasOwn(aliases, key) || aliases[key] === id);
        aliases[key] = id;
        aliases[assessmentVoiceKey(text)] ??= id;
      }
      offerAlias(purpose === 'npc-reply' ? npcVoiceKey(text) : text, id);
      if (scope && purpose === 'npc-reply') offerAlias(text, id);
    }
    const requiredKeys = new Set(core.voicePack?.audioKeys);
    for (const [key, ids] of canonicalAliases) {
      const chosen = assets[ids[0]];
      if (
        ids.every(
          (id) =>
            assets[id].sha256 === chosen.sha256 && assets[id].characterId === chosen.characterId,
        )
      )
        aliases[key] = ids[0];
      else if (scope && requiredKeys.has(key))
        aliases[key] = ids.find((id) => assets[id].characterId === 'narrator') ?? ids[0];
    }
    for (const key of core.voicePack?.audioKeys ?? []) {
      if (Object.hasOwn(aliases, key)) continue;
      const id = previous?.aliases[chapterId]?.[key];
      assert.ok(id && previous, `Missing legacy compatibility key: ${chapterId}/${key}`);
      assets[id] = previous.assets[id];
      aliases[key] = id;
    }
    const manifest = voicePackManifestSchema.parse({
      format: 'lingoquest-voice-pack',
      schemaVersion: 1,
      profileVersion: PRODUCTION_VOICE_PROFILE_VERSION,
      id: chapterId,
      revision: voiceRevision,
      compatibleChapters: { [chapterId]: [core.revision] },
      assets,
      aliases: { [chapterId]: aliases },
    });
    manifest.chunks = await makeChunks(manifest);
    const data = `${JSON.stringify(manifest, null, 2)}\n`;
    const reference: VoicePackReference = {
      id: chapterId,
      revision: voiceRevision,
      sha256: digest(data),
      sizeBytes: Buffer.byteLength(data),
      totalAssetBytes: [...voicePackFiles(manifest).values()].reduce(
        (sum, asset) => sum + asset.sizeBytes,
        0,
      ),
    };
    parseVoicePackManifest(data, reference);
    await writeImmutable(new URL(voiceManifestPath(reference), root), data);
    if (scope) {
      await writeImmutable(new URL(`${core.revision}/${chapterId}.json`, root), coreText);
      catalog.chapters[chapterId] = {
        revision: core.revision,
        sizeBytes: Buffer.byteLength(coreText),
        sha256: digest(coreText),
        voicePack: reference,
      };
    } else entry.voicePack = reference;
    console.log(
      `${chapterId}: ${requests.length} requirements in ${manifest.chunks.length} verified chunks`,
    );
  }
  const report = `${JSON.stringify(
    {
      schemaVersion: 1,
      profileVersion: PRODUCTION_VOICE_PROFILE_VERSION,
      rendererVersion: 'v1',
      model: registry.models['kokoro-v1.0-int8'],
      quality,
      exceptions,
    },
    null,
    2,
  )}\n`;
  if (scope) await writeFile(qualityFile, report);
  else await writeImmutable(qualityFile, report);
  await writeImmutable(new URL(newCatalog, root), `${JSON.stringify(catalog, null, 2)}\n`);
}

const args = process.argv.slice(2);
const chapterId = args.find((arg) => arg.startsWith('--chapter='))?.slice(10);
const coreFile = args.find((arg) => arg.startsWith('--staged-core='))?.slice(14);
assert.ok(!!chapterId === !!coreFile, 'Provide both --chapter and --staged-core.');
const scope = chapterId && coreFile ? { chapterId, coreFile } : undefined;
const [inventory, ...directories] = args.filter((arg) => !arg.startsWith('--'));
assert.ok(
  inventory && directories.length,
  'Provide an audited inventory and its rendered candidate directories.',
);
void publish(inventory, directories, scope).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
