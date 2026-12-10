import assert from 'node:assert/strict';
import test from 'node:test';
import { judgeAnswer } from '@lingoquest/contracts';
import {
  miamiDatedListening,
  miamiDatedWriting,
  miamiEverListening,
  miamiEverShortReply,
  miamiEverWriting,
  miamiExperienceControlled,
  miamiExperienceWriting,
  miamiReadyListening,
  miamiReadyWriting,
} from '../../../content/source/miami-assessments';
import { miamiPractice } from '../../../content/source/miami-practice';
import { isRemediationFollowUp } from '../src/learning-evidence';
import { findLearningError } from '../src/travel-learning';

test('Miami grades the form actually used and keeps personal writing as self-check', () => {
  const answer = (item: typeof miamiEverWriting, text: string) =>
    judgeAnswer(item.exercise, { text });

  assert.equal(answer(miamiEverWriting, 'Have you ever tried Cuban coffee before?'), 'target');
  assert.equal(answer(miamiEverWriting, 'Have you tried Cuban coffee?'), 'communication_only');
  assert.equal(answer(miamiExperienceControlled, 'She’s tried the food.'), 'target');
  assert.equal(answer(miamiExperienceControlled, 'She tried the food.'), 'communication_only');
  assert.equal(answer(miamiEverShortReply, 'Yes, I have.'), 'target');
  assert.deepEqual(
    miamiEverShortReply.targets?.map(({ targetId }) => targetId),
    ['pattern.u07_l02.reply', 'pattern.u07_l02.reply'],
  );
  assert.equal(
    answer(miamiExperienceWriting, 'I have been abroad. I have never taken the train.'),
    'ungradable',
  );

  assert.equal(
    answer(
      miamiReadyWriting,
      'Nico has already bought the tickets. Kim has just packed her bag. Nico has not brought the travel folder yet.',
    ),
    'target',
  );
  assert.equal(
    answer(
      miamiReadyWriting,
      'Nico has already bought the tickets. Kim has just packed her bag. Nico will bring the travel folder.',
    ),
    'incorrect',
  );
  assert.equal(
    answer(miamiDatedWriting, 'Nico has taken the train. He took it last June.'),
    'target',
  );
  const finishedTime = 'Nico has taken the train. He has taken it last June.';
  assert.equal(answer(miamiDatedWriting, finishedTime), 'incorrect');
  assert.equal(
    findLearningError(
      miamiDatedWriting.exercise.learning!,
      { text: finishedTime },
      miamiDatedWriting.exercise.acceptedAnswers,
    ),
    'perfect_finished_time',
  );
  assert.equal(
    answer(miamiDatedWriting, 'Nico has taken the train. He took it last May.'),
    'incorrect',
  );
});

test('Miami publishes separate listening content for guided repair and two independent confirmations per objective', () => {
  for (const [topic, original] of [
    ['ever', miamiEverListening],
    ['dated', miamiDatedListening],
    ['ready', miamiReadyListening],
  ] as const) {
    const support = miamiPractice.find(({ id }) => id === `miami-repair-${topic}-listen`)!;
    const confirmations = miamiPractice.filter(({ id }) =>
      id.startsWith(`miami-confirm-${topic}-listen`),
    );
    assert.equal(support.exercise.learning?.guided, true);
    assert.equal(confirmations.length, 2);
    assert.equal(
      new Set([original.audio, support.audio, ...confirmations.map(({ audio }) => audio)]).size,
      4,
    );

    const error = original.exercise.learning!.optionErrors!['1'];
    assert.ok(support.exercise.learning?.remediates?.includes(error));
    for (const confirmation of confirmations) {
      const item = confirmation.exercise.learning!;
      assert.ok(confirmation.audio);
      assert.equal(confirmation.transcript, confirmation.audio);
      assert.deepEqual(confirmation.targets, original.targets);
      assert.equal(
        isRemediationFollowUp(
          {
            exerciseId: confirmation.id,
            contextId: item.contextId,
            listeningText: confirmation.audio,
            listeningAssetId: confirmation.id,
            listeningDigest: confirmation.id,
            remediates: item.remediates,
          },
          error,
          {
            exerciseId: support.id,
            contextId: support.exercise.learning!.contextId,
            timestamp: 1,
            failedExerciseId: original.id,
          },
          [
            {
              exerciseId: original.id,
              contextId: original.exercise.learning!.contextId,
              phrase: original.audio,
              assetId: original.id,
              digest: original.id,
            },
          ],
        ),
        true,
      );
    }
  }
});
