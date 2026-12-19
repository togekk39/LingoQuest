import { exerciseAnswerKey } from '@lingoquest/contracts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CHAPTER_CATALOG_FILE, parseChapterPack, type RiskState } from '@lingoquest/course-pack';
import { beginRisk, evaluateRisk } from '../src/risk';
import { assessRisk } from '../src/risk-assessment';
import type { TravelExerciseStep, TravelMission, TravelStep } from '../src/travel-content';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const revision = JSON.parse(read(CHAPTER_CATALOG_FILE)).chapters.australia.revision;
const story = parseChapterPack(read(revision + '/australia.json'), 'australia').story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const items = new Map(
  ([...missions.flatMap((m) => m.steps), ...story.practice] as TravelStep[])
    .filter((s): s is TravelExerciseStep => s.type === 'exercise')
    .map((s) => [s.id, s]),
);

// Recreate the independent review inputs from 66224f62 without consulting the answer frames.
// Se reproducen los casos de la revisión de 66224f62 sin consultar los marcos de respuesta.
type Row = {
  id: string;
  group: string;
  turn: string;
  text: string;
  want: 'target' | 'block';
  reason: string | null;
  dim?: string;
};
const list: Row[] = [];
function add(
  group: string,
  turn: string,
  text: string,
  want: 'target' | 'block',
  reason: string | null,
  dim?: string,
) {
  const prev = list.find((r) => r.turn === turn && r.text === text);
  if (prev) {
    assert.equal(prev.want, want);
    return;
  }
  list.push({
    id: 'I' + String(list.length + 1).padStart(3, '0'),
    group,
    turn,
    text,
    want,
    reason,
    dim,
  });
}
const pairs = (
  group: string,
  turn: string,
  good: string,
  bad: string,
  reason: string,
  dim = 'writing',
) => {
  add(group, turn, good, 'target', null, dim);
  add(group, turn, bad, 'block', reason);
};
const perm = (xs: string[]): string[][] =>
  !xs.length
    ? [[]]
    : xs.flatMap((x, i) => perm(xs.filter((_, j) => i !== j)).map((p) => [x, ...p]));
for (const [c, g, f, s] of [
  [
    'The exposed section is closed.',
    'There could be gusts at eleven.',
    'The ferry might still be running.',
    'The sheltered trail is open.',
  ],
  [
    'The current advisory confirms that the exposed part of the coastal trail at Bondi has been closed.',
    'At eleven, gusts may occur on the Bondi coast.',
    'We need to confirm whether the harbour ferry from Circular Quay is operating.',
    'The sheltered path at Bondi is still open.',
  ],
]) {
  for (const terms of perm([c, g, f, s])) {
    const raw = terms.join(' ');
    for (const turn of ['closure', 'gusts', 'unknown', 'update'])
      pairs('four', turn, raw, raw.replace(/(sheltered.*?)open\./, '$1closed.'), 'status');
  }
  for (const t of ['closure', 'gusts', 'unknown'] as const) {
    const first = { closure: c, gusts: g, unknown: f }[t];
    pairs(
      'single',
      t,
      first,
      first
        .replace('closed', 'open')
        .replace('at eleven', 'at ten')
        .replace('At eleven', 'At ten')
        .replace('from Circular Quay', 'from Bondi')
        .replace('might still be running', 'is definitely running'),
      'fact',
    );
  }
}
const orders = (a: string, b: string) => [
  a[0].toUpperCase() + a.slice(1) + ', ' + b + '.',
  b[0].toUpperCase() + b.slice(1) + ' ' + a + '.',
];
for (const [n, [v, trip, subject, time, place, wrong]] of [
  ['ferry', 'outing', 'exposed section', 'eleven', 'sheltered trail', 'bus'],
  ['bus', 'trip', 'bridge', 'ten', 'garden', 'train'],
  ['train', 'walk', 'beach', 'two', 'library', 'lift'],
  ['lift', 'workshop', 'park', 'noon', 'studio', 'ferry'],
].entries()) {
  const stage = ['', '-guided', '-confirm', '-later'][n];
  const id = (s: string) => s + stage;
  const subj = 'the ' + v + ' service';
  const slot = 'The ' + subject + ' is closed. At ' + time + ', there might be gusts.';
  const vg = n ? [v] : ['ferry', 'harbor ferry', 'harbour ferry'];
  for (const nv of vg) {
    for (const verb of ['running', 'operating']) {
      const a = 'The ' + nv + ' service could still be ' + verb + '.';
      const b = 'We need to confirm whether the ' + nv + ' service is ' + verb + '.';
      for (const form of [a, b]) {
        pairs(
          'named',
          id('unknown'),
          form,
          form.replace(nv + ' service', wrong + ' service'),
          'scope',
        );
        pairs(
          'named',
          id('update'),
          form + ' ' + slot,
          form.replace(nv + ' service', wrong + ' service') + ' ' + slot,
          'scope',
        );
      }
      const r = 'Could you check if the ' + nv + ' service is ' + verb + ', please?';
      pairs(
        'request',
        id('request'),
        r,
        r.replace('if the ' + nv + ' service is', 'if is the ' + nv + ' service'),
        'question_order',
        verb === 'running' ? 'grammar_production writing' : 'writing',
      );
      const handover =
        'The ' +
        nv +
        ' service is ' +
        verb +
        '.\n\nWe agreed to take the ' +
        v +
        '. If ' +
        ['the service changes', 'the lift stops working', 'the ramp closes', 'the weather changes'][
          n
        ] +
        ', we should reassess the plan.';
      for (const [s, good] of [
        ['named-notify', handover],
        ['plain-notify', handover.replace(nv + ' service is', nv + ' is')],
      ])
        pairs(s, id('notify'), good, good.replace('is ' + verb, 'is not ' + verb), 'status');
    }
  }
  for (const s of orders('if ' + subj + ' isn’t operating', 'we’ll put off the ' + trip))
    pairs(
      'first',
      id('first'),
      s,
      s.replace('we’ll', 'we won’t').replace('We’ll', 'We won’t'),
      'reverse',
      'grammar_production writing',
    );
  for (const s of orders('unless ' + subj + ' is suspended', 'we will take the ' + v))
    pairs(
      'unless',
      id('unless'),
      s,
      s.replace('is suspended', 'is not suspended'),
      'reverse',
      'grammar_production writing',
    );
  for (const s of orders('in case ' + subj + ' is suspended', 'we will check the ' + v))
    pairs(
      'precaution',
      id('precaution'),
      s,
      s.replace('in case', 'if').replace('In case', 'If'),
      'precaution',
      'grammar_production writing',
    );
  for (const s of orders(
    'although the ' + place + ' is open',
    'the ' + ['group', 'team', 'class', 'crew'][n] + ' is tired',
  ))
    pairs(
      'concession',
      id('although'),
      s,
      s.replace('is open', 'is closed'),
      'status',
      'grammar_production writing',
    );
  const t = 'Could you tell me whether the ' + subject + ' is still closed?';
  pairs(
    'follow',
    id('follow'),
    t,
    t.replace('whether the ' + subject + ' is', 'whether is the ' + subject),
    'question_order',
    'grammar_production writing',
  );
  add(
    'direct',
    id('follow'),
    'Is the ' + subject + ' still closed?',
    'target',
    null,
    'grammar_production writing',
  );
}

assert.equal(
  createHash('sha256')
    .update(JSON.stringify(list, null, 2) + '\n')
    .digest('hex'),
  'de20fd5875037e78b08e1f40035a648a09bd102b765bfcb349d7a3bd6eb01e07',
);
assert.equal(new Set(list.map((row) => row.text)).size, 320);
assert.equal(list.length, 624);
const facts = story.chapter.riskSources!;
function checkpoints(study: boolean) {
  let current: RiskState | undefined;
  const states = new Map<string, RiskState>();
  for (const m of missions) {
    current = beginRisk(m, current, study);
    for (const s of m.steps) {
      if (s.type !== 'exercise' || !s.riskTurn) continue;
      states.set(s.id, current);
      const e = s.exercise;
      const next = evaluateRisk(
        current,
        facts,
        s,
        e.options ? { optionId: e.correctOptionId } : { text: e.acceptedAnswers[0] },
        study,
      );
      assert.ok(next.state, s.id);
      current = next.state;
    }
  }
  return states;
}
const paths = [checkpoints(false), checkpoints(true)];
test('Sydney preserves all 624 reviewed answers and controls across 966 Story and Study transitions', () => {
  const missed: string[] = [],
    advanced: string[] = [],
    diagnostics: string[] = [];
  let valid = 0,
    controls = 0,
    passes = 0,
    blocks = 0;
  for (const row of list) {
    const { id, text } = row;
    const step = items.get('sydney-' + row.turn)!;
    const answer = { text },
      verdict = assessRisk(step, answer);
    const good = row.want === 'target';
    if (good) {
      valid++;
      if (
        verdict.outcome !== 'target' ||
        verdict.targets
          ?.map((t) => t.dimension)
          .sort()
          .join(' ') !== row.dim
      )
        missed.push(id);
    } else {
      controls++;
      assert.notEqual(verdict.outcome, 'target', id);
      if (
        row.reason === 'precaution' &&
        (verdict.outcome !== 'context_mismatch' ||
          verdict.error !== 'risk_precaution' ||
          verdict.targets?.map((t) => t.dimension).join(' ') !== 'writing')
      )
        diagnostics.push(id);
      if (row.reason === 'question_order') assert.equal(verdict.error, 'question_order', id);
    }
    if (row.turn.includes('-')) continue;
    for (const [i, path] of paths.entries()) {
      const before = path.get(step.id)!;
      const raw = structuredClone(before);
      const next = evaluateRisk(before, facts, step, answer, !!i);
      assert.deepEqual(before, raw, id);
      assert.equal(next.verdict.outcome, verdict.outcome, id);
      if (!!next.state !== good) advanced.push(id);
      if (next.state) {
        passes++;
        assert.equal(next.state.history.at(-1)?.answer, text, id);
        assert.equal(next.state.history.length, before.history.length + 1, id);
        assert.equal(next.state.service, before.service, id);
      } else blocks++;
    }
  }
  console.log({
    revision,
    valid,
    controls,
    passes,
    blocks,
    missed: missed.length,
    transitions: advanced.length,
    diagnostics: diagnostics.length,
  });
  assert.deepEqual(
    { missed, advanced, diagnostics },
    { missed: [], advanced: [], diagnostics: [] },
  );
  assert.deepEqual([valid, controls, passes, blocks], [322, 302, 500, 466]);
});

test('Adjacent supporting facts cannot borrow qualifiers, repeat a kind or replace the main claim', () => {
  const key = (text: string) =>
    exerciseAnswerKey(
      {
        projectEnglish: true,
        messageFrames: [[[''], ['The class starts at nine.'], ['']]],
        messageDetails: [
          [['The museum is open.'], ['', 'on Friday']],
          [['The guide is available.'], ['', 'at noon']],
        ],
      },
      text,
    );
  const main = 'The class starts at nine.',
    a = 'The museum is open on Friday.',
    b = 'The guide is available at noon.';
  for (const good of [
    [a, b, main],
    [b, a, main],
    [main, b, a],
    [main, a, b],
    [a, main, b],
  ])
    assert.equal(key(good.join(' ')), 'frame:0');
  for (const bad of [
    [a, b],
    [main, a, a],
    [main, a, 'The guide is available on Friday.'],
    [main, b, 'The museum is closed.'],
    [a, main, 'The guide is not available.'],
  ])
    assert.notEqual(key(bad.join(' ')), 'frame:0');
});
