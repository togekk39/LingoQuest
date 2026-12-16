import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { type Answer } from '@lingoquest/contracts';
import { parseChapterPack, chapterReferenceRevision } from '@lingoquest/course-pack';
import { assessBriefing } from '../src/briefing-assessment';
import { evaluateBriefing, routeVisitor, beginBriefing } from '../src/briefing';
import { cairoChapter, cairoPractice } from '../../../content/source/cairo-missions';
import { recordChapterCardEvent } from '../src/chapter-card-learning';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  travelStoryReply,
  travelListeningItem,
  getUnifiedMastery,
  type QuickReviewState,
  type OfflineState,
  type CourseData,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import type { TravelExerciseStep } from '../src/travel-content';
import { formalTeachingKeys, teachingReferenceKey } from '../src/learning-prerequisites';
import { cairoProbes } from './cairo-probes';
import { listeningFixture } from './listening-fixture';
const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
const pack = parseChapterPack(read('7/cairo.json'), 'cairo');
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'cairo-' + name)!;
const day = 86400000;
function device(initial = pack) {
  let active = initial,
    seq = 0,
    now = Date.UTC(2026, 11, 13, 9, 10),
    saved: string;
  const voice = listeningFixture();
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      getChapterCards: async (id) => (id === 'cairo' ? active : null),
      clock: () => now,
      randomId: () => 'cairo-device-' + ++seq,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (saved ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          saved = value;
        },
      },
    });
  let engine = open();
  const state = (): OfflineState => JSON.parse(saved);
  const path = (source: string) => (op?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=cairo&source=' + source, op);
  return {
    voice,
    state,
    study: path('study'),
    story: path('story'),
    get engine() {
      return engine;
    },
    restart(next = active, snapshot?: OfflineState) {
      if (snapshot) saved = JSON.stringify(snapshot);
      active = next;
      engine = open();
    },
    tick() {
      now += day * 8;
    },
  };
}

type Device = ReturnType<typeof device>;
async function play(
  d: Device,
  mission: TravelMission,
  source: 'story' | 'study',
  branch: number,
  help = false,
  stopAt?: string,
) {
  const path = d[source];
  let view = await path({ action: 'start', missionId: mission.id });
  const steps = mission.steps.slice();
  const index = steps.findIndex((s) => s.type === 'exercise' && s.briefingTurn === 'people');
  if (branch && index >= 0) [steps[index], steps[index + 1]] = [steps[index + 1], steps[index]];
  for (const s of steps) {
    if (branch && s.type === 'exercise' && s.briefingTurn === 'coordinator') {
      const token = view.active!.token;
      await path({ action: 'draft', token, answer: { text: 'My draft for the group' } });
      view = await path({ action: 'scenarioSpeaker', token, personId: 'coordinator' });
      assert.deepEqual(view.active!.answer, {});
    }
    if (branch && s.type === 'exercise' && s.briefingTurn === 'people')
      assert.equal(view.active!.answer.text, 'My draft for the group');
    assert.equal(view.active?.stepId, s.id);
    if (s.id === stopAt) return;
    let token = view.active!.token;
    if (s.type === 'teach')
      for (const [i] of travelStepVocabulary(mission, s).entries())
        await path({ action: 'word', token, position: i + 1 });
    if (s.type === 'exercise') {
      assert.equal(view.active!.prerequisiteInstruction, undefined, s.id);
      const taught = formalTeachingKeys(d.state().unifiedLearning);
      for (const ref of s.requires ?? [])
        assert.ok(taught.has(teachingReferenceKey(ref)), s.id + ' ' + ref.id);
      const e = s.exercise;
      if (s.audio) {
        const blocked = async () => {
          const response = await path({
            action: 'answer',
            token,
            answer: { optionId: e.correctOptionId },
          });
          assert.equal(response.active!.result, undefined);
          assert.ok(!d.state().unifiedLearning.evidence.some((item) => item.id === token));
        };
        await blocked();
        await path({ ...d.voice.travel('cairo', s, token + '-cancelled'), token });
        await blocked();
        if (help) {
          await path({ action: 'listenWithHelp', token });
          const playback = d.voice.complete(
            { ...travelListeningItem('cairo', s.id, s.audio), attemptScope: token },
            0.75,
          );
          await path({ action: 'listened', token, playback });
        } else await path(d.voice.travel('cairo', s, token));
      }
      const prompts = s.briefingTurn === 'ask' ? (branch ? [2, 1, 0] : [0, 1, 2]) : [0];
      for (const [i, n] of prompts.entries()) {
        token = view.active!.token;
        const answer: Answer = e.correctOptionId
          ? { optionId: e.correctOptionId }
          : { text: e.acceptedAnswers[n] };
        if (s.briefingTurn === 'write') {
          await path({ action: 'draft', token, answer });
          const backup = await d.engine.request('/v1/me/export');
          await d.engine.request('/v1/me', undefined, 'DELETE');
          await d.engine.request('/v1/me/import', { backup });
          d.restart();
          assert.deepEqual((await path()).active?.answer, answer);
        }
        view = await path({ action: 'answer', token, answer });
        assert.equal(
          view.active!.result?.outcome,
          e.ungradable ? 'ungradable' : 'target',
          s.id + JSON.stringify(view.active!.result),
        );
        const events = () =>
          d.state().unifiedLearning.evidence.filter((event) => event.id === token);
        assert.equal(events().length, 1, s.id);
        const [event] = events();
        assert.equal(event.source, source);
        assert.ok(event.targets.every((t) => t.dimension !== 'speaking'));
        if (!e.ungradable)
          assert.equal(
            event.independent,
            !(
              e.learning?.guided ||
              (help && s.audio) ||
              d
                .state()
                .unifiedLearning.evidence.some(
                  (prior) =>
                    prior.id !== event.id &&
                    prior.activity === 'answer' &&
                    prior.exerciseId === event.exerciseId &&
                    prior.contextId === event.contextId &&
                    prior.independent,
                )
            ),
            s.id,
          );
        if (s.audio) assert.equal(event.listening?.mode, help ? 'supported' : 'independent');
        await path({ action: 'answer', token, answer });
        assert.deepEqual(events(), [event]);
        if (s.storyReplies)
          assert.equal(travelStoryReply(s, view.active!)?.line.en, s.storyReplies[n].line.en);
        if (s.briefingTurn === 'ask') {
          const b = view.briefing!;
          assert.equal(b.asked.length, i + 1);
          assert.equal(b.asked[i], ['sam', 'luz', 'guide'][n]);
          assert.equal(Object.keys(b.known).length + Number(!!b.guide), i + 1);
          const repeated = evaluateBriefing(def, b, s, answer, source === 'study');
          assert.deepEqual(repeated.verdict.targets, []);
          assert.equal(repeated.state, undefined);
          if (i < 2) {
            view = await path({ action: 'advance', token });
            assert.equal(view.active!.stepId, s.id);
            assert.notEqual(view.active!.token, token);
            d.restart();
            assert.deepEqual((await path()).briefing, b);
          }
        }
        if (s.briefingTurn === 'misunderstanding')
          assert.equal(view.briefing?.correction, undefined);
        if (s.briefingTurn === 'question') assert.equal(view.briefing?.clarification, undefined);
        if (s.briefingTurn === 'people' || s.briefingTurn === 'coordinator') {
          assert.equal(view.briefing!.audiences[s.briefingTurn]?.text, answer.text);
          assert.equal(
            Object.keys(view.briefing!.audiences).length,
            s.briefingTurn === (branch ? 'coordinator' : 'people') ? 1 : 2,
          );
        }
      }
    }
    view = await path({ action: 'advance', token });
  }
  assert.ok(view.active?.finished, mission.id);
  await path({ action: 'dismiss', token: view.active.token });
  d.restart();
}

const evidence = (d: Device, id: string) =>
  d.state().unifiedLearning.evidence.find((e) => e.id === id)!;
const writing = 'writing',
  grammar = 'grammar_production';
const dimensions = (targets?: ReadonlyArray<{ dimension: string }>) =>
  targets?.map((t) => t.dimension);

async function atTask(name: string, initial = pack) {
  const d = device(initial);
  const item = task(name);

  await play(
    d,
    missions.find((m) => m.steps.includes(item))!,
    'study',
    0,
    false,
    item.id,
  );
  const token = (await d.study()).active!.token;
  const mastery = (dimension: typeof writing | typeof grammar) =>
    getUnifiedMastery(d.state().unifiedLearning, item.exercise.skillId, dimension);
  const review = (dimension: typeof writing | typeof grammar, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?chapter=cairo&source=unified&target=' +
        encodeURIComponent(dimension + ':' + item.exercise.skillId),
      op,
    );
  const attempt = async (text: string) => {
    const view = await d.study({ action: 'answer', token, answer: { text } });
    const receipt = evidence(d, token);
    assert.equal(receipt.outcome, view.active?.result?.outcome);
    assert.equal(receipt.error, view.active?.result?.errorType);
    await d.study({ action: 'answer', token, answer: { text } });
    assert.deepEqual(
      d.state().unifiedLearning.evidence.filter((e) => e.id === token),
      [receipt],
    );
    return receipt;
  };
  return { d, token, mastery, review, attempt };
}

const def = story.chapter.briefing!;
test('Old notice, unknown needs, both routes and changed visitor profiles / Aviso anterior, datos pendientes y rutas', () => {
  const fresh = beginBriefing(def, missions[0]);
  const original = structuredClone(def.original);
  assert.deepEqual(routeVisitor(fresh.current, false), { action: 'update' });
  assert.equal(
    evaluateBriefing(def, fresh, task('notice-listen'), { optionId: '1' }, false).state,
    undefined,
  );
  assert.deepEqual(routeVisitor(def.current), { action: 'ask' });
  for (const ramp of [true, false, undefined, false, true]) {
    const destination = routeVisitor(def.current, ramp);
    assert.deepEqual(
      destination,
      ramp === undefined
        ? { action: 'ask' }
        : ramp
          ? { action: 'route', place: 'main', minute: 840, guide: 'inside' }
          : { action: 'route', place: 'north', minute: 840 },
    );
  }
  const practice = beginBriefing(def, missions[1], undefined, true);
  assert.equal(
    evaluateBriefing(def, practice, task('route-sam'), { text: 'Sam, use the north gate.' }, true)
      .state,
    undefined,
  );
  for (const [id, name] of [
    ['sam', 'Sam'],
    ['luz', 'Luz'],
  ] as const) {
    for (const ramp of [true, false]) {
      const changed = { ...def, profiles: { ...def.profiles, [id]: { name, ramp } } };
      const revealed = {
        ...practice,
        known: { [id]: ramp },
        asked: [id, 'guide' as const],
        guide: def.guide,
      };
      const direct = (place: string) =>
        evaluateBriefing(
          changed,
          revealed,
          task('route-' + id),
          { text: name + ', use the ' + place + '.' },
          true,
        );
      const wrong = direct(ramp ? 'north gate' : 'main entrance');
      assert.equal(wrong.verdict.outcome, 'context_mismatch');
      assert.equal(wrong.state, undefined);
      const right = direct(ramp ? 'main entrance' : 'north gate');
      assert.equal(right.state?.routes[id]?.place, ramp ? 'main' : 'north');
      assert.deepEqual(dimensions(right.verdict.targets), [writing]);
    }
  }
  assert.deepEqual(fresh.original, original);
  assert.equal(original.minute, def.current.minute);
});
for (const order of [0, 1]) {
  test(
    'Story with inquiry and audience order / Orden de consultas y públicos ' + order,
    async () => {
      const d = device();
      for (const mission of missions) await play(d, mission, 'story', order, !!order);
      if (!order) {
        for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest']) {
          const levels = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
            '/v1/challenges/tracks/cairo_journey/levels?type=' + type,
          );
          assert.equal(levels.levels.length, 1);
          assert.ok(levels.levels[0].unlocked, type);
          const run = await d.engine.request<{
            question: { id: string };
            deadlineAt: number | null;
          }>('/v1/challenges/runs', {
            clientRequestId: 'cairo-run-' + type,
            trackId: 'cairo_journey',
            level: 1,
            mode: 'practice',
            type,
            relaxed: true,
          });
          assert.ok(run.question.id.startsWith('cairo-'));
          assert.equal(run.deadlineAt, null);
        }
      }
      const result = await d.story();
      const b = result.briefing!;
      assert.deepEqual(b.original, def.original);
      assert.equal(b.current!.minute, b.original.minute);
      assert.deepEqual(b.known, { sam: false, luz: true });
      assert.equal(b.routes.sam!.place, 'north');
      assert.equal(b.routes.luz!.place, 'main');
      assert.ok(
        b.relay.acknowledged && b.correction?.acknowledged && b.clarification?.acknowledged,
      );
      assert.ok(b.final?.text && b.transfer);
      assert.ok(result.stamps.cairo);
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) {
        await d.engine.request('/v1/me/import', { backup });
        d.restart();
        assert.deepEqual((await d.story()).briefing, b);
        assert.deepEqual((await d.story()).stamps, result.stamps);
      }
    },
  );
}
test('Practice entries are isolated / Prácticas independientes de la historia', async () => {
  for (const mission of missions) {
    const d = device();
    await play(d, mission, 'study', 0);
    const result = await d.study();
    assert.ok(result.briefing?.snapshot);
    if (mission !== missions[1]) assert.deepEqual(result.briefing.asked, []);
    assert.deepEqual(result.stamps, {});
    assert.equal((await d.story()).briefing, undefined);
  }
});
test('Independent review, support, confirmation and transfer / Apoyo, confirmación y transferencia', async () => {
  for (const [name, response, dimension, error] of [
    ['unless', 'Use the north gate unless you needs the ramp.', grammar, 'condition_agreement'],
    ['relay', 'Tell Jules bring the event pass.', grammar, 'reported_form'],
    ['unless', 'Use the north gate if you need the ramp.', writing, 'route_condition'],
    ['ban', "Tell Jules don't enter before check-in.", grammar, 'reported_negative'],
  ] as const) {
    const { d, attempt, mastery, review } = await atTask(name);
    const wrong = await attempt(response);
    assert.equal(wrong.error, error);
    assert.deepEqual(dimensions(wrong.targets), [dimension]);
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    assert.equal(JSON.parse(d.state().attempts[wrong.id].fingerprint).answer.text, response);
    if (name === 'unless' && dimension === grammar) {
      const retry = await d.study({ action: 'retry', token: wrong.id });
      const token = retry.active!.token;
      await d.study({
        action: 'answer',
        token,
        answer: { text: "If you don't need the ramp, use the north gate." },
      });
      assert.deepEqual(dimensions(evidence(d, token).targets), [writing]);
      assert.deepEqual(mastery(grammar).pendingErrors, [error]);
    }
    const seen = new Set([task(name).exercise.acceptedAnswers[0]]);
    for (const stage of ['guided', 'confirm', 'later']) {
      d.restart();
      if (stage === 'later') d.tick();
      const view = await review(dimension);
      const variant = task(name + (dimension === writing ? '-facts' : '') + '-' + stage);
      assert.equal(view.exerciseId, variant.id);
      const text = variant.exercise.acceptedAnswers[0];
      assert.equal(seen.has(text), false);
      seen.add(text);
      const result = await review(dimension, {
        action: 'answer',
        token: view.token,
        answer: { text },
      });
      assert.equal(result.result?.outcome, 'target', variant.id);
      const event = evidence(d, view.token);
      assert.equal(event.independent, stage !== 'guided');
      if (stage === 'later') assert.ok(event.transfer);
      assert.deepEqual(mastery(dimension).pendingErrors, stage === 'guided' ? [error] : []);
      assert.equal(
        mastery(dimension).independentSuccesses,
        stage === 'guided' ? 0 : stage === 'confirm' ? 1 : 2,
      );
      await review(dimension, { action: 'dismiss', token: view.token });
    }
  }
});
test('Previous reference remains guided / La ficha anterior conserva su alcance', async () => {
  const d = device();
  await d.study();
  const state = d.state();
  const old = parseChapterPack(read('6/cairo.json'), 'cairo');
  for (const p of [old, pack]) {
    assert.equal(chapterReferenceRevision(p), 6);
    assert.ok(
      recordChapterCardEvent(
        state.unifiedLearning,
        p,
        {
          chapterId: 'cairo',
          revision: p.revision,
          cardNumber: 1,
          id: 'card-test-' + p.revision,
          stage: 'question',
          selected: p.lesson.question.answerIndex,
        },
        Date.now(),
      ).recorded,
    );
  }
  d.restart(pack, state);
  const backup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/me/import', { backup });
  assert.deepEqual(
    d
      .state()
      .unifiedLearning.evidence.filter((e) => e.activity === 'answer')
      .map((e) => [e.materialVersion, e.independent]),
    [
      ['cairo:6', false],
      ['cairo:6', false],
    ],
  );
  assert.deepEqual((await d.story()).completed, {});
});
for (const [label, steps] of [
  [
    'source',
    [
      ...cairoChapter.missions.flatMap((m) =>
        m.steps.filter((x): x is TravelExerciseStep => x.type === 'exercise'),
      ),
      ...cairoPractice,
    ],
  ],
  ['installed', exercises],
] as const) {
  test('Contrasts / Contrastes · ' + label, () => {
    for (const { name, text, outcome, error } of cairoProbes()) {
      const s = steps.find((step) => step.id === 'cairo-' + name)!;
      const v = assessBriefing(s, { text });
      assert.deepEqual([v.outcome, v.error], [outcome, error], name + ' · ' + text);
      if (outcome === 'ungradable') assert.deepEqual(v.targets, []);
      if (outcome === 'context_mismatch' || outcome === 'communication_only')
        assert.deepEqual(dimensions(v.targets), [writing]);
      if (outcome === 'incorrect') assert.deepEqual(dimensions(v.targets), [grammar]);
    }
  });
}

test('Cairo reproducible item and contrast ledgers / Registros reproducibles de El Cairo', () => {
  execFileSync(process.execPath, [
    fileURLToPath(new URL('../../../scripts/cairo-validation.mjs', import.meta.url)),
    '--verify',
  ]);
});

test('Persisted evidence for independent submissions / Evidencia guardada por respuesta', async () => {
  const probes = cairoProbes();
  for (const name of new Set(probes.map((p) => p.name))) {
    const step = task(name);
    if (step.reviewMissionId) continue;
    const { d, token, mastery } = await atTask(name);
    const before = (await d.study()).briefing;
    const snapshot = d.state();
    for (const { text, outcome, error } of probes.filter((p) => p.name === name)) {
      d.restart(pack, snapshot);
      const view = await d.study({ action: 'answer', token, answer: { text } });
      const event = evidence(d, token);
      assert.deepEqual([event.outcome, event.error], [outcome, error], text);
      assert.equal(JSON.parse(d.state().attempts[token].fingerprint).answer.text, text);
      assert.equal(view.active?.result?.correct, outcome === 'target', text);
      if (outcome !== 'target' || !step.briefingTurn) assert.deepEqual(view.briefing, before, text);
      else assert.notDeepEqual(view.briefing, before, text);
      const expected = error
        ? step.errorTargets![error]
        : outcome === 'ungradable'
          ? []
          : outcome === 'communication_only'
            ? step.targets!.filter((t) => t.dimension === writing)
            : step.targets;
      assert.deepEqual(event.targets, expected, text);
      for (const dim of [writing, grammar] as const) {
        const old = getUnifiedMastery(snapshot.unifiedLearning, step.exercise.skillId, dim);
        const after = mastery(dim);
        if (!event.targets.some((t) => t.dimension === dim)) {
          assert.deepEqual(after, old, text);
          continue;
        }
        assert.equal(
          after.independentSuccesses - old.independentSuccesses,
          Number(outcome === 'target'),
          text,
        );
        assert.equal(
          after.communicationSuccesses - old.communicationSuccesses,
          Number(outcome === 'communication_only'),
          text,
        );
        assert.equal(after.incorrectAttempts - old.incorrectAttempts, Number(!!error), text);
        assert.deepEqual(after.pendingErrors, error ? [error] : old.pendingErrors, text);
      }
    }
  }
});
