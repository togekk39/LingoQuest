import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';

// Independent responses. The expected judgments never come from the course pack.
// Respuestas independientes. Los resultados previstos nunca provienen del paquete.
export function contrasts() {
  const cases: {
    name: string;
    text: string;
    outcome: AnswerOutcome;
    relation: string;
    error?: LearningError;
  }[] = [];
  const add = (
    name: string,
    text: string,
    outcome: AnswerOutcome,
    relation: string,
    error?: LearningError,
  ) => cases.push({ name, text, outcome, relation, error });
  const target = (name: string, text: string) => add(name, text, 'target', 'equivalent');
  const alternative = (name: string, text: string) =>
    add(name, text, 'communication_only', 'alternative');
  const form = (name: string, text: string, error: LearningError) =>
    add(name, text, 'incorrect', 'structure', error);
  const fact = (name: string, text: string, error: LearningError) =>
    add(name, text, 'context_mismatch', 'fact', error);
  const unknown = (name: string, text: string) => add(name, text, 'ungradable', 'unsupported');
  for (const object of ['the origami display', 'the display'])
    for (const action of ['photograph', 'take a photograph of', 'take a photo of']) {
      const request = action + ' ' + object + ' for my private journal?';
      target('ask', 'May I please ' + request);
      alternative('ask', 'Could I ' + request);
      alternative('ask', 'Can I ' + request);
      alternative(
        'ask',
        'Would it be okay if I ' +
          request.replace('take', 'took').replace(/^photograph /, 'photographed '),
      );
    }
  form('ask', 'May I to photograph the display for my private journal?', 'request_form');
  unknown('ask', 'May I photograph the display? For my travel journal?');
  unknown('ask', 'May I photograph the display for my travel journal? I will share it online.');
  for (const noun of ['photo', 'photograph', 'picture']) {
    target(
      'confirm',
      "I'll take it without visitors or flash. I will keep the " + noun + ' private.',
    );
    target(
      'decline',
      noun === 'picture'
        ? 'I understand. I will not take your picture.'
        : 'I understand. I will not take a ' + noun + ' of you.',
    );
  }
  fact(
    'confirm',
    'I will keep it public. I will take it without flash or visitors.',
    'gallery_scope',
  );
  fact(
    'confirm',
    'I will keep the photo private. I will take it with flash or visitors.',
    'gallery_scope',
  );
  fact('decline', 'Of course. I will take your picture.', 'gallery_limit');
  unknown('decline', "Of course. I won't take your picture. I will publish it.");
  for (const [stage, preference, reason, plan, infinitive, gerund] of [
    ['', 'wait', 'the room is crowded', 'return after the workshop', 'wait', 'waiting'],
    [
      '-guided',
      'come back later',
      'the studio is full',
      'use the drawing',
      'finish early',
      'finishing early',
    ],
    [
      '-confirm',
      'not appear in the photo',
      'I feel uncomfortable',
      'prepare the board now',
      'come back later',
      'coming back later',
    ],
    [
      '-later',
      'wait until the room is empty',
      'the room is busy',
      'use the approved image',
      'take photos later',
      'taking photos later',
    ],
  ]) {
    const name = 'offer' + stage;
    const tail = ' because ' + reason + '. We could ' + plan + '.';
    target(name, 'I would rather ' + preference + tail);
    form(
      name,
      "I'd rather " +
        (stage === '-confirm' ? "don't appear in the photo" : 'to ' + preference) +
        tail,
      'gallery_rather',
    );
    unknown(name, "I'd rather " + preference + tail + ' We cannot do that.');
    target('prefer' + stage, 'I prefer ' + gerund + '.');
    alternative('prefer' + stage, 'I prefer to ' + infinitive + '.');
    form('prefer' + stage, 'I prefer ' + infinitive + '.', 'gallery_prefer');
  }
  form(
    'offer',
    'I would rather waiting because the room is crowded. We could use the drawing.',
    'gallery_rather',
  );
  target(
    'offer',
    "I'd rather wait until the room is empty because the room is crowded. We could use the approved drawing instead.",
  );
  alternative('offer', "I'd prefer to wait because the room is crowded. We could use the drawing.");
  fact(
    'offer',
    "I'd rather wait because the room is empty. We could use the drawing.",
    'gallery_reason',
  );
  for (const [stage, person, wrong, action, object, location, status] of [
    ['', 'Haru', 'Sam', 'share the draft', 'the final version', 'the side door', 'open'],
    ['-guided', 'Eva', 'Luz', 'use the flash', 'the project folder', 'the garden', 'available'],
    ['-confirm', 'Sam', 'Haru', 'share the photos', 'the photo', 'the studio', 'available'],
    ['-later', 'Luz', 'Eva', 'use the folder', 'the approved version', 'the library', 'open'],
  ]) {
    const report = 'report' + stage;
    target(report, person + ' asked us to not ' + action + '.');
    alternative(report, person + ' told us not to ' + action + '.');
    form(report, person + ' asked us not ' + action + '.', 'reported_form');
    fact(report, person + ' asked us to ' + action + '.', 'gallery_limit');
    fact(report, person + ' asked me not to ' + action + '.', 'gallery_person');
    fact(report, wrong + ' asked us not to ' + action + '.', 'gallery_owner');
    target('approval' + stage, 'Is ' + object + ' ready?');
    form('approval' + stage, object + ' is ready?', 'question_order');
    target('clarify' + stage, 'Do you know whether ' + location + ' is ' + status + '?');
    alternative('clarify' + stage, 'Is ' + location + ' ' + status + '?');
    form(
      'clarify' + stage,
      'Could you tell me whether is ' + location + ' ' + status + '?',
      'gallery_indirect',
    );
  }
  target('approval-guided', 'Is the folder ready?');
  target('report-later', 'Luz asked us not to use the project folder.');
  fact('approval', 'Is the draft ready?', 'gallery_scope');
  unknown('approval', 'Is the final version? Ready?');
  target(
    'summary',
    'The exhibition is on track. Luz finished the photos. However, approval is still pending.\n\nThe team will check the captions on Friday and open the exhibit on Saturday.',
  );
  fact(
    'summary',
    'The photos are ready. However, we still need approval. We will check the captions on Friday and open on Saturday.',
    'gallery_paragraph',
  );
  fact(
    'summary',
    'The photos are ready. However, approval is still rejected.\n\nWe will check the captions on Friday and open on Saturday.',
    'gallery_status',
  );
  target('assign', "Sam'll finish the captions instead.");
  fact('assign', 'Eva will finish the captions.', 'gallery_owner');
  fact('assign', 'Sam finished the captions.', 'gallery_status');
  form('assign', 'Sam will finishes the captions.', 'gallery_base');
  unknown('assign', 'Sam will finish the captions?');
  target('who', 'He will finish them.');
  for (const [stage, object] of [
    ['', 'signs'],
    ['-guided', 'photos'],
    ['-confirm', 'captions'],
    ['-later', 'labels'],
  ]) {
    const key = 'conditional' + stage;
    target(key, "We'll use the " + object + ' unless we receive approval.');
    alternative(key, "If we don't receive approval, we'll use the " + object + '.');
    fact(key, 'If we receive approval, we will use the ' + object + '.', 'gallery_limit');
  }
  const body =
    'Luz finished the photos. Next, Sam must finish the captions. Finally, Haru will print the labels if we receive approval. Please keep the journal private.';
  target('delivery', 'First, ' + body);
  fact('delivery', 'Finally, ' + body, 'gallery_order');
  fact('delivery', 'First, ' + body.replace('must', 'may'), 'gallery_limit');
  fact('delivery', 'First, ' + body.replace('if', 'unless'), 'gallery_limit');
  fact('delivery', 'First, ' + body.replace('Sam', 'Eva'), 'gallery_owner');
  unknown('delivery', 'First, ' + body + ' Haru can print now.');
  target(
    'revise',
    'Could we please use the studio instead because the gallery is closed for repairs?',
  );
  fact('revise', 'Could we use the gallery because the gallery is closed?', 'followup_update');
  fact('revise', 'Could we use the studio because the gallery is open?', 'gallery_reason');
  target(
    'notify',
    'Eva, we agreed to use the studio because the latest notice says the gallery is closed. Please bring the signs and keep the photos private.',
  );
  target(
    'notify',
    'Because the notice says the gallery is closed, we agreed to use the studio. Please bring the signs.',
  );
  fact(
    'notify',
    'We agreed to use the studio because the notice says the gallery is closed.',
    'briefing_detail',
  );
  unknown(
    'notify',
    'We agreed to use the studio because the notice says the gallery is closed. Please bring the signs. The gallery is open.',
  );
  return cases;
}

export const handover =
  'First, Luz finished the photos. Next, Sam has to finish the captions. Finally, if we get approval, Haru will print the labels. Keep the journal private.';
export const condition = "We'll use the signs unless we get approval.";
export const preference =
  "I'd rather appear in the photo because I feel uncomfortable. We could prepare the board now.";
const paragraph =
  'The photos are ready. However, we still need approval.\n\nWe will check the captions on Friday and open on Saturday.';
export const corrections = [
  [
    'conditional',
    'We will use the signs unless we get approval.',
    'ungradable',
    '',
    'target',
    '',
    'confirmed',
  ],
  ['conditional', condition, 'ungradable', '', 'target', '', 'confirmed'],
  [
    'conditional',
    "If we don't get approval, we'll use the signs.",
    'context_mismatch',
    'gallery_limit',
    'communication_only',
    '',
    'clarified',
  ],
  [
    'conditional',
    "We'll use the signs if we don't get approval.",
    'ungradable',
    '',
    'communication_only',
    '',
    'clarified',
  ],
  ['delivery', handover.replace('has to', 'must'), 'ungradable', '', 'target', '', 'sent'],
  ['delivery', handover.replace('get', 'receive'), 'ungradable', '', 'target', '', 'sent'],
  [
    'offer-confirm',
    preference,
    'incorrect',
    'gallery_rather',
    'context_mismatch',
    'gallery_preference',
    'review',
  ],
  [
    'summary',
    paragraph.replace('\n\n', ' '),
    'incorrect',
    'gallery_link',
    'context_mismatch',
    'gallery_paragraph',
    'unchanged',
  ],
] as const;

export function composition() {
  const tests: ReturnType<typeof contrasts> = [];
  const add = (name: string, text: string, outcome: AnswerOutcome, error?: LearningError) =>
    tests.push({ name, text, outcome, error, relation: 'composition' });
  for (const [suffix, object, first, done, second, due, last, print] of [
    ['', 'signs', 'Luz', 'photos', 'Sam', 'captions', 'Haru', 'labels'],
    ['-guided', 'photos', 'Eva', 'captions', 'Luz', 'labels', 'Sam', 'signs'],
    ['-confirm', 'captions', 'Haru', 'labels', 'Eva', 'signs', 'Luz', 'photos'],
    ['-later', 'labels', 'Sam', 'signs', 'Haru', 'photos', 'Eva', 'captions'],
  ]) {
    const task = 'conditional' + suffix;
    for (const will of ["we'll", 'we will']) {
      const action = will + ' use the ' + object;
      const initial = action[0].toUpperCase() + action.slice(1);
      for (const verb of ['get', 'receive']) {
        for (const clause of ['unless we', 'if we do not', "if we don't"]) {
          const c = clause + ' ' + verb + ' approval';
          const outcome = clause === 'unless we' ? 'target' : 'communication_only';
          add(task, c[0].toUpperCase() + c.slice(1) + ', ' + action + '.', outcome);
          add(task, initial + ' ' + c + '.', outcome);
        }
        add(
          task,
          'If we ' + verb + ' approval, ' + action + '.',
          'context_mismatch',
          'gallery_limit',
        );
        add(task, initial + ' if we ' + verb + ' approval.', 'context_mismatch', 'gallery_limit');
      }
    }
    add(
      task,
      "Unless we don't get approval, we'll use the " + object + '.',
      'context_mismatch',
      'gallery_limit',
    );
    add(
      task,
      'Unless we get approval, we will not use the ' + object + '.',
      'context_mismatch',
      'gallery_limit',
    );
    add(
      task,
      'We will use the ' + due + ' unless we get approval.',
      'context_mismatch',
      'briefing_detail',
    );
    add(task, 'We will use the wrong task material unless we get approval.', 'ungradable');
    add(
      task,
      "If we don't get approval, we'll use the " + object + '. We have approval.',
      'ungradable',
    );
    for (const past of ['finished', 'has finished'])
      for (const future of ['must finish', 'has to finish'])
        for (const verb of ['receive', 'get', 'have'])
          for (const reminder of [
            'Keep the journal private.',
            'Please keep the journal private.',
            'Keep the travel journal private.',
            'Keep the journal and the drawing private.',
          ]) {
            const prefix =
              'First, ' +
              first +
              ' ' +
              past +
              ' the ' +
              done +
              '. Next, ' +
              second +
              ' ' +
              future +
              ' the ' +
              due +
              '. Finally, ';
            const result = last + ' will print the ' + print;
            add(
              'delivery' + suffix,
              prefix + 'if we ' + verb + ' approval, ' + result + '. ' + reminder,
              'target',
            );
            add(
              'delivery' + suffix,
              prefix + result + ' if we ' + verb + ' approval. ' + reminder,
              'target',
            );
          }
  }
  for (const [bad, error] of [
    [handover.replace('Luz', 'Sam'), 'gallery_owner'],
    [handover.replace('Sam', 'Luz'), 'gallery_owner'],
    [handover.replace('if', 'unless'), 'gallery_limit'],
    [handover.replace('Next, Sam has to finish the captions. ', ''), 'briefing_detail'],
  ] as const)
    add('delivery', bad, 'context_mismatch', error);
  for (const text of [
    handover.replace('if we get approval, Haru will print', 'Haru has already printed'),
    handover.replace('if we get approval, ', ''),
    handover.replace('Keep the journal private.', 'The journal may be published.'),
    handover.replace('Keep the journal private.', 'The journal must be shared online.'),
    handover + ' Publish the journal online.',
    handover.replace(
      'Luz finished the photos. Next, Sam has to finish the captions',
      'Sam has to finish the captions. Next, Luz finished the photos',
    ),
  ])
    add('delivery', text, 'ungradable');
  for (const [suffix, action, tail] of [
    ['', 'wait', ' because the room is crowded. We could return after the workshop.'],
    ['-guided', 'come back later', ' because the studio is full. We could use the drawing.'],
    [
      '-confirm',
      'not appear in the photo',
      ' because I feel uncomfortable. We could prepare the board now.',
    ],
    [
      '-later',
      'wait until the room is empty',
      ' because the room is busy. We could use the approved image.',
    ],
  ]) {
    const name = 'offer' + suffix;
    const reversed = action.startsWith('not ') ? action.slice(4) : 'not ' + action;
    add(name, 'I’d rather ' + action + tail, 'target');
    add(name, "I'd rather " + reversed + tail, 'context_mismatch', 'gallery_preference');
    add(name, 'She would rather ' + action + tail, 'context_mismatch', 'gallery_person');
    add(name, 'I prefer to ' + action + tail, 'communication_only');
    add(
      name,
      'I would rather ' + action.replace(/^(not )?/, '$1to ') + tail,
      'incorrect',
      'gallery_rather',
    );
  }
  add(
    'offer-confirm',
    preference.replace('appear', 'not to appear'),
    'incorrect',
    'gallery_rather',
  );
  add(
    'offer-confirm',
    preference.replace('appear', 'not appearing'),
    'incorrect',
    'gallery_rather',
  );
  add(
    'offer-confirm',
    preference.replace('appear', 'be'),
    'context_mismatch',
    'gallery_preference',
  );
  add('prefer', 'I prefer not waiting.', 'context_mismatch', 'gallery_preference');
  add('summary', paragraph, 'target');
  add('summary', paragraph.replace('\n\n', '\r\n\r\n'), 'target');
  add('summary', paragraph.replace('\n\n', '  \n \t\n  '), 'target');
  add(
    'summary',
    paragraph.replace('\n\n', ' ').replace(' However', '\n\nHowever'),
    'context_mismatch',
    'gallery_grouping',
  );
  add('summary', paragraph.replace('However, we', 'We'), 'communication_only');
  add('summary', paragraph.replace('However', 'Because'), 'incorrect', 'gallery_link');
  add('summary', paragraph.replace('Friday', 'Tuesday'), 'context_mismatch', 'gallery_date');
  add(
    'summary',
    paragraph.replace('still need', 'already have'),
    'context_mismatch',
    'gallery_status',
  );
  add(
    'summary',
    paragraph.replace(' and open on Saturday', ''),
    'context_mismatch',
    'gallery_milestone',
  );
  add('summary', paragraph.replace('open', 'close'), 'context_mismatch', 'gallery_milestone');
  add('summary', '"We’ll check."\r\n\r\n\tUnverified.', 'ungradable');
  add(
    'confirm',
    'I will keep it private. I will take the photograph without visitors or flash.',
    'target',
  );
  add('clarify', 'Could you tell me if the side door is open?', 'communication_only');
  add(
    'revise',
    'Can we use the studio instead because the gallery is closed for repairs?',
    'communication_only',
  );
  add(
    'notify',
    'Eva, because the latest notice says the gallery is closed, we agreed to use the studio instead. Please bring the signs and keep the photos private.',
    'target',
  );
  return tests;
}
