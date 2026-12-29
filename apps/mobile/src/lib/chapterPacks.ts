import { fetch as nativeFetch } from 'expo/fetch';
import { Platform } from 'react-native';
import { route, routeCardUpdate, type ListeningItem } from '@lingoquest/offline-engine';
import { travelListeningVoice } from '../../../../content/voice/travel-voice';
import {
  CHAPTER_CATALOG_FILE,
  MAX_CHAPTER_CATALOG_BYTES,
  PRODUCTION_VOICE_PROFILE_VERSION,
  assessmentRecordingKey,
  chapterCatalogSchema,
  findVoiceAsset,
  parseChapterPack,
  parseVoicePackManifest,
  sha256Hex,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceChunkPath,
  voiceManifestPath,
  voicePackFiles,
  type ChapterCatalog,
  type ChapterMedia,
  type ChapterPack,
  type VoiceAsset,
  type VoiceAssetLookup,
  type VoicePackManifest,
  type VoicePackReference,
} from '@lingoquest/course-pack';
import {
  chapterMediaUri,
  clearChapterPacks,
  readChapterPack,
  readCurrentChapter,
  removeChapterPack,
  writeChapterPack,
  writeCurrentChapter,
} from './chapterStorage';
import {
  clearChapterVoicePacks,
  collectUnusedVoiceAssets,
  readChapterVoicePack,
  recoverVoiceStorage,
  removeChapterVoicePacks,
  saveChapterVoicePack,
} from './installedVoicePacks';
import {
  hasVoiceAsset,
  lockVoiceStorage,
  openVoiceAsset,
  storeVoiceAsset,
} from './voiceAssetStorage';

export type { VoiceAssetLookup } from '@lingoquest/course-pack';

const web = Platform.OS === 'web';
const previewRef = process.env.EXPO_PUBLIC_CHAPTER_PACK_REF;
const previewRepository = process.env.EXPO_PUBLIC_CHAPTER_PACK_REPOSITORY;
const pinnedPreview = previewRef && /^[a-f0-9]{40}$/.test(previewRef);
const chapterPackRef = pinnedPreview ? previewRef : 'main';
const chapterPackRepository =
  pinnedPreview &&
  previewRepository &&
  /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9_.-]*$/i.test(previewRepository)
    ? previewRepository
    : 'togekk39/LingoQuest';
const baseUrl = web
  ? '/chapter-packs/'
  : `https://raw.githubusercontent.com/${chapterPackRepository}/${chapterPackRef}/apps/mobile/public/chapter-packs/`;
const destinations = new Map(route.map((destination) => [destination.id, destination]));
export const [firstChapter, secondChapter] = route;
export class ChapterDownloadError extends Error {}
export class ChapterDownloadCancelled extends ChapterDownloadError {
  constructor() {
    super('Cancelaste la descarga del capítulo.');
  }
}

function requireActive(signal?: AbortSignal) {
  if (signal?.aborted) throw new ChapterDownloadCancelled();
}

export type ChapterDownloadProgress = { receivedBytes: number; totalBytes: number };
type ProgressListener = (progress: ChapterDownloadProgress) => void;
type Download = {
  controller: AbortController;
  operation: Promise<ChapterPack>;
  progress?: ChapterDownloadProgress;
  listeners: Set<ProgressListener>;
};
const downloads = new Map<string, Download>();
const removals = new Map<string, Promise<void>>();
let clearing: Promise<void> | undefined;
let lastRead: { text: string; pack: ChapterPack } | undefined;

function parseStored(id: string, text: string | null) {
  if (text === null) return null;
  if (lastRead?.pack.chapterId === id && lastRead.text === text) return lastRead.pack;
  try {
    const pack = parseChapterPack(text, id);
    lastRead = { text, pack };
    return pack;
  } catch {
    return null;
  }
}

export async function getInstalledChapter(id: string) {
  if (!destinations.has(id) || clearing || removals.has(id)) return null;
  const text = await readChapterPack(id);
  return clearing || removals.has(id) ? null : parseStored(id, text);
}

export async function getCurrentChapter() {
  return destinations.get((await readCurrentChapter()) ?? '') ?? firstChapter;
}

export function setCurrentChapter(id: string) {
  return writeCurrentChapter(id);
}

async function saveChapter(id: string, text: string, pack: ChapterPack, installedOnly: boolean) {
  let installed = pack;
  const committed = await writeChapterPack(id, text, (previous) => {
    const current = parseStored(id, previous);
    if (!current && installedOnly)
      throw new ChapterDownloadError('Descarga el capítulo para actualizarlo.');
    if (!current || current.revision < pack.revision) return true;
    if (current.revision === pack.revision && current.sha256 !== pack.sha256)
      throw new ChapterDownloadError('Ya tienes un paquete diferente con esta versión.');
    installed = current;
    return false;
  });
  if (committed) lastRead = { text, pack };
  return installed;
}

async function fetchChapterFile(
  path: string,
  maxBytes: number,
  expectedBytes?: number,
  onBytesReceived?: (receivedBytes: number) => void,
  signal?: AbortSignal,
  accept = 'application/json',
) {
  requireActive(signal);
  const url = baseUrl + path;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(() => controller.abort(), 30_000);
  const options = {
    credentials: 'omit',
    redirect: 'error',
    headers: { Accept: accept },
    signal: controller.signal,
  } as const;
  try {
    const response = web
      ? await fetch(url, { ...options, cache: 'no-store' })
      : await nativeFetch(url, {
          ...options,
          headers: { ...options.headers, 'Cache-Control': 'no-cache' },
        });
    if (!response.ok || !response.body)
      throw new ChapterDownloadError(
        'La descarga del capítulo no está disponible en este momento.',
      );
    if (Number(response.headers.get('content-length')) > maxBytes)
      throw new ChapterDownloadError('El archivo del capítulo supera el tamaño permitido.');
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    try {
      for (;;) {
        const item = await reader.read();
        if (item.done) break;
        length += item.value.length;
        if (length > maxBytes)
          throw new ChapterDownloadError('El archivo del capítulo supera el tamaño permitido.');
        chunks.push(item.value);
        onBytesReceived?.(length);
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    requireActive(signal);
    if (expectedBytes !== undefined && length !== expectedBytes)
      throw new ChapterDownloadError('La descarga del capítulo está incompleta.');
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return bytes;
  } catch (error) {
    requireActive(signal);
    if (controller.signal.aborted)
      throw new ChapterDownloadError('La descarga tardó demasiado. Revisa tu conexión a internet.');
    if (error instanceof ChapterDownloadError) throw error;
    throw new ChapterDownloadError('Revisa tu conexión a internet y vuelve a intentarlo.');
  } finally {
    signal?.removeEventListener('abort', cancel);
    clearTimeout(timeout);
  }
}

async function fetchCatalog(signal?: AbortSignal) {
  const source = await fetchChapterFile(
    CHAPTER_CATALOG_FILE,
    MAX_CHAPTER_CATALOG_BYTES,
    undefined,
    undefined,
    signal,
  );
  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder().decode(source));
  } catch {
    throw new ChapterDownloadError('No pudimos leer el catálogo de capítulos.');
  }
  const catalog = chapterCatalogSchema.safeParse(value);
  if (!catalog.success)
    throw new ChapterDownloadError('El catálogo de capítulos no es compatible.');
  return catalog.data;
}

async function fetchCoreChapter(
  destination: NonNullable<ReturnType<typeof destinations.get>>,
  entry: ChapterCatalog['chapters'][string],
  onBytes: (receivedBytes: number) => void,
  signal: AbortSignal,
) {
  const { id } = destination;
  const bytes = await fetchChapterFile(
    `${entry.revision}/${id}.json`,
    entry.sizeBytes,
    entry.sizeBytes,
    onBytes,
    signal,
  );
  if (sha256Hex(bytes) !== entry.sha256)
    throw new ChapterDownloadError('La descarga del capítulo está dañada.');
  const text = new TextDecoder().decode(bytes);
  let pack: ChapterPack;
  try {
    pack = parseChapterPack(text, id);
  } catch {
    throw new ChapterDownloadError('El archivo recibido no contiene un paquete compatible.');
  }
  if (pack.revision !== entry.revision)
    throw new ChapterDownloadError(
      'El archivo del capítulo no coincide con el catálogo publicado.',
    );
  if (pack.unit?.id !== destination.unitId)
    throw new ChapterDownloadError('El contenido del paquete no corresponde a este capítulo.');
  return { text, pack };
}

async function downloadVoiceAssets(
  files: ReturnType<typeof voicePackFiles>,
  onBytes: (receivedBytes: number) => void,
  signal: AbortSignal,
) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener('abort', cancel, { once: true });
  const assets = files.values();
  let received = 0;
  let failure: unknown;
  try {
    requireActive(signal);
    await Promise.all(
      Array.from({ length: Math.min(files.size, 6) }, async () => {
        try {
          for (const asset of assets) {
            requireActive(controller.signal);
            let previous = 0;
            const report = (bytes: number) => {
              received += bytes - previous;
              previous = bytes;
              onBytes(received);
            };
            if (await hasVoiceAsset(asset)) {
              report(asset.sizeBytes);
              continue;
            }
            const bytes = await fetchChapterFile(
              voiceAssetPath(asset),
              asset.sizeBytes,
              asset.sizeBytes,
              report,
              controller.signal,
              'audio/mpeg',
            );
            if (!verifyVoiceAsset(bytes, asset))
              throw new ChapterDownloadError('Un archivo del paquete de voz está dañado.');
            requireActive(controller.signal);
            await storeVoiceAsset(asset, bytes);
          }
        } catch (error) {
          failure ??= error;
          controller.abort();
        }
      }),
    );
    requireActive(signal);
    if (failure) throw failure;
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

async function downloadVoiceChunks(
  manifest: VoicePackManifest,
  files: ReturnType<typeof voicePackFiles>,
  onBytes: (receivedBytes: number) => void,
  signal: AbortSignal,
) {
  let received = 0;
  for (const chunk of manifest.chunks ?? []) {
    requireActive(signal);
    const assets = chunk.assets.map((sha) => files.get(sha)!);
    const missing = await Promise.all(assets.map(async (asset) => !(await hasVoiceAsset(asset))));
    if (missing.some(Boolean)) {
      const body = await fetchChapterFile(
        voiceChunkPath(chunk),
        chunk.sizeBytes,
        chunk.sizeBytes,
        (bytes) => onBytes(received + bytes),
        signal,
        'application/octet-stream',
      );
      if (sha256Hex(body) !== chunk.sha256)
        throw new ChapterDownloadError('Un archivo del paquete de voz está dañado.');
      let offset = 0;
      for (const [index, asset] of assets.entries()) {
        const bytes = body.subarray(offset, offset + asset.sizeBytes);
        offset += asset.sizeBytes;
        if (!missing[index]) continue;
        if (!verifyVoiceAsset(bytes, asset))
          throw new ChapterDownloadError('Un archivo del paquete de voz está dañado.');
        requireActive(signal);
        await storeVoiceAsset(asset, bytes);
      }
    }
    received += chunk.sizeBytes;
    onBytes(received);
  }
}

async function installVoiceChapter(
  pack: ChapterPack,
  reference: VoicePackReference,
  commitChapter: () => Promise<ChapterPack>,
  onBytes: (receivedBytes: number) => void,
  signal: AbortSignal,
) {
  const { chapterId: id, revision } = pack;
  return lockVoiceStorage(async () => {
    requireActive(signal);
    await recoverVoiceStorage().catch(() => {});
    const active = await getInstalledChapter(id);
    if (active && active.revision > revision) return active;
    const previous = await readChapterVoicePack(id, revision);
    const installed = previous.status === 'ready' ? previous.value : undefined;
    if (
      installed?.reference.id === reference.id &&
      installed.reference.revision > reference.revision
    )
      return commitChapter();
    if (
      installed?.reference.id === reference.id &&
      installed.reference.revision === reference.revision &&
      installed.reference.sha256 !== reference.sha256
    )
      throw new ChapterDownloadError('Ya tienes un paquete de voz diferente con esta versión.');
    const source =
      installed?.reference.sha256 === reference.sha256
        ? installed.source
        : new TextDecoder().decode(
            await fetchChapterFile(
              voiceManifestPath(reference),
              reference.sizeBytes,
              reference.sizeBytes,
              onBytes,
              signal,
            ),
          );
    let manifest: VoicePackManifest;
    try {
      manifest = parseVoicePackManifest(source, reference);
    } catch {
      throw new ChapterDownloadError('El índice del paquete de voz está incompleto o dañado.');
    }
    const aliases = manifest.aliases[id];
    if (
      !manifest.compatibleChapters[id]?.includes(revision) ||
      (pack.voicePack &&
        pack.voicePack.audioKeys.some((key) => !aliases || !Object.hasOwn(aliases, key)))
    )
      throw new ChapterDownloadError('El paquete de voz no corresponde a este capítulo.');
    onBytes(reference.sizeBytes);
    const files = voicePackFiles(manifest);
    let saved = false;
    try {
      const reportAssets = (received: number) => onBytes(reference.sizeBytes + received);
      if (manifest.chunks) await downloadVoiceChunks(manifest, files, reportAssets, signal);
      else await downloadVoiceAssets(files, reportAssets, signal);
      requireActive(signal);
      await saveChapterVoicePack(id, revision, { source, reference, manifest });
      saved = true;
      const result = await commitChapter();
      await removeChapterVoicePacks(id, result.revision).catch(() => {});
      if (installed)
        await collectUnusedVoiceAssets(voicePackFiles(installed.manifest).keys()).catch(() => {});
      return result;
    } catch (error) {
      if (saved) await saveChapterVoicePack(id, revision, installed).catch(() => {});
      await collectUnusedVoiceAssets(files.keys()).catch(() => {});
      throw error;
    }
  });
}

async function fetchChapter(
  id: string,
  onProgress: ProgressListener,
  catalog: ChapterCatalog | undefined,
  installedOnly: boolean,
  signal: AbortSignal,
) {
  const destination = destinations.get(id);
  if (!destination) throw new ChapterDownloadError('No encontramos este capítulo.');
  const entry = (catalog ?? (await fetchCatalog(signal))).chapters[id];
  if (!entry) throw new ChapterDownloadError('Este capítulo no está disponible para descargar.');
  const installed = await getInstalledChapter(id);
  if (!installed && installedOnly)
    throw new ChapterDownloadError('Descarga el capítulo para actualizarlo.');
  if (
    installed &&
    (installed.revision > entry.revision ||
      (installed.revision === entry.revision && !entry.voicePack))
  )
    return installed;
  const coreBytes = installed?.revision === entry.revision ? 0 : entry.sizeBytes;
  const voice = entry.voicePack;
  const totalBytes = coreBytes + (voice ? voice.sizeBytes + voice.totalAssetBytes : 0);
  const report = (receivedBytes: number) => onProgress({ receivedBytes, totalBytes });
  report(0);
  const fresh = coreBytes ? await fetchCoreChapter(destination, entry, report, signal) : undefined;
  const pack = fresh?.pack ?? installed;
  requireActive(signal);
  if (!pack || (pack.voicePack && pack.voicePack.id !== voice?.id))
    throw new ChapterDownloadError('El catálogo no incluye el paquete de voz de este capítulo.');
  const commit = () =>
    fresh ? saveChapter(id, fresh.text, pack, installedOnly) : Promise.resolve(pack);
  return voice
    ? installVoiceChapter(pack, voice, commit, (received) => report(coreBytes + received), signal)
    : commit();
}

export function downloadChapter(
  id: string,
  onProgress?: ProgressListener,
  catalog?: ChapterCatalog,
): Promise<ChapterPack> {
  return startChapterDownload(id, onProgress, catalog, false);
}

function startChapterDownload(
  id: string,
  onProgress: ProgressListener | undefined,
  catalog: ChapterCatalog | undefined,
  installedOnly: boolean,
): Promise<ChapterPack> {
  if (clearing || removals.has(id))
    return Promise.reject(new ChapterDownloadError('Espera a que se retiren los archivos.'));
  let download = downloads.get(id);
  if (!download) {
    const listeners = new Set<ProgressListener>();
    const controller = new AbortController();
    const transfer: Download = {
      controller,
      listeners,
      operation: fetchChapter(
        id,
        (progress) => {
          transfer.progress = progress;
          for (const listener of listeners) listener(progress);
        },
        catalog,
        installedOnly,
        controller.signal,
      ).finally(() => downloads.delete(id)),
    };
    download = transfer;
    downloads.set(id, download);
  }
  if (onProgress) {
    download.listeners.add(onProgress);
    if (download.progress) onProgress(download.progress);
  }
  return download.operation;
}

export function cancelChapterDownload(id: string) {
  downloads.get(id)?.controller.abort();
}

export function removeInstalledChapter(id: string): Promise<void> {
  if (id === firstChapter.id || !destinations.has(id))
    return Promise.reject(
      new ChapterDownloadError('No se pueden retirar los archivos de este capítulo.'),
    );
  const removal = clearing ?? removals.get(id);
  if (removal) return removal;
  const pending = downloads.get(id)?.operation;
  cancelChapterDownload(id);
  const operation = (pending ?? Promise.resolve())
    .catch(() => {})
    .then(() =>
      lockVoiceStorage(async () => {
        await removeChapterPack(id);
        await removeChapterVoicePacks(id);
      }),
    )
    .finally(() => {
      if (lastRead?.pack.chapterId === id) lastRead = undefined;
      removals.delete(id);
    });
  removals.set(id, operation);
  return operation;
}

export function removeAllInstalledChapters() {
  if (clearing) return clearing;
  const pending = [...downloads.values()].map(({ operation }) => operation);
  for (const id of downloads.keys()) cancelChapterDownload(id);
  clearing = Promise.allSettled([...pending, ...removals.values()])
    .then(() =>
      lockVoiceStorage(async () => {
        await clearChapterPacks();
        await clearChapterVoicePacks();
      }),
    )
    .finally(() => {
      lastRead = undefined;
      clearing = undefined;
    });
  return clearing;
}

export async function refreshInstalledChapters() {
  await lockVoiceStorage(recoverVoiceStorage).catch(() => {});
  if (web && typeof navigator !== 'undefined' && !navigator.onLine) return;
  const installed = new Map<string, number>();
  for (const { id } of route) {
    const pack = await getInstalledChapter(id);
    if (pack) installed.set(id, pack.revision);
  }
  if (!installed.size) return;

  const catalog = await fetchCatalog();
  for (const [id, revision] of installed) {
    const entry = catalog.chapters[id];
    const routeUpdate = routeCardUpdate(id);
    if (!entry || entry.revision < revision || (routeUpdate && revision < routeUpdate.revision))
      continue;
    if (entry.revision === revision) {
      if (!entry.voicePack) continue;
      const existing = await readChapterVoicePack(id, revision);
      if (
        existing.status === 'ready' &&
        existing.value.reference.id === entry.voicePack.id &&
        existing.value.reference.revision >= entry.voicePack.revision
      )
        continue;
    }
    await startChapterDownload(id, undefined, catalog, true).catch(() => {});
  }
}

export function chapterForUnit(unitId: string) {
  return route.find((destination) => destination.unitId === unitId)?.id;
}

export async function getInstalledChapterVoice(id: string) {
  const pack = await getInstalledChapter(id);
  if (!pack) return null;
  const installed = await readChapterVoicePack(id, pack.revision);
  return installed.status === 'ready' &&
    !removals.has(id) &&
    (!pack.voicePack || pack.voicePack.id === installed.value.reference.id)
    ? installed.value.manifest
    : null;
}

type UnavailableVoice = { status: 'missing' | 'corrupted'; production?: boolean };
type SelectedVoice = { status: 'selected'; assetId: string; revision: number } & (
  | { source: 'voice-pack'; asset: VoiceAsset; production: boolean }
  | { source: 'embedded'; media: ChapterMedia; digest?: string }
);

export type ChapterVoiceResult =
  | {
      status: 'ready';
      uri: string;
      assetId: string;
      source: 'voice-pack' | 'embedded';
      revision: number;
      digest?: string;
      profileId?: string;
      locale?: string;
      accent?: string;
      purpose?: string;
      release?: () => void;
    }
  | UnavailableVoice;

type ChapterVoiceLookup = VoiceAssetLookup & { activityId?: string };
const base64Alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function embeddedAudioDigest(data: string) {
  const padding = data.endsWith('==') ? 2 : Number(data.endsWith('='));
  const bytes = new Uint8Array((data.length / 4) * 3 - padding);
  let offset = 0;
  for (let index = 0; index < data.length; index += 4) {
    const first = base64Alphabet.indexOf(data[index]);
    const second = base64Alphabet.indexOf(data[index + 1]);
    const third = base64Alphabet.indexOf(data[index + 2]);
    const fourth = base64Alphabet.indexOf(data[index + 3]);
    bytes[offset++] = (first << 2) | (second >> 4);
    if (offset < bytes.length) bytes[offset++] = (second << 4) | (third >> 2);
    if (offset < bytes.length) bytes[offset++] = (third << 6) | fourth;
  }
  return sha256Hex(bytes);
}

async function selectChapterVoice(
  id: string,
  request: ChapterVoiceLookup,
): Promise<SelectedVoice | UnavailableVoice> {
  const pack = await getInstalledChapter(id);
  if (!pack) return { status: 'missing' };
  const installed = await readChapterVoicePack(id, pack.revision);
  if (removals.has(id)) return { status: 'missing' };
  const assessment = request.assessment || request.purpose === 'assessment';
  if (installed.status === 'ready') {
    const { manifest, reference } = installed.value;
    const production = manifest.profileVersion === PRODUCTION_VOICE_PROFILE_VERSION;
    if (pack.voicePack && pack.voicePack.id !== reference.id) return { status: 'corrupted' };
    if (assessment && production && manifest.revision >= 4 && request.activityId) {
      const context = travelListeningVoice(
        id,
        request.activityId,
        request.phrase,
        manifest.revision,
      )?.context;
      if (
        context &&
        (!request.phrase ||
          request.context !== context ||
          !Object.hasOwn(
            manifest.aliases[id] ?? {},
            assessmentRecordingKey(request.phrase, context),
          ))
      )
        return { status: 'missing', production: true };
    }
    const found = findVoiceAsset(manifest, id, request);
    if (found) {
      return {
        status: 'selected',
        source: 'voice-pack',
        assetId: found.assetId,
        asset: found.asset,
        revision: manifest.revision,
        production,
      };
    }
    if (production) return { status: 'missing', production: true };
  }
  const phrase = assessment ? (request.phrase ?? request.key) : (request.key ?? request.phrase);
  if (
    phrase &&
    !(assessment && pack.voicePack) &&
    !request.assetId &&
    !request.characterId &&
    !request.profileId &&
    !request.locale &&
    !request.accent &&
    Object.hasOwn(pack.audio, phrase)
  ) {
    const media = pack.audio[phrase];
    if (assessment && media.mimeType !== 'audio/mpeg') return { status: 'corrupted' };
    return {
      status: 'selected',
      source: 'embedded',
      media,
      assetId: `embedded:${id}:${sha256Hex(phrase)}`,
      revision: pack.revision,
      ...(assessment && { digest: embeddedAudioDigest(media.dataBase64) }),
    };
  }
  return { status: installed.status === 'corrupted' ? 'corrupted' : 'missing' };
}

function listeningVoiceRequest(item: Omit<ListeningItem, 'attemptScope'>): ChapterVoiceLookup {
  return {
    activityId: item.activityId,
    phrase: item.phrase,
    context: item.context,
    purpose: 'assessment',
    assessment: true,
  };
}

export async function resolveListeningRecording(item: Omit<ListeningItem, 'attemptScope'>) {
  const selection = await selectChapterVoice(item.chapterId, listeningVoiceRequest(item));
  if (selection.status !== 'selected') return;
  const digest = selection.source === 'voice-pack' ? selection.asset.sha256 : selection.digest;
  if (digest) return { assetId: selection.assetId, revision: selection.revision, digest };
}

export async function getChapterVoice(
  id: string,
  request: ChapterVoiceLookup,
): Promise<ChapterVoiceResult> {
  const selection = await selectChapterVoice(id, request);
  if (selection.status !== 'selected') return selection;
  const { assetId, revision, source } = selection;
  try {
    if (source === 'embedded') {
      const { media, digest } = selection;
      const uri = await chapterMediaUri(id, media.mimeType, media.dataBase64, digest);
      if (removals.has(id)) return { status: 'missing' };
      return { status: 'ready', uri, assetId, source, revision, digest, purpose: 'legacy' };
    }
    const { asset, production } = selection;
    const stored = await openVoiceAsset(asset);
    if (stored.status !== 'ready') return { ...stored, production };
    const result: ChapterVoiceResult = {
      ...stored,
      assetId,
      source,
      revision,
      digest: asset.sha256,
      profileId: asset.profileId,
      locale: asset.locale,
      accent: asset.accent,
      purpose: asset.purpose,
    };
    if (removals.has(id)) {
      result.release?.();
      return { status: 'missing' };
    }
    return result;
  } catch {
    return { status: 'corrupted' };
  }
}

export async function getChapterAudio(id: string, phrase: string) {
  const voice = await getChapterVoice(id, { key: phrase });
  if (voice.status !== 'ready') return undefined;
  if (voice.release) setTimeout(voice.release, 120_000);
  return voice.uri;
}
