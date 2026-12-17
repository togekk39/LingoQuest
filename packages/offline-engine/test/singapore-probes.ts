import { correctionProbes } from './singapore-corrections';
import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';

// Independent task facts and judgments, without importing authoring code.
// Datos y criterios independientes, sin importar el código que crea las respuestas.
export type Probe = {
  name: string;
  text: string;
  outcome: AnswerOutcome;
  error?: LearningError;
  relation: string;
};
export function contrasts() {
  const rows: Probe[] = [];
  const at =
    (name: string) =>
    (relation: string, text: string, outcome: AnswerOutcome = 'target', error?: LearningError) =>
      rows.push({ name, text, outcome, error, relation });
  const wrong = 'incorrect',
    mismatch = 'context_mismatch',
    unknown = 'ungradable',
    partial = 'communication_only';
  const states = [
    ['Tuesday', 'two days', 'a sore throat', 'coughing', 'a sore throat', 'coughing'],
    ['Monday', 'one day', 'a headache', 'sleeping poorly', 'a headache', 'sleeping poorly'],
    ['Friday', 'three days', 'this problem', 'coughing', 'this problem', 'feeling better'],
    ['Wednesday', 'four days', 'this camera', 'sleeping poorly', 'the camera', 'sleeping better'],
  ];
  const arrangements = [
    ['Friday', 'notes', 'east', 'front', 'I', 'my'],
    ['Tuesday', 'pass', 'front', 'front', 'I', 'my'],
    ['Wednesday', 'ticket', 'west', 'front', 'Noah', 'his'],
    ['Saturday', 'notes', 'support', 'west', 'I', 'my'],
  ];
  const camera = [
    ['Monday', 'three days', 'yesterday', 'Saturday', 'the studio', 'the sample', 'the file'],
    [
      'Thursday',
      'two days',
      'last night',
      'Friday',
      'the support desk',
      'the file',
      'the recording',
    ],
    ['Sunday', 'four days', 'yesterday', 'Tuesday', 'the east desk', 'the sample', 'the file'],
    ['Tuesday', 'one day', 'last night', 'Monday', 'the west desk', 'the file', 'the recording'],
  ];
  for (const [i, suffix] of ['', '-guided', '-confirm', '-later'].entries()) {
    const [day, length, noun, action, question, span] = states[i];
    const quote = at('quote' + suffix),
      activity = at('activity' + suffix);
    for (const subject of ["I've", 'I have', 'I’ve']) {
      quote('contract', subject + ' had ' + noun + ' since ' + day + '.');
      quote('front', 'For ' + length + ', ' + subject + ' had ' + noun + '.');
      quote('since', subject + ' had ' + noun + ' since ' + length + '.', wrong, 'since_for');
      quote('for', subject + ' had ' + noun + ' for ' + day + '.', wrong, 'since_for');
      quote('day', 'Since Sunday, ' + subject + ' had ' + noun + '.', mismatch, 'timeline_time');
      activity('contract', subject + ' been ' + action + ' for ' + length + '.');
      activity('front', 'Since ' + day + ', ' + subject + ' been ' + action + '.');
      activity('since', subject + ' been ' + action + ' since ' + length + '.', wrong, 'since_for');
      activity('time', subject + ' been ' + action + ' for five days.', mismatch, 'timeline_time');
      activity(
        'auxiliary',
        subject + ' ' + action + ' since ' + day + '.',
        wrong,
        'progressive_been',
      );
    }
    quote('alternative', 'I still have ' + noun + '. It started on ' + day + '.', partial);
    quote('state', 'I have ' + noun + ' since ' + day + '.', wrong, 'continuing_state');
    quote('participle', "I've have " + noun + ' since ' + day + '.', wrong, 'perfect_participle');
    quote('agreement', 'I has had ' + noun + ' since ' + day + '.', wrong, 'perfect_agreement');
    quote(
      'polarity',
      'I have not had ' + noun + ' since ' + day + '.',
      mismatch,
      'timeline_status',
    );
    quote('question', "I've had " + noun + ' since ' + day + '?', unknown);
    quote('unknown', 'My calendar is at home.', unknown);
    activity(
      'agreement',
      'I has been ' + action + ' for ' + length + '.',
      wrong,
      'perfect_agreement',
    );
    activity(
      'ing',
      'I have been ' + (i % 2 ? 'slept poorly' : 'coughed') + ' for ' + length + '.',
      wrong,
      'progressive_ing',
    );
    activity(
      'person',
      'Noah has been ' + action + ' for ' + length + '.',
      mismatch,
      'timeline_subject',
    );
    activity(
      'person',
      'You have been ' + action + ' for ' + length + '.',
      mismatch,
      'timeline_subject',
    );
    activity('past', 'I have been ' + action + ' yesterday.', wrong, 'perfect_finished_time');
    activity('closed', 'I have been ' + action + ' on ' + day + '.', unknown);
    const ask = at('howLong' + suffix);
    ask('length', 'How long have you had ' + question + '?');
    ask('length', 'How long you have had ' + question + '?', wrong, 'how_long');
    const onset = at('onset' + suffix);
    onset('span', 'How long have you been ' + span + '?');
    onset('span', 'How long you have been ' + span + '?', wrong, 'how_long');
    const [when, item, where, desk, who, whose] = arrangements[i];
    const check = at('check' + suffix);
    const verb = 'bring ' + whose + ' ' + item;
    for (const pre of ['', 'Just to check, ', 'Just to make sure, ']) {
      check('check', pre + 'Should ' + who + ' ' + verb + ' on ' + when + ' morning?');
      check('check', pre + 'Should ' + who + ' to ' + verb + '?', wrong, 'checkback_order');
      check(
        'schedule',
        pre + 'Should ' + who + ' ' + verb + ' on Sunday?',
        mismatch,
        'timeline_time',
      );
      check(
        'indirect',
        pre +
          'Could you please confirm whether ' +
          who +
          (i === 2 ? ' needs' : ' need') +
          ' to ' +
          verb +
          '?',
        partial,
      );
    }
    check(
      'updated-place',
      'Just to check, should ' + who + ' take the ' + item + ' to the ' + where + ' desk?',
    );
    check('statement', who + ' should ' + verb + ' on ' + when + ' morning.', unknown);
    check('polarity', 'Should ' + who + ' not ' + verb + '?', mismatch, 'followup_condition');
    const missing = 'if the ' + item + (item === 'notes' ? ' are' : ' is') + ' missing';
    const call = 'call the ' + desk + ' desk';
    const condition = at('condition' + suffix);
    condition('condition', 'Just to check, should I ' + call + ' ' + missing + '?');
    condition('condition', missing + ', should I ' + call + '?');
    condition(
      'conditional-indirect',
      'Could you confirm whether I should ' + call + ' ' + missing + '?',
      partial,
    );
    condition('vague', 'Is that right?', mismatch, 'followup_condition');
    condition(
      'wrong-polarity',
      'Should I ' + call + ' ' + missing.replace(' missing', ' not missing') + '?',
      mismatch,
      'followup_condition',
    );
    condition('statement', 'I should ' + call + ' ' + missing + '.', unknown);
    const relay = at('relay' + suffix);
    const bring = 'bring your ' + item,
      place = 'check in at the ' + where + ' desk';
    for (const intro of ['She asked you to ', 'Aisha told you to ']) {
      relay('relay', intro + place + ' and to ' + bring + '.');
      relay('relay', intro + bring + ' and ' + place + '.');
      relay(
        'negative',
        intro + place + ' and not to ' + bring + '.',
        mismatch,
        'followup_polarity',
      );
    }
    relay('form', 'Aisha told you ' + bring + ' and ' + place + '.', wrong, 'reported_form');
    relay('direct', place + '. ' + bring + '.', partial);
    const note = at('message' + suffix),
      fact = 'Bring the ' + item + ' on ' + when + ' morning',
      query = 'Should I ' + call + ' ' + missing + '?';
    note('order', fact + '. ' + query);
    note('order', query + ' ' + fact + '.');
    note('question-boundary', fact + '? ' + query, unknown);
    note(
      'late-detail',
      fact + '. ' + query.replace('missing', 'not missing'),
      mismatch,
      'followup_condition',
    );
    note('contradiction', fact + '. Do not ' + fact.toLowerCase() + '. ' + query, unknown);
    note('unsupported', fact + '. ' + query + ' Next year.', unknown);
    const [start, days, past, pickup, store, sample, file] = camera[i];
    const fault = at('fault' + suffix),
      issue = i === 3 ? 'The cameras have' : 'The camera has';
    fault('plural', issue + ' had a problem since ' + start + '.');
    fault('front', 'Since ' + start + ', ' + issue.toLowerCase() + ' had a problem.');
    fault(
      'agreement',
      issue.replace(/has|have/, i === 3 ? 'has' : 'have') + ' had a problem since ' + start + '.',
      wrong,
      'perfect_agreement',
    );
    const shutdown = at('shutdown' + suffix),
      equipment = i === 2 ? 'The cameras' : 'The camera',
      it = i === 2 ? 'They' : 'It';
    const ongoing =
      it + (i === 2 ? ' have' : ' has') + ' been shutting down on and off for ' + days + '.';
    const event = equipment + ' stopped recording ' + past + '.';
    shutdown('event', event + ' ' + ongoing);
    shutdown('event', ongoing + ' ' + event);
    shutdown(
      'frequency',
      event + ' ' + ongoing.replace('on and off', 'all the time'),
      mismatch,
      'timeline_frequency',
    );
    shutdown(
      'agreement',
      event + ' ' + ongoing.replace(/has|have/, i === 2 ? 'has' : 'have'),
      wrong,
      'perfect_agreement',
    );
    const ticket = at('ticket' + suffix),
      delivery = "I'll bring the sample to " + store + ' on ' + pickup + ' afternoon.';
    const askSize = 'Should I upload ' + sample + ' if ' + file + ' is too large?';
    ticket('transfer', delivery + ' ' + askSize);
    ticket('transfer', askSize + ' ' + delivery);
    ticket(
      'late-detail',
      delivery + ' ' + askSize.replace('large', 'small'),
      mismatch,
      'followup_condition',
    );
    ticket(
      'wrong-location',
      askSize + ' ' + delivery.replace(store, 'the south desk'),
      mismatch,
      'followup_place',
    );
    ticket('question-boundary', delivery.replace('.', '?') + ' ' + askSize, unknown);
    at('sample' + suffix)('sample', askSize);
    at('sample' + suffix)(
      'indirect',
      askSize.replace('Should I', 'Could you confirm whether I should'),
      partial,
    );
  }
  at('quote-later')(
    'possession',
    "I've been having this camera since Wednesday.",
    wrong,
    'continuing_state',
  );
  const activity = at('activity');
  activity('night', "For two days, I've been coughing at night.");
  activity('repeated', "I've been coughing on and off since Tuesday.");
  activity('count', "I've coughed several times recently.", partial);
  activity('isolated', 'I coughed last night.', mismatch, 'timeline_status');
  activity('auxiliary', 'I am coughing since Tuesday.', wrong, 'perfect_auxiliary');
  activity('ing', 'I have been cough for two days.', wrong, 'progressive_ing');
  activity(
    'frequency',
    'I have been coughing all the time for two days.',
    mismatch,
    'timeline_frequency',
  );
  activity('unsupported', 'I coughed two days ago.', unknown);
  activity('unknown', 'I no longer cough.', unknown);
  at('correct')('update', 'Check in at the front desk.', mismatch, 'followup_update');
  at('correct')('place', 'Check in at the west desk.', mismatch, 'followup_place');
  at('check')(
    'material',
    'Should I bring the pass on Friday morning?',
    mismatch,
    'followup_material',
  );
  at('check')(
    'person',
    'Should Noah bring his notes on Friday morning?',
    mismatch,
    'timeline_subject',
  );
  at('check')(
    'conditional-indirect',
    'Could you confirm whether I need to bring the notes?',
    partial,
  );
  at('check')('question', 'Just to make sure, should I bring the notes on Friday?');
  at('check')(
    'contradiction',
    "Bring the notes on Friday. Don't bring the notes on Friday.",
    unknown,
  );
  at('report')('report', "Noah coughed last night. He's been coughing at night.");
  at('report')('report', "He's been coughing on and off at night. Last night, Noah coughed.");
  at('report-later')('plural', "They've been coughing at night. They coughed yesterday.");
  at('report')(
    'report',
    'He has been coughing at night. I coughed last night.',
    mismatch,
    'timeline_subject',
  );
  at('frequency')('question', 'How often do you cough?');
  at('frequency')('order', 'How often you cough?', wrong, 'question_order');
  at('clarify')('past', 'Did you coughed all day?', wrong, 'did_base');
  at('inform')('question', 'Call the front desk if the notes are missing?', unknown);
  return [...rows, ...correctionProbes()];
}
