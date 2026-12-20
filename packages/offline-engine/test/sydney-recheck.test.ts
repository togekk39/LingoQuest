import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import type { AnswerOutcome } from '@lingoquest/contracts';
import { parseChapterPack } from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelStep } from '../src/travel-content';
import { assessRisk } from '../src/risk-assessment';

const url = new URL('../../../apps/mobile/public/chapter-packs/26/australia.json', import.meta.url);
const { story } = parseChapterPack(readFileSync(url, 'utf8'), 'australia');
const steps = new Map(
  ([...story!.chapter.missions.flatMap((m) => m.steps), ...story!.practice] as TravelStep[])
    .filter((s): s is TravelExerciseStep => s.type === 'exercise')
    .map((s) => [s.id, s]),
);

type Expected = AnswerOutcome | 'block';
// Reproduce the independent review without reading any answers from the pack.
// Se reproduce la revisión independiente sin leer las respuestas del paquete.
test('Sydney review matrix covers 504 cases across four stages', () => {
  let count = 0;
  const texts = new Set<string>();
  function check(kind: string, id: string, text: string, expected: Expected = 'target') {
    const step = steps.get('sydney-' + id)!;
    const { outcome, error, targets } = assessRisk(step, { text });
    const label = [kind, id, text, error].join(' ');
    if (expected === 'block') assert.notEqual(outcome, 'target', label);
    else assert.equal(outcome, expected, label);
    if (expected === 'target' && /^(gusts|closure|update|unknown)/.test(id)) {
      assert.equal(error, undefined, label);
      assert.deepEqual(
        targets?.map((t) => t.dimension),
        ['writing'],
        label,
      );
    }
    count++;
    texts.add(text);
  }
  for (const [i, suffix] of ['', '-guided', '-confirm', '-later'].entries()) {
    const transport = ['ferry', 'bus', 'train', 'lift'][i],
      act = ['outing', 'trip', 'walk', 'workshop'][i],
      hr = ['eleven', 'ten', 'two', 'noon'][i],
      closed = ['exposed section', 'bridge', 'beach', 'park'][i],
      source = ['advisory', 'notice', 'bulletin', 'report'][i],
      room = ['hall', 'studio', 'library', 'school'][i],
      count = ['twelve', 'ten', 'eight', 'six'][i];
    const test = (kind: string, id: string, text: string, expected: Expected = 'target') =>
      check(kind, id + suffix, text, expected);
    for (const start of [false, true])
      for (const verb of ['postpone', 'put off'])
        for (const status of ['is suspended', 'is not running', 'isn’t operating'])
          for (const will of ['we will', 'we’ll']) {
            const form = (a: string, b: string) =>
              start
                ? 'If the ' + transport + ' ' + a + ', ' + will + ' ' + verb + ' the ' + b + '.'
                : will + ' ' + verb + ' the ' + b + ' if the ' + transport + ' ' + a + '.';
            test('first', 'first', form(status, act));
            test('wrong object', 'first', form(status, 'rehearsal'), 'block');
          }
    for (const start of [false, true])
      for (const verb of ['postpone', 'put off'])
        for (const status of ['is running', 'is not suspended', 'is delayed']) {
          const clause = 'if the ' + transport + ' ' + status,
            future = "we'll " + verb + ' the ' + act;
          test(
            'wrong condition',
            'first',
            start ? clause + ', ' + future + '.' : future + ' ' + clause + '.',
            'block',
          );
        }
    for (const modal of ['may', 'might', 'could']) {
      const claim = 'there ' + modal + ' be gusts';
      test('time', 'gusts', 'At ' + hr + ', ' + claim + '.');
      test('attribution', 'gusts', 'The ' + source + ' says ' + claim + ' at ' + hr + '.');
      test('extra claim', 'gusts', claim + ' at ' + hr + '. The ' + closed + ' is closed.');
      test(
        'time + extra claim',
        'gusts',
        'At ' + hr + ', ' + claim + '. The ' + closed + ' is closed.',
      );
      test(
        'source + extra claim',
        'gusts',
        'The ' + source + ' says ' + claim + ' at ' + hr + '. The ' + closed + ' is closed.',
      );
      test('source + time', 'gusts', 'The ' + source + ' says that at ' + hr + ' ' + claim + '.');
      test('wrong extra', 'gusts', claim + ' at ' + hr + '. The ' + closed + ' is open.', 'block');
      test('modal', 'unknown', 'The ' + transport + ' ' + modal + ' still be running.');
    }
    for (const verb of ['running', 'operating'])
      for (const subj of ['Could you', 'Can you'])
        for (const word of ['if', 'whether']) {
          test(
            'question',
            'request',
            subj + ' check ' + word + ' the ' + transport + ' is ' + verb + '?',
          );
        }
    for (const t of ['ten o’clock', 'eleven o’clock', 'noon']) {
      test('specific sailing', 'dispatch', 'Could you check the ' + t + ' ' + transport + '?');
      test('taught polite', 'dispatch', 'Could you check the ' + t + ' ' + transport + ', please?');
    }
    for (const s of ['Leo prefers one session', 'Leo would prefer a single session']) {
      const v = 'the ' + room + ' only holds ' + count + ' people';
      test('concede first', 'objection', 'Although ' + s + ', ' + v + '.');
      test('concede last', 'objection', v[0].toUpperCase() + v.slice(1) + ' although ' + s + '.');
      test(
        'wrong capacity',
        'objection',
        'Although ' + s + ', the ' + room + ' only holds forty people.',
        'block',
      );
    }
    for (const v of ['postpone', 'put off']) {
      const a = 'Although the ' + transport + ' is running, ',
        b = "we'll " + v + ' the ' + act,
        c = 'if the service is suspended';
      test('backup', 'defend', a + b + ' ' + c + '.');
      test('condition before backup', 'defend', a + c + ', ' + b + '.');
      test('negative backup', 'defend', a + b + ' if the service is running.', 'block');
    }
    const trigger = [
      'the service changes',
      'the lift stops working',
      'the ramp closes',
      'the weather changes',
    ][i];
    for (const conj of [
      'if ' + trigger + ', we should reassess the plan.',
      'We should review the decision again if ' + trigger + '.',
    ]) {
      const p1 = 'The ' + transport + ' is operating.',
        p2 = 'We agreed to take the ' + transport + '.';
      test('handover', 'notify', p1 + '\r\n\r\n' + p2 + '\t' + conj);
      test('grouping', 'notify', p1 + ' ' + p2 + '\n\n' + conj, 'context_mismatch');
    }
    test(
      'informal formal',
      'second',
      'If I was organizing the ' + act + ', I would check the ' + source + ' first.',
      'communication_only',
    );
    test('time wrong', 'gusts', 'Gusts may occur at midnight.', 'context_mismatch');
    test(
      'certainty wrong',
      'unknown',
      'The ' + transport + ' is definitely running.',
      'context_mismatch',
    );
    test(
      'source wrong',
      'closure',
      'Sam confirms that the ' + closed + ' is closed.',
      'context_mismatch',
    );
    test(
      'reverse',
      'first',
      'If the ' + transport + ' is suspended, we won’t postpone the ' + act + '.',
      'context_mismatch',
    );
    test(
      'grammar',
      'first',
      'If the ' + transport + ' will be suspended, we will postpone the ' + act + '.',
      'incorrect',
    );
  }
  const a: [string, string, Expected?][] = [
    [
      'closure',
      'The current advisory confirms that the exposed section is closed. There may be gusts at eleven.',
    ],
    ['closure', 'The advisory says the sheltered trail is closed.', 'context_mismatch'],
    ['first', "We'll put off the outing if the harbour ferry isn't running."],
    [
      'update',
      'At eleven, there may be gusts. The exposed section is closed. The ferry service has not been confirmed.',
    ],
    [
      'update',
      'The exposed section is closed. There may be gusts at eleven. The ferry service has not been confirmed.',
    ],
    [
      'update',
      'The latest advisory confirms that the exposed section is closed. There may be gusts at eleven. The ferry service has not been confirmed.',
    ],
    [
      'update',
      'The exposed section is closed. There may be gusts at eleven. The ferry has been cancelled.',
      'context_mismatch',
    ],
    ['unknown', 'The ferry has been cancelled.', 'context_mismatch'],
    ['unknown', 'The harbor ferry may still be operating.'],
    ['first', "If the ferry is suspended, we'll take it.", 'context_mismatch'],
    ['objection', 'Leo prefers one session although two sessions are available.'],
    ['objection', 'Although two sessions are available, Leo prefers one session.'],
    [
      'notify',
      'We’re tired.\n\nWe agreed to put off the outing. We should review the decision again if the service changes.',
    ],
    [
      'notify',
      'The ferry is running.\n\nWe agreed to take the ferry. If the service changes, we should reassess the plan. The ferry is suspended.',
      'block',
    ],
    [
      'notify',
      'The harbour ferry is operating.\n\nWe agreed to take the ferry. If the service changes, we should reassess the plan.',
    ],
    [
      'revise',
      'Now I recommend taking the sheltered trail because it has step-free access.',
      'context_mismatch',
    ],
    [
      'revise',
      'Now I recommend taking the sheltered trail because it has seats.',
      'context_mismatch',
    ],
    [
      'revise',
      'Now I recommend taking the ferry because it has seats. The ferry has been cancelled.',
      'block',
    ],
    ['amend', 'I suggest booking the hall for two sessions.', 'context_mismatch'],
    ['first', 'If the ferry is suspended, we postpone the outing.', 'communication_only'],
    ['defend', 'Although the sky is clear, the south entrance is closed.'],
    ['defend', 'Although the sky is clear, the exposed section is closed.'],
    [
      'defend',
      'Although the sky is clear, the exposed section is closed. The south entrance is closed.',
    ],
    [
      'defend',
      'Although the sky is clear, the exposed section is closed. The south entrance is open.',
      'block',
    ],
  ];
  a.forEach((t) => check('single', ...t));

  assert.equal(count, 504);
  assert.equal(texts.size, 501);
});

test('Only the requested construction earns production credit in each new setting', () => {
  for (const [i, suffix] of ['', '-guided', '-confirm', '-later'].entries()) {
    const vehicle = ['ferry', 'bus', 'train', 'lift'][i],
      place = ['hall', 'studio', 'library', 'school'][i],
      facility = ['a ramp', 'a lift', 'seats', 'a ground floor entrance'][i];
    const check = (id: string, text: string, grammar: boolean) => {
      const step = steps.get('sydney-' + id + suffix)!;
      const { outcome, targets } = assessRisk(step, { text });
      assert.equal(outcome, 'target', text);
      assert.deepEqual(
        targets?.map((t) => t.dimension),
        grammar ? ['writing', 'grammar_production'] : ['writing'],
        text,
      );
    };
    for (const start of ['Can you', 'Could you']) {
      for (const link of ['if', 'whether'])
        for (const action of ['operating', 'running'])
          check(
            'request',
            start + ' check ' + link + ' the ' + vehicle + ' is ' + action + '?',
            action === 'running',
          );
      check('request', start + ' check the ' + vehicle + ' service?', false);
      for (const time of ["ten o'clock", "eleven o'clock", 'noon']) {
        check('dispatch', start + ' check the ' + time + ' ' + vehicle + ', please?', false);
        check('dispatch', 'Is the ' + time + ' ' + vehicle + ' running?', true);
      }
    }
    check('askRoom', 'Does the ' + place + ' have ' + facility + '?', true);
    check('askRoom', 'Can you confirm whether the ' + place + ' has ' + facility + '?', false);
    check(
      'askRoom',
      (i === 2 ? 'Are there ' : 'Is there ') + facility + ' in the ' + place + '?',
      false,
    );
  }
});

test('Sydney checks each attributed fact across all six orders and refuses mixed sources', () => {
  for (const [i, suffix] of ['', '-guided', '-confirm', '-later'].entries()) {
    const source = ['advisory', 'notice', 'bulletin', 'report'][i];
    const place = ['exposed section', 'bridge', 'beach', 'park'][i];
    const time = ['eleven', 'ten', 'two', 'noon'][i];
    const vehicle = ['ferry', 'bus', 'train', 'lift'][i];
    const step = steps.get('sydney-update' + suffix)!;
    const gust = 'The ' + source + ' says that at ' + time + ' there might be gusts.';
    const closed = 'The ' + source + ' confirms that the ' + place + ' is closed.';
    const service = 'The ' + vehicle + ' may still be operating.';
    for (const order of ['012', '021', '102', '120', '201', '210']) {
      const text = Array.from(order, (n) => [gust, closed, service][Number(n)]).join(' ');
      const check = (answer: string) => assessRisk(step, { text: answer });
      assert.equal(check(text).outcome, 'target', text);
      for (const wrong of [
        text.replace('is closed', 'is open'),
        text.replace(time, 'midnight'),
        text.replace('might', 'will'),
        text.replace('The ' + source, 'Sam'),
        text.replace('may still be operating', 'has been cancelled'),
        text.replace(service, ''),
        text + ' The ' + vehicle + ' is suspended.',
      ])
        assert.notEqual(check(wrong).outcome, 'target', wrong);
    }
    const prompt = steps.get('sydney-gusts' + suffix)!;
    const unsupported = assessRisk(prompt, { text: gust + ' The other entrance is closed.' });
    assert.equal(unsupported.outcome, 'ungradable');
    assert.equal(unsupported.error, undefined);
    assert.deepEqual(unsupported.targets, []);
    assert.equal(
      assessRisk(prompt, { text: gust + ' The ' + place + ' is open.' }).error,
      'risk_status',
    );
  }
});
