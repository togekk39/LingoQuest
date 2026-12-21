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
function checkpoints(study: boolean, postpone = false) {
  const alternate = new Map([
    ['revise', 1],
    ['defend', 2],
    ['notify', 2],
    ['move', 1],
    ['objection', 1],
    ['amend', 1],
    ['announce', 1],
  ]);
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
        e.options
          ? { optionId: e.correctOptionId }
          : { text: e.acceptedAnswers[postpone ? (alternate.get(s.riskTurn) ?? 0) : 0] },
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
    [a, main, 'The museum is open.'],
    ['The guide is available.', main, b],
    ['The museum is open.', 'On Friday, the guide is available.', main],
    ['The museum is open;', 'on Friday the guide is available.', main],
    ['The museum is open\n\nOn Friday, the guide is available.', main],
    ['The museum is open\r\n \r\nOn Friday, the guide is available.', main],
    ['The museum is open\u2029On Friday, the guide is available.', main],
    [main, a, 'The guide is available on Friday.'],
    [main, b, 'The museum is closed.'],
    [a, main, 'The guide is not available.'],
  ])
    assert.notEqual(key(bad.join(' ')), 'frame:0');
});

function replayReports(
  fixture: string,
  hash: string,
  distinct: number,
  counts: number[],
  checkDimensions = false,
) {
  const rows: {
    id: string;
    turn: string;
    text: string;
    expected: 'yes' | 'no';
    diag: string | null;
    alternate?: boolean;
  }[] = JSON.parse(readFileSync(new URL(fixture, import.meta.url), 'utf8'));
  assert.equal(
    createHash('sha256')
      .update(JSON.stringify(rows, null, 1) + '\n')
      .digest('hex'),
    hash,
  );
  assert.equal(new Set(rows.map((row) => row.text)).size, distinct);
  let valid = 0,
    blocked = 0,
    diagnostics = 0,
    advanced = 0,
    stopped = 0;
  const errors: string[] = [];
  const delayed = rows.some((r) => r.alternate)
    ? [checkpoints(false, true), checkpoints(true, true)]
    : [];
  for (const { id, turn, text, expected, diag, alternate } of rows) {
    const step = items.get('sydney-' + turn)!;
    const answer = { text };
    const verdict = assessRisk(step, answer);
    const good = expected === 'yes';
    if (good) valid++;
    else blocked++;
    if ((verdict.outcome === 'target') !== good) errors.push(id + ' ' + verdict.outcome);
    if (checkDimensions && good) {
      const form =
        /^(?:follow|unless|precaution|first|defend)(?:-|$)/.test(turn) ||
        (/^request(?:-|$)/.test(turn) && /\bis running\b/i.test(text));
      const dimensions = verdict.targets?.map((t) => t.dimension).sort();
      if (verdict.outcome === 'target')
        assert.deepEqual(dimensions, form ? ['grammar_production', 'writing'] : ['writing'], id);
    }
    if (diag) {
      diagnostics++;
      const grammar = diag === 'question_order' || diag === 'risk_first';
      if (
        verdict.error !== diag ||
        verdict.outcome !== (grammar ? 'incorrect' : 'context_mismatch') ||
        verdict.targets?.map((t) => t.dimension).join(' ') !==
          (grammar ? 'grammar_production' : 'writing')
      )
        errors.push(id + ' expected ' + diag + ', got ' + verdict.error);
    }
    if (!step.riskTurn) continue;
    for (const [i, path] of (alternate ? delayed : paths).entries()) {
      const previous = path.get(step.id)!;
      const snapshot = structuredClone(previous);
      const next = evaluateRisk(previous, facts, step, answer, !!i);
      assert.deepEqual(previous, snapshot, id);
      if (!!next.state !== good) errors.push(id + ' transition ' + i);
      if (next.state) {
        advanced++;
        assert.equal(next.state.history.at(-1)?.answer, text, id);
        assert.equal(next.state.history.length, previous.history.length + 1, id);
      } else stopped++;
    }
  }
  assert.deepEqual(errors, []);
  assert.deepEqual([valid, blocked, diagnostics, advanced, stopped], counts);
}

test('The 298 independent Core 25 cases preserve meaning, feedback and 308 transitions', () => {
  replayReports(
    './sydney-boundaries.json',
    '97bf3a5a7f03a83dbda22476278753a3ce17267af9bb2e71d939b4b327fe806e',
    256,
    [149, 149, 60, 154, 154],
  );
});

test('Core 26 review preserves the raw 385 pairs, credit and 434 required transitions', () => {
  replayReports(
    './sydney-reports.json',
    'aa4fca9219bcafbe3f5a06ecb2748cb3023362ff833028bf146111e6a7123b0e',
    281,
    [217, 168, 78, 230, 204],
    true,
  );
});

test('A complete supporting fact is used once across the entire report', () => {
  const support = 'The sheltered trail is open.';
  for (const turn of ['closure', 'update']) {
    const step = items.get('sydney-' + turn)!;
    const main = step.exercise.acceptedAnswers[0];
    for (const [i, path] of paths.entries()) {
      const previous = path.get(step.id)!;
      for (const text of [
        support + ' ' + main + ' ' + support,
        support + ' ' + support + ' ' + main,
        support + ' ' + main + ' The sheltered path is still open.',
      ]) {
        assert.equal(evaluateRisk(previous, facts, step, { text }, !!i).state, undefined, text);
      }
      assert.ok(evaluateRisk(previous, facts, step, { text: support + ' ' + main }, !!i).state);
    }
  }
});

test('A contradictory detail or unusable proposal affects only writing after a complete repair', () => {
  for (const [id, text, error] of [
    [
      'closure',
      'The exposed section is closed. The sheltered route remains closed.',
      'risk_status',
    ],
    [
      'closure',
      'The exposed section is closed. The sheltered trail is still closed.',
      'risk_status',
    ],
    ['propose', 'We could take the ferry if the service is suspended.', 'risk_alternative'],
    ['propose-later', 'We could take the lift if it is suspended.', 'risk_alternative'],
  ]) {
    const step = items.get('sydney-' + id)!;
    const verdict = assessRisk(step, { text });
    assert.equal(verdict.outcome, 'context_mismatch', text);
    assert.equal(verdict.error, error, text);
    assert.deepEqual(
      verdict.targets?.map((t) => t.dimension),
      ['writing'],
    );
    const unknown = assessRisk(step, { text: text + ' I have another question.' });
    assert.equal(unknown.outcome, 'ungradable');
    assert.deepEqual(unknown.targets, []);
  }
});

test('Core 27 review preserves 199 pairs, 54 diagnoses and 146 Story and Study decisions', () => {
  replayReports(
    './sydney-core27-review.json',
    'a853d466a89dff5b3baa37e602784b9cd99d34498692c3ff586617dabe595a06',
    199,
    [116, 83, 54, 88, 58],
    true,
  );
});

test('A service pronoun needs a named antecedent, and both clauses must use the same service', () => {
  for (const [suffix, vehicle, other] of [
    ['', 'ferry', 'bus'],
    ['-guided', 'bus', 'train'],
    ['-confirm', 'train', 'lift'],
    ['-later', 'lift', 'ferry'],
  ]) {
    const named = 'the ' + vehicle;
    for (const [turn, text, valid] of [
      ['unless', 'Unless it is suspended, we will take it.', false],
      ['unless', 'We will take it unless ' + named + ' is suspended.', true],
      ['unless', 'Unless the ' + other + ' is suspended, we will take it.', false],
      ['precaution', "We will check it in case it's suspended.", false],
      ['precaution', 'We will check it in case ' + named + ' service is suspended.', true],
      ['precaution', 'In case ' + named + ' is suspended, we will check the ' + other + '.', false],
      ['propose', 'We could take it only if it is running.', false],
      ['propose', 'We could take ' + named + ' only if the ' + other + ' is running.', false],
    ] as const) {
      const verdict = assessRisk(items.get('sydney-' + turn + suffix)!, { text });
      assert.equal(verdict.outcome === 'target', valid, text);
    }
  }
  for (const text of [
    'It is running.\n\nWe agreed to take it. If the service changes, we should reassess the plan.',
    'The ferry is running.\n\nWe agreed to take it. If the bus service changes, we should reassess the plan.',
    'The ferry is running.\n\nWe agreed to take it. If the service changes, we should not reassess the plan.',
  ]) {
    assert.notEqual(assessRisk(items.get('sydney-notify')!, { text }).outcome, 'target', text);
  }
});

test('A polite ending preserves the requested form and the boundary of the question', () => {
  const step = items.get('sydney-askRoom')!;
  const polite = assessRisk(step, { text: 'Can you confirm if the hall has a ramp, please?' });
  assert.equal(polite.outcome, 'target');
  assert.deepEqual(
    polite.targets?.map((t) => t.dimension),
    ['writing'],
  );
  for (const text of [
    'Can you confirm whether the library has a ramp, please?',
    'Can you confirm whether the hall has no ramp, please?',
    'Can you confirm whether the hall? has a ramp, please?',
  ])
    assert.notEqual(assessRisk(step, { text }).outcome, 'target', text);
  const inverted = assessRisk(step, {
    text: 'Can you confirm if does the hall have a ramp, please?',
  });
  assert.equal(inverted.error, 'question_order');
  assert.deepEqual(
    inverted.targets?.map((t) => t.dimension),
    ['grammar_production'],
  );
});

test('Reported closures keep their source with or without that in isolation and in a full report', () => {
  for (const [stage, source, place, rest] of [
    [
      '',
      'advisory',
      'exposed section',
      'Gusts may occur at eleven. The ferry might still be running.',
    ],
    ['-guided', 'notice', 'bridge', 'Gusts may occur at ten. The bus might still be running.'],
    ['-confirm', 'bulletin', 'beach', 'Gusts may occur at two. The train has not been confirmed.'],
    ['-later', 'report', 'park', 'Gusts may occur at noon. The lift might still be running.'],
  ]) {
    for (const name of ['closure', 'update']) {
      const step = items.get('sydney-' + name + stage)!;
      const ending = name === 'closure' ? '' : ' ' + rest;
      for (const link of [' that', '']) {
        const text =
          'The ' + source + ' confirms' + link + ' the ' + place + ' is closed.' + ending;
        assert.equal(assessRisk(step, { text }).outcome, 'target', text);
        for (const wrong of [
          text.replace(source, 'radio'),
          text.replace('is closed', 'is open'),
          text.replace('the ' + place + ' is', 'is'),
        ])
          assert.notEqual(assessRisk(step, { text: wrong }).outcome, 'target', wrong);
      }
    }
  }
});

test('Core 28 review preserves 495 inputs, 125 diagnoses and 594 Story and Study decisions', () => {
  replayReports(
    './sydney-core28-review.json',
    'd6aeca2a31aef51cb6f3a932ec19e9c7256a91adb0a740916d2c360f518a984f',
    495,
    [274, 221, 125, 356, 238],
  );
});

test('Polite questions preserve the operator source, sailing, service and assessed form', () => {
  const dispatch = items.get('sydney-dispatch')!;
  for (const [i, [sailing, time, service]] of [
    ['ten', "ten o'clock", 'running'],
    ['eleven', "eleven o'clock", 'suspended'],
    ['noon', 'noon', 'unknown'],
  ].entries()) {
    for (const [text, grammar] of [
      [`Is the ${time} ferry running, please?`, true],
      [`Could you check the ${time} ferry, please?`, false],
    ] as const) {
      for (const [mode, path] of paths.entries()) {
        const { state, verdict } = evaluateRisk(
          path.get(dispatch.id)!,
          facts,
          dispatch,
          { text },
          !!mode,
        );
        assert.equal(state?.sailing, sailing, text);
        assert.equal(state?.service, service, text);
        assert.deepEqual(state?.history.at(-1)?.sources, [sailing], text);
        assert.equal(state?.history.at(-1)?.reply, dispatch.storyReplies![i].line.en, text);
        assert.deepEqual(
          verdict.targets?.map((t) => t.dimension).sort(),
          grammar ? ['grammar_production', 'writing'] : ['writing'],
          text,
        );
      }
    }
  }
  const room = items.get('sydney-askRoom')!;
  for (const [text, dimensions] of [
    ['Does the hall have a ramp for wheelchair users?', ['grammar_production', 'writing']],
    ['Could you confirm whether the hall has a ramp for wheelchair users?', ['writing']],
  ] as const) {
    assert.deepEqual(
      assessRisk(room, { text })
        .targets?.map((t) => t.dimension)
        .sort(),
      dimensions,
      text,
    );
  }
});

test('Core 29 review preserves 303 inputs, 79 diagnoses and 330 Story and Study decisions', () => {
  replayReports(
    './sydney-core29-review.json',
    'fcdfcfc516dabfb082deda12eb780b08d496412b8c8c8a638b1c931a6a572bdd',
    303,
    [152, 151, 79, 172, 158],
  );
});
