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
const catalog = (v) => JSON.parse(read(packs + 'catalog-v' + v + '.json')).chapters;
const { assessLodging } = await tsImport(
  '../packages/offline-engine/src/lodging-assessment.ts',
  import.meta.url,
);
const baseline = catalog(32),
  before = catalog(33),
  after = catalog(34);
const entry = after.rome,
  prior = before.rome;
assert.equal(Object.keys(after).length, 20);
for (const id of Object.keys(before))
  if (id !== 'rome') {
    assert.deepEqual(before[id], baseline[id], id);
    assert.deepEqual(after[id], before[id], id);
  }
function verified(path, metadata) {
  const bytes = read(packs + path);
  assert.equal(sha256Hex(bytes), metadata.sha256);
  assert.equal(Buffer.byteLength(bytes), metadata.sizeBytes);
  return bytes;
}
const original = parseChapterPack(verified('19/rome.json', baseline.rome), 'rome');
const reviewed = parseChapterPack(verified('20/rome.json', prior), 'rome');
const core = parseChapterPack(verified('21/rome.json', entry), 'rome');
assert.equal(reviewed.referenceRevision, 19);
assert.deepEqual(reviewed.images, core.images);
assert.deepEqual(reviewed.story.chapter.lodging, core.story.chapter.lodging);
assert.deepEqual(
  reviewed.story.chapter.missions.map((m) => m.id),
  core.story.chapter.missions.map((m) => m.id),
);
for (const key of ['lesson', 'additionalLessons', 'unit'])
  assert.deepEqual(reviewed[key], core[key]);
const old = parseChapterPack(verified('6/rome.json', catalog(13).rome), 'rome');
assert.notDeepEqual(old.lesson, original.lesson);
assert.equal(core.referenceRevision, 19);
for (const key of ['lesson', 'additionalLessons', 'unit'])
  assert.deepEqual(original[key], core[key]);
for (const [id, image] of Object.entries(original.images)) assert.deepEqual(core.images[id], image);
const cardVoices = parseVoicePackManifest(
  verified('voice/rome/2.json', baseline.rome.voicePack),
  baseline.rome.voicePack,
);
const previousVoices = parseVoicePackManifest(
  verified('voice/rome/3.json', prior.voicePack),
  prior.voicePack,
);
const voices = parseVoicePackManifest(
  verified('voice/rome/4.json', entry.voicePack),
  entry.voicePack,
);
assert.deepEqual(previousVoices.compatibleChapters.rome, [19, 20]);
assert.deepEqual(voices.compatibleChapters.rome, [19, 20, 21]);
for (const [id, asset] of Object.entries(cardVoices.assets))
  assert.deepEqual(previousVoices.assets[id], asset);
for (const [key, id] of Object.entries(cardVoices.aliases.rome))
  assert.equal(previousVoices.aliases.rome[key], id);
assert.deepEqual(previousVoices.chunks.slice(0, cardVoices.chunks.length), cardVoices.chunks);
for (const [id, asset] of Object.entries(previousVoices.assets))
  assert.deepEqual(voices.assets[id], asset);
for (const [key, id] of Object.entries(previousVoices.aliases.rome))
  assert.equal(voices.aliases.rome[key], id);
assert.deepEqual(voices.chunks.slice(0, previousVoices.chunks.length), previousVoices.chunks);
const reportPath = 'docs/PHASE_5D_ISTANBUL_VOICE_QUALITY.json';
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
  compatibleCores: voices.compatibleChapters.rome,
  priorManifestSha256: prior.voicePack.sha256,
  manifestSha256: entry.voicePack.sha256,
  retainedIdentities: assets.length,
  retainedFiles: new Set(assets.map((a) => a.sha256)).size,
  retainedChunks: previousVoices.chunks.length,
  distinctFiles: files.length,
  reusedFiles: files.filter((hash) => existingFiles.has(hash)).length,
  newRecordings: files.filter((hash) => !existingFiles.has(hash)).length,
  newIdentities: Object.keys(voices.assets).length - assets.length,
  retainedQualityRecords: Object.keys(report.quality).filter((id) => previousVoices.assets[id])
    .length,
  verifiedQualityRecords: Object.keys(report.quality).length,
  reusedFromOtherChapters: files.filter((hash) => existingFiles.has(hash)).length - assets.length,
  playbackRequests: 319,
  formalListening: 24,
  assetBytes: entry.voicePack.totalAssetBytes,
};
assert.equal(reuse.retainedIdentities, 186);
assert.equal(reuse.retainedChunks, 5);
assert.equal(reuse.distinctFiles, 196);
assert.equal(reuse.newIdentities, 10);
assert.equal(reuse.newRecordings, 10);
assert.equal(reuse.retainedQualityRecords, 173);
assert.equal(reuse.verifiedQualityRecords, 183);
assert.equal(reuse.reusedFiles, 186);
assert.equal(voices.chunks.length, 6);
if (process.argv.includes('--verify')) assert.deepEqual(report.reuse, reuse);
else writeFileSync(new URL(reportPath, root), JSON.stringify({ ...report, reuse }, null, 2) + '\n');
const { chapter, practice, audit, supportingLessons: lessons, challenges, adventure } = core.story;
const formErrors = new Set([
  'past_be',
  'ongoing_form',
  'interruption_form',
  'time_clause',
  'indirect_order',
  'possible_request',
  'could_request',
  'room_condition',
  'cohesive_reference',
]);
const assessed = chapter.missions
  .flatMap((m) => m.steps)
  .filter((s) => s.exercise && !s.exercise.ungradable && !s.exercise.learning.guided);
assert.equal(assessed.length, 29);
for (const s of assessed) {
  const seen = new Set(s.exercise.acceptedAnswers);
  for (const stage of ['guided', 'confirm', 'later']) {
    const variant = practice.find((x) => x.id === s.id + '-' + stage);
    assert.ok(variant, s.id);
    assert.ok(variant.exercise.learning.remediates.length);
    assert.equal(!!variant.exercise.learning.guided, stage === 'guided');
    for (const model of variant.exercise.acceptedAnswers) {
      assert.ok(!seen.has(model), s.id + ' repeated model / modelo repetido ' + model);
      seen.add(model);
    }
  }
}
const mixed = assessed.filter((s) => s.exercise.lodgingEnglish);
for (const step of [...mixed, ...practice.filter((step) => step.exercise.lodgingEnglish)]) {
  const e = step.exercise;
  assert.deepEqual(Object.keys(step.errorTargets).sort(), [...e.learning.errors].sort());
  for (const [error, targets] of Object.entries(step.errorTargets)) {
    const dimension = formErrors.has(error) ? 'grammar_production' : 'writing';
    const targetId =
      error === 'could_request' && e.learning.errors.includes('possible_request')
        ? 'pattern.istanbul.modal'
        : e.skillId;
    assert.deepEqual(targets, [{ dimension, targetId }], step.id + ' ' + error);
    for (const stage of ['guided', 'confirm', 'later']) {
      assert.ok(
        practice.some(
          (candidate) =>
            candidate.id.endsWith('-' + stage) &&
            (dimension !== 'writing' ||
              candidate.targets.every((t) => t.dimension === 'writing')) &&
            candidate.exercise.learning.remediates?.includes(error) &&
            candidate.errorTargets?.[error]?.some(
              (t) => t.targetId === targetId && t.dimension === dimension,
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
  .filter((line) => line.startsWith('rome\t'))
  .map((line) => {
    const row = line.split('\t');
    return Object.fromEntries(fields.map((key, i) => [key, row[i]]));
  });
assert.equal(voice.length, 319);
assert.equal(voice.filter((r) => r.formal_assessment === 'true').length, 24);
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
    'accepted_evidence_evidencia_aceptada',
    'turn_turno',
    'error_targets_objetivos_por_error',
    'remediates_refuerza',
    'roles_funciones',
    'boundary_probes_pruebas_de_límites',
    'contrast_probes_pruebas_de_contraste',
    'sha256',
  ],
];
const list = (xs) => (xs ?? []).filter(Boolean).join(' | ');
let checks = 0;
const written = new Map(
  [...mixed, ...practice.filter((s) => s.exercise.lodgingEnglish)].map((s) => [s.id, s]),
);
const { formProbes, istanbulProbes } = await tsImport(
  '../packages/offline-engine/test/istanbul-probes.ts',
  import.meta.url,
);
const independent = istanbulProbes();
const contrasts = [
  [
    'exercise_actividad',
    'response_respuesta',
    'expected_esperado',
    'actual_observado',
    'error',
    'targets_objetivos',
    'mastery_dominio',
    'lodging_alojamiento',
  ],
];
const diagnostics = new Map();
for (const probe of independent) {
  const { name, text, outcome, error } = probe;
  const step = written.get('istanbul-' + name);
  const result = assessLodging(step, { text });
  assert.deepEqual([result.outcome, result.error], [outcome, error], text);
  const effect = error
    ? 'pending / pendiente'
    : outcome === 'target'
      ? 'independent +1 / independiente +1'
      : outcome === 'communication_only'
        ? 'communication +1 / comunicación +1'
        : 'unchanged / sin cambios';
  const scenario =
    outcome === 'target' && name === 'complaint'
      ? 'complaint saved / reclamo guardado'
      : outcome === 'target' && name.startsWith('write-')
        ? 'written, receipt pending / escrito, recibo pendiente'
        : 'unchanged / sin cambios';
  contrasts.push([
    step.id,
    text,
    outcome,
    result.outcome,
    result.error ?? '',
    list(result.targets.map((t) => t.targetId + '[' + t.dimension + ']')),
    effect,
    scenario,
  ]);
  diagnostics.set(step.id, 1 + (diagnostics.get(step.id) ?? 0));
}
let forms = 0;
for (const step of written.values()) {
  for (const { text, error } of formProbes(step)) {
    const result = assessLodging(step, { text });
    assert.deepEqual(
      [result.outcome, result.error, result.targets],
      ['incorrect', error, step.errorTargets[error]],
      step.id + ' ' + text,
    );
    diagnostics.set(step.id, 1 + (diagnostics.get(step.id) ?? 0));
    forms++;
  }
}
const boundaries = new Map();
const roles = new Map();
const checked = new Set();
// Label reviewed clauses for the audit only. Learner input must match the full frame.
// Clasifica las cláusulas revisadas solo para la auditoría. La respuesta debe coincidir con la plantilla completa.
function role(clause, followUp) {
  if (clause.endsWith('?')) return followUp ? 'follow_up_question' : 'polite_request';
  if (/^We booked /i.test(clause)) return 'confirmed_booking';
  if (/^We cannot /i.test(clause)) return 'impact';
  if (/\b(?:was|were) (?:reading|waiting|checking|crossing|unpacking)\b/i.test(clause))
    return 'background';
  if (/\bif\b/i.test(clause)) return 'conditional_proposal';
  if (/^We (?:accept|agreed on) /i.test(clause)) return 'explicit_acceptance';
  if (/\b(?:promised to|agreed to|will (?:store|send))\b/i.test(clause))
    return 'confirmed_commitment';
  if (/\b(?:pending|still waiting for the receipt)\b/i.test(clause)) return 'pending_status';
  if (/^(?:I appreciate|Thank)/i.test(clause)) return 'closing';
  if (/\b(?:leak|wet|missing)\b/i.test(clause)) return 'problem';
  return 'statement';
}
function checkBoundaries(step, text, expected) {
  const ex = step.exercise;
  if (!ex.answerIntent && !ex.acceptedAnswers.some((s) => s.includes('.') && s.includes('?')))
    return;
  const key = step.id + ' ' + text;
  if (checked.has(key)) return;
  checked.add(key);
  const clauses = text.split(/(?<=[.?])\s+/);
  if (!roles.has(step.id)) roles.set(step.id, new Set());
  roles.get(step.id).add(clauses.map((s) => role(s, ex.lodgingFollowUp)).join(' → '));
  for (const [i, clause] of clauses.entries()) {
    if (!/[.?]$/.test(clause)) continue;
    const question = clause.endsWith('?');
    const answer = {
      text: clauses
        .map((part, j) => (i === j ? part.slice(0, -1) + (question ? '' : '?') : part))
        .join(' '),
    };
    const result = assessLodging(step, answer);
    const outcome = question ? expected.outcome : 'ungradable';
    assert.equal(judgeAnswer(ex, answer), outcome, step.id + ' ' + answer.text);
    assert.deepEqual(
      [result.outcome, result.error, result.targets],
      [outcome, undefined, question ? expected.targets : []],
      step.id + ' ' + answer.text,
    );
    boundaries.set(step.id, 1 + (boundaries.get(step.id) ?? 0));
  }
}

const structures = {
  'lq-rome-problems.background': /\bi was \w+ing\b/i,
  'pattern.istanbul.plural': /\bwe were \w+ing\b/i,
  'pattern.istanbul.sequence': /^We arrived at .+\b(?:when|while)\b.+/i,
  'lq-rome-problems.negotiate': /^Would it be possible to (?:arrange|send|move|get) /i,
  'pattern.istanbul.could': /^(?=.*\bbecause we \w+)(?=.*\bcould you (?:arrange|send) )/i,
  'pattern.istanbul.complaint':
    /^.+\bwe cannot .+\bwould it be possible to (?:arrange|send|move|get) /i,
  'pattern.istanbul.where': /^could you (confirm|tell us) where we can /i,
  'pattern.istanbul.modal': /^could you send /i,
  'pattern.istanbul.condition': /^(?=.*\bif )(?=.*\bwe could )/i,
  'pattern.istanbul.reference': /\b(send it|check it|confirm this in writing)\?/i,
  'pattern.istanbul.delivery':
    /^(?=.*\bi was waiting\b)(?=.*\bcould you check\b)(?=.*\bif )(?=.*\bwe could )(?=.*\byou agreed to resend .+ by )/i,
};
function grading(ex, answer, outcome) {
  assert.equal(judgeAnswer(ex, answer), outcome, ex.id + ' ' + JSON.stringify(answer));
  const step = written.get(ex.id);
  if (step) {
    const result = assessLodging(step, answer);
    const context = ex.id + ' ' + answer.text;
    if (outcome === 'incorrect') {
      assert.ok(['context_mismatch', 'ungradable', 'incorrect'].includes(result.outcome), context);
      assert.deepEqual(
        result.targets,
        result.error ? step.errorTargets[result.error] : [],
        context,
      );
      assert.ok(
        result.targets.every(
          (t) =>
            t.dimension === (result.outcome === 'incorrect' ? 'grammar_production' : 'writing'),
        ),
        context,
      );
    } else {
      assert.equal(result.outcome, outcome, context);
      const targets = [{ targetId: ex.skillId, dimension: 'writing' }];
      if (outcome === 'target' && !ex.id.includes('-facts-') && structures[ex.skillId]) {
        assert.match(answer.text, structures[ex.skillId], context);
        if (ex.skillId === 'pattern.istanbul.sequence') {
          assert.match(answer.text, /\bi was \w+ing\b/i);
          assert.match(answer.text, /\bI (called|reported) .*at /i);
        }
        targets.push({ targetId: ex.skillId, dimension: 'grammar_production' });
      }
      if (ex.id.startsWith('istanbul-write-') && outcome === 'target') {
        assert.match(answer.text, /\breceipt[^?]*\. (?:Could you|When will we) [^?]+\? /i);
        targets.push({ targetId: 'pattern.istanbul.receipt', dimension: 'writing' });
      }
      assert.deepEqual(result.targets, targets, context);
      checkBoundaries(step, answer.text, result);
    }
  }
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
          grading(
            ex,
            { text },
            ex.communicationOnly?.answers.includes(frame.map((slot) => slot[0]).join(' '))
              ? 'communication_only'
              : 'target',
          );
        }
      }
    }
    negative.push(...Object.values(ex.learning?.errorAnswers ?? {}).flat());
    if (!negative.length) {
      const first = ex.acceptedAnswers[0];
      const changes = [
        [/\d\d:\d\d/, '23:59'],
        [/\bwas unpacking\b/i, 'were unpacking'],
        [/\bwere\b/, 'was'],
        [/\b(two|both) nights\b/i, 'two days'],
        [/\bdouble room\b/i, 'single room'],
        [/\bcould you (send|arrange|check)\b/i, 'Could you to $1'],
        [/\bwould it be possible to\b/i, 'Would it be possible'],
        [/^was$/i, 'were'],
        [/^while$/i, 'during'],
        [/^it$/i, 'them'],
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
    source.answerEvidence ? JSON.stringify(source.answerEvidence) : '',
    list([source.lodgingTurn, source.lodgingBranch]),
    source.errorTargets ? JSON.stringify(source.errorTargets) : '',
    list(ex?.learning?.remediates),
    list([...(roles.get(id) ?? [])]),
    boundaries.get(id),
    diagnostics.get(id),
    digest ?? sha256Hex(canonicalStringify(source)),
  ]);
}
record('rome:19', 'published.rome.card-1', 'reference / referencia', core.lesson, {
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
    if (!ex.passage) assert.match(ex.learning.conceptId, /^pattern\.istanbul\.fragment\.\d+$/);
    assert.equal(
      ex.dimension,
      ex.type === 'cloze' ? 'grammar_production' : 'grammar_understanding',
    );
    const ref = audit.challenges[ex.id].requires.find((r) => r.id.startsWith('grammar.istanbul.'));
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
const output = 'docs/PHASE_5D_ISTANBUL_VALIDATION.items.tsv';
assert.equal(checks, 1652);
assert.equal(forms, 109);
assert.equal(independent.length, 210);
const regressionFile = 'docs/PHASE_5D_ISTANBUL_VALIDATION.contrasts.tsv';
const regressionData = contrasts.map((row) => row.join('\t')).join('\n') + '\n';
if (process.argv.includes('--verify'))
  assert.equal(read(regressionFile) === regressionData, true, regressionFile);
else writeFileSync(new URL(regressionFile, root), regressionData);
const intentChecks = [...boundaries.values()].reduce((a, b) => a + b, 0);
assert.equal(intentChecks, 4695);
console.log(
  intentChecks,
  'boundary probes / pruebas de límites,',
  independent.length,
  'contrasts / contrastes,',
  forms,
  'diagnoses / diagnósticos',
);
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
