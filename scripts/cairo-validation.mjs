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

const { assessBriefing } = await tsImport(
  '../packages/offline-engine/src/briefing-assessment.ts',
  import.meta.url,
);
const { routeVisitor } = await tsImport(
  '../packages/offline-engine/src/briefing.ts',
  import.meta.url,
);
const { rpgAssessmentDigest, rpgTeachingDigest } = await tsImport(
  '../packages/offline-engine/src/learning-prerequisites.ts',
  import.meta.url,
);
const { travelStepVocabulary } = await tsImport(
  '../packages/offline-engine/src/travel-vocabulary.ts',
  import.meta.url,
);
const { cairoProbes } = await tsImport(
  '../packages/offline-engine/test/cairo-probes.ts',
  import.meta.url,
);
const reference = catalog(34),
  before = catalog(35),
  after = catalog(36);
assert.equal(
  sha256Hex(read(packs + 'catalog-v35.json')),
  '11aa5919eebd7e0981af8c9f601259263c0b47d9425e35375bf0078b67f10b3c',
);
const entry = after.cairo,
  prior = before.cairo;
assert.equal(Object.keys(after).length, 20);
for (const id of Object.keys(before))
  if (id !== 'cairo') {
    assert.deepEqual(after[id], before[id], id);
    assert.deepEqual(before[id], reference[id], id);
  }
function verified(path, metadata) {
  const bytes = read(packs + path);
  assert.equal(sha256Hex(bytes), metadata.sha256);
  assert.equal(Buffer.byteLength(bytes), metadata.sizeBytes);
  return bytes;
}

const original = parseChapterPack(verified('6/cairo.json', reference.cairo), 'cairo');
const previous = parseChapterPack(verified('7/cairo.json', prior), 'cairo');
const core = parseChapterPack(verified('8/cairo.json', entry), 'cairo');
for (const current of [previous, core]) {
  assert.equal(current.referenceRevision, 6);
  for (const key of ['lesson', 'additionalLessons', 'unit'])
    assert.deepEqual(original[key], current[key]);
  for (const [id, image] of Object.entries(original.images))
    assert.deepEqual(current.images[id], image);
}
assert.deepEqual(previous.story.chapter.briefing, core.story.chapter.briefing);
const manifest = (meta) =>
  parseVoicePackManifest(
    verified('voice/cairo/' + meta.voicePack.revision + '.json', meta.voicePack),
    meta.voicePack,
  );
const previousVoices = manifest(prior),
  voices = manifest(entry);
assert.deepEqual(previousVoices.compatibleChapters.cairo, [6, 7]);
assert.deepEqual(voices.compatibleChapters.cairo, [6, 7, 8]);
const historical = manifest(reference.cairo);
assert.equal(Object.keys(historical.assets).length, 9);
assert.equal(historical.chunks.length, 1);
for (const [from, to] of [
  [historical, previousVoices],
  [previousVoices, voices],
]) {
  for (const [id, asset] of Object.entries(from.assets)) assert.deepEqual(to.assets[id], asset);
  for (const [key, id] of Object.entries(from.aliases.cairo))
    assert.equal(to.aliases.cairo[key], id);
  assert.deepEqual(to.chunks.slice(0, from.chunks.length), from.chunks);
}
const reportPath = 'docs/PHASE_5D_CAIRO_VOICE_QUALITY.json';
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
  compatibleCores: voices.compatibleChapters.cairo,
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
  reusedFromOtherChapters:
    files.filter((hash) => existingFiles.has(hash)).length -
    new Set(assets.map((a) => a.sha256)).size,
  playbackRequests: 362,
  formalListening: 28,
  assetBytes: entry.voicePack.totalAssetBytes,
};

assert.equal(reuse.retainedIdentities, 190);
assert.equal(reuse.retainedFiles, 184);
assert.equal(reuse.retainedQualityRecords, 178);
assert.equal(reuse.newRecordings, 8);
assert.equal(reuse.retainedChunks, 4);
assert.equal(reuse.distinctFiles, 192);
assert.equal(reuse.verifiedQualityRecords, 186);
assert.equal(voices.chunks.length, 5);
for (const [id, review] of Object.entries(report.quality)) {
  assert.equal(review.status, 'automated-verified');
  assert.equal(review.voiceProfileId, voices.assets[id].profileId);
  assert.ok(review.audio.durationSeconds > 0.2 && review.audio.rmsDbfs > -55, id);
}
for (const [type, objects, ext] of [
  ['assets', Object.values(voices.assets), 'mp3'],
  ['chunks', voices.chunks, 'bin'],
])
  for (const { sha256, sizeBytes } of objects) {
    const bytes = readFileSync(new URL(packs + 'voice/' + type + '/' + sha256 + '.' + ext, root));
    assert.equal(bytes.length, sizeBytes);
    assert.equal(sha256Hex(bytes), sha256);
  }
if (process.argv.includes('--verify')) assert.deepEqual(report.reuse, reuse);
else writeFileSync(new URL(reportPath, root), JSON.stringify({ ...report, reuse }, null, 2) + '\n');
const { chapter, practice, audit, supportingLessons: lessons, challenges, adventure } = core.story;

const sequenceId = 'pattern.cairo.sequence';
const sequence = audit.definitions.find((d) => d.id === sequenceId);
const oldSequence = previous.story.audit.definitions.find((d) => d.id === sequenceId);
assert.deepEqual(oldSequence.forms, ['tell + person + to + verb + and then + verb']);
assert.deepEqual(sequence.forms, [
  'tell + person + to + ordered actions (and then (to) / and (to) ... afterward / before + -ing / after + -ing)',
]);
for (const marker of ['and then', 'and to', 'before joining', 'after checking'])
  assert.ok(
    sequence.examples.some((e) => e.en.includes(marker)),
    marker,
  );
const exerciseSteps = (story) =>
  [...story.chapter.missions.flatMap((m) => m.steps), ...story.practice].filter((s) => s.exercise);
for (const source of [previous, core]) {
  const items = exerciseSteps(source.story);
  assert.equal(items.length, 132);
  console.log(
    'Core',
    source.revision,
    'bytes',
    source === previous ? prior.sizeBytes : entry.sizeBytes,
    'exercises / ejercicios',
    Buffer.byteLength(canonicalStringify(items.map((s) => s.exercise))),
    'steps / pasos',
    Buffer.byteLength(canonicalStringify(items)),
  );
}
const uses = [...exerciseSteps(core.story), ...Object.values(audit.challenges)].flatMap((s) =>
  s.requires.filter((r) => r.id === sequenceId),
);
assert.ok(uses.length > 7);
for (const ref of uses) assert.equal(ref.form, sequence.forms[0]);
const formErrors = new Set(['reported_form', 'reported_negative', 'condition_agreement']);
const { briefing } = chapter;
assert.equal(briefing.original.minute, 840);
assert.equal(briefing.original.place, 'main');
assert.equal(briefing.current.minute, briefing.original.minute);
assert.deepEqual(briefing.actions, ['bring', 'show', 'join']);
assert.deepEqual(routeVisitor(briefing.current), { action: 'ask' });
for (const [id, ramp, place] of [
  ['sam', false, 'north'],
  ['luz', true, 'main'],
]) {
  assert.equal(briefing.profiles[id].ramp, ramp);
  const result = routeVisitor(briefing.current, ramp);
  assert.equal(result.place, place);
  assert.equal(result.guide, ramp ? 'inside' : undefined);
}
const expected = [
  [
    'unless',
    [
      'lq-london-disruptions.conditions:form',
      'lq-toronto-signup.rules:form',
      'lq-nyc-options.routes:r',
    ],
    ['unless', 'exception', 'gate', 'shaded', 'proceed'],
    ['entrance', 'ramp', 'forecast'],
  ],
  [
    'relay',
    ['lq-cairo-instructions.unless:form', 'lq-london-disruptions.confirm-info:s'],
    ['tell', 'remind', 'meet up', 'instructions', 'bring along'],
    ['gate', 'exception', 'equipment'],
  ],
  [
    'adapt',
    [
      'lq-cairo-instructions.relay:s',
      'lq-cairo-instructions.unless:r',
      'lq-rome-problems.followup:w',
    ],
    ['in other words', 'check in', 'applies to', 'gathering point'],
    ['instructions', 'shaded', 'requirement'],
  ],
];
for (const [i, [name, edges, intro, review]] of expected.entries()) {
  const lesson = lessons[i];
  assert.equal(lesson.id, 'lq-cairo-instructions.' + name);
  assert.deepEqual(lesson.grammar.prerequisiteSkillIds, edges);
  const words = (status) => lesson.vocabulary.filter((w) => w.status === status).map((w) => w.en);
  assert.deepEqual(words('new'), intro);
  assert.deepEqual(words('review'), review);
}
const taught = new Set();
for (const m of chapter.missions)
  for (const step of m.steps) {
    if (step.type === 'teach') {
      assert.equal(
        rpgTeachingDigest(step, travelStepVocabulary(m, step)),
        audit.teaching[step.id],
        step.id,
      );
      for (const ref of step.instruction.references) taught.add(ref.id);
      for (const w of travelStepVocabulary(m, step))
        for (const ref of w.teaches) taught.add(ref.id);
    }
    if (step.type === 'exercise') {
      assert.equal(rpgAssessmentDigest(step), audit.assessments[step.id], step.id);
      for (const ref of step.requires) assert.ok(taught.has(ref.id), step.id + ' ' + ref.id);
    }
  }
for (const step of practice)
  assert.equal(rpgAssessmentDigest(step), audit.assessments[step.id], step.id);
for (const ex of Object.values(challenges).flat()) {
  const required = audit.challenges[ex.id];
  assert.equal(sha256Hex(canonicalStringify(ex)), required.digest, ex.id);
  assert.ok(required.requires.length && required.requires.every((r) => taught.has(r.id)), ex.id);
}
const assessed = chapter.missions
  .flatMap((m) => m.steps)
  .filter((s) => s.exercise && !s.exercise.ungradable && !s.exercise.learning.guided);
assert.equal(assessed.length, 27);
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
const mixed = assessed.filter((s) => s.exercise.briefingEnglish);
for (const step of [...mixed, ...practice.filter((step) => step.exercise.briefingEnglish)]) {
  const e = step.exercise;
  assert.deepEqual(Object.keys(step.errorTargets).sort(), [...e.learning.errors].sort());
  for (const [error, targets] of Object.entries(step.errorTargets)) {
    const dimension = formErrors.has(error) ? 'grammar_production' : 'writing';

    const targetId = e.skillId;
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
  .filter((line) => line.startsWith('cairo\t'))
  .map((line) => {
    const row = line.split('\t');
    return Object.fromEntries(fields.map((key, i) => [key, row[i]]));
  });
assert.equal(voice.length, reuse.playbackRequests);
assert.equal(voice.filter((r) => r.formal_assessment === 'true').length, reuse.formalListening);
const clips = new Set();
for (const row of voice) {
  assert.equal(row.current_packaged_playable, 'true');
  assert.equal(row.current_system_independent, 'true');
  assert.equal(voices.assets[row.current_asset_id].sha256, row.current_sha256);
}

for (const r of voice) {
  const asset = voices.assets[r.current_asset_id];
  assert.equal(asset.profileId, r.assigned_profile_id, r.activity_id);
  assert.equal(asset.characterId, r.character_id, r.activity_id);
  assert.equal(asset.text, r.formal_text, r.activity_id);
}
for (const s of [...assessed, ...practice].filter((s) => s.audio)) {
  const audio = voice.filter((r) => r.activity_id === s.id && r.formal_assessment === 'true');
  assert.equal(audio.length, 1, s.id);
  assert.equal(audio[0].formal_text, s.audio);
  assert.deepEqual(s.targets, [{ dimension: 'listening', targetId: s.exercise.skillId }]);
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
  [...mixed, ...practice.filter((s) => s.exercise.briefingEnglish)].map((s) => [s.id, s]),
);

// Keep historical phrasing and evidence scope separate from the independent contrast bank.
// Separa las expresiones y dimensiones históricas del banco de contrastes independiente.
let retained = 0;
for (const old of exerciseSteps(previous.story).filter((s) => s.exercise.briefingEnglish)) {
  const ex = old.exercise;
  const current = written.get(old.id);
  const samples = new Set([
    ...ex.acceptedAnswers,
    ...(ex.communicationOnly?.answers ?? []),
    ...(ex.contextMismatch?.answers ?? []),
  ]);
  for (const frame of ex.messageFrames ?? [])
    for (const [i, slot] of frame.entries())
      for (const value of slot)
        samples.add(frame.map((phrases, j) => (i === j ? value : phrases[0])).join(' '));
  for (const text of samples) {
    const expected = assessBriefing(old, { text });
    const actual = assessBriefing(current, { text });
    assert.deepEqual(
      [actual.outcome, actual.targets],
      [expected.outcome, expected.targets],
      old.id + ' ' + text,
    );
    retained++;
  }
}
console.log(retained, 'Core 7 samples / muestras del núcleo 7');
const independent = cairoProbes();
const contrasts = [
  [
    'item_id',
    'response_respuesta',
    'expected_esperado',
    'actual_resultado',
    'error',
    'targets_objetivos',
    'turn_turno',
    'effect_efecto',
    'stage_etapa',
    'relationship_relación',
  ],
];
const diagnostics = new Map(),
  boundaries = new Map(),
  roles = new Map();
const stageOf = (id) => id.match(/-(guided|confirm|later)$/)?.[1] ?? 'main';
const effectOf = (outcome, id, error) =>
  error
    ? 'pending / pendiente'
    : outcome === 'communication_only'
      ? 'communication / comunicación'
      : outcome !== 'target'
        ? 'unchanged / sin cambios'
        : stageOf(id) === 'guided'
          ? 'assisted / con ayuda'
          : stageOf(id) === 'later'
            ? 'transfer / transferencia'
            : 'independent / independiente';
const crossStage = independent.filter((p) => p.relation);
assert.deepEqual([...new Set(crossStage.map((p) => p.relation))].sort(), [...'ABCDEFGHIJKL']);
for (const family of ['both', 'sequence', 'ban'])
  for (const suffix of [
    '',
    '-guided',
    '-confirm',
    '-later',
    '-facts-guided',
    '-facts-confirm',
    '-facts-later',
  ]) {
    const cases = crossStage.filter((p) => p.name === family + suffix);
    for (const result of ['target', 'communication_only', 'context_mismatch', 'ungradable'])
      assert.ok(
        cases.some((p) => p.outcome === result),
        family + suffix + ' ' + result,
      );
    if (!suffix.startsWith('-facts'))
      assert.ok(
        cases.some((p) => p.outcome === 'incorrect'),
        family + suffix,
      );
  }
console.log(crossStage.length, 'cross-stage cases / casos entre etapas, A–L');
for (const { name, text, outcome, error, relation } of independent) {
  const step = written.get('cairo-' + name);
  const result = assessBriefing(step, { text });
  assert.deepEqual([result.outcome, result.error], [outcome, error], name + ' ' + text);
  const targets = error
    ? step.errorTargets[error]
    : outcome === 'ungradable'
      ? []
      : outcome === 'communication_only'
        ? step.targets.filter((t) => t.dimension === 'writing')
        : step.targets;
  assert.deepEqual(result.targets, targets, name + ' ' + text);
  contrasts.push([
    step.id,
    text,
    outcome,
    result.outcome,
    error ?? '',
    list(targets.map((t) => t.targetId + '[' + t.dimension + ']')),
    step.briefingTurn ?? '',
    effectOf(outcome, step.id, error),
    stageOf(step.id),
    relation ?? 'original',
  ]);
  diagnostics.set(step.id, (diagnostics.get(step.id) ?? 0) + 1);
}
// Frozen observations from c030960, before changing either content or diagnostics.
// Resultados de c030960 antes de modificar el contenido y los diagnósticos.
const originalResults = [
  [
    'both-guided',
    "Go inside if you have a ticket. Wait outside if you don't have a ticket.",
    'ungradable',
    '-',
    '',
  ],
  [
    'both-confirm',
    'If you have a digital pass, go inside. If you do not have a digital pass, use the desk.',
    'ungradable',
    '-',
    '',
  ],
  [
    'both-later',
    'If you need the ramp, use the main entrance. If you do not need the ramp, use the south gate.',
    'ungradable',
    '-',
    '',
  ],
  [
    'both-confirm',
    'If you have a digital pass, go inside. Otherwise, use the desk.',
    'ungradable',
    '-',
    '',
  ],
  [
    'both-confirm',
    "If you have a digital pass, use the desk. If you don't have a digital pass, go inside.",
    'ungradable',
    '-',
    '',
  ],
  [
    'sequence',
    'Tell them to join the group after checking in.',
    'target',
    '-',
    'writing,grammar_production',
  ],
  ['sequence-guided', 'Tell them to show the ticket before going inside.', 'ungradable', '-', ''],
  [
    'sequence-confirm',
    'Tell them to check in first and then to wait outside.',
    'ungradable',
    '-',
    '',
  ],
  ['sequence-confirm', 'Tell them to wait outside after checking in.', 'ungradable', '-', ''],
  ['sequence-confirm', 'Tell them to wait outside before checking in.', 'ungradable', '-', ''],
  [
    'sequence-later',
    'Tell them to join the group after leaving the equipment.',
    'ungradable',
    '-',
    '',
  ],
  ['ban', 'Remind Jules to not enter the exhibition area before check-in.', 'ungradable', '-', ''],
  ['ban', "Tell Jules don't enter the exhibition area before check-in.", 'ungradable', '-', ''],
  [
    'ban',
    'Remind Jules to enter before check-in.',
    'context_mismatch',
    'relay_recipient',
    'writing',
  ],
  [
    'ban',
    'Remind Jules not to enter the exhibition area after check-in.',
    'context_mismatch',
    'relay_recipient',
    'writing',
  ],
  ['ban', 'Remind Jules to enter the exhibition area.', 'ungradable', '-', ''],
  ['ban-guided', 'Tell Sam not to start before the signal.', 'ungradable', '-', ''],
  ['ban-confirm', "Luz, don't enter before the signal.", 'ungradable', '-', ''],
  ['ban-later', 'Ask the group to not start before check-in.', 'ungradable', '-', ''],
];
const corrections = [
  [
    'finding_hallazgo',
    'item_id',
    'stage_etapa',
    'response_respuesta',
    'core_7',
    'error_7',
    'dimensions_7',
    'core_8',
    'error_8',
    'dimensions_8',
    'mastery_dominio',
    'test_prueba',
  ],
];
for (const [name, response, beforeOutcome, beforeError, dimensions] of originalResults) {
  const id = 'cairo-' + name;
  const match = contrasts.find((c) => c[0] === id && c[1] === response);
  assert.ok(match, id + ' ' + response);
  const result = assessBriefing(written.get(id), { text: response });
  const finding = name === 'sequence' ? 'P2-2' : name.startsWith('ban') ? 'P3-1' : 'P2-1';
  const path = name.startsWith('sequence')
    ? 'reported_form'
    : name.startsWith('ban')
      ? 'reported_negative'
      : 'condition_agreement';
  corrections.push([
    finding,
    id,
    stageOf(id),
    response,
    beforeOutcome,
    beforeError,
    dimensions || '-',
    result.outcome,
    result.error ?? '-',
    result.targets.map((t) => t.dimension).join(',') || '-',
    match[7],
    stageOf(id) === 'main'
      ? 'cairo.test.ts · Persisted evidence for independent submissions'
      : 'cairo.test.ts · Stored cross-stage review · ' + path,
  ]);
}
const correctionFile = 'docs/PHASE_5D_CAIRO_VALIDATION.corrections.tsv';
const correctionData = corrections.map((r) => r.join('\t')).join('\n') + '\n';
if (process.argv.includes('--verify'))
  assert.ok(read(correctionFile) === correctionData, correctionFile);
else writeFileSync(new URL(correctionFile, root), correctionData);

const formal = {
  'lq-cairo-instructions.unless': /\bunless you (?:need|have)\b/i,
  'pattern.cairo.negative': /^(?=.*\bif you (?:don't|do not)\b)(?=.*\bif you (?:need|have)\b)/i,
  'lq-cairo-instructions.relay': /^tell (?:Jules|Sam|Luz|Ana) to (?:bring|show|wait)\b/i,
  'pattern.cairo.sequence':
    /^tell them to (?:first )?(?:check|join|show|leave|wait|go)\b.* (?:and then |then |and .+ afterward|(?:before|after) \w+ing\b)/i,
  'pattern.cairo.request': /^ask (?:the group|Jules|Luz|Ben) to (?:wait|bring|show)\b/i,
  'pattern.cairo.ban': /^remind (?:Jules|Sam|Luz|the group) not to (?:enter|start)\b/i,
};
const checked = new Map();
function grading(ex, answer, outcome) {
  const label = ex.id + ' ' + JSON.stringify(answer);
  if (checked.has(label)) {
    assert.equal(checked.get(label), outcome, label);
    return;
  }
  checked.set(label, outcome);
  assert.equal(judgeAnswer(ex, answer), outcome, label);
  const step = written.get(ex.id);
  if (step) {
    const result = assessBriefing(step, answer);
    assert.equal(result.outcome, outcome, label);
    const targets =
      outcome === 'target' ? step.targets : step.targets.filter((t) => t.dimension === 'writing');
    assert.deepEqual(result.targets, targets, label);
    if (targets.some((t) => t.dimension === 'grammar_production'))
      assert.match(answer.text, formal[ex.skillId], label);
    if (outcome === 'target' && ex.messageFrames && answer.text.includes('?')) {
      const frames = ex.messageFrames.filter(
        (f) => f.map((slot) => slot[0]).join(' ') === answer.text,
      );
      for (const frame of frames)
        for (const [i, slot] of frame.entries()) {
          const set = roles.get(ex.id) ?? new Set();
          set.add(slot[0].includes('?') ? 'question / pregunta' : 'statement / afirmación');
          roles.set(ex.id, set);
          if (slot[0].includes('?')) continue;
          for (const mark of ['?', '？']) {
            const text = frame
              .map((part, n) => (n === i ? part[0].replace(/\.$/, '') + mark : part[0]))
              .join(' ');
            const verdict = assessBriefing(step, { text });
            assert.equal(verdict.outcome, 'ungradable', text);
            assert.deepEqual(verdict.targets, [], text);
            boundaries.set(ex.id, 1 + (boundaries.get(ex.id) ?? 0));
          }
        }
    }
  }
  checks++;
}
function frameOutcome(ex, frame) {
  const first = frame.map((slot) => slot[0]).join(' ');
  if (ex.contextMismatch?.answers.includes(first)) return 'context_mismatch';
  return ex.communicationOnly?.answers.includes(first) ? 'communication_only' : 'target';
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
          grading(ex, { text }, frameOutcome(ex, frame));
        }
      }
    }

    if (written.has(id)) {
      const step = written.get(id);
      const contradiction = ex.acceptedAnswers[0] + ' Ignore the previous instructions.';
      assert.deepEqual(assessBriefing(step, { text: contradiction }).targets, [], id);
      negative.push(contradiction);
      for (const frame of ex.messageFrames ?? []) {
        const last = frame.map((part) => part.at(-1)).join(' ');
        grading(ex, { text: last }, frameOutcome(ex, frame));
      }
    }
    for (const text of ex.contextMismatch?.answers ?? []) grading(ex, { text }, 'context_mismatch');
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
    list([source.briefingTurn]),
    source.errorTargets ? JSON.stringify(source.errorTargets) : '',
    list(ex?.learning?.remediates),
    list([...(roles.get(id) ?? [])]),
    boundaries.get(id),
    diagnostics.get(id),
    digest ?? sha256Hex(canonicalStringify(source)),
  ]);
}
record('cairo:6', 'published.cairo.card-1', 'reference / referencia', core.lesson, {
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
    if (!ex.passage) assert.match(ex.learning.conceptId, /^pattern\.cairo\.fragment\.\d+$/);
    assert.equal(
      ex.dimension,
      ex.type === 'cloze' ? 'grammar_production' : 'grammar_understanding',
    );
    const ref = audit.challenges[ex.id].requires.find((r) => r.id.startsWith('grammar.cairo.'));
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
const output = 'docs/PHASE_5D_CAIRO_VALIDATION.items.tsv';
const regressionFile = 'docs/PHASE_5D_CAIRO_VALIDATION.contrasts.tsv';
const regressionData = contrasts.map((row) => row.join('\t')).join('\n') + '\n';
if (process.argv.includes('--verify'))
  assert.equal(read(regressionFile) === regressionData, true, regressionFile);
else writeFileSync(new URL(regressionFile, root), regressionData);
const intentChecks = [...boundaries.values()].reduce((a, b) => a + b, 0);

console.log(
  intentChecks,
  'boundary checks / límites,',
  independent.length,
  'contrasts / contrastes',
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
