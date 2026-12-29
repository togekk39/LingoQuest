import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import {
  CHAPTER_CATALOG_FILE,
  PRODUCTION_VOICE_PROFILE_VERSION,
  assessmentVoiceKey,
  chapterCatalogSchema,
  chapterMaterialRevision,
  chapterReferenceRevision,
  findVoiceAsset,
  npcVoiceKey,
  parseChapterPack,
  parseVoicePackManifest,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
  voicePackFiles,
  type ChapterMedia,
  type ChapterPack,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import sourceLisbonAudio from '../content/media/lisbon/index.json';
import registry from '../content/voice/profiles.v1.json';
import { getVoiceCharacterId, getVoiceProfile } from '../content/voice/registry';
import { checkSplitVoicePack } from './chapter-voice-packs';
import {
  matchProductionVoice,
  originalCourse,
  pronunciationContext,
  requestedPurpose,
  voiceRequirements,
  type VoiceRequirement,
} from './audit-voice-requirements';

const root = new URL('../apps/mobile/public/chapter-packs/', import.meta.url);
const docs = new URL('../docs/', import.meta.url);
const priorCatalogFile = 'catalog-v16.json';
const coreRpg = [
  'home',
  'mexico',
  'colombia',
  'peru',
  'brazil',
  'chile',
  'miami',
  'new-york',
  'toronto',
  'london',
  'paris',
  'rome',
  'cairo',
  'singapore',
  'tokyo',
  'australia',
  'new-zealand',
  'kenya',
  'south-africa',
  'antarctica',
];
const hash = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const neural = new Set(['piper', 'piper-tts', 'kokoro', 'kokoro-onnx']);
const file = (relative: string) => new URL(relative, root);
const priorPiperModel =
  'en_US-ljspeech-medium@3dfb4b759d8be032a4903a9538d128b0fda2a06ab1de6cbc2d93a97e2dd83dba';

type Asset = {
  id: string;
  engine: string;
  modelVersion: string;
  accent: string;
  profileId?: string;
  characterId?: string;
  sha256: string;
  source: 'embedded' | 'voice-pack' | 'bundled';
};
type QualityReport = {
  profileVersion: string;
  model: (typeof registry.models)['kokoro-v1.0-int8'];
  quality: Record<
    string,
    {
      sha256: string;
      voiceProfileId: string;
      voiceId: string;
      normalizedText: string;
      phonemes: string;
      status: string;
      audio: {
        durationSeconds: number;
        peakDbfs: number;
        rmsDbfs: number;
        sampleRateHz: number;
        bitrate: string;
      };
    }
  >;
  exceptions: { chapterId: string; activityId: string; assetId: string; sha256: string }[];
};
type Catalog = Awaited<ReturnType<typeof loadCatalog>>;
type Status = ReturnType<typeof status>;
type AuditRow = {
  requirement: VoiceRequirement;
  characterId: string;
  profileId?: string;
  materialRevision: string;
  baseline: Status;
  current: Status;
  historical?: Status;
};

async function loadCatalog(name: string, verify: boolean) {
  const catalog = chapterCatalogSchema.parse(JSON.parse(await readFile(file(name), 'utf8')));
  const packs: Record<string, ChapterPack> = {};
  const manifests: Record<string, VoicePackManifest> = {};
  const loadedManifests = new Map<string, VoicePackManifest>();
  const checkedAssets = new Set<string>();
  for (const [id, entry] of Object.entries(catalog.chapters)) {
    const body = await readFile(file(`${entry.revision}/${id}.json`));
    assert.equal(body.byteLength, entry.sizeBytes, `Chapter byte count changed: ${id}`);
    assert.equal(hash(body), entry.sha256, `Chapter digest changed: ${id}`);
    const pack = parseChapterPack(body.toString('utf8'), id);
    packs[id] = pack;
    if (!entry.voicePack) continue;
    const path = voiceManifestPath(entry.voicePack);
    const manifest =
      loadedManifests.get(path) ??
      parseVoicePackManifest(await readFile(file(path), 'utf8'), entry.voicePack);
    loadedManifests.set(path, manifest);
    if (pack.voicePack)
      assert.equal(pack.voicePack.id, manifest.id, `Chapter voice index differs: ${id}`);
    assert.ok(
      manifest.compatibleChapters[id]?.includes(pack.revision),
      `Chapter incompatible: ${id}`,
    );
    for (const key of pack.voicePack?.audioKeys ?? [])
      assert.ok(
        Object.hasOwn(manifest.aliases[id] ?? {}, key),
        `Missing asset alias: ${id}/${key}`,
      );
    manifests[id] = manifest;
    if (verify && manifest.chunks) {
      await checkSplitVoicePack(root, pack, entry.voicePack);
    } else if (verify) {
      for (const asset of voicePackFiles(manifest).values()) {
        if (checkedAssets.has(asset.sha256)) continue;
        checkedAssets.add(asset.sha256);
        assert.ok(
          verifyVoiceAsset(await readFile(file(voiceAssetPath(asset))), asset),
          `Missing or invalid asset: ${asset.sha256}`,
        );
      }
    }
  }
  return { catalog, packs, manifests };
}

async function assetSources() {
  const lisbon = new Set<string>();
  for (const filename of Object.values(sourceLisbonAudio))
    lisbon.add(
      hash(await readFile(new URL(`../content/media/lisbon/${filename}.mp3`, import.meta.url))),
    );

  const clips = await readFile(
    new URL('../apps/mobile/src/travel/audioClips.ts', import.meta.url),
    'utf8',
  );
  const imports = new Map(
    [...clips.matchAll(/import (\w+) from '\.\.\/\.\.\/assets\/travel\/([^']+\.mp3)'/g)].map(
      ([, name, filename]) => [name, filename],
    ),
  );
  const clipsByPhrase = new Map<string, Asset>();
  for (const [, key, name] of clips.matchAll(/^\s+('.*?'|".*?"|\w+):\s+(\w+),$/gm)) {
    const filename = imports.get(name);
    if (!filename) throw new Error(`Bundled voice mapping has no audio import: ${key}`);
    const sha256 = hash(
      await readFile(new URL(`../apps/mobile/assets/travel/${filename}`, import.meta.url)),
    );
    clipsByPhrase.set(key.replace(/^['"]|['"]$/g, ''), {
      id: filename,
      engine: 'flite',
      modelVersion: 'cmu_us_slt',
      accent: 'en-US',
      sha256,
      source: 'bundled',
    });
  }
  const recorded = new Set([...clipsByPhrase.values()].map(({ sha256 }) => sha256));
  const cached = new Map<ChapterMedia, string>();
  return {
    bundled: (phrase: string) => clipsByPhrase.get(phrase),
    embedded: (media: ChapterMedia, key: string): Asset => {
      let sha256 = cached.get(media);
      if (!sha256) {
        sha256 = hash(Buffer.from(media.dataBase64, 'base64'));
        cached.set(media, sha256);
      }
      const piper = key.startsWith('NPC reply: ');
      return {
        id: key,
        engine: piper
          ? 'piper'
          : lisbon.has(sha256)
            ? 'authored-unknown'
            : recorded.has(sha256)
              ? 'flite'
              : 'legacy-unknown',
        modelVersion: piper ? priorPiperModel : recorded.has(sha256) ? 'cmu_us_slt' : 'unknown',
        accent: 'en-US',
        profileId: piper ? 'legacy.piper.ljspeech' : undefined,
        sha256,
        source: 'embedded',
      };
    },
  };
}

function materialRevision(pack: ChapterPack, requirement: VoiceRequirement) {
  if (requirement.entry === 'StoryAdventure' && pack.story)
    return String(pack.story.adventure.revision);
  if (
    pack.story &&
    [
      'BandExit',
      'QuickReview',
      'TravelFlow',
      'TravelGuide',
      'TravelPlacementFlow',
      'TravelPronunciation',
    ].includes(requirement.entry)
  )
    return String(pack.story.chapter.revision);
  if (
    [
      'toronto',
      'london',
      'paris',
      'rome',
      'cairo',
      'singapore',
      'tokyo',
      'australia',
      'new-zealand',
      'kenya',
      'south-africa',
      'antarctica',
    ].includes(pack.chapterId) &&
    pack.story &&
    requirement.entry === 'LessonReference'
  )
    return String(pack.story.chapter.revision);
  if (requirement.activityId.startsWith('travel-card/'))
    return String(chapterReferenceRevision(pack));
  return originalCourse.manifest.version;
}

function status(
  revision: number,
  asset: Asset | undefined,
  assetFirst: boolean,
  canPlay: boolean,
  preferSystem: boolean,
) {
  return {
    revision,
    asset,
    assetFirst,
    canPlay,
    preferSystem,
    offline: canPlay && !preferSystem,
  };
}

function resolve(
  data: Catalog,
  requirement: VoiceRequirement,
  characterId: string,
  sources: Awaited<ReturnType<typeof assetSources>>,
  isBaseline: boolean,
  historical = false,
) {
  const { chapterId, text, purpose, context, priorPolicy, entry, category } = requirement;
  const pack = data.packs[chapterId];
  const manifest = data.manifests[chapterId];
  const dynamic = category === 'npc-reply';
  const assessment = purpose === 'assessment';
  const production = manifest?.profileVersion === PRODUCTION_VOICE_PROFILE_VERSION;
  const independent = !isBaseline && !!manifest;
  const recordingContext = production && !historical ? requirement.recordingContext : undefined;
  // A card dialogue can become a new listening task. It had no assessment key in the card-only edition.
  // Un diálogo de la tarjeta puede ser una nueva tarea auditiva. Antes no tenía clave de evaluación.
  const newListening =
    assessment &&
    requirement.recordingContext &&
    !pack.story &&
    pack.lesson.dialogue.some((line) => line.en === text) &&
    !Object.hasOwn(pack.audio, assessmentVoiceKey(text)) &&
    ![pack.lesson, ...pack.additionalLessons].some((card) => card.question.listening?.en === text);
  const key =
    assessment && independent && !recordingContext
      ? assessmentVoiceKey(text)
      : dynamic
        ? npcVoiceKey(text)
        : undefined;
  let asset: Asset | undefined;
  if (manifest && production) {
    const match = matchProductionVoice(manifest, requirement, historical);
    if (match) asset = { id: match.assetId, ...match.asset, source: 'voice-pack' };
  } else if (manifest) {
    const options = { phrase: text, key, assessment, purpose: requestedPurpose(requirement) };
    const match =
      findVoiceAsset(manifest, chapterId, {
        ...options,
        ...(!assessment && { characterId, context }),
      }) ??
      (!assessment && findVoiceAsset(manifest, chapterId, { ...options, purpose: undefined })) ??
      (dynamic && findVoiceAsset(manifest, chapterId, { phrase: text }));
    if (match) asset = { id: match.assetId, ...match.asset, source: 'voice-pack' };
  }
  if (!asset && !manifest && !newListening) {
    const legacyKey = key && Object.hasOwn(pack.audio, key) ? key : text;
    if (Object.hasOwn(pack.audio, legacyKey))
      asset = sources.embedded(pack.audio[legacyKey], legacyKey);
  }
  if (
    !asset &&
    !production &&
    chapterId === 'home' &&
    (!assessment || isBaseline) &&
    (isBaseline
      ? entry === 'StoryAdventure' ||
        entry === 'TravelFlow' ||
        entry === 'TravelPlacementFlow' ||
        entry === 'TravelGuide' ||
        entry === 'TravelPronunciation'
      : true)
  )
    asset = sources.bundled(text);
  const legacyLookupUnavailable =
    isBaseline && ['MissionsFlow', 'PronunciationFlow'].includes(entry);
  const reachable = !!asset && !legacyLookupUnavailable && priorPolicy !== 'text-only';
  const systemFirst =
    isBaseline &&
    (priorPolicy === 'system-first' ||
      (priorPolicy === 'npc-fixed' && !asset?.id.startsWith('NPC reply: ')));
  return status(pack.revision, asset, reachable && !systemFirst, reachable, systemFirst);
}

function totals(rows: AuditRow[], selector: 'baseline' | 'current') {
  const assets = rows.map((row) => row[selector]);
  const dynamic = rows.filter(({ requirement }) => requirement.category === 'npc-reply');
  const assessments = rows.filter(({ requirement }) => requirement.purpose === 'assessment');
  const make = (numerator: number, denominator = rows.length) => ({ numerator, denominator });
  return {
    required: rows.length,
    resourceCoverage: make(assets.filter(({ asset }) => !!asset).length),
    neuralCoverage: make(assets.filter(({ asset }) => !!asset && neural.has(asset.engine)).length),
    roleMatchedNeuralCoverage: make(
      rows.filter((row) => {
        const { asset } = row[selector];
        return (
          asset &&
          row.profileId &&
          neural.has(asset.engine) &&
          asset.characterId === row.characterId &&
          asset.profileId === row.profileId
        );
      }).length,
    ),
    defaultPackagedPlayback: make(assets.filter(({ assetFirst }) => assetFirst).length),
    dynamicPlayable: make(dynamic.filter((row) => row[selector].offline).length, dynamic.length),
    independentOfSystemTts: make(assets.filter(({ offline }) => offline).length),
    formalListeningCoverage: make(
      assessments.filter((row) => row[selector].assetFirst).length,
      assessments.length,
    ),
    approvedProductionOrHistorical: make(
      rows.filter((row) =>
        row.requirement.purpose === 'assessment' &&
        (selector === 'baseline' || !row.requirement.recordingContext)
          ? !!row.baseline.asset && row[selector].asset?.sha256 === row.baseline.asset.sha256
          : row[selector].asset?.engine === 'kokoro-onnx' &&
            row[selector].asset?.characterId === row.characterId &&
            row[selector].asset?.profileId === row.profileId,
      ).length,
    ),
    preservedHistoricalListening: assessments.filter(
      (row) =>
        !!row.baseline.asset &&
        (selector === 'current' ? (row.historical ?? row.current) : row.baseline).asset?.sha256 ===
          row.baseline.asset.sha256,
    ).length,
    legacySystemFirst: assets.filter(({ preferSystem }) => preferSystem).length,
    missing: assets.filter(({ asset }) => !asset).length,
  };
}

function by<T>(
  rows: readonly AuditRow[],
  field: (row: AuditRow) => string,
  fn: (group: AuditRow[]) => T,
) {
  const groups = new Map<string, AuditRow[]>();
  for (const row of rows) {
    const name = field(row);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(row);
  }
  return Object.fromEntries(
    [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, group]) => [key, fn(group)]),
  );
}

async function main() {
  const strict = process.argv.includes('--verify');
  const verify = strict || process.argv.includes('--verify-integrity');
  const isBaseline = process.argv.includes('--baseline');
  const requirementsOnly = process.argv.includes('--requirements');
  const stagingOptions = [
    { option: '--staged-antarctica=', chapterId: 'antarctica', priorCatalog: 'catalog-v56.json' },
    { option: '--staged-cape-town=', chapterId: 'south-africa', priorCatalog: 'catalog-v54.json' },
    { option: '--staged-nairobi=', chapterId: 'kenya', priorCatalog: 'catalog-v53.json' },
    { option: '--staged-wellington=', chapterId: 'new-zealand', priorCatalog: 'catalog-v51.json' },
    { option: '--staged-sydney=', chapterId: 'australia', priorCatalog: 'catalog-v40.json' },
    { option: '--staged-tokyo=', chapterId: 'tokyo', priorCatalog: 'catalog-v38.json' },
    { option: '--staged-singapore=', chapterId: 'singapore', priorCatalog: 'catalog-v36.json' },
    { option: '--staged-cairo=', chapterId: 'cairo', priorCatalog: 'catalog-v35.json' },
    { option: '--staged-istanbul=', chapterId: 'rome', priorCatalog: 'catalog-v33.json' },
    { option: '--staged-paris=', chapterId: 'paris', priorCatalog: 'catalog-v30.json' },
    { option: '--staged-london=', chapterId: 'london', priorCatalog: 'catalog-v28.json' },
    { option: '--staged-toronto=', chapterId: 'toronto', priorCatalog: 'catalog-v27.json' },
    { option: '--staged-miami=', chapterId: 'miami', priorCatalog: 'catalog-v20.json' },
    { option: '--staged-hong-kong=', chapterId: 'new-york', priorCatalog: 'catalog-v22.json' },
  ];
  const staged = stagingOptions.flatMap((entry) => {
    const flag = process.argv.find((arg) => arg.startsWith(entry.option));
    return flag ? [{ ...entry, corePath: flag.slice(entry.option.length) }] : [];
  });
  assert.ok(staged.length <= 1 && (!staged.length || (requirementsOnly && !verify && !isBaseline)));
  const [staging] = staged;
  const baseline = await loadCatalog(priorCatalogFile, false);
  const current = isBaseline
    ? baseline
    : await loadCatalog(staging?.priorCatalog ?? CHAPTER_CATALOG_FILE, verify);
  if (staging) {
    const { chapterId, corePath } = staging;
    const core = parseChapterPack(await readFile(corePath, 'utf8'), chapterId);
    assert.ok(core.story && core.revision > current.packs[chapterId].revision);
    current.packs[chapterId] = core;
  }
  const data = await assetSources();
  const requirements = voiceRequirements(current.packs).filter(
    ({ chapterId }) => !staging || chapterId === staging.chapterId,
  );
  const rows: AuditRow[] = requirements.map((requirement) => {
    const characterId = getVoiceCharacterId(
      requirement.chapterId,
      requirement.characterIdHint ?? requirement.speaker,
    );
    // The plaza kept the checkpoint ID when its full listening prompt became a single word.
    // La plaza conservó el identificador al cambiar la oración de escucha por una sola palabra.
    let original = requirement;
    if (requirement.chapterId === 'home' && requirement.activityId === 'travel_hello_recognize') {
      const prior = baseline.packs.home.story?.chapter.missions
        .find(({ id }) => id === 'hello')
        ?.steps.find(({ id }) => id === requirement.activityId);
      assert.ok(prior?.type === 'exercise' && typeof prior.audio === 'string');
      assert.equal(requirement.text, 'Hi');
      assert.equal(requirement.recordingContext, 'home/foundation-greetings-listen@voice-1');
      original = { ...requirement, text: prior.audio };
    }
    return {
      requirement,
      characterId,
      profileId: getVoiceProfile(characterId)?.voiceProfileId,
      materialRevision: materialRevision(current.packs[requirement.chapterId], requirement),
      baseline: resolve(baseline, original, characterId, data, true),
      current: resolve(current, requirement, characterId, data, isBaseline),
      historical: requirement.recordingContext
        ? resolve(current, original, characterId, data, isBaseline, true)
        : undefined,
    };
  });
  if (verify)
    for (const { requirement, baseline, current, historical } of rows) {
      if (requirement.purpose !== 'assessment' || !baseline.asset) continue;
      assert.equal(
        (historical ?? current).asset?.sha256,
        baseline.asset.sha256,
        `Historical assessment audio changed: ${requirement.chapterId}/${requirement.activityId}`,
      );
    }
  if (
    verify &&
    Object.values(current.manifests).some(
      (manifest) => manifest.profileVersion === PRODUCTION_VOICE_PROFILE_VERSION,
    )
  ) {
    const quality = JSON.parse(
      await readFile(new URL('PHASE_5D_VOICE_QUALITY.json', docs), 'utf8'),
    ) as QualityReport;
    assert.equal(quality.profileVersion, PRODUCTION_VOICE_PROFILE_VERSION);
    assert.deepEqual(quality.model, registry.models['kokoro-v1.0-int8']);
    const chapterQualityReports = {
      miami: 'MIAMI',
      'new-york': 'HONG_KONG',
      toronto: 'TORONTO',
      london: 'LONDON',
      paris: 'PARIS',
      rome: 'ISTANBUL',
      cairo: 'CAIRO',
      singapore: 'SINGAPORE',
      tokyo: 'TOKYO',
      australia: 'SYDNEY',
      'new-zealand': 'WELLINGTON',
      kenya: 'NAIROBI',
      'south-africa': 'CAPE_TOWN',
      antarctica: 'ANTARCTICA',
    };
    for (const [id, reportName, releasePhase] of [
      ...Object.entries(chapterQualityReports),
      ...((current.manifests.home?.revision ?? 0) >= 6 ? [['home', 'HOME']] : []),
      ...((current.manifests.home?.revision ?? 0) >= 9 ? [['home', 'HOME', '6C']] : []),
      ...((current.manifests.toronto?.revision ?? 0) >= 4
        ? [['toronto', 'TORONTO_ACCEPTANCE']]
        : []),
    ]) {
      if (
        !current.packs[id].story ||
        !(
          current.manifests[id]?.revision >=
          ([
            'toronto',
            'london',
            'paris',
            'rome',
            'cairo',
            'singapore',
            'tokyo',
            'australia',
            'new-zealand',
            'kenya',
            'south-africa',
            'antarctica',
          ].includes(id)
            ? 3
            : 4)
        )
      )
        continue;
      const phase = releasePhase ?? (id === 'home' ? '6B' : '5D');
      const chapterQuality = JSON.parse(
        await readFile(new URL(`PHASE_${phase}_${reportName}_VOICE_QUALITY.json`, docs), 'utf8'),
      ) as QualityReport;
      assert.equal(chapterQuality.profileVersion, quality.profileVersion);
      assert.deepEqual(chapterQuality.model, quality.model);
      for (const [assetId, clip] of Object.entries(chapterQuality.quality)) {
        if (quality.quality[assetId]) assert.deepEqual(clip, quality.quality[assetId]);
        quality.quality[assetId] = clip;
      }
    }
    const checked = new Set<string>();
    const historicalBytes = new Set(
      rows.flatMap(({ baseline }) => (baseline.asset ? [baseline.asset.sha256] : [])),
    );
    const historicalKey = (
      chapterId: string,
      activityId: string,
      assetId: string,
      sha256: string,
    ) => JSON.stringify([chapterId, activityId, assetId, sha256]);
    const historical = new Set(
      quality.exceptions.map((item) =>
        historicalKey(item.chapterId, item.activityId, item.assetId, item.sha256),
      ),
    );
    for (const {
      requirement,
      baseline,
      current: { asset },
      historical: previous,
      characterId,
    } of rows) {
      if (!asset) continue;
      if (requirement.purpose === 'assessment' && baseline.asset) {
        const original = previous?.asset ?? asset;
        const matching = historical.has(
          historicalKey(
            requirement.chapterId,
            requirement.activityId,
            original.id,
            original.sha256,
          ),
        );
        assert.ok(
          matching,
          `Missing historical exception: ${requirement.chapterId}/${requirement.activityId}`,
        );
        if (!requirement.recordingContext) continue;
      }
      if (checked.has(asset.id)) continue;
      const clip = quality.quality[asset.id];
      const profile = getVoiceProfile(characterId);
      assert.ok(
        clip && profile && 'approval' in profile,
        `Missing production provenance: ${asset.id}`,
      );
      assert.equal(clip.status, 'automated-verified');
      assert.equal(clip.sha256, asset.sha256);
      assert.ok(
        !historicalBytes.has(asset.sha256),
        `Historical bytes assigned a production profile: ${asset.id}`,
      );
      assert.equal(clip.voiceProfileId, profile.voiceProfileId);
      assert.equal(clip.voiceId, profile.voiceId);
      assert.ok(
        clip.normalizedText &&
          clip.phonemes &&
          clip.audio.sampleRateHz === 24000 &&
          clip.audio.bitrate === '48k' &&
          clip.audio.durationSeconds >= 0.12 &&
          clip.audio.durationSeconds <= 120 &&
          clip.audio.peakDbfs < 0 &&
          clip.audio.peakDbfs >= -32 &&
          clip.audio.rmsDbfs >= -45 &&
          clip.audio.rmsDbfs <= -8,
        `Invalid clip metrics: ${asset.id}`,
      );
      checked.add(asset.id);
    }
    assert.equal(
      historical.size,
      rows.filter(
        ({ requirement, baseline }) => requirement.purpose === 'assessment' && !!baseline.asset,
      ).length,
    );
  }
  if (requirementsOnly) {
    console.log(
      JSON.stringify(
        rows.map(({ requirement, characterId, materialRevision, baseline, current }) => ({
          chapterId: requirement.chapterId,
          activityId: requirement.activityId,
          characterId,
          context: requirement.context,
          recordingContext: requirement.recordingContext,
          text: requirement.text,
          purpose: requestedPurpose(requirement),
          entry: requirement.entry,
          category: requirement.category,
          materialRevision,
          pronunciationContext: pronunciationContext(requirement),
          previousAssetSha256: current.asset?.sha256,
          ...(requirement.purpose === 'assessment' && {
            historicalSha256: baseline.asset?.sha256,
            historicalEngine: baseline.asset?.engine,
            historicalModelVersion: baseline.asset?.modelVersion,
          }),
        })),
        null,
        2,
      ),
    );
    return;
  }
  const measures = (group: AuditRow[]) => ({
    baseline: totals(group, 'baseline'),
    current: totals(group, 'current'),
  });
  const rpgRows = rows.filter(({ requirement }) => coreRpg.includes(requirement.chapterId));
  const versionInfo = (catalog: Catalog) =>
    Object.fromEntries(
      Object.entries(catalog.catalog.chapters).map(([id, entry]) => {
        const manifest = catalog.manifests[id];
        return [
          id,
          {
            coreRevision: entry.revision,
            materialRevision: chapterMaterialRevision(catalog.packs[id]),
            coreBytes: entry.sizeBytes,
            embeddedClips: Object.keys(catalog.packs[id].audio).length,
            voiceAssets: Object.keys(manifest?.aliases[id] ?? {}).length,
            voiceAssetIdentities: manifest ? Object.keys(manifest.assets).length : 0,
            uniqueVoiceFiles: manifest ? voicePackFiles(manifest).size : 0,
            deliveryChunks: manifest?.chunks?.length ?? 0,
            totalDownloadBytes:
              entry.sizeBytes +
              (entry.voicePack ? entry.voicePack.sizeBytes + entry.voicePack.totalAssetBytes : 0),
            voicePack: entry.voicePack ?? null,
          },
        ];
      }),
    );
  const summary = {
    schemaVersion: 1,
    course: {
      version: originalCourse.manifest.version,
      lessons: Object.keys(originalCourse.payload.lessons).length,
      pronunciationDrills: originalCourse.payload.speechDrills.length,
      textOnlyChallengeItems: Object.values(originalCourse.payload.challengePools).flat().length,
    },
    baselineCatalog: priorCatalogFile,
    currentCatalog: isBaseline ? priorCatalogFile : CHAPTER_CATALOG_FILE,
    scope: {
      inventoryBasis: 'playback occurrences by material, entry point, speaker, and text',
      measuresAreStatic: true,
      boundedTeamCandidates: rows.filter(
        ({ requirement }) =>
          requirement.scope === 'bounded' && !['miami', 'new-york'].includes(requirement.chapterId),
      ).length,
      boundedPreparationCandidates: rows.filter(
        ({ requirement }) => requirement.scope === 'bounded' && requirement.chapterId === 'miami',
      ).length,
      boundedRouteCandidates: rows.filter(
        ({ requirement }) =>
          requirement.scope === 'bounded' && requirement.chapterId === 'new-york',
      ).length,
      teamEnumeration:
        'authored turns and state-dependent responses evaluated by the Team Scenario engine',
      planEnumeration:
        'authored turn inputs and finite supported semantic branches evaluated by the Plan Scenario engine',
      preparationEnumeration: 'finite replies authored for the Preparation Scenario engine',
      routeEnumeration:
        'finite replies resolved by the Route Scenario engine for each authored turn',
      exclusions: [
        'text-only passages and challenge items',
        'unbounded learner names and arbitrary text',
      ],
    },
    overall: measures(rows),
    rpg: measures(rpgRows),
    byChapter: by(rows, ({ requirement }) => requirement.chapterId, measures),
    byCategory: by(rows, ({ requirement }) => requirement.category, measures),
    byEntry: by(rows, ({ requirement }) => requirement.entry, measures),
    packs: { baseline: versionInfo(baseline), current: versionInfo(current) },
  };
  const fields = [
    'chapter_id',
    'material_revision',
    'activity_id',
    'entry',
    'category',
    'purpose',
    'formal_text',
    'speaker',
    'character_id',
    'assigned_profile_id',
    'context',
    'scope',
    'formal_assessment',
    'human_listening_required',
  ];
  const statusFields = [
    'revision',
    'asset_id',
    'engine',
    'model_version',
    'accent',
    'profile_id',
    'sha256',
    'source',
    'exists',
    'default_packaged',
    'packaged_playable',
    'system_first',
    'system_independent',
  ];
  const tab = [
    [
      ...fields,
      ...statusFields.map((field) => `baseline_${field}`),
      ...statusFields.map((field) => `current_${field}`),
    ],
    ...rows.map(
      ({ requirement: row, characterId, profileId, materialRevision, baseline, current }) => {
        const values = (state: Status) => [
          state.revision,
          state.asset?.id,
          state.asset?.engine,
          state.asset?.modelVersion,
          state.asset?.accent,
          state.asset?.profileId,
          state.asset?.sha256,
          state.asset?.source,
          !!state.asset,
          state.assetFirst,
          state.canPlay,
          state.preferSystem,
          state.offline,
        ];
        return [
          row.chapterId,
          materialRevision,
          row.activityId,
          row.entry,
          row.category,
          requestedPurpose(row),
          row.text,
          row.speaker,
          characterId,
          profileId,
          row.recordingContext ?? row.context,
          row.scope,
          row.purpose === 'assessment',
          true,
          ...values(baseline),
          ...values(current),
        ];
      },
    ),
  ].map((row) => row.map((value) => String(value ?? '').replace(/[\t\r\n]+/g, ' ')).join('\t'));
  const artifacts = {
    'PHASE_5D_VOICE_COVERAGE.json': `${JSON.stringify(summary, null, 2)}\n`,
    'PHASE_5D_VOICE_COVERAGE.tsv': `${tab.join('\n')}\n`,
  };
  for (const [name, content] of Object.entries(artifacts)) {
    const target = new URL(name, docs);
    if (verify)
      assert.equal(
        (await readFile(target, 'utf8')) === content,
        true,
        `Stale voice report: ${name}`,
      );
    else if (!isBaseline) await writeFile(target, content);
  }
  console.log(
    JSON.stringify(
      {
        catalog: summary.currentCatalog,
        overall: summary.overall,
        rpg: summary.rpg,
        requirements: rows.length,
      },
      null,
      2,
    ),
  );
  if (strict) {
    const failures = (['rpg', 'overall'] as const).flatMap((scope) => {
      const measure = summary[scope].current;
      return Object.entries({
        packaged: measure.resourceCoverage,
        approvedVoice: measure.approvedProductionOrHistorical,
        defaultPackaged: measure.defaultPackagedPlayback,
        dynamic: measure.dynamicPlayable,
        systemIndependent: measure.independentOfSystemTts,
        formalListening: measure.formalListeningCoverage,
      })
        .filter(([, { numerator, denominator }]) => numerator !== denominator)
        .map(([key, metric]) => [`${scope}.${key}`, metric] as const);
    });
    assert.equal(
      failures.length,
      0,
      `Voice release targets are incomplete / Las metas de voz están pendientes: ${failures
        .map(([key, { numerator, denominator }]) => `${key}=${numerator}/${denominator}`)
        .join(', ')}.`,
    );
  }
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
