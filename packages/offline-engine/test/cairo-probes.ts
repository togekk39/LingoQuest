import { stageProbes, type Contrast } from './cairo-stage-probes';
import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';
export const finalMessage =
  "Please meet up at the shaded north gate at 2 p.m. unless you need to use the ramp. If you need the ramp, use the main entrance. A guide will meet you inside. First, bring your pass. Then show it at check-in. After that, join the group. Please don't enter the exhibition area before check-in. Is that clear?";
function originalProbes() {
  const probes: { name: string; text: string; outcome: AnswerOutcome; error?: LearningError }[] =
    [];
  function add(
    name: string,
    text: string,
    outcome: AnswerOutcome = 'target',
    error?: LearningError,
  ) {
    probes.push({ name, text, outcome, error });
  }
  for (const access of ['the north gate', 'the shaded north gate']) {
    for (const need of ['need the ramp', 'need to use the ramp']) {
      add('unless', 'Unless you ' + need + ', use ' + access + '.');
      add('unless', 'Please use ' + access + ' unless you ' + need + '.');
      add('unless', 'If you don’t ' + need + ', use ' + access + '.', 'communication_only');
      add('unless', 'Use ' + access + ' if you do not ' + need + '.', 'communication_only');
      add(
        'unless',
        'People who do not ' + need + ' should use ' + access + '.',
        'communication_only',
      );
      add(
        'unless',
        'Use ' + access + ' if you ' + need + '.',
        'context_mismatch',
        'route_condition',
      );
      add(
        'unless',
        'Use ' + access + " unless you don't " + need + '.',
        'context_mismatch',
        'route_condition',
      );
      add(
        'both',
        'If you ' +
          need +
          ', use the main entrance. If you do not ' +
          need +
          ', use ' +
          access +
          '.',
      );
    }
  }
  add(
    'unless',
    'Use the north gate unless you needs the ramp.',
    'incorrect',
    'condition_agreement',
  );
  add(
    'unless',
    'Use the main entrance unless you need the ramp.',
    'context_mismatch',
    'route_condition',
  );
  add('unless', 'I need more information.', 'ungradable');
  add('unless', 'Unless.', 'ungradable');
  add('unless', 'Use the north gate unless you need the ramp?', 'ungradable');
  add(
    'unless',
    'Use the north gate unless you need the ramp. Everyone must use the main entrance.',
    'ungradable',
  );
  add(
    'both',
    'Use the north gate unless you need the ramp.',
    'context_mismatch',
    'route_condition',
  );
  add(
    'both',
    'If you do not need the ramp, use the main entrance.',
    'context_mismatch',
    'route_condition',
  );
  add(
    'both',
    'People who do not need the ramp should use the north gate. If you need the ramp, use the main entrance.',
    'communication_only',
  );
  add('ask', 'Luz, do you need to use the ramp?');
  add('ask', 'Sam, do you need the ramp? Luz, do you need the ramp?', 'ungradable');
  add('ask', 'I think Sam needs the ramp.', 'ungradable');
  add('route-sam', 'Sam, go to the north gate.');
  add('route-luz', 'Luz, use the north gate.', 'context_mismatch', 'route_condition');
  add('route-sam', 'Luz, use the main entrance.', 'ungradable');
  for (const pass of ['pass', 'event pass']) {
    for (const prefix of ['', 'Please ']) {
      const noun = 'the ' + pass + '.';
      add('relay', prefix + 'Tell Jules to bring ' + noun);
      add('relay', prefix + 'Tell Sam to bring ' + noun, 'context_mismatch', 'relay_recipient');
      add('relay', prefix + 'Tell Jules bring ' + noun, 'incorrect', 'reported_form');
      add('relay', prefix + 'Tell to Jules to bring ' + noun, 'incorrect', 'reported_form');
      add('relay', prefix + 'Remind Jules bring ' + noun, 'incorrect', 'reported_form');
      add('relay', prefix + 'Ask Jules to brings ' + noun, 'incorrect', 'reported_form');
      add('relay', prefix + 'Ask Jules to bring ' + noun, 'communication_only');
      add('relay', prefix + 'Tell to bring ' + noun, 'ungradable');
    }
  }
  add('relay', 'Bring your event pass.', 'communication_only');
  add('relay', 'Tell Jules not to bring the pass.', 'context_mismatch', 'relay_recipient');
  add('ban', 'Please remind Jules not to enter before check-in.');
  add('ban', 'Remind Jules to not enter before check-in.', 'communication_only');
  add('ban', 'Tell Jules to not enter before check-in.', 'communication_only');
  add('ban', "Tell Jules don't enter before check-in.", 'incorrect', 'reported_negative');
  add('ban', 'Remind Jules to enter before check-in.', 'context_mismatch', 'relay_prohibition');
  add('ban', 'Ask Jules not to enter before check-in.', 'communication_only');
  add('sequence', 'Tell them to check in first and then join the group.');
  add('sequence', 'Tell them to check in first and to join the group afterward.');
  add(
    'sequence',
    'Tell them to join the group before checking in.',
    'context_mismatch',
    'relay_order',
  );
  add('order', 'Show your event pass before joining the group.');
  add('order', 'Join the group after showing your pass.');
  add('order', 'Show your pass after joining the group.', 'context_mismatch', 'briefing_detail');
  add('order', 'Join the group before showing your pass.', 'context_mismatch', 'briefing_detail');
  add('order-guided', 'Check in before entering.');
  add('order-guided', 'Enter before checking in.', 'context_mismatch', 'briefing_detail');
  add('correction', 'Yes.', 'ungradable');
  add('correction', 'If you need to use the ramp, use the main entrance.');
  add('correction', 'The meeting time is still two.', 'ungradable');
  add(
    'people',
    'Meet at the north gate at two. Use the main entrance if you need the ramp. The guide will meet you inside.',
  );
  add('people', 'Meet at the north gate at two.', 'context_mismatch', 'briefing_detail');
  add(
    'people',
    'We’ll meet at two. Use the north gate unless you need the ramp. If you need the ramp, use the main entrance. A guide will meet you inside.',
  );
  for (const hour of ['two', 'two o’clock', '14:00', '2 p.m.']) {
    const line = finalMessage.replace('2 p.m.', hour);
    add('write', line);
    add(
      'write',
      line
        .replace("don't", 'do not')
        .replace('Is that clear?', "Could you tell me which entrance you'll use?"),
    );
    add('write', line.replace(' unless', '? Unless'), 'ungradable');
    add('write', line.replace('inside.', 'inside?'), 'ungradable');
    add('write', line.replace('pass.', 'pass?'), 'ungradable');
    add('write', line + ' Everyone should use the main entrance.', 'ungradable');
    add(
      'write',
      line.replace('If you need the ramp', 'If you do not need the ramp'),
      'context_mismatch',
      'briefing_detail',
    );
    add('write', line.replace(' Is that clear?', ''), 'context_mismatch', 'briefing_detail');
    add(
      'write',
      line.replace("Please don't enter", 'Enter'),
      'context_mismatch',
      'briefing_detail',
    );
  }
  add('write', finalMessage.replace('2 p.m.', 'three'), 'context_mismatch', 'briefing_detail');
  add('write', finalMessage.replace('2 p.m.', '2 a.m.'), 'ungradable');
  add(
    'write',
    finalMessage.replace('After that, join the group.', 'Then show it at check-in.'),
    'ungradable',
  );
  add('write', 'I have a few ideas for our trip.', 'ungradable');
  add(
    'write',
    finalMessage.replace(
      'Then show it at check-in. After that, join the group.',
      'Join the group after showing your pass at check-in.',
    ),
  );
  add(
    'write',
    finalMessage.replace(
      'Then show it at check-in. After that, join the group.',
      'Join the group before showing your pass at check-in.',
    ),
    'context_mismatch',
    'briefing_detail',
  );
  add('ban', "Tell Jules don't enter.", 'incorrect', 'reported_negative');
  add('ban', 'Tell Jules to not enter.', 'context_mismatch', 'briefing_detail');
  add('request', 'Please ask the group to wait at the shaded north gate.');
  add('request', 'Tell the group to wait at the north gate.', 'communication_only');
  add('request', 'Ask the group wait at the north gate.', 'incorrect', 'reported_form');
  add(
    'clarify',
    "No. Please don't enter the exhibition area until you check in. Does that make sense?",
  );
  add('clarify', 'Do not enter before check-in? Is everything clear?', 'ungradable');
  const report =
    'The gathering point has changed because of the heat. The time is still at 14:00. People who don’t need to use the ramp should use the north gate. Visitors who need the ramp should use the main entrance. A guide will meet you inside. Bring your pass. Next, show it at check-in. After that, join the group. Do not enter the exhibition area before checking in. Does that make sense?';
  add('coordinator', report);
  add('coordinator', report.replace('14:00.', '14:00?'), 'ungradable');
  add(
    'coordinator',
    report.replace('A guide will meet you inside. ', ''),
    'context_mismatch',
    'briefing_detail',
  );
  add(
    'coordinator',
    report.replace('People who don’t', 'People who'),
    'context_mismatch',
    'briefing_detail',
  );
  add('people', report, 'ungradable');
  const workshop =
    'Meet in Room 7 at 09:30 unless you registered online. If you registered online, join us remotely. Tell Ana to send the registration confirmation. In other words, open the link and wait for permission. Remind Ana not to start before the coordinator gives permission.';
  add('online', workshop);
  add('online', workshop.replace('Room 7', 'Room 4'), 'context_mismatch', 'briefing_detail');
  add(
    'online',
    workshop.replace('send the registration confirmation.', 'send the registration confirmation?'),
    'ungradable',
  );
  add(
    'online',
    workshop.replace('Remind Ana not to', 'Remind Ana to'),
    'context_mismatch',
    'briefing_detail',
  );
  return probes;
}

export function cairoProbes(): Contrast[] {
  const cases = new Map<string, Contrast>();
  for (const probe of [...originalProbes(), ...stageProbes()]) {
    const key = probe.name + '\n' + probe.text;
    const old = cases.get(key);
    if (old && (old.outcome !== probe.outcome || old.error !== probe.error)) throw Error(key);
    cases.set(key, probe);
  }
  return [...cases.values()];
}
