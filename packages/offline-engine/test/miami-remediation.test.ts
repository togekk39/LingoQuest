import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CHAPTER_CATALOG_FILE,
  chapterMaterialRevision,
  parseChapterPack,
  type ChapterCatalog,
} from '@lingoquest/course-pack';
import {
  getUnifiedMastery,
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelListeningItem,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type QuickReviewState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import { listeningFixture } from './listening-fixture';

const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const catalog: ChapterCatalog = JSON.parse(
  readFileSync(new URL(CHAPTER_CATALOG_FILE, packs), 'utf8'),
);
const pack = parseChapterPack(
  readFileSync(new URL(`${catalog.chapters.miami.revision}/miami.json`, packs), 'utf8'),
  'miami',
);
const bundled = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
const target = 'grammar.perfect_experiences';
const listeningError = 'miami_experience_fact';
const agreementError = 'perfect_agreement';
const participleError = 'perfect_participle';

test('Miami repairs agreement with a fresh equivalent answer and preserves other pending evidence', async () => {
  const voice = listeningFixture();
  let serialized: string | undefined;
  let sequence = 0;
  const engine = new OfflineEngine({
    ...voice.verify,
    getChapterCards: async (id) => (id === 'miami' ? pack : null),
    getContent: () => content,
    clock: () => Date.UTC(2026, 11, 12),
    randomId: () => `miami-remediation-${++sequence}`,
    store: {
      getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
      setItem: async (key, value) => {
        assert.equal(key, OFFLINE_STATE_KEY);
        serialized = value;
      },
    },
  });
  const state = (): OfflineState => JSON.parse(serialized!);
  const mastery = (dimension: 'grammar_production' | 'writing' | 'listening') =>
    getUnifiedMastery(state().unifiedLearning, target, dimension);
  const attemptEvidence = (token: string) => {
    const event = state().unifiedLearning.evidence.find(({ id }) => id === token);
    assert.ok(event, token);
    return event;
  };
  const study = (operation: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=miami&source=study', operation);
  const reviewPath = `/v1/reviews/quick?source=unified&chapter=miami&target=${encodeURIComponent(`grammar_production:${target}`)}`;
  const review = (operation?: unknown) => engine.request<QuickReviewState>(reviewPath, operation);
  const missions = pack.story!.chapter.missions as unknown as TravelMission[];
  const mission = missions.find(({ id }) => id === 'miami-experiences');
  assert.ok(mission);

  let travel = await study({ action: 'start', missionId: mission.id });
  let failedToken: string | undefined;
  let assistedToken: string | undefined;
  for (const step of mission.steps) {
    assert.equal(travel.active?.stepId, step.id);
    let token = travel.active!.token;
    if (step.type === 'teach') {
      for (const [index] of travelStepVocabulary(mission, step).entries())
        await study({ action: 'word', token, position: index + 1 });
    }
    if (step.type === 'exercise') {
      if (step.id === 'miami-ever-listen') {
        assert.ok(step.audio);
        await study(voice.travel('miami', step, token));
        const failed = await study({ action: 'answer', token, answer: { optionId: '0' } });
        assert.equal(failed.active?.result?.errorType, listeningError);
        const retry = await study({ action: 'retry', token });
        token = retry.active!.token;
        await study({ action: 'listenWithHelp', token });
        const playback = voice.complete(
          { ...travelListeningItem('miami', step.id, step.audio), attemptScope: token },
          0.75,
        );
        await study({ action: 'listened', token, playback });
        travel = await study({
          action: 'answer',
          token,
          answer: { optionId: step.exercise.correctOptionId! },
        });
        assert.equal(travel.active?.result?.outcome, 'target');
      } else if (step.id === 'miami-ask-experiences') {
        for (const [personId, text] of [
          ['kim', 'Have you ever taken a photo?'],
          ['kim', 'Have you ever tried kayaking?'],
          ['nico', 'Have you ever tried kayaking?'],
          ['nico', 'Have you ever been abroad?'],
        ]) {
          token = travel.active!.token;
          await study({ action: 'scenarioSpeaker', token, personId });
          const answered = await study({ action: 'answer', token, answer: { text } });
          assert.equal(answered.active?.result?.outcome, 'target', text);
          travel = await study({ action: 'advance', token });
        }
        continue;
      } else if (step.id === 'miami-ever-write-positive') {
        failedToken = token;
        const failed = await study({
          action: 'answer',
          token,
          answer: { text: 'Kim have taken photos.' },
        });
        assert.equal(failed.active?.result?.outcome, 'incorrect');
        assert.equal(failed.active?.result?.errorType, agreementError);
        assert.equal(failed.active?.result?.acceptedAnswer, 'Kim has taken photos.');
        const retry = await study({ action: 'retry', token });
        token = retry.active!.token;
        assistedToken = token;
        assert.ok(retry.active?.retry && retry.active.hint && retry.active.answerShown);
        travel = await study({ action: 'answer', token, answer: { text: "Kim's taken photos." } });
        assert.equal(travel.active?.result?.outcome, 'target');
      } else if (step.id === 'miami-ever-write-negative') {
        const failed = await study({
          action: 'answer',
          token,
          answer: { text: 'Nico has never be abroad.' },
        });
        assert.equal(failed.active?.result?.errorType, participleError);
        break;
      } else {
        travel = await study({
          action: 'answer',
          token,
          answer: step.exercise.correctOptionId
            ? { optionId: step.exercise.correctOptionId }
            : { text: step.exercise.acceptedAnswers[0] },
        });
        assert.equal(travel.active?.result?.outcome, 'target', step.id);
      }
    }
    travel = await study({ action: 'advance', token });
  }

  assert.ok(failedToken && assistedToken);
  const failed = attemptEvidence(failedToken);
  const assisted = attemptEvidence(assistedToken);
  assert.equal(failed.error, agreementError);
  assert.equal(assisted.outcome, 'target');
  assert.equal(assisted.retry, true);
  assert.equal(assisted.independent, false);
  assert.ok(assisted.aids.includes('hint') && assisted.aids.includes('answer_shown'));
  const beforeGrammar = mastery('grammar_production');
  const beforeWriting = mastery('writing');
  const beforeListening = mastery('listening');
  assert.deepEqual(beforeGrammar.pendingErrors, [agreementError, participleError]);
  assert.deepEqual(beforeWriting.pendingErrors, [agreementError, participleError]);
  assert.deepEqual(beforeListening.pendingErrors, [listeningError]);
  assert.ok(beforeListening.pendingListeningConfirmation?.length);

  const guide = await review();
  assert.equal(guide.exerciseId, 'miami-repair-agreement');
  assert.deepEqual(guide.remediation, { phase: 'support', error: agreementError });
  assert.equal(guide.prerequisiteInstruction, undefined);
  const hint = await review({ action: 'hint', token: guide.token });
  assert.equal(hint.hint, true);
  const guided = await review({
    action: 'answer',
    token: guide.token,
    answer: { text: "Kim's taken photos." },
  });
  assert.equal(guided.result?.outcome, 'target');
  assert.equal(guided.guidedSuccess, true);
  const guideEvidence = attemptEvidence(guide.token);
  assert.equal(guideEvidence.independent, false);
  assert.deepEqual(new Set(guideEvidence.aids), new Set(['hint', 'guided']));
  assert.deepEqual(mastery('grammar_production').pendingErrors, beforeGrammar.pendingErrors);
  assert.equal(
    mastery('grammar_production').independentSuccesses,
    beforeGrammar.independentSuccesses,
  );
  assert.equal(
    mastery('grammar_production').remediationSupport[agreementError]?.failedExerciseId,
    'miami-ever-write-positive',
  );

  const confirmation = await review({ action: 'continue', token: guide.token });
  assert.equal(confirmation.exerciseId, 'miami-confirm-agreement');
  assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error: agreementError });
  assert.equal(confirmation.prerequisiteInstruction, undefined);
  const answer = {
    action: 'answer',
    token: confirmation.token,
    answer: { text: "Eva's tried this food." },
  };
  const confirmed = await review(answer);
  assert.equal(confirmed.result?.outcome, 'target');
  assert.equal(confirmed.result?.errorType, undefined);
  const evidence = attemptEvidence(confirmation.token);
  assert.equal(evidence.materialVersion, `miami:${chapterMaterialRevision(pack)}`);
  assert.equal(evidence.source, 'remediation');
  assert.equal(evidence.outcome, 'target');
  assert.equal(evidence.independent, true);
  assert.equal(evidence.retry, false);
  assert.deepEqual(evidence.aids, []);
  assert.equal(evidence.error, undefined);
  for (const [dimension, before] of [
    ['grammar_production', beforeGrammar],
    ['writing', beforeWriting],
  ] as const) {
    const after = mastery(dimension);
    assert.deepEqual(after.pendingErrors, [participleError]);
    assert.equal(after.remediationSupport[agreementError], undefined);
    assert.equal(after.independentSuccesses, before.independentSuccesses + 1);
    assert.deepEqual(after.errorCounts, before.errorCounts);
  }
  assert.deepEqual(mastery('listening'), beforeListening);
  assert.deepEqual(attemptEvidence(failedToken), failed);
  assert.deepEqual(attemptEvidence(assistedToken), assisted);
  assert.deepEqual(attemptEvidence(guide.token), guideEvidence);
  const ledger = state().unifiedLearning.evidence;
  assert.equal((await review(answer)).result?.outcome, 'target');
  assert.deepEqual(state().unifiedLearning.evidence, ledger);
});
