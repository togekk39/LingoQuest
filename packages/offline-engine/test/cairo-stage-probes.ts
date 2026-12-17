import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';

// Independent scenario fixtures. Never read models, frames or the grader here.
// Casos independientes. No consultar aquí los modelos, marcos ni el evaluador.
export type Contrast = {
  name: string;
  text: string;
  outcome: AnswerOutcome;
  error?: LearningError;
  relation?: string;
};
const stages = [
  '',
  '-guided',
  '-confirm',
  '-later',
  '-facts-guided',
  '-facts-confirm',
  '-facts-later',
];
const cap = (value: string) => value[0].toUpperCase() + value.slice(1);

export function stageProbes() {
  const cases: Contrast[] = [];
  const at =
    (name: string) =>
    (relation: string, text: string, outcome: AnswerOutcome = 'target', error?: LearningError) =>
      cases.push({ name, relation, text, outcome, error });
  const mismatch = 'context_mismatch',
    partial = 'communication_only',
    unknown = 'ungradable';
  const conditions = [
    ['need the ramp', 'use the north gate', 'use the main entrance'],
    ['have a ticket', 'wait outside', 'go inside'],
    ['have a digital pass', 'use the desk', 'go inside'],
    ['need the ramp', 'use the south gate', 'use the main entrance'],
    ['have a pass', 'wait here', 'go inside'],
    ['have a ticket', 'wait here', 'use the south gate'],
    ['have a digital pass', 'wait outside', 'use the main entrance'],
  ];
  for (const [i, [fact, no, yes]] of conditions.entries()) {
    const test = at('both' + stages[i]);
    const first = 'If you ' + fact + ', ' + yes + '. ';
    const last = "If you don't " + fact + ', ' + no + '.';
    const back = cap(yes) + ' if you ' + fact + '. ';
    const negative = cap(no) + ' if you do not ' + fact + '.';
    test('A', first + last);
    test('A', first + last.replace("don't", 'do not'));
    test('B', back + negative.replace('do not', "don't"));
    test('B', negative + ' ' + back.trim());
    test('B', negative + ' ' + first.trim());
    test('C', last.replace("don't", 'do not') + ' ' + first.trim());
    test('B', first + 'Otherwise, ' + no + '.', partial);
    test(
      'I',
      'If you ' + fact + ', ' + no + ". If you don't " + fact + ', ' + yes + '.',
      mismatch,
      'route_condition',
    );
    test('I', first + 'If you ' + fact + ', ' + no + '.', mismatch, 'route_condition');
    test('I', back.trim(), mismatch, 'route_condition');
    test('I', cap(yes) + ' if you do not ' + fact + '.', mismatch, 'route_condition');
    test('L', first.replace('. ', '? ') + last, unknown);
    if (i < 4)
      test(
        'H',
        back.replace(
          'you ' + fact,
          'you ' + fact.replace(/^(have|need)/, (v) => (v === 'have' ? 'has' : 'needs')),
        ) + negative,
        'incorrect',
        'condition_agreement',
      );
  }
  const delayed = at('both-later');
  delayed(
    'C',
    'If you need to use the ramp, use the main entrance. Otherwise, use the south gate.',
    partial,
  );
  delayed(
    'B',
    'Go to the south gate if you do not need to use the ramp. If you need the ramp, go to the main entrance.',
  );
  delayed(
    'I',
    'If you need the ramp, use the main entrance. If you do not need the ramp, use the north gate.',
    mismatch,
    'route_condition',
  );
  delayed('I', 'If you need the ramp, use both entrances.', unknown);
  delayed('I', 'Everyone should use the south gate.', unknown);
  at('both-confirm')(
    'B',
    "Go inside if you have a digital pass. Go to the desk if you don't have a digital pass.",
  );
  const actions = [
    ['check in', 'checking in', 'join the group', 'joining the group'],
    ['show the ticket', 'showing the ticket', 'go inside', 'going inside'],
    ['check in', 'checking in', 'wait outside', 'waiting outside'],
    ['leave the equipment', 'leaving the equipment', 'join the group', 'joining the group'],
    ['check in', 'checking in', 'wait inside', 'waiting inside'],
    ['show the pass', 'showing the pass', 'go inside', 'going inside'],
    ['leave the equipment', 'leaving the equipment', 'check in', 'checking in'],
  ];
  for (const [i, [a, ingA, b, ingB]] of actions.entries()) {
    const test = at('sequence' + stages[i]);
    const prefix = 'Tell them to ';
    for (const middle of [
      ' first and then ',
      ' first and then to ',
      ' and then ',
      ' and then to ',
      ' first, then ',
    ])
      test('D', prefix + a + middle + b + '.');
    test('D', prefix + a + ' first and to ' + b + ' afterward.');
    test('E', prefix + a + ' before ' + ingB + '.');
    test('E', prefix + b + ' after ' + ingA + '.');
    test('E', cap(b) + ' after ' + ingA + '.', partial);
    test('J', prefix + b + ' before ' + ingA + '.', mismatch, 'relay_order');
    test('J', prefix + a + ' after ' + ingB + '.', mismatch, 'relay_order');
    test('J', prefix + b + ' first and then ' + a + '.', mismatch, 'relay_order');
    test('K', 'Tell Sam to ' + a + ' and then to ' + b + '.', mismatch, 'relay_recipient');
    test('L', prefix + b + ' after ' + ingA + '?', unknown);
    if (i < 4)
      test('H', 'Tell them ' + a + ' first and then to ' + b + '.', 'incorrect', 'reported_form');
  }
  at('sequence-later')('J', 'Tell them to leave the ticket before joining the group.', unknown);
  const bans = [
    ['Jules', 'enter', 'the exhibition area', 'check-in'],
    ['Sam', 'start', 'the workshop', 'the signal'],
    ['Luz', 'enter', 'the room', 'the signal'],
    ['the group', 'start', 'the workshop', 'check-in'],
    ['Ana', 'enter', 'the room', 'the signal'],
    ['Ben', 'start', 'the workshop', 'the signal'],
    ['Sam', 'enter', 'the room', 'check-in'],
  ];
  for (const [i, [who, verb, object, time]] of bans.entries()) {
    const test = at('ban' + stages[i]);
    const remind = 'Remind ' + who + ' ';
    const action = verb + ' ' + object;
    const full = action + ' before ' + time + '.';
    const expected = remind + 'not to ' + full;
    test('G', remind + 'not to ' + verb + ' before ' + time + '.');
    test('G', expected);
    test('G', remind + 'to not ' + full, partial);
    test('F', 'Tell ' + who + ' not to ' + full, partial);
    test('F', 'Tell ' + who + ' to not ' + full, partial);
    test('F', 'Ask ' + who + ' not to ' + full, partial);
    test('F', 'Ask ' + who + ' to not ' + verb + ' before ' + time + '.', partial);
    test('F', 'Do not ' + full, partial);
    if (who !== 'the group') {
      test('F', who + ", don't " + full, partial);
      test('F', who + ", don't " + verb + ' before ' + time + '.', partial);
    }
    test(
      'K',
      expected.replace(who, who === 'Jules' ? 'Sam' : 'Jules'),
      mismatch,
      'relay_recipient',
    );
    test('J', expected.replace('before', 'after'), mismatch, 'relay_order');
    test('F', remind + 'to ' + full, mismatch, 'relay_prohibition');
    test('G', remind + 'to ' + action + '.', mismatch, 'briefing_detail');
    test('G', remind + 'not to ' + action + '.', mismatch, 'briefing_detail');
    test('L', expected.slice(0, -1) + '?', unknown);
    test('G', expected.replace(object, i ? 'the exhibition area' : 'the workshop'), unknown);
    if (i < 4) {
      test('H', 'Tell ' + who + " don't " + full, 'incorrect', 'reported_negative');
      test('H', remind + 'not ' + full, 'incorrect', 'reported_negative');
      test('H', expected.replace(verb, verb + 's'), 'incorrect', 'reported_negative');
    }
  }
  at('ban-guided')('F', 'Tell Sam not to start before the signal.', partial);
  const ban = at('ban');
  ban('F', 'Jules, enter the exhibition area before check-in.', mismatch, 'relay_prohibition');
  ban('G', 'Please remind Jules not to enter the exhibition area before check-in.');
  ban('G', 'Please remind Jules to not enter the exhibition area before check-in.', partial);
  ban('J', 'Remind Jules not to check in before entering.', mismatch, 'relay_order');
  ban('F', 'Remind Jules to enter before check-in.', mismatch, 'relay_prohibition');
  ban(
    'H',
    'Remind Jules to not enters the exhibition area before check-in.',
    'incorrect',
    'reported_negative',
  );
  ban('G', 'Remind Jules about the exhibition.', unknown);
  const online = at('online');
  const intro =
    'Meet in Room 7 at 09:30 unless you registered online. If you registered online, join us remotely. Tell Ana to send the registration confirmation. In other words, open the link and wait for permission. ';
  online(
    'G',
    intro + 'Remind Ana to not start the workshop before the coordinator gives permission.',
  );
  online(
    'G',
    intro + 'Remind Ana not to enter the exhibition area before the coordinator gives permission.',
    unknown,
  );
  online(
    'L',
    intro.replace('remotely.', 'remotely?') +
      'Remind Ana not to start the workshop before the coordinator gives permission.',
    unknown,
  );
  return cases;
}
