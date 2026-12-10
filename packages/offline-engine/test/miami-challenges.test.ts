import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { challengeQuestionCount, type RunView } from '@lingoquest/contracts';
import {
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  chapterMaterialRevision,
  parseChapterPack,
} from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import type { ChallengeType } from '../src/challenge-learning';
import { HOME_TRAVEL_TRACK, MIAMI_TRAVEL_TRACK } from '../src/travel-challenges';
import { listeningFixture } from './listening-fixture';

const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const catalog = chapterCatalogSchema.parse(
  JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, packs), 'utf8')),
);
const pack = parseChapterPack(
  readFileSync(new URL(`${catalog.chapters.miami.revision}/miami.json`, packs), 'utf8'),
  'miami',
);
const course = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...course.payload, courseVersion: course.manifest.version } as CourseData;

const replies: Record<string, { text: string; personId?: string }[]> = {
  'miami-ask-experiences': [
    { personId: 'nico', text: 'Have you ever tried kayaking?' },
    { personId: 'kim', text: 'Have you ever taken a photo?' },
    { personId: 'nico', text: 'Have you ever been abroad?' },
    { personId: 'kim', text: 'Have you ever tried kayaking?' },
  ],
  'miami-ask-photo-details': [
    { personId: 'kim', text: 'When did you take the photo?' },
    { personId: 'nico', text: 'When did you try kayaking?' },
  ],
  'miami-record-photo-details': [
    { text: 'Kim took a photo last June.' },
    { text: 'Nico tried kayaking last July.' },
  ],
  'miami-check-supplies': [
    { personId: 'nico', text: 'Have you brought your passport yet?' },
    { personId: 'kim', text: 'Have you printed the tickets yet?' },
  ],
  'miami-divide-preparations': [
    { text: "I'll pack the bag." },
    { text: 'Sam will bring the water.' },
  ],
  'miami-adjust-preparations': [
    { text: "I'll bring the water instead, and Sam will pack the bag." },
  ],
  'miami-complete-preparations': [
    { text: "I've brought the water." },
    { text: 'Sam has just packed the bag.' },
  ],
  'miami-confirm-preparations': [{ text: "We're ready to go." }],
};

test('Miami Study qualifies full offline runs in the three modes through ordinary teaching and practice', async () => {
  const story = pack.story;
  assert.ok(story?.challenges && story.audit?.challenges);
  let sequence = 0;
  let installed = true;
  const storage = new Map<string, string>();
  const voice = listeningFixture();
  const engine = new OfflineEngine({
    ...voice.verify,
    getContent: () => content,
    getChapterCards: async (id) => (id === 'miami' && installed ? pack : null),
    randomId: () => `miami-challenge-test-${++sequence}`,
    store: {
      getItem: async (key) => storage.get(key) ?? null,
      setItem: async (key, value) => void storage.set(key, value),
    },
  });
  const saved = (): OfflineState => JSON.parse(storage.get(OFFLINE_STATE_KEY)!);
  const tracks = () =>
    engine.request<{ tracks: { id: string; unlocked: boolean }[] }>(
      '/v1/challenges/tracks?source=travel',
    );
  const levels = async (type: ChallengeType) => {
    const response = await engine.request<{ levels: { unlocked: boolean; bestScore: number }[] }>(
      `/v1/challenges/tracks/${MIAMI_TRAVEL_TRACK}/levels?type=${type}`,
    );
    return response.levels;
  };
  const startRun = (type: ChallengeType) =>
    engine.request<RunView>('/v1/challenges/runs', {
      clientRequestId: `miami-test-run-${type}`,
      trackId: MIAMI_TRAVEL_TRACK,
      level: 1,
      mode: 'practice',
      type,
      relaxed: true,
    });

  const initial = await tracks();
  assert.deepEqual(
    initial.tracks.map(({ id }) => id),
    [HOME_TRAVEL_TRACK, MIAMI_TRAVEL_TRACK],
  );
  assert.equal(initial.tracks[1].unlocked, false);
  const historical = saved();
  historical.completedLessons = ['u07_l01', 'u07_l02', 'u07_l03', 'u07_l04'];
  storage.set(OFFLINE_STATE_KEY, JSON.stringify(historical));
  await assert.rejects(startRun('grammar_rush'), { code: 'CHALLENGE_LOCKED' });

  const study = (operation: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=miami&source=study', operation);
  const missions = (story.chapter.missions as unknown as TravelMission[]).filter(
    ({ objectiveId }) => !!objectiveId,
  );
  assert.equal(missions.length, 3);
  for (const mission of missions) {
    let travel = await study({ action: 'start', missionId: mission.id });
    for (const step of mission.steps) {
      assert.equal(travel.active?.stepId, step.id);
      const token = travel.active!.token;
      if (step.type === 'teach') {
        for (const [index] of travelStepVocabulary(mission, step).entries())
          await study({ action: 'word', token, position: index + 1 });
      }
      if (step.type === 'exercise') {
        if (step.scenarioTurn?.action === 'preparation') {
          const turns = replies[step.id];
          assert.ok(turns?.length, step.id);
          for (const { text, personId } of turns) {
            const turnToken = travel.active!.token;
            if (personId) await study({ action: 'scenarioSpeaker', token: turnToken, personId });
            travel = await study({ action: 'answer', token: turnToken, answer: { text } });
            assert.equal(travel.active?.result?.outcome, 'target', step.id);
            travel = await study({ action: 'advance', token: turnToken });
          }
          continue;
        }
        if (step.audio) await study(voice.travel('miami', step, token));
        const { acceptedAnswers, correctOptionId, ungradable } = step.exercise;
        const answer = correctOptionId
          ? { optionId: correctOptionId }
          : { text: acceptedAnswers[0] ?? "I've taken a photo. I've never tried kayaking." };
        travel = await study({ action: 'answer', token, answer });
        assert.equal(travel.active?.result?.outcome, ungradable ? 'ungradable' : 'target', step.id);
      }
      travel = await study({ action: 'advance', token });
    }
    assert.ok(travel.completed[mission.id], mission.id);
    assert.equal(travel.stamps.miami, undefined);
  }

  const version = `miami:${chapterMaterialRevision(pack)}`;
  const pools = story.challenges as unknown as CourseData['challengePools'];
  for (const type of Object.keys(pools) as ChallengeType[]) {
    const [level] = await levels(type);
    assert.ok(level.unlocked, type);
    let run = await startRun(type);
    assert.equal(run.deadlineAt, null);
    assert.equal(run.questionsTotal, challengeQuestionCount(type));
    const items = new Map(pools[type].map((exercise) => [exercise.id, exercise]));
    for (let position = 1; position <= run.questionsTotal; position++) {
      const exercise = items.get(run.question!.id);
      assert.ok(exercise, `Unexpected ${type} item in Miami run`);
      const answer = exercise.correctOptionId
        ? { optionId: exercise.correctOptionId }
        : { text: exercise.acceptedAnswers[0] };
      run = await engine.request<RunView>(`/v1/challenges/runs/${run.runId}/answers`, {
        questionPosition: position,
        clientSubmissionId: `miami-test-answer-${type}-${position}`,
        answer,
      });
    }
    assert.equal(run.status, 'passed');
    assert.ok((await levels(type))[0].bestScore > 0);
    const evidence = saved().unifiedLearning.evidence.filter(({ id }) =>
      id.startsWith(`challenge:${run.runId}:`),
    );
    assert.equal(evidence.length, run.questionsTotal);
    for (const event of evidence) {
      assert.equal(event.source, 'challenge');
      assert.equal(event.materialVersion, version);
      assert.equal(event.independent, true);
    }
  }

  installed = false;
  assert.deepEqual(
    (await tracks()).tracks.map(({ id }) => id),
    [HOME_TRAVEL_TRACK],
  );
  assert.equal(
    saved().challengeProgress.filter(({ trackId }) => trackId === MIAMI_TRAVEL_TRACK).length,
    3,
  );
});
