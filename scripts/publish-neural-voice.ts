import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  assessmentVoiceKey,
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

type Request = {
  chapterId: string;
  activityId: string;
  purpose: string;
  text: string;
  characterId: string;
  context?: string;
  pronunciationContext?: string;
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

async function publish(inventoryFile: string, candidateDirs: string[]) {
  const catalog = chapterCatalogSchema.parse(await readJson(new URL(priorFile, root)));
  const inventory = (await readJson(inventoryFile)) as Request[];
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
  for (const request of inventory)
    if (request.purpose !== 'assessment')
      assert.ok(rendered.has(requestKey(request)), `Missing render: ${requestKey(request)}`);

  const quality: Record<
    string,
    Omit<Clip, 'asset' | 'status'> & {
      sha256: string;
      voiceProfileId: string;
      voiceId: string;
      status: 'automated-verified';
      listeningReview: 'pending';
    }
  > = {};
  const exceptions = [];
  const written = new Set<string>();
  for (const [chapterId, entry] of Object.entries(catalog.chapters)) {
    const core = parseChapterPack(
      await readFile(new URL(`${entry.revision}/${chapterId}.json`, root), 'utf8'),
      chapterId,
    );
    const previous =
      entry.voicePack &&
      parseVoicePackManifest(
        await readFile(new URL(voiceManifestPath(entry.voicePack), root), 'utf8'),
        entry.voicePack,
      );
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
      if (purpose === 'assessment') {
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
      const { clip: recording, dir } = recordings.get(recordingKey(clip))!;
      const asset = {
        ...clip.asset,
        sha256: recording.asset.sha256,
        sizeBytes: recording.asset.sizeBytes,
      };
      const { normalizedText, phonemes } = clip;
      const profile = getVoiceProfile(characterId);
      assert.ok(
        profile && 'approval' in profile && profile.licenseReview === 'upstream-apache-2.0',
        `Unreviewed profile: ${characterId}`,
      );
      assert.equal(asset.profileId, profile.voiceProfileId);
      assert.equal(asset.characterId, characterId);
      assert.equal(asset.locale, profile.locale);
      assert.equal(asset.accent, profile.accent);
      assert.equal(asset.engine, 'kokoro-onnx');
      assert.equal(asset.modelVersion, profile.modelVersion);
      assert.equal(asset.lexiconVersion, profile.pronunciationLexiconVersion);
      assert.equal(asset.purpose, purpose);
      assert.equal(asset.context, request.context);
      assert.equal(asset.text, text);
      if (!written.has(asset.sha256)) {
        const bytes = await readFile(join(dir, 'assets', `${asset.sha256}.mp3`));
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
        audio: recording.audio,
        sha256: asset.sha256,
        voiceProfileId: asset.profileId,
        voiceId: profile.voiceId,
        status: 'automated-verified',
        listeningReview: 'pending',
      };
      offerAlias(purpose === 'npc-reply' ? npcVoiceKey(text) : text, id);
    }
    for (const [key, ids] of canonicalAliases) {
      const chosen = assets[ids[0]];
      if (
        ids.every(
          (id) =>
            assets[id].sha256 === chosen.sha256 && assets[id].characterId === chosen.characterId,
        )
      )
        aliases[key] = ids[0];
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
      revision,
      compatibleChapters: { [chapterId]: [core.revision] },
      assets,
      aliases: { [chapterId]: aliases },
    });
    manifest.chunks = await makeChunks(manifest);
    const data = `${JSON.stringify(manifest, null, 2)}\n`;
    const reference: VoicePackReference = {
      id: chapterId,
      revision,
      sha256: digest(data),
      sizeBytes: Buffer.byteLength(data),
      totalAssetBytes: [...voicePackFiles(manifest).values()].reduce(
        (sum, asset) => sum + asset.sizeBytes,
        0,
      ),
    };
    parseVoicePackManifest(data, reference);
    await writeImmutable(new URL(voiceManifestPath(reference), root), data);
    entry.voicePack = reference;
    console.log(
      `${chapterId}: ${requests.length} requirements in ${manifest.chunks.length} verified chunks`,
    );
  }
  await writeImmutable(
    new URL('../docs/PHASE_5D_VOICE_QUALITY.json', import.meta.url),
    `${JSON.stringify(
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
    )}\n`,
  );
  await writeImmutable(new URL(nextFile, root), `${JSON.stringify(catalog, null, 2)}\n`);
}

const [, , inventory, ...directories] = process.argv;
assert.ok(
  inventory && directories.length,
  'Provide an audited inventory and its rendered candidate directories.',
);
void publish(inventory, directories).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
