import {
  parseVoicePackManifest,
  voicePackFiles,
  voicePackReferenceSchema,
  type VoicePackManifest,
  type VoicePackReference,
} from '@lingoquest/course-pack';
import {
  canCollectVoiceAssets,
  clearVoiceAssets,
  deleteVoiceAssets,
  deleteVoiceManifestPointers,
  listVoiceAssets,
  listVoiceManifestPointers,
  readVoiceManifestPointer,
  writeVoiceManifestPointer,
} from './voiceAssetStorage';

const prefix = 'lq_chapter_voice:';
const chapterPrefix = (chapterId: string) => `${prefix}${chapterId}:`;
const keyFor = (chapterId: string, coreRevision: number) =>
  `${chapterPrefix(chapterId)}${coreRevision}`;

type InstalledVoice = {
  reference: VoicePackReference;
  source: string;
  manifest: VoicePackManifest;
};
type Pointer = { status: 'ready'; value: InstalledVoice } | { status: 'missing' | 'corrupted' };
const cached = new Map<string, { raw: string; pointer: Pointer }>();
let recovered = false;

function parsePointer(raw: string): Pointer {
  try {
    const stored: { reference: unknown; source: unknown } = JSON.parse(raw);
    const reference = voicePackReferenceSchema.parse(stored.reference);
    if (typeof stored.source !== 'string') return { status: 'corrupted' };
    const manifest = parseVoicePackManifest(stored.source, reference);
    return { status: 'ready', value: { reference, source: stored.source, manifest } };
  } catch {
    return { status: 'corrupted' };
  }
}

async function readPointer(key: string): Promise<Pointer> {
  const raw = await readVoiceManifestPointer(key);
  if (raw === null) {
    cached.delete(key);
    return { status: 'missing' };
  }
  const entry = cached.get(key);
  if (entry?.raw === raw) return entry.pointer;
  const pointer = parsePointer(raw);
  cached.set(key, { raw, pointer });
  return pointer;
}

export async function readChapterVoicePack(
  chapterId: string,
  coreRevision: number,
): Promise<Pointer> {
  const pointer = await readPointer(keyFor(chapterId, coreRevision));
  if (
    pointer.status === 'ready' &&
    !pointer.value.manifest.compatibleChapters[chapterId]?.includes(coreRevision)
  )
    return { status: 'corrupted' };
  return pointer;
}

export async function saveChapterVoicePack(
  chapterId: string,
  coreRevision: number,
  pointer: InstalledVoice | undefined,
) {
  const key = keyFor(chapterId, coreRevision);
  if (!pointer) {
    await deleteVoiceManifestPointers([key]);
    cached.delete(key);
    return;
  }
  const { reference, source } = pointer;
  const raw = JSON.stringify({ reference, source });
  await writeVoiceManifestPointer(key, raw);
  cached.set(key, { raw, pointer: { status: 'ready', value: pointer } });
}

export async function collectUnusedVoiceAssets(digests: Iterable<string>) {
  const unused = new Set(digests);
  if (!unused.size || !canCollectVoiceAssets()) return;
  for (const key of await listVoiceManifestPointers()) {
    if (!key.startsWith(prefix)) continue;
    const pointer = await readPointer(key);
    if (pointer.status !== 'ready') continue;
    for (const digest of voicePackFiles(pointer.value.manifest).keys()) unused.delete(digest);
  }
  if (unused.size) await deleteVoiceAssets(unused);
}

export async function recoverVoiceStorage() {
  if (recovered || !canCollectVoiceAssets()) return;
  await collectUnusedVoiceAssets(await listVoiceAssets());
  recovered = true;
}

export async function clearChapterVoicePacks() {
  const keys = (await listVoiceManifestPointers()).filter((key) => key.startsWith(prefix));
  await deleteVoiceManifestPointers(keys);
  cached.clear();
  await clearVoiceAssets();
}

export async function removeChapterVoicePacks(chapterId: string, exceptCoreRevision?: number) {
  const keep = keyFor(chapterId, exceptCoreRevision ?? 0);
  const keys = (await listVoiceManifestPointers()).filter(
    (key) => key.startsWith(chapterPrefix(chapterId)) && key !== keep,
  );
  if (!keys.length) return;
  const removed = new Set<string>();
  for (const key of keys) {
    const pointer = await readPointer(key);
    if (pointer.status !== 'ready') continue;
    for (const digest of voicePackFiles(pointer.value.manifest).keys()) removed.add(digest);
  }
  await deleteVoiceManifestPointers(keys);
  for (const key of keys) cached.delete(key);
  await collectUnusedVoiceAssets(removed);
}
