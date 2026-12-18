import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { assessRisk } from '../src/risk-assessment';
import {
  beginRisk,
  evaluateRisk,
  riskNotebook,
  riskChoices,
  currentRiskSources,
} from '../src/risk';
import { parseChapterPack } from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  travelStoryReply,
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
import { listeningFixture } from './listening-fixture';
const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;

const pack = parseChapterPack(read('20/australia.json'), 'australia');
const sources = pack.story!.chapter.riskSources!;
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'sydney-' + name)!;
const day = 86400000;
function device(initial = pack) {
  let active = initial,
    seq = 0,
    now = Date.UTC(2026, 11, 13, 9, 10),
    saved: string;
  const voice = listeningFixture(() => (active.revision === 20 ? 3 : 2));
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      getChapterCards: async (id) => (id === 'australia' ? active : null),
      clock: () => now,
      randomId: () => 'sydney-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=australia&source=' + source, op);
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
  m: TravelMission,
  source: 'story' | 'study',
  reverse = false,
  stopAt?: string,
) {
  const path = d[source];
  let view = await path({ action: 'start', missionId: m.id });
  const steps = m.steps.slice();
  const pos = steps.findIndex((s) => s.type === 'exercise' && s.riskTurn === 'map');
  if (reverse && pos >= 0) steps.splice(pos, 2, ...steps.slice(pos, pos + 2).reverse());
  for (const s of steps) {
    if (reverse && s.type === 'exercise' && s.riskTurn === 'needs')
      view = await path({
        action: 'scenarioSpeaker',
        token: view.active!.token,
        personId: 'needs',
      });

    assert.equal(view.active?.stepId, s.id);
    if (s.id === stopAt) return;
    const token = view.active!.token;
    if (s.type === 'teach')
      for (const [i] of travelStepVocabulary(m, s).entries())
        await path({ action: 'word', token, position: i + 1 });
    if (s.type === 'speak') {
      view = await path({ action: 'speak', token, practice: 'imitated' });
      continue;
    }
    if (s.type === 'exercise') {
      assert.equal(view.active!.prerequisiteInstruction, undefined, s.id);
      const taught = formalTeachingKeys(d.state().unifiedLearning);
      for (const ref of s.requires ?? [])
        assert.ok(taught.has(teachingReferenceKey(ref)), s.id + ' ' + ref.id);
      const e = s.exercise;
      if (s.audio) {
        const denied = await path({
          action: 'answer',
          token,
          answer: { optionId: e.correctOptionId },
        });
        assert.equal(denied.active?.result, undefined);
        if (reverse) await path({ action: 'transcript', token });
        else await path(d.voice.travel('australia', s, token));
      }
      const index = reverse
        ? ((
            {
              propose: 1,
              dispatch: 2,
              revise: 1,
              defend: 2,
              notify: 2,
              move: 1,
              objection: 1,
              amend: 1,
              announce: 1,
            } as Record<string, number>
          )[s.riskTurn ?? ''] ?? 0)
        : 0;
      const answer = e.options
        ? { optionId: e.correctOptionId }
        : { text: e.acceptedAnswers[index] };
      if (s.id === 'sydney-decision-journal-free') {
        answer.text =
          'A typed note.  Sam’s voice…\n\n' + answer.text + '\n\nNew lines\nremain.\tEven a tab.';
        await path({ action: 'draft', token, answer });
        const backup = await d.engine.request('/v1/me/export');
        for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
        d.restart();
        assert.deepEqual((await path()).active?.answer, answer);
      }
      view = await path({ action: 'answer', token, answer });
      assert.equal(
        view.active?.result?.outcome,
        e.ungradable ? 'ungradable' : 'target',
        s.id + JSON.stringify(view.active?.result),
      );
      const events = () => d.state().unifiedLearning.evidence.filter((e) => e.id === token);
      const [event] = events();
      assert.equal(event.source, source);
      assert.ok(event.targets.every((t) => t.dimension !== 'speaking'));
      if (s.audio) assert.equal(event.independent, !reverse);
      if (e.ungradable) {
        assert.equal(view.risk!.writing[s.id], answer.text);
        assert.equal(event.outcome, 'ungradable');
      }
      if (s.riskTurn) {
        assert.equal(view.risk?.history.at(-1)?.turn, s.riskTurn);
        if (s.storyReplies || ['defend', 'notify', 'objection', 'announce'].includes(s.riskTurn))
          assert.equal(view.active?.result?.acceptedAnswer, e.acceptedAnswers[index]);
        assert.deepEqual(event.targets, s.targets);
        assert.equal(
          evaluateRisk(view.risk, sources, s, answer, source === 'study').state,
          undefined,
        );
        if (s.storyReply || s.storyReplies)
          assert.equal(
            travelStoryReply(s, view.active!)?.line.en,
            view.risk?.history.at(-1)?.reply,
          );
      }
      await path({ action: 'answer', token, answer });
      assert.deepEqual(events(), [event]);
    }
    view = await path({ action: 'advance', token });
  }
  assert.ok(view.active?.finished, m.id);
  await path({ action: 'dismiss', token: view.active.token });
  d.restart();
}
for (const reverse of [false, true])
  test(
    'Sydney saved itinerary, oral self-check, multi-paragraph drafts and repeat submission ' +
      reverse,
    async () => {
      const d = device();
      for (const m of missions) await play(d, m, 'story', reverse);
      const trip = await d.story(),
        risk = trip.risk!;
      assert.equal(risk.invitation, true);
      assert.equal(risk.history.length, core.filter((s) => s.riskTurn).length);
      assert.deepEqual(
        risk.history.filter((h) => h.turn === 'map' || h.turn === 'needs').map((h) => h.turn),
        reverse ? ['needs', 'map'] : ['map', 'needs'],
      );
      assert.equal(risk.agreed, reverse ? 'postpone' : 'ferry');
      assert.equal(risk.eventFinal, reverse ? 'postpone' : 'library');
      assert.equal(risk.service, reverse ? 'suspended' : 'running');
      assert.equal(risk.invalidated, reverse ? 'shelter' : undefined);
      assert.ok(risk.handover && risk.defense && risk.trigger && risk.objection);
      assert.ok(trip.stamps.australia);
      assert.equal(d.state().chapterProgress?.['new-zealand'], undefined);
      assert.equal(d.state().chapterProgress?.australia?.bandExit, undefined);
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      assert.deepEqual((await d.story()).risk, risk);
      if (!reverse)
        for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest']) {
          const result = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
            '/v1/challenges/tracks/sydney_journey/levels?type=' + type,
          );
          assert.equal(result.levels[0].unlocked, true, type);
        }
    },
  );
test('Direct Study works in reverse chapter order and cannot reveal Story sources', async () => {
  const d = device();
  for (const m of missions.slice().reverse()) await play(d, m, 'study');
  assert.equal((await d.story()).risk, undefined);
  assert.equal((await d.story()).stamps.australia, undefined);
});
test('Reviewed Sydney models, compatible forms and extra contradictions', () => {
  for (const s of exercises.filter((s) => s.exercise.projectEnglish)) {
    for (const text of s.exercise.acceptedAnswers) {
      assert.equal(assessRisk(s, { text }).outcome, 'target', s.id + ' ' + text);
      assert.notEqual(
        assessRisk(s, { text: text + ' The whole trail is open.' }).outcome,
        'target',
        s.id,
      );
    }
    for (const text of s.exercise.communicationOnly?.answers ?? [])
      assert.equal(assessRisk(s, { text }).outcome, 'communication_only', s.id + ' ' + text);
  }
});
for (const [name, wrong, error, dimension] of [
  [
    'first',
    "If the ferry will be suspended, we'll postpone the outing.",
    'risk_first',
    'grammar_production',
  ],
  ['unknown', 'The ferry is definitely running.', 'risk_inference', 'writing'],
  [
    'although',
    'Although the sheltered trail is open, but the group is tired.',
    'risk_double',
    'grammar_production',
  ],
  ['closure', 'The exposed section might be closed.', 'risk_probability', 'writing'],
] as const)
  test(
    'Sydney Study, guided repair, confirmation and transfer ' + name + ' ' + dimension,
    async () => {
      const d = device(),
        item = task(name);
      await play(
        d,
        missions.find((m) => m.steps.includes(item))!,
        'study',
        false,
        item.id,
      );
      const token = (await d.study()).active!.token;
      await d.study({ action: 'answer', token, answer: { text: wrong } });
      const target = item.exercise.skillId;
      const mastery = () => getUnifiedMastery(d.state().unifiedLearning, target, dimension);
      assert.deepEqual(mastery().pendingErrors, [error]);
      assert.equal(JSON.parse(d.state().attempts[token].fingerprint).answer.text, wrong);
      const backup = await d.engine.request('/v1/me/export');
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      assert.equal((await d.story()).risk, undefined);
      const url =
        '/v1/reviews/quick?chapter=australia&source=unified&target=' +
        encodeURIComponent(dimension + ':' + target);
      for (const stage of ['guided', 'confirm', 'later']) {
        if (stage === 'later') d.tick();
        const v = await d.engine.request<QuickReviewState>(url);
        const variant = task(name + '-' + stage);
        assert.equal(v.exerciseId, variant.id);
        let text = variant.exercise.acceptedAnswers[0];
        if (name === 'first')
          text =
            "We'll put off the " +
            { guided: 'trip', confirm: 'walk', later: 'workshop' }[stage] +
            ' if the ' +
            { guided: 'bus', confirm: 'train', later: 'lift' }[stage] +
            ' isn’t running.';
        await d.engine.request(url, {
          action: 'answer',
          token: v.token,
          answer: { text },
        });
        const receipt = d.state().unifiedLearning.evidence.find((e) => e.id === v.token)!;
        assert.equal(receipt.outcome, 'target');
        assert.equal(receipt.independent, stage !== 'guided');
        assert.deepEqual(receipt.targets, variant.targets);
        await d.engine.request(url, { action: 'dismiss', token: v.token });
        d.restart();
        assert.deepEqual(mastery().pendingErrors, stage === 'guided' ? [error] : []);
      }
      assert.equal(mastery().independentSuccesses, 2);
    },
  );

test('Authority, issue time, effective time and local scope constrain the notebook', () => {
  const current = (at: string, notes = sources) =>
    currentRiskSources(notes, '2042-05-16T' + at).map((s) => s.id);
  assert.ok(current('08:55').includes('path'));
  assert.ok(!current('08:55').includes('detour'));
  assert.ok(!current('09:00').includes('path'));
  for (const id of ['barrier', 'open', 'breeze', 'rain', 'gusts', 'clear', 'detour'])
    assert.ok(current('12:00').includes(id));
  for (const patch of [
    { topic: 'wind' as const },
    { place: 'Otro sitio' },
    { type: 'impression' as const },
    { author: 'Sam' },
    { scope: 'Otro acceso' },
  ]) {
    const changed = sources.map((s) => (s.id === 'detour' ? { ...s, ...patch } : s));
    assert.ok(current('09:00', changed).includes('path'));
  }
  const event = currentRiskSources(sources, '2042-05-17T14:00').map((s) => s.id);
  for (const id of ['single', 'library', 'verified', 'guests', 'court', 'together'])
    assert.ok(event.includes(id));
  for (const id of ['room', 'ramp', 'pending', 'check']) assert.ok(!event.includes(id));
});
test('A question cannot establish operation or bypass the reply, and a change invalidates a proposal', () => {
  for (const [index, service] of ['running', 'suspended', 'unknown'].entries()) {
    let state = beginRisk(missions[0]);
    for (const step of core) {
      if (!step.riskTurn) continue;
      const { exercise: ex, riskTurn: t } = step;
      const advance = (choice = 0) =>
        evaluateRisk(
          state,
          sources,
          step,
          ex.options ? { optionId: ex.correctOptionId } : { text: ex.acceptedAnswers[choice] },
          false,
        );
      const attempt = advance(t === 'dispatch' ? 2 * index : t === 'revise' && index ? 1 : 0);
      if (t === 'revise') {
        if (index) {
          assert.equal(state.invalidated, 'ferry');
          assert.equal(advance().verdict.error, index === 1 ? 'risk_superseded' : 'risk_inference');
          assert.equal(advance().state, undefined);
        }
        assert.equal(advance(1).state?.revised, 'postpone');
      }
      assert.ok(attempt.state, t);
      state = attempt.state;
      const visible = riskNotebook(state, sources);
      if (t === 'propose') {
        assert.equal(state.proposed, 'ferry');
        assert.deepEqual(riskChoices(state, sources), { canWalk: true, canSail: false });
        const dispatch = task('dispatch');
        assert.equal(
          evaluateRisk(
            state,
            sources,
            dispatch,
            { text: dispatch.exercise.acceptedAnswers[0] },
            false,
          ).state,
          undefined,
        );
      }
      if (t === 'request') {
        assert.equal(state.service, 'unknown');
        assert.ok(visible.every((s) => s.turn !== 'dispatch'));
      }
      if (t === 'dispatch') {
        assert.equal(state.service, service);
        assert.equal(visible.filter((s) => s.turn === 'dispatch').length, 1);
        assert.equal(advance(4).state, undefined);
      }
      if (t === 'brief')
        assert.deepEqual(riskChoices(state, sources), { canWalk: false, canSail: index === 0 });
      if (t === 'revise') break;
    }
  }
});
test('An older reference cannot issue a new stamp or an initial review success', async () => {
  const old = parseChapterPack(read('19/australia.json'), 'australia');
  const d = device(old);
  await d.engine.request('/v1/me/export');
  d.restart(pack);
  const view = await d.story();
  assert.equal(view.risk, undefined);
  assert.equal(view.stamps.australia, undefined);
  assert.equal(
    d.state().unifiedLearning.evidence.filter((e) => e.exerciseId.startsWith('sydney-')).length,
    0,
  );
  for (const type of ['grammar_rush', 'reading_quest', 'cloze_battle']) {
    const result = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
      '/v1/challenges/tracks/sydney_journey/levels?type=' + type,
    );
    assert.ok(result.levels.every((l) => !l.unlocked));
  }
});
