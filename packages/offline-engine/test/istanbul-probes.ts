import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';

import type { TravelExerciseStep } from '../src/travel-content';

export interface IstanbulProbe {
  name: string;
  text: string;
  outcome: AnswerOutcome;
  error?: LearningError;
}

const complaint =
  'We booked a double room for two nights. There is a leak. We cannot use the room. Would it be possible to arrange another room?';
const delivery =
  'I was waiting when I received a delivery message. The order was missing. Could you check the order? If there is no extra fee, we could accept a replacement. You agreed to resend the order by four.';
const reference =
  'We need the key. Could you send it? We agreed on a replacement. Could you confirm this in writing?';
const pending = 'The receipt is still pending.';
const price = 'at the original price';
const closing = 'Could you send us the receipt? Thank you.';

export function istanbulProbes() {
  const cases: IstanbulProbe[] = [];
  const add = (name: string, text: string, outcome: AnswerOutcome, error?: LearningError) =>
    cases.push({ name, text, outcome, error });
  for (const [name, model] of [
    ['complaint', complaint],
    ['reference', reference],
    ['delivery', delivery],
  ]) {
    add(name, model, 'target');
    add(name, model.replaceAll('?', '').replace('cannot', 'can’t'), 'target');
    for (const mark of model.matchAll(/\./g)) {
      add(name, model.slice(0, mark.index) + '?' + model.slice(mark.index + 1), 'ungradable');
    }
    add(name, model + ' We disagree.', 'ungradable');
  }
  add(
    'complaint',
    complaint.replace(
      'We booked a double room for two nights. There is a leak.',
      'There is a leak? We booked a double room for two nights.',
    ),
    'ungradable',
  );
  add('complaint', complaint.replace('nights.', 'nights？'), 'ungradable');
  add('complaint', '¿' + complaint, 'ungradable');
  add('complaint', complaint.replace('Would', '¿Would'), 'target');
  add('complaint', complaint.replace('two nights', 'one night'), 'context_mismatch', 'room_nights');
  add(
    'complaint',
    complaint.replace('to arrange', 'to arranging'),
    'incorrect',
    'possible_request',
  );
  add('reference', reference.replace('send it', 'send them'), 'incorrect', 'cohesive_reference');
  add(
    'delivery',
    delivery.replace('could accept', 'could accepted'),
    'incorrect',
    'room_condition',
  );
  add(
    'delivery',
    delivery.replace('Could you check', 'Could you checked'),
    'incorrect',
    'could_request',
  );
  for (const object of ['', ' my luggage', ' my bags'])
    for (const leak of ['a leak', 'the leak']) {
      const start = 'I was unpack' + object,
        end = 'I noticed ' + leak;
      for (const incorrect of [
        start + ' when ' + end + '.',
        'While ' + start + ', ' + end + '.',
        end + ' while ' + start + '.',
        'When ' + end + ', ' + start + '.',
      ]) {
        add('background', incorrect, 'incorrect', 'ongoing_form');
        add('background', incorrect.replace('unpack', 'unpacking'), 'target');
        for (const [arrival, incident, report] of [
          ['three', 'three ten', 'three fifteen'],
          ['15:00', '15:10', '15:15'],
        ]) {
          add(
            'account',
            'We arrived at ' +
              arrival +
              '. At ' +
              incident +
              ', ' +
              incorrect +
              ' I reported it at ' +
              report +
              '.',
            'incorrect',
            'ongoing_form',
          );
        }
      }
    }
  add('background', 'I were unpacking my luggage when I noticed a leak.', 'incorrect', 'past_be');
  add(
    'background',
    'I was unpacking my bags when I notice a leak.',
    'incorrect',
    'interruption_form',
  );
  add('background', 'While unpacking my bags, I noticed a leak.', 'communication_only');
  add('background', 'I noticed a leak while unpacking my luggage.', 'communication_only');
  add(
    'background',
    'While I was unpacking my bags, Maya noticed a leak.',
    'context_mismatch',
    'incident_person',
  );
  add('background', 'I was unpack my passport when I noticed a leak.', 'ungradable');
  add('background', 'I was unpack my bags when I notice a leak.', 'ungradable');
  for (const branch of ['here', 'nearby']) {
    const name = 'write-' + branch;
    const promise =
      branch === 'here'
        ? 'It will be ready at 15:50. Deniz agreed to store our bags by 15:45.'
        : 'It will be ready at 15:40. Deniz agreed to send us the address and directions by 15:30.';
    const model =
      'We reported a leak. We agreed on the double room ' +
      branch +
      ' for two nights ' +
      price +
      '. ' +
      promise +
      ' ' +
      pending +
      ' ' +
      closing;
    for (const p of [price, 'at the same price', 'at no extra cost', 'with no extra fee'])
      add(name, model.replace(price, p), 'target');
    for (const p of ['at a higher price', 'at the higher price', 'for free', 'for a refund'])
      add(name, model.replace(price, p), 'context_mismatch', 'room_fee');
    add(
      name,
      model.replace('for two nights ' + price, 'at the higher price for two nights'),
      'context_mismatch',
      'room_fee',
    );
    for (const status of [
      'The receipt has already arrived.',
      'We have already received the receipt.',
      'The receipt has already been received.',
      'The receipt has been sent.',
      'The receipt is already received.',
      'We have received the receipt.',
    ]) {
      add(name, model.replace(pending, status), 'context_mismatch', 'promise_status');
      add(name, model + ' ' + status, 'context_mismatch', 'promise_status');
      add(
        name,
        model.replace(pending, pending + ' ' + status),
        'context_mismatch',
        'promise_status',
      );
    }
    for (const status of [
      'We have not received the receipt.',
      "We haven't received the receipt.",
      'The receipt has not arrived yet.',
      'The receipt hasn’t arrived yet.',
      'We are still waiting for the receipt.',
    ])
      add(name, model.replace(pending, status), 'target');
    for (const status of [
      'Has the receipt arrived?',
      'We may have received the receipt.',
      'We have not received the receipt?',
      'The receipt has been sent to someone else.',
      'The receipt might already be here.',
    ])
      add(name, model.replace(pending, status), 'ungradable');
    add(name, model.replace('receipt?', 'receipt.'), 'target');
    add(name, model.replace(closing, 'Thank you.'), 'communication_only');
    add(name, model.replace('pending.', 'pending?'), 'ungradable');
  }
  return cases;
}

// Contrast one reviewed construction at a time, including its distinct practice contexts.
// Contrasta una estructura revisada a la vez e incluye sus distintos contextos de práctica.
export function formProbes(step: TravelExerciseStep) {
  const { acceptedAnswers, communicationOnly } = step.exercise;
  const model = acceptedAnswers[0];
  const could = [...acceptedAnswers, ...(communicationOnly?.answers ?? [])].find((text) =>
    /^Could |\. Could /.test(text),
  );
  const forms: Partial<Record<LearningError, string>> = {
    past_be: model.replace(/\b(I was|We were)\b/, (v) => (v === 'I was' ? 'I were' : 'We was')),
    ongoing_form: model.replace(/\b(was|were) (unpack|cross|read|check|wait)ing\b/, '$1 $2'),
    interruption_form: model.replace(
      /\bwhen (.+?) (noticed|heard|saw|arrived|rang|received)\b/,
      (_, subject: string, verb: string) => {
        const present: Record<string, string> = {
          noticed: 'notice',
          heard: 'hear',
          saw: 'see',
          arrived: 'arrives',
          rang: 'rings',
          received: 'receive',
        };
        return 'when ' + subject + ' ' + present[verb];
      },
    ),
    time_clause: model.replace(' when ', ' when while '),
    possible_request: model.replace('possible to ', 'possible '),
    could_request: could?.replace(/Could (you|we) /, 'Could $1 to '),
    indirect_order: model.replace('where we can', 'where can we'),
    room_condition: model.replace('we could ', 'we could to '),
    cohesive_reference: model.replace(/\b(it|this)\b/, 'them'),
  };
  const cases: IstanbulProbe[] = [];
  for (const [key, value] of Object.entries(forms)) {
    const error = key as LearningError;
    if (!step.errorTargets?.[error] || !value) continue;
    cases.push({ name: step.id.slice(9), text: value, outcome: 'incorrect', error });
  }
  return cases;
}
