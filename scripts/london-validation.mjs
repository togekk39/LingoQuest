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
const entry = JSON.parse(read(packs + 'catalog-v30.json')).chapters.london;
const body = read(packs + '8/london.json');
assert.equal(sha256Hex(body), entry.sha256);
const core = parseChapterPack(body, 'london');
const voices = parseVoicePackManifest(read(packs + 'voice/london/4.json'), entry.voicePack);
const prior = JSON.parse(read(packs + 'catalog-v29.json')).chapters.london;
const previousVoices = parseVoicePackManifest(read(packs + 'voice/london/3.json'), prior.voicePack);
for (const field of ['assets', 'chunks', 'aliases'])
  assert.deepEqual(voices[field], previousVoices[field]);
assert.deepEqual(voices.compatibleChapters.london, [6, 7, 8]);
const reportPath = 'docs/PHASE_5D_LONDON_VOICE_QUALITY.json';
const report = JSON.parse(read(reportPath));
for (const [id, review] of Object.entries(report.quality))
  assert.equal(voices.assets[id].sha256, review.sha256);
const assets = Object.values(voices.assets);
const reuse = {
  coreRevision: core.revision,
  voiceRevision: voices.revision,
  compatibleCores: voices.compatibleChapters.london,
  priorManifestSha256: prior.voicePack.sha256,
  manifestSha256: entry.voicePack.sha256,
  retainedIdentities: assets.length,
  retainedFiles: new Set(assets.map((a) => a.sha256)).size,
  retainedChunks: voices.chunks.length,
  newRecordings: 0,
  assetBytes: entry.voicePack.totalAssetBytes,
};
if (process.argv.includes('--verify')) assert.deepEqual(report.reuse, reuse);
else writeFileSync(new URL(reportPath, root), JSON.stringify({ ...report, reuse }, null, 2) + '\n');
const { chapter, practice, audit, supportingLessons: lessons, challenges, adventure } = core.story;
const formErrors = new Set([
  'indirect_order',
  'transport_verb',
  'transport_passive',
  'will_base',
  'transport_link',
]);
const mixed = chapter.missions
  .flatMap((m) => m.steps)
  .filter((step) => step.exercise?.transportForms);
assert.equal(mixed.length, 11);
for (const step of [...mixed, ...practice.filter((step) => step.exercise.transportForms)]) {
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
assert.equal([...links.values()].flat().length, 8);
const [header, ...lines] = read('docs/PHASE_5D_VOICE_COVERAGE.tsv').trimEnd().split('\n');
const fields = header.split('\t');
const voice = lines
  .filter((line) => line.startsWith('london\t'))
  .map((line) => {
    const row = line.split('\t');
    return Object.fromEntries(fields.map((key, i) => [key, row[i]]));
  });
assert.equal(voice.length, 193);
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
    'minutes_horarios',
    'error_repair_error_refuerzo',
    'help_ayuda',
    'npc_replies_respuestas',
    'voice_4_asset_ids_audios',
    'forms_variantes',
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
    for (const frame of ex.messageFrames ?? []) {
      for (const [index, alternatives] of frame.entries()) {
        for (const alternative of alternatives) {
          const text = frame
            .map((phrases, i) => (index === i ? alternative : phrases[0]))
            .join(' ');
          grading(ex, { text }, 'target');
        }
      }
    }
    negative.push(...Object.values(ex.learning?.errorAnswers ?? {}).flat());
    if (!negative.length) {
      const first = ex.acceptedAnswers[0];
      const changes = [
        [/\d\d:\d\d/, '23:59'],
        [/\bin case\b/, 'because'],
        [/\bbecause\b/i, 'in case'],
        [/when the train leaves/i, 'when does the train leave'],
        [/whether the south entrance is/i, 'whether is the south entrance'],
        [/which platform the train leaves/i, 'which platform does the train leave'],
        [/\bis closed\b/, 'are closed'],
        [/^is$/, 'are'],
        [/^leaves$/, 'leave'],
        [/^When$/, 'If'],
        [/^will$/, 'are'],
        [/^the train leaves$/, 'does the train leave'],
        [/^whether$/, 'what'],
        [/^the entrance is$/, 'is the entrance'],
      ];
      const change = changes.find(([re]) => re.test(first));
      assert.ok(change, ex.id);
      negative.push(first.replace(...change));
    }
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
    list(ex?.clockMinutes?.map(clockLabel)),
    list(ex?.learning?.errors),
    ex?.feedbackEs,
    list(replies?.map((r) => r.speaker + ' · ' + r.line.en)),
    list([...new Set(audio.map((r) => r.current_asset_id))]),
    ex?.transportForms ? JSON.stringify(ex.transportForms) : '',
    source.errorTargets ? JSON.stringify(source.errorTargets) : '',
    list(ex?.learning?.remediates),
    digest ?? sha256Hex(canonicalStringify(source)),
  ]);
}
record('london:6', 'published.london.card-1', 'reference / referencia', core.lesson, {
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
    const ref = audit.challenges[ex.id].requires.find((r) => r.id.startsWith('grammar.london.'));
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
const output = 'docs/PHASE_5D_LONDON_VALIDATION.items.tsv';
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
  voice.length,
  'voice requests / solicitudes de voz',
);
