import { verifyVoiceAsset, type VoiceAsset } from '@lingoquest/course-pack';
import { Directory, File, Paths } from 'expo-file-system';
export {
  getRaw as readVoiceManifestPointer,
  keysRaw as listVoiceManifestPointers,
  putRaw as writeVoiceManifestPointer,
  removeRaw as deleteVoiceManifestPointers,
} from './storage';

const directory = () => new Directory(Paths.document, 'voice-assets-v1');
const audioFile = (asset: Pick<VoiceAsset, 'sha256'>) =>
  new File(directory(), `${asset.sha256}.mp3`);
let queue: Promise<unknown> = Promise.resolve();
export const canCollectVoiceAssets = () => true;

export function lockVoiceStorage<T>(action: () => Promise<T>) {
  const operation = queue.then(action);
  queue = operation.catch(() => {});
  return operation;
}

async function readAsset(asset: VoiceAsset) {
  const file = audioFile(asset);
  if (!file.exists) return { status: 'missing' } as const;
  if (file.size !== asset.sizeBytes || !verifyVoiceAsset(await file.bytes(), asset))
    return { status: 'corrupted' } as const;
  return { status: 'ready', uri: file.uri } as const;
}

export async function hasVoiceAsset(asset: VoiceAsset) {
  return (await readAsset(asset)).status === 'ready';
}

export const openVoiceAsset = readAsset;

export async function storeVoiceAsset(asset: VoiceAsset, bytes: Uint8Array) {
  const root = directory();
  root.create({ idempotent: true, intermediates: true });
  const file = audioFile(asset);
  const temporary = new File(root, `${asset.sha256}.pending`);
  if (temporary.exists) temporary.delete();
  try {
    temporary.write(bytes);
    if (file.exists) file.delete();
    temporary.move(file);
  } catch (error) {
    if (temporary.exists) temporary.delete();
    throw error;
  }
}

export async function deleteVoiceAssets(digests: Iterable<string>) {
  for (const sha256 of digests) {
    const file = audioFile({ sha256 });
    if (file.exists) file.delete();
  }
}

export async function clearVoiceAssets() {
  const root = directory();
  if (root.exists) root.delete();
}

export async function listVoiceAssets() {
  const root = directory();
  const digests: string[] = [];
  if (!root.exists) return digests;
  for (const item of root.list()) {
    if (!(item instanceof File)) continue;
    const media = /^([a-f0-9]{64})\.mp3$/.exec(item.name);
    if (media) digests.push(media[1]);
    else if (/^[a-f0-9]{64}\.pending$/.test(item.name)) item.delete();
  }
  return digests;
}
