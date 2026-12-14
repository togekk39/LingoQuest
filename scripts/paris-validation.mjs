import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { tsImport } from 'tsx/esm/api';

const { judgeAnswer, clockLabel } = await tsImport('@lingoquest/contracts', import.meta.url);
const { canonicalStringify, sha256Hex, parseChapterPack, parseVoicePackManifest } = await tsImport(
  '@lingoquest/course-pack',
  import.meta.url,
);
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const packs = 'apps/mobile/public/chapter-packs/';
const entry = JSON.parse(read(packs + 'catalog-v32.json')).chapters.paris;
const body = read(packs + '8/paris.json');
assert.equal(sha256Hex(body), entry.sha256);
const core = parseChapterPack(body, 'paris');
const voices = parseVoicePackManifest(read(packs + 'voice/paris/4.json'), entry.voicePack);
const prior = JSON.parse(read(packs + 'catalog-v31.json')).chapters.paris;
const previousVoices = parseVoicePackManifest(read(packs + 'voice/paris/3.json'), prior.voicePack);
assert.deepEqual(voices.compatibleChapters.paris, [6, 7, 8]);
assert.deepEqual(previousVoices.compatibleChapters.paris, [6, 7]);
assert.equal(sha256Hex(read(packs + '7/paris.json')), prior.sha256);
assert.deepEqual(voices.assets, previousVoices.assets);
assert.deepEqual(voices.aliases, previousVoices.aliases);
assert.deepEqual(voices.chunks, previousVoices.chunks);
assert.equal(voices.chunks.length, 5);
assert.equal(Object.keys(voices.assets).length, 179);
assert.equal(entry.voicePack.totalAssetBytes, 3533472);
const original = parseChapterPack(read(packs + '6/paris.json'), 'paris');
assert.equal(core.referenceRevision, 6);
for (const key of ['lesson', 'additionalLessons', 'unit'])
  assert.deepEqual(original[key], core[key]);
for (const [id, item] of Object.entries(original.images)) assert.deepEqual(core.images[id], item);
for (const [id, asset] of Object.entries(previousVoices.assets))
  assert.deepEqual(voices.assets[id], asset);
for (const [key, id] of Object.entries(previousVoices.aliases.paris))
  assert.equal(voices.aliases.paris[key], id);
assert.deepEqual(voices.chunks.slice(0, previousVoices.chunks.length), previousVoices.chunks);
const catalog = (v) => JSON.parse(read(packs + 'catalog-v' + v + '.json')).chapters;
const before = catalog(31),
  after = catalog(32);
assert.equal(Object.keys(after).length, 20);
for (const id of Object.keys(before))
  if (id !== 'paris') assert.deepEqual(after[id], before[id], id);
const reportPath = 'docs/PHASE_5D_PARIS_VOICE_QUALITY.json';
const report = JSON.parse(read(reportPath));
for (const [id, review] of Object.entries(report.quality))
  assert.equal(voices.assets[id].sha256, review.sha256);
const assets = Object.values(previousVoices.assets);
const existingFiles = new Set(
  Object.values(before).flatMap(({ voicePack: pack }) => {
    if (!pack) return [];
    const manifest = JSON.parse(read(packs + 'voice/' + pack.id + '/' + pack.revision + '.json'));
    return Object.values(manifest.assets).map((asset) => asset.sha256);
  }),
);
const files = [...new Set(Object.values(voices.assets).map((asset) => asset.sha256))];
const reuse = {
  coreRevision: core.revision,
  voiceRevision: voices.revision,
  compatibleCores: voices.compatibleChapters.paris,
  priorManifestSha256: prior.voicePack.sha256,
  manifestSha256: entry.voicePack.sha256,
  retainedIdentities: assets.length,
  retainedFiles: new Set(assets.map((a) => a.sha256)).size,
  retainedChunks: previousVoices.chunks.length,
  distinctFiles: files.length,
  reusedFiles: files.filter((hash) => existingFiles.has(hash)).length,
  newRecordings: files.filter((hash) => !existingFiles.has(hash)).length,
  newIdentities: Object.keys(voices.assets).length - assets.length,
  retainedQualityRecords: Object.keys(report.quality).length,
  reusedFromOtherChapters: 0,
  playbackRequests: 229,
  formalListening: 20,
  assetBytes: entry.voicePack.totalAssetBytes,
};
assert.equal(reuse.distinctFiles, 178);
assert.equal(reuse.reusedFiles, 178);
assert.equal(reuse.newRecordings, 0);
assert.equal(reuse.newIdentities, 0);
if (process.argv.includes('--verify')) assert.deepEqual(report.reuse, reuse);
else writeFileSync(new URL(reportPath, root), JSON.stringify({ ...report, reuse }, null, 2) + '\n');
const { chapter, practice, audit, supportingLessons: lessons, challenges, adventure } = core.story;
const formErrors = new Set([
  'advice_base',
  'relative_pronoun',
  'relative_order',
  'relative_extra',
  'recommend_gerund',
  'worth_gerund',
  'visit_concession',
]);
const assessed = chapter.missions
  .flatMap((m) => m.steps)
  .filter((s) => s.exercise && !s.exercise.ungradable && !s.exercise.learning.guided);
assert.equal(assessed.length, 22);
for (const s of assessed) {
  const seen = new Set(s.exercise.acceptedAnswers);
  for (const stage of ['guided', 'confirm', 'later']) {
    const variant = practice.find((x) => x.id === s.id + '-' + stage);
    assert.ok(variant, s.id);
    assert.deepEqual(variant.exercise.learning.remediates, s.exercise.learning.errors);
    assert.equal(!!variant.exercise.learning.guided, stage === 'guided');
    for (const model of variant.exercise.acceptedAnswers) {
      assert.ok(!seen.has(model), s.id + ' repeated model / modelo repetido ' + model);
      seen.add(model);
    }
  }
}
const mixed = assessed.filter((s) => s.exercise.museumEnglish);
for (const step of [...mixed, ...practice.filter((step) => step.exercise.museumEnglish)]) {
  const e = step.exercise;
  assert.deepEqual(Object.keys(step.errorTargets).sort(), [...e.learning.errors].sort());
  for (const [error, targets] of Object.entries(step.errorTargets)) {
    const dimension = formErrors.has(error) ? 'grammar_production' : 'writing';
    assert.deepEqual(targets, [{ dimension, targetId: e.skillId }], step.id + ' ' + error);
    for (const stage of ['guided', 'confirm', 'later']) {
      assert.ok(
        practice.some(
          (candidate) =>
            candidate.id.endsWith('-' + stage) &&
            candidate.exercise.learning.remediates?.includes(error) &&
            candidate.errorTargets?.[error]?.some(
              (t) => t.targetId === e.skillId && t.dimension === dimension,
            ),
        ),
        step.id + ' ' + error + ' ' + stage,
      );
    }
  }
}
assert.equal(chapter.missions.length, 5);
assert.equal(chapter.exitForms, undefined);
const links = new Map(lessons.map((l) => [l.id, l.grammar.prerequisiteSkillIds]));
assert.equal(links.size, 3);
assert.equal([...links.values()].flat().length, 9);
const [header, ...lines] = read('docs/PHASE_5D_VOICE_COVERAGE.tsv').trimEnd().split('\n');
const fields = header.split('\t');
const voice = lines
  .filter((line) => line.startsWith('paris\t'))
  .map((line) => {
    const row = line.split('\t');
    return Object.fromEntries(fields.map((key, i) => [key, row[i]]));
  });
assert.equal(voice.length, 229);
assert.equal(voice.filter((r) => r.formal_assessment === 'true').length, 20);
const clips = new Set();
for (const row of voice) {
  assert.equal(row.current_packaged_playable, 'true');
  assert.equal(row.current_system_independent, 'true');
  assert.equal(voices.assets[row.current_asset_id].sha256, row.current_sha256);
}
const rows = [
  [
    'path_ruta',
    'item_id',
    'stage_etapa',
    'objective_objetivo',
    'prerequisites_requisitos',
    'teaching_enseñanza',
    'prompt_consigna',
    'source_fuente',
    'target_dimension_objetivo_dimensión',
    'models_modelos',
    'clause_choices_opciones_por_cláusula',
    'reject_rechazar',
    'communication_only_solo_comunicación',
    'context_mismatch_contexto_incorrecto',
    'minutes_horarios',
    'error_repair_error_refuerzo',
    'help_ayuda',
    'npc_replies_respuestas',
    'voice_4_asset_ids_audios',
    'forms_variantes',
    'reason_pairs_pares_de_motivos',
    'error_targets_objetivos_por_error',
    'remediates_refuerza',
    'sha256',
  ],
];
const list = (xs) => (xs ?? []).filter(Boolean).join(' | ');
let checks = 0;
function grading(ex, answer, outcome) {
  assert.equal(judgeAnswer(ex, answer), outcome, ex.id + ' ' + JSON.stringify(answer));
  checks++;
}
// Exercise every declared pair in each compatible frame, including alternative advice.
// Prueba cada par declarado en todas las secuencias compatibles, incluso los consejos alternativos.
let reasonContexts = 0;
for (const { exercise: ex } of [...mixed, ...practice]) {
  const pairs = ex.museumReasons;
  const paired = /^paris-(recommend|podcast)(-guided|-confirm|-later)?$|^paris-send$/.test(ex.id);
  assert.equal(!!pairs, paired, ex.id);
  if (!pairs) continue;
  const models = ex.messageFrames?.map((frame) => frame.map((slot) => slot[0]).join(' ')) ?? [
    ...ex.acceptedAnswers,
    ...(ex.communicationOnly?.answers ?? []),
  ];
  const used = new Set();
  for (const model of models) {
    const [lead, tail] = model.split(' because ');
    const suffix = tail.slice(tail.indexOf('.'));
    const outcome = judgeAnswer(ex, { text: model });
    assert.ok(outcome === 'target' || outcome === 'communication_only');
    const allowed = pairs.filter(({ activity, recipient }) =>
      lead.endsWith(
        recipient === 'students' ? 'to the ' + activity : activity + ' for ' + recipient,
      ),
    );
    assert.ok(allowed.length, model);
    for (const pair of allowed) {
      used.add(pair);
      const { first, second, shared } = pair;
      assert.notEqual(first.id, second.id);
      assert.notEqual(first.text, second.text);
      const reason = (a, b) =>
        lead +
        ' because ' +
        (shared ? shared + ' ' : '') +
        a.text +
        (b ? ' and ' + b.text : '') +
        suffix;
      grading(ex, { text: reason(first, second) }, outcome);
      grading(ex, { text: reason(second, first) }, outcome);
      for (const single of [first, second]) {
        grading(ex, { text: reason(single) }, 'incorrect');
        grading(ex, { text: reason(single, single) }, 'incorrect');
      }
      reasonContexts++;
    }
  }
  assert.equal(used.size, pairs.length, ex.id);
}
assert.ok(reasonContexts > 0);
function record(
  path,
  id,
  stage,
  source,
  { objective, references, prompt, text, targets, model, ex, replies, key = id, digest } = {},
) {
  const audio = voice.filter((r) => r.activity_id === key || r.activity_id.startsWith(key + '/'));
  for (const row of audio) clips.add(row.activity_id);
  const negative = [];
  if (ex?.options) {
    for (const option of ex.options) {
      const right = option.id === ex.correctOptionId;
      grading(ex, { optionId: option.id }, right ? 'target' : 'incorrect');
      if (!right) negative.push(option.text);
    }
  } else if (ex && !ex.ungradable) {
    for (const text of ex.acceptedAnswers) grading(ex, { text }, 'target');
    for (const text of ex.communicationOnly?.answers ?? [])
      grading(ex, { text }, 'communication_only');
    for (const [branch, frame] of (ex.messageFrames ?? []).entries()) {
      for (const [index, alternatives] of frame.entries()) {
        for (const alternative of alternatives) {
          const text = frame
            .map((phrases, i) => (index === i ? alternative : phrases[0]))
            .join(' ');
          grading(
            ex,
            { text },
            ex.id === 'paris-recommend' && branch >= 2 ? 'communication_only' : 'target',
          );
        }
      }
    }
    negative.push(...Object.values(ex.learning?.errorAnswers ?? {}).flat());
    if (!negative.length) {
      const first = ex.acceptedAnswers[0];
      const changes = [
        [/\d\d:\d\d/, '23:59'],
        [/\bworth visiting\b/i, 'worth to visit'],
        [/recommend (visiting|listening)/i, 'recommend to visit'],
        [/\bwho\b/i, 'which'],
        [/, which/, ', that'],
        [/\bthat\b/i, 'whoever'],
        [/\bshould visit\b/i, 'should visits'],
        [/^who$|^which$/, 'what'],
        [/^visiting$/, 'to visit'],
        [/^should$|^could$/, 'is'],
        [/^but$|^However$/, 'because'],
      ];
      const change = changes.find(([re]) => re.test(first));
      negative.push(change ? first.replace(...change) : first + ' I disagree.');
    }
    for (const text of ex.contextMismatch?.answers ?? []) grading(ex, { text }, 'context_mismatch');
    for (const text of negative) grading(ex, { text }, 'incorrect');
  } else if (ex) grading(ex, { text: ex.acceptedAnswers[0] }, 'ungradable');
  rows.push([
    path,
    id,
    stage,
    objective,
    list(links.get(objective)),
    list(references?.map((r) => r.id + (r.form ? ' [' + r.form + ']' : ''))),
    prompt,
    text,
    targets,
    model ?? list(ex?.acceptedAnswers),
    ex?.messageFrames ? JSON.stringify(ex.messageFrames) : '',
    list(negative),
    list(ex?.communicationOnly?.answers),
    list(ex?.contextMismatch?.answers),
    list(ex?.clockMinutes?.map(clockLabel)),
    list(ex?.learning?.errors),
    ex?.feedbackEs,
    list(replies?.map((r) => r.speaker + ' · ' + r.line.en)),
    list([...new Set(audio.map((r) => r.current_asset_id))]),
    ex?.museumEnglish ? JSON.stringify(ex.museumEnglish) : '',
    ex?.museumReasons ? JSON.stringify(ex.museumReasons) : '',
    source.errorTargets ? JSON.stringify(source.errorTargets) : '',
    list(ex?.learning?.remediates),
    digest ?? sha256Hex(canonicalStringify(source)),
  ]);
}
record('paris:6', 'published.paris.card-1', 'reference / referencia', core.lesson, {
  key: 'travel-card/0',
  prompt: core.lesson.title,
  text: core.lesson.objectiveEs,
  model: core.lesson.question.options[core.lesson.question.answerIndex],
});
for (const lesson of lessons) {
  record('B1', lesson.id, 'lesson / lección', lesson, {
    objective: lesson.id,
    text: lesson.grammar.explanationEs,
    model: list(lesson.grammar.examples.map((e) => e.en)),
    targets: lesson.grammar.skillId,
  });
  for (const ex of lesson.exercises)
    record(lesson.id, ex.id, 'practice / práctica', ex, {
      objective: lesson.id,
      ex,
      prompt: ex.promptEs,
      targets: ex.dimension,
    });
}
function stepRow(path, step, objective, mode) {
  const { id, exercise: ex } = step;
  const challenge = audit.challenges[id];
  const stage =
    mode ??
    (step.type === 'speak' || ex?.ungradable
      ? 'self-check / autoevaluación'
      : ex?.learning?.guided
        ? 'guided / guiado'
        : id.endsWith('-confirm')
          ? 'confirmation / confirmación'
          : id.endsWith('-later')
            ? 'transfer / transferencia'
            : step.type);
  const lesson = step.lessonId ?? step.instruction?.lessonId ?? objective;
  assert.ok(links.has(lesson), id);
  const targets = step.targets?.map((t) => t.targetId + '[' + t.dimension + ']') ?? [];
  record(path, id, stage, step, {
    objective: lesson,
    references: challenge?.requires ?? step.requires ?? step.instruction?.references,
    prompt: ex?.promptEs ?? step.text,
    text: list([
      step.line?.en,
      step.audio,
      ex?.passage,
      ex?.sentence,
      ...(step.examples ?? []).map((e) => e.en),
    ]),
    targets: ex?.ungradable
      ? 'self-check / autoevaluación'
      : list(targets) ||
        (challenge
          ? ex.learning.conceptId + '[' + (ex.passage ? 'reading' : ex.dimension) + ']'
          : step.type === 'speak'
            ? 'speaking practice / práctica oral'
            : 'exposure / exposición'),
    model: step.phrase,
    ex,
    replies: step.storyReplies ?? (step.storyReply ? [step.storyReply] : []),
    digest: challenge?.digest ?? audit.assessments[id] ?? audit.teaching[id],
  });
}
for (const m of chapter.missions) {
  for (const step of m.steps) stepRow(m.id, step, m.objectiveId);
  for (const [i, w] of m.vocabulary.entries()) {
    const owner = m.steps.find((s) => s.vocabularyTerms?.includes(w.term));
    record(m.id, m.id + '/word/' + (i + 1), 'vocabulary / vocabulario', w, {
      objective: owner.instruction.lessonId,
      references: w.teaches,
      prompt: w.meaning,
      text: w.term,
      model: w.example.en,
      key: m.id + '/vocabulary/' + w.term,
    });
  }
}
for (const s of practice) stepRow(s.reviewMissionId, s, s.lessonId);
for (const [mode, items] of Object.entries(challenges))
  for (const ex of items) {
    const ref = audit.challenges[ex.id].requires.find((r) => r.id.startsWith('grammar.paris.'));
    stepRow(
      mode,
      { exercise: ex, id: ex.id },
      lessons.find((l) => l.grammar.skillId === ref?.id)?.id,
      'optional / opcional',
    );
  }
for (const d of adventure.dialogues)
  record('scene / escena', d.id, 'dialogue / diálogo', d, {
    prompt: d.text,
    text: d.line?.en,
    model: d.npcId,
  });
for (const r of voice.filter((r) => r.activity_id.startsWith('repair/')))
  record('repair / apoyo', r.activity_id, 'phrase / frase', r.formal_text, { text: r.formal_text });
assert.deepEqual(
  voice.filter((r) => !clips.has(r.activity_id)).map((r) => r.activity_id),
  [],
);
assert.equal(new Set(rows.slice(1).map((r) => r[1])).size, rows.length - 1);
const output = 'docs/PHASE_5D_PARIS_VALIDATION.items.tsv';
const tsv =
  rows
    .map((row) =>
      row
        .map((v) =>
          String(v ?? '')
            .replace(/\s+/g, ' ')
            .trim(),
        )
        .join('\t'),
    )
    .join('\n') + '\n';
if (process.argv.includes('--verify')) assert.ok(read(output) === tsv, output);
else writeFileSync(new URL(output, root), tsv);
console.log(
  rows.length - 1,
  'items / elementos,',
  checks,
  'grading checks / pruebas de calificación,',
  reasonContexts,
  'reason pairs in context / pares de motivos en contexto',
  voice.length,
  'voice requests / solicitudes de voz',
);
