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
