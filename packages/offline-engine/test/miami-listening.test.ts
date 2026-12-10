import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  CHAPTER_CATALOG_FILE,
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
  type QuickReviewResponse,
  type QuickReviewState,
  type TravelMission,
  type TravelOperation,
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
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const steps = [
  ...missions.flatMap((mission) => mission.steps),
  ...(pack.story!.practice as TravelMission['steps']),
];
const item = (id: string) => {
  const step = steps.find((candidate) => candidate.id === id);
  assert.ok(step?.type === 'exercise' && step.audio && step.exercise.options, id);
  return step;
};

function fixture() {
  const voice = listeningFixture();
  const unavailable = new Set<string>();
  let raw: string | undefined;
  let sequence = 0;
  const engine = new OfflineEngine({
    ...voice.verify,
    resolveListeningRecording: (target) =>
      unavailable.has(target.activityId)
        ? Promise.resolve(undefined)
        : voice.verify.resolveListeningRecording(target),
    getChapterCards: async (id) => (id === 'miami' ? pack : null),
    getContent: () => content,
    clock: () => Date.UTC(2026, 11, 10),
    randomId: () => `miami-listening-${++sequence}`,
    store: {
      getItem: async (key) => (key === OFFLINE_STATE_KEY ? (raw ?? null) : null),
      setItem: async (key, value) => {
        assert.equal(key, OFFLINE_STATE_KEY);
        raw = value;
      },
    },
  });
  return { engine, voice, unavailable, saved: (): OfflineState => JSON.parse(raw!) };
}

test('each Miami listening objective gets an unaided confirmation after distinct guided repair', async (t) => {
  for (const [missionId, label] of [
    ['miami-experiences', 'ever'],
    ['miami-photo', 'when-past'],
    ['miami-ready', 'ready'],
  ] as const) {
    await t.test(label, async () => {
      const { engine, voice, unavailable, saved } = fixture();
      const mission = missions.find(({ id }) => id === missionId)!;
      const primary = item(`miami-${label}-listen`);
      const guideId = `${primary.id}-guided`;
      const confirmId = `${primary.id}-confirm`;
      const later = `${primary.id}-later`;
      const target = primary.targets?.find(({ dimension }) => dimension === 'listening')?.targetId;
      const right = primary.exercise.correctOptionId!;
      const wrong = primary.exercise.options!.find(({ id }) => id !== right)!.id;
      const error = primary.exercise.learning?.optionErrors?.[wrong];
      assert.ok(target && error);
      const mastery = () => getUnifiedMastery(saved().unifiedLearning, target, 'listening');
      const reviewKey = `listening:${target}`;
      const path = `/v1/reviews/quick?source=unified&chapter=miami&target=${encodeURIComponent(reviewKey)}`;
      const review = (operation?: unknown) => engine.request<QuickReviewState>(path, operation);
      const travel = (operation: TravelOperation) =>
        engine.request<import('../src').TravelState>(
          '/v1/travel?source=study&chapter=miami',
          operation,
        );
      let progress = await travel({ action: 'start', missionId });
      for (const step of mission.steps) {
        assert.equal(progress.active?.stepId, step.id);
        if (step.id === primary.id) break;
        const token = progress.active!.token;
        if (step.type === 'teach') {
          for (const [index] of travelStepVocabulary(mission, step).entries())
            await travel({ action: 'word', token, position: index + 1 });
        }
        assert.notEqual(step.type, 'exercise');
        progress = await travel({ action: 'advance', token });
      }
      assert.equal(progress.active?.prerequisiteInstruction, undefined);
      const token = progress.active!.token;
      await travel(voice.travel('miami', primary, token));
      const incorrect = await travel({ action: 'answer', token, answer: { optionId: wrong } });
      assert.equal(incorrect.active?.result?.errorType, error);
      const retry = await travel({ action: 'retry', token });
      const retryToken = retry.active!.token;
      await travel({ action: 'listenWithHelp', token: retryToken });
      const assisted = voice.complete(
        { ...travelListeningItem('miami', primary.id, primary.audio!), attemptScope: retryToken },
        0.75,
      );
      await travel({ action: 'listened', token: retryToken, playback: assisted });
      const normal = voice.complete({
        ...travelListeningItem('miami', primary.id, primary.audio!),
        attemptScope: retryToken,
      });
      await travel({ action: 'listened', token: retryToken, playback: normal });
      const corrected = await travel({
        action: 'answer',
        token: retryToken,
        answer: { optionId: right },
      });
      assert.equal(corrected.active?.result?.correct, true);
      assert.equal(corrected.active?.listening?.mode, 'supported');
      assert.deepEqual(mastery().pendingErrors, [error]);
      assert.ok(
        mastery().pendingListeningConfirmation?.some(({ phrase }) => phrase === primary.audio),
      );
      assert.equal(mastery().independentSuccesses, 0);

      const guide = await review();
      assert.equal(guide.exerciseId, guideId);
      assert.deepEqual(guide.remediation, { phase: 'support', error });
      const guidedReceipt = voice.review(guide, 0.75);
      await review({ action: 'listenWithHelp', token: guide.token });
      await review(guidedReceipt);
      const guided = await review({
        action: 'answer',
        token: guide.token,
        answer: { optionId: item(guideId).exercise.correctOptionId! },
      });
      assert.equal(guided.guidedSuccess, true);
      assert.equal(mastery().remediationSupport[error]?.exerciseId, guideId);
      assert.ok(mastery().pendingListeningConfirmation);

      if (label === 'ready') {
        unavailable.add(confirmId);
        unavailable.add(later);
        const waiting = await engine.request<QuickReviewResponse>(path, {
          action: 'continue',
          token: guide.token,
        });
        assert.equal(waiting.waitingForConfirmation, true);
        const other = await engine.request<QuickReviewState>('/v1/reviews/quick?source=unified');
        assert.ok(other.reviewKey && other.reviewKey !== reviewKey);
        unavailable.clear();
      }
      const confirmation = await review({ action: 'continue', token: guide.token });
      assert.ok([confirmId, later].includes(confirmation.exerciseId), confirmation.exerciseId);
      assert.deepEqual(confirmation.remediation, { phase: 'confirmation', error });
      assert.equal(confirmation.listeningConfirmation, true);
      assert.notEqual(confirmation.audio, primary.audio);
      assert.notEqual(confirmation.audio, guide.audio);
      const clip = voice.review(confirmation);
      assert.notEqual(clip.playback.digest, assisted.digest);
      assert.notEqual(clip.playback.digest, guidedReceipt.playback.digest);
      await review(clip);
      const confirmed = await review({
        action: 'answer',
        token: confirmation.token,
        answer: { optionId: item(confirmation.exerciseId).exercise.correctOptionId! },
      });
      assert.equal(confirmed.result?.outcome, 'target');
      assert.deepEqual(mastery().pendingErrors, []);
      assert.equal(mastery().pendingListeningConfirmation, undefined);
      assert.equal(mastery().independentSuccesses, 1);
    });
  }
});
