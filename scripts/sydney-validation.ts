import { sydneyProbes } from '../packages/offline-engine/test/sydney-probes';
import { assessRisk } from '../packages/offline-engine/src/risk-assessment';
import { beginRisk, evaluateRisk } from '../packages/offline-engine/src/risk';
import type { RiskState } from '@lingoquest/course-pack';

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
import { sydneyStory } from './chapter-adventures';
import type {
  TravelExerciseStep,
  TravelChapter,
} from '../packages/offline-engine/src/travel-content';
import { judgeAnswer } from '@lingoquest/contracts';

const root = new URL('../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const packs = 'apps/mobile/public/chapter-packs/';
const catalog = (n: number) => JSON.parse(read(packs + 'catalog-v' + n + '.json')).chapters;

const { australia: old, ...before } = catalog(40);
function checked(path: string, metadata: { sha256: string; sizeBytes: number }) {
  const bytes = readFileSync(new URL(packs + path, root));
  assert.equal(bytes.length, metadata.sizeBytes, path);
  assert.equal(sha256Hex(bytes), metadata.sha256, path);
  return bytes;
}
const prior = parseChapterPack(checked('19/australia.json', old).toString(), 'australia');
const pack = parseChapterPack(read(packs + '30/australia.json'), 'australia');
assert.equal(pack.referenceRevision, 19);
for (const key of ['lesson', 'unit', 'additionalLessons'] as const)
  assert.deepEqual(pack[key], prior[key]);
const story = pack.story!;
const chapter = story.chapter as unknown as TravelChapter;
const practice = story.practice as TravelExerciseStep[];
const lessons = story.supportingLessons!;

assert.equal(chapter.missions.length, 7);
const expected = [
  [
    'lq-hobart-risk.certainty',
    'lq-london-disruptions.conditions:form',
    'lq-london-disruptions.confirm-info:l',
    'lq-london-disruptions.notices:r',
  ],
  [
    'lq-hobart-risk.concede',
    'lq-hobart-risk.certainty:form',
    'lq-paris-recommendations.agree-view:s',
    'lq-cairo-instructions.unless:form',
  ],
  [
    'lq-hobart-risk.recommend-risk',
    'lq-hobart-risk.certainty:r',
    'lq-hobart-risk.concede:s',
    'lq-cairo-instructions.adapt:w',
  ],
];
assert.deepEqual(
  lessons.map((l) => [l.id, ...l.grammar!.prerequisiteSkillIds]),
  expected,
);
const audit = story.audit!;
const definitions = new Map(audit.definitions.map((d) => [d.id, d]));
const properNames = ['Sam', 'Luz', 'Sydney', 'Bondi', 'Circular', 'Quay', 'May', 'Mia', 'Leo'];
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
    chapterId: 'australia',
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
    if (kind === 'sense') m.vocabulary[0].meaning = 'Otro sentido';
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
  ...sydneyStory.chapter.missions.flatMap((m) =>
    m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
  ),
  ...sydneyStory.practice,
];
assert.equal(sha256Hex(canonicalStringify(all)), sha256Hex(canonicalStringify(source)));
assert.equal(main.filter((s) => s.riskTurn).length * 3, practice.length);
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
            ...(e.messageDetails?.flat(2) ?? []),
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
  const path = new URL('docs/PHASE_5D_SYDNEY_VALIDATION.' + key + '.tsv', root);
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
    'criteria_json',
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
      : s.riskTurn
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
    JSON.stringify({
      turn: s.riskTurn,
      inputs: e.passage ?? s.audio,
      answers: e.acceptedAnswers,
      frames: e.messageFrames,
      details: e.messageDetails,
      evidence: s.answerEvidence,
      alternative: e.communicationOnly?.answers,
      errors: s.errorTargets ?? e.learning?.optionErrors,
      remediates: e.learning?.remediates,
    }),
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
        '',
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
      JSON.stringify({ answers: ex.acceptedAnswers }),
      review.digest,
    ]);
  }
for (const row of items) assert.equal(row.length, items[0].length, String(row[1]));
ledger('items', items);

const sources = chapter.riskSources!;
assert.deepEqual(sources, sydneyStory.chapter.riskSources);
assert.equal(new Set(sources.map((s) => s.id)).size, sources.length);
for (const s of sources) {
  assert.ok(main.some((step) => step.riskTurn === s.turn));
  for (const id of [s.supersedes, s.related])
    if (id) assert.ok(sources.some((p) => p.id === id && p.issued <= s.issued));
}
const fields = [
  'id',
  'turn',
  'author',
  'issued',
  'effective',
  'place',
  'topic',
  'type',
  'scope',
  'certainty',
  'proposition',
  'condition',
  'related',
  'supersedes',
] as const;
ledger('sources', [
  [...fields, 'sha256'],
  ...sources.map((s) => [...fields.map((k) => s[k]), sha256Hex(canonicalStringify(s))]),
]);
console.log({
  missions: chapter.missions.length,
  teaching: Object.keys(audit.teaching).length,
  assessments: all.length,
  practice: practice.length,
  main: main.length,
  turns: main.filter((s) => s.riskTurn).length,
  sources: sources.length,
  items: items.length - 1,
});

const states = new Map<string, RiskState>();
for (const route of ['default', 'suspended', 'unconfirmed', 'study']) {
  const study = route === 'study',
    other = !study && route !== 'default';
  let current = beginRisk(chapter.missions[0], undefined, study);
  for (const m of chapter.missions) {
    current = beginRisk(m, current, study);
    for (const s of m.steps) {
      if (s.type !== 'exercise' || !s.riskTurn) continue;
      const turn = s.riskTurn,
        ex = s.exercise;
      states.set(route + '/' + turn, current);
      const idx = other
        ? ((
            { dispatch: route === 'suspended' ? 2 : 4, revise: 1, defend: 2, notify: 2 } as Record<
              string,
              number
            >
          )[turn] ?? 0)
        : 0;
      const reply = evaluateRisk(
        current,
        sources,
        s,
        ex.options ? { optionId: ex.correctOptionId } : { text: ex.acceptedAnswers[idx] },
        study,
      );
      assert.ok(reply.state, s.id + ' ' + route);
      current = reply.state;
    }
  }
  assert.equal(current.invitation, !study);
  assert.equal(current.agreed, study ? undefined : other ? 'postpone' : 'ferry');
  assert.equal(
    current.service,
    route === 'suspended'
      ? 'suspended'
      : route === 'unconfirmed'
        ? 'unknown'
        : study
          ? 'unknown'
          : 'running',
  );
}
const probes = sydneyProbes();
const cases = probes.flatMap((p) =>
  p.route === 'default' ? [p, { ...p, route: 'study' as const }] : [p],
);
const records = cases.map((p) => {
  const entry = states.get(p.route + '/' + p.name);
  const id = 'sydney-' + p.name + (entry ? '' : '-' + p.route);
  const targets = p.dimensions.map((d) => d + ':' + p.objective).join('|');
  return [
    id,
    p.route,
    JSON.stringify(p.text),
    p.outcome,
    p.error ?? '',
    targets,
    entry ? (p.outcome === 'target' ? p.name : 'blocked') : 'review',
  ];
});
const rows = ledger('contrasts', [
  [
    'activity_actividad',
    'path_ruta',
    'original_json',
    'outcome_resultado',
    'error',
    'targets_objetivos',
    'transition_transicion',
  ],
  ...records,
]);
assert.equal(rows.length, cases.length);
const mismatches: string[] = [];
for (const [n, row] of rows.entries()) {
  const [id, route, raw, outcome, error, targets, transition] = row;
  const sample = cases[n];
  assert.deepEqual(row, records[n]);
  const text = JSON.parse(raw);
  assert.equal(text, sample.text);
  const task = all.find((s) => s.id === id)!;
  const before = states.get(route + '/' + sample.name);
  const result = before
    ? evaluateRisk(before, sources, task, { text }, route === 'study')
    : undefined;
  const verdict = result?.verdict ?? assessRisk(task, { text });
  const after = result?.state;
  const actual = [
    verdict.outcome,
    verdict.error ?? '',
    dimensionsFrom(verdict.targets) ?? '',
    before ? (after?.history.at(-1)?.turn ?? 'blocked') : 'review',
  ];
  if (after) {
    assert.equal(after.history.length, before!.history.length + 1);
    assert.equal(after.history.at(-1)?.answer, text);
  }
  if (JSON.stringify(actual) !== JSON.stringify([outcome, error, targets, transition]))
    mismatches.push(
      [id, route, raw, 'expected', outcome, error, targets, transition, 'actual', ...actual].join(
        ' ',
      ),
    );
}
if (mismatches.length) console.error(mismatches.slice(0, 15).join('\n'));
assert.equal(mismatches.length, 0);
const counts = (sets: typeof cases) =>
  Object.fromEntries(
    ['target', 'communication_only', 'context_mismatch', 'incorrect', 'ungradable'].map((key) => [
      key,
      sets.filter((p) => p.outcome === key).length,
    ]),
  );
console.log({
  unique: new Set(probes.map((p) => p.text)).size,
  relationships: probes.length,
  combinations: cases.length,
  baseline: counts(probes),
  expanded: counts(cases),
  transitions: records.filter((r) => r.at(-1) !== 'review').length,
  mismatches: mismatches.length,
});

const { australia: current, ...after } = catalog(51);
assert.deepEqual(before, after);
assert.deepEqual(
  [old.revision, old.voicePack.revision, current.revision, current.voicePack.revision],
  [19, 2, 30, 13],
);
checked('30/australia.json', current);
checked(voiceManifestPath(current.voicePack), current.voicePack);
const manifest = (entry: typeof current) =>
  parseVoicePackManifest(read(packs + voiceManifestPath(entry.voicePack)), entry.voicePack);
const priorVoice = manifest(old),
  voice = manifest(current);
assert.deepEqual(
  voice.compatibleChapters.australia,
  [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
);
const release50 = catalog(50).australia;
checked('29/australia.json', release50);
checked(voiceManifestPath(release50.voicePack), release50.voicePack);
const voice12 = manifest(release50);
assert.deepEqual(voice.assets, voice12.assets);
assert.deepEqual(voice.chunks, voice12.chunks);
assert.deepEqual(voice.aliases, voice12.aliases);
const priorSydney = catalog(49).australia;
checked('28/australia.json', priorSydney);
checked(voiceManifestPath(priorSydney.voicePack), priorSydney.voicePack);
const voice11 = manifest(priorSydney);
const clip = 'We would like to invite all twelve students to the workshop.';
const added = voice.aliases.australia[clip];
const sample = voice.assets[added];
assert.equal(sample.text, clip);
assert.equal(sample.sha256, 'f8a7ddf3273a17ea8bbd56884b3d74af3a483cd99a65e0118e7af7cf81c50e06');
assert.deepEqual(voice.assets, { ...voice11.assets, [added]: sample });
assert.deepEqual(voice.aliases.australia, { ...voice11.aliases.australia, [clip]: added });
assert.deepEqual(voice.chunks!.slice(0, -1), voice11.chunks);
assert.equal(voice.chunks!.at(-1)!.sha256, sample.sha256);
for (const version of [42, 43, 44, 45, 46, 47, 48]) {
  const previousRelease = catalog(version).australia;
  checked(previousRelease.revision + '/australia.json', previousRelease);
  checked(voiceManifestPath(previousRelease.voicePack), previousRelease.voicePack);
  const previousVoice = manifest(previousRelease);
  assert.deepEqual(voice11.assets, previousVoice.assets);
  assert.deepEqual(voice11.chunks, previousVoice.chunks);
  assert.deepEqual(voice11.aliases, previousVoice.aliases);
}
const draft = catalog(41).australia;
checked('20/australia.json', draft);
const draftVoice = manifest(draft);
assert.deepEqual(voice11.assets, draftVoice.assets);
assert.deepEqual(voice11.chunks, draftVoice.chunks);
assert.deepEqual(voice11.aliases, draftVoice.aliases);
for (const [id, asset] of Object.entries(priorVoice.assets))
  assert.deepEqual(voice.assets[id], asset);
for (const [key, id] of Object.entries(priorVoice.aliases.australia))
  assert.equal(voice.aliases.australia[key], id);
for (const chunk of priorVoice.chunks!)
  assert.ok(voice.chunks!.some((c) => c.sha256 === chunk.sha256));
for (const chunk of voice.chunks!) checked(voiceChunkPath(chunk), chunk);
const files = voicePackFiles(voice);
const previous = voicePackFiles(priorVoice);

const existing = new Set<string>();
for (const entry of Object.values(before) as (typeof current)[])
  if (entry.voicePack) for (const sha of voicePackFiles(manifest(entry)).keys()) existing.add(sha);
const newFiles = [...files.values()].filter((a) => !previous.has(a.sha256));
const incremental = newFiles.reduce((n, a) => n + a.sizeBytes, 0);
const quality = JSON.parse(read('docs/PHASE_5D_SYDNEY_VOICE_QUALITY.json')).quality;
const [header, ...data] = read('docs/PHASE_5D_VOICE_COVERAGE.tsv').trimEnd().split('\n');
const keys = header.split('\t');
const requests = data
  .filter((s) => s.startsWith('australia\t'))
  .map((s) => Object.fromEntries(s.split('\t').map((v, i) => [keys[i], v])));
assert.equal(requests.length, 662);
assert.equal(requests.filter((r) => r.formal_assessment === 'true').length, 28);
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
  Sydney: 'sˈɪdni',
  'Circular Quay': 'kˈiː',
  gust: 'ɡˈʌst',
  gusts: 'ɡˈʌsts',
  exposed: 'spˈoʊzd',
  sheltered: 'ʃˈɛlt',
  advisory: 'dvˈaɪz',
  likely: 'lˈaɪkli',
  expected: 'spˈɛkt',
  closure: 'klˈoʊʒ',
  whereas: 'wˈɛɹæz',
  although: 'lðˈoʊ',
  'even if': 'iːvən ɪf',
  postpone: 'pˈoʊn',
  contingency: 'tˈɪndʒənsi',
  reassess: 'sˈɛs',
  threshold: 'θɹˈɛʃ',
  accessibility: 'səbˈɪl',
  suspended: 'spˈɛnd',
  recommendation: 'ɛndˈeɪʃən',
  "I'd": 'aɪd',
};
const signals = Object.values(quality) as {
  normalizedText: string;
  phonemes: string;
  audio: {
    durationSeconds: number;
    peakDbfs: number;
    rmsDbfs: number;
    sampleRateHz: number;
    bitrate: string;
  };
}[];
for (const [word, sound] of Object.entries(sounds))
  assert.ok(
    signals.some(
      (s) =>
        s.normalizedText.toLowerCase().includes(word.toLowerCase()) && s.phonemes.includes(sound),
    ),
    word,
  );
for (const { normalizedText, phonemes, audio: a } of signals) {
  assert.ok(
    a.durationSeconds >= 0.12 &&
      a.durationSeconds <= 120 &&
      a.peakDbfs < 0 &&
      a.peakDbfs >= -32 &&
      a.rmsDbfs >= -45 &&
      a.rmsDbfs <= -8 &&
      a.sampleRateHz === 24000 &&
      a.bitrate === '48k',
  );
  if (normalizedText.includes('Bondi')) assert.match(phonemes, /bˈ(?:ɑː|ɒ)ndaɪ/);
  if (normalizedText.includes('Circular Quay')) assert.ok(phonemes.includes('kˈiː'));
}

console.log({
  requests: requests.length,
  identities: audio.length - 1,
  files: files.size,
  inherited: previous.size,
  incremental,
  newFiles: newFiles.length,
  globalNew: newFiles.filter((a) => !existing.has(a.sha256)).length,
  total: [...files.values()].reduce((n, a) => n + a.sizeBytes, 0),
  chunks: voice.chunks!.length,
  quality: Object.keys(quality).length,
});
