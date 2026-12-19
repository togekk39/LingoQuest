import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import type { AnswerOutcome } from '@lingoquest/contracts';
import { parseChapterPack, type RiskState } from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelStep, TravelMission } from '../src/travel-content';
import { assessRisk } from '../src/risk-assessment';
import { beginRisk, evaluateRisk } from '../src/risk';

const url = new URL('../../../apps/mobile/public/chapter-packs/23/australia.json', import.meta.url);
const { story } = parseChapterPack(readFileSync(url, 'utf8'), 'australia');
const steps = new Map(
  ([...story!.chapter.missions.flatMap((m) => m.steps), ...story!.practice] as TravelStep[])
    .filter((s): s is TravelExerciseStep => s.type === 'exercise')
    .map((s) => [s.id, s]),
);

// Expectations from the independent review at 85cd9cef. Count each task and text once.
// Resultados previstos en la revisión independiente de 85cd9cef. Se cuenta una vez cada par de actividad y texto.
const stages = ['', '-guided', '-confirm', '-later'];
test('Sydney combines known facts, names, locations, modals and time across four stages', () => {
  const seen = new Set<string>(),
    texts = new Set<string>();
  let controls = 0;

  for (const [i, suf] of stages.entries()) {
    const tr = ['ferry', 'bus', 'train', 'lift'][i],
      tm = ['eleven', 'ten', 'two', 'noon'][i],
      who = ['advisory', 'notice', 'bulletin', 'report'][i],
      thing = ['exposed part of the coastal trail', 'bridge', 'beach', 'park'][i],
      act = ['outing', 'trip', 'walk', 'workshop'][i];

    function add(
      kind: string,
      id: string,
      expected: AnswerOutcome | 'reject',
      text: string,
      dimensions?: string,
    ) {
      const name = 'sydney-' + id + suf,
        key = JSON.stringify([name, text]);
      if (seen.has(key)) return;
      seen.add(key);
      texts.add(text);
      const step = steps.get(name)!;
      const r = assessRisk(step, { text });
      const message = [name, kind, text, r.error].join(' ');
      if (expected !== 'target') controls++;
      if (expected === 'reject') assert.notEqual(r.outcome, 'target', message);
      else assert.equal(r.outcome, expected, message);
      if (expected === 'target') {
        assert.equal(r.error, undefined, message);
        assert.ok(r.targets?.length, message);
        assert.ok(
          r.targets?.every((t) => t.targetId === 'pattern.sydney.' + id),
          message,
        );
      }
      if (dimensions)
        assert.equal(
          r.targets
            ?.map((t) => t.dimension)
            .sort()
            .join(' '),
          dimensions,
          message,
        );
    }
    const uncertain = 'The ' + tr + ' might still be running.';
    const base = 'The ' + thing + ' has been closed.';
    const gust = 'Gusts could hit the coast at ' + tm + '.';
    const trans = i ? [tr] : ['ferry', 'harbor ferry', 'harbour ferry'];
    for (const v of trans)
      for (const verb of ['operating', 'running'])
        for (const m of ['may', 'could', 'might']) {
          const t = 'The ' + v + ' ' + m + ' be ' + verb + '.';
          add('uncertainty', 'unknown', 'target', t, 'writing');
          add('uncertainty + report', 'update', 'target', t + ' ' + gust + ' ' + base, 'writing');
          // The first 504 probes already cover the other forms with still.
          // Los primeros 504 casos ya cubren las demás formas con still.
          if (
            !(v === tr && verb === 'running') &&
            !(v === 'harbor ferry' && m === 'may' && verb === 'operating')
          )
            add(
              'still',
              'unknown',
              'target',
              'The ' + v + ' ' + m + ' still be ' + verb + '.',
              'writing',
            );
          add(
            'mixed certainty',
            'update',
            'reject',
            gust + ' ' + base + ' The ' + v + ' is definitely ' + verb + '.',
          );
        }
    for (const m of ['may', 'could', 'might']) {
      for (const attr of ['The ' + who + ' says that ', 'The ' + who + ' says ']) {
        for (const main of [
          'at ' + tm + ' gusts ' + m + ' occur.',
          'gusts ' + m + ' hit the coast at ' + tm + '.',
        ]) {
          const x = attr + main;
          for (const y of [
            [base, uncertain, x],
            [base, x, uncertain],
            [x, uncertain, base],
            [x, base, uncertain],
            [uncertain, base, x],
            [uncertain, x, base],
          ]) {
            add('permutation', 'update', 'target', y.join(' '), 'writing');
            add('wrong authority', 'update', 'reject', y.join(' ').replace('The ' + who, 'Sam'));
            add('wrong time', 'update', 'reject', y.join(' ').replace('at ' + tm, 'at midnight'));
            add(
              'wrong closure',
              'update',
              'reject',
              y.join(' ').replace('has been closed', 'is open'),
            );
          }
        }
      }
      const g = 'At ' + tm + ', gusts ' + m + ' occur.';
      add('right closure', 'gusts', 'target', base + ' ' + g, 'writing');
      add('wrong status', 'gusts', 'reject', base + ' ' + g + ' The ' + thing + ' is open.');
      if (!i) {
        add('right 2nd status', 'gusts', 'target', g + ' The sheltered trail is open.', 'writing');
        add(
          'right 2nd status',
          'gusts',
          'target',
          g + ' The ferry service has not been confirmed.',
          'writing',
        );
        add(
          'right location',
          'gusts',
          'target',
          'Gusts ' + m + ' occur at eleven in Sydney.',
          'writing',
        );
        add(
          'wrong location',
          'gusts',
          'context_mismatch',
          'Gusts ' + m + ' occur at eleven in Tokyo.',
          'writing',
        );
      }
    }
    for (const t of trans)
      for (const f of ['Can you', 'Could you'])
        for (const type of ['if', 'whether'])
          for (const pred of ['running', 'operating']) {
            const partial = ' check ' + type + ' the ' + t + ' is ' + pred;
            const dim = pred === 'running' ? 'grammar_production writing' : 'writing';
            add('trailing polite', 'request', 'target', f + partial + ', please?', dim);
            add('fronted polite', 'request', 'target', f + ' please' + partial + '?', dim);
            add(
              'wrong object',
              'request',
              'reject',
              f + partial.replace('the ' + t, 'the taxi') + '?',
            );
          }
    for (const t of trans)
      for (const v of ['put off', 'postpone'])
        for (const w of ['we’ll', 'we will'])
          for (const neg of ["isn't", 'is not']) {
            const a = w + ' ' + v + ' the ' + act,
              b = 'if the ' + t + ' ' + neg + ' operating';
            for (const txt of [a + ' ' + b, b + ', ' + a]) {
              add('conditional', 'first', 'target', txt + '.', 'grammar_production writing');
              add(
                'conditional + contradict',
                'first',
                'reject',
                txt + '. The ' + t + ' is running.',
              );
              add('inverted', 'first', 'reject', txt.replace(neg, 'is') + '.');
            }
          }
    if (!i) {
      for (const t of ['ferry service', 'service']) {
        add(
          'service condition',
          'first',
          'target',
          'If the ' + t + " isn't running, we'll put off the outing.",
        );
        add(
          'service condition',
          'first',
          'target',
          "We'll postpone the outing if the " + t + ' is not operating.',
        );
      }
      add(
        'correct place',
        'closure',
        'target',
        'The exposed section is closed in Sydney.',
        'writing',
      );
      add(
        'correct place',
        'unknown',
        'target',
        'The ferry might still be running at Circular Quay.',
        'writing',
      );
      add(
        'correct place',
        'update',
        'target',
        base + ' ' + gust + ' The ferry has not been confirmed at Circular Quay.',
        'writing',
      );
      add(
        'wrong place',
        'unknown',
        'context_mismatch',
        'The ferry might still be running at Wellington.',
        'writing',
      );
      add(
        'correct extra',
        'closure',
        'target',
        'The exposed section is closed. The sheltered trail is open.',
        'writing',
      );
      add(
        'wrong extra',
        'closure',
        'reject',
        'The exposed section is closed. The sheltered trail is closed.',
      );
    }
  }

  assert.equal(seen.size, 1673);
  assert.equal(texts.size, 1649);
  assert.equal(controls, 1069);
});
test('Sydney diagnoses the affected dimension even when a different verb or conjunction is used', () => {
  const unique = new Set<string>();

  for (const [i, suf] of stages.entries()) {
    const t = ['ferry', 'bus', 'train', 'lift'][i],
      time = ['eleven', 'ten', 'two', 'noon'][i],
      place = ['exposed section', 'bridge', 'beach', 'park'][i];
    for (const [name, txt, err, dim] of [
      ...['definitely running', 'definitely operating', 'running', 'operating'].flatMap((pred) => [
        ['unknown', 'The ' + t + ' is ' + pred + '.', 'risk_inference', 'writing'],
        [
          'update',
          'The ' +
            place +
            ' is closed. There may be gusts at ' +
            time +
            '. The ' +
            t +
            ' is ' +
            pred +
            '.',
          'risk_inference',
          'writing',
        ],
      ]),
      ...['operating', 'running'].flatMap((pred) =>
        ['if', 'whether'].map((link) => [
          'request',
          'Could you check ' + link + ' is the ' + t + ' ' + pred + '?',
          'question_order',
          'grammar_production',
        ]),
      ),
      ['gusts', 'Gusts will definitely occur at ' + time + '.', 'risk_probability', 'writing'],
      ['closure', 'The ' + place + ' might be closed.', 'risk_probability', 'writing'],
      ['unknown', 'The ' + t + ' has been cancelled.', 'risk_inference', 'writing'],
      ['unknown', 'The ' + t + ' is suspended.', 'risk_inference', 'writing'],
    ]) {
      const step = steps.get('sydney-' + name + suf)!;
      const result = assessRisk(step, { text: txt });
      unique.add(txt);
      assert.equal(result.outcome, dim === 'writing' ? 'context_mismatch' : 'incorrect', txt);
      assert.equal(result.error, err, txt);
      assert.deepEqual(
        result.targets,
        [{ targetId: 'pattern.sydney.' + name, dimension: dim }],
        txt,
      );
    }
  }
  assert.equal(unique.size, 64);
});
test('Sydney keeps each location and each extra detail bound to its source', () => {
  for (const [id, text] of [
    [
      'update',
      'The ferry has not been confirmed at Circular Quay. Gusts might occur at eleven in Sydney. The exposed section is closed. The sheltered trail is open.',
    ],
    [
      'closure',
      'The sheltered trail is open. The latest advisory confirms that the exposed section is closed at Bondi.',
    ],
    [
      'gusts',
      'The ferry service has not been confirmed. At eleven, there may be gusts in Sydney. The exposed section is closed.',
    ],
    ['unknown', 'The harbour ferry could be running from Circular Quay.'],
    ['first', "We'll put off the outing if the harbour ferry service isn't running."],
  ])
    assert.equal(assessRisk(steps.get('sydney-' + id)!, { text }).outcome, 'target', text);
  for (const [id, text] of [
    [
      'update',
      'The ferry has not been confirmed at Bondi. Gusts might occur at eleven at Circular Quay. The exposed section is closed.',
    ],
    ['closure', 'The exposed section is closed at Circular Quay.'],
    ['gusts', 'There might be gusts at eleven. The ferry service has been confirmed.'],
    ['gusts', 'There may be gusts at eleven in Sydney. The sheltered trail is closed.'],
    ['unknown', 'The ferry is operating at Circular Quay.'],
    ['first', "If the ferry service is delayed, we'll put off the outing."],
  ])
    assert.notEqual(assessRisk(steps.get('sydney-' + id)!, { text }).outcome, 'target', text);
});

// The independent cd308421 review used 956 distinct submissions across 988 task/text pairs.
// La revisión independiente de cd308421 usó 956 respuestas distintas en 988 pares de tarea y texto.
function reportCases() {
  type Case = { id: string; text: string; expected: AnswerOutcome | 'reject'; dimensions?: string };
  const cases = new Map<string, Case>();
  function add(id: string, text: string, expected: Case['expected'], dimensions?: string) {
    const entry = { id: 'sydney-' + id, text, expected, dimensions };
    const key = JSON.stringify([id, text]);
    if (cases.has(key)) assert.deepEqual(cases.get(key), entry);
    cases.set(key, entry);
  }
  const services = ['ferry', 'bus', 'train', 'lift'];
  const grammar = 'grammar_production writing';
  for (const [i, suffix] of stages.entries()) {
    const service = services[i];
    const trip = ['outing', 'trip', 'walk', 'workshop'][i];
    const names = i ? [service] : ['ferry', 'harbor ferry', 'harbour ferry'];
    for (const noun of names.flatMap((n) => [n, n + ' service']))
      for (const condition of ['is not operating', "isn't running", 'is suspended'])
        for (const verb of ['postpone', 'put off'])
          for (const first of [true, false]) {
            const sentence = (clause: string, action: string) =>
              first
                ? 'If the ' + noun + ' ' + clause + ', we’ll ' + action + ' the ' + trip + '.'
                : "We'll " + action + ' the ' + trip + ' if the ' + noun + ' ' + clause + '.';
            const id = 'first' + suffix;
            const valid = sentence(condition, verb);
            add(id, valid, 'target', grammar);
            add(id, sentence('is operating', verb), 'reject');
            add(id, sentence(condition, 'cancel'), 'reject');
            add(id, valid + ' We will take it anyway.', 'reject');
          }
    for (const verb of ['running', 'operating'])
      for (const opt of ['if', 'whether'])
        for (const pronoun of ['Can', 'Could']) {
          const start = pronoun + ' you please check ' + opt + ' ';
          const id = 'request' + suffix;
          add(
            id,
            start + 'the ' + service + ' is ' + verb + '?',
            'target',
            verb === 'running' ? grammar : 'writing',
          );
          add(
            id,
            start + 'is the ' + service + ' ' + verb + '?',
            'incorrect',
            'grammar_production',
          );
          add(id, start + 'the ' + services[(i + 1) % 4] + ' is ' + verb + '?', 'reject');
        }
  }

  const facts = {
    closure: 'The exposed section is closed.',
    gusts: 'Gusts may occur at eleven.',
    unknown: 'The ferry may still be operating.',
  };
  function location(id: keyof typeof facts, subject: string, predicate: string, wrong: string) {
    const places =
      id === 'unknown' ? ['at Circular Quay', 'from Circular Quay'] : ['at Bondi', 'in Sydney'];
    const [a, b] = Object.entries(facts)
      .filter(([key]) => key !== id)
      .map(([, value]) => value);
    for (const place of [...places, wrong])
      for (const middle of [true, false]) {
        const text =
          [subject, ...(middle ? [place, predicate] : [predicate, place])].join(' ') + '.';
        const expected = place === wrong ? 'reject' : 'target';
        const dim = place === wrong ? undefined : 'writing';
        add(id, text, expected, dim);
        for (const words of [
          [a, b, text],
          [a, text, b],
          [text, a, b],
          [b, a, text],
          [b, text, a],
          [text, b, a],
        ])
          add('update', words.join(' '), expected, dim);
      }
  }
  location('closure', 'The exposed section', 'is closed', 'in Wellington');
  location(
    'closure',
    'The current advisory confirms that the exposed part of the trail',
    'is closed',
    'at Circular Quay',
  );
  location('unknown', 'The ferry', 'might still be running', 'at Bondi');
  location('unknown', 'The harbour ferry', 'has not been confirmed', 'in Wellington');
  for (const modal of ['might', 'could', 'may']) {
    location('gusts', 'There ' + modal + ' be gusts', 'at eleven', 'in Tokyo');
    location('gusts', 'The advisory says gusts ' + modal + ' occur', 'at eleven', 'in Wellington');
  }
  const closure = facts.closure,
    gusts = 'Gusts might occur at eleven.',
    unknown = 'The ferry might still be operating.';
  const update = [closure, gusts, unknown].join(' ');
  for (const extra of [
    'The sheltered trail is open.',
    'The sheltered trail is still open.',
    'The sheltered trail at Bondi is open.',
    'The sheltered trail is open at Bondi.',
  ])
    for (const [id, claim] of Object.entries({ closure, gusts, unknown, update }))
      for (const text of [extra + ' ' + claim, claim + ' ' + extra]) {
        add(id, text, 'target', 'writing');
        add(id, text.replace('open', 'closed'), 'reject');
      }
  return [...cases.values()];
}

const reports = reportCases();
test('Sydney binds locations to claims and handles service names throughout remediation', () => {
  assert.equal(reports.length, 988);
  assert.equal(new Set(reports.map((r) => r.text)).size, 956);
  assert.equal(reports.filter((r) => r.expected !== 'target').length, 500);
  for (const { id, text, expected, dimensions } of reports) {
    const r = assessRisk(steps.get(id)!, { text });
    const message = id + ' ' + text;
    if (expected === 'reject') {
      assert.notEqual(r.outcome, 'target', message);
      assert.notEqual(r.outcome, 'communication_only', message);
    } else assert.equal(r.outcome, expected, message);
    if (dimensions)
      assert.equal(
        r.targets
          ?.map((t) => t.dimension)
          .sort()
          .join(' '),
        dimensions,
        message,
      );
    if (expected === 'incorrect') assert.equal(r.error, 'question_order', message);
  }
});

for (const study of [false, true])
  test('Sydney advances only supported claims in ' + (study ? 'Study' : 'Story'), () => {
    const sources = story!.chapter.riskSources!;
    let state: RiskState | undefined;
    let checked = 0,
      accepted = 0;
    for (const mission of story!.chapter.missions.slice(0, 5) as unknown as TravelMission[]) {
      state = beginRisk(mission, state, study);
      for (const step of mission.steps) {
        if (step.type !== 'exercise' || !step.riskTurn) continue;
        const before: RiskState = structuredClone(state);
        for (const { text, expected } of reports.filter((r) => r.id === step.id)) {
          const next: RiskState | undefined = evaluateRisk(
            state,
            sources,
            step,
            { text },
            study,
          ).state;
          assert.equal(!!next, expected === 'target', step.id + ' ' + text);
          checked++;
          if (next) {
            accepted++;
            assert.equal(next.history.at(-1)?.answer, text);
            assert.equal(next.history.length, before.history.length + 1);
            assert.equal(next.service, 'unknown');
          }
        }
        assert.deepEqual(state, before);
        if (step.riskTurn === 'request') break;
        const e = step.exercise;
        const answer = e.options ? { optionId: e.correctOptionId } : { text: e.acceptedAnswers[0] };
        state = evaluateRisk(state, sources, step, answer, study).state;
        assert.ok(state, step.id);
      }
    }
    assert.deepEqual([checked, accepted], [712, 392]);
  });
