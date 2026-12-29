import { sha256Hex } from '@lingoquest/course-pack';
import { Directory, File, Paths } from 'expo-file-system';
import { compareAndPutRaw, getRaw, keysRaw, putRaw, removeRaw } from './storage';

const keyPrefix = 'lq_chapter_pack:';
const currentChapterKey = 'lq_current_chapter';
const chapterMediaRoot = 'chapter-media-v2';
const unavailableMedia = new Set<string>();

export function readChapterPack(chapterId: string) {
  return getRaw(keyPrefix + chapterId);
}

export function readCurrentChapter() {
  return getRaw(currentChapterKey);
}

export function writeCurrentChapter(id: string) {
  return putRaw(currentChapterKey, id);
}

export function clearCurrentChapter() {
  return removeRaw([currentChapterKey]);
}

export async function writeChapterPack(
  chapterId: string,
  text: string,
  shouldReplace: (previous: string | null) => boolean,
): Promise<boolean> {
  const key = keyPrefix + chapterId;
  for (;;) {
    const previous = await getRaw(key);
    if (!shouldReplace(previous)) return false;
    if (await compareAndPutRaw(key, previous, text)) {
      unavailableMedia.delete(chapterId);
      return true;
    }
  }
}

export async function removeChapterPack(chapterId: string) {
  unavailableMedia.add(chapterId);
  try {
    const directory = new Directory(Paths.cache, chapterMediaRoot, chapterId);
    if (directory.exists) directory.delete();
    await removeRaw([keyPrefix + chapterId]);
  } catch (error) {
    unavailableMedia.delete(chapterId);
    throw error;
  }
}

export async function clearChapterPacks() {
  const keys = (await keysRaw()).filter((key) => key.startsWith(keyPrefix));
  const media = new Directory(Paths.cache, chapterMediaRoot);
  if (media.exists) media.delete();
  await removeRaw([...keys, currentChapterKey, 'lq_installed_course_pack_v1']);
  for (const key of keys) unavailableMedia.add(key.slice(keyPrefix.length));
}

const extensions = new Map([
  ['audio/mpeg', 'mp3'],
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

export async function chapterMediaUri(
  chapterId: string,
  mimeType: string,
  dataBase64: string,
  digest?: string,
) {
  if (unavailableMedia.has(chapterId))
    throw new Error('Descarga el capítulo para usar sus recursos.');
  const extension = extensions.get(mimeType);
  if (!extension) throw new Error('Este formato de archivo no es compatible.');

  const directory = new Directory(Paths.cache, chapterMediaRoot, chapterId);
  directory.create({ idempotent: true, intermediates: true });
  const name = `${sha256Hex(dataBase64)}.${extension}`;
  const file = new File(directory, name);
  const padding = dataBase64.endsWith('==') ? 2 : Number(dataBase64.endsWith('='));
  const size = (dataBase64.length / 4) * 3 - padding;
  if (file.exists) {
    if (file.size === size && (!digest || sha256Hex(file.bytesSync()) === digest)) return file.uri;
    file.delete();
  }

  const temporary = new File(directory, `${name}.pending`);
  try {
    temporary.write(dataBase64, { encoding: 'base64' });
    if (digest && sha256Hex(temporary.bytesSync()) !== digest)
      throw new Error('El archivo de audio está dañado.');
    temporary.rename(name);
  } catch (error) {
    try {
      if (temporary.exists) temporary.delete();
    } catch {
      // The next playback attempt can replace the temporary file.
      // El siguiente intento de reproducción puede reemplazar el archivo temporal.
    }
    throw error;
  }
  return file.uri;
}
