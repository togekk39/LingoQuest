import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { tsImport } from 'tsx/esm/api';
const { canonicalStringify, sha256Hex, CHAPTER_CATALOG_FILE } = await tsImport(
  '@lingoquest/course-pack',
  import.meta.url,
);
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const packs = 'apps/mobile/public/chapter-packs/';
const catalog = JSON.parse(read(packs + CHAPTER_CATALOG_FILE));
const entry = catalog.chapters.toronto;
assert.equal(entry.revision, 8);
assert.equal(entry.voicePack.revision, 4);
const body8 = read(packs + '8/toronto.json');
assert.equal(sha256Hex(body8), entry.sha256);
const core = JSON.parse(body8);
const { chapter, practice, audit, supportingLessons: lessons, challenges, adventure } = core.story;
const coverage = read('docs/PHASE_5D_VOICE_COVERAGE.tsv')
  .trimEnd()
  .split('\n')
  .map((line) => line.split('\t'));
const columns = coverage.shift();
const voice = coverage
  .filter((r) => r[0] === 'toronto')
  .map((r) => Object.fromEntries(columns.map((k, i) => [k, r[i]])));
assert.equal(voice.length, 327);
assert.ok(
  voice.every((r) => r.current_packaged_playable === 'true' && r.current_sha256.length === 64),
);
const refs = (items = []) =>
  items.map((r) => r.id + (r.form ? '[' + r.form + ']' : '')).join(' | ');
const names = Object.fromEntries(
  lessons.map((lesson) => [lesson.id, lesson.grammar.prerequisiteSkillIds.join(' | ')]),
);
const rows = [
  [
    'path_ruta',
    'item_id',
    'stage_etapa',
    'objective_objetivo',
    'prerequisites_requisitos',
    'teaching_enseñanza',
    'context_contexto',
    'source_fuente',
    'target_and_dimension_objetivo_y_dimensión',
    'models_modelos',
    'variants_variantes',
    'reject_rechazar',
    'help_ayuda',
    'error_repair_error_refuerzo',
    'voice_4_asset_ids_audios',
    'clock_hours_horas',
    'communication_only_solo_comunicación',
    'answer_targets_objetivos_por_respuesta',
    'form_sha256_prueba',
    'sha256',
  ],
];
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function record({
  path,
  id,
  stage,
  objective = '',
  requires = [],
  prompt = '',
  source = '',
  dimension = '',
  model = '',
  count = '',
  reject = '',
  help = '',
  error = '',
  digest = '',
  key = id,
  clockHours = [],
  communication = [],
  groups = [],
  formDigest = '',
}) {
  const clips = voice
    .filter((r) => r.activity_id === key || r.activity_id.startsWith(key + '/'))
    .map((r) => r.current_asset_id);
  rows.push([
    path,
    id,
    stage,
    objective,
    names[objective] ?? '',
    refs(requires),
    prompt,
    source,
    dimension,
    model,
    count,
    reject,
    help,
    error,
    [...new Set(clips)].join(' | '),
    clockHours.map((h) => String(h).padStart(2, '0') + ':00').join(' / '),
    communication.join(' | '),
    groups
      .map((g) => g.targets.map((t) => t.dimension).join('+') + ' · ' + g.answers.join(' / '))
      .join(' | '),
    formDigest,
    digest,
  ]);
}
function item(path, step, objective, challenge = false) {
  const ex = step.exercise;
  const { id } = step;
  const key = ex?.learning?.conceptId ?? step.learning?.conceptId;
  const lesson =
    step.lessonId ??
    step.instruction?.lessonId ??
    lessons.find((l) => l.id === key)?.id ??
    objective;
  const review = audit.challenges[id];
  const digest = review?.digest ?? audit.assessments[id] ?? audit.teaching[id] ?? sha(step);
  const stage = challenge
    ? 'optional / opcional'
    : step.type === 'speak'
      ? 'self-check / autoevaluación'
      : ex?.learning?.guided
        ? 'guided / guiado'
        : id.endsWith('-confirm')
          ? 'confirmation / confirmación'
          : id.endsWith('-later')
            ? 'transfer / transferencia'
            : step.type;
  const reject =
    ex?.options?.filter((o) => o.id !== ex.correctOptionId).map((o) => o.text) ??
    Object.values(ex?.learning?.errorAnswers ?? {}).flat();
  const first = ex?.acceptedAnswers[0];
  if (!reject.length && first) {
    const pairs = [
      [/\bRoom [A-D]\b/, 'Room E'],
      [/T\d\d/, 'T99'],
      [/Sam/, 'Taylor'],
      [/Luz/, 'Taylor'],
      [/fee/, 'refund'],
      [/the receipt/, 'a refund'],
      [/\b(blue|red)\b/, (color) => (color === 'blue' ? 'red' : 'blue')],
      [/cannot/, 'can'],
      [/\bcan\b/, 'must'],
      [/because/, 'so'],
      [/\bhave to/, 'want to'],
      [/\bmeeting\b/, 'meet'],
      [/\bdo not/, 'must'],
      [/^are$/, 'is'],
      [/^is$/, 'are'],
      [/\bit\b/, 'them'],
      [/\bthem\b/, 'it'],
    ];
    const match = pairs.find(([pattern]) => pattern.test(first));
    if (match) reject.push(first.replace(...match));
  }
  const rejected = reject.filter((s) => !ex?.acceptedAnswers.includes(s));
  const stageTargets = step.targets?.map((t) => t.targetId + '[' + t.dimension + ']').join(' | ');
  const section = chapter.missions.find((m) => m.id === path);
  const terms = section?.vocabulary.filter((w) => step.vocabularyTerms?.includes(w.term)) ?? [];
  const teaching = step.instruction?.references;
  record({
    path,
    id,
    stage,
    objective: lesson,
    requires:
      review?.requires ??
      step.requires ??
      (teaching ? [...teaching, ...terms.flatMap((w) => w.teaches)] : []),
    prompt: ex?.promptEs ?? step.text,
    source: [
      step.line?.en,
      step.audio,
      ex?.passage,
      ex?.sentence,
      ...(step.examples ?? []).map((x) => x.en),
      ...(step.agreements ?? []).map((a) => JSON.stringify(a.record)),
    ]
      .filter(Boolean)
      .join(' | '),
    dimension:
      stageTargets ??
      (challenge ? key + '[' + ex.dimension + ']' : ex?.dimension) ??
      (step.type === 'speak' ? 'speaking / oral · practice / práctica' : 'exposure / exposición'),
    model: ex?.spelling
      ? 'Muñoz → M U N with a tilde O zed'
      : (ex?.acceptedAnswers.slice(0, 3).join(' | ') ?? step.phrase),
    count: ex?.spelling ? 'A–Z' : ex?.acceptedAnswers.length,
    reject: ex?.spelling ? 'M U Ñ O S' : rejected.slice(0, 4).join(' | '),
    help: ex?.feedbackEs,
    clockHours: ex?.clockHours,
    communication: ex?.communicationOnly?.answers,
    groups: step.answerEvidence,
    error: ex?.learning?.errors?.join(' | '),
    digest,
  });
}
record({
  path: 'toronto:6',
  id: 'published.toronto.card-1',
  stage: 'reference / referencia',
  prompt: core.lesson.title,
  source: core.lesson.objectiveEs,
  key: 'travel-card/0',
  digest: sha(core.lesson),
});
for (const mission of chapter.missions) {
  let objective = mission.objectiveId;
  for (const step of mission.steps) {
    if (step.id === 'toronto-shop') objective = mission.additionalObjectiveIds[0];
    item(mission.id, step, objective);
  }
  for (const [i, word] of mission.vocabulary.entries()) {
    const owner = mission.steps.find((s) => s.vocabularyTerms?.includes(word.term));
    record({
      path: mission.id,
      id: mission.id + '/word/' + (i + 1),
      stage: 'vocabulary / vocabulario',
      objective: owner.instruction.lessonId,
      requires: word.teaches,
      prompt: word.meaning,
      source: word.term,
      model: word.example.en,
      key: mission.id + '/vocabulary/' + word.term,
      digest: sha(word),
    });
  }
}
for (const step of practice) item(step.reviewMissionId, step, step.lessonId);
for (const [mode, exercises] of Object.entries(challenges))
  for (const exercise of exercises) {
    const { id } = exercise;
    const target = audit.challenges[id].requires.find((r) => r.id.startsWith('grammar.toronto.'));
    const objective = lessons.find((l) => l.grammar.skillId === target?.id)?.id;
    item(mode, { id, exercise }, objective, true);
  }
for (const d of adventure.dialogues)
  record({
    path: 'scene / escena',
    id: d.id,
    stage: 'dialogue / diálogo',
    prompt: d.text,
    source: d.line?.en,
    model: d.npcId,
    digest: sha(d),
  });
for (const stage of ['initial', 'delayed'])
  assert.equal(chapter.exitForms.filter((f) => f.stage === stage).length, 3);
for (const form of chapter.exitForms) {
  const { stage, ...taskBody } = form;
  const formDigest = sha256Hex(canonicalStringify(taskBody));
  const base = {
    path: form.id,
    formDigest,
    objective: 'lq-toronto-messages.a2-check',
    stage: stage === 'initial' ? 'initial / inicial' : 'delayed / diferida',
    requires: chapter.missions.flatMap((m) =>
      m.steps.filter((s) => s.type === 'teach').map((s) => ({ id: s.id })),
    ),
    key: form.id,
  };
  for (const mode of ['listening', 'information'])
    for (const [i, q] of form[mode].entries()) {
      record({
        ...base,
        id: form.id + '-' + mode + '-' + (i + 1),
        dimension: mode === 'listening' ? 'listening / escucha' : 'reading / lectura',
        prompt: q.prompt,
        source: mode === 'listening' ? form.audio : form.reading,
        model: q.options[q.correct],
        reject: q.options.filter((_, j) => j !== q.correct).join(' | '),
        error: q.critical ? 'critical / crítico' : '3/4',
        digest: sha(q),
      });
    }
  for (const task of ['interaction', 'explanation', 'writing'])
    record({
      ...base,
      id: form.id + '-' + task,
      dimension: task + ' · 2/1/1/1',
      prompt: form[task].prompt,
      source: form.brief,
      model: form[task].conditions.join(' | '),
      error: 'External observation required / Se requiere observación externa',
      digest: sha(form[task]),
    });
}
assert.equal(new Set(rows.slice(1).map((r) => r[1])).size, rows.length - 1);
const body =
  rows
    .map((row) =>
      row
        .map((value) =>
          String(value ?? '')
            .replace(/\s+/g, ' ')
            .trim(),
        )
        .join('\t'),
    )
    .join('\n') + '\n';
const output = 'docs/PHASE_5D_TORONTO_VALIDATION.items.tsv';
if (process.argv.includes('--verify')) assert.ok(read(output) === body, output);
else writeFileSync(join(root, output), body);
console.log(rows.length - 1, 'items / elementos');
