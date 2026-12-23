import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { MAX_CHAPTER_PACK_BYTES, npcVoiceKey, type ChapterMedia } from '@lingoquest/course-pack';
import lisbonVoices from '../content/media/lisbon/index.json';

const run = promisify(execFile);
const mobileAssets = new URL('../apps/mobile/assets/', import.meta.url);
const chapterArt = new URL('../content/media/chapters/', import.meta.url);
const cityCovers = new Map([
  ['chile', 'lisbon'],
  ['new-york', 'hong-kong'],
  ['rome', 'istanbul'],
  ['australia', 'sydney'],
]);
const homeImages = {
  cover: 'travel/hometown.jpg',
  world: 'travel/world.png',
  atlas: 'journal/atlas.jpg',
  passport: 'journal/passport.jpg',
  expedition: 'journal/expedition.jpg',
  sam: 'journal/sam.jpg',
  plaza: 'journal/plaza.jpg',
  bus: 'journal/bus-stop.jpg',
  bag: 'journal/lost-bag.jpg',
  welcome: 'journal/welcome-desk.jpg',
  review: 'journal/review.jpg',
  writing: 'journal/writing.jpg',
  luz: 'journal/luz.jpg',
  'story-plaza': 'journal/story-plaza.jpg',
  'story-lost-property': 'journal/story-lost-property.jpg',
  'story-lost-property-after-pickup': 'journal/story-lost-property-after-pickup.jpg',
  'story-sam': 'journal/story-sam.png',
  'story-luz': 'journal/story-luz.png',
  'story-sam-portrait': 'journal/story-sam-portrait.png',
  'story-luz-portrait': 'journal/story-luz-portrait.png',
};
const storyImages = new Map<string, Record<string, URL>>([
  [
    'home',
    Object.fromEntries(
      Object.entries(homeImages).map(([id, file]) => [id, new URL(file, mobileAssets)]),
    ),
  ],
  [
    'mexico',
    {
      'mexico-reading-room': new URL('mexico-reading-room.jpg', chapterArt),
      'portrait-ines': new URL('mexico-ines.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
    },
  ],
  [
    'colombia',
    {
      'cartagena-market': new URL('cartagena-market.jpg', chapterArt),
      'cartagena-cafe': new URL('cartagena-cafe.jpg', chapterArt),
      'cartagena-seaside': new URL('cartagena-seaside.jpg', chapterArt),
      'portrait-mar': new URL('cartagena-mar.jpg', chapterArt),
      'portrait-alba': new URL('cartagena-alba.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'peru',
    {
      'cusco-plaza': new URL('cusco-plaza.jpg', chapterArt),
      'cusco-courtyard': new URL('cusco-courtyard.jpg', chapterArt),
      'cusco-market': new URL('cusco-market.jpg', chapterArt),
      'cusco-museum': new URL('cusco-museum.jpg', chapterArt),
      'portrait-nora': new URL('cusco-nora.jpg', chapterArt),
      'portrait-diego': new URL('cusco-diego.jpg', chapterArt),
      'portrait-ana': new URL('cusco-ana.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'chile',
    {
      'lisbon-center': new URL('lisbon-center.jpg', chapterArt),
      'lisbon-reading': new URL('lisbon-reading.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'miami',
    {
      'miami-photo-table': new URL('miami-photo-table.jpg', chapterArt),
      'miami-picnic': new URL('miami-picnic.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'australia',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'antarctica',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'south-africa',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'kenya',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'new-zealand',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'tokyo',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'singapore',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'cairo',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'rome',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'paris',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'london',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'toronto',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'new-york',
    {
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
  [
    'brazil',
    {
      'salvador-kitchen': new URL('salvador-kitchen.jpg', chapterArt),
      'salvador-display': new URL('salvador-display.jpg', chapterArt),
      'portrait-sam': new URL('journal/story-sam-portrait.png', mobileAssets),
      'portrait-luz': new URL('journal/story-luz-portrait.png', mobileAssets),
    },
  ],
]);

const recordedPhrases = new Map([
  ['Hi! My name is Sam.', 'line-1'],
  ["Hi! My name is Sam. What's your name?", 'sam-greeting'],
  ['This is Luz.', 'sam-introduces-luz'],
  ["Hello! I'm Luz. Welcome!", 'luz-welcome'],
  ['Nice to meet you, too!', 'luz-greeting-reply'],
  ["What's your name?", 'sam-asks-name'],
  ["It's nice to meet you.", 'sam-greeting-reply'],
  ['Can you help me find the bus stop?', 'sam-asks-for-directions'],
  ['Hi! I am Luz.', 'line-2'],
  ['My name is Luz.', 'line-3'],
  ['Where is the bus stop?', 'line-4'],
  ['bus stop', 'line-5'],
  ['park', 'line-6'],
  ["It's next to the park.", 'line-7'],
  ['My bag!', 'line-8'],
  ['My bag is blue.', 'line-9'],
  ['a blue bag', 'line-10'],
  ["It's red.", 'line-11'],
  ['Hi! I am', 'introduction-starter'],
  ['Nice to meet you! Can you help me find the bus stop?', 'sam-after-introduction'],
  ['Hi', 'word-1'],
  ['I am', 'word-2'],
  ['My name is', 'word-3'],
  ['next to', 'word-4'],
  ['bag', 'word-5'],
  ['blue', 'word-6'],
  ['red', 'word-7'],
]);

const letterNames: Readonly<Record<string, string>> = {
  A: 'ay',
  B: 'bee',
  C: 'see',
  D: 'dee',
  E: 'ee',
  F: 'eff',
  G: 'gee',
  H: 'aitch',
  I: 'eye',
  J: 'jay',
  K: 'kay',
  L: 'el',
  M: 'em',
  N: 'en',
  O: 'oh',
  P: 'pee',
  Q: 'cue',
  R: 'are',
  S: 'ess',
  T: 'tee',
  U: 'you',
  V: 'vee',
  W: 'double you',
  X: 'ex',
  Y: 'why',
  Z: 'zee',
};

async function readMedia(url: URL, mimeType: ChapterMedia['mimeType']): Promise<ChapterMedia> {
  return { mimeType, dataBase64: await readFile(url, 'base64') };
}

export async function loadChapterImages(chapterId: string): Promise<Record<string, ChapterMedia>> {
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(chapterId)) throw new Error(`Invalid chapter ID: ${chapterId}`);
  const cover = cityCovers.get(chapterId) ?? chapterId;
  const images = { cover: new URL(`${cover}.jpg`, chapterArt), ...storyImages.get(chapterId) };
  return Object.fromEntries(
    await Promise.all(
      Object.entries(images).map(async ([id, file]) => [
        id,
        await readMedia(file, file.pathname.endsWith('.png') ? 'image/png' : 'image/jpeg'),
      ]),
    ),
  );
}

function speechText(phrase: string) {
  const text = phrase
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .trim();
  if (Object.hasOwn(letterNames, text)) return letterNames[text];
  // Spell out isolated letter sequences while keeping natural dialogue and word audio unchanged.
  // Deletrea secuencias aisladas de letras sin cambiar el audio natural de diálogos ni palabras.
  const spelling = text.replace(/[.!?]$/, '');
  if (/^[A-Z](?:\s*[-–]\s*[A-Z])+$/.test(spelling))
    return spelling
      .split(/\s*[-–]\s*/)
      .map((letter) => letterNames[letter])
      .join(', ');
  // Disambiguate the taught commands for Flite without changing the learner-facing text.
  // Desambigua los comandos enseñados para Flite y conserva el texto visible.
  // Keep the local syllables and read currency codes letter by letter.
  // Conserva las sílabas locales y lee los códigos de moneda letra por letra.
  return text
    .replace(/^Read(?=[.!?]?$)/, 'Reed')
    .replace(/^Close(?=[.!?]?$)/, 'Cloze')
    .replace(/\bExcuse(?= me\b)/g, 'Excuze')
    .replace(/\bCartagena\b/gi, 'car-tah-hay-nah')
    .replace(/\bpatacones\b/gi, 'pah-tah-cone-ess')
    .replace(/\b(?:COP|USD|MTR)\b/g, (code) => [...code].join(' '))
    .replace(/[–—]/g, ', ')
    .replace(/\s*→\s*/g, ', ');
}

async function makeClip(phrase: string): Promise<ChapterMedia> {
  const recorded = recordedPhrases.get(phrase);
  if (recorded) return readMedia(new URL(`travel/${recorded}.mp3`, mobileAssets), 'audio/mpeg');

  const dir = await mkdtemp(join(tmpdir(), 'lingoquest-chapter-audio-'));
  try {
    await writeFile(join(dir, 'phrase.txt'), phrase);
    const { stdout } = await run(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-nostdin',
        '-f',
        'lavfi',
        '-i',
        'flite=textfile=phrase.txt:voice=slt',
        '-af',
        'apad=pad_dur=0.18',
        '-c:a',
        'libmp3lame',
        '-b:a',
        '32k',
        '-map_metadata',
        '-1',
        '-id3v2_version',
        '0',
        '-write_xing',
        '0',
        '-f',
        'mp3',
        'pipe:1',
      ],
      { cwd: dir, encoding: 'buffer', maxBuffer: 1024 * 1024 },
    );
    if (stdout.length === 0) throw new Error('FFmpeg produced an empty clip.');
    return { mimeType: 'audio/mpeg', dataBase64: stdout.toString('base64') };
  } catch (cause) {
    throw new Error(`Could not create local Flite audio for ${JSON.stringify(phrase)}.`, { cause });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const clips = new Map<string, Promise<ChapterMedia>>();

function loadClip(phrase: string) {
  const text = speechText(phrase);
  if (!text) throw new Error('Chapter audio requires a spoken phrase.');
  let clip = clips.get(text);
  if (!clip) {
    clip = makeClip(text).catch((error) => {
      clips.delete(text);
      throw error;
    });
    clips.set(text, clip);
  }
  return clip;
}

export async function loadAuthoredChapterAudio(chapterId: string, phrases: readonly string[]) {
  if (chapterId !== 'chile') return {};
  return Object.fromEntries(
    await Promise.all(
      Object.entries(lisbonVoices)
        .filter(([phrase]) => phrases.includes(phrase))
        .map(
          async ([phrase, name]) =>
            [
              phrase,
              await readMedia(
                new URL(`../content/media/lisbon/${name}.mp3`, import.meta.url),
                'audio/mpeg',
              ),
            ] as const,
        ),
    ),
  );
}

export async function loadChapterAudio(
  phrases: readonly string[],
): Promise<Record<string, ChapterMedia>> {
  const unique = [...new Set(phrases)];
  const entries: [string, ChapterMedia][] = [];
  for (let i = 0; i < unique.length; i += 6) {
    entries.push(
      ...(await Promise.all(
        unique
          .slice(i, i + 6)
          .map(async (phrase): Promise<[string, ChapterMedia]> => [phrase, await loadClip(phrase)]),
      )),
    );
  }
  return Object.fromEntries(entries);
}

export async function loadNpcVoice(
  phrases: readonly string[],
): Promise<Record<string, ChapterMedia>> {
  if (!phrases.length) return {};
  const model = process.env.NPC_VOICE_MODEL;
  if (!model)
    throw new Error(
      'Set NPC_VOICE_MODEL to the Piper LJSpeech model / Define NPC_VOICE_MODEL con el modelo LJSpeech de Piper.',
    );
  const dir = await mkdtemp(join(tmpdir(), 'lingoquest-npc-voice-'));
  try {
    const source = join(dir, 'phrases.json');
    await writeFile(source, JSON.stringify(phrases));
    const renderer = fileURLToPath(new URL('render-npc-voice.py', import.meta.url));
    const { stdout } = await run(
      process.env.NPC_VOICE_PYTHON ?? 'python3',
      [renderer, resolve(model), source],
      { encoding: 'utf8', maxBuffer: MAX_CHAPTER_PACK_BYTES },
    );
    const clips = JSON.parse(stdout) as Record<string, string>;
    return Object.fromEntries(
      phrases.map((phrase) => [
        npcVoiceKey(phrase),
        {
          mimeType: 'audio/mpeg',
          dataBase64: clips[phrase],
        },
      ]),
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
