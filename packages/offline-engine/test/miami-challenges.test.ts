import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  challengeQuestionCount,
  challengeRequiredUnit,
  judgeAnswer,
  type Answer,
  type RunView,
} from '@lingoquest/contracts';
import {
  CHAPTER_CATALOG_FILE,
  chapterCatalogSchema,
  chapterMaterialRevision,
  parseChapterPack,
} from '@lingoquest/course-pack';
import { miamiChallenges } from '../../../content/source/miami-challenges';
import { miamiScenarioPaths } from '../../../content/source/miami-scenario-review';
import { challengeLearningGate, type ChallengeType } from '../src/challenge-learning';
import { formalDefinitions } from '../src/learning-prerequisites';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type CourseExercise,
  type OfflineState,
  type QuickReviewState,
  type TravelState,
} from '../src';
import type { TravelChapter, TravelExerciseStep } from '../src/travel-content';
import { listeningFixture } from './listening-fixture';

const modes = ['grammar_rush', 'cloze_battle', 'reading_quest'] as const;

test('Miami supplies a complete set of distinct, graded candidates for every challenge mode', () => {
  const ids = new Set<string>();
  const clozeErrors = new Map([
    ['miami-challenge-cloze-abroad-question', 'Has'],
    ['miami-challenge-cloze-photo-experience', 'took'],
    ['miami-challenge-cloze-photo-last-year', 'taken'],
    ['miami-challenge-cloze-ticket-pending', 'already'],
    ['miami-challenge-cloze-bag-recent', 'yet'],
  ]);

  for (const mode of modes) {
    const candidates = miamiChallenges[mode];
    assert.equal(candidates.length, challengeQuestionCount(mode));

    for (const { id, exercise, requires } of candidates) {
      assert.ok(!ids.has(id), id);
      ids.add(id);
      assert.equal(id, exercise.id);
      assert.ok(requires?.length, id);
      assert.equal(exercise.learning?.guided, undefined, id);

      if (mode === 'cloze_battle') {
        assert.equal(exercise.type, 'cloze', id);
        assert.equal(exercise.dimension, 'grammar_production', id);
        assert.equal(judgeAnswer(exercise, { text: exercise.acceptedAnswers[0] }), 'target', id);
        assert.equal(judgeAnswer(exercise, { text: clozeErrors.get(id)! }), 'incorrect', id);
        continue;
      }

      if (mode === 'reading_quest') {
        assert.ok(exercise.passage, id);
        assert.equal(exercise.learning?.skill, 'reading', id);
      } else {
        assert.equal(exercise.dimension, 'grammar_understanding', id);
        assert.ok(exercise.sentence?.includes('___'), id);
      }
      assert.ok(exercise.options?.length, id);
      assert.equal(
        exercise.options.find(({ id }) => id === exercise.correctOptionId)?.text,
        exercise.acceptedAnswers[0],
        id,
      );
      for (const { id: optionId } of exercise.options) {
        assert.equal(
          judgeAnswer(exercise, { optionId }),
          optionId === exercise.correctOptionId ? 'target' : 'incorrect',
          id,
        );
      }
    }
  }
});

function correct(exercise: CourseExercise): Answer {
  if (exercise.type === 'matching')
    return { matches: Object.fromEntries(exercise.matchingPairs!.map(({ id }) => [id, id])) };
  if (exercise.options) return { optionId: exercise.correctOptionId };
  return { text: exercise.acceptedAnswers[0] ?? 'I have tried the food.' };
}

test('Miami Study qualifies existing journey runs and retains text practice after pack removal', async () => {
  const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
  const catalog = chapterCatalogSchema.parse(
    JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, packs), 'utf8')),
  );
  const { revision } = catalog.chapters.miami;
  const pack = parseChapterPack(
    readFileSync(new URL(`${revision}/miami.json`, packs), 'utf8'),
    'miami',
  );
  assert.ok(pack.story?.challenges && pack.story.audit?.challenges);
  const { audit } = pack.story;
  const pools = pack.story.challenges as unknown as CourseData['challengePools'];
  const chapter = pack.story.chapter as unknown as TravelChapter;
  const bundled = JSON.parse(
    readFileSync(
      new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
      'utf8',
    ),
  );
  const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
  const version = `miami:${chapterMaterialRevision(pack)}`;
  const practice = chapter.missions.flatMap(({ steps }) =>
    steps.flatMap((step) =>
      step.type === 'exercise' && step.lessonId
        ? [{ ...step, lessonId: step.lessonId, version }]
        : [],
    ),
  );
  const definitions = formalDefinitions(content, [], audit.definitions);
  const storage = new Map<string, string>();
  let nextId = 0;
  let now = Date.UTC(2026, 11, 10);
  let installed: typeof pack | null = pack;
  const voice = listeningFixture();
  const engine = new OfflineEngine({
    ...voice.verify,
    getContent: () => content,
    getChapterCards: async (id) => (id === 'miami' ? installed : null),
    clock: () => now,
    randomId: () => `miami-challenge-test-${++nextId}`,
    store: {
      getItem: async (key) => storage.get(key) ?? null,
      setItem: async (key, value) => void storage.set(key, value),
    },
  });
  const saved = (): OfflineState => JSON.parse(storage.get(OFFLINE_STATE_KEY)!);
  const gate = (mode: ChallengeType) =>
    challengeLearningGate(saved(), content, practice, definitions)(
      'adventure',
      mode,
      pools[mode],
      audit.challenges,
    );
  const study = (operation?: unknown) =>
    engine.request<TravelState>('/v1/travel?chapter=miami&source=study', operation);
  await study();
  for (const mode of modes) assert.equal(gate(mode).ready, false, mode);

  for (const mission of chapter.missions.filter(({ objectiveId }) => objectiveId)) {
    let state = await study({ action: 'start', missionId: mission.id });
    const scenarioPath = mission.scenario ? miamiScenarioPaths[mission.scenario.id] : [];
    let turn = 0;
    for (const step of mission.steps) {
      assert.equal(state.active?.stepId, step.id);
      if (step.type === 'teach') {
        for (const [index] of travelStepVocabulary(mission, step).entries())
          state = await study({ action: 'word', token: state.active!.token, position: index + 1 });
      }
      if (step.type === 'exercise') {
        const token = state.active!.token;
        assert.equal(state.active?.prerequisiteInstruction, undefined, step.id);
        if (step.scenarioTurn) {
          const turns = scenarioPath[turn++];
          assert.ok(turns?.length, step.id);
          for (const sample of turns) {
            const turnToken = state.active!.token;
            if (sample.person)
              await study({ action: 'scenarioSpeaker', token: turnToken, personId: sample.person });
            state = await study({
              action: 'answer',
              token: turnToken,
              answer: { text: sample.input },
            });
            const { correct: valid, communicationOnly } = state.active?.result ?? {};
            assert.ok(valid || communicationOnly, `${step.id}: ${sample.input}`);
            if (sample.repeat) state = await study({ action: 'advance', token: turnToken });
          }
        } else {
          if (step.audio) await study(voice.travel('miami', step, token));
          state = await study({ action: 'answer', token, answer: correct(step.exercise) });
          assert.equal(
            state.active?.result?.outcome,
            step.exercise.ungradable ? 'ungradable' : 'target',
            step.id,
          );
        }
      }
      state = await study({ action: 'advance', token: state.active!.token });
    }
    assert.equal(turn, scenarioPath.length, mission.id);
    assert.ok(state.completed[mission.id]);
  }

  for (const mode of modes) {
    const result = gate(mode);
    assert.equal(result.ready, true, `${mode}: ${JSON.stringify(result)}`);
  }

  const path = '/v1/challenges/runs';
  const level = 3;
  const runInput = (type: ChallengeType, id: string) => ({
    clientRequestId: `miami-challenge-${type}-${id}`,
    mode: 'practice',
    trackId: 'present_simple',
    type,
    level,
  });
  await assert.rejects(engine.request(path, runInput('grammar_rush', 'locked')), {
    code: 'CHALLENGE_LOCKED',
  });
  const unlockUnit = challengeRequiredUnit(content.challengePools.grammar_rush, level);
  for (const unit of content.units.slice(
    0,
    content.units.findIndex(({ id }) => id === unlockUnit) + 1,
  )) {
    for (const { id } of unit.lessons) {
      const lesson = content.lessons[id];
      const checkpoint = {
        activityId: `study-${id}`,
        eventId: `teach-${id}`,
        stage: lesson.stages!.findIndex(({ type }) => type === 'vocabulary'),
        vocabulary: 0,
        exercise: -1,
        answer: {},
        hint: false,
        help: false,
        xp: 0,
        weak: [],
        reviewAt: null,
      };
      for (const [vocabulary] of lesson.vocabulary!.entries())
        await engine.request(`/v1/lessons/${id}/checkpoint`, { ...checkpoint, vocabulary });
      await engine.request(`/v1/lessons/${id}/checkpoint`, {
        ...checkpoint,
        stage: lesson.stages!.findIndex(({ type }) => type === 'grammar'),
      });
      for (const exercise of lesson.exercises)
        await engine.request('/v1/attempts', {
          clientAttemptId: `teach-${id}-${exercise.id}`,
          lessonId: id,
          exerciseId: exercise.id,
          answer: correct(exercise),
        });
      await engine.request(`/v1/lessons/${id}/complete`, {});
    }
  }

  for (const mode of modes) {
    let run = await engine.request<RunView>(path, runInput(mode, 'completed'));
    assert.match(run.question?.id ?? '', /^miami-challenge-/);
    const ordered = saved().runs[run.runId].items;
    assert.equal(ordered.length, challengeQuestionCount(mode));
    while (run.status === 'active') {
      const position = run.questionPosition;
      run = await engine.request<RunView>(`${path}/${run.runId}/answers`, {
        clientSubmissionId: `${run.runId}-${position}`,
        questionPosition: position,
        answer: correct(ordered[position - 1]),
      });
    }
    assert.equal(run.status, 'passed', mode);
    assert.ok(
      saved().unifiedLearning.evidence.some(
        ({ exerciseId, materialVersion, source, outcome }) =>
          exerciseId === ordered[0].id &&
          materialVersion === version &&
          source === 'challenge' &&
          outcome === 'target',
      ),
      mode,
    );
  }

  installed = null;
  now += 2 * 86_400_000;
  const reviewTarget = 'writing:lq-miami-experiences.ever';
  const reviewPath = `/v1/reviews/quick?chapter=miami&source=unified&target=${encodeURIComponent(reviewTarget)}`;
  let review = await engine.request<QuickReviewState>(reviewPath);
  assert.match(review.exercise?.id ?? '', /^miami-/);
  assert.equal(review.audio, undefined);
  const archived = [...practice, ...((pack.story.practice ?? []) as TravelExerciseStep[])].find(
    ({ id }) => id === review.exercise.id,
  );
  assert.ok(archived, review.exercise.id);
  if (review.prerequisiteInstruction)
    review = await engine.request<QuickReviewState>(reviewPath, {
      action: 'prepare',
      token: review.token,
    });
  review = await engine.request<QuickReviewState>(reviewPath, {
    action: 'answer',
    token: review.token,
    answer: correct(archived.exercise),
  });
  assert.equal(review.result?.outcome, 'target');
});
