import type { LearningError } from '@lingoquest/contracts';
import type { Probe } from './singapore-probes';

// Captured at 3050527 with Core 7. These are independent of the authored frames.
// Registrados en 3050527 con el núcleo 7. No se derivan de los marcos del curso.
export const corrections = [
  [
    'condition',
    'Should I call the front desk if the symptom notes are missing?',
    'pattern.singapore.condition',
    true,
  ],
  [
    'inform',
    'Call the front desk if the symptom notes are missing.',
    'pattern.singapore.inform',
    false,
  ],
  [
    'message',
    'Bring your symptom notes on Friday morning. Should I call the front desk if the symptom notes are missing?',
    'pattern.singapore.message',
    false,
  ],
  [
    'sample',
    'Should I upload the recording sample if the file is too large?',
    'pattern.singapore.condition',
    true,
  ],
  [
    'ticket',
    "I'll bring a recording sample to the studio on Saturday afternoon. Should I upload the recording sample if the file is too large?",
    'pattern.singapore.ticket',
    false,
  ],
  [
    'report',
    'Noah has been coughing at night for two days. He coughed last night.',
    'pattern.singapore.report',
    true,
  ],
  [
    'check',
    'Should I bring my notes to the east desk on Friday morning?',
    'lq-singapore-followup.checkback',
    true,
  ],
  [
    'check',
    'Should I bring my symptom notes to the east desk?',
    'lq-singapore-followup.checkback',
    true,
  ],
  [
    'entry',
    "It started yesterday. He's had a headache for one day.",
    'pattern.singapore.entry',
    false,
  ],
  [
    'entry',
    "It started on Wednesday. He's had a headache for a day.",
    'pattern.singapore.entry',
    false,
  ],
] as const;
export const guidanceCases = [
  [
    'entry-later',
    'Usa he para hablar de Noah.',
    'Ben has had a sore throat for four days. It started on Monday.',
    'Noah has had a sore throat for four days. It started on Monday.',
    'timeline_subject',
  ],
  [
    'fault-later',
    'Usa has had para una sola cámara.',
    'The cameras have had a problem since Tuesday.',
    'The cameras has had a problem since Tuesday.',
    'perfect_agreement',
  ],
] as const;

export function correctionProbes(): Probe[] {
  const rows: Probe[] = [];
  function check(
    name: string,
    relation: string,
    text: string,
    outcome: Probe['outcome'] = 'target',
    error?: LearningError,
  ) {
    rows.push({ name, relation, text, outcome, error });
  }
  for (const [i, [name, text]] of corrections.entries()) check(name, 'review-' + (i + 1), text);
  for (const [name, , text, wrong, error] of guidanceCases) {
    check(name, 'guidance', text.replace('The cameras', 'They'));
    check(
      name,
      'old-guidance',
      wrong.replace('The cameras', 'They'),
      error === 'timeline_subject' ? 'context_mismatch' : 'incorrect',
      error,
    );
  }
  const mismatch = 'context_mismatch',
    partial = 'communication_only',
    unknown = 'ungradable',
    wrong = 'incorrect';
  for (const text of [
    'He has been coughing at night since Tuesday. He coughed last night.',
    "Noah's been coughing on and off at night for two days. He coughed last night.",
    'Last night, Noah coughed. He has been coughing at night for two days.',
    'For two days, he’s been coughing at night. Noah coughed last night.',
    "He coughed last night. Since Tuesday, Noah's been coughing on and off at night.",
  ])
    check('report', 'known-time', text);
  for (const [pattern, error] of [
    ['Noah has been coughing at night for three days', 'timeline_time'],
    ['Noah has been coughing at night since Monday', 'timeline_time'],
    ['I have been coughing at night for two days', 'timeline_subject'],
    ['He has been coughing all day since Tuesday', 'timeline_frequency'],
    ['He has been coughing every night for two days', 'timeline_frequency'],
    ['He has not been coughing at night for two days', 'timeline_status'],
  ] as const)
    check('report', 'wrong-pattern', pattern + '. He coughed last night.', mismatch, error);
  check(
    'report',
    'past-time',
    'He has been coughing at night for two days. He coughed yesterday.',
    mismatch,
    'timeline_time',
  );
  check('report', 'no-pattern', 'Noah coughed last night.', mismatch, 'briefing_detail');
  check(
    'report',
    'ongoing-required',
    'Noah coughed at night for two days. He coughed last night.',
    unknown,
  );
  check(
    'report',
    'contradiction',
    "Noah has been coughing at night for two days. He coughed last night. He didn't cough last night.",
    unknown,
  );
  check(
    'report',
    'missing-been',
    'He has coughing at night since Tuesday. Noah coughed last night.',
    wrong,
    'progressive_been',
  );
  check(
    'report',
    'since-duration',
    'He has been coughing at night since two days. He coughed last night.',
    wrong,
    'since_for',
  );
  check('entry', 'calendar', "Yesterday, Noah's headache started. For a day, he's had it.");
  check('entry', 'calendar', "Noah's had a headache for a day. On Wednesday, it started.");
  check('entry', 'missing-start', "He's had a headache for one day.", mismatch, 'briefing_detail');
  check('entry', 'missing-span', 'The headache started yesterday.', mismatch, 'briefing_detail');
  check(
    'entry',
    'wrong-start',
    "It started on Tuesday. He's had a headache for a day.",
    mismatch,
    'timeline_time',
  );
  check(
    'entry',
    'wrong-span',
    "It started yesterday. He's had a headache for two days.",
    mismatch,
    'timeline_time',
  );
  check(
    'entry',
    'wrong-time',
    "It started last night. He's had a headache for a day.",
    mismatch,
    'timeline_time',
  );
  check(
    'entry',
    'uncertain',
    'It started recently. He has had a headache for about a day.',
    unknown,
  );
  check('fault', 'start-required', 'The camera has had a problem for three days.', partial);
  check(
    'shutdown',
    'duration-required',
    'The camera has been shutting down on and off since Monday. It stopped recording yesterday.',
    partial,
  );
  check(
    'shutdown',
    'calendar',
    "The camera's been shutting down on and off for three days. On Wednesday, it stopped recording.",
  );
  check(
    'shutdown-later',
    'article',
    "Last night, it stopped recording. For a day, the camera's been shutting down on and off.",
  );
  check('quote-guided', 'article', "For a day, I've had a headache.");
  check('activity-guided', 'article', "I've been sleeping poorly for a day.");
  check('activity-guided', 'article', "I've been sleeping poorly since a day.", wrong, 'since_for');
  check('activity-guided', 'article-count', "I've slept poorly for a day.", partial);
  check('if-guide-practice', 'order', 'Should I call reception if the ticket is missing?');
  check(
    'if-guide-practice',
    'wrong-object',
    'Should I call reception if the sample is missing?',
    unknown,
  );
  check(
    'check',
    'old-place',
    'Should I bring my notes to the front desk on Friday morning?',
    mismatch,
    'followup_place',
  );
  check(
    'check',
    'wrong-time',
    'Should I bring my notes to the east desk on Saturday morning?',
    mismatch,
    'timeline_time',
  );
  check(
    'check',
    'wrong-object',
    'Should I bring my recording sample to the east desk on Friday morning?',
    mismatch,
    'followup_material',
  );
  check(
    'check',
    'wrong-owner',
    'Should I bring your symptom notes to the east desk on Friday morning?',
    mismatch,
    'timeline_subject',
  );
  check(
    'check',
    'inverted-role',
    'Should I call the east desk if the symptom notes are missing?',
    unknown,
  );
  check(
    'check',
    'merged-facts',
    'Just to make sure, should I bring my symptom notes to the east desk on Friday morning?',
  );
  check(
    'check',
    'merged-facts',
    'Should I take my symptom notes to the east desk on Friday morning?',
  );
  check('check', 'wrong-article', 'Should I bring a symptom notes to the east desk?', unknown);
  check(
    'check-confirm',
    'third-person',
    'Should he take his ticket to the west desk on Wednesday morning?',
  );
  check(
    'check-confirm',
    'wrong-owner',
    'Should Noah bring my ticket to the west desk?',
    mismatch,
    'timeline_subject',
  );
  check(
    'condition',
    'wrong-desk',
    'Should I call the east desk if the symptom notes are missing?',
    mismatch,
    'followup_place',
  );
  check(
    'condition',
    'wrong-owner',
    'Should I call the front desk if my symptom notes are missing?',
    mismatch,
    'timeline_subject',
  );
  check(
    'condition',
    'wrong-object',
    'Should I call the front desk if the ticket is missing?',
    mismatch,
    'followup_material',
  );
  check(
    'inform',
    'wrong-condition',
    'Call the front desk if the notes are not missing.',
    mismatch,
    'followup_condition',
  );
  check('message', 'incomplete', 'Bring the recording sample on Friday morning.', unknown);
  check(
    'message',
    'negated',
    "Don't bring your symptom notes on Friday morning. Should I call the front desk if your symptom notes are missing?",
    mismatch,
    'followup_polarity',
  );
  check(
    'message',
    'negated-incomplete',
    "Don't bring your symptom notes on Friday morning.",
    unknown,
  );
  check(
    'message',
    'unverified',
    'Bring your symptom notes to the studio on Saturday afternoon.',
    unknown,
  );
  check(
    'sample',
    'wrong-object',
    'Should I upload the ticket if the file is too large?',
    mismatch,
    'followup_material',
  );
  check(
    'sample',
    'wrong-condition',
    'Should I upload the sample if the file is too small?',
    mismatch,
    'followup_condition',
  );
  check(
    'sample',
    'wrong-condition',
    'Should I upload the recording sample if the file is not too large?',
    mismatch,
    'followup_condition',
  );
  check(
    'sample',
    'uncertain',
    'Should I upload the recording sample?',
    mismatch,
    'followup_condition',
  );
  check(
    'ticket',
    'unverified',
    "I'll bring your symptom notes to the studio on Saturday afternoon. Should I upload the recording sample if the file is too large?",
    unknown,
  );
  check('ticket', 'contradiction', corrections[4][1] + " I won't bring the sample.", unknown);

  // Each independent row names the speaker, material, two desk roles and delivery facts.
  // Cada fila define hablante, material, ambos mostradores y datos de entrega de forma independiente.
  const cases = [
    [
      '',
      'I',
      'my',
      'symptom notes',
      'east',
      'Friday',
      'front',
      'Saturday',
      'studio',
      'recording sample',
      'file',
    ],
    [
      '-guided',
      'I',
      'my',
      'pass',
      'front',
      'Tuesday',
      'front',
      'Friday',
      'support desk',
      'file',
      'recording',
    ],
    [
      '-confirm',
      'Noah',
      'his',
      'ticket',
      'west',
      'Wednesday',
      'front',
      'Tuesday',
      'east desk',
      'recording sample',
      'file',
    ],
    [
      '-later',
      'I',
      'my',
      'symptom notes',
      'support',
      'Saturday',
      'west',
      'Monday',
      'west desk',
      'file',
      'recording',
    ],
  ];
  for (const [
    suffix,
    who,
    whose,
    noun,
    place,
    day,
    call,
    delivery,
    where,
    upload,
    large,
  ] of cases) {
    const names = noun === 'symptom notes' ? ['notes', 'symptom notes'] : [noun];
    for (const item of names) {
      const destination = 'to the ' + place + ' desk',
        time = 'on ' + day + ' morning';
      const bring = 'bring ' + whose + ' ' + item;
      const ask = 'Should ' + who + ' ' + bring + ' ' + destination;
      check('check' + suffix, 'place-only', 'Just to make sure, ' + ask + '?');
      check(
        'check' + suffix,
        'time-only',
        'Should ' + who + ' take ' + whose + ' ' + item + ' ' + time + '?',
      );
      check(
        'check' + suffix,
        'front-time',
        'Just to check, ' +
          time +
          ', should ' +
          who +
          ' take the ' +
          item +
          ' ' +
          destination +
          '?',
      );
      check(
        'check' + suffix,
        'indirect-facts',
        'Could you please confirm whether ' +
          who +
          (who === 'I' ? ' need' : ' needs') +
          ' to ' +
          bring +
          ' ' +
          destination +
          ' ' +
          time +
          '?',
        partial,
      );
      check(
        'check' + suffix,
        'wrong-period',
        ask + ' on ' + day + ' afternoon?',
        mismatch,
        'timeline_time',
      );
      if (item === noun)
        check(
          'check' + suffix,
          'wrong-item',
          'Should ' + who + ' bring the camera ' + destination + ' ' + time + '?',
          mismatch,
          'followup_material',
        );
      check(
        'check' + suffix,
        'wrong-location',
        ask.replace(place + ' desk', 'south desk') + ' ' + time + '?',
        mismatch,
        'followup_place',
      );
      const desk = 'call the ' + call + ' desk';
      const missing = item + (item.endsWith('notes') ? ' are' : ' is') + ' missing';
      check(
        'condition' + suffix,
        'condition-front',
        'If the ' + missing + ', should I ' + desk + '?',
      );
      check(
        'condition' + suffix,
        'condition-owner',
        'Should I ' + desk + ' if his ' + missing + '?',
      );
      check(
        'condition' + suffix,
        'indirect-full',
        'If the ' + missing + ', could you confirm whether I should ' + desk + '?',
        partial,
      );
      check(
        'condition' + suffix,
        'wrong-destination',
        'Should I call the south desk if the ' + missing + '?',
        mismatch,
        'followup_place',
      );
      check('inform' + suffix, 'owner-front', 'If your ' + missing + ', you should ' + desk + '.');
      check(
        'inform' + suffix,
        'wrong-owner',
        'You should ' + desk + ' if my ' + missing + '.',
        mismatch,
        'timeline_subject',
      );
      check(
        'relay' + suffix,
        'report-full',
        'She asked you to bring the ' + item + ' and to check in at the ' + place + ' desk.',
      );
      check(
        'relay' + suffix,
        'report-owner',
        'Aisha told you to check in at the ' + place + ' desk and bring your ' + item + '.',
      );
      check(
        'relay' + suffix,
        'wrong-owner',
        'She asked you to bring my ' + item + ' and to check in at the ' + place + ' desk.',
        mismatch,
        'timeline_subject',
      );
      check(
        'relay' + suffix,
        'direct-full',
        'Bring the ' + item + '. Check in at the ' + place + ' desk.',
        partial,
      );
      const instruction = 'On ' + day + ' morning, bring your ' + item + '.';
      const question = 'If your ' + missing + ', should I ' + desk + '?';
      check('message' + suffix, 'fronted', instruction + ' ' + question);
      check('message' + suffix, 'swapped', question + ' ' + instruction);
      check(
        'message' + suffix,
        'wrong-condition',
        instruction + ' ' + question.replace(' missing', ' not missing'),
        mismatch,
        'followup_condition',
      );
      check(
        'message' + suffix,
        'wrong-intent',
        instruction.replace('.', '?') + ' ' + question,
        unknown,
      );
    }
    const query = 'If the ' + large + ' is too large, should I upload the ' + upload + '?';
    const pickup =
      'On ' + delivery + ' afternoon, I’ll bring the recording sample to the ' + where + '.';
    check('sample' + suffix, 'fronted', query);
    check(
      'sample' + suffix,
      'size-indirect',
      query.replace('should I', 'could you confirm whether I should'),
      partial,
    );
    check(
      'sample' + suffix,
      'wrong-upload',
      query.replace('upload the ' + upload, 'upload the ticket'),
      mismatch,
      'followup_material',
    );
    check(
      'sample' + suffix,
      'wrong-file',
      query.replace('too large', 'too small'),
      mismatch,
      'followup_condition',
    );
    check('ticket' + suffix, 'size-first', query + ' ' + pickup);
    check(
      'ticket' + suffix,
      'wrong-size',
      pickup + ' ' + query.replace('too large', 'too small'),
      mismatch,
      'followup_condition',
    );
    check(
      'ticket' + suffix,
      'wrong-time',
      pickup.replace(delivery, 'Sunday') + ' ' + query,
      mismatch,
      'timeline_time',
    );
    check(
      'ticket' + suffix,
      'wrong-place',
      pickup.replace(where, 'north desk') + ' ' + query,
      mismatch,
      'followup_place',
    );
    check(
      'ticket' + suffix,
      'wrong-object',
      pickup.replace('the recording sample', 'the ticket') + ' ' + query,
      mismatch,
      'followup_material',
    );
    check('ticket' + suffix, 'extra', query + ' ' + pickup + ' Do not upload it.', unknown);
  }
  for (const [stage, when, length, noun] of [
    ['guided', 'Tuesday', 'two days', 'sore throat'],
    ['confirm', 'Friday', 'three days', 'headache'],
    ['later', 'Monday', 'four days', 'sore throat'],
  ]) {
    const pair = "Ben's " + noun + ' started on ' + when + '. For ' + length + ', he has had it.';
    check('entry-' + stage, 'named', pair);
    check(
      'entry-' + stage,
      'wrong-person',
      pair.replace("Ben's", "Noah's"),
      mismatch,
      'timeline_subject',
    );
    check(
      'entry-' + stage,
      'wrong-date',
      pair.replace('on ' + when, 'yesterday'),
      mismatch,
      'timeline_time',
    );
  }
  check('report-guided', 'female', "Yesterday, Ana slept poorly. She's been sleeping poorly.");
  check('report-confirm', 'named', 'Ben’s been coughing on and off. Last night, he coughed.');
  check('report-later', 'plural', "Yesterday, they coughed. They've been coughing at night.");
  check(
    'report-later',
    'agreement',
    'They has been coughing at night. They coughed yesterday.',
    wrong,
    'perfect_agreement',
  );
  check(
    'report-later',
    'unestablished',
    'They have been coughing at night since Tuesday. They coughed yesterday.',
    unknown,
  );
  check('fault-later', 'fronted', "Since Tuesday, they've had a problem.");
  check('fault-later', 'alternative', 'The problem started on Tuesday.', partial);
  return rows;
}
