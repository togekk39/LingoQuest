import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import type { AnswerOutcome } from '@lingoquest/contracts';
import { parseChapterPack } from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelStep } from '../src/travel-content';
import { assessRisk } from '../src/risk-assessment';

const url = new URL('../../../apps/mobile/public/chapter-packs/22/australia.json', import.meta.url);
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
