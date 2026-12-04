import { z } from 'zod';
import { sha256Hex, utf8Bytes } from './hash.ts';

export const VOICE_PACK_FORMAT = 'lingoquest-voice-pack' as const;
export const VOICE_PACK_SCHEMA_VERSION = 1 as const;
export const MAX_VOICE_MANIFEST_BYTES = 2 * 1024 * 1024;
export const MAX_VOICE_ASSET_BYTES = 1024 * 1024;
export const MAX_VOICE_PACK_ASSET_BYTES = 128 * 1024 * 1024;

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
  })
  .strict()
  .refine(({ compatibleChapters, assets, aliases }) => {
    const chapters = Object.keys(compatibleChapters);
    const files = Object.values(assets);
    if (!chapters.length || !files.length || files.length > 10000) return false;
    const sizes = new Map<string, number>();
    for (const { sha256, sizeBytes } of files) {
      if (sizes.has(sha256) && sizes.get(sha256) !== sizeBytes) return false;
      sizes.set(sha256, sizeBytes);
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
const assessmentPrefix = 'Assessment: ';
export const assessmentVoiceKey = (phrase: string) => assessmentPrefix + phrase;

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

export function findVoiceAsset(
  manifest: VoicePackManifest,
  chapterId: string,
  request: VoiceAssetLookup,
): { assetId: string; asset: VoiceAsset } | undefined {
  if (!Object.hasOwn(manifest.compatibleChapters, chapterId)) return undefined;
  const isAssessment = request.assessment || request.purpose === 'assessment';
  const assessmentKey = request.phrase
    ? assessmentVoiceKey(request.phrase)
    : request.key?.startsWith(assessmentPrefix)
      ? request.key
      : undefined;
  if (isAssessment && request.key && request.key !== assessmentKey) return undefined;
  const key = isAssessment ? assessmentKey : (request.key ?? request.phrase);
  const aliases = manifest.aliases[chapterId];
  const singleChapter = Object.keys(manifest.compatibleChapters).length === 1;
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
      (isAssessment && assetId === aliasId && !asset.context)) &&
    (isAssessment
      ? asset.purpose === 'assessment'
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
