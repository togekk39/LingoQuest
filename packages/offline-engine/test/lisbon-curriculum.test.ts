import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CHAPTER_CATALOG_FILE, parseChapterPack } from '@lingoquest/course-pack';
import { lisbonScenarioPaths } from '../../../content/source/lisbon-scenario-review';
import { challengeLearningGate, type ChallengeType } from '../src/challenge-learning';
import { formalDefinitions } from '../src/learning-prerequisites';
import { forms as f } from '../../../content/source/lisbon-lessons';
import {
  getUnifiedMastery,
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type StoryOperation,
  type StoryResponse,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';

const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, packs), 'utf8'));
const packAt = (revision: number) =>
  parseChapterPack(readFileSync(new URL(`${revision}/chile.json`, packs), 'utf8'), 'chile');
const pack = packAt(catalog.chapters.chile.revision);
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const bundled = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
const practice = [
  ...missions.flatMap(({ steps }) => steps),
  ...(pack.story!.practice as TravelMission['steps']),
].flatMap((step) =>
  step.type === 'exercise' && step.lessonId
    ? [
        {
          lessonId: step.lessonId,
          exercise: step.exercise,
          version: `chile:${pack.revision}`,
          requires: step.requires,
          targets: step.targets,
        },
      ]
    : [],
);
const pools = Object.entries(pack.story!.challenges!) as unknown as [
  ChallengeType,
  CourseData['challengePools'][ChallengeType],
][];
function challengeStatus(saved: OfflineState) {
  const gate = challengeLearningGate(
    saved,
    content,
    practice,
    formalDefinitions(content, [], pack.story!.audit!.definitions),
  );
  return pools.map(([mode, exercises]) =>
    gate('adventure', mode, exercises, pack.story!.audit!.challenges),
  );
}

const world = (travel: TravelState) => {
  const scenario = travel.active?.scenario;
  assert.ok(scenario && 'kind' in scenario && scenario.kind === 'plan');
  return scenario;
};

function player(initial: typeof pack | null = pack) {
  let installed = initial;
  let now = Date.UTC(2026, 10, 28);
  let seq = 0;
  const values = new Map<string, string>();
  const engineFor = () =>
    new OfflineEngine({
      getContent: () => content,
      getChapterCards: async (id) => (id === 'chile' ? installed : null),
      clock: () => now,
      randomId: () => `lisbon-test-${++seq}`,
      store: {
        getItem: async (key) => values.get(key) ?? null,
        setItem: async (key, value) => void values.set(key, value),
      },
    });
  let engine = engineFor();
  return {
    story: (operation?: StoryOperation) =>
      engine.request<StoryResponse>('/v1/story?chapter=chile', operation),
    travel: (operation?: TravelOperation, source = 'story') =>
      engine.request<TravelState>(`/v1/travel?chapter=chile&source=${source}`, operation),
    review: (target: string, body?: unknown) =>
      engine.request<import('../src').QuickReviewState>(
        `/v1/reviews/quick?chapter=chile&source=unified&target=${encodeURIComponent(target)}`,
        body,
      ),
    changePack: (next: typeof pack | null) => {
      installed = next;
    },
    card: (event: unknown) => engine.request('/v1/learning/chapter-card', event),
    export: () => engine.request<unknown>('/v1/me/export'),
    import: (backup: unknown) => engine.request('/v1/me/import', { backup }),
    restart: () => {
      engine = engineFor();
    },
    delay: () => {
      now += 2 * 86_400_000;
    },
    saved: (): OfflineState => JSON.parse(values.get(OFFLINE_STATE_KEY)!),
  };
}

type Player = ReturnType<typeof player>;

async function play(p: Player, mission: TravelMission, start: TravelState, route: number) {
  const path = lisbonScenarioPaths[mission.scenario!.id][route];
  let next = start;
  let probeIndex = 0;
  for (const step of mission.steps) {
    assert.equal(next.active?.stepId, step.id);
    const token = next.active!.token;
    if (step.type === 'teach') {
      for (const [index] of travelStepVocabulary(mission, step).entries())
        await p.travel({ action: 'word', token, position: index + 1 });
    }
    if (step.type === 'exercise' && step.scenarioTurn?.action === 'plan') {
      for (;;) {
        const { input, person, outcome = 'target', repeat } = path[probeIndex++];
        assert.equal(next.active?.prerequisiteInstruction, undefined, step.id);
        assert.equal(next.active?.prerequisiteUnavailable, undefined, step.id);
        const currentToken = next.active!.token;
        const action = { action: 'answer', token: currentToken, answer: { text: input } } as const;
        if (person)
          await p.travel({ action: 'scenarioSpeaker', token: currentToken, personId: person });
        if (step.id === 'lisbon-ask-availability' && person === 'luz') {
          await p.travel({
            action: 'draft',
            token: currentToken,
            answer: { text: 'What time are' },
          });
          const backup = await p.export();
          const restored = player();
          await restored.import(backup);
          const checkpoint = (await restored.travel()).active;
          assert.equal(checkpoint?.scenarioSpeaker, 'luz');
          assert.equal(checkpoint.answer.text, 'What time are');
          p.restart();
          assert.deepEqual((await p.travel()).active, checkpoint);
          const study = await p.travel({ action: 'start', missionId: 'lisbon-backup' }, 'study');
          assert.equal(world(study).eventId, 'belem-rain');
          assert.equal(study.completed['lisbon-availability'], undefined);
          assert.deepEqual((await p.travel()).active, checkpoint);
        }
        const before = world(next);
        next = await p.travel(action);
        assert.equal(
          next.active?.result?.outcome,
          outcome,
          `${step.id}: ${input} · ${next.active?.result?.feedbackEs}`,
        );
        const plan = world(next);
        if (outcome !== 'target' && outcome !== 'communication_only') {
          assert.deepEqual(plan.confirmed, before.confirmed);
          assert.deepEqual(plan.notified, before.notified);
          next = await p.travel({ action: 'retry', token: currentToken });
          continue;
        }
        if (step.scenarioTurn.intent === 'offer') {
          assert.equal(plan.help.text, 'accepted');
          assert.deepEqual(plan.notified, []);
          assert.equal(
            plan.confirmed?.venueId,
            step.id === 'lisbon-club-offer' ? 'hall' : undefined,
          );
        }
        if (step.scenarioTurn.intent === 'notify') {
          const evidence = p.saved().unifiedLearning.evidence;
          const dup = await p.travel(action);
          assert.deepEqual(world(dup), plan);
          assert.deepEqual(p.saved().unifiedLearning.evidence, evidence);
          assert.equal(plan.help.text, 'done');
          assert.equal(plan.notified.length, 2);
        }
        next = await p.travel({ action: 'advance', token: currentToken });
        if (!repeat) break;
      }
      continue;
    }
    if (step.type === 'exercise') {
      assert.equal(next.active?.prerequisiteInstruction, undefined, step.id);
      const answer = step.exercise.correctOptionId
        ? { optionId: step.exercise.correctOptionId }
        : { text: step.exercise.acceptedAnswers[0] ?? 'The book club is on Saturday.' };
      if (step.audio) {
        const result = await p.travel({ action: 'answer', token, answer });
        assert.equal(result.active?.result, undefined);
        await p.travel({ action: 'listened', token });
      }
      const result = await p.travel({ action: 'answer', token, answer });
      assert.equal(
        result.active?.result?.outcome,
        step.exercise.ungradable ? 'ungradable' : 'target',
        step.id,
      );
    }
    next = await p.travel({ action: 'advance', token });
  }
  assert.equal(path.length, probeIndex);
  assert.ok(next.completed[mission.id]);
  return next;
}

for (const route of [0, 1]) {
  test(`Lisbon story route ${route + 1} persists the agreement and reaches the Miami postcard offline`, async () => {
    const p = player();
    let view = await p.story();
    assert.ok(challengeStatus(p.saved()).every(({ ready }) => !ready));
    for (const [index, mission] of missions.entries()) {
      view = await p.story({
        action: 'interact',
        turn: view.story.turn,
        hotspotId: `${mission.id}-open`,
      });
      view = await p.story({
        action: 'choose',
        turn: view.story.turn,
        choiceId: `${mission.id}-start`,
      });
      const state = await play(
        p,
        mission,
        view.travel,
        mission.id === 'lisbon-backup' ? route : mission.id === 'lisbon-club' ? 1 : 0,
      );
      if (index === 1) {
        assert.equal(world(state).originalStatus, 'confirmed');
        assert.equal(world(state).consulted.length, 3);
        assert.deepEqual(world(state).confirmed, { venueId: 'river', start: 960 });
      }
      if (index === 2) {
        assert.equal(world(state).originalStatus, 'cancelled');
        assert.equal(world(state).confirmed, undefined);
        assert.equal(state.planHistory?.['lisbon-belem'].confirmed?.venueId, 'river');
      }
      if (index === 3) {
        assert.equal(world(state).originalStatus, 'superseded');
        assert.equal(world(state).change?.before.venueId, 'river');
        assert.equal(world(state).confirmed?.venueId, route === 0 ? 'center' : 'reading');
        assert.deepEqual(world(state).notified, ['Noah', 'Mia']);
      }
      view = await p.story({ action: 'finishEncounter', turn: view.story.turn });
      view = await p.story({
        action: 'choose',
        turn: view.story.turn,
        choiceId: `${mission.id}-continue`,
      });
    }
    view = await p.story({
      action: 'choose',
      turn: view.story.turn,
      choiceId: 'lisbon-save-postcard',
    });
    assert.ok(view.travel.stamps.chile);
    assert.ok(view.story.inventory.some(({ id }) => id === 'lisbon-miami-postcard'));
    const learning = p.saved().unifiedLearning;
    const evidence = (id: string) =>
      learning.evidence.filter(
        ({ exerciseId, outcome }) => exerciseId === id && outcome === 'target',
      );
    assert.ok(
      evidence('lisbon-intention').some(({ targets }) =>
        targets.some(({ targetId }) => targetId === f.going.id),
      ),
    );
    assert.ok(
      evidence('lisbon-intention').every(({ targets }) =>
        targets.every(({ targetId }) => targetId !== f.question.id),
      ),
    );
    assert.ok(
      evidence('lisbon-offer-text').every(({ targets }) =>
        targets.every(({ targetId }) => targetId !== f.going.id),
      ),
    );
    assert.ok(
      evidence('lisbon-hear-wont').some(({ targets }) =>
        targets.some(
          ({ targetId, dimension }) => targetId === f.wont.id && dimension === 'listening',
        ),
      ),
    );
    assert.equal(getUnifiedMastery(learning, f.positive.id, 'writing').retention, 'unverified');
    assert.equal(getUnifiedMastery(learning, f.positive.id, 'writing').transfer, 'verified');
    if (route === 1) {
      const key = `grammar_production:${f.how.id}`;
      const review = await p.review(key);
      const model = practice.find(({ exercise }) => exercise.id === review.exercise.id)?.exercise
        .acceptedAnswers[0];
      assert.ok(model, review.exercise.id);
      const checked = await p.review(key, {
        action: 'answer',
        token: review.token,
        answer: { text: model },
      });
      assert.equal(checked.result?.outcome, 'target');
      for (const status of challengeStatus(p.saved()))
        assert.equal(status.ready, true, JSON.stringify(status));
    }
    p.changePack(null);
    p.delay();
    const key = `writing:${f.positive.id}`;
    const review = await p.review(key);
    assert.ok(review.exercise, 'text review still loads after removing chapter media');
    const exercise = practice.find(({ exercise }) => exercise.id === review.exercise.id)?.exercise;
    assert.ok(exercise && !exercise.options, review.exercise.id);
    assert.equal(review.audio, undefined);
    const delayed = await p.review(key, {
      action: 'answer',
      token: review.token,
      answer: { text: exercise.acceptedAnswers[0] },
    });
    assert.equal(delayed.result?.outcome, 'target');
    assert.equal(
      getUnifiedMastery(p.saved().unifiedLearning, f.positive.id, 'writing').retention,
      'verified',
    );
  });
}

test('historic Valparaíso and Lisbon card evidence stays guided on upgrade', async () => {
  for (const revision of [7, 19]) {
    const p = player(packAt(revision));
    await p.card({
      id: `lisbon-historical-${revision}`,
      chapterId: 'chile',
      revision,
      cardNumber: 1,
      stage: 'question',
      selected: packAt(revision).lesson.question.answerIndex,
    });
    const backup = await p.export();
    const modern = player();
    await modern.import(backup);
    const view = await modern.story();
    assert.equal(view.story.scene.id, 'lisbon-arrival-scene');
    assert.deepEqual(view.travel.completed, {});
    assert.deepEqual(view.travel.stamps, {});
    const evidence = modern.saved().unifiedLearning.evidence;
    assert.ok(
      evidence.some(
        ({ materialVersion, independent }) =>
          materialVersion === `chile:${revision}` && !independent,
      ),
    );
    assert.ok(evidence.every(({ independent }) => !independent));
  }
});
