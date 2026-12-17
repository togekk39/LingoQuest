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
import { singaporeStory } from './chapter-adventures';
import { beginFollowup, evaluateFollowup } from '../packages/offline-engine/src/followup';
import { corrections, guidanceCases } from '../packages/offline-engine/test/singapore-corrections';
import { checkGuidance } from '../packages/offline-engine/test/singapore-guidance';
import { contrasts } from '../packages/offline-engine/test/singapore-probes';
import { assessTimeline } from '../packages/offline-engine/src/timeline-assessment';
import type {
  TravelExerciseStep,
  TravelChapter,
} from '../packages/offline-engine/src/travel-content';
import { judgeAnswer } from '@lingoquest/contracts';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const packs = 'apps/mobile/public/chapter-packs/';
const catalog = (n: number) => JSON.parse(read(packs + 'catalog-v' + n + '.json')).chapters;
const { singapore: old, ...before } = catalog(36),
  { singapore: reviewed, ...snapshot } = catalog(37),
  { singapore: current, ...after } = catalog(38);
assert.deepEqual(snapshot, after);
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
const prior = parseChapterPack(checked('6/singapore.json', old).toString(), 'singapore');
const previousPack = parseChapterPack(
  checked('7/singapore.json', reviewed).toString(),
  'singapore',
);
const pack = parseChapterPack(checked('8/singapore.json', current).toString(), 'singapore');
assert.equal(pack.referenceRevision, 6);
for (const key of ['lesson', 'unit', 'additionalLessons'] as const)
  assert.deepEqual(pack[key], prior[key]);
const story = pack.story!;
const chapter = story.chapter as unknown as TravelChapter;
const practice = story.practice as TravelExerciseStep[];
const lessons = story.supportingLessons!;
assert.equal(chapter.missions.length, 5);
assert.deepEqual(
  lessons.map((l) => [l.id, ...l.grammar!.prerequisiteSkillIds]),
  [
    [
      'lq-singapore-followup.duration',
      'lq-miami-experiences.ever:form',
      'lq-cusco-past.past-be:form',
      'lq-rome-problems.background:s',
    ],
    [
      'lq-singapore-followup.ongoing',
      'lq-singapore-followup.duration:form',
      'lq-rome-problems.background:form',
      'lq-salvador-actions.habit-now:form',
    ],
    [
      'lq-singapore-followup.checkback',
      'lq-singapore-followup.ongoing:s',
      'lq-cairo-instructions.relay:s',
      'lq-london-disruptions.confirm-info:s',
    ],
  ],
);
const facts = chapter.followup!;
assert.equal(facts.date, '2026-06-11');
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
for (const issue of [facts.throat, facts.head, facts.cough, facts.camera]) {
  const today = new Date(facts.date + 'T00:00:00Z').getUTCDay();
  assert.equal(issue.onset, days[today - issue.days]);
  assert.equal(issue.ongoing, true);
}
assert.equal(facts.head.days, 1);
assert.equal(facts.camera.days, 3);
assert.equal(facts.cough.days, 2);
assert.equal(facts.throat.days, 2);
assert.deepEqual(facts.update, { ...facts.original, place: 'east desk', source: 'Aisha · update' });
assert.deepEqual(facts.collection, {
  ...facts.service,
  place: 'studio',
  source: 'Support · update',
});
const audit = story.audit!;
const definitions = new Map(audit.definitions.map((d) => [d.id, d]));
const properNames = ['Sam', 'Luz', 'Noah', 'Aisha', 'Ana', 'Ben', 'Singapore', 'Tokyo'];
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
    chapterId: 'singapore',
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
  for (const kind of ['missing', 'late', 'meaning', 'form', 'example']) {
    const scenario = structuredClone(chapter),
      m = scenario.missions[index];
    const first = m.steps.findIndex((s) => s.type === 'teach'),
      teach = m.steps[first];
    assert.ok(teach.type === 'teach');
    if (kind === 'missing') m.steps.splice(first, 1);
    if (kind === 'late') m.steps.push(...m.steps.splice(first, 1));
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
  ...singaporeStory.chapter.missions.flatMap((m) =>
    m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
  ),
  ...singaporeStory.practice,
];
assert.equal(sha256Hex(canonicalStringify(all)), sha256Hex(canonicalStringify(source)));
assert.equal(main.filter((s) => s.followupTurn).length * 3, practice.length);
const words = (text: string) =>
  text
    .toLowerCase()
    .replaceAll('’', "'")
    .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
const exempt = new Set(properNames.flatMap((n) => [n.toLowerCase(), n.toLowerCase() + "'s"]));
for (const s of all) {
  const e = s.exercise;
  if (s.followupTurn && s.followupTurn in facts.accounts)
    assert.equal(
      e.passage ?? s.audio,
      facts.accounts[s.followupTurn as keyof typeof facts.accounts],
    );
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
      assert.equal(judgeAnswer(e, { text }), 'target', s.id + ' ' + text);
    for (const text of e.communicationOnly?.answers ?? [])
      assert.equal(judgeAnswer(e, { text }), 'communication_only', s.id + ' ' + text);
  }
}
function ledger(key: string, rows: unknown[][]) {
  const path = new URL('docs/PHASE_5D_SINGAPORE_VALIDATION.' + key + '.tsv', root);
  const body =
    rows
      .map((r) => r.map((v) => String(v ?? '').replace(/[\r\n\t]+/g, ' ')).join('\t'))
      .join('\n') + '\n';
  if (process.argv.includes('--verify'))
    assert.ok(readFileSync(path, 'utf8') === body, path.pathname);
  else writeFileSync(path, body);
}
const probes = contrasts();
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
  ],
];
for (const { name, text, relation, outcome, error } of probes) {
  const step = all.find((s) => s.id === 'singapore-' + name)!;
  assert.ok(step, name);
  const actual = assessTimeline(step, { text });
  assert.deepEqual([actual.outcome, actual.error], [outcome, error], name + ' ' + text);
  assert.deepEqual(
    assessTimeline(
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
    ]);
}
ledger('contrasts', rows);
checkGuidance(all);
const history = JSON.parse(read('packages/offline-engine/test/singapore-core7.json'));
const fixed: unknown[][] = [
  [
    'case_caso',
    'exercise_actividad',
    'stage_etapa',
    'original',
    'previous_anterior',
    'previous_error_anterior',
    'expected_esperado',
    'observed_observado',
    'dimensions_dimensiones',
    'transition_transicion',
    'test_prueba',
  ],
];
const suite = 'packages/offline-engine/test/singapore.test.ts';
assert.equal(history.length, corrections.length);
for (const study of [false, true]) {
  let saved: ReturnType<typeof beginFollowup> | undefined;
  for (const mission of chapter.missions) {
    let state = beginFollowup(facts, mission, saved, study);
    for (const step of mission.steps) {
      if (step.type !== 'exercise' || !step.followupTurn) continue;
      const e = step.exercise;
      for (const [i, [name, text, targetId, production]] of corrections.entries()) {
        if (step.id !== 'singapore-' + name) continue;
        const { event, attempt } = history[i];
        assert.equal(JSON.parse(attempt.fingerprint).answer.text, text);
        assert.equal(event.exerciseId, step.id);
        assert.deepEqual(
          [event.outcome, event.error],
          i < 5 ? ['context_mismatch', 'followup_material'] : ['ungradable', undefined],
        );
        const result = evaluateFollowup(facts, state, step, { text }, study);
        const h = result.state?.history.at(-1);
        assert.equal(h?.text, text);
        assert.equal(h?.turn, name);
        assert.equal(result.verdict.outcome, 'target');
        assert.deepEqual(
          result.verdict.targets,
          (production ? ['writing', 'grammar_production'] : ['writing']).map((dimension) => ({
            dimension,
            targetId,
          })),
        );
        fixed.push([
          i + 1,
          step.id,
          study ? 'study' : 'story',
          text,
          event.outcome,
          event.error,
          'target',
          result.verdict.outcome,
          dimensionsFrom(result.verdict.targets),
          [study ? 'snapshot' : 'story', h?.turn, h?.reply].filter(Boolean).join(' · '),
          suite + ' · Expanded submissions',
        ]);
      }
      const next = evaluateFollowup(
        facts,
        state,
        step,
        e.correctOptionId ? { optionId: e.correctOptionId } : { text: e.acceptedAnswers[0] },
        study,
      );
      assert.ok(next.state, step.id);
      state = next.state;
    }
    saved = state;
  }
}
function dimensionsFrom(targets?: ReadonlyArray<{ dimension: string; targetId: string }>) {
  return targets?.map((t) => t.dimension + ':' + t.targetId).join('|');
}
for (const [i, [name, oldHint, text, wrong, error]] of guidanceCases.entries()) {
  const step = practice.find((s) => s.id === 'singapore-' + name)!;
  const oldStep = (previousPack.story!.practice as TravelExerciseStep[]).find(
    (s) => s.id === step.id,
  )!;
  assert.ok(oldStep.hint?.includes(oldHint) && oldStep.exercise.feedbackEs.includes(oldHint));
  assert.equal(assessTimeline(oldStep, { text: wrong }).error, error);
  const actual = assessTimeline(step, { text });
  const expected =
    i === 0
      ? 'Usa started para indicar el inicio. Con Ben o he, usa has had y for para expresar cuánto tiempo lleva así.'
      : 'Usa have had con the cameras o they. Indica el día de inicio con since.';
  assert.equal(actual.outcome, 'target');
  assert.equal(step.hint, expected);
  fixed.push([
    11 + i,
    step.id,
    'later',
    oldStep.hint,
    'inconsistent / incoherente',
    error,
    expected,
    step.hint,
    dimensionsFrom(actual.targets),
    'review · ' + actual.outcome + ' · ' + text,
    suite + ' · Guidance',
  ]);
}
assert.equal(fixed.length - 1, 2 * corrections.length + guidanceCases.length);
ledger('corrections', [fixed[0], ...fixed.slice(1).sort((a, b) => Number(a[0]) - Number(b[0]))]);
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
    s.followupTurn ? 'main' : s.reviewMissionId ? s.id.split('-').at(-1) : 'practice',
    e.learning?.skill,
    dimensionsFrom(s.targets),
    s.situation,
    s.audio ?? e.passage,
    e.acceptedAnswers[0],
    s.storyReply?.line.en,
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
  reviewedVoice = manifest(reviewed),
  voice = manifest(current);
assert.deepEqual(reviewedVoice.compatibleChapters.singapore, [6, 7]);
assert.deepEqual(voice, {
  ...reviewedVoice,
  revision: 4,
  compatibleChapters: { singapore: [6, 7, 8] },
});
assert.deepEqual(voice.compatibleChapters.singapore, [6, 7, 8]);
for (const [id, asset] of Object.entries(priorVoice.assets))
  assert.deepEqual(voice.assets[id], asset);
for (const [key, id] of Object.entries(priorVoice.aliases.singapore))
  assert.equal(voice.aliases.singapore[key], id);
for (const chunk of priorVoice.chunks!)
  assert.ok(voice.chunks!.some((c) => c.sha256 === chunk.sha256));
for (const chunk of voice.chunks!) checked(voiceChunkPath(chunk), chunk);
const files = voicePackFiles(voice);
const previous = voicePackFiles(reviewedVoice);
const fromReference = voicePackFiles(priorVoice);
const existing = new Set<string>();
for (const entry of Object.values(before) as (typeof current)[])
  if (entry.voicePack) for (const sha of voicePackFiles(manifest(entry)).keys()) existing.add(sha);
const newFiles = [...files.values()].filter((a) => !previous.has(a.sha256));
const incremental = newFiles.reduce((n, a) => n + a.sizeBytes, 0);
const quality = JSON.parse(read('docs/PHASE_5D_SINGAPORE_VOICE_QUALITY.json')).quality;
const [header, ...data] = read('docs/PHASE_5D_VOICE_COVERAGE.tsv').trimEnd().split('\n');
const keys = header.split('\t');
const requests = data
  .filter((s) => s.startsWith('singapore\t'))
  .map((s) => Object.fromEntries(s.split('\t').map((v, i) => [keys[i], v])));
assert.equal(requests.length, 432);
assert.equal(requests.filter((r) => r.formal_assessment === 'true').length, 24);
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
// Compare pronunciation metadata with reviewed segments. Listening is a separate check.
// Compara los metadatos con segmentos revisados. La escucha se verifica por separado.
const segments = {
  since: 'sɪns',
  cough: 'kɔf',
  coughing: 'kɔfɪŋ',
  'sore throat': 'sɔːɹθɹoʊt',
  symptom: 'sɪmptəm',
  'follow-up': 'fɑːloʊʌp',
  recently: 'ɹiːsəntli',
  appointment: 'ɐpɔɪntmənt',
  equipment: 'ɪkwɪpmənt',
  recording: 'ɹᵻkɔːɹdɪŋ',
  'check-in': 'tʃɛkɪn',
  "I've had": 'aɪvhæd',
  "I've been": 'aɪvbɪn',
  "he's been": 'hiːzbɪn',
  'for two days': 'fɔːɹtuːdeɪz',
  'since Tuesday': 'sɪnstuːzdeɪ',
};
for (const [term, expected] of Object.entries(segments)) {
  const selected = requests.filter((r) =>
    r.formal_text.replaceAll('’', "'").toLowerCase().includes(term.toLowerCase()),
  );
  assert.ok(
    selected.some((r) =>
      quality[r.current_asset_id]?.phonemes.replace(/[ˈˌ ]/g, '').includes(expected),
    ),
    term,
  );
}
for (const [id, item] of Object.entries(voice.assets)) {
  const phonemes = quality[id]?.phonemes as string | undefined;
  if (phonemes && item.text.endsWith('?')) assert.ok(phonemes.endsWith('?'), id);
}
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
