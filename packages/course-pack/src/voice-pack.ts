import { z } from 'zod';
import { sha256Hex, utf8Bytes } from './hash.ts';

export const VOICE_PACK_FORMAT = 'lingoquest-voice-pack' as const;
export const VOICE_PACK_SCHEMA_VERSION = 1 as const;
export const MAX_VOICE_MANIFEST_BYTES = 2 * 1024 * 1024;
export const MAX_VOICE_ASSET_BYTES = 1024 * 1024;
export const MAX_VOICE_CHUNK_BYTES = MAX_VOICE_ASSET_BYTES;
export const MAX_VOICE_PACK_ASSET_BYTES = 128 * 1024 * 1024;
export const PRODUCTION_VOICE_PROFILE_VERSION = 'kokoro-production-v1';

const chapterId = z.string().regex(/^[a-z][a-z-]{0,39}$/);
const packId = z.string().regex(/^[a-z][a-z0-9-]{0,63}$/);
const identity = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/);
const revision = z.number().int().min(1).max(999999);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const phrase = z.string().min(1).max(3000);
const version = z.string().min(1).max(100);

export const voicePackReferenceSchema = z
  .object({
    id: packId,
    revision,
    sizeBytes: z.number().int().min(1).max(MAX_VOICE_MANIFEST_BYTES),
    sha256: digest,
    totalAssetBytes: z.number().int().min(1).max(MAX_VOICE_PACK_ASSET_BYTES),
  })
  .strict();
export type VoicePackReference = z.infer<typeof voicePackReferenceSchema>;

export const chapterVoiceIndexSchema = z
  .object({
    id: packId,
    audioKeys: z.array(phrase).min(1).max(10000),
    materialRevision: revision.optional(),
  })
  .strict()
  .refine(({ audioKeys }) => new Set(audioKeys).size === audioKeys.length);

export function chapterMaterialRevision(pack: {
  revision: number;
  voicePack?: { materialRevision?: number };
}) {
  return pack.voicePack?.materialRevision ?? pack.revision;
}

export function chapterReferenceRevision(pack: {
  revision: number;
  referenceRevision?: number;
  voicePack?: { materialRevision?: number };
}) {
  return pack.referenceRevision ?? chapterMaterialRevision(pack);
}

const voiceAssetSchema = z
  .object({
    text: phrase,
    profileId: identity,
    characterId: identity.optional(),
    locale: z.string().regex(/^en(?:-[A-Za-z0-9]{2,8}){1,4}$/),
    accent: identity,
    purpose: identity,
    context: phrase.optional(),
    modelVersion: version,
    lexiconVersion: version,
    engine: identity,
    sha256: digest,
    sizeBytes: z.number().int().min(16).max(MAX_VOICE_ASSET_BYTES),
  })
  .strict();
export type VoiceAsset = z.infer<typeof voiceAssetSchema>;

const voiceChunkSchema = z
  .object({
    sha256: digest,
    sizeBytes: z.number().int().min(16).max(MAX_VOICE_CHUNK_BYTES),
    assets: z.array(digest).min(1).max(1000),
  })
  .strict();
export type VoiceChunk = z.infer<typeof voiceChunkSchema>;

export const voicePackManifestSchema = z
  .object({
    format: z.literal(VOICE_PACK_FORMAT),
    schemaVersion: z.literal(VOICE_PACK_SCHEMA_VERSION),
    id: packId,
    revision,
    profileVersion: version,
    compatibleChapters: z.record(chapterId, z.array(revision).min(1).max(100)),
    assets: z.record(identity, voiceAssetSchema),
    aliases: z.record(chapterId, z.record(phrase, identity)),
    chunks: z.array(voiceChunkSchema).min(1).max(1000).optional(),
  })
  .strict()
  .refine(({ compatibleChapters, assets, aliases, chunks }) => {
    const chapters = Object.keys(compatibleChapters);
    const files = Object.values(assets);
    if (!chapters.length || !files.length || files.length > 10000) return false;
    const sizes = new Map<string, number>();
    for (const { sha256, sizeBytes } of files) {
      if (sizes.has(sha256) && sizes.get(sha256) !== sizeBytes) return false;
      sizes.set(sha256, sizeBytes);
    }
    if (chunks) {
      const indexed = new Set<string>();
      const chunkIds = new Set<string>();
      for (const chunk of chunks) {
        if (chunkIds.has(chunk.sha256)) return false;
        chunkIds.add(chunk.sha256);
        let bytes = 0;
        for (const sha of chunk.assets) {
          const size = sizes.get(sha);
          if (!size || indexed.has(sha)) return false;
          bytes += size;
          indexed.add(sha);
        }
        if (bytes !== chunk.sizeBytes) return false;
      }
      if (indexed.size !== sizes.size) return false;
    }
    return (
      [...sizes.values()].reduce((total, size) => total + size, 0) <= MAX_VOICE_PACK_ASSET_BYTES &&
      Object.entries(aliases).every(
        ([id, keys]) =>
          Object.hasOwn(compatibleChapters, id) &&
          Object.values(keys).every((assetId) => Object.hasOwn(assets, assetId)),
      )
    );
  }, 'El paquete de voz contiene referencias incompatibles.');
export type VoicePackManifest = z.infer<typeof voicePackManifestSchema>;

export const voiceManifestPath = ({ id, revision }: Pick<VoicePackReference, 'id' | 'revision'>) =>
  `voice/${id}/${revision}.json`;
export const voiceAssetPath = ({ sha256 }: Pick<VoiceAsset, 'sha256'>) =>
  `voice/assets/${sha256}.mp3`;
export const voiceChunkPath = ({ sha256 }: Pick<VoiceChunk, 'sha256'>) =>
  `voice/chunks/${sha256}.bin`;
const assessmentPrefix = 'Assessment: ';
export const assessmentVoiceKey = (phrase: string) => assessmentPrefix + phrase;
export const assessmentRecordingKey = (phrase: string, context: string) =>
  `Assessment recording: ${JSON.stringify([context, phrase])}`;

export function voicePackFiles(manifest: VoicePackManifest) {
  return new Map(Object.values(manifest.assets).map((asset) => [asset.sha256, asset]));
}

export function parseVoicePackManifest(source: string, reference: VoicePackReference) {
  const bytes = utf8Bytes(source);
  if (bytes.length !== reference.sizeBytes || sha256Hex(bytes) !== reference.sha256)
    throw new Error('El índice del paquete de voz está incompleto o dañado.');
  const manifest = voicePackManifestSchema.parse(JSON.parse(source));
  const size = [...voicePackFiles(manifest).values()].reduce(
    (sum, asset) => sum + asset.sizeBytes,
    0,
  );
  if (
    manifest.id !== reference.id ||
    manifest.revision !== reference.revision ||
    size !== reference.totalAssetBytes
  )
    throw new Error('El paquete de voz no coincide con el catálogo publicado.');
  return manifest;
}

export function verifyVoiceAsset(bytes: Uint8Array | null, asset: VoiceAsset): bytes is Uint8Array {
  if (!bytes || bytes.byteLength !== asset.sizeBytes) return false;
  const hasId3Header = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
  const hasFrame = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  return (hasId3Header || hasFrame) && sha256Hex(bytes) === asset.sha256;
}

export type VoiceAssetLookup = {
  assetId?: string;
  key?: string;
  phrase?: string;
  characterId?: string;
  profileId?: string;
  purpose?: string;
  context?: string;
  locale?: string;
  accent?: string;
  assessment?: boolean;
};

const productionIndexes = new WeakMap<VoicePackManifest, Map<string, string[]>>();

function productionAssetsByText(manifest: VoicePackManifest, text: string) {
  let index = productionIndexes.get(manifest);
  if (!index) {
    index = new Map();
    for (const [id, asset] of Object.entries(manifest.assets)) {
      if (asset.engine !== 'kokoro-onnx' || !asset.characterId) continue;
      const group = index.get(asset.text) ?? [];
      group.push(id);
      index.set(asset.text, group);
    }
    productionIndexes.set(manifest, index);
  }
  return index.get(text) ?? [];
}

export function findVoiceAsset(
  manifest: VoicePackManifest,
  chapterId: string,
  request: VoiceAssetLookup,
): { assetId: string; asset: VoiceAsset } | undefined {
  if (!Object.hasOwn(manifest.compatibleChapters, chapterId)) return undefined;
  const isAssessment = request.assessment || request.purpose === 'assessment';
  const aliases = manifest.aliases[chapterId];
  const recordingKey =
    isAssessment && request.phrase && request.context && !request.key
      ? assessmentRecordingKey(request.phrase, request.context)
      : undefined;
  const versionedRecording = recordingKey && aliases && Object.hasOwn(aliases, recordingKey);
  const assessmentKey = request.phrase
    ? assessmentVoiceKey(request.phrase)
    : request.key?.startsWith(assessmentPrefix)
      ? request.key
      : undefined;
  if (isAssessment && request.key && request.key !== assessmentKey) return undefined;
  const key = isAssessment
    ? (versionedRecording && recordingKey) || assessmentKey
    : (request.key ?? request.phrase);
  const singleChapter = Object.keys(manifest.compatibleChapters).length === 1;
  const production = manifest.profileVersion === PRODUCTION_VOICE_PROFILE_VERSION;
  if (production && singleChapter && !isAssessment && request.phrase) {
    const character = request.characterId ?? 'narrator';
    const candidates = productionAssetsByText(manifest, request.phrase).filter((id) => {
      const asset = manifest.assets[id];
      return (
        asset.characterId === character &&
        (!request.assetId || id === request.assetId) &&
        (!request.profileId || asset.profileId === request.profileId) &&
        (!request.purpose || asset.purpose === request.purpose) &&
        (!request.locale || asset.locale === request.locale) &&
        (!request.accent || asset.accent === request.accent)
      );
    });
    const exact = request.context
      ? candidates.filter((id) => manifest.assets[id].context === request.context)
      : [];
    const choices = exact.length ? exact : candidates;
    const [assetId] = choices;
    if (
      assetId &&
      choices.every((id) => manifest.assets[id].sha256 === manifest.assets[assetId].sha256)
    )
      return { assetId, asset: manifest.assets[assetId] };
    return undefined;
  }
  const candidateIds = new Set(Object.values(aliases ?? {}));
  const aliasId = aliases && key && Object.hasOwn(aliases, key) ? aliases[key] : undefined;
  if (isAssessment && (!aliasId || (request.assetId && request.assetId !== aliasId)))
    return undefined;
  const requestedText =
    request.phrase ?? (isAssessment ? assessmentKey?.slice(assessmentPrefix.length) : undefined);
  const matches = (assetId: string, asset: VoiceAsset) =>
    (requestedText === undefined || requestedText === asset.text) &&
    (!request.characterId || request.characterId === asset.characterId) &&
    (!request.profileId || request.profileId === asset.profileId) &&
    (!request.locale || request.locale === asset.locale) &&
    (!request.accent || request.accent === asset.accent) &&
    (!request.context ||
      request.context === asset.context ||
      (isAssessment && !versionedRecording && assetId === aliasId && !asset.context)) &&
    (isAssessment
      ? asset.purpose === 'assessment' && (!versionedRecording || asset.engine === 'kokoro-onnx')
      : asset.purpose !== 'assessment' &&
        (!request.purpose ||
          request.purpose === asset.purpose ||
          (assetId === aliasId && asset.purpose === 'legacy')));
  const explicit = request.assetId ?? aliasId;
  if (
    explicit &&
    (singleChapter || candidateIds.has(explicit)) &&
    Object.hasOwn(manifest.assets, explicit)
  ) {
    const asset = manifest.assets[explicit];
    if (matches(explicit, asset)) return { assetId: explicit, asset };
  }
  const scoped =
    request.characterId || request.profileId || request.context || request.locale || request.accent;
  if (request.assetId || isAssessment || !request.phrase || (request.key && !scoped))
    return undefined;
  // Chapter-specific manifests can contain contextual clips that have no legacy alias.
  // Los paquetes por capítulo pueden incluir audios contextuales sin alias anterior.
  if (singleChapter) for (const assetId of Object.keys(manifest.assets)) candidateIds.add(assetId);
  const candidates = [...candidateIds].filter((assetId) =>
    matches(assetId, manifest.assets[assetId]),
  );
  if (candidates.length !== 1) return undefined;
  const [assetId] = candidates;
  return { assetId, asset: manifest.assets[assetId] };
}
