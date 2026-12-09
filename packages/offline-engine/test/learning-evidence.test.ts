import assert from 'node:assert/strict';
import test from 'node:test';
import { lessons, speechDrills } from '../../../apps/api/src/content.ts';
import {
  emptyUnifiedLearning,
  getUnifiedMastery,
  isRemediationFollowUp,
  rankUnifiedReviewCandidates,
  recordUnifiedEvidence,
  unifiedLearningSchema,
  unifiedReviewQueue,
  type LearningEvidence,
  type UnifiedLearningState,
} from '../src/learning-evidence.ts';
import {
  buildLearningRegistry,
  canonicalLearningId,
  chapterCardEvidenceTargets,
  exerciseEvidenceTargets,
  homeTeachingEvidenceTargets,
  legacyEvidenceTarget,
} from '../src/learning-registry.ts';
import { travelLesson } from '../src/travel-content.ts';

const start = Date.parse('2026-11-25T08:00:00Z');
const day = 86_400_000;
const writing = { targetId: 'home.introduce', dimension: 'writing' } as const;
const mastery = (state: UnifiedLearningState) =>
  getUnifiedMastery(state, writing.targetId, writing.dimension);

function answer(id: string, overrides: Partial<LearningEvidence> = {}): LearningEvidence {
  return {
    id,
    timestamp: start,
    activity: 'answer',
    source: 'story',
    materialId: travelLesson.id,
    materialVersion: 'home:7',
    exerciseId: id,
    contextId: 'welcome-desk',
    format: 'short_text',
    outcome: 'target',
    aids: [],
    retry: false,
    independent: true,
    targets: [writing],
    ...overrides,
  };
}

test('reviewed Story and Study assessments use the same narrowly scoped objective', () => {
  const story = travelLesson.exercises.find(({ id }) => id === 'travel_hello_write')!;
  const study = lessons.u01_l01.exercises.find(({ id }) => id === 'u01_l01_practice_4')!;
  assert.deepEqual(exerciseEvidenceTargets(story, travelLesson.id), [writing]);
  assert.deepEqual(exerciseEvidenceTargets(study, 'u01_l01'), [writing]);
  assert.equal(canonicalLearningId('pattern.u01_l01.name'), writing.targetId);
  assert.deepEqual(legacyEvidenceTarget('u01_l01_v02', 'vocabulary_recall'), {
    targetId: 'lex.u01_l01_v02',
    dimension: 'vocabulary_recall',
  });
  const listening = travelLesson.exercises.find(({ id }) => id === 'travel_hello_recognize')!;
  assert.deepEqual(exerciseEvidenceTargets(listening, travelLesson.id), [
    { targetId: 'lex.u01_l01_v02', dimension: 'listening' },
    {
      targetId: 'home.greeting-word',
      dimension: 'listening',
    },
  ]);
  assert.ok(
    homeTeachingEvidenceTargets('hello_teach', 'My name is').some(
      (target) => target.targetId === writing.targetId,
    ),
  );
  assert.ok(
    homeTeachingEvidenceTargets('hello_teach', 'Hi').every(
      (target) => target.targetId !== writing.targetId,
    ),
  );
});

test('hi and hello share a greeting objective while keeping exact lexical evidence separate', () => {
  const study = lessons.u01_l01.exercises.find(({ id }) => id === 'u01_l01_practice_3')!;
  const story = travelLesson.exercises.find(({ id }) => id === 'travel_hello_recall')!;
  const hello = { targetId: 'lex.u01_l01_v01', dimension: 'vocabulary_recall' };
  const hi = { targetId: 'lex.u01_l01_v02', dimension: 'vocabulary_recall' };
  const greeting = { targetId: 'home.greeting-word', dimension: 'vocabulary_recall' };
  assert.deepEqual(exerciseEvidenceTargets(study, 'u01_l01'), [hello, greeting]);
  assert.deepEqual(exerciseEvidenceTargets(story, travelLesson.id, { text: 'Hi there!' }), [
    hi,
    greeting,
  ]);
  assert.deepEqual(exerciseEvidenceTargets(story, travelLesson.id, { text: 'Hey!' }), [greeting]);
});

test('the canonical registry covers the published course and travel prerequisites', () => {
  const registry = buildLearningRegistry({ lessons, speechDrills });
  for (const { id, exercises, grammar } of Object.values(lessons)) {
    if (grammar) assert.ok(registry.has(grammar.skillId), grammar.skillId);
    for (const exercise of exercises) {
      const targets = exerciseEvidenceTargets(exercise, id);
      assert.ok(targets.length > 0, exercise.id);
      for (const { targetId } of targets) assert.ok(registry.has(targetId), targetId);
    }
  }
  assert.deepEqual(registry.get('lex.see.vision')?.forms, ['see', 'saw', 'seen']);
  assert.ok(registry.has('published.mexico.card-1.grammar.questions'));
  assert.ok(registry.has('speech.short_long_vowels'));
  assert.deepEqual(chapterCardEvidenceTargets('home', 1, 'vocabulary', 'bus stop'), [
    {
      targetId: 'home.stop',
      dimension: 'vocabulary_recognition',
    },
  ]);
  assert.ok(
    chapterCardEvidenceTargets('mexico', 1, 'question').every(
      ({ dimension }) => dimension === 'reading',
    ),
  );
  assert.deepEqual(chapterCardEvidenceTargets('mexico', 2, 'vocabulary', 'study'), [
    { targetId: 'lex.u02_l01_v02', dimension: 'vocabulary_recognition' },
  ]);
  const mexicoClockTargets = chapterCardEvidenceTargets('mexico', 4, 'grammar');
  assert.deepEqual(mexicoClockTargets, [
    { targetId: 'grammar.routine_time', dimension: 'grammar_understanding' },
  ]);
  const mexicoTargets = [2, 3, 4, 5].flatMap((card) =>
    (['vocabulary', 'grammar', 'question', 'practice'] as const).flatMap((stage) =>
      chapterCardEvidenceTargets('mexico', card, stage),
    ),
  );
  for (const { targetId } of mexicoTargets) assert.ok(registry.has(targetId), targetId);
});

test('independent same-day transfer verifies application while retention stays unverified', () => {
  const state = emptyUnifiedLearning();
  assert.equal(mastery(state).state, 'not_introduced');
  recordUnifiedEvidence(state, answer('intro', { activity: 'introduced', outcome: undefined }));
  assert.equal(mastery(state).state, 'introduced');
  recordUnifiedEvidence(state, answer('assisted', { aids: ['hint'] }));
  assert.equal(mastery(state).state, 'guided_practice');
  recordUnifiedEvidence(state, answer('first'));
  assert.equal(mastery(state).state, 'independent_performance');
  recordUnifiedEvidence(
    state,
    answer('second', { source: 'study', contextId: 'study-form', transfer: true }),
  );
  assert.equal(mastery(state).state, 'demonstrated');
  assert.equal(mastery(state).retention, 'unverified');
  assert.equal(mastery(state).delayedSuccesses, 0);
  assert.equal(mastery(state).transfer, 'verified');
  assert.equal(mastery(state).transferSuccesses, 1);
  assert.equal(mastery(state).lastTransferSuccessAt, new Date(start).toISOString());
  assert.equal(getUnifiedMastery(state, writing.targetId, 'speaking').state, 'not_introduced');
  assert.equal(getUnifiedMastery(state, writing.targetId, 'listening').state, 'not_introduced');
  assert.equal(unifiedReviewQueue(state, start + day)[0].needsReview, true);
  recordUnifiedEvidence(
    state,
    answer('delay', { source: 'review', timestamp: start + day, exerciseId: 'first' }),
  );
  assert.equal(mastery(state).state, 'demonstrated');
  assert.equal(mastery(state).retention, 'verified');
  assert.equal(mastery(state).lastDelayedSuccessAt, new Date(start + day).toISOString());
  assert.equal(mastery(state).transfer, 'verified');
  assert.equal(mastery(state).transferSuccesses, 1);
  assert.equal(mastery(state).nextReviewAt, new Date(start + day * 4).toISOString());
  recordUnifiedEvidence(
    state,
    answer('relabeled-transfer', { source: 'study', timestamp: start + day * 2, transfer: true }),
  );
  assert.equal(mastery(state).transferSuccesses, 1);
  recordUnifiedEvidence(
    state,
    answer('transfer', {
      source: 'review',
      timestamp: start + day * 2,
      contextId: 'club',
      transfer: true,
    }),
  );
  assert.equal(mastery(state).state, 'demonstrated');
  assert.equal(mastery(state).transferSuccesses, 2);
  const restored = unifiedLearningSchema.parse(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(mastery(restored), mastery(state));
});

test('a delayed result can verify retention without any authored transfer evidence', () => {
  const state = emptyUnifiedLearning();
  recordUnifiedEvidence(state, answer('first'));
  recordUnifiedEvidence(state, answer('second'));
  recordUnifiedEvidence(state, answer('delayed', { timestamp: start + day, exerciseId: 'first' }));
  assert.equal(mastery(state).state, 'demonstrated');
  assert.equal(mastery(state).retention, 'verified');
  assert.equal(mastery(state).transfer, 'unverified');
  recordUnifiedEvidence(
    state,
    answer('forgotten', { timestamp: start + day * 2, outcome: 'incorrect' }),
  );
  assert.equal(mastery(state).state, 'demonstrated');
  assert.equal(mastery(state).retention, 'verified');
  assert.equal(mastery(state).needsReview, true);
});

test('submission IDs survive restore and retries do not create independent evidence', () => {
  const original = emptyUnifiedLearning();
  const response = answer('unique', {
    targets: [writing, { ...writing, targetId: 'pattern.u01_l01.name' }],
  });
  assert.equal(recordUnifiedEvidence(original, response), true);
  const state = unifiedLearningSchema.parse(JSON.parse(JSON.stringify(original)));
  assert.equal(recordUnifiedEvidence(state, { ...response, source: 'study' }), false);
  recordUnifiedEvidence(
    state,
    answer('retry', { exerciseId: 'unique', source: 'review', retry: true }),
  );
  assert.deepEqual(state.evidence[1].aids, ['retry', 'answer_shown']);
  assert.equal(state.evidence[0].targets.length, 1);
  assert.equal(mastery(state).independentSuccesses, 1);
  assert.equal(mastery(state).assistedSuccesses, 1);
});

test('placement, ungradable responses, and speech transcripts cannot verify ability', () => {
  const state = emptyUnifiedLearning();
  recordUnifiedEvidence(state, answer('placement', { source: 'placement' }));
  recordUnifiedEvidence(state, answer('ungradable', { outcome: 'ungradable' }));
  recordUnifiedEvidence(
    state,
    answer('transcript', {
      source: 'speech',
      activity: 'speech_transcript',
      format: 'speaking',
      targets: [{ ...writing, dimension: 'speaking' }],
    }),
  );
  assert.equal(state.evidence.length, 3);
  assert.equal(mastery(state).state, 'not_introduced');
  assert.equal(getUnifiedMastery(state, writing.targetId, 'speaking').state, 'guided_practice');
  recordUnifiedEvidence(state, answer('understood', { outcome: 'communication_only' }));
  assert.equal(mastery(state).state, 'guided_practice');
  assert.equal(mastery(state).communicationSuccesses, 1);
  recordUnifiedEvidence(
    state,
    answer('name-mismatch', {
      outcome: 'incorrect',
      languageOutcome: 'target',
      identityMismatch: true,
    }),
  );
  assert.equal(state.evidence.at(-1)?.outcome, 'incorrect');
  assert.equal(mastery(state).state, 'independent_performance');
  assert.equal(mastery(state).incorrectAttempts, 0);
});

test('forgetting prioritizes the authored guided remedy and an independent follow-up', () => {
  const state = emptyUnifiedLearning();
  recordUnifiedEvidence(state, answer('one'));
  recordUnifiedEvidence(state, answer('two'));
  recordUnifiedEvidence(
    state,
    answer('error', { timestamp: start + day, outcome: 'incorrect', error: 'be_omission' }),
  );
  const guidance = {
    exerciseId: 'remedy',
    contextId: 'guided-card',
    targets: [writing],
    guided: true,
    remediates: ['be_omission' as const],
  };
  const followUp = {
    exerciseId: 'follow-up',
    contextId: 'new-setting',
    targets: [writing],
    errors: ['be_omission' as const],
  };
  assert.equal(mastery(state).state, 'demonstrated');
  assert.deepEqual(mastery(state).pendingErrors, ['be_omission']);
  assert.equal(
    rankUnifiedReviewCandidates(state, mastery(state), [followUp, guidance], start + day)[0],
    guidance,
  );
  recordUnifiedEvidence(
    state,
    answer('wrong-guide', {
      source: 'remediation',
      timestamp: start + day,
      exerciseId: guidance.exerciseId,
      contextId: guidance.contextId,
      outcome: 'incorrect',
      error: 'be_omission',
      aids: ['guided'],
      remediates: guidance.remediates,
    }),
  );
  assert.equal(mastery(state).remediationSupport.be_omission, undefined);
  assert.equal(
    rankUnifiedReviewCandidates(state, mastery(state), [followUp, guidance], start + day)[0],
    guidance,
  );
  recordUnifiedEvidence(
    state,
    answer('remedy', {
      source: 'remediation',
      timestamp: start + day,
      contextId: guidance.contextId,
      aids: ['guided'],
      remediates: guidance.remediates,
    }),
  );
  assert.equal(
    rankUnifiedReviewCandidates(state, mastery(state), [guidance, followUp], start + day)[0],
    followUp,
  );
  const restored = unifiedLearningSchema.parse(JSON.parse(JSON.stringify(state)));
  const support = mastery(restored).remediationSupport.be_omission!;
  assert.deepEqual(support, {
    exerciseId: guidance.exerciseId,
    contextId: guidance.contextId,
    timestamp: start + day,
    failedExerciseId: 'error',
  });
  assert.equal(isRemediationFollowUp(followUp, 'be_omission', support), true);
  assert.equal(
    isRemediationFollowUp({ ...followUp, exerciseId: 'error' }, 'be_omission', support),
    false,
  );
  recordUnifiedEvidence(
    state,
    answer('unrelated', {
      source: 'remediation',
      timestamp: start + day,
      contextId: 'another-setting',
    }),
  );
  assert.deepEqual(mastery(state).pendingErrors, ['be_omission']);
  recordUnifiedEvidence(
    restored,
    answer('follow-up', {
      source: 'remediation',
      timestamp: start + day,
      contextId: followUp.contextId,
      errors: followUp.errors,
    }),
  );
  assert.deepEqual(mastery(restored).pendingErrors, []);
  assert.equal(mastery(restored).remediationSupport.be_omission, undefined);
  assert.equal(mastery(restored).needsReview, false);
});

test('legacy scheduling survives without mastery credit, and challenge replays cannot accumulate', () => {
  const state = emptyUnifiedLearning();
  const nextReviewAt = new Date(start).toISOString();
  state.legacySchedules.push({ ...writing, nextReviewAt });
  assert.equal(mastery(state).state, 'not_introduced');
  assert.equal(mastery(state).nextReviewAt, nextReviewAt);
  assert.equal(unifiedReviewQueue(state, start)[0].needsReview, true);
  recordUnifiedEvidence(
    state,
    answer('challenge-wrong', {
      exerciseId: 'challenge-one',
      source: 'challenge',
      outcome: 'incorrect',
    }),
  );
  for (let i = 1; i < 10; i++)
    recordUnifiedEvidence(
      state,
      answer(`challenge-${i}`, {
        exerciseId: 'challenge-one',
        source: 'challenge',
        timestamp: start + i * day,
      }),
    );
  assert.equal(mastery(state).incorrectAttempts, 1);
  assert.equal(mastery(state).independentSuccesses, 1);
  assert.equal(mastery(state).state, 'independent_performance');
});

test('a first assisted result is scheduled for the next day and wins a due-date tie', () => {
  const state = emptyUnifiedLearning();
  const reading = { targetId: writing.targetId, dimension: 'reading' } as const;
  recordUnifiedEvidence(state, answer('unassisted', { targets: [reading] }));
  recordUnifiedEvidence(state, answer('assisted', { aids: ['hint'] }));
  assert.equal(mastery(state).nextReviewAt, new Date(start + day).toISOString());
  assert.equal(unifiedReviewQueue(state, start + day)[0].dimension, writing.dimension);
});

test('supported listening schedules a distinct recording without claiming independent transfer', () => {
  const state = emptyUnifiedLearning();
  const target = { targetId: 'home.greeting-word', dimension: 'listening' } as const;
  const assisted = answer('welcome-message', {
    contextId: 'plaza',
    targets: [target],
    transfer: true,
    listening: {
      activityId: 'welcome-message',
      assetId: 'home.sam.asset',
      revision: 4,
      runId: 'complete-run',
      phrase: 'Hello! My name is Sam.',
      mode: 'supported',
      rate: 0.6,
    },
  });
  assert.equal(recordUnifiedEvidence(state, assisted), true);
  assert.equal(state.evidence[0].independent, false);
  assert.deepEqual(state.evidence[0].aids, ['guided']);
  const listening = getUnifiedMastery(state, target.targetId, target.dimension);
  assert.equal(listening.independentSuccesses, 0);
  assert.equal(listening.assistedSuccesses, 1);
  assert.equal(listening.transferSuccesses, 0);
  const candidate = {
    exerciseId: 'another-message',
    contextId: 'hotel',
    listeningText: 'Hi! I am Luz.',
    listeningAssetId: 'home.luz.asset',
    listeningDigest: 'b'.repeat(64),
    targets: [target],
  };
  const ranked = rankUnifiedReviewCandidates(
    state,
    listening,
    [
      { ...candidate, exerciseId: assisted.exerciseId },
      { ...candidate, contextId: assisted.contextId },
      { ...candidate, listeningText: assisted.listening!.phrase },
      { ...candidate, guided: true },
      candidate,
    ],
    start + day,
  );
  assert.deepEqual(ranked, [candidate]);

  recordUnifiedEvidence(
    state,
    answer('same-question-at-normal-speed', {
      exerciseId: assisted.exerciseId,
      contextId: assisted.contextId,
      targets: [target],
      timestamp: start + 1000,
      transfer: true,
      listening: { ...assisted.listening!, mode: 'independent', rate: 1, runId: 'another-run' },
    }),
  );
  assert.equal(state.evidence[1].independent, false);
  assert.equal(getUnifiedMastery(state, target.targetId, target.dimension).transferSuccesses, 0);
});

test('explicit help remains pending after an earlier normal playback and survives backup', () => {
  const state = emptyUnifiedLearning();
  const target = { targetId: 'home.greeting-word', dimension: 'listening' } as const;
  const normal = {
    chapterId: 'home',
    activityId: 'greeting',
    assetId: 'practice-audio',
    digest: 'a'.repeat(64),
    revision: 1,
    runId: 'normal-practice-run',
    phrase: 'Hello, Sam!',
    mode: 'independent',
    rate: 1,
  } as const;
  recordUnifiedEvidence(
    state,
    answer('greeting', { targets: [target], assistedListening: true, listening: normal }),
  );
  const restored = unifiedLearningSchema.parse(JSON.parse(JSON.stringify(state)));
  const persisted = restored.evidence[0];
  assert.equal(persisted.assistedListening, true);
  assert.deepEqual(persisted.listening, normal);
  assert.equal(persisted.independent, false);
  const pending = getUnifiedMastery(restored, target.targetId, target.dimension);
  assert.equal(pending.assistedListeningSuccesses, 1);
  assert.equal(pending.independentSuccesses, 0);
  assert.deepEqual(pending.pendingListeningConfirmation, [
    {
      exerciseId: 'greeting',
      contextId: 'welcome-desk',
      phrase: normal.phrase,
      assetId: normal.assetId,
      digest: normal.digest,
    },
  ]);

  const legacy = emptyUnifiedLearning();
  recordUnifiedEvidence(legacy, answer('generic-guide', { targets: [target], aids: ['guided'] }));
  const previous = getUnifiedMastery(legacy, target.targetId, target.dimension);
  assert.equal(previous.assistedSuccesses, 1);
  assert.equal(previous.assistedListeningSuccesses, 0);
  assert.equal(previous.pendingListeningConfirmation, undefined);
});

test('listening confirmation requires a different exercise, context, phrase, and verified recording', () => {
  const state = emptyUnifiedLearning();
  const target = { targetId: 'home.greeting-word', dimension: 'listening' } as const;
  const recording = {
    chapterId: 'home',
    activityId: 'greeting',
    assetId: 'sam-origin',
    digest: 'a'.repeat(64),
    revision: 1,
    runId: 'practice-run',
    phrase: 'Hello, Sam!',
    mode: 'supported',
    rate: 0.75,
  } as const;
  recordUnifiedEvidence(state, answer('greeting', { targets: [target], listening: recording }));
  const candidate = {
    exerciseId: 'plaza-answer',
    contextId: 'plaza-meeting',
    listeningText: 'Good morning, Luz!',
    listeningAssetId: 'luz-confirmation',
    listeningDigest: 'b'.repeat(64),
    targets: [target],
  };
  const decoys = [
    { ...candidate, exerciseId: 'greeting' },
    { ...candidate, contextId: 'welcome-desk' },
    { ...candidate, listeningText: 'HELLO, SAM.' },
    { ...candidate, listeningAssetId: recording.assetId },
    { ...candidate, listeningDigest: recording.digest },
    { ...candidate, listeningDigest: undefined },
    { ...candidate, guided: true },
  ];
  const pending = getUnifiedMastery(state, target.targetId, target.dimension);
  assert.deepEqual(rankUnifiedReviewCandidates(state, pending, decoys, start + day), []);
  assert.deepEqual(
    rankUnifiedReviewCandidates(state, pending, [...decoys, candidate], start + day),
    [candidate],
  );

  const confirmation = {
    ...recording,
    activityId: candidate.exerciseId,
    assetId: candidate.listeningAssetId,
    digest: candidate.listeningDigest,
    runId: 'confirmation-run',
    phrase: candidate.listeningText,
    mode: 'independent',
    rate: 1,
  } as const;
  const original = JSON.stringify(state);
  const normal = {
    exerciseId: candidate.exerciseId,
    contextId: candidate.contextId,
    timestamp: start + day,
    targets: [target],
    listening: confirmation,
  } satisfies Partial<LearningEvidence>;
  const invalid: Partial<LearningEvidence>[] = [
    { exerciseId: 'greeting' },
    { contextId: 'welcome-desk' },
    { listening: { ...confirmation, phrase: 'HELLO, SAM.' } },
    { listening: { ...confirmation, digest: recording.digest } },
    { listening: { ...confirmation, assetId: recording.assetId } },
    { listening: { ...confirmation, digest: undefined } },
    { listening: undefined },
    { outcome: 'incorrect' },
    { outcome: 'ungradable' },
    { outcome: 'context_mismatch', languageOutcome: 'target' },
    { aids: ['hint'] },
    { assistedListening: true },
    { targets: [{ targetId: 'home.introduce', dimension: 'listening' }] },
  ];
  for (const [index, evidence] of invalid.entries()) {
    const restored = unifiedLearningSchema.parse(JSON.parse(original));
    recordUnifiedEvidence(restored, answer(`invalid-${index}`, { ...normal, ...evidence }));
    const unconfirmed = getUnifiedMastery(restored, target.targetId, target.dimension);
    assert.ok(unconfirmed.pendingListeningConfirmation, JSON.stringify(evidence));
    assert.equal(unconfirmed.independentSuccesses, 0, JSON.stringify(evidence));
  }
  recordUnifiedEvidence(state, answer('valid-confirmation', normal));
  const confirmed = getUnifiedMastery(state, target.targetId, target.dimension);
  assert.equal(confirmed.pendingListeningConfirmation, undefined);
  assert.equal(confirmed.independentSuccesses, 1);
  assert.equal(confirmed.transferSuccesses, 0);
});

test('credited legacy listening remains effective while its pending confirmation needs a verified recording', () => {
  const target = { targetId: 'home.greeting-word', dimension: 'listening' } as const;
  const legacy = {
    activityId: 'legacy-support',
    assetId: 'sam-origin',
    revision: 1,
    runId: 'legacy-supported-run',
    phrase: 'Hello, Sam!',
    mode: 'supported',
    rate: 0.75,
  } as const;
  const state = unifiedLearningSchema.parse({
    legacySchedules: [],
    evidence: [
      answer('legacy-support', {
        targets: [target],
        aids: ['guided'],
        independent: false,
        listening: legacy,
      }),
      answer('legacy-independent', {
        timestamp: start + day,
        contextId: 'older-plaza-context',
        targets: [target],
        listening: {
          ...legacy,
          activityId: 'legacy-independent',
          assetId: 'luz-legacy',
          runId: 'legacy-independent-run',
          phrase: 'Hello, Luz!',
          mode: 'independent',
          rate: 1,
        },
      }),
    ],
  });
  const preserved = getUnifiedMastery(state, target.targetId, target.dimension);
  assert.equal(preserved.independentSuccesses, 1);
  assert.ok(preserved.pendingListeningConfirmation);

  recordUnifiedEvidence(
    state,
    answer('current-confirmation', {
      timestamp: start + day * 2,
      contextId: 'new-travel-context',
      targets: [target],
      listening: {
        ...legacy,
        chapterId: 'home',
        digest: 'e'.repeat(64),
        activityId: 'current-confirmation',
        assetId: 'new-audio-recording',
        runId: 'new-verified-run',
        phrase: 'Good morning, Luz!',
        mode: 'independent',
        rate: 1,
      },
    }),
  );
  const confirmed = getUnifiedMastery(state, target.targetId, target.dimension);
  assert.equal(confirmed.independentSuccesses, 2);
  assert.equal(confirmed.pendingListeningConfirmation, undefined);
});
