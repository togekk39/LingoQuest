import type { AnswerOutcome, LearningError } from '@lingoquest/contracts';

type Route = 'default' | 'suspended' | 'unconfirmed' | 'later' | 'guided' | 'confirm';
export type Probe = {
  name: string;
  route: Route;
  text: string;
  outcome: AnswerOutcome;
  error?: LearningError;
  dimensions: string[];
  objective: string;
};
const grammar = [
  'risk_first',
  'risk_double',
  'risk_recommend',
  'risk_second',
  'risk_would',
  'question_order',
];
const structures = [
  'first',
  'second',
  'although',
  'unless',
  'precaution',
  'request',
  'dispatch',
  'follow',
  'revise',
  'defend',
  'trigger',
  'askRoom',
  'objection',
  'amend',
];
const goals: Record<string, string> = {
  although: 'lq-hobart-risk.concede',
  whereas: 'pattern.sydney.contrast',
  dispatch: 'pattern.sydney.request',
};
// Independently written cases, with no dependency on the production frames or judge.
// Casos redactados por separado, sin usar los marcos ni el evaluador de producción.
export function sydneyProbes() {
  const rows: Probe[] = [];
  function add(
    name: string,
    text: string,
    error?: LearningError | 'partial' | 'unverified',
    route: Route = 'default',
  ) {
    const form = grammar.includes(error ?? '');
    const outcome =
      error === 'partial'
        ? 'communication_only'
        : error === 'unverified'
          ? 'ungradable'
          : !error
            ? 'target'
            : form
              ? 'incorrect'
              : 'context_mismatch';
    rows.push({
      name,
      text,
      route,
      outcome,
      objective: goals[name] ?? 'pattern.sydney.' + name,
      error: error === 'partial' || error === 'unverified' ? undefined : error,
      dimensions:
        outcome === 'ungradable'
          ? []
          : form
            ? ['grammar_production']
            : !error &&
                structures.includes(name) &&
                (!['request', 'dispatch'].includes(name) || /\brunning\b/i.test(text)) &&
                (name !== 'askRoom' || /^Does /i.test(text))
              ? ['writing', 'grammar_production']
              : ['writing'],
    });
  }
  const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
  const cases = [
    [
      'default',
      'ferry',
      'outing',
      'advisory',
      'eleven',
      'exposed section',
      'sheltered trail',
      'group',
      'sky clears',
      'service changes',
    ],
    [
      'guided',
      'bus',
      'trip',
      'notice',
      'ten',
      'bridge',
      'garden',
      'team',
      'rain stops',
      'lift stops working',
    ],
    [
      'confirm',
      'train',
      'walk',
      'bulletin',
      'two',
      'beach',
      'library',
      'class',
      'wind changes',
      'ramp closes',
    ],
    [
      'later',
      'lift',
      'workshop',
      'report',
      'noon',
      'park',
      'studio',
      'crew',
      'weather improves',
      'weather changes',
    ],
  ] as const;
  for (const [route, vehicle, trip, report, time, place, open, team, weather, trigger] of cases) {
    const probe = (name: string, text: string, error?: Parameters<typeof add>[2]) =>
      add(name, text, error, route);
    const names = vehicle === 'ferry' ? ['ferry', 'harbor ferry', 'harbour ferry'] : [vehicle];
    const otherTime = time === 'ten' ? 'noon' : 'ten';
    for (const service of names) {
      for (const [condition, error] of [
        ['is suspended', undefined],
        ["isn't running", undefined],
        ['is not operating', undefined],
        ['is not running', undefined],
        ['is operating', 'risk_reverse'],
        ['is running', 'risk_reverse'],
        ['is delayed', 'risk_status'],
        ['will be suspended', 'risk_first'],
      ] as const) {
        for (const action of ['postpone', 'put off'])
          for (const subject of ["we'll", 'we will']) {
            const when = 'if the ' + service + ' ' + condition,
              then = subject + ' ' + action + ' the ' + trip;
            probe('first', upper(when) + ', ' + then + '.', error);
            probe('first', upper(then) + ' ' + when + '.', error);
          }
      }
      probe(
        'first',
        "We won't postpone the " + trip + ' if the ' + service + ' is suspended.',
        'risk_reverse',
      );
      probe('first', 'If the ' + service + " is suspended, we'll take it.", 'risk_reverse');
      probe(
        'first',
        'Unless the ' + service + ' is running, we will put off the ' + trip + '.',
        'partial',
      );
      for (const verb of ['running', 'operating']) {
        probe('unknown', 'We need to confirm whether the ' + service + ' is ' + verb + '.');
        probe('request', 'Could you please check whether the ' + service + ' is ' + verb + '?');
        probe(
          'defend',
          'Although the ' +
            service +
            ' is ' +
            verb +
            ", we'll put off the " +
            trip +
            ' if it stops running.',
        );
      }
      probe('unknown', 'The ' + service + ' might still be running.');
      probe('unknown', 'The ' + service + ' is definitely running.', 'risk_inference');
      probe('unknown', 'The ' + service + ' has been cancelled.', 'risk_inference');
      probe('unless', "We'll take the " + service + ' unless the service is suspended.');
      probe('unless', 'Unless the service is suspended, we will take the ' + service + '.');
      probe(
        'unless',
        'If the service is suspended, we will take the ' + service + '.',
        'risk_unless',
      );
      probe('unless', "We'll take the " + service + ' if the service isn’t suspended.', 'partial');
      probe('precaution', 'In case it is suspended, we will check the ' + service + '.');
      probe('precaution', "We'll check the " + service + ' in case it is suspended.');
      probe('precaution', "We'll check the " + service + ' if it is suspended.', 'risk_precaution');
      for (const intro of ['Now', 'Given the latest advisory,', 'Given the current advisory,']) {
        for (const verb of ['suggest', 'recommend'])
          for (const start of ['I', "I'd"]) {
            const reason = vehicle === 'lift' ? 'it has room for the group' : 'it has seats';
            probe(
              'revise',
              intro +
                ' ' +
                start +
                ' ' +
                verb +
                ' using the ' +
                service +
                ' because ' +
                reason +
                '.',
            );
          }
      }
      for (const action of ['review the decision again', 'reassess the plan']) {
        const update =
          'The ' +
          service +
          ' is operating.\n\nWe agreed to take the ' +
          service +
          '.\tWe should ' +
          action +
          ' if the ' +
          trigger +
          '.';
        probe('notify', update);
        probe('notify', update.replace('\n\n', ' '), 'risk_paragraph');
        probe('notify', update.replace('\n\n', ' ').replace('.\t', '.\n\n'), 'risk_grouping');
      }
    }
    for (const modal of ['may', 'could', 'might']) {
      const forecast = 'Gusts ' + modal + ' occur at ' + time + '.';
      const closed = 'The ' + place + ' is closed.';
      const pending = 'The ' + vehicle + ' might still be running.';
      probe('gusts', forecast);
      probe('gusts', 'At ' + time + ', there ' + modal + ' be gusts.');
      probe('gusts', 'There ' + modal + ' be gusts at ' + time + '.');
      probe('gusts', 'The ' + report + ' says there ' + modal + ' be gusts at ' + time + '.');
      probe('gusts', forecast + ' ' + closed);
      probe('closure', closed + ' ' + forecast);
      probe('gusts', forecast.replace(time, otherTime), 'risk_time');
      probe('update', pending + ' ' + forecast + ' ' + closed);
      probe('update', closed + '\n' + forecast + '\n' + pending);
      probe(
        'update',
        closed + ' ' + forecast + ' The ' + vehicle + ' is definitely running.',
        'risk_inference',
      );
      probe('update', pending + ' ' + forecast + ' The ' + place + ' is open.', 'risk_status');
    }
    probe('gusts', 'Gusts will definitely occur at ' + time + '.', 'risk_probability');
    probe('gusts', 'Gusts are possible at ' + time + '.', 'partial');
    probe('closure', 'The ' + place + ' is closed.');
    probe('closure', 'The ' + report + ' confirms that the ' + place + ' is closed.');
    probe('closure', 'Sam says the ' + place + ' is closed.', 'risk_source');
    probe('closure', 'The ' + place + ' is closed in Wellington.', 'risk_location');
    probe('closure', 'The ' + place + ' is probably open.', 'risk_status');
    probe('closure', 'The ' + place + ' might be closed.', 'risk_probability');
    probe('closure', 'The ' + open + ' is closed.', 'risk_scope');
    probe('although', 'Although the ' + open + ' is open, the ' + team + ' is already tired.');
    probe('although', 'The ' + team + ' is already tired although the ' + open + ' is open.');
    probe(
      'although',
      'Although the ' + open + ' is closed, the ' + team + ' is tired.',
      'risk_status',
    );
    probe(
      'although',
      'Although the ' + open + ' is open, but the ' + team + ' is tired.',
      'risk_double',
    );
    probe('although', 'The ' + open + ' is open, but the ' + team + ' is tired.', 'partial');
    probe(
      'although',
      'Even if the ' + open + ' is open, the ' + team + ' is tired.',
      'risk_concession',
    );
    probe('whereas', 'The ' + place + ' is closed, whereas the ' + open + ' is open.');
    probe('whereas', 'The ' + open + ' is open, whereas the ' + place + ' is closed.');
    probe(
      'whereas',
      'The ' + open + ' is open, although the ' + place + ' is closed.',
      'risk_contrast',
    );
    probe('even', 'Even if the ' + weather + ', the closure still applies.');
    probe('even', 'The ' + place + ' is still closed even if the ' + weather + '.');
    probe('even', 'Although the ' + weather + ', the closure still applies.', 'risk_concession');
    probe('second', 'If I were organizing the ' + trip + ", I'd check the " + report + ' first.');
    probe(
      'second',
      'I would check the latest ' + report + ' first if I were organizing the ' + trip + '.',
    );
    probe(
      'second',
      'If I was organizing the ' + trip + ", I'd check the " + report + ' first.',
      'partial',
    );
    probe(
      'second',
      'If I were organizing the ' + trip + ", I'd to check the " + report + ' first.',
      'risk_would',
    );
    probe(
      'second',
      'If I am organizing the ' + trip + ", I'd check the " + report + ' first.',
      'risk_second',
    );
    probe('revise', "Now I'd suggest putting off the " + trip + ' because we are tired.');
    probe(
      'revise',
      "Now I'd recommend to postpone the " + trip + ' because we are tired.',
      'risk_recommend',
    );
    probe('trigger', 'If the ' + trigger + ', we should reassess the plan.');
    probe('trigger', 'We should review the decision again if the ' + trigger + '.');
  }
  add('closure', 'The exposed part of the trail has been closed.');
  add('closure', 'The latest advisory confirms that the exposed section is closed.');
  add('closure', 'The current advisory says that the exposed part of the coastal trail is closed.');
  add('closure', 'The entire coastal route is closed.', 'risk_scope');
  add('closure', 'The exposed section is closed. The exposed section is open.', 'risk_status');
  add('closure', 'The exposed section is closed. My cousin has left.', 'unverified');
  add('closure', 'The exposed section is closed?', 'unverified');
  add('gusts', 'Gusts are expected at ten.', 'risk_time');
  add('unknown', 'We should check the service before deciding.');
  add('update', 'The exposed section is closed. Gusts could occur at eleven.', 'risk_evidence');
  add('first', "If the ferry will be suspended, we'll wait.", 'risk_first');
  add('first', "If the ferry is suspended, we'll cancel the outing.", 'risk_reverse');
  add('follow', 'Can you confirm whether is the exposed section still closed?', 'question_order');
  add('although', 'Although the route is closed, but we can use it.', 'risk_double');
  add('revise', 'I recommend to take the ferry.', 'risk_recommend');
  add('revise', 'I suggest to postpone the outing.', 'risk_recommend');
  add('revise', 'I recommend taking the ferry.', 'risk_evidence');
  add(
    'revise',
    'Now I recommend taking the sheltered trail because it has seats.',
    'risk_superseded',
  );
  add('amend', 'We could book the hall for two sessions.', 'risk_superseded');
  add('propose', 'We could take the harbour ferry if it is operating.');
  add('propose', 'We could use the sheltered route because it has step-free access.');
  add('propose', 'We could put off the outing because the group is tired.');
  add('dispatch', 'Could you please check the noon ferry?');
  add('dispatch', "Is the eleven o'clock harbor ferry running?");
  add('dispatch', "Could you check the ten o'clock harbour ferry?");
  add('defend', 'Although the sky is clear, the exposed section is closed.', 'risk_counter');
  add(
    'notify',
    'The ferry is running.\r\n\r\nWe agreed to take the ferry.\tIf the service changes, we should reassess the plan.',
  );
  add('notify', 'The ferry is running.\n\nWe agreed to take the ferry.', 'risk_trigger');
  for (const route of ['suspended', 'unconfirmed'] as const) {
    add(
      'revise',
      'Given the latest advisory, I’d suggest taking the ferry because it has seats.',
      route === 'suspended' ? 'risk_superseded' : 'risk_inference',
      route,
    );
    add(
      'revise',
      'Now I recommend postponing the outing because the group is tired.',
      undefined,
      route,
    );
    add(
      'defend',
      'Although the sky is clear, the exposed section is still closed.',
      undefined,
      route,
    );
    add(
      'notify',
      'The group is tired.\n\nWe agreed to put off the outing. If the service changes, we should review the decision again.',
      undefined,
      route,
    );
    add(
      'notify',
      'The ferry is running.\n\nWe agreed to take the ferry. We should reassess the plan if the service changes.',
      'risk_alternative',
      route,
    );
  }
  add('askRoom', 'Does the hall have a ramp?');
  add('askRoom', 'Does the studio have a ramp?', 'risk_location');
  add('askRoom', 'Does the hall has a ramp?', 'question_order');
  add('capacity', 'We can split the visitors into two groups of ten.');
  add('capacity', 'We can split the visitors into two groups of twelve.', 'risk_access');
  add('move', 'We could put off the event so everyone can attend together.');
  add('move', 'We could book the hall for both sessions.');
  add('objection', 'Although Leo prefers one session, the hall only holds twelve people.');
  add(
    'objection',
    'Although Mia prefers one session, the hall only holds twelve people.',
    'risk_source',
  );
  add('objection', 'Although two sessions are available, Leo prefers one session.', 'risk_counter');
  add('amend', 'I would suggest putting off the event so the group can stay together.');
  add('amend', 'I suggest booking the library because it can take twenty people.');
  add('amend', 'I suggest booking the library because it can take twelve people.', 'risk_access');
  add('announce', 'Please meet at the library on the ground floor.');
  add('announce', 'Please meet at the studio on the ground floor.', 'risk_location');
  add('announce', 'The event is postponed. Please wait for a new date.', 'risk_alternative');
  return rows;
}
