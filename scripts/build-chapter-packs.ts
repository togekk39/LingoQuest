import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { route } from '@lingoquest/offline-engine';
import { chapter, travelPracticeSteps } from '../packages/offline-engine/src/travel-content';
import { travelStepVocabulary } from '../packages/offline-engine/src/travel-vocabulary';
import {
  rpgAssessmentDigest,
  rpgTeachingDigest,
} from '../packages/offline-engine/src/learning-prerequisites';
import { rpgScenarioDigest } from '../packages/offline-engine/src/scenario';
import { westernChapterLessons } from '../content/source/chapter-lessons-west';
import { easternChapterLessons } from '../content/source/chapter-lessons-east';
import { adventureNpcPhrases, chapterAdventures, reviewedAdventure } from './chapter-adventures';
import bundled from '../apps/mobile/src/content/bundled-course.json';
import {
  CHAPTER_PACK_FORMAT,
  CHAPTER_PACK_SCHEMA_VERSION,
  CHAPTER_CATALOG_FILE,
  NPC_VOICE_PACK_REVISION,
  chapterReferenceRevision,
  npcVoiceKey,
  chapterCatalogSchema,
  chapterLessonPhrases,
  chapterMaterialRevision,
  parseChapterPack,
  parseVoicePackManifest,
  serializeChapterPack,
  voiceManifestPath,
  type ChapterCatalog,
  type ChapterLessonSource,
  type ChapterMedia,
  type ChapterPack,
  type CoursePayload,
} from '@lingoquest/course-pack';
import {
  loadAuthoredChapterAudio,
  loadChapterAudio,
  loadChapterImages,
  loadNpcVoice,
} from './chapter-media';
import {
  buildSplitVoicePack,
  checkSplitVoicePack,
  digest,
  writeImmutable,
} from './chapter-voice-packs';

const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const catalogPath = new URL(CHAPTER_CATALOG_FILE, root);
const catalogVersion = Number(/^catalog-v(\d+)\.json$/.exec(CHAPTER_CATALOG_FILE)?.[1]);
const catalogFile = (version: number) =>
  version === 1 ? 'catalog.json' : `catalog-v${version}.json`;
const splitVoiceCatalog = 17;
const splitVoiceChapters = new Set(['home', 'mexico', 'colombia', 'peru', 'brazil', 'chile']);
const course = bundled.payload as CoursePayload;
const source: Record<string, ChapterLessonSource> = {
  ...westernChapterLessons,
  ...easternChapterLessons,
};
const { units: courseUnits, lessons: courseLessons } = course;
const chapterPath = (revision: number, chapterId: string) =>
  new URL(`${revision}/${chapterId}.json`, root);

async function readChapter(revision: number, id: string) {
  return parseChapterPack(await readFile(chapterPath(revision, id), 'utf8'), id);
}

async function publishChapter(
  catalog: ChapterCatalog,
  pack: Omit<ChapterPack, 'sha256'>,
  voice?: Parameters<typeof buildSplitVoicePack>[2],
) {
  const { chapterId: id, revision } = pack;
  const split = voice && (await buildSplitVoicePack(root, pack, voice));
  const text = serializeChapterPack(split ? split.core : pack);
  parseChapterPack(text, id);
  await writeImmutable(chapterPath(revision, id), text);
  catalog.chapters[id] = {
    revision,
    sizeBytes: Buffer.byteLength(text),
    sha256: digest(text),
    ...(split && { voicePack: split.reference }),
  };
  console.log(`Built ${id} revision ${revision} (${Buffer.byteLength(text)} core bytes).`);
}

function checkReviewLedger(authored: NonNullable<ReturnType<typeof chapterAdventures.get>>) {
  const story = reviewedAdventure(authored.story);
  const scenarios = Object.fromEntries(
    story.chapter.missions.flatMap(({ scenario }) =>
      scenario ? [[scenario.id, rpgScenarioDigest(scenario)]] : [],
    ),
  );
  const teaching = Object.fromEntries(
    story.chapter.missions.flatMap((mission) =>
      mission.steps.flatMap((step) =>
        step.type === 'teach' && step.instruction
          ? [[step.id, rpgTeachingDigest(step, travelStepVocabulary(mission, step))]]
          : [],
      ),
    ),
  );
  const assessments = Object.fromEntries(
    [
      ...story.chapter.missions.flatMap(({ steps }) =>
        steps.filter((step) => step.type === 'exercise'),
      ),
      ...story.practice,
    ].map((step) => [step.id, rpgAssessmentDigest(step)]),
  );
  assert.deepEqual(
    teaching,
    story.audit.teaching,
    `Teaching review is stale for ${story.chapter.id}.`,
  );
  assert.deepEqual(
    assessments,
    story.audit.assessments,
    `Assessment review is stale for ${story.chapter.id}.`,
  );
  assert.deepEqual(
    scenarios,
    story.audit.scenarios ?? {},
    `Scenario review is stale for ${story.chapter.id}.`,
  );
}

function verifyMedia(media: ChapterMedia, name: string) {
  const bytes = Buffer.from(media.dataBase64, 'base64');
  const isValid = {
    'image/jpeg': () => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
    'image/png': () => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')),
    'image/webp': () =>
      bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
    'audio/mpeg': () =>
      bytes.toString('ascii', 0, 3) === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0),
  }[media.mimeType];
  if (bytes.length < 16 || !isValid())
    throw new Error(`Invalid ${media.mimeType} resource: ${name}`);
}

async function readCatalog(version: number): Promise<ChapterCatalog> {
  return chapterCatalogSchema.parse(
    JSON.parse(await readFile(new URL(catalogFile(version), root), 'utf8')),
  );
}

async function currentCatalog(verifyOnly: boolean, previous: ChapterCatalog) {
  try {
    return await readCatalog(catalogVersion);
  } catch (error) {
    if (verifyOnly || (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return structuredClone(previous);
  }
}

async function verifyCatalog(catalog: ChapterCatalog, checkAuthoredStory = true) {
  if (Object.keys(catalog.chapters).length !== route.length)
    throw new Error('The catalog must cover all route destinations.');
  const practice = [
    ...chapter.missions.flatMap(({ steps }) => steps.filter((step) => step.type === 'exercise')),
    ...travelPracticeSteps,
  ];
  for (const { id, audio, transcript } of practice) {
    if (transcript && transcript !== audio)
      throw new Error(`The transcript differs from the English audio source: ${id}.`);
  }
  for (const { id, unitId } of route) {
    const entry = catalog.chapters[id];
    if (!entry) throw new Error(`Missing catalog entry for ${id}.`);
    const text = await readFile(chapterPath(entry.revision, id), 'utf8');
    if (Buffer.byteLength(text) !== entry.sizeBytes || digest(text) !== entry.sha256)
      throw new Error(`Incorrect artifact bytes for ${id}.`);
    const pack = parseChapterPack(text, id);
    if (pack.revision !== entry.revision || pack.unit?.id !== unitId)
      throw new Error(`Incorrect revision or course unit for ${id}.`);
    assert.ok(!pack.voicePack || entry.voicePack, `${id}: missing voice pack reference`);
    const audio = entry.voicePack
      ? await checkSplitVoicePack(root, pack, entry.voicePack)
      : pack.audio;
    const authored = checkAuthoredStory ? chapterAdventures.get(id) : undefined;
    if (
      authored &&
      (!pack.story ||
        (!authored.productionVoice &&
          authored.phrases.some((phrase) => !Object.hasOwn(audio, phrase))))
    )
      throw new Error(`Missing story data or audio for ${id}.`);
    if (authored?.productionVoice)
      assert.ok(entry.voicePack, `${id}: missing production voice manifest`);
    if (
      authored &&
      !authored.productionVoice &&
      !authored.legacyNpcAudio &&
      entry.revision >= NPC_VOICE_PACK_REVISION
    )
      for (const phrase of adventureNpcPhrases(authored.story))
        if (!Object.hasOwn(audio, npcVoiceKey(phrase)))
          throw new Error(`Missing NPC voice for ${id}: ${phrase}`);
    for (const [key, media] of Object.entries(pack.images)) verifyMedia(media, `${id}/${key}`);
    for (const [text, media] of Object.entries(pack.audio)) verifyMedia(media, `${id}/${text}`);
  }
  console.log(`Verified ${route.length} chapter packs.`);
}

async function verifyVoiceOnlyRevisions(catalog: ChapterCatalog, previous: ChapterCatalog) {
  for (const id of chapterAdventures.keys()) {
    if (catalog.chapters[id].revision !== NPC_VOICE_PACK_REVISION) continue;
    const load = async (revision: number) =>
      parseChapterPack(await readFile(chapterPath(revision, id), 'utf8'), id);
    const {
      audio,
      revision: _revision,
      sha256: _digest,
      ...current
    } = await load(NPC_VOICE_PACK_REVISION);
    const {
      audio: oldAudio,
      revision: _oldRevision,
      sha256: _oldDigest,
      ...prior
    } = await load(previous.chapters[id].revision);
    assert.deepEqual(current, prior, `Voice revision changes chapter data for ${id}.`);
    for (const [phrase, clip] of Object.entries(oldAudio))
      assert.deepEqual(
        audio[phrase],
        clip,
        `Voice revision changes the original ${id} audio for ${phrase}.`,
      );
  }
}

async function verifySplitVoiceMigration(catalog: ChapterCatalog, previous: ChapterCatalog) {
  for (const [id, entry] of Object.entries(catalog.chapters)) {
    if (!splitVoiceChapters.has(id)) {
      assert.deepEqual(entry, previous.chapters[id], `${id}: catalog entry changed`);
      continue;
    }
    assert.ok(entry.voicePack, `${id}: split voice pack missing`);
    const current = await readChapter(entry.revision, id);
    const prior = await readChapter(previous.chapters[id].revision, id);
    const withoutVoice = ({
      revision: _revision,
      sha256: _sha256,
      voicePack: _voicePack,
      audio: _audio,
      ...core
    }: ChapterPack) => core;
    assert.deepEqual(withoutVoice(current), withoutVoice(prior), `${id}: core content changed`);
    assert.deepEqual(current.audio, {}, `${id}: core still embeds voice`);
    assert.equal(
      chapterMaterialRevision(current),
      chapterMaterialRevision(prior),
      `${id}: material revision changed`,
    );
    assert.deepEqual(
      await checkSplitVoicePack(root, current, entry.voicePack),
      prior.audio,
      `${id}: published audio bytes changed`,
    );
  }
}

async function verifyReferenceMaterial(pack: ChapterPack) {
  if (pack.referenceRevision === undefined) return;
  const prior = await readChapter(pack.referenceRevision, pack.chapterId);
  for (const key of ['lesson', 'additionalLessons', 'unit'] as const) {
    assert.deepEqual(pack[key], prior[key], `${pack.chapterId}: reference ${key} changed`);
  }
}

async function verifyVoiceCarryForward(
  id: string,
  previous: ChapterCatalog,
  current: ChapterCatalog,
) {
  const manifest = async (catalog: ChapterCatalog) => {
    const reference = catalog.chapters[id].voicePack;
    assert.ok(reference);
    return parseVoicePackManifest(
      await readFile(new URL(voiceManifestPath(reference), root), 'utf8'),
      reference,
    );
  };
  const [before, after] = await Promise.all([manifest(previous), manifest(current)]);
  const { revision: oldRevision, compatibleChapters: oldCompatibility, ...oldMedia } = before;
  const { revision, compatibleChapters, ...media } = after;
  assert.ok(revision > oldRevision);
  assert.deepEqual(compatibleChapters, {
    ...oldCompatibility,
    [id]: [...oldCompatibility[id], current.chapters[id].revision],
  });
  if (id === 'home' && current.chapters.home.revision === 26) {
    for (const [key, prior] of Object.entries(oldMedia.assets))
      assert.deepEqual(media.assets[key], prior, key);
    for (const [key, prior] of Object.entries(oldMedia.aliases.home))
      assert.equal(media.aliases.home[key], prior, key);
    for (const chunk of oldMedia.chunks ?? [])
      assert.ok(media.chunks?.some((entry) => entry.sha256 === chunk.sha256));
    return;
  }
  const newExample =
    id === 'australia' && current.chapters[id].revision === 29
      ? {
          clip: 'We would like to invite all twelve students to the workshop.',
          character: 'narrator',
        }
      : id === 'home' && current.chapters[id].revision === 24
        ? { clip: 'Nice to meet you.', character: 'sam' }
        : undefined;
  if (newExample) {
    // Verify the entire prior payload after accounting for the one new teaching recording.
    // Verifica todo el contenido anterior después de apartar la única grabación didáctica nueva.
    const { clip, character } = newExample;
    const key = media.aliases[id][clip];
    const asset = media.assets[key];
    assert.equal(asset.text, clip);
    assert.equal(asset.characterId, character);
    assert.equal(asset.locale, 'en-US');
    assert.equal(asset.purpose, 'grammar-example');
    const chunk = media.chunks!.pop()!;
    assert.equal(chunk.sha256, asset.sha256);
    assert.equal(chunk.sizeBytes, asset.sizeBytes);
    delete media.assets[key];
    delete media.aliases[id][clip];
  }
  assert.deepEqual(media, oldMedia, `${id}: changed existing recordings or download chunks`);
}

async function buildProductionCore(id: string, revision: number, catalog: ChapterCatalog) {
  const authored = chapterAdventures.get(id);
  assert.ok(authored?.productionVoice, `${id}: no authored production-voice adventure`);
  checkReviewLedger(authored);
  const prior = catalog.chapters[id];
  assert.ok(revision > prior.revision, `${id}: choose a new core revision`);
  assert.ok(prior.voicePack, `${id}: missing prior voice pack`);
  const previous = await readChapter(prior.revision, id);
  const core: Omit<ChapterPack, 'sha256'> = {
    format: CHAPTER_PACK_FORMAT,
    schemaVersion: CHAPTER_PACK_SCHEMA_VERSION,
    revision,
    referenceRevision: chapterReferenceRevision(previous),
    chapterId: id,
    lesson: previous.lesson,
    additionalLessons: previous.additionalLessons,
    unit: previous.unit,
    story: authored.story as unknown as ChapterPack['story'],
    images: { ...previous.images, ...(await loadChapterImages(id)) },
    audio: {},
    voicePack: {
      id: prior.voicePack.id,
      materialRevision: revision,
      audioKeys: [
        ...new Set([...Object.keys(previous.audio), ...(previous.voicePack?.audioKeys ?? [])]),
      ].sort(),
    },
  };
  const text = serializeChapterPack(core);
  await verifyReferenceMaterial(parseChapterPack(text, id));
  await writeImmutable(chapterPath(revision, id), text);
  console.log(`Built ${id} core revision ${revision} (${Buffer.byteLength(text)} bytes).`);
}

async function main() {
  assert.ok(
    Number.isSafeInteger(catalogVersion) && catalogVersion >= splitVoiceCatalog,
    'Choose a numbered chapter catalog.',
  );
  const verifyOnly = process.argv.includes('--verify');
  const previousCatalog = await readCatalog(catalogVersion - 1);
  const catalog = await currentCatalog(verifyOnly, previousCatalog);
  if (verifyOnly) {
    await verifyCatalog(catalog);
    for (const { id } of route) {
      assert.ok(
        catalog.chapters[id].revision >= previousCatalog.chapters[id].revision,
        `Current catalog rolls back ${id}.`,
      );
      if (catalog.chapters[id].revision !== previousCatalog.chapters[id].revision)
        await verifyReferenceMaterial(await readChapter(catalog.chapters[id].revision, id));
    }
    let later = catalog;
    for (let version = catalogVersion - 1; version >= 1; version--) {
      const earlier = version === catalogVersion - 1 ? previousCatalog : await readCatalog(version);
      await verifyCatalog(earlier, false);
      if (version >= 20 && version <= 56) {
        const updated =
          version === 56
            ? 'antarctica'
            : version >= 54
              ? 'south-africa'
              : version === 53
                ? 'kenya'
                : version >= 51
                  ? 'new-zealand'
                  : version >= 40
                    ? 'australia'
                    : version >= 38
                      ? 'tokyo'
                      : version >= 36
                        ? 'singapore'
                        : version >= 34
                          ? 'cairo'
                          : version >= 32
                            ? 'rome'
                            : version >= 30
                              ? 'paris'
                              : version >= 28
                                ? 'london'
                                : version >= 26
                                  ? 'toronto'
                                  : version >= 22
                                    ? 'new-york'
                                    : 'miami';
        for (const { id } of route)
          if (id !== updated)
            assert.deepEqual(
              later.chapters[id],
              earlier.chapters[id],
              `${id}: changed in v${version + 1}`,
            );
      }
      if (version === 57 || version === 58 || version === 61 || version === 62) {
        for (const { id } of route)
          if (id !== 'home') assert.deepEqual(later.chapters[id], earlier.chapters[id], id);
        await verifyVoiceCarryForward('home', earlier, later);
      }
      if (version === 55) await verifyVoiceCarryForward('south-africa', earlier, later);
      if (version >= 41 && version <= 50)
        await verifyVoiceCarryForward('australia', earlier, later);
      if (version === 39) await verifyVoiceCarryForward('tokyo', earlier, later);
      if (version === 37) await verifyVoiceCarryForward('singapore', earlier, later);
      if (version === 21) await verifyVoiceCarryForward('miami', earlier, later);
      if (version >= 23 && version <= 25) await verifyVoiceCarryForward('new-york', earlier, later);
      if (version === 17) {
        for (const [id, entry] of Object.entries(later.chapters)) {
          const { voicePack, ...core } = entry;
          const { voicePack: _priorVoice, ...priorCore } = earlier.chapters[id];
          assert.deepEqual(core, priorCore, `${id}: production voice changed the core artifact`);
          assert.ok(voicePack && voicePack.revision === 2, `${id}: missing production voice`);
        }
      }
      if (version === splitVoiceCatalog - 1) await verifySplitVoiceMigration(later, earlier);
      if (version === 14) await verifyVoiceOnlyRevisions(later, earlier);
      later = earlier;
    }
    return;
  }
  if (
    catalogVersion > splitVoiceCatalog &&
    !process.argv.some((arg) => arg.startsWith('--chapter='))
  )
    throw new Error(
      'Use voices:publish to assemble the production catalog from verified neural renders.',
    );
  const requested = process.argv.find((arg) => arg.startsWith('--chapter='))?.slice(10);
  const targets = requested ? route.filter(({ id }) => id === requested) : route;
  const splitVoice = process.argv.includes('--split-voice');
  if (splitVoice && (catalogVersion !== splitVoiceCatalog || requested))
    throw new Error('Build the catalog v17 voice migration for all six adventures together.');
  const revision = Number(process.env.CHAPTER_PACK_REVISION ?? (splitVoice ? '22' : '1'));
  if (!targets.length || !Number.isInteger(revision) || revision < 1 || revision > 999999)
    throw new Error('Provide a route chapter ID and an integer revision between 1 and 999999.');
  if (process.argv.includes('--core-only')) {
    assert.ok(requested, 'Choose one chapter for a production core.');
    await buildProductionCore(requested, revision, previousCatalog);
    return;
  }
  const voiceRevision = Number(process.env.VOICE_PACK_REVISION ?? '1');
  if (!Number.isInteger(voiceRevision) || voiceRevision < 1 || voiceRevision > 999999)
    throw new Error('Provide an integer voice pack revision between 1 and 999999.');

  for (const { id, unitId } of targets) {
    const current = catalog.chapters[id];
    if (current && revision < current.revision)
      throw new Error(`Revision ${revision} is older than the published revision for ${id}.`);
    if (splitVoice) {
      if (!splitVoiceChapters.has(id)) continue;
      const priorRevision = previousCatalog.chapters[id].revision;
      assert.ok(revision > priorRevision, `${id}: choose a new core revision`);
      const { sha256: _previousDigest, ...prior } = await readChapter(priorRevision, id);
      await publishChapter(
        catalog,
        { ...prior, revision },
        {
          revision: voiceRevision,
          materialRevision: chapterMaterialRevision(prior),
          compatibleCoreRevisions: [priorRevision, revision],
        },
      );
      continue;
    }
    const chapterSource = source[id];
    if (!chapterSource) throw new Error(`Missing authored lessons for ${id}.`);
    const [lesson, ...additionalLessons] = Array.isArray(chapterSource)
      ? chapterSource
      : [chapterSource];
    const unitSource = unitId ? courseUnits.find(({ id }) => id === unitId) : undefined;
    if (unitId && !unitSource) throw new Error(`Missing course unit ${unitId}.`);
    const unit = unitSource && {
      id: unitSource.id,
      titleEs: unitSource.titleEs,
      lessons: unitSource.lessons.map(({ id }) => courseLessons[id]),
    };
    const authored = chapterAdventures.get(id);
    if (authored) checkReviewLedger(authored);
    const phrases = [
      ...new Set([
        ...chapterLessonPhrases([lesson, ...additionalLessons], unit?.lessons),
        ...(authored?.phrases ?? []),
      ]),
    ];
    const previous = parseChapterPack(
      await readFile(
        chapterPath(current?.revision ?? previousCatalog.chapters[id].revision, id),
        'utf8',
      ),
      id,
    );
    const previousAudio = current.voicePack
      ? await checkSplitVoicePack(root, previous, current.voicePack)
      : previous.audio;
    const reusable = { ...previousAudio };
    for (const otherId of authored?.reuseAudioFrom ?? []) {
      const entry = catalog.chapters[otherId];
      const other = parseChapterPack(
        await readFile(chapterPath(entry.revision, otherId), 'utf8'),
        otherId,
      );
      const otherAudio = entry.voicePack
        ? await checkSplitVoicePack(root, other, entry.voicePack)
        : other.audio;
      for (const phrase of phrases)
        if (Object.hasOwn(otherAudio, phrase)) reusable[phrase] ??= otherAudio[phrase];
    }
    Object.assign(reusable, await loadAuthoredChapterAudio(id, phrases));
    const newPhrases = phrases.filter((phrase) => !Object.hasOwn(reusable, phrase));
    const generated = await loadChapterAudio(newPhrases);
    const audio = Object.fromEntries(
      phrases.map((phrase) => [phrase, reusable[phrase] ?? generated[phrase]]),
    );
    if (authored && !authored.legacyNpcAudio && revision >= NPC_VOICE_PACK_REVISION) {
      const npcPhrases = adventureNpcPhrases(authored.story);
      const rendered = await loadNpcVoice(
        npcPhrases.filter((phrase) => !Object.hasOwn(previousAudio, npcVoiceKey(phrase))),
      );
      for (const phrase of npcPhrases) {
        const key = npcVoiceKey(phrase);
        audio[key] = previousAudio[key] ?? rendered[key];
      }
    }
    if (id === 'home' || (authored && revision === NPC_VOICE_PACK_REVISION))
      for (const [phrase, clip] of Object.entries(previousAudio)) audio[phrase] ??= clip;
    await publishChapter(
      catalog,
      {
        format: CHAPTER_PACK_FORMAT,
        schemaVersion: CHAPTER_PACK_SCHEMA_VERSION,
        revision,
        chapterId: id,
        lesson,
        additionalLessons,
        ...(unit && { unit }),
        ...(authored && { story: authored.story as unknown as ChapterPack['story'] }),
        images: await loadChapterImages(id),
        audio,
      },
      current.voicePack ? { revision: voiceRevision } : undefined,
    );
  }

  await verifyCatalog(catalog);
  if (catalogVersion === splitVoiceCatalog)
    await verifySplitVoiceMigration(catalog, previousCatalog);
  await writeImmutable(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
