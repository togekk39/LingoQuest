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
  form(
    'summary',
    'The photos are ready. However, we still need approval. We will check the captions on Friday and open on Saturday.',
    'gallery_link',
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
