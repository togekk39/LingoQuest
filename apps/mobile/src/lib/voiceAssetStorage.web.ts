import { verifyVoiceAsset, type VoiceAsset } from '@lingoquest/course-pack';

const databaseName = 'lingoquest-voice-assets';
const audioStore = 'audio';
const manifestStore = 'manifests';
let database: Promise<IDBDatabase> | undefined;
let queue: Promise<unknown> = Promise.resolve();
export const canCollectVoiceAssets = () => typeof navigator !== 'undefined' && !!navigator.locks;

export function lockVoiceStorage<T>(action: () => Promise<T>) {
  if (canCollectVoiceAssets()) return navigator.locks.request(databaseName, action);
  const operation = queue.then(action);
  queue = operation.catch(() => {});
  return operation;
}

function openDatabase() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(audioStore)) db.createObjectStore(audioStore);
      if (!db.objectStoreNames.contains(manifestStore)) db.createObjectStore(manifestStore);
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        database = undefined;
      };
      db.onclose = () => {
        database = undefined;
      };
      resolve(db);
    };
  }).catch((error) => {
    database = undefined;
    throw error;
  });
  return database;
}

async function readEntry(storeName: string, key: string) {
  const db = await openDatabase();
  return new Promise<unknown>((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function changeStore(storeName: string, action: (store: IDBObjectStore) => void) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    action(transaction.objectStore(storeName));
  });
}

async function checkedAsset(asset: VoiceAsset) {
  const blob = await readEntry(audioStore, asset.sha256);
  if (blob === undefined) return { status: 'missing' } as const;
  if (
    !(blob instanceof Blob) ||
    blob.size !== asset.sizeBytes ||
    !verifyVoiceAsset(new Uint8Array(await blob.arrayBuffer()), asset)
  )
    return { status: 'corrupted' } as const;
  return { status: 'ready', blob } as const;
}

export async function hasVoiceAsset(asset: VoiceAsset) {
  return (await checkedAsset(asset)).status === 'ready';
}

export async function openVoiceAsset(asset: VoiceAsset) {
  const result = await checkedAsset(asset);
  if (result.status !== 'ready') return result;
  const uri = URL.createObjectURL(result.blob);
  return { status: 'ready', uri, release: () => URL.revokeObjectURL(uri) } as const;
}

export function storeVoiceAsset(asset: VoiceAsset, bytes: Uint8Array) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'audio/mpeg' });
  return changeStore(audioStore, (store) => store.put(blob, asset.sha256));
}

export function deleteVoiceAssets(digests: Iterable<string>) {
  return changeStore(audioStore, (store) => {
    for (const digest of digests) store.delete(digest);
  });
}

export function clearVoiceAssets() {
  return changeStore(audioStore, (store) => store.clear());
}

async function listStrings(storeName: string) {
  const db = await openDatabase();
  return new Promise<string[]>((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).getAllKeys();
    request.onsuccess = () =>
      resolve(request.result.filter((key): key is string => typeof key === 'string'));
    request.onerror = () => reject(request.error);
  });
}

export function listVoiceAssets() {
  return listStrings(audioStore);
}

export function listVoiceManifestPointers() {
  return listStrings(manifestStore);
}

export async function readVoiceManifestPointer(key: string) {
  const value = await readEntry(manifestStore, key);
  return typeof value === 'string' ? value : null;
}

export function writeVoiceManifestPointer(key: string, value: string) {
  return changeStore(manifestStore, (store) => store.put(value, key));
}

export function deleteVoiceManifestPointers(keys: string[]) {
  return changeStore(manifestStore, (store) => {
    for (const key of keys) store.delete(key);
  });
}
