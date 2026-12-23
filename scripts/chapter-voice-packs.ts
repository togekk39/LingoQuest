import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import {
  assessmentRecordingKey,
  assessmentVoiceKey,
  MAX_VOICE_CHUNK_BYTES,
  npcVoiceKey,
  parseVoicePackManifest,
  PRODUCTION_VOICE_PROFILE_VERSION,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceChunkPath,
  voiceManifestPath,
  voicePackFiles,
  voicePackManifestSchema,
  type ChapterMedia,
  type ChapterPack,
  type VoiceAsset,
  type VoicePackManifest,
  type VoicePackReference,
} from '@lingoquest/course-pack';

export const digest = (bytes: string | Uint8Array) =>
  createHash('sha256').update(bytes).digest('hex');

export function isProductionMp3(bytes: Uint8Array) {
  // The renderer emits raw 24 kHz mono MPEG-2 Layer III frames.
  // El generador emite tramas MPEG-2 capa III mono de 24 kHz.
  return (
    bytes[0] === 0xff &&
    (bytes[1] & 0xfe) === 0xf2 &&
    (bytes[2] & 0x0c) === 0x04 &&
    (bytes[3] & 0xc0) === 0xc0
  );
}

export async function writeImmutable(path: URL, bytes: string | Buffer) {
  await mkdir(new URL('.', path), { recursive: true });
  try {
    await writeFile(path, bytes, { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    if (!(await readFile(path)).equals(Buffer.from(bytes)))
      throw new Error(`Choose a new version for the existing artifact ${path.pathname}.`);
  }
}

const assetPath = (root: URL, sha256: string) => new URL(voiceAssetPath({ sha256 }), root);
const npcPrefix = npcVoiceKey('');

export async function buildVoiceChunks(
  root: URL,
  manifest: VoicePackManifest,
  retained: NonNullable<VoicePackManifest['chunks']> = [],
) {
  const previous = new Set(retained.flatMap((chunk) => chunk.assets));
  const files = [...voicePackFiles(manifest).values()]
    .filter((asset) => !previous.has(asset.sha256))
    .sort((a, b) => a.sha256.localeCompare(b.sha256));
  const chunks: NonNullable<VoicePackManifest['chunks']> = [...retained];
  let group: VoiceAsset[] = [];
  let size = 0;
  const flush = async () => {
    if (!group.length) return;
    const assets = group.map(({ sha256 }) => sha256);
    const body = Buffer.concat(
      await Promise.all(group.map(({ sha256 }) => readFile(assetPath(root, sha256)))),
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

export function assessmentPhrases(
  pack: Pick<ChapterPack, 'lesson' | 'additionalLessons' | 'story'>,
) {
  const phrases = new Set<string>();
  for (const lesson of [pack.lesson, ...pack.additionalLessons]) {
    if (lesson.question.listening) phrases.add(lesson.question.listening.en);
  }
  for (const form of pack.story?.chapter.exitForms ?? []) phrases.add(form.audio);
  for (const form of pack.story?.chapter.b2Forms ?? [])
    for (const text of form.audio) phrases.add(text);
  const steps = [
    ...(pack.story?.chapter.missions.flatMap(({ steps }) => steps) ?? []),
    ...(pack.story?.practice ?? []),
  ];
  for (const step of steps) {
    if (
      typeof step === 'object' &&
      step &&
      'type' in step &&
      step.type === 'exercise' &&
      'audio' in step &&
      typeof step.audio === 'string'
    )
      phrases.add(step.audio);
  }
  for (const item of pack.story?.runtime?.placement ?? []) {
    if (item.audio) phrases.add(item.audio);
  }
  return phrases;
}

export async function buildSplitVoicePack(
  root: URL,
  pack: Omit<ChapterPack, 'sha256'>,
  {
    revision,
    materialRevision = pack.revision,
    compatibleCoreRevisions = [pack.revision],
  }: {
    revision: number;
    materialRevision?: number;
    compatibleCoreRevisions?: number[];
  },
) {
  const id = pack.chapterId;
  const assessments = assessmentPhrases(pack);
  const assets: VoicePackManifest['assets'] = {};
  const aliases: Record<string, string> = {};
  const assetSizes = new Map<string, number>();
  const audioKeys = Object.keys(pack.audio).sort();
  for (const key of audioKeys) {
    const source = pack.audio[key];
    const audio = Buffer.from(source.dataBase64, 'base64');
    const sha256 = digest(audio);
    if (!assetSizes.has(sha256)) {
      await writeImmutable(assetPath(root, sha256), audio);
      assetSizes.set(sha256, audio.length);
    }
    const npc = key.startsWith(npcPrefix);
    const identity = {
      text: npc ? key.slice(npcPrefix.length) : key,
      profileId: npc ? 'legacy-piper-ljspeech' : 'legacy-chapter-audio',
      locale: 'en-US',
      accent: 'american',
      modelVersion: npc ? 'ljspeech-medium-pr38' : 'legacy',
      lexiconVersion: 'legacy',
      engine: npc ? 'piper' : 'legacy-unknown',
      sha256,
      sizeBytes: audio.length,
    };
    const asset = { ...identity, purpose: npc ? 'npc-reply' : 'legacy' };
    const assetId = `voice.${digest(JSON.stringify(asset))}`;
    assets[assetId] = asset;
    aliases[key] = assetId;
    if (assessments.has(key)) {
      const assessment = { ...identity, purpose: 'assessment' };
      const assessmentId = `voice.${digest(JSON.stringify([id, materialRevision, assessment]))}`;
      assets[assessmentId] = assessment;
      aliases[assessmentVoiceKey(key)] = assessmentId;
    }
  }
  const manifest = voicePackManifestSchema.parse({
    format: 'lingoquest-voice-pack',
    schemaVersion: 1,
    id,
    revision,
    profileVersion: 'legacy-migration-v1',
    compatibleChapters: { [id]: compatibleCoreRevisions },
    assets,
    aliases: { [id]: aliases },
  });
  const manifestBytes = `${JSON.stringify(manifest, null, 2)}\n`;
  const reference: VoicePackReference = {
    id,
    revision,
    sizeBytes: Buffer.byteLength(manifestBytes),
    sha256: digest(manifestBytes),
    totalAssetBytes: [...assetSizes.values()].reduce((sum, bytes) => sum + bytes, 0),
  };
  await writeImmutable(new URL(voiceManifestPath(reference), root), manifestBytes);
  return {
    core: { ...pack, voicePack: { id, audioKeys, materialRevision }, audio: {} },
    reference,
  };
}

export async function checkSplitVoicePack(root: URL, pack: ChapterPack, entry: VoicePackReference) {
  if (pack.voicePack)
    assert.equal(pack.voicePack.id, entry.id, `${pack.chapterId}: core voice pack ID`);
  const source = await readFile(new URL(voiceManifestPath(entry), root), 'utf8');
  const manifest = parseVoicePackManifest(source, entry);
  assert.ok(manifest.compatibleChapters[pack.chapterId]?.includes(pack.revision));
  const files = new Map<string, Buffer>();
  for (const [sha256, asset] of voicePackFiles(manifest)) {
    const audio = await readFile(assetPath(root, sha256));
    assert.ok(verifyVoiceAsset(audio, asset), `${pack.chapterId}: invalid voice asset ${sha256}`);
    if (asset.engine === 'kokoro-onnx' && asset.modelVersion === '1.0-int8')
      assert.ok(isProductionMp3(audio), `${pack.chapterId}: wrong MP3 format ${sha256}`);
    files.set(sha256, audio);
  }
  for (const chunk of manifest.chunks ?? []) {
    const bytes = await readFile(new URL(voiceChunkPath(chunk), root));
    assert.equal(bytes.length, chunk.sizeBytes, `${pack.chapterId}: voice chunk size`);
    assert.equal(digest(bytes), chunk.sha256, `${pack.chapterId}: voice chunk checksum`);
    assert.ok(bytes.equals(Buffer.concat(chunk.assets.map((sha) => files.get(sha)!))));
  }
  const aliases = manifest.aliases[pack.chapterId] ?? {};
  const audio = Object.fromEntries(
    (pack.voicePack?.audioKeys ?? []).map((key): [string, ChapterMedia] => {
      const asset = manifest.assets[aliases[key]];
      assert.ok(asset, `${pack.chapterId}: missing independent voice ${key}`);
      assert.equal(asset.text, key.startsWith(npcPrefix) ? key.slice(npcPrefix.length) : key);
      return [
        key,
        { mimeType: 'audio/mpeg', dataBase64: files.get(asset.sha256)!.toString('base64') },
      ];
    }),
  );
  for (const phrase of assessmentPhrases(pack)) {
    const ordinary = manifest.assets[aliases[phrase]];
    const assessment =
      manifest.assets[aliases[assessmentVoiceKey(phrase)]] ??
      Object.entries(manifest.assets).find(
        ([id, { text, purpose, context }]) =>
          text === phrase &&
          purpose === 'assessment' &&
          context &&
          id === aliases[assessmentRecordingKey(phrase, context)],
      )?.[1];
    if (!ordinary && !assessment) continue;
    assert.equal(assessment?.purpose, 'assessment', `${pack.chapterId}: assessment ${phrase}`);
    assert.equal(assessment?.text, phrase);
    if (ordinary && manifest.profileVersion !== PRODUCTION_VOICE_PROFILE_VERSION)
      assert.equal(assessment?.sha256, ordinary.sha256, `${pack.chapterId}: assessment changed`);
  }
  return { ...pack.audio, ...audio };
}
