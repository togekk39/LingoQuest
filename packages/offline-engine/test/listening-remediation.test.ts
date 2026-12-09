import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CHAPTER_CATALOG_FILE, parseChapterPack } from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  homeContentFromPack,
  installHomeContent,
  OfflineEngine,
  OFFLINE_STATE_KEY,
  recordUnifiedEvidence,
  travelListeningItem,
  type CourseData,
  type HomeContent,
  type OfflineState,
  type QuickReviewResponse,
  type QuickReviewState,
  type StoryResponse,
  type TravelState,
} from '../src';
import { rpgAssessmentDigest } from '../src/learning-prerequisites';
import { listeningFixture } from './listening-fixture';

const directory = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const { chapters } = JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, directory), 'utf8'));
const pack = parseChapterPack(
  readFileSync(new URL(`${chapters.home.revision}/home.json`, directory), 'utf8'),
  'home',
);
const installedHome = homeContentFromPack(pack);
assert.ok(installedHome?.audit);

const targetId = 'lex.letter.e';
const reviewKey = `listening:${targetId}`;
const reviewPath = `/v1/reviews/quick?source=unified&chapter=home&target=${encodeURIComponent(reviewKey)}`;
const globalReview = '/v1/reviews/quick?source=unified';
const reviewList = '/v1/reviews/today?source=unified';
const assessmentId = 'foundation-bank-letter-e-listen';
const supportId = 'foundation-bank-letter-e-support';
const confirmationId = 'foundation-bank-letter-e-confirm';
const right = { optionId: 'E' };
const wrong = { optionId: 'A' };
const staleToken = 'older-letter-e-confirmation';
const content: CourseData = {
  units: [],
  lessons: {},
  challengePools: { grammar_rush: [], cloze_battle: [], reading_quest: [] },
  challengeLevels: [],
  placementQuestions: [],
  missions: [],
  speechDrills: [],
};

function fixture(home: HomeContent) {
  installHomeContent(home);
  const voice = listeningFixture();
  let raw: string | undefined;
  let sequence = 0;
  const now = Date.parse('2026-12-01T12:00:00Z');
  const reopen = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      clock: () => now,
      randomId: () => `letter-e-remediation-${++sequence}`,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (raw ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          raw = value;
        },
      },
    });
  const read = (): OfflineState => JSON.parse(raw!);
  return {
    voice,
    reopen,
    read,
    save: (state: OfflineState) => {
      raw = JSON.stringify(state);
    },
    mastery: (id = targetId) => getUnifiedMastery(read().unifiedLearning, id, 'listening'),
  };
}

type Fixture = ReturnType<typeof fixture>;

async function teachLetterNames(engine: OfflineEngine) {
  const path = '/v1/story';
  let response = await engine.request<StoryResponse>(path);
  response = await engine.request<StoryResponse>(path, {
    action: 'interact',
    hotspotId: 'plaza-sam',
    turn: response.story.turn,
  });
  for (const choiceId of [
    'greet-sam-in-english',
    'greet-luz-in-english',
    'reply-to-luz',
    'continue-opening-with-sam',
    'open-name-foundation',
    'open-letter-foundation',
    'practice-foundation-letters-a',
  ]) {
    response = await engine.request<StoryResponse>(path, {
      action: 'choose',
      choiceId,
      turn: response.story.turn,
    });
  }
  assert.equal(response.travel.active?.stepId, 'foundation-letters-a-teach');
  const taught = await engine.request<TravelState>('/v1/travel?source=story', {
    action: 'advance',
    token: response.travel.active!.token,
  });
  assert.equal(taught.active?.stepId, 'foundation-letters-a-listen');
}

function requestReview<T extends QuickReviewResponse = QuickReviewState>(
  engine: OfflineEngine,
  command?: unknown,
) {
  return engine.request<T>(reviewPath, command);
}

async function makeVocabularyMistake(engine: OfflineEngine, voice: Fixture['voice']) {
  const initial = await requestReview(engine);
  assert.equal(initial.exerciseId, assessmentId);
  assert.equal(initial.audio, 'E');
  await requestReview(engine, voice.review(initial));
  const result = await requestReview(engine, {
    action: 'answer',
    token: initial.token,
    answer: wrong,
  });
  assert.equal(result.result?.errorType, 'vocabulary_sense');
  await requestReview(engine, { action: 'dismiss', token: initial.token });
  return initial;
}

async function completeGuidedSupport(engine: OfflineEngine, voice: Fixture['voice']) {
  const support = await requestReview(engine);
  assert.equal(support.exerciseId, supportId);
  assert.equal(support.audio, 'E');
  assert.deepEqual(support.remediation, { phase: 'support', error: 'vocabulary_sense' });
  await requestReview(engine, { action: 'listenWithHelp', token: support.token });
  const receipt = voice.review(support, 0.75);
  await requestReview(engine, receipt);
  const answered = await requestReview(engine, {
    action: 'answer',
    token: support.token,
    answer: right,
  });
  assert.equal(answered.result?.correct, true);
  assert.equal(answered.guidedSuccess, true);
  assert.deepEqual(answered.listening, receipt.playback);
  return answered;
}

function homeWithDistinctConfirmation(home: HomeContent) {
  const updated = structuredClone(home);
  const prior = updated.practice.find((step) => step.id === confirmationId);
  assert.ok(prior);
  const phrase = 'The initial is E.';
  const replacement = { ...prior, audio: phrase, transcript: phrase };
  updated.practice[updated.practice.indexOf(prior)] = replacement;
  updated.audit!.assessments[replacement.id] = rpgAssessmentDigest(replacement);
  return updated;
}

test('Home letter E awaits a different spoken prompt after guided remediation', async (t) => {
  const device = fixture(installedHome);
  t.after(() => installHomeContent());
  const engine = device.reopen();
  await teachLetterNames(engine);
  await makeVocabularyMistake(engine, device.voice);
  const support = await completeGuidedSupport(engine, device.voice);
  const original = device.mastery();
  assert.deepEqual(original.pendingErrors, ['vocabulary_sense']);
  assert.equal(original.remediationSupport.vocabulary_sense?.exerciseId, supportId);
  assert.equal(original.pendingListeningConfirmation?.[0]?.phrase, 'E');
  assert.equal(original.independentSuccesses, 0);

  const candidate = installedHome.practice.find(({ id }) => id === confirmationId);
  assert.ok(candidate?.audio);
  assert.equal(candidate.audio, support.audio);
  const recording = await device.voice.verify.resolveListeningRecording(
    travelListeningItem('home', confirmationId, candidate.audio),
  );
  assert.notEqual(recording.assetId, support.listening?.assetId);
  assert.notEqual(recording.digest, support.listening?.digest);
  const waiting = await requestReview(engine, { action: 'continue', token: support.token });
  assert.equal(waiting.waitingForConfirmation, true);
  assert.equal(waiting.token, support.token);
  const { reviews } = await engine.request<{
    reviews: {
      key: string;
      canPractice: boolean;
      pendingListeningConfirmation?: true;
      waitingForConfirmation?: true;
    }[];
  }>(reviewList);
  const row = reviews.find(({ key }) => key === reviewKey);
  assert.equal(row?.pendingListeningConfirmation, true);
  assert.equal(row?.waitingForConfirmation, true);
  assert.equal(row?.canPractice, false);
  const other = await engine.request<QuickReviewState>(globalReview);
  assert.ok(other.reviewKey && other.reviewKey !== reviewKey);
  assert.deepEqual(device.mastery(), original);
});

test('a saved same-prompt confirmation cannot create new evidence when reopened or submitted', async (t) => {
  const device = fixture(installedHome);
  t.after(() => installHomeContent());
  const engine = device.reopen();
  await teachLetterNames(engine);
  const initial = await makeVocabularyMistake(engine, device.voice);
  const support = await completeGuidedSupport(engine, device.voice);
  const prior = device.read();
  const pending = device.mastery();
  const playback = device.voice.complete({
    ...travelListeningItem('home', confirmationId, 'E'),
    attemptScope: staleToken,
  });
  const slot = `remediation:${reviewKey}`;
  for (const [name, command] of [
    ['reopening', undefined],
    ['acknowledging playback', { action: 'listened', token: staleToken, playback }],
    ['saving a draft', { action: 'draft', token: staleToken, answer: wrong }],
    ['submitting an answer', { action: 'answer', token: staleToken, answer: right }],
  ] as const) {
    await t.test(name, async () => {
      const persisted = structuredClone(prior);
      persisted.travelReviewCheckpoints![slot] = {
        token: staleToken,
        lessonId: support.lessonId,
        exerciseId: confirmationId,
        answer: right,
        listened: true,
        listening: playback,
        starter: false,
        reviewKey,
        reason: 'remediation',
        remediation: { phase: 'confirmation', error: 'vocabulary_sense' },
      };
      device.save(persisted);
      const reopened = await requestReview<QuickReviewResponse>(device.reopen(), command);
      assert.equal(device.read().attempts[staleToken], undefined);
      assert.ok(reopened.waitingForConfirmation || reopened.token !== staleToken);
      assert.notEqual(device.read().travelReviewCheckpoints?.[slot]?.token, staleToken);
      assert.deepEqual(device.read().attempts[initial.token], prior.attempts[initial.token]);
      assert.deepEqual(device.read().attempts[support.token], prior.attempts[support.token]);
      assert.deepEqual(device.read().unifiedLearning.evidence, prior.unifiedLearning.evidence);
      assert.deepEqual(device.mastery(), pending);
    });
  }
});

test('an earlier assisted recording does not hide guided support for a later listening error', async (t) => {
  const device = fixture(installedHome);
  t.after(() => installHomeContent());
  const engine = device.reopen();
  await teachLetterNames(engine);
  const initial = await makeVocabularyMistake(engine, device.voice);
  assert.ok(initial.listeningItem);
  const priorId = 'prior-slow-letter-e';
  const playback = device.voice.complete({ ...initial.listeningItem, attemptScope: priorId }, 0.75);
  const state = device.read();
  const error = state.unifiedLearning.evidence.find(({ id }) => id === initial.token);
  assert.ok(error);
  recordUnifiedEvidence(state.unifiedLearning, {
    ...error,
    id: priorId,
    timestamp: error.timestamp - 1,
    outcome: 'target',
    aids: ['guided'],
    independent: false,
    assistedListening: true,
    error: undefined,
    listening: playback,
  });
  device.save(state);
  const pending = device.mastery();
  assert.deepEqual(pending.pendingErrors, ['vocabulary_sense']);
  assert.equal(pending.pendingListeningConfirmation?.length, 1);
  assert.deepEqual(pending.remediationSupport, {});
  await completeGuidedSupport(engine, device.voice);
  const supported = device.mastery();
  assert.deepEqual(supported.pendingErrors, pending.pendingErrors);
  assert.equal(supported.pendingListeningConfirmation?.length, 2);
  assert.equal(supported.remediationSupport.vocabulary_sense?.exerciseId, supportId);
  assert.equal(supported.independentSuccesses, 0);
});

test('an unaided distinct recording confirms both applicable states while leaving other errors', async (t) => {
  const device = fixture(homeWithDistinctConfirmation(installedHome));
  t.after(() => installHomeContent());
  const engine = device.reopen();
  await teachLetterNames(engine);
  const initial = await makeVocabularyMistake(engine, device.voice);
  const support = await completeGuidedSupport(engine, device.voice);
  const state = device.read();
  const incorrect = state.unifiedLearning.evidence.find(({ id }) => id === initial.token);
  assert.ok(incorrect);
  recordUnifiedEvidence(state.unifiedLearning, {
    ...incorrect,
    id: 'unrelated-letter-order-error',
    exerciseId: 'another-letter-order-item',
    contextId: 'another-letter-order-context',
    error: 'letter_order',
    errors: ['letter_order'],
  });
  recordUnifiedEvidence(state.unifiedLearning, {
    ...incorrect,
    id: 'unrelated-letter-i-error',
    exerciseId: 'another-letter-i-item',
    contextId: 'another-letter-i-context',
    targets: [{ targetId: 'lex.letter.i', dimension: 'listening' }],
  });
  device.save(state);
  const otherTarget = device.mastery('lex.letter.i');
  const next = await requestReview(engine, { action: 'continue', token: support.token });
  assert.equal(next.exerciseId, confirmationId);
  assert.equal(next.audio, 'The initial is E.');
  assert.notEqual(next.token, support.token);
  assert.deepEqual(next.remediation, { phase: 'confirmation', error: 'vocabulary_sense' });
  assert.equal(next.listeningConfirmation, true);
  const completion = device.voice.review(next);
  assert.notEqual(completion.playback.assetId, support.listening?.assetId);
  assert.notEqual(completion.playback.digest, support.listening?.digest);
  await requestReview(engine, completion);
  const result = await requestReview(engine, {
    action: 'answer',
    token: next.token,
    answer: right,
  });
  assert.equal(result.result?.correct, true);
  const mastery = device.mastery();
  assert.equal(mastery.independentSuccesses, 1);
  assert.equal(mastery.pendingListeningConfirmation, undefined);
  assert.equal(mastery.remediationSupport.vocabulary_sense, undefined);
  assert.deepEqual(mastery.pendingErrors, ['letter_order']);
  assert.deepEqual(device.mastery('lex.letter.i'), otherTarget);
  const evidence = device.read().unifiedLearning.evidence.find(({ id }) => id === next.token);
  assert.ok(evidence?.independent);
  assert.deepEqual(evidence.aids, []);
  assert.deepEqual(evidence.listening, completion.playback);
});
