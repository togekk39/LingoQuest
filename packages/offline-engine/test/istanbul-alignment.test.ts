import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { judgeAnswer } from '@lingoquest/contracts';
import { CHAPTER_CATALOG_FILE, parseChapterPack } from '@lingoquest/course-pack';
import { istanbulChapter, istanbulPractice } from '../../../content/source/istanbul-missions';
import { formProbes, istanbulProbes } from './istanbul-probes';
import { assessLodging } from '../src/lodging-assessment';
import type { TravelChapter, TravelExerciseStep } from '../src/travel-content';

const read = (path: string) =>
  readFileSync(
    new URL('../../../apps/mobile/public/chapter-packs/' + path, import.meta.url),
    'utf8',
  );
const revision = JSON.parse(read(CHAPTER_CATALOG_FILE)).chapters.rome.revision;
const installed = parseChapterPack(read(revision + '/rome.json'), 'rome').story!;
function tasks(chapter: TravelChapter, practice: TravelExerciseStep[]) {
  return [
    ...chapter.missions.flatMap((m) =>
      m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
    ),
    ...practice,
  ];
}
const report =
  'We arrived at three. At three ten, I was unpacking when I noticed a leak. I reported it at three fifteen.';
const receipt = 'Could you confirm when we will get the receipt?';
const receiptQuestions = [
  receipt,
  'Could you confirm when we will receive the receipt?',
  'Could you let us know when we will receive the receipt?',
  'Could you send us the receipt?',
  'When will we receive the receipt?',
  'Could you send it to us?',
];
function message(branch: string, question = receipt) {
  const here = branch === 'here';
  return [
    'We reported a leak.',
    'We agreed on the double room ' + branch + ' for two nights at the original price.',
    here ? 'It will be ready at 15:50.' : 'It will be ready at 15:40.',
    here
      ? 'Deniz agreed to store our bags by 15:45.'
      : 'Deniz agreed to send us the address and directions by 15:30.',
    'The receipt is still pending.',
    question,
    'Thank you.',
  ]
    .filter(Boolean)
    .join(' ');
}
const objects = ['', ' my bags', ' my luggage'];
for (const [source, steps] of [
  ['source', tasks(istanbulChapter, istanbulPractice)],
  [
    'pack',
    tasks(
      installed.chapter as unknown as TravelChapter,
      installed.practice as TravelExerciseStep[],
    ),
  ],
] as const) {
  const task = (name: string) => steps.find((s) => s.id === 'istanbul-' + name)!;
  const check = (name: string, text: string, expected: string, error?: string) => {
    const t = task(name);
    const verdict = assessLodging(t, { text });
    assert.deepEqual([verdict.outcome, verdict.error], [expected, error], name + ' ' + text);
    if (expected === 'target' || expected === 'communication_only')
      assert.equal(judgeAnswer(t.exercise, { text }), expected, text);
    const targets = verdict.targets ?? [];
    if (expected === 'ungradable') assert.deepEqual(targets, [], text);
    else if (expected === 'communication_only' || expected === 'context_mismatch')
      assert.deepEqual(targets, [{ targetId: t.exercise.skillId, dimension: 'writing' }], text);
    else if (expected === 'incorrect')
      assert.deepEqual(
        targets.map((t) => t.dimension),
        ['grammar_production'],
        text,
      );
    else
      assert.ok(
        targets.some((t) => t.dimension === 'writing'),
        text,
      );
    return targets.filter((t) => t.dimension === 'grammar_production').map((t) => t.targetId);
  };
  test(source + ' · independent mixed messages, single repairs and saved agreements', () => {
    for (const { name, text, outcome, error } of istanbulProbes()) {
      const targets = check(name, text, outcome, error);
      if (error === 'ongoing_form')
        assert.deepEqual(targets, [
          name === 'account' ? 'pattern.istanbul.sequence' : 'lq-rome-problems.background',
        ]);
    }
  });
  test(
    source + ' · all nine diagnoses across the applicable independent and supported tasks',
    () => {
      const exercised = new Set();
      for (const step of steps.filter((s) => s.exercise.lodgingEnglish)) {
        for (const { name, text, outcome, error } of formProbes(step)) {
          const targets = check(name, text, outcome, error);
          assert.deepEqual(
            targets,
            [
              error === 'could_request' && step.errorTargets?.possible_request
                ? 'pattern.istanbul.modal'
                : step.exercise.skillId,
            ],
            name + ' ' + text,
          );
          exercised.add(error);
        }
      }
      assert.equal(exercised.size, 9);
    },
  );
  test(source + ' · a chronological report demonstrates its own construction without after', () => {
    assert.deepEqual(check('account', report, 'target'), ['pattern.istanbul.sequence']);
  });
  for (const [branch, question, skill] of [
    ['here', 'Could you confirm where we can wait and leave our bags?', 'where'],
    ['nearby', 'Could you send us the address and directions?', 'modal'],
  ]) {
    test(source + ' · practical request without whether or a reason · ' + branch, () => {
      assert.deepEqual(check('details-' + branch, question, 'target'), [
        'pattern.istanbul.' + skill,
      ]);
    });
    test(
      source + ' · the saved ' + branch + ' confirmation needs a practical receipt question',
      () => {
        for (const question of receiptQuestions)
          check('write-' + branch, message(branch, question), 'target');
        check('write-' + branch, message(branch, ''), 'communication_only');
        const other = branch === 'here' ? 'nearby' : 'here';
        check('write-' + branch, message(other), 'context_mismatch', 'room_offer');
      },
    );
    test(source + ' · contradictions and speech acts remain distinct · ' + branch, () => {
      const name = 'write-' + branch,
        valid = message(branch);
      for (const [part, value, error] of [
        ['double room', 'single room', 'room_type'],
        ['two nights', 'one night', 'room_nights'],
        ['two nights', 'two days', 'room_nights'],
        ['at the original price', 'for free', 'room_fee'],
        ['Deniz', 'Maya', 'promise_owner'],
        ['The receipt is still pending.', 'The receipt has already arrived.', 'promise_status'],
        ['The receipt is still pending.', 'The receipt has been sent.', 'promise_status'],
        [
          'The receipt is still pending.',
          'The receipt is still pending. The receipt has already arrived.',
          'promise_status',
        ],
      ])
        check(name, valid.replace(part, value), 'context_mismatch', error);
      const switched = valid.replace(/at (15:\d\d)\.(.+) by (15:\d\d)/, 'at $3.$2 by $1');
      check(name, switched, 'context_mismatch', 'promise_deadline');
      for (const variant of [
        valid.replace('original price.', 'original price?'),
        valid.replace('We agreed', 'Did we agree').replace('original price.', 'original price?'),
        valid + ' We cancel the agreement.',
        valid.replace(receipt, 'Could you book another night?'),
        valid.replace(receipt, 'What time is breakfast?'),
        valid.replace(receipt, 'Could you send him to us?'),
        valid.replace('Deniz agreed', 'Deniz did not agree'),
        valid.replace('We reported', 'We did not report'),
        valid.replace('the double room', 'two rooms'),
        valid.replace(
          'The receipt is still pending. ' + receipt,
          'Could you send it to us? The receipt is still pending.',
        ),
        valid.replace('Deniz agreed to', 'Deniz already finished trying to'),
      ])
        assert.ok(
          ['ungradable', 'context_mismatch'].includes(
            assessLodging(task(name), { text: variant }).outcome,
          ),
          variant,
        );
    });
  }
  test(source + ' · explicit objects compose with clause order, determiner and time', () => {
    for (const object of objects)
      for (const noun of ['a leak', 'the leak']) {
        const ongoing = 'I was unpacking' + object,
          event = 'I noticed ' + noun;
        for (const text of [
          ongoing + ' when ' + event + '.',
          'While ' + ongoing + ', ' + event + '.',
          event + ' while ' + ongoing + '.',
          'When ' + event + ', ' + ongoing + '.',
        ]) {
          check('background', text, 'target');
          const extended = report.replace('I was unpacking when I noticed a leak.', text);
          check('account', extended, 'target');
          check(
            'account',
            extended
              .replace('three ten', '15:10')
              .replace('three fifteen', '15:15')
              .replace('at three.', 'at 15:00.'),
            'target',
          );
        }
      }
    for (const object of ['Maya’s luggage', 'my camera', 'his bags'])
      check('background', 'I was unpacking ' + object + ' when I noticed the leak.', 'ungradable');
  });
  test(source + ' · reduced clauses in either order and shared subjects communicate only', () => {
    for (const object of objects)
      for (const short of [
        'While unpacking' + object + ', I noticed a leak.',
        'I noticed a leak while unpacking' + object + '.',
        'I was unpacking' + object + ' and noticed a leak.',
      ]) {
        check('background', short, 'communication_only');
        check(
          'account',
          report.replace('I was unpacking when I noticed a leak.', short),
          'communication_only',
        );
      }
    check('background', 'I was unpacking my books and then noticed the leak.', 'ungradable');
    check(
      'background',
      'While unpacking my bags, Maya noticed the leak.',
      'context_mismatch',
      'incident_person',
    );
    check(
      'background',
      'I were unpacking my bags when I noticed the leak.',
      'incorrect',
      'past_be',
    );
  });
  test(source + ' · movable because clauses keep their cause and requested action', () => {
    for (const [name, verb, rooms, reason] of [
      ['reason', 'arrange', ['another room', 'a replacement room'], 'we booked two nights'],
      ['reason-guided', 'arrange', ['another room', 'a replacement room'], 'we need two beds'],
      ['reason-confirm', 'arrange', ['a dry room', 'another dry room'], 'we cannot use this room'],
      ['reason-later', 'send', ['another key', 'a replacement key'], "we can't get in"],
    ] as const) {
      for (const room of rooms) {
        const ask = 'Could you ' + verb + ' ' + room;
        for (const text of [
          ask + ' because ' + reason + '?',
          'Because ' + reason + ', ' + ask.toLowerCase() + '?',
        ])
          assert.deepEqual(check(name, text, 'target'), ['pattern.istanbul.could']);
        check(name, ask + '?', 'communication_only');
      }
    }
    check(
      'reason',
      'Because we booked one night, could you arrange another room?',
      'context_mismatch',
      'room_nights',
    );
    check('reason', 'We booked two nights because you arranged another room.', 'ungradable');
    check(
      'reason',
      'Could you arrange another room because we did not book two nights?',
      'ungradable',
    );
    check(
      'reason',
      'Because we booked two nights, could you arranged another room?',
      'incorrect',
      'could_request',
    );
  });

  test(source + ' · only reviewed questions may move with their own explicit referent', () => {
    for (const branch of ['here', 'nearby']) {
      const id = 'write-' + branch;
      const text = message(branch, "Could you let us know when we'll receive the receipt?");
      const reverse = text.replace(
        /It will be ready at (15:\d\d)\. (Deniz [^.]+\.)/,
        '$2 The room will be ready at $1.',
      );
      check(id, reverse, 'target');
      check(id, reverse.replace('The room will be ready', 'It will be ready'), 'ungradable');
      check(
        id,
        reverse.replace('for two nights at the original price', 'at no extra cost for both nights'),
        'target',
      );
      check(
        id,
        reverse.replace('The room will be ready', 'The room is ready'),
        'context_mismatch',
        'promise_status',
      );
      check(
        id,
        reverse.replace('for two nights', 'for one night'),
        'context_mismatch',
        'room_nights',
      );
      check(
        id,
        reverse
          .replace('Deniz agreed to store', 'Deniz already stored')
          .replace('Deniz agreed to send', 'Deniz already sent'),
        'context_mismatch',
        'promise_status',
      );
      check(
        id,
        reverse + ' The receipt has already arrived.',
        'context_mismatch',
        'promise_status',
      );
      check(id, 'The receipt has already arrived.', 'context_mismatch', 'promise_status');
      check(id, 'The receipt has already arrived in a different city.', 'ungradable');
      check(id, reverse.replace('Thank you.', 'What time is breakfast? Thank you.'), 'ungradable');
      check(id, reverse.replace('original price.', 'original price?'), 'ungradable');
      check(id, reverse.replace('Could you let us know', 'Could you tell Maya'), 'ungradable');
      check(id, reverse.replace('We agreed on', 'We did not agree on'), 'ungradable');
    }
  });
  test(
    source + ' · different review cases require the same form and preserve the particular facts',
    () => {
      for (const [stage, incident, where, modal, agreement, slot, owner] of [
        [
          'guided',
          'We arrived at 15:10. At 15:15, while I was reading, I heard a noise. I called at 15:20.',
          'Could you tell us where we can wait?',
          'Could you please send us the address?',
          'We reported a leak. We agreed on the double room here for both nights at the same price. It will be ready at 16:00. You agreed to send the key by 15:50.',
          '15:50',
          'You',
        ],
        [
          'confirm',
          'We arrived at 15:15. At 15:20, when I saw water, I was waiting. I reported it at 15:30.',
          'Could you confirm where we can leave our luggage?',
          'Could you send us the directions?',
          'We reported a leak. We agreed on a double room nearby for two nights with no extra fee. It will be ready at 15:50. Maya agreed to send the address by 15:40.',
          '15:40',
          'Maya',
        ],
        [
          'later',
          'We arrived at 15:30. At 15:40, the phone rang while I was reading. I called Maya at 15:50.',
          'Could you tell us where we can get the key?',
          'Could you send the key to the room?',
          'The key is missing. We agreed on a single room here for one night at the original price. It will be ready at 15:30. Sam agreed to send the address by 15:20.',
          '15:20',
          'Sam',
        ],
      ]) {
        assert.deepEqual(check('account-' + stage, incident, 'target'), [
          'pattern.istanbul.sequence',
        ]);
        check('account-' + stage, incident.replace('I was', 'I were'), 'incorrect', 'past_be');
        assert.deepEqual(check('details-here-' + stage, where, 'target'), [
          'pattern.istanbul.where',
        ]);
        assert.deepEqual(check('details-nearby-' + stage, modal, 'target'), [
          'pattern.istanbul.modal',
        ]);
        check(
          'details-nearby-' + stage,
          modal.replace('Could you please send', 'Could you send').replace('you send', 'you sent'),
          'incorrect',
          'could_request',
        );
        for (const b of ['here', 'nearby']) {
          const id = 'write-' + b + '-' + stage;
          const message =
            agreement + ' The receipt is pending. Could you send it to us? Thanks for your help.';
          check(id, message, 'target');
          const price = /at the (?:same|original) price|with no extra fee/;
          for (const phrase of [
            'at the original price',
            'at the same price',
            'at no extra cost',
            'with no extra fee',
          ])
            check(id, message.replace(price, phrase), 'target');
          for (const phrase of [
            'at a higher price',
            'at the higher price',
            'for free',
            'for a refund',
          ])
            check(id, message.replace(price, phrase), 'context_mismatch', 'room_fee');
          for (const status of [
            'The receipt has already arrived.',
            'We have already received the receipt.',
            'The receipt has already been received.',
            'The receipt has been sent.',
            'The receipt is already received.',
          ])
            check(
              id,
              message.replace('The receipt is pending.', status),
              'context_mismatch',
              'promise_status',
            );
          for (const status of [
            'We have not received the receipt.',
            'The receipt has not arrived yet.',
            'We are still waiting for the receipt.',
          ])
            check(id, message.replace('The receipt is pending.', status), 'target');
          check(id, message.replace('Could you send it to us? ', ''), 'communication_only');
          check(id, message.replace(slot, '15:10'), 'context_mismatch', 'promise_deadline');
          check(
            id,
            message.replace(owner + ' agreed', 'Deniz agreed'),
            'context_mismatch',
            'promise_owner',
          );
          check(
            id,
            message.replace('is pending', 'has already arrived'),
            'context_mismatch',
            'promise_status',
          );
          check(id, message.replace('send it to us', 'change the room'), 'ungradable');
        }
      }
    },
  );
  test(
    source +
      ' · negative controls require a complete event, a stable referent and an assigned outcome',
    () => {
      check(
        'background',
        'I was unpacking my bags when I noticed the leak. Then Maya cancelled the reservation.',
        'ungradable',
      );
      check(
        'background',
        'While I was unpacking my bags, Deniz noticed the leak.',
        'context_mismatch',
        'incident_person',
      );
      check(
        'account',
        report.replace('when I noticed', 'after I noticed'),
        'context_mismatch',
        'incident_order',
      );
      check(
        'account',
        report.replace('at three.', 'at 15:15.').replace('at three fifteen.', 'at three.'),
        'context_mismatch',
        'incident_time',
      );
      check('account', report.replace('unpacking', 'packing'), 'ungradable');
      check('background-later', 'While waiting, the phone rang.', 'ungradable');
      check('plural', 'We was crossing the bridge when we saw a boat.', 'incorrect', 'past_be');
      check(
        'reason',
        'Would it be possible to arrange another room because we booked two nights?',
        'communication_only',
      );
      check('details-here', 'Could you tell us where we can wait and leave our luggage?', 'target');
      check('details-here', 'Where can we wait and leave our luggage?', 'communication_only');
      assert.deepEqual(
        check(
          'details-here',
          'Could you tell us where can we wait and leave our luggage?',
          'incorrect',
          'indirect_order',
        ),
        ['pattern.istanbul.where'],
      );
      check('ask', 'Could you check whether a double room is available here?', 'target');
      assert.deepEqual(
        check('request', 'Could you arranged another room?', 'incorrect', 'could_request'),
        ['pattern.istanbul.modal'],
      );
      check(
        'accept-here',
        'We accept the double room here for two nights at the original price? It will be ready at 15:50.',
        'ungradable',
      );
      assert.deepEqual(
        assessLodging({ ...task('account'), answerEvidence: undefined }, { text: report }).targets,
        [],
      );
    },
  );
}
