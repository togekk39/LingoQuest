import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { listeningFixture } from './listening-fixture';
import { challengeRequiredUnit, type Answer, type RunView } from '@lingoquest/contracts';
import {
  CHAPTER_CATALOG_FILE,
  chapterMaterialRevision,
  parseChapterPack,
} from '@lingoquest/course-pack';
import { lisbonScenarioPaths } from '../../../content/source/lisbon-scenario-review';
import { challengeLearningGate, type ChallengeType } from '../src/challenge-learning';
import { inspectLearningIdentityClaims } from '../../../scripts/learning-identities';
import {
  lisbonCardWords,
  lisbonRevision20Words,
} from '../../../content/source/prerequisites/lisbon-identities';
import { evaluatePlanTurn, planTurnReady } from '../src/plan-scenario';
import { startScenario } from '../src/scenario';
import { describeLearningTarget } from '../src/learning-registry';
import { formalDefinitions } from '../src/learning-prerequisites';
import { forms as f } from '../../../content/source/lisbon-lessons';
import {
  getUnifiedMastery,
  timeBudget,
  type CourseExercise,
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
          version: `chile:${chapterMaterialRevision(pack)}`,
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
  const voice = listeningFixture();
  const engineFor = () =>
    new OfflineEngine({
      ...voice.verify,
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
    voice,
    request: <T>(url: string, body?: unknown) => engine.request<T>(url, body),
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

type TurnHook = (
  step: TravelMission['steps'][number],
  checkpoint: TravelState,
) => Promise<TravelState | void>;
async function play(
  p: Player,
  mission: TravelMission,
  start: TravelState,
  route: number,
  hook?: TurnHook,
) {
  const path = lisbonScenarioPaths[mission.scenario!.id][route];
  let next = start;
  let probeIndex = 0;
  for (const step of mission.steps) {
    assert.equal(next.active?.stepId, step.id);
    next = (await hook?.(step, next)) ?? next;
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
        if (
          step.id === 'lisbon-ask-availability' &&
          person === 'luz' &&
          next.active!.contentRevision === pack.story!.chapter.revision
        ) {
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
        if (
          !hook &&
          next.active!.contentRevision === 21 &&
          ((step.id === 'lisbon-ask-availability' && person === 'ines') ||
            (step.id === 'lisbon-compare-options' && route === 1 && repeat && outcome === 'target'))
        ) {
          const first = await p.travel(action);
          assert.equal(first.active?.result?.outcome, 'target');
          const firstEvent = p
            .saved()
            .unifiedLearning.evidence.find(({ id }) => id === currentToken);
          assert.equal(firstEvent?.independent, true);
          const repeated = await p.travel({ action: 'advance', token: currentToken });
          const repeatedToken = repeated.active!.token;
          const second = await p.travel({ ...action, token: repeatedToken });
          assert.equal(second.active?.result?.outcome, 'target');
          const secondEvent = p
            .saved()
            .unifiedLearning.evidence.find(({ id }) => id === repeatedToken);
          assert.equal(secondEvent?.practiceKey, firstEvent?.practiceKey);
          assert.equal(secondEvent?.independent, false);
          assert.deepEqual(world(second), world(first));
          next = await p.travel({ action: 'advance', token: repeatedToken });
          continue;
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
            step.id === 'lisbon-club-offer' ? (route === 0 ? 'studio' : 'hall') : undefined,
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
      if (step.audio && !next.active?.audioPlayed) {
        const result = await p.travel({ action: 'answer', token, answer });
        assert.equal(result.active?.result, undefined);
        await p.travel(p.voice.travel('chile', step, token));
      }
      const result = await p.travel({ action: 'answer', token, answer });
      assert.equal(
        result.active?.result?.outcome,
        step.exercise.ungradable ? 'ungradable' : 'target',
        step.id,
      );
      if (step.scenarioModel === 'plan-change') {
        assert.match(
          result.active!.result!.feedbackEs,
          route === 0 ? /art studio/ : /community hall/,
        );
        assert.doesNotMatch(
          result.active!.result!.feedbackEs,
          route === 0 ? /community hall/ : /art studio/,
        );
      }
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
        mission.id === 'lisbon-backup' || mission.id === 'lisbon-club' ? route : 0,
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
      await finishLisbonChallenges(p);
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
    await p.card({
      id: `lisbon-historical-inside-${revision}`,
      chapterId: 'chile',
      revision,
      cardNumber: 1,
      stage: 'vocabulary',
      word: 'inside',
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
    const inside = evidence.find(
      ({ id }) => id === `chapter-card:lisbon-historical-inside-${revision}`,
    );
    assert.deepEqual(inside?.targets, [
      { targetId: lisbonCardWords.inside.id, dimension: 'vocabulary_recognition' },
    ]);
    assert.ok(evidence.every(({ independent }) => !independent));
  }
});

const planDefinition = (id: string) => {
  const scenario = missions.find((mission) => mission.id === `lisbon-${id}`)?.scenario;
  assert.ok(scenario && 'kind' in scenario && scenario.kind === 'plan');
  return scenario;
};

function planStep(name: string) {
  const step = missions.flatMap(({ steps }) => steps).find(({ id }) => id === `lisbon-${name}`);
  assert.ok(step?.type === 'exercise' && step.scenarioTurn?.action === 'plan');
  return step.scenarioTurn;
}

test('Lisbon Study preserves text review after the download is removed', async () => {
  const p = player();
  const study: Player = { ...p, travel: (operation) => p.travel(operation, 'study') };
  const mission = missions[0];
  const started = await study.travel({ action: 'start', missionId: mission.id });
  await play(study, mission, started, 0);
  assert.deepEqual((await p.travel()).completed, {});
  p.delay();
  p.changePack(null);
  p.restart();

  const key = `grammar_production:${f.positive.id}`;
  const review = await p.review(key);
  const authored = practice.find(({ exercise }) => exercise.id === review.exercise.id);
  assert.ok(authored && !review.audio);
  const result = await p.review(key, {
    action: 'answer',
    token: review.token,
    answer: correct(authored.exercise),
  });
  assert.equal(result.result?.outcome, 'target');
});

test('Lisbon does not affirm the cancelled original meeting in Book Club questions', () => {
  const definition = planDefinition('club');
  const turn = planStep('club-ask');
  const state = startScenario(definition);
  assert.ok('kind' in state && state.kind === 'plan');
  const question = 'Are we going to meet at the garden on Saturday at ten a.m.?';
  const result = evaluatePlanTurn(definition, state, turn, question);
  assert.equal(
    result.reply?.line.en,
    "No. The original meeting was cancelled. We haven't confirmed a new plan yet.",
  );
  assert.deepEqual(result.state, state);

  const newPlan = {
    ...state,
    phase: 'settled' as const,
    confirmed: { venueId: 'hall', start: 720 },
  };
  const newQuestion = 'Are we going to meet at the community hall on Saturday at noon?';
  assert.equal(
    evaluatePlanTurn(definition, newPlan, turn, newQuestion).reply?.line.en,
    "Yes, that's the plan.",
  );
  assert.equal(
    evaluatePlanTurn(definition, newPlan, turn, question).reply?.line.en,
    "No, that's a different plan.",
  );
});

test('Lisbon can compare different venues after the proposal history fills', () => {
  const definition = planDefinition('backup');
  const turn = planStep('compare-options');
  const initial = startScenario(definition);
  assert.ok('kind' in initial && initial.kind === 'plan');

  for (const hour of ['00', '16']) {
    let state = initial;
    for (let minute = 0; minute < 24; minute++) {
      const time = `${hour}:${String(minute).padStart(2, '0')}`;
      const outcome = hour === '00' ? 'context_mismatch' : 'target';
      const attempt = evaluatePlanTurn(
        definition,
        state,
        turn,
        `Let's meet at the cultural center at ${time}.`,
      );
      assert.equal(attempt.verdict.outcome, outcome, time);
      assert.ok(attempt.state);
      state = attempt.state;
    }
    assert.equal(state.proposals.length, 24);
    assert.equal(planTurnReady(turn, definition, state), false);

    const center = evaluatePlanTurn(
      definition,
      state,
      turn,
      "Let's meet at the cultural center at 16:00.",
    );
    assert.equal(center.verdict.outcome, 'target');
    assert.ok(center.state);
    const reading = evaluatePlanTurn(
      definition,
      center.state,
      turn,
      'How about meeting at the reading room at 17:00?',
    );
    assert.equal(reading.verdict.outcome, 'target');
    assert.ok(reading.state);
    assert.equal(reading.state.proposals.length, 24);
    assert.equal(planTurnReady(turn, definition, reading.state), true);
  }
});

test('canonical vocabulary keeps its published meaning and reports conflicts in either source order', () => {
  for (const [word, { id, senseEs }] of Object.entries(lisbonCardWords)) {
    const identity = describeLearningTarget(id);
    assert.equal(identity?.labelEs, senseEs);
    assert.deepEqual(identity?.forms, [word]);
  }
  const source = pack.story!.audit!.definitions;
  for (const { form, id } of Object.values(lisbonRevision20Words))
    assert.ok(
      source.some((entry) => entry.id === id && entry.forms.includes(form)),
      id,
    );
  const original = {
    ...lisbonCardWords.inside,
    kind: 'lexical' as const,
    labelEs: 'dentro',
    forms: ['inside'],
  };
  const wrongForm = { ...original, labelEs: 'junto al río', forms: ['by the waterfront'] };
  const wrongSense = { ...original, labelEs: 'junto al río' };
  for (const conflict of [wrongForm, wrongSense]) {
    const forward = inspectLearningIdentityClaims([original, conflict], []);
    assert.match(forward.join(' '), /published.chile.card-1.word-1/);
    assert.deepEqual(forward, inspectLearningIdentityClaims([conflict, original], []));
  }
});

test('Lisbon consumes the full proposal and preserves the world on contradictory or invalid English', () => {
  const definition = planDefinition('backup');
  const state = startScenario(definition);
  assert.ok('kind' in state && state.kind === 'plan');
  const turn = planStep('compare-options');
  for (const text of [
    "Let's rain at the cultural center at four.",
    'How about waiting at the reading room at five?',
    "Let's meet at the cultural center at four at the museum.",
    "Let's meet at the cultural center at four and at the library.",
    "Let's meet not at the cultural center at four.",
    "Let's meet at the cultural center at four, not at the center.",
    "Let's meet at the cultural center at 16:00 a.m.",
    "Let's meet at the cultural center at four from four to six.",
    "Let's meet at the cultural center at four next week.",
    "Let's meet at the cultural center at four. Let's meet at the library at five.",
    "Let's meet at the cultural center at four tomorrow morning.",
    "Let's meet at the cultural center at five next Saturday.",
    "We're not going to meet at the cultural center tomorrow at four.",
  ]) {
    const result = evaluatePlanTurn(definition, state, turn, text);
    assert.ok(['context_mismatch', 'ungradable'].includes(result.verdict.outcome), text);
    assert.equal(result.state?.confirmed, undefined, text);
  }
  const valid = evaluatePlanTurn(
    definition,
    state,
    turn,
    "Let's meet at the cultural center at 16:00 instead of waiting outside because it's going to rain.",
  );
  assert.equal(valid.verdict.outcome, 'target');
  for (const ref of [f.lets, f.instead, f.because, f.prediction])
    assert.ok(valid.verdict.targets?.some(({ targetId }) => ref.id === targetId));
  assert.equal(valid.state?.confirmed, undefined);

  const club = planDefinition('club');
  const clubState = startScenario(club);
  assert.ok('kind' in clubState && clubState.kind === 'plan');
  for (const time of ['noon', 'twelve p.m.', '12 PM', '12:00']) {
    const noon = evaluatePlanTurn(
      club,
      clubState,
      planStep('club-options'),
      `How about meeting at the community hall at ${time}?`,
    );
    assert.equal(noon.verdict.outcome, 'target', time);
    assert.equal(noon.state?.proposals.at(-1)?.start, 720);
  }
  for (const time of ['midnight', 'twelve a.m.', '12 AM', '00:00', 'noon a.m.']) {
    const impossible = evaluatePlanTurn(
      club,
      clubState,
      planStep('club-options'),
      `How about meeting at the community hall at ${time}?`,
    );
    assert.ok(['context_mismatch', 'ungradable'].includes(impossible.verdict.outcome), time);
  }
});

test('Lisbon separates availability, named questions, invitations, commitments, and sending', () => {
  const definition = planDefinition('availability');
  const state = startScenario(definition);
  assert.ok('kind' in state && state.kind === 'plan');
  const query = planStep('ask-availability');
  assert.match(
    evaluatePlanTurn(definition, state, query, 'Are you free at three?', 'luz').reply!.line.en,
    /^No/,
  );
  assert.match(
    evaluatePlanTurn(definition, state, query, 'Are you free at four?', 'luz').reply!.line.en,
    /^Yes/,
  );
  assert.deepEqual(
    evaluatePlanTurn(definition, state, query, 'Are you free at four?', 'luz').state?.proposals,
    [],
  );
  for (const text of [
    'Are you free in the afternoon?',
    'Are you free after four?',
    'Are you free until six?',
    'Are you free from four to five?',
    'Are you free from four until five?',
  ])
    assert.match(
      evaluatePlanTurn(definition, state, query, text, 'luz').reply?.line.en ?? '',
      /^Yes/,
      text,
    );
  for (const text of [
    'Are you free in the morning?',
    'Are you free before four?',
    'Are you free from three to five?',
  ])
    assert.match(
      evaluatePlanTurn(definition, state, query, text, 'luz').reply?.line.en ?? '',
      /^No/,
      text,
    );
  const ask = planStep('ask-plan');
  assert.match(
    evaluatePlanTurn(definition, state, ask, 'What am I going to do tomorrow?', 'luz').reply?.line
      .en ?? '',
    /your own plans/,
  );
  assert.match(
    evaluatePlanTurn(definition, state, ask, 'Is Sam going to take the tram?', 'luz').reply!.line
      .en,
    /tram/,
  );
  assert.match(
    evaluatePlanTurn(definition, state, ask, 'Where are we going to meet?', 'ines').reply!.line.en,
    /river/i,
  );
  assert.match(
    evaluatePlanTurn(definition, state, ask, 'When are we going to meet?', 'ines').reply!.line.en,
    /4:00 PM/,
  );
  assert.equal(
    evaluatePlanTurn(definition, state, ask, 'What is he going to do?', 'ines').verdict.outcome,
    'context_mismatch',
  );

  const change = planDefinition('forecast');
  const changed = startScenario(change);
  assert.ok('kind' in changed && changed.kind === 'plan');
  const offer = planStep('offer-text');
  for (const invalid of [
    "I'll carry the forecast.",
    "I'll text the forecast.",
    "I'll check the bags.",
    "I won't text the group.",
  ])
    assert.equal(
      evaluatePlanTurn(change, changed, offer, invalid).verdict.outcome,
      'context_mismatch',
      invalid,
    );
  for (const valid of ["I'm going to text the group.", 'I can text the group.']) {
    const offered = evaluatePlanTurn(change, changed, offer, valid);
    assert.equal(offered.verdict.outcome, 'communication_only', valid);
    assert.deepEqual(offered.verdict.targets, []);
    assert.equal(offered.state?.help.text, 'accepted');
    assert.deepEqual(offered.state?.notified, []);
  }
});

const submit = (p: Player, token: string, answer: Answer) =>
  p.travel({ action: 'answer', token, answer });

async function openStoryMission(p: Player, id: string) {
  let view = await p.story();
  view = await p.story({ action: 'interact', turn: view.story.turn, hotspotId: `${id}-open` });
  return p.story({ action: 'choose', turn: view.story.turn, choiceId: `${id}-start` });
}

test('upgrading a live revision 20 trip preserves the proposal, helper, NPC, draft, and auditable receipts', async () => {
  const previous = packAt(20);
  const older = previous.story!.chapter.missions as unknown as TravelMission[];
  const p = player(previous);
  for (const mission of older.slice(0, 3)) {
    const view = await openStoryMission(p, mission.id);
    await play(p, mission, view.travel, 0);
    const finished = await p.story({ action: 'finishEncounter', turn: view.story.turn });
    await p.story({
      action: 'choose',
      turn: finished.story.turn,
      choiceId: `${mission.id}-continue`,
    });
  }
  const view = await openStoryMission(p, older[3].id);
  const stop = new Error('stop at agreement');
  const draft = 'Five works for';
  await assert.rejects(
    play(p, older[3], view.travel, 1, async (step, partial) => {
      if (step.id !== 'lisbon-backup-agreement') return;
      const token = partial.active!.token;
      await p.travel({ action: 'scenarioSpeaker', token, personId: 'sam' });
      await p.travel({ action: 'draft', token, answer: { text: draft } });
      throw stop;
    }),
    (failure) => failure === stop,
  );
  const before = await p.travel();
  assert.equal(world(before).help.text, 'accepted');
  assert.equal(world(before).proposals.filter(({ status }) => status === 'proposed').length, 2);
  const backup = await p.export();
  const modern = player();
  await modern.import(backup);
  const upgraded = (await modern.story()).travel;
  assert.equal(upgraded.active?.contentRevision, 21);
  assert.equal(upgraded.active?.stepId, before.active?.stepId);
  assert.equal(upgraded.active?.scenarioSpeaker, 'sam');
  assert.equal(upgraded.active?.answer.text, draft);
  assert.notEqual(world(upgraded).definitionDigest, world(before).definitionDigest);
  assert.deepEqual(
    { ...world(upgraded), definitionDigest: world(before).definitionDigest },
    world(before),
  );
  assert.deepEqual(upgraded.planHistory, before.planHistory);

  const events = modern
    .saved()
    .unifiedLearning.evidence.filter(({ materialVersion }) => materialVersion === 'chile:20');
  assert.ok(
    events.some(({ previousIdentity }) =>
      previousIdentity?.teaches?.some(
        ({ id, form }) => id === 'published.chile.card-1.word-2' && form === 'forecast',
      ),
    ),
  );
  for (const event of events) {
    for (const receipt of event.teaches ?? []) {
      const known = Object.entries(lisbonCardWords).find(([, { id }]) => id === receipt.id);
      if (known) assert.equal(receipt.form, known[0]);
    }
  }
  const count = events.length;
  modern.restart();
  const restored = await modern.travel();
  assert.deepEqual(restored.active, upgraded.active);
  assert.equal(
    modern
      .saved()
      .unifiedLearning.evidence.filter(({ materialVersion }) => materialVersion === 'chile:20')
      .length,
    count,
  );
});

test('Lisbon routes distinct Story errors through guided Review and a fresh independent response', async () => {
  const p = player();
  const cases = [
    ['intention', 'I going to visit Belém tomorrow.', 'be_omission', f.positive, 'be'],
    [
      'intention',
      'I is going to visit Belém tomorrow.',
      'be_agreement',
      f.positive,
      'positive-agreement',
    ],
    ['intention', "I'm going to visiting Belém tomorrow.", 'going_base', f.positive, 'base'],
    [
      'negative',
      "Luz aren't going to take the tram.",
      'going_negative_agreement',
      f.negative,
      'agree',
    ],
    ['negative', "Luz doesn't going to take the tram.", 'going_negative', f.negative, 'negative'],
    ['yes-no', 'Sam is going to take the tram?', 'going_yes_no_order', f.yesNo, 'yes-no-order'],
    [
      'yes-no',
      'Are Sam going to take the tram?',
      'going_yes_no_agreement',
      f.yesNo,
      'yes-no-agreement',
    ],
    ['yes-no', 'Is Sam going to taking the tram?', 'going_yes_no_base', f.yesNo, 'yes-no-base'],
    ['ask-plan', 'What we going to do tomorrow?', 'going_question_be', f.wh, 'wh-be'],
    [
      'ask-plan',
      'What is we going to do tomorrow?',
      'going_question_agreement',
      f.wh,
      'wh-agreement',
    ],
    ['ask-plan', 'Where are we going to meeting?', 'going_question_base', f.wh, 'wh-base'],
    ['offer-text', 'I will texting the group.', 'will_base', f.offer, 'will-base'],
    ['compare-options', "Let's meeting inside.", 'lets_base', f.lets, 'lets'],
    ['compare-options', 'How about meet at five?', 'how_about_form', f.how, 'how'],
    [
      'compare-options',
      "Let's meet indoors because it's rain.",
      'plan_reason',
      f.because,
      'reason',
    ],
  ] as const;
  for (const [index, mission] of missions.entries()) {
    const view = await openStoryMission(p, mission.id);
    await play(p, mission, view.travel, index >= 3 ? 1 : 0, async (step, checkpoint) => {
      const attempts = cases.filter(([id]) => step.id === `lisbon-${id}`);
      let token = checkpoint.active!.token;
      let next: TravelState | undefined;
      for (const [, text, errorType, ref] of attempts) {
        const failed = await submit(p, token, { text });
        assert.equal(failed.active?.result?.outcome, 'incorrect', text);
        assert.equal(failed.active?.result?.errorType, errorType, text);
        const error = p.saved().unifiedLearning.evidence.find(({ id }) => id === token);
        assert.ok(error?.targets.length, text);
        assert.ok(
          error.targets.every(({ targetId }) => targetId === ref.id),
          text,
        );
        next = await p.travel({ action: 'retry', token });
        token = next.active!.token;
      }
      if (step.id === 'lisbon-hear-wont') {
        await p.travel(p.voice.travel('chile', step, token));
        const failed = await submit(p, token, { optionId: '1' });
        assert.equal(failed.active?.result?.errorType, 'will_polarity');
        next = await p.travel({ action: 'retry', token });
      }
      return next;
    });
    const finished = await p.story({ action: 'finishEncounter', turn: view.story.turn });
    await p.story({
      action: 'choose',
      turn: finished.story.turn,
      choiceId: `${mission.id}-continue`,
    });
  }

  const pending = (ref: { id: string }, dimension: 'grammar_production' | 'listening') =>
    getUnifiedMastery(p.saved().unifiedLearning, ref.id, dimension).pendingErrors;
  assert.ok(pending(f.wh, 'grammar_production').includes('word_order'));
  for (const [, , error, ref] of cases)
    assert.ok(pending(ref, 'grammar_production').includes(error));
  assert.deepEqual(pending(f.wont, 'listening'), ['will_polarity']);

  async function repair(key: string, stem: string, audio: boolean) {
    let guide = await p.review(key);
    assert.equal(guide.exercise.id, `lisbon-repair-${stem}`);
    if (guide.prerequisiteInstruction)
      guide = await p.review(key, { action: 'prepare', token: guide.token });
    assert.ok(guide.explanation);
    if (audio) await p.review(key, p.voice.review(guide));
    const guideModel = practice.find(({ exercise }) => exercise.id === guide.exercise.id)!.exercise;
    const supported = await p.review(key, {
      action: 'answer',
      token: guide.token,
      answer: audio ? { optionId: '0' } : { text: guideModel.acceptedAnswers[0] },
    });
    assert.equal(supported.guidedSuccess, true);
    const errored = p.saved().unifiedLearning.evidence.find(({ id }) => id === guide.token);
    assert.equal(errored?.independent, false);
    const [dimension, targetId] = key.split(':') as ['grammar_production' | 'listening', string];
    assert.ok(pending({ id: targetId }, dimension).includes(guide.remediation!.error));
    let check = await p.review(key, { action: 'continue', token: guide.token });
    assert.equal(check.exercise.id, `lisbon-review-${stem}`);
    if (check.prerequisiteInstruction)
      check = await p.review(key, { action: 'prepare', token: check.token });
    const model = practice.find(({ exercise }) => exercise.id === check.exercise.id)!.exercise;
    if (audio) {
      assert.notEqual(guide.audio, check.audio);
      await p.review(key, p.voice.review(check));
    } else assert.notEqual(guideModel.acceptedAnswers[0], model.acceptedAnswers[0]);
    const verified = await p.review(key, {
      action: 'answer',
      token: check.token,
      answer: audio ? { optionId: '0' } : { text: model.acceptedAnswers[0] },
    });
    assert.equal(verified.result?.outcome, 'target');
    assert.ok(!pending({ id: targetId }, dimension).includes(guide.remediation!.error));
    await p.review(key, { action: 'dismiss', token: check.token });
  }
  const remaining = new Map<string, string>(cases.map(([, , error, , stem]) => [error, stem]));
  remaining.set('word_order', 'order');
  await repair(`listening:${f.wont.id}`, 'wont', true);
  assert.ok(pending(f.wh, 'grammar_production').includes('going_question_be'));
  const targets = [...new Set(cases.map(([, , , ref]) => ref.id))];
  for (const id of targets) {
    const key = `grammar_production:${id}`;
    for (const error of pending({ id }, 'grammar_production')) {
      const guide = await p.review(key);
      const active = guide.remediation?.error;
      assert.ok(active && remaining.has(active), error);
      const others = pending({ id }, 'grammar_production').filter((item) => item !== active);
      await repair(key, remaining.get(active)!, false);
      assert.deepEqual(pending({ id }, 'grammar_production').sort(), others.sort());
      remaining.delete(active);
    }
  }
  assert.deepEqual([...remaining.keys()], []);
});

function correct(exercise: CourseExercise): Answer {
  if (exercise.type === 'matching')
    return { matches: Object.fromEntries(exercise.matchingPairs!.map(({ id }) => [id, id])) };
  if (exercise.options) return { optionId: exercise.correctOptionId };
  return { text: exercise.acceptedAnswers[0] };
}

async function finishLisbonChallenges(p: Player) {
  const level = 3;
  const unitId = challengeRequiredUnit(content.challengePools.grammar_rush, level);
  const unlockIndex = content.units.findIndex(({ id }) => id === unitId);
  assert.ok(unlockIndex >= 0);
  const verbs = ['grammar_rush', 'cloze_battle', 'reading_quest'] as const;
  const route = '/v1/challenges/runs';
  const request = (type: (typeof verbs)[number], suffix: string) => ({
    clientRequestId: `lisbon-challenge-${type}-${suffix}`,
    trackId: 'present_simple',
    mode: 'practice',
    type,
    level,
  });
  await assert.rejects(p.request(route, request('grammar_rush', 'locked')), {
    code: 'CHALLENGE_LOCKED',
  });
  for (const unit of content.units.slice(0, unlockIndex + 1)) {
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
        await p.request(`/v1/lessons/${id}/checkpoint`, { ...checkpoint, vocabulary });
      await p.request(`/v1/lessons/${id}/checkpoint`, {
        ...checkpoint,
        stage: lesson.stages!.findIndex(({ type }) => type === 'grammar'),
      });
      for (const exercise of lesson.exercises)
        await p.request('/v1/attempts', {
          clientAttemptId: `teach-${id}-${exercise.id}`,
          lessonId: id,
          exerciseId: exercise.id,
          answer: correct(exercise),
        });
      await p.request(`/v1/lessons/${id}/complete`, {});
    }
  }
  const evidenceBefore = p.saved().unifiedLearning.evidence.length;
  for (const type of verbs) {
    const levels = await p.request<{ levels: unknown[] }>(
      `/v1/challenges/tracks/present_simple/levels?type=${type}`,
    );
    assert.equal(levels.levels.length, 13);
    const ids = new Set<string>();
    for (let variation = 0; variation < 3; variation++) {
      let run = await p.request<RunView>(route, request(type, String(variation)));
      assert.ok(run.question && run.question.id.startsWith('lisbon-challenge-'), run.question?.id);
      ids.add(run.question.id);
      const initial = p.saved().runs[run.runId];
      assert.equal(
        initial.hearts,
        content.challengeLevels.find((row) => row.level === level)!.hearts,
      );
      assert.equal(
        Date.parse(run.deadlineAt!) - Date.parse(run.serverNow),
        timeBudget(content, type, level, initial.items) * 1_000,
      );
      while (run.status === 'active') {
        const exercise = initial.items[run.questionPosition - 1];
        const position = run.questionPosition;
        run = await p.request<RunView>(`${route}/${run.runId}/answers`, {
          clientSubmissionId: `${run.runId}-${position}`,
          questionPosition: position,
          answer: correct(exercise),
        });
        assert.equal(p.saved().runs[run.runId].answers.at(-1)?.correct, true, exercise.id);
      }
      assert.equal(run.status, 'passed');
    }
    assert.deepEqual(
      [...ids].sort(),
      pools
        .find(([mode]) => mode === type)![1]
        .map(({ id }) => id)
        .sort(),
    );
  }
  const scored = p
    .saved()
    .unifiedLearning.evidence.slice(evidenceBefore)
    .filter(
      ({ materialVersion, source }) => materialVersion === 'chile:21' && source === 'challenge',
    );
  assert.equal(scored.length, 9);
  for (const event of scored) {
    assert.equal(event.outcome, 'target');
    assert.ok(event.targets.length);
    assert.ok(
      event.targets.every(({ dimension }) =>
        ['grammar_production', 'grammar_understanding', 'reading'].includes(dimension),
      ),
    );
    assert.notEqual(event.transfer, true);
  }
}
