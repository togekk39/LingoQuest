import assert from 'node:assert/strict';
import test from 'node:test';
import { judgeAnswer } from '@lingoquest/contracts';
import { miamiActivities } from '../../../content/source/miami-assessments';
import { miamiWordsFor } from '../../../content/source/miami-lessons';
import { miamiPractice } from '../../../content/source/miami-practice';
import { describeLearningTarget } from '../src/learning-registry';
import { findLearningError } from '../src/travel-learning';

test('Miami grades the requested form and context and gives credit to natural equivalents', () => {
  const { ever, whenPast, ready } = miamiActivities;
  const outcomes = [
    [ever.question, 'Have you ever tried this food?', 'target'],
    [ever.question, 'Did you ever try this food?', 'communication_only'],
    [ever.question, 'Has you ever tried this food?', 'incorrect'],
    [ever.writePositive, "Kim's taken photos.", 'target'],
    [ever.writePositive, 'Kim took photos.', 'communication_only'],
    [ever.writeNegative, 'Nico has not been abroad.', 'target'],
    [ever.writeNegative, 'Nico hasn’t been abroad.', 'target'],
    [ever.writeNegative, 'Nico has not never been abroad.', 'incorrect'],
    [ever.personalWriting, 'I have visited my aunt. I have never been abroad.', 'ungradable'],
    [whenPast.writeDate, 'Last June, Kim took the photo.', 'target'],
    [whenPast.writeDate, 'Nico took a photo last June.', 'context_mismatch'],
    [whenPast.writeDate, 'Kim took a photo last July.', 'context_mismatch'],
    [whenPast.writeDate, 'Kim has taken a photo last June.', 'incorrect'],
    [ready.writeAlready, 'Kim has bought the tickets already.', 'target'],
    [ready.writeAlready, 'Kim already bought the tickets.', 'communication_only'],
    [ready.writeJust, 'Nico has just brought the passport.', 'target'],
    [ready.writeJust, 'Nico has just bring his passport.', 'incorrect'],
    [ready.writeYet, "Kim hasn't yet printed the tickets.", 'target'],
    [ready.writeYet, 'Kim has not printed them yet.', 'target'],
    [ready.writeYet, 'Kim will print the tickets.', 'incorrect'],
  ] as const;
  for (const [{ exercise }, text, expected] of outcomes) {
    assert.equal(judgeAnswer(exercise, { text }), expected, `${exercise.id}: ${text}`);
  }
  assert.equal(
    findLearningError(
      whenPast.writeDate.exercise.learning!,
      { text: 'Kim has taken a photo last June.' },
      [],
    ),
    'perfect_finished_time',
  );
  assert.equal(
    findLearningError(
      ready.writeYet.exercise.learning!,
      { text: 'Kim will print the tickets.' },
      [],
    ),
    'miami_preparation_state',
  );
});

test('Miami repair and confirmation keys accept equivalent forms without changing facts or targets', () => {
  const cases = [
    {
      id: 'miami-confirm-agreement',
      accepted: ["Eva's tried this food.", 'Eva’s tried this food.'],
      rejected: [
        "Leo's tried this food.",
        "Eva's tried this drink.",
        "Eva's friend tried this food.",
        'Eva is tried this food.',
        'Eva has never tried this food.',
        'Eva tried this food.',
      ],
    },
    {
      id: 'miami-confirm-finished-time',
      accepted: ['Yesterday, Eva took a photo.', 'Yesterday Eva took a photo.'],
      rejected: [
        'Yesterday, Leo took a photo.',
        'Last May, Eva took a photo.',
        'Yesterday, Eva has taken a photo.',
        "Yesterday, Eva didn't take a photo.",
      ],
    },
    {
      id: 'miami-confirm-timeline-fact',
      accepted: ['Last May, Leo took a photo.', 'Last May Leo took a photo.'],
      rejected: [
        'Last May, Eva took a photo.',
        'Last June, Leo took a photo.',
        'Last May, Leo has taken a photo.',
        'Last May, Leo tried kayaking.',
      ],
    },
    {
      id: 'miami-confirm-ready-state',
      accepted: [
        'Eva has not yet packed the suitcase.',
        "Eva hasn't yet packed the suitcase.",
        'Eva hasn’t yet packed the suitcase.',
        'Eva has not packed the suitcase yet.',
      ],
      rejected: [
        'Kim has not yet packed the suitcase.',
        'Eva has not yet packed the bag.',
        'Eva has already packed the suitcase.',
        'Eva has just packed the suitcase.',
        "Eva didn't pack the suitcase yet.",
      ],
    },
    {
      id: 'miami-confirm-ready-agreement',
      accepted: [
        "Eva's already brought the water.",
        'Eva’s already brought the water.',
        'Eva has brought the water already.',
      ],
      rejected: [
        "Kim's already brought the water.",
        "Eva's already brought the blanket.",
        'Eva has just brought the water.',
        'Eva has not brought the water yet.',
        'Eva already brought the water.',
      ],
    },
    {
      id: 'miami-repair-agreement',
      accepted: ["Kim's taken photos.", 'Kim’s taken photos.'],
      rejected: ['Kim is taken photos.', "Nico's taken photos."],
    },
    {
      id: 'miami-repair-finished-time',
      accepted: ['Last June, Kim took a photo.'],
      rejected: ['Last July, Kim took a photo.', 'Last June, Kim has taken a photo.'],
    },
    {
      id: 'miami-repair-ready-state',
      accepted: ["She hasn't yet printed the tickets.", 'She has not yet printed the tickets.'],
      rejected: ['She has printed the tickets.', 'She has not yet bought the tickets.'],
    },
    {
      id: 'miami-confirm-participle',
      accepted: ['Leo’s taken photos.'],
      rejected: ["Leo's took photos.", 'Leo is taken photos.'],
    },
    {
      id: 'miami-confirm-ready-adverb',
      accepted: ["Ana's just brought the blanket."],
      rejected: ["Ana's already brought the blanket."],
    },
    {
      id: 'miami-confirm-ready-auxiliary',
      accepted: ['Leo hasn’t yet downloaded the tickets.'],
      rejected: ['Leo has not yet printed the tickets.'],
    },
  ];
  for (const { id, accepted, rejected } of cases) {
    const item = miamiPractice.find((entry) => entry.id === id);
    assert.ok(item, id);
    for (const text of [item.exercise.acceptedAnswers[0], ...accepted]) {
      assert.equal(judgeAnswer(item.exercise, { text }), 'target', `${id}: ${text}`);
    }
    for (const text of rejected) {
      assert.equal(judgeAnswer(item.exercise, { text }), 'incorrect', `${id}: ${text}`);
    }
  }
  for (const [item, text, outcome] of [
    [miamiActivities.ever.writePositive, 'Kim’s taken photos.', 'target'],
    [miamiActivities.ever.writePositive, 'Kim took photos.', 'communication_only'],
    [miamiActivities.whenPast.writeDate, 'Last June, Kim took a photo.', 'target'],
    [miamiActivities.ready.writeYet, 'Kim has not yet printed the tickets.', 'target'],
  ] as const) {
    assert.equal(judgeAnswer(item.exercise, { text }), outcome);
  }
});

test('Miami declares guided repair and a distinct confirmation in the assessed modality', () => {
  const { ever, whenPast, ready, transfer } = miamiActivities;
  for (const source of [
    ever.listen,
    ever.read,
    whenPast.listen,
    whenPast.read,
    ready.listen,
    ready.read,
    transfer.listen,
  ]) {
    const { exercise, targets } = source;
    const { contextId, optionErrors, skill } = exercise.learning!;
    for (const error of new Set(Object.values(optionErrors!))) {
      const repairs = miamiPractice.filter(
        (candidate) =>
          candidate.exercise.learning!.skill === skill &&
          candidate.exercise.learning!.remediates!.includes(error) &&
          candidate.targets!.some(({ targetId, dimension }) =>
            targets!.some(
              (target) => target.targetId === targetId && target.dimension === dimension,
            ),
          ),
      );
      const guided = repairs.find(({ exercise }) => exercise.learning!.guided);
      const confirmation = repairs.find(({ exercise }) => !exercise.learning!.guided);
      assert.ok(guided && confirmation, `${source.id} requires ${skill} support for ${error}`);
      for (const candidate of [guided, confirmation]) {
        assert.notEqual(candidate.exercise.learning!.contextId, contextId);
        if (source.audio) assert.notEqual(candidate.audio, source.audio);
        else assert.notEqual(candidate.exercise.passage, exercise.passage);
      }
      if (source.audio) assert.notEqual(guided.audio, confirmation.audio);
      else assert.notEqual(guided.exercise.passage, confirmation.exercise.passage);
    }
  }
});

test('Miami reuses the published completion vocabulary and distinguishes the two senses of yet', () => {
  const completed = miamiWordsFor([
    'I have already packed the bag.',
    'I have just brought a blanket.',
  ]);
  for (const [term, id, label] of [
    ['already', 'published.miami.card-1.word-1', 'already'],
    ['just', 'published.miami.card-1.word-2', 'just'],
    ['brought', 'published.miami.card-1.word-5', 'bring → brought → brought'],
    ['blanket', 'published.miami.card-1.word-6', 'blanket'],
  ]) {
    assert.equal(completed.find((entry) => entry.term === term)?.teaches?.[0].id, id);
    assert.equal(describeLearningTarget(id)?.labelEs, label);
  }
  const negative = miamiWordsFor(["I haven't packed the bag yet."]);
  const question = miamiWordsFor(['Have you packed the bag yet?']);
  assert.equal(negative.find((entry) => entry.term === 'yet')?.teaches?.[0].id, 'lex.u07_l03_v01');
  assert.equal(
    question.find((entry) => entry.term === 'yet?')?.teaches?.[0].id,
    'lex.miami.yet-question',
  );
  assert.ok(!question.some((entry) => entry.term === 'yet'));
});
