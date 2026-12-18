import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  canonicalStringify,
  sha256Hex,
  parseChapterPack,
  parseVoicePackManifest,
  voicePackFiles,
  voiceAssetPath,
  voiceChunkPath,
  voiceManifestPath,
} from '@lingoquest/course-pack';
import { inspectAdventurePrerequisites } from './published-adventure-prerequisites';
import { inspectAdventureChallenges } from './published-adventure-challenges';
import { tokyoStory } from './chapter-adventures';
import { contrasts, composition, corrections } from '../packages/offline-engine/test/tokyo-probes';
import { assessGallery } from '../packages/offline-engine/src/gallery-assessment';
import type {
  TravelExerciseStep,
  TravelChapter,
} from '../packages/offline-engine/src/travel-content';
import { judgeAnswer } from '@lingoquest/contracts';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const packs = 'apps/mobile/public/chapter-packs/';
const catalog = (n: number) => JSON.parse(read(packs + 'catalog-v' + n + '.json')).chapters;

const { tokyo: old, ...before } = catalog(38),
  { tokyo: reviewed, ...middle } = catalog(39),
  { tokyo: current, ...after } = catalog(40);
assert.deepEqual(before, middle);
assert.deepEqual(before, after);
assert.deepEqual(
  [
    old.revision,
    old.voicePack.revision,
    reviewed.revision,
    reviewed.voicePack.revision,
    current.revision,
    current.voicePack.revision,
  ],
  [6, 2, 7, 3, 8, 4],
);
function checked(path: string, metadata: { sha256: string; sizeBytes: number }) {
  const bytes = readFileSync(new URL(packs + path, root));
  assert.equal(bytes.length, metadata.sizeBytes, path);
  assert.equal(sha256Hex(bytes), metadata.sha256, path);
  return bytes;
}
const prior = parseChapterPack(checked('6/tokyo.json', old).toString(), 'tokyo');
const original = parseChapterPack(checked('7/tokyo.json', reviewed).toString(), 'tokyo');
const pack = parseChapterPack(checked('8/tokyo.json', current).toString(), 'tokyo');
assert.deepEqual(pack.story!.chapter.exitForms, original.story!.chapter.exitForms);
assert.deepEqual(pack.story!.audit!.teaching, original.story!.audit!.teaching);
assert.equal(pack.referenceRevision, 6);
for (const key of ['lesson', 'unit', 'additionalLessons'] as const)
  assert.deepEqual(pack[key], prior[key]);
const story = pack.story!;
const chapter = story.chapter as unknown as TravelChapter;
const practice = story.practice as TravelExerciseStep[];
const lessons = story.supportingLessons!;

assert.equal(chapter.missions.length, 7);
const expected = [
  [
    'lq-tokyo-permission.permission',
    'lq-toronto-signup.rules:form',
    'lq-rome-problems.negotiate:s',
    'lq-cairo-instructions.unless:form',
  ],
  [
    'lq-tokyo-permission.preference',
    'lq-tokyo-permission.permission:s',
    'lq-paris-recommendations.recommend:form',
    'lq-london-disruptions.conditions:s',
  ],
  [
    'lq-tokyo-collaboration.summarize-project',
    'lq-cairo-instructions.adapt:l',
    'lq-paris-recommendations.recommend:r',
    'lq-rome-problems.followup:w',
  ],
  [
    'lq-tokyo-collaboration.handover',
    'lq-tokyo-collaboration.summarize-project:w',
    'lq-tokyo-permission.preference:s',
    'lq-rome-problems.followup:w',
    'lq-miami-experiences.ready:form',
  ],
  [
    'lq-tokyo-collaboration.b1-check',
    'lq-tokyo-collaboration.handover:s',
    'lq-singapore-followup.checkback:s',
    'lq-rome-problems.background:w',
    'lq-paris-recommendations.agree-view:s',
    'lq-london-disruptions.confirm-info:l',
  ],
];
assert.deepEqual(
  lessons.map((l) => [l.id, ...l.grammar!.prerequisiteSkillIds]),
  expected,
);
const audit = story.audit!;
const definitions = new Map(audit.definitions.map((d) => [d.id, d]));
const properNames = ['Sam', 'Luz', 'Eva', 'Haru', 'Tokyo', 'Sydney'];
const inspect = (chapter: TravelChapter) =>
  inspectAdventurePrerequisites({
    chapter,
    practice,
    audit,
    definitions,
    priorTeaching: new Set(),
    properNames,
    independentEntries: true,
    practiceMission: (s) => s.reviewMissionId,
  });
const report = inspect(chapter);
assert.deepEqual(report.issues, []);
assert.deepEqual(
  inspectAdventureChallenges({
    chapterId: 'tokyo',
    pools: story.challenges!,
    reviews: audit.challenges!,
    definitions,
    taught: report.taught,
    practice: report.independent,
    properNames,
  }).issues,
  [],
);
// Faults introduced here must invalidate each independent path.
// Cada modificación debe invalidar la ruta independiente correspondiente.
for (const [index] of chapter.missions.entries())
  for (const kind of [
    'missing',
    'late',
    'instruction',
    'vocabulary',
    'sense',
    'meaning',
    'form',
    'example',
  ]) {
    const scenario = structuredClone(chapter),
      m = scenario.missions[index];
    const first = m.steps.findIndex((s) => s.type === 'teach'),
      teach = m.steps[first];
    assert.ok(teach.type === 'teach');
    if (kind === 'missing') m.steps.splice(first, 1);
    if (kind === 'late') m.steps.push(...m.steps.splice(first, 1));
    if (kind === 'instruction') teach.text += ' Otro caso.';
    if (kind === 'vocabulary') m.vocabulary.splice(0, 1);
    if (kind === 'sense') m.vocabulary[0].es = 'Otro sentido';
    if (kind === 'example') teach.examples!.pop();
    if (kind === 'meaning') teach.examples![0].es = 'Otro significado';
    if (kind === 'form')
      teach.instruction!.references[0] = { ...teach.instruction!.references[0], form: 'other' };
    assert.ok(inspect(scenario).issues.length, index + ' ' + kind);
  }
const main = chapter.missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const all = [...main, ...practice];
const source = [
  ...tokyoStory.chapter.missions.flatMap((m) =>
    m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
  ),
  ...tokyoStory.practice,
];
assert.equal(sha256Hex(canonicalStringify(all)), sha256Hex(canonicalStringify(source)));
assert.equal(main.filter((s) => s.galleryTurn).length * 3, practice.length);
const words = (text: string) =>
  text
    .toLowerCase()
    .replaceAll('’', "'")
    .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
const exempt = new Set(properNames.flatMap((n) => [n.toLowerCase(), n.toLowerCase() + "'s"]));
for (const s of all) {
  const e = s.exercise;
  const inputs = words(
    [
      s.audio,
      e.passage,
      ...(e.options
        ? []
        : [
            ...e.acceptedAnswers,
            ...(e.messageFrames?.flat(2) ?? []),
            ...(e.communicationOnly?.answers ?? []),
          ]),
    ].join(' '),
  );
  const seen = new Set(words(s.requires!.map((r) => r.form).join(' ')));
  for (const word of inputs) assert.ok(seen.has(word) || exempt.has(word), s.id + ' ' + word);
  if (e.options)
    for (const choice of e.options)
      assert.equal(
        judgeAnswer(e, { optionId: choice.id }),
        choice.id === e.correctOptionId ? 'target' : 'incorrect',
      );
  else {
    for (const text of e.acceptedAnswers)
      assert.equal(
        judgeAnswer(e, { text }),
        e.ungradable ? 'ungradable' : 'target',
        s.id + ' ' + text,
      );
    for (const text of e.communicationOnly?.answers ?? [])
      assert.equal(judgeAnswer(e, { text }), 'communication_only', s.id + ' ' + text);
  }
}
function ledger(key: string, rows: unknown[][]) {
  const path = new URL(
    key === 'forms'
      ? 'docs/PHASE_5D_B1_EXIT_FORMS.tsv'
      : 'docs/PHASE_5D_TOKYO_VALIDATION.' + key + '.tsv',
    root,
  );
  const body =
    rows
      .map((r) => r.map((v) => String(v ?? '').replace(/[\r\n\t]+/g, ' ')).join('\t'))
      .join('\n') + '\n';
  if (process.argv.includes('--verify'))
    assert.ok(readFileSync(path, 'utf8') === body, path.pathname);
  else writeFileSync(path, body);
  return readFileSync(path, 'utf8')
    .trimEnd()
    .split('\n')
    .slice(1)
    .map((line) => line.split('\t'));
}
const probes = [...contrasts(), ...composition()];
const rows: unknown[][] = [
  [
    'exercise_actividad',
    'path_ruta',
    'contrast_contraste',
    'response_respuesta',
    'expected_esperado',
    'error',
    'observed_observado',
    'dimensions_dimensiones',
    'original_json',
    'targets_objetivos',
  ],
];
for (const { name, text, relation, outcome, error } of probes) {
  const step = all.find((s) => s.id === 'tokyo-' + name)!;
  assert.ok(step, name);
  const actual = assessGallery(step, { text });
  assert.deepEqual([actual.outcome, actual.error], [outcome, error], name + ' ' + text);
  assert.deepEqual(
    assessGallery(
      source.find((s) => s.id === step.id)!,
      { text },
    ),
    actual,
  );
  for (const path of step.reviewMissionId ? [name.split('-').at(-1)] : ['story', 'study'])
    rows.push([
      step.id,
      path,
      relation,
      text,
      outcome,
      error,
      actual.outcome,
      actual.targets?.map((t) => t.dimension).join(',') || '—',
      JSON.stringify(text),
      dimensionsFrom(actual.targets) || '—',
    ]);
}
const published = ledger('contrasts', rows);
assert.equal(published.length, rows.length - 1);
for (const [
  index,
  [id, , , , outcome, error, observed, dimensions, raw, targets],
] of published.entries()) {
  const text = JSON.parse(raw);
  assert.equal(text, rows[index + 1][3]);
  const actual = assessGallery(
    all.find((s) => s.id === id)!,
    { text },
  );
  assert.equal(actual.outcome, observed);
  assert.deepEqual(
    [
      actual.outcome,
      actual.error ?? '',
      actual.targets?.map((t) => t.dimension).join(',') || '—',
      dimensionsFrom(actual.targets) || '—',
    ],
    [outcome, error, dimensions, targets],
    id + ' ' + raw,
  );
}
const changes: unknown[][] = [
  [
    'exercise_actividad',
    'stage_etapa',
    'original_json',
    'prior_anterior',
    'diagnostic_diagnostico',
    'expected_esperado',
    'observed_observado',
    'error',
    'dimensions_dimensiones',
    'handover_traspaso',
    'test_prueba',
  ],
];
for (const [name, text, prior, diagnostic, expected, error, transition] of corrections) {
  const step = all.find((s) => s.id === 'tokyo-' + name)!;
  const v = assessGallery(step, { text });
  assert.deepEqual([v.outcome, v.error ?? ''], [expected, error]);
  changes.push([
    step.id,
    step.reviewMissionId ? 'confirm' : 'story|study',
    JSON.stringify(text),
    prior,
    diagnostic,
    expected,
    v.outcome,
    error,
    dimensionsFrom(v.targets),
    transition,
    'packages/offline-engine/test/tokyo.test.ts',
  ]);
}
for (const [i, row] of ledger('corrections', changes).entries())
  assert.equal(JSON.parse(row[2]), corrections[i][1]);
function dimensionsFrom(targets?: ReadonlyArray<{ dimension: string; targetId: string }>) {
  return targets?.map((t) => t.dimension + ':' + t.targetId).join('|');
}
const items: unknown[][] = [
  [
    'mission_mision',
    'step_paso',
    'lesson_leccion',
    'stage_etapa',
    'skill_habilidad',
    'targets_objetivos',
    'prompt_consigna',
    'input_fuente',
    'model_modelo',
    'reply_respuesta',
    'feedback_apoyo',
    'hint_pista',
    'alternative_alternativa',
    'dependencies_requisitos',
    'sha256',
  ],
];

function item(mission: string, s: TravelExerciseStep) {
  const e = s.exercise;
  items.push([
    mission,
    s.id,
    s.lessonId,
    s.exercise.ungradable
      ? 'journal'
      : s.galleryTurn
        ? 'main'
        : s.reviewMissionId
          ? s.id.split('-').at(-1)
          : 'practice',
    e.learning?.skill,
    dimensionsFrom(s.targets),
    s.situation,
    s.audio ?? e.passage,
    e.acceptedAnswers[0],
    s.storyReply?.line.en ?? s.storyReplies?.map((r) => r.line.en).join(' | '),
    e.feedbackEs,
    s.hint,
    e.communicationOnly?.feedbackEs,
    JSON.stringify(s.requires),
    audit.assessments[s.id],
  ]);
}
for (const m of chapter.missions) {
  for (const s of m.steps) {
    if (s.type === 'exercise') item(m.id, s);
    else
      items.push([
        m.id,
        s.id,
        s.type === 'teach' ? s.instruction?.lessonId : m.objectiveId,
        s.type,
        s.type === 'speak' ? 'speaking' : '',
        s.type === 'speak' ? s.learning?.conceptId : '',
        s.text,
        s.type === 'teach'
          ? s.examples?.map((e) => e.en).join(' | ')
          : s.type === 'dialogue'
            ? s.line?.en
            : '',
        s.type === 'speak' ? s.phrase : '',
        '',
        '',
        '',
        '',
        s.type === 'teach' ? JSON.stringify(s.instruction?.references) : '',
        audit.teaching[s.id] ?? sha256Hex(canonicalStringify(s)),
      ]);
  }
  for (const s of practice.filter((s) => s.reviewMissionId === m.id)) item(m.id, s);
}
for (const [mode, pool] of Object.entries(story.challenges!))
  for (const ex of pool) {
    const review = audit.challenges![ex.id];
    items.push([
      mode,
      ex.id,
      ex.skillId,
      'challenge',
      ex.learning?.skill,
      ex.dimension,
      ex.promptEs,
      ex.sentence ?? ex.passage,
      ex.acceptedAnswers[0],
      '',
      ex.feedbackEs,
      '',
      ex.communicationOnly?.feedbackEs,
      JSON.stringify(review.requires),
      review.digest,
    ]);
  }
ledger('items', items);
const manifest = (entry: typeof current) =>
  parseVoicePackManifest(read(packs + voiceManifestPath(entry.voicePack)), entry.voicePack);
const priorVoice = manifest(old),
  voice = manifest(current);
const v3 = manifest(reviewed);
assert.deepEqual(v3.compatibleChapters.tokyo, [6, 7]);
assert.deepEqual(voice, {
  ...v3,
  revision: 4,
  compatibleChapters: { ...v3.compatibleChapters, tokyo: [6, 7, 8] },
});
for (const [id, asset] of Object.entries(priorVoice.assets))
  assert.deepEqual(voice.assets[id], asset);
for (const [key, id] of Object.entries(priorVoice.aliases.tokyo))
  assert.equal(voice.aliases.tokyo[key], id);
for (const chunk of priorVoice.chunks!)
  assert.ok(voice.chunks!.some((c) => c.sha256 === chunk.sha256));
for (const chunk of voice.chunks!) checked(voiceChunkPath(chunk), chunk);
const files = voicePackFiles(voice);
const previous = voicePackFiles(v3);
const fromReference = voicePackFiles(priorVoice);
const existing = new Set<string>();
for (const entry of Object.values(before) as (typeof current)[])
  if (entry.voicePack) for (const sha of voicePackFiles(manifest(entry)).keys()) existing.add(sha);
const newFiles = [...files.values()].filter((a) => !previous.has(a.sha256));
const incremental = newFiles.reduce((n, a) => n + a.sizeBytes, 0);
const quality = JSON.parse(read('docs/PHASE_5D_TOKYO_VOICE_QUALITY.json')).quality;
const [header, ...data] = read('docs/PHASE_5D_VOICE_COVERAGE.tsv').trimEnd().split('\n');
const keys = header.split('\t');
const requests = data
  .filter((s) => s.startsWith('tokyo\t'))
  .map((s) => Object.fromEntries(s.split('\t').map((v, i) => [keys[i], v])));
assert.equal(requests.length, 590);
assert.equal(requests.filter((r) => r.formal_assessment === 'true').length, 50);
for (const r of requests) {
  assert.equal(r.current_system_independent, 'true');
  assert.equal(voice.assets[r.current_asset_id].sha256, r.current_sha256);
  assert.equal(voice.assets[r.current_asset_id].characterId, r.character_id);
}
const audio: unknown[][] = [
  [
    'identity_identidad',
    'profile_perfil',
    'purpose_uso',
    'english_ingles',
    'path_archivo',
    'phonemes_fonemas',
    'activities_actividades',
    'human_review_revision_humana',
  ],
];
for (const [id, asset] of Object.entries(voice.assets)) {
  const path = voiceAssetPath(asset);
  checked(path, asset);
  const q = quality[id];
  if (q) {
    assert.equal(q.sha256, asset.sha256);
    assert.equal(q.status, 'automated-verified');
    assert.ok(q.phonemes.length > 0);
  }
  const links = requests.filter((r) => r.current_asset_id === id);
  assert.ok(links.length > 0, id);
  audio.push([
    id,
    asset.profileId,
    asset.purpose,
    asset.text,
    packs + path,
    q?.phonemes ?? 'reused / reutilizado',
    links.map((r) => r.activity_id).join('|'),
    'pending / pendiente',
  ]);
}
ledger('voice', audio);

const sounds: Record<string, string> = {
  permission: 'mˈɪʃən',
  consent: 'sˈɛnt',
  exhibit: 'zˈɪb',
  exhibition: 'bˈɪʃən',
  comfortable: 'kˈʌm',
  'would rather': 'ɹˈæð',
  approval: 'pɹˈuːv',
  contributor: 'tɹˈɪb',
  outstanding: 'stˈænd',
  obstacle: 'ˈɑːbst',
  milestone: 'mˈaɪl',
  handover: 'hˈænd',
  revised: 'vˈaɪzd',
  constraint: 'stɹˈeɪnt',
  photograph: 'fˈoʊɾəɡɹ',
  photographer: 'fətˈɑːɡɹəfɚ',
  photography: 'fətˈɑːɡɹəfi',
  "I'd rather": 'aɪd ɹˈæð',
  'could you': 'kʊd ju',
  'would you': 'wʊd ju',
};
for (const [word, part] of Object.entries(sounds)) {
  const audio = Object.values(quality) as { normalizedText: string; phonemes: string }[];
  assert.ok(
    audio.some(
      (a) =>
        new RegExp('\\b' + word + '\\b', 'i').test(a.normalizedText) && a.phonemes.includes(part),
    ),
    word,
  );
}
const exitRows: unknown[][] = [
  [
    'form_formulario',
    'stage_etapa',
    'setting_situacion',
    'listening_words_palabras_audio',
    'reading_words_palabras_lectura',
    'listening_key_clave_escucha',
    'reading_key_clave_lectura',
    'critical_esenciales',
    'voice_sha256',
    'source_sha256',
    'interaction_interaccion',
    'explanation_explicacion',
    'writing_escritura',
    'mediation_mediacion',
    'partner_interlocutor',
  ],
];
const forms = story.chapter.exitForms!;
const gridKeys = ['1201/2010', '0210/1202', '2012/1201', '0121/2012', '2010/1201', '1020/2012'];
assert.equal(forms.length, 6);
assert.deepEqual(forms, tokyoStory.chapter.exitForms);
for (const [i, f] of forms.entries()) {
  assert.equal(f.stage, i < 3 ? 'initial' : 'delayed');
  const keys = [f.listening, f.information].map((a) => a.map((q) => q.correct).join(''));
  assert.equal(keys.join('/'), gridKeys[i], f.id);
  const recording = requests.filter(
    (r) => r.activity_id === f.id && r.formal_assessment === 'true',
  );
  assert.equal(recording.length, 1, f.id);
  assert.equal(recording[0].formal_text, f.audio);
  assert.ok(!all.some((s) => s.audio === f.audio || s.exercise.passage === f.reading));
  assert.ok(f.mediation);
  exitRows.push([
    f.id,
    f.stage,
    f.setting,
    words(f.audio).length,
    words(f.reading).length,
    ...keys,
    [f.listening, f.information].map((a) => a.map((q) => Number(q.critical)).join('')).join('/'),
    recording[0].current_sha256,
    sha256Hex(canonicalStringify(f)),
    ...[f.interaction, f.explanation, f.writing, f.mediation].map((t) => JSON.stringify(t)),
    f.partner,
  ]);
}
assert.equal(new Set(exitRows.slice(1).map((a) => a[8])).size, 6);
ledger('forms', exitRows);
const counts = (keys: string[]) =>
  Object.fromEntries([...new Set(keys)].map((k) => [k, keys.filter((s) => s === k).length]));
const skills = (exercises: TravelExerciseStep[]) => ({
  skills: counts(exercises.map((s) => s.exercise.learning!.skill)),
  targets: counts(exercises.flatMap((s) => s.targets!.map((t) => t.dimension))),
});
console.log(
  JSON.stringify(
    {
      teaching: counts(
        chapter.missions.flatMap((m) =>
          m.steps.flatMap((s) => (s.type === 'teach' ? [s.instruction!.lessonId] : [])),
        ),
      ),
      main: skills(main),
      practice: skills(practice),
      assessments: skills(all),
      probes: probes.length,
      unique: new Set(probes.map((p) => p.text)).size,
      relationships: rows.length - 1,
      outcomes: counts(probes.map((p) => p.outcome)),
      items: items.length - 1,
      requests: requests.length,
      identities: audio.length - 1,
      uniqueFiles: files.size,
      priorRecordings: previous.size,
      otherReused: newFiles.filter((a) => existing.has(a.sha256)).length,
      newRecordings: newFiles.filter((a) => !existing.has(a.sha256)).length,
      chunks: voice.chunks!.length,
      incremental,
      referenceUpgradeBytes:
        current.sizeBytes +
        current.voicePack.sizeBytes +
        [...files.values()].reduce(
          (n, a) => n + (fromReference.has(a.sha256) ? 0 : a.sizeBytes),
          0,
        ),
      upgradeBytes: current.sizeBytes + current.voicePack.sizeBytes + incremental,
    },
    null,
    2,
  ),
);
