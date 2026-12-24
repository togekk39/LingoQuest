import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { recordChapterCardEvent } from '../src/chapter-card-learning';
import { chapterReferenceRevision } from '@lingoquest/course-pack';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { type Answer } from '@lingoquest/contracts';
import { parseChapterPack } from '@lingoquest/course-pack';
import { beginFollowup, evaluateFollowup } from '../src/followup';
import { assessTimeline } from '../src/timeline-assessment';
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
import { checkGuidance } from './singapore-guidance';
import { corrections, guidanceCases } from './singapore-corrections';
import { contrasts } from './singapore-probes';
import { listeningFixture } from './listening-fixture';
const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
const reviewed = parseChapterPack(read('7/singapore.json'), 'singapore');
const pack = parseChapterPack(read('8/singapore.json'), 'singapore');
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'singapore-' + name)!;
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
      getChapterCards: async (id) => (id === 'singapore' ? active : null),
      clock: () => now,
      randomId: () => 'singapore-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=singapore&source=' + source, op);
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
  probes = false,
  overrides: Readonly<Record<string, string>> = {},
) {
  const path = d[source];
  let view = await path({ action: 'start', missionId: mission.id });
  const steps = mission.steps.slice();
  const index = steps.findIndex((s) => s.type === 'exercise' && s.followupTurn === 'onset');
  if (branch && index >= 0) steps.splice(index, 3, ...steps.slice(index, index + 3).reverse());
  for (const s of steps) {
    if (branch && s.type === 'exercise') {
      if (s.followupTurn === 'log') {
        const token = view.active!.token;
        await path({ action: 'draft', token, answer: { text: 'How long have' } });
        view = await path({ action: 'scenarioSpeaker', token, personId: 'log' });
        assert.deepEqual(view.active!.answer, {});
      }
      if (s.followupTurn === 'frequency')
        view = await path({
          action: 'scenarioSpeaker',
          token: view.active!.token,
          personId: 'frequency',
        });
      if (s.followupTurn === 'onset') assert.equal(view.active!.answer.text, 'How long have');
    }
    assert.equal(view.active?.stepId, s.id);
    if (s.id === stopAt) return;
    const token = view.active!.token;
    if (s.type === 'teach')
      for (const [i] of travelStepVocabulary(mission, s).entries())
        await path({ action: 'word', token, position: i + 1 });
    if (s.type === 'speak' && source === 'story') {
      view = await path({ action: 'speak', token, practice: branch ? 'imitated' : 'recorded' });
      assert.equal(
        d
          .state()
          .unifiedLearning.evidence.some(
            (e) => e.independent && e.targets.some((t) => t.dimension === 'speaking'),
          ),
        false,
      );
      continue;
    }
    if (s.type === 'exercise') {
      assert.equal(view.active!.prerequisiteInstruction, undefined, s.id);
      const taught = formalTeachingKeys(d.state().unifiedLearning);
      for (const ref of s.requires ?? [])
        assert.ok(taught.has(teachingReferenceKey(ref)), s.id + ' ' + ref.id);
      if (probes && s.exercise.timelineEnglish) {
        const snapshot = d.state();
        for (const { name, text, outcome, error } of contrasts().filter(
          (row) => 'singapore-' + row.name === s.id,
        )) {
          d.restart(pack, snapshot);
          const result = await path({ action: 'answer', token, answer: { text } });
          const receipt = evidence(d, token);
          assert.deepEqual([receipt.outcome, receipt.error], [outcome, error], name + ' ' + text);
          assert.equal(JSON.parse(d.state().attempts[token].fingerprint).answer.text, text);
          const expected: string[] | undefined =
            outcome === 'target'
              ? dimensions(s.targets)
              : outcome === 'incorrect'
                ? [grammar]
                : outcome === 'ungradable'
                  ? []
                  : [writing];
          assert.deepEqual(dimensions(receipt.targets), expected, text);
          assert.equal(result.active?.result?.correct, outcome === 'target', text);
          if (!s.followupTurn || outcome !== 'target')
            assert.deepEqual(result.followup, view.followup, text);
          else assert.equal(result.followup?.history.at(-1)?.text, text);
        }
        d.restart(pack, snapshot);
      }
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
        await path({ ...d.voice.travel('singapore', s, token + '-cancelled'), token });
        await blocked();
        if (help) {
          await path({ action: 'listenWithHelp', token });
          const playback = d.voice.complete(
            { ...travelListeningItem('singapore', s.id, s.audio), attemptScope: token },
            0.75,
          );
          await path({ action: 'listened', token, playback });
        } else await path(d.voice.travel('singapore', s, token));
      }
      {
        const answer: Answer = e.correctOptionId
          ? { optionId: e.correctOptionId }
          : { text: overrides[s.id] ?? e.acceptedAnswers[0] };
        if (s.followupTurn === 'message') {
          await path({ action: 'draft', token, answer });
          const backup = await d.engine.request('/v1/me/export');
          await d.engine.request('/v1/me', undefined, 'DELETE');
          await d.engine.request('/v1/me/import', { backup });
          await d.engine.request('/v1/me/import', { backup });
          d.restart();
          assert.deepEqual((await path()).active?.answer, answer);
          assert.deepEqual((await path()).followup, view.followup);
        }
        if (overrides[s.id] && (s.followupTurn === 'condition' || s.followupTurn === 'sample')) {
          const study = source === 'study';
          const f = view.followup!;
          assert.equal(
            evaluateFollowup(def, f, { ...s, storyReply: undefined }, answer, study).state,
            undefined,
          );
          for (const next of s.followupTurn === 'condition' ? ['inform', 'message'] : ['ticket']) {
            const future = { text: overrides['singapore-' + next] };
            assert.equal(evaluateFollowup(def, f, task(next), future, study).state, undefined);
          }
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
        if (overrides[s.id]) {
          const [turn, text, targetId, production] = corrections.find(
            ([name, response]) => 'singapore-' + name === s.id && response === answer.text,
          )!;
          assert.equal(event.independent, true);
          assert.equal(event.error, undefined);
          assert.deepEqual(
            event.targets,
            (production ? [writing, grammar] : [writing]).map((dimension) => ({
              targetId,
              dimension,
            })),
          );
          assert.equal(JSON.parse(d.state().attempts[token].fingerprint).answer.text, text);
          for (const dimension of [writing, grammar] as const)
            assert.deepEqual(
              getUnifiedMastery(d.state().unifiedLearning, targetId, dimension).pendingErrors,
              [],
            );
          const last = view.followup!.history.at(-1)!;
          assert.equal(last.turn, turn);
          assert.equal(last.text, text);
          if (turn === 'condition') {
            assert.equal(view.followup!.speaker, 'Aisha');
            assert.equal(
              last.reply,
              'Yes. Call the front desk if the notes are missing. Ask for me when you arrive.',
            );
          }
          if (turn === 'sample') {
            assert.equal(view.followup!.speaker, 'Sam');
            assert.equal(last.reply, 'Support says yes. Can you confirm the handover in writing?');
          }
          d.restart();
          assert.deepEqual((await path()).followup, view.followup);
          assert.deepEqual(evidence(d, token), event);
        }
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
        const saved = totals(d);
        await path({ action: 'answer', token, answer });
        assert.deepEqual(events(), [event]);
        assert.deepEqual(totals(d), saved);
        if (s.followupTurn) {
          const next = view.followup!;
          assert.equal(next.history.at(-1)?.turn, s.followupTurn);
          assert.equal(evaluateFollowup(def, next, s, answer, source === 'study').state, undefined);
          if (s.storyReply)
            assert.equal(travelStoryReply(s, view.active!)?.line.en, s.storyReply.line.en);
          if (s.followupTurn === 'log') assert.equal(next.continuous, 'unknown');
          if (s.followupTurn === 'clarify') assert.equal(next.continuous, 'no');
          if (s.followupTurn === 'relay') assert.equal(next.callIfMissing, 'unknown');
          if (s.followupTurn === 'condition') assert.equal(next.callIfMissing, 'yes');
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
      '/v1/reviews/quick?chapter=singapore&source=unified&target=' +
        encodeURIComponent(dimension + ':' + item.exercise.skillId),
      op,
    );
  const attempt = async (text: string) => {
    const view = await d.study({ action: 'answer', token, answer: { text } });
    const receipt = evidence(d, token);
    assert.equal(receipt.outcome, view.active?.result?.outcome);
    assert.equal(receipt.error, view.active?.result?.errorType);
    const saved = totals(d);
    await d.study({ action: 'answer', token, answer: { text } });
    assert.deepEqual(totals(d), saved);
    assert.deepEqual(
      d.state().unifiedLearning.evidence.filter((e) => e.id === token),
      [receipt],
    );
    return receipt;
  };
  return { d, token, mastery, review, attempt };
}

function totals(d: Device) {
  const state = d.state();
  const chapter = state.chapterProgress?.singapore;
  return {
    xp: state.xp,
    stamps: chapter?.travel.stamps,
    completed: chapter?.travel.completed,
    followup: chapter?.travel.followup,
    study: chapter?.study?.followup,
    inventory: chapter?.story?.inventory,
    events: chapter?.story?.events,
    receipts: state.unifiedLearning.evidence.length,
  };
}

const def = story.chapter.followup!;
for (const order of [0, 1])
  test(
    'Offline Story and inquiry order / Historia sin conexión y orden de consultas ' + order,
    async () => {
      const d = device();
      const locked = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
        '/v1/challenges/tracks/singapore_journey/levels?type=grammar_rush',
      );
      assert.equal(locked.levels[0].unlocked, false);
      for (const m of missions) await play(d, m, 'story', order, !!order, undefined, !order);
      if (!order) {
        for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest']) {
          const levels = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
            '/v1/challenges/tracks/singapore_journey/levels?type=' + type,
          );
          assert.equal(levels.levels.length, 1);
          assert.ok(levels.levels[0].unlocked, type);
          const run = await d.engine.request<{
            question: { id: string };
            deadlineAt: number | null;
          }>('/v1/challenges/runs', {
            clientRequestId: 'singapore-run-' + type,
            trackId: 'singapore_journey',
            level: 1,
            mode: 'practice',
            type,
            relaxed: true,
          });
          assert.ok(run.question.id.startsWith('singapore-'));
          assert.equal(run.deadlineAt, null);
        }
      }
      const journey = await d.story(),
        state = journey.followup!;
      assert.equal(state.transfer, task('ticket').exercise.acceptedAnswers[0]);
      assert.equal(state.confirmation, task('message').exercise.acceptedAnswers[0]);
      assert.equal(state.history.length, core.filter((s) => s.followupTurn).length);
      assert.deepEqual(
        state.history.slice(6, 9).map((h) => h.turn),
        order ? ['log', 'frequency', 'onset'] : ['onset', 'frequency', 'log'],
      );
      assert.equal(state.original?.place, 'front desk');
      assert.equal(state.current?.place, 'east desk');
      assert.equal(state.collection?.place, 'studio');
      assert.equal(state.sampleOptional, 'no');
      assert.ok(journey.stamps.singapore);
      const unchanged = totals(d);
      await d.story({ action: 'start', missionId: missions[0].id });
      assert.deepEqual(totals(d), unchanged);
      const duration = () =>
        getUnifiedMastery(d.state().unifiedLearning, 'lq-singapore-followup.duration', grammar);
      assert.equal(duration().transferSuccesses, 1);
      assert.equal(duration().delayedSuccesses, 0);
      if (!order) {
        d.tick();
        const endpoint =
          '/v1/reviews/quick?chapter=singapore&source=unified&target=grammar_production%3Alq-singapore-followup.duration';
        const review = await d.engine.request<QuickReviewState>(endpoint);
        const fresh = exercises.find((s) => s.id === review.exerciseId)!;
        assert.ok(fresh.reviewMissionId);
        await d.engine.request(endpoint, {
          action: 'answer',
          token: review.token,
          answer: { text: fresh.exercise.acceptedAnswers[0] },
        });
        d.restart();
        assert.equal(duration().delayedSuccesses, 1);
        assert.equal(duration().retention, 'verified');
      }
      assert.equal(d.state().chapterProgress?.tokyo, undefined);
      const events = d
        .state()
        .unifiedLearning.evidence.filter((e) => e.activity === 'answer' && e.source === 'story');
      assert.ok(
        events.some((e) => e.independent && e.targets.some((t) => t.dimension === 'reading')),
      );
      assert.equal(
        events.filter((e) => e.independent && e.targets.some((t) => t.dimension === 'listening'))
          .length,
        order ? 0 : 6,
      );
      assert.ok(
        getUnifiedMastery(d.state().unifiedLearning, 'lq-singapore-followup.duration', grammar)
          .independentSuccesses >= 1,
      );
    },
  );
test('Direct entries and snapshots / Entradas directas y casos de práctica', async () => {
  const d = device();
  for (const m of [...missions].reverse()) {
    await play(d, m, 'study', 0, false, undefined, true);
    assert.equal((await d.story()).followup, undefined);
    assert.deepEqual((await d.story()).completed, {});
  }
  assert.equal(d.state().chapterProgress?.singapore.story, undefined);
});
test('Unseen facts, missing reply and stale tasks / Datos sin confirmar y tareas desactualizadas', () => {
  const fresh = beginFollowup(def, missions[0]);
  for (const s of core.filter((s) => s.followupTurn && s.followupTurn !== 'howLong')) {
    const result = evaluateFollowup(def, fresh, s, { text: s.exercise.acceptedAnswers[0] }, false);
    assert.deepEqual(result.verdict.targets, [], s.id);
    assert.equal(result.state, undefined);
  }
  let state = beginFollowup(def, missions[3], undefined, true);
  for (const s of core.filter((s) => s.followupTurn && missions[3].steps.includes(s))) {
    const answer = { text: s.exercise.acceptedAnswers[0], optionId: s.exercise.correctOptionId };
    if (s.followupTurn === 'condition') {
      assert.equal(
        evaluateFollowup(def, state, { ...s, storyReply: undefined }, answer, true).state,
        undefined,
      );
      assert.equal(
        evaluateFollowup(
          def,
          state,
          task('inform'),
          { text: 'Call the front desk if the notes are missing.' },
          true,
        ).state,
        undefined,
      );
      assert.equal(
        evaluateFollowup(def, state, s, { text: 'Is that right?' }, true).state,
        undefined,
      );
    }
    state = evaluateFollowup(def, state, s, answer, true).state!;
    assert.ok(state, s.id);
  }
});
test('Independent review, support, confirmation and transfer / Apoyo, confirmación y transferencia', async () => {
  for (const [name, response, dimension, error] of [
    ['quote', "I've had a sore throat since two days.", grammar, 'since_for'],
    ['activity', 'I have been cough for two days.', grammar, 'progressive_ing'],
    [
      'condition',
      'Should I to call the front desk if the notes are missing?',
      grammar,
      'checkback_order',
    ],
    ['correct', 'Check in at the front desk.', writing, 'followup_update'],
    [
      'check',
      'Should I bring my recording sample to the east desk on Friday morning?',
      writing,
      'followup_material',
    ],
    [
      'sample',
      'Should I upload the ticket if the file is too large?',
      writing,
      'followup_material',
    ],
    ['fault', 'The camera have had a problem since Monday.', grammar, 'perfect_agreement'],
    [
      'entry',
      'It started on Wednesday. Noah has had a headache for two days.',
      writing,
      'timeline_time',
    ],
  ] as const) {
    const { d, attempt, mastery, review } = await atTask(name);
    const wrong = await attempt(response);
    assert.equal(wrong.error, error);
    assert.deepEqual(dimensions(wrong.targets), [dimension]);
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    assert.equal(JSON.parse(d.state().attempts[wrong.id].fingerprint).answer.text, response);
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
    d.restart();
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    const seen = new Set([task(name).exercise.acceptedAnswers[0]]);
    for (const stage of ['guided', 'confirm', 'later']) {
      d.restart();
      if (stage === 'later') d.tick();
      const view = await review(dimension);
      const variant = task(name + '-' + stage);
      assert.equal(view.exerciseId, variant.id);
      const repairs: Record<string, string> = {
        'check-guided': 'Should I bring my pass to the front desk on Tuesday morning?',
        'check-confirm': 'On Wednesday morning, should Noah take his ticket to the west desk?',
        'check-later': 'Should I bring my symptom notes to the support desk on Saturday morning?',
        'sample-guided': 'If the recording is too large, should I upload the file?',
        'sample-confirm': 'Should I upload the recording sample if the file is too large?',
        'sample-later': 'Just to check, should I upload the file if the recording is too large?',
        'condition-later': 'If his symptom notes are missing, should I call the west desk?',
        'condition-guided': 'If the pass is missing, should I call the front desk?',
        'fault-later': 'The cameras have had a problem since Tuesday.',
        'entry-later': 'Ben has had a sore throat for four days. It started on Monday.',
      };
      const text = repairs[name + '-' + stage] ?? variant.exercise.acceptedAnswers[0];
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
test('Independent grading fixtures / Casos de evaluación independientes', () => {
  for (const { name, text, outcome, error } of contrasts()) {
    const s = task(name);
    assert.ok(s, name);
    const verdict = assessTimeline(s, { text });
    assert.deepEqual(
      [verdict.outcome, verdict.error],
      [outcome, error],
      name + ' ' + text + ' ' + JSON.stringify(verdict),
    );
    const expected =
      outcome === 'ungradable'
        ? []
        : outcome === 'target'
          ? dimensions(s.targets)
          : outcome === 'incorrect'
            ? [grammar]
            : [writing];
    assert.deepEqual(dimensions(verdict.targets), expected, name + ' ' + text);
  }
});
test('Previous reference remains guided / La ficha anterior conserva su alcance', async () => {
  const d = device();
  await d.study();
  const state = d.state();
  const old = parseChapterPack(read('6/singapore.json'), 'singapore');
  for (const p of [old, reviewed, pack]) {
    assert.equal(chapterReferenceRevision(p), 6);
    assert.ok(
      recordChapterCardEvent(
        state.unifiedLearning,
        p,
        {
          chapterId: 'singapore',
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
      ['singapore:6', false],
      ['singapore:6', false],
      ['singapore:6', false],
    ],
  );
  assert.deepEqual((await d.story()).completed, {});
});

test('No invented production or progress / Sin inventar dominio ni avance', async () => {
  for (const [name, text, outcome] of [
    ['activity', "I've coughed several times recently.", 'communication_only'],
    ['quote', "I've had a sore throat since Friday.", 'context_mismatch'],
    ['check', 'Could you confirm whether I need to bring the notes?', 'communication_only'],
    ['condition', 'Nothing in my bag.', 'ungradable'],
  ] as const) {
    const { d, attempt, mastery, token } = await atTask(name);
    const before = (await d.study()).followup;
    const receipt = await attempt(text);
    assert.equal(receipt.outcome, outcome);
    assert.deepEqual(dimensions(receipt.targets), outcome === 'ungradable' ? [] : [writing]);
    assert.equal(mastery(grammar).independentSuccesses, 0);
    assert.deepEqual(mastery(grammar).pendingErrors, []);
    d.restart();
    const after = await d.study({ action: 'advance', token });
    assert.deepEqual(after.followup, before);
    assert.equal(after.active?.stepId, task(name).id);
    assert.equal((await d.story()).followup, undefined);
  }
});

test('Published audit and review ledgers / Auditoría publicada y registros de repaso', () => {
  execFileSync(process.execPath, [
    '--import',
    'tsx',
    fileURLToPath(new URL('../../../scripts/singapore-validation.ts', import.meta.url)),
    '--verify',
  ]);
});

for (const order of [0, 1])
  test(
    'Expanded submissions survive restart and restore / Respuestas completas y restauración ' +
      order,
    async () => {
      const overrides = Object.fromEntries(
        corrections
          .filter((_, i) => i < 6 || i % 2 === order)
          .map(([turn, text]) => ['singapore-' + turn, text]),
      );
      for (const source of ['story', 'study'] as const) {
        const d = device();
        for (const mission of missions)
          await play(d, mission, source, order, false, undefined, false, overrides);
        const before = totals(d),
          ledger = d.state().unifiedLearning;
        const backup = await d.engine.request('/v1/me/export');
        for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
        d.restart();
        const journey = await d.story();
        assert.deepEqual(d.state().unifiedLearning, ledger);
        assert.deepEqual(totals(d), before);
        if (source === 'study') {
          assert.equal(journey.followup, undefined);
          assert.deepEqual(journey.completed, {});
          assert.equal(journey.stamps.singapore, undefined);
        } else {
          const f = journey.followup!;
          assert.equal(f.original?.place, 'front desk');
          assert.equal(f.current?.place, 'east desk');
          assert.equal(f.collection?.place, 'studio');
          assert.equal(f.callIfMissing, 'yes');
          assert.equal(f.sampleOptional, 'no');
          assert.equal(f.informed, true);
          assert.equal(f.confirmation, overrides['singapore-message']);
          assert.equal(f.transfer, overrides['singapore-ticket']);
          assert.ok(journey.stamps.singapore);
          assert.equal(Object.keys(journey.completed).length, 5);
        }
      }
    },
  );

type Frozen = {
  event: OfflineState['unifiedLearning']['evidence'][number];
  attempt: OfflineState['attempts'][string];
};
const original: Frozen[] = JSON.parse(
  readFileSync(new URL('./singapore-core7.json', import.meta.url), 'utf8'),
);

test('Core 7 receipts and assisted retry / Registros del núcleo 7 y reintento con apoyo', async () => {
  assert.equal(original.length, corrections.length);
  for (const [i, { event, attempt: stored }] of original.entries()) {
    const [name, text] = corrections[i];
    const { d, attempt, token, mastery } = await atTask(name, reviewed);
    const residual = await attempt(text);
    assert.equal(residual.outcome, 'ungradable');
    assert.equal(residual.error, undefined);
    const old = d.state();
    assert.equal(event.id, token);
    assert.equal(stored.fingerprint, old.attempts[token].fingerprint);
    // Replay the two historical records verbatim, including the Core 7 diagnostic.
    // Reproduce los dos registros originales con el diagnóstico del núcleo 7.
    old.attempts[token] = stored;
    old.unifiedLearning.evidence[old.unifiedLearning.evidence.findIndex((e) => e.id === token)] =
      event;
    const active = old.chapterProgress!.singapore.study!.active!;
    active.result = stored.result;
    assert.equal(active.answer.text, text);
    if (i === 0) {
      const ambiguous = structuredClone(old);
      ambiguous.attempts[token].fingerprint = ambiguous.attempts[token].fingerprint.replace(
        token,
        token + '-other',
      );
      d.restart(pack, ambiguous);
      await d.study();
      assert.deepEqual(evidence(d, token), event);
    }
    d.restart(reviewed, old);
    const backup = await d.engine.request('/v1/me/export');
    const before = totals(d);
    assert.deepEqual(evidence(d, token), event);
    d.restart(pack);
    const next = await d.study();
    const migrated = d.state();
    for (let j = 0; j < 2; j++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(d.state().unifiedLearning, migrated.unifiedLearning);
      assert.deepEqual(d.state().attempts[token], stored);
      assert.deepEqual(totals(d), before);
      assert.deepEqual((await d.study()).active, next.active);
    }
    const receipt = evidence(d, token);
    assert.deepEqual(mastery(writing).pendingErrors, []);
    assert.equal(mastery(writing).independentSuccesses, 0);
    assert.equal((await d.story()).followup, undefined);
    if (i < 5) {
      assert.equal(receipt.languageOutcome, 'ungradable');
      assert.deepEqual(receipt.previousIdentity, {
        targets: event.targets,
        error: event.error,
        errors: event.errors,
      });
      assert.deepEqual(receipt.targets, []);
      assert.equal(receipt.error, undefined);
      assert.equal(next.active?.retry, true);
      assert.equal(next.active?.answer.text, text);
      assert.equal(next.active?.result, undefined);
      const retry = next.active!.token;
      assert.notEqual(retry, token);
      const accepted = await d.study({ action: 'answer', token: retry, answer: { text } });
      assert.equal(accepted.active?.result?.outcome, 'target');
      assert.equal(accepted.followup?.history.at(-1)?.text, text);
      assert.equal(evidence(d, retry).independent, false);
      const restored = await d.engine.request('/v1/me/export');
      await d.engine.request('/v1/me/import', { backup: restored });
      assert.deepEqual(evidence(d, token), receipt);
    } else assert.deepEqual(receipt, event);
  }
});

test('Real errors and previous Story survive upgrade / Errores reales e Historia anterior', async () => {
  const { d, attempt, token, mastery } = await atTask('sample', reviewed);
  const wrong = await attempt('Should I upload the ticket if the file is too large?');
  assert.equal(wrong.error, 'followup_material');
  const previous = await d.engine.request('/v1/me/export');
  d.restart(pack);
  for (let j = 0; j < 2; j++) await d.engine.request('/v1/me/import', { backup: previous });
  await d.study();
  assert.deepEqual(evidence(d, token), wrong);
  assert.deepEqual(mastery(writing).pendingErrors, ['followup_material']);
  const old = device(reviewed);
  for (const m of reviewed.story!.chapter.missions as unknown as TravelMission[])
    await play(old, m, 'story', 1);
  const backup = await old.engine.request('/v1/me/export');
  const before = totals(old),
    ledger = old.state().unifiedLearning;
  assert.ok(before.stamps?.singapore);
  old.restart(pack);
  for (let j = 0; j < 2; j++) {
    await old.engine.request('/v1/me/import', { backup });
    await old.story();
    assert.deepEqual(totals(old), before);
    assert.deepEqual(old.state().unifiedLearning, ledger);
  }
});

test('Guidance follows the current scenario / Las pistas corresponden al caso actual', () => {
  checkGuidance(exercises);
  for (const [name, , text, wrong, error] of guidanceCases) {
    const step = task(name);
    assert.equal(assessTimeline(step, { text }).outcome, 'target');
    assert.equal(assessTimeline(step, { text: wrong }).error, error);
    const stale = task(name.replace('-later', ''));
    assert.throws(() =>
      checkGuidance([
        {
          ...step,
          hint: stale.hint,
          exercise: {
            ...step.exercise,
            feedbackEs: stale.exercise.feedbackEs,
            communicationOnly: stale.exercise.communicationOnly,
          },
        },
      ]),
    );
  }
});
