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

const pack = parseChapterPack(read('30/australia.json'), 'australia');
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
  const voice = listeningFixture(() => active.revision - 17);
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
const noonAnswers: Record<string, string> = {
  gusts: 'At eleven, there may be gusts. The exposed section is closed.',
  unknown: 'We need to confirm whether the ferry is operating.',
  propose: 'We could take the ferry if the service is confirmed.',
  request: 'Could you check the ferry service?',
  dispatch: 'Could you check the noon ferry, please?',
  revise: 'Now I suggest postponing the outing because the group is tired.',
  defend: 'Although the sky is clear, the exposed section is closed. The south entrance is closed.',
  trigger: 'We should reassess the plan if the service changes.',
  objection: 'Leo prefers one session although two sessions are available.',
  announce: 'The event has been postponed. Please wait for a new date.',
};
async function play(
  d: Device,
  m: TravelMission,
  source: 'story' | 'study',
  reverse = false,
  stopAt?: string,
  noon = false,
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
    let token = view.active!.token;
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
              propose: noon ? 0 : 1,
              dispatch: noon ? 4 : 2,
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
      const turn = s.riskTurn ?? '';
      if (noon && ['revise', 'defend', 'notify', 'objection', 'announce'].includes(turn)) {
        const prior = view.risk;
        await path({ action: 'answer', token, answer: { text: 'I am not sure.' } });
        d.restart();
        const failed = await path();
        assert.equal(failed.active?.result?.outcome, 'ungradable');
        assert.equal(failed.active?.riskModel, e.acceptedAnswers[index]);
        assert.deepEqual(failed.risk, prior);
        assert.deepEqual(eventFor(d, token).targets, []);
        const exposed = await path({ action: 'revealModel', token });
        assert.equal(exposed.active?.answerShown, true);
        assert.ok(eventFor(d, token).modelShownAt);
        view = await path({ action: 'retry', token });
        token = view.active!.token;
      }
      const answer = e.options
        ? { optionId: e.correctOptionId }
        : { text: (noon && noonAnswers[turn]) || e.acceptedAnswers[index] };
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
        if (noon && ['trigger', 'propose', 'unknown'].includes(turn)) {
          assert.equal(event.independent, false, s.id);
          assert.deepEqual(event.aids, ['answer_shown']);
        }
        if (noon && ['gusts', 'dispatch', 'request'].includes(turn))
          assert.equal(event.independent, true, s.id);
        if (noon && ['revise', 'defend', 'notify', 'objection', 'announce'].includes(turn)) {
          assert.equal(event.independent, false);
          assert.ok(event.aids.includes('answer_shown'));
        }
        if (s.storyReplies || ['defend', 'notify', 'objection', 'announce'].includes(s.riskTurn))
          assert.equal(view.active?.result?.acceptedAnswer, e.acceptedAnswers[index]);
        assert.deepEqual(
          event.targets,
          s.riskTurn === 'dispatch' || (noon && turn === 'request')
            ? [{ dimension: 'writing', targetId: 'pattern.sydney.request' }]
            : s.targets,
        );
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
test('Sydney records an unfinished transcript before replay and quotation in the other mode', async () => {
  const d = device();
  const advisory = task('advisory-listen');
  const quote = 'The latest advisory says gusts could hit the coast at eleven.';
  assert.ok(advisory.transcript?.startsWith(quote));
  await play(d, missions[0], 'story');
  await play(d, missions[1], 'story', false, advisory.id);
  await play(d, missions[1], 'study', false, advisory.id);
  const setup = d.state();
  for (const [source, other, shown] of [
    ['study', 'story', false],
    ['study', 'story', true],
    ['story', 'study', true],
  ] as const) {
    d.restart(pack, setup);
    const token = (await d[source]()).active!.token;
    await d[source](d.voice.travel('australia', advisory, token));
    await d[source]({ action: 'transcript', token: 'stale-token' });
    const heard = d.state();
    if (shown) {
      for (let n = 0; n < 2; n++) await d[source]({ action: 'transcript', token });
    }
    const backup = await d.engine.request('/v1/me/export');
    for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
    d.restart();
    const current = (await d[source]()).active!;
    assert.equal(current.stepId, advisory.id);
    assert.notEqual(current.token, token);
    assert.equal(current.listening, undefined);
    assert.equal(current.transcript, shown);
    assert.equal(current.result, undefined);
    const restored = d.state();
    assert.deepEqual(restored.attempts, heard.attempts);
    assert.equal(restored.xp, heard.xp);
    const extra = restored.unifiedLearning.evidence.slice(heard.unifiedLearning.evidence.length);
    assert.equal(extra.length, Number(shown));
    if (shown) {
      assert.equal(extra[0].source, source);
      assert.equal(extra[0].activity, 'introduced');
      assert.deepEqual(extra[0].targets, []);
      assert.deepEqual(extra[0].aids, ['transcript']);
    }
    let view = await d[other]();
    for (const step of [advisory, task('compare-read'), task('closure')]) {
      assert.equal(view.active?.stepId, step.id);
      const otherToken = view.active.token;
      if (step.audio) await d[other](d.voice.travel('australia', step, otherToken));
      const answer = step.exercise.options
        ? { optionId: step.exercise.correctOptionId }
        : { text: 'At Bondi, the exposed section is closed.' };
      const result = await d[other]({ action: 'answer', token: otherToken, answer });
      assert.equal(result.active?.result?.outcome, 'target');
      if (step === advisory) assert.equal(eventFor(d, otherToken).independent, !shown);
      view = await d[other]({ action: 'advance', token: otherToken });
    }
    assert.equal(view.active?.stepId, 'sydney-gusts');
    const writing = view.active.token;
    const snapshot = d.state();
    for (const [text, delayed] of [
      [quote, false],
      ['Gusts may hit the coast at eleven.', false],
      [quote, true],
    ] as const) {
      d.restart(pack, snapshot);
      if (delayed) d.tick();
      const result = await d[other]({ action: 'answer', token: writing, answer: { text } });
      assert.equal(result.active?.result?.outcome, 'target');
      assert.equal(result.risk?.history.at(-1)?.answer, text);
      d.restart();
      assert.equal((await d[source]()).active?.token, current.token);
      const independent = !shown || delayed || text !== quote;
      const receipt = eventFor(d, writing);
      assert.equal(receipt.independent, independent);
      assert.deepEqual(receipt.aids, independent ? [] : ['answer_shown']);
      assert.equal(
        getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.gusts', 'writing')
          .independentSuccesses,
        Number(independent),
      );
    }
  }
});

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

// Captured from Study and remediation on e81794c2, including valid credit and real errors.
// Registros de Estudio y recuperación en e81794c2, con aciertos válidos y errores reales.
const frozen: {
  event: OfflineState['unifiedLearning']['evidence'][number];
  attempt: OfflineState['attempts'][string];
}[] = JSON.parse(readFileSync(new URL('./sydney-core20.json', import.meta.url), 'utf8'));
const draft = parseChapterPack(read('20/australia.json'), 'australia');
const eventFor = (d: Device, token: string) =>
  d.state().unifiedLearning.evidence.find((e) => e.id === token)!;

test('Sydney Core 20 corrects only traceable receipts and keeps the unfinished Study message', async () => {
  const d = device(draft);
  const old = draft.story!.chapter.missions[1] as unknown as TravelMission;
  await play(d, old, 'study', false, 'sydney-gusts');
  const snapshot = d.state();
  const saved = snapshot.chapterProgress!.australia.study!;
  const pending = frozen[8];
  const answer = JSON.parse(pending.attempt.fingerprint).answer;
  Object.assign(saved.active!, { token: pending.event.id, answer, result: pending.attempt.result });
  for (const { event, attempt } of frozen.slice(0, 11)) {
    snapshot.unifiedLearning.evidence.push(event);
    snapshot.attempts[event.id] = attempt;
  }
  const altered = structuredClone(snapshot);
  altered.attempts[pending.event.id].fingerprint = pending.attempt.fingerprint.replace(
    pending.event.id,
    'other-client-attempt',
  );
  d.tick();
  d.restart(pack, altered);
  await d.study();
  assert.deepEqual(eventFor(d, pending.event.id), pending.event);
  assert.deepEqual((await d.study()).active?.result, pending.attempt.result);
  d.restart(draft, snapshot);
  const backup = await d.engine.request('/v1/me/export');
  d.restart(pack);
  const view = await d.study();
  const corrected = d.state();
  assert.equal(view.active?.result, undefined);
  assert.equal(view.active?.retry, true);
  assert.notEqual(view.active?.token, pending.event.id);
  assert.deepEqual(view.active?.answer, answer);
  assert.equal(view.active?.contentRevision, 30);
  assert.deepEqual(view.risk, saved.risk);
  assert.equal(view.active?.prerequisiteInstruction, undefined);
  assert.deepEqual(corrected.attempts, snapshot.attempts);
  assert.equal(corrected.xp, snapshot.xp);
  assert.deepEqual(
    corrected.chapterProgress!.australia.travel,
    snapshot.chapterProgress!.australia.travel,
  );
  assert.equal(corrected.unifiedLearning.evidence.length, snapshot.unifiedLearning.evidence.length);
  const receipt = (i: number) => eventFor(d, frozen[i].event.id);
  const mastery = (key: string, dim: 'writing' | 'grammar_production') =>
    getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.' + key, dim);
  for (const i of [8, 9, 10]) {
    assert.equal(receipt(i).languageOutcome, 'ungradable');
    assert.equal(receipt(i).previousIdentity?.error, frozen[i].event.error);
    assert.deepEqual(receipt(i).targets, []);
    assert.equal(receipt(i).error, undefined);
  }
  assert.deepEqual(mastery('gusts', 'writing').pendingErrors, []);
  assert.equal(mastery('gusts', 'writing').independentSuccesses, 0);
  assert.deepEqual(mastery('first', 'grammar_production').pendingErrors, []);
  for (const i of [0, 1, 4]) {
    assert.deepEqual(
      receipt(i).targets.map((t) => t.dimension),
      ['writing'],
    );
    assert.deepEqual(receipt(i).previousIdentity?.targets, frozen[i].event.targets);
  }
  assert.equal(mastery('request', 'grammar_production').independentSuccesses, 0);
  assert.equal(mastery('askRoom', 'grammar_production').independentSuccesses, 0);
  assert.equal(mastery('request', 'writing').independentSuccesses, 2);
  assert.equal(mastery('move', 'writing').transfer, 'unverified');
  assert.equal(mastery('capacity', 'writing').independentSuccesses, 1);
  assert.equal(receipt(3).independent, false);
  assert.deepEqual(receipt(3).aids, ['answer_shown']);
  assert.equal(receipt(3).previousIdentity?.independent, true);
  for (const i of [2, 6, 7]) assert.deepEqual(receipt(i), frozen[i].event);
  for (const item of [backup, backup, await d.engine.request('/v1/me/export')]) {
    await d.engine.request('/v1/me/import', { backup: item });
    d.restart();
    assert.deepEqual((await d.study()).active, view.active);
    assert.deepEqual(d.state().attempts, snapshot.attempts);
    assert.deepEqual(d.state().unifiedLearning, corrected.unifiedLearning);
  }
  const unmatched = structuredClone(corrected);
  unmatched.chapterProgress!.australia.study!.active!.token += '-other';
  d.restart(pack, unmatched);
  assert.ok((await d.study()).active?.prerequisiteInstruction);
  d.restart(pack, corrected);
  const edited = { text: 'The guide says gusts could occur at eleven.' };
  const token = view.active!.token;
  assert.equal(
    (await d.study({ action: 'answer', token, answer: edited })).active?.result,
    undefined,
  );
  const edit = await d.study({ action: 'draft', token, answer: edited });
  assert.deepEqual(edit.active?.answer, edited);
  assert.match(edit.active?.prerequisiteInstruction?.sections[0].title ?? '', /guide/);
  const prepared = await d.study({ action: 'prepare', token });
  assert.equal(prepared.active?.prerequisiteInstruction, undefined);
  assert.deepEqual(prepared.active?.answer, edited);
  d.restart(pack, corrected);
  const next = await d.study({ action: 'answer', token: view.active!.token, answer });
  assert.equal(next.active?.result?.outcome, 'target');
  assert.equal(next.risk?.history.at(-1)?.answer, answer.text);
  assert.equal(eventFor(d, view.active!.token).independent, false);
  assert.equal(mastery('gusts', 'writing').independentSuccesses, 0);
  assert.deepEqual(mastery('gusts', 'writing').pendingErrors, []);
});

test('Sydney Core 20 leaves genuine errors and direct or embedded running questions intact', async () => {
  const d = device(draft);
  await d.study();
  const state = d.state();
  for (const { event, attempt } of frozen.slice(11)) {
    state.unifiedLearning.evidence.push(event);
    state.attempts[event.id] = attempt;
  }
  d.tick();
  d.restart(pack, state);
  await d.engine.request('/v1/me/progress');
  assert.deepEqual(d.state().unifiedLearning, state.unifiedLearning);
  assert.deepEqual(d.state().attempts, state.attempts);
  const { unifiedLearning } = d.state();
  assert.deepEqual(
    getUnifiedMastery(unifiedLearning, 'pattern.sydney.first', 'grammar_production').pendingErrors,
    ['risk_first'],
  );
  assert.deepEqual(
    getUnifiedMastery(unifiedLearning, 'pattern.sydney.gusts', 'writing').pendingErrors,
    ['risk_status'],
  );
  assert.equal(
    getUnifiedMastery(unifiedLearning, 'pattern.sydney.request', 'grammar_production')
      .independentSuccesses,
    2,
  );
});

test('Sydney distinguishes a recorded model from an unseen answer across Study, restore and Story', async () => {
  const d = device();
  await play(d, missions[1], 'study', false, 'sydney-closure');
  const { token } = (await d.study()).active!;
  const answer = { text: 'I am not sure.' };
  await d.study({ action: 'revealModel', token });
  assert.equal((await d.study()).active?.riskModel, undefined);
  const first = await d.study({ action: 'answer', token, answer });
  assert.equal(first.active?.result?.outcome, 'ungradable');
  assert.equal(first.active?.riskModel, 'The exposed section is closed.');
  assert.equal(eventFor(d, token).modelShownAt, undefined);
  const clean = d.state();
  await d.study({ action: 'revealModel', token });
  assert.ok(eventFor(d, token).modelShownAt);
  const backup = await d.engine.request('/v1/me/export');
  for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
  const revealed = d.state();
  d.restart(pack, clean);
  await play(d, missions[0], 'story');
  await play(d, missions[1], 'story', true, 'sydney-closure');
  const beforeSubmission = d.state();
  const story = beforeSubmission.chapterProgress!.australia.travel;
  for (const [start, wait, independent] of [
    [clean, false, true],
    [revealed, false, false],
    [revealed, true, true],
  ] as const) {
    const initial = structuredClone(start);
    initial.chapterProgress!.australia.travel = story;
    initial.unifiedLearning.evidence.push(
      ...beforeSubmission.unifiedLearning.evidence.filter((e) => e.source === 'story'),
    );
    d.restart(pack, initial);
    if (wait) d.tick();
    const id = (await d.story()).active!.token;
    const submitted = await d.story({
      action: 'answer',
      token: id,
      answer: { text: first.active!.riskModel! },
    });
    assert.equal(submitted.active?.result?.outcome, 'target');
    assert.equal(eventFor(d, id).independent, independent);
    assert.deepEqual(eventFor(d, id).aids, independent ? [] : ['answer_shown']);
    assert.deepEqual(d.state().attempts[token], clean.attempts[token]);
  }
});

test('Sydney noon sailing keeps the unresolved service, branch models and assisted copies through restore', async () => {
  const d = device();
  for (const m of missions) await play(d, m, 'story', true, undefined, true);
  const before = d.state();
  const backup = await d.engine.request('/v1/me/export');
  for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
  d.restart();
  const trip = await d.story();
  assert.deepEqual(trip.risk, before.chapterProgress!.australia.travel.risk);
  assert.equal(trip.risk?.sailing, 'noon');
  assert.equal(trip.risk?.service, 'unknown');
  assert.equal(trip.risk?.invalidated, 'ferry');
  assert.equal(trip.risk?.agreed, 'postpone');
  assert.equal(trip.risk?.eventFinal, 'postpone');
  assert.ok(trip.stamps.australia);
  assert.equal(trip.risk?.history.length, 36);
  const learning = d.state().unifiedLearning;
  assert.deepEqual(learning, before.unifiedLearning);
  assert.equal(
    getUnifiedMastery(learning, 'pattern.sydney.request', 'grammar_production')
      .independentSuccesses,
    0,
  );
  assert.equal(
    getUnifiedMastery(learning, 'pattern.sydney.request', 'writing').independentSuccesses,
    2,
  );
  assert.equal(
    getUnifiedMastery(learning, 'pattern.sydney.trigger', 'grammar_production')
      .independentSuccesses,
    0,
  );
  assert.equal(
    getUnifiedMastery(learning, 'pattern.sydney.trigger', 'grammar_production').assistedSuccesses,
    1,
  );
  assert.equal(
    getUnifiedMastery(learning, 'pattern.sydney.move', 'writing').transfer,
    'unverified',
  );
  assert.deepEqual(
    getUnifiedMastery(learning, 'pattern.sydney.gusts', 'writing').pendingErrors,
    [],
  );
});

// Real Study receipts from e81794c2 and 85cd9cef, in order within each source and answer pair.
// Registros de Estudio de e81794c2 y 85cd9cef. Cada fuente precede a la respuesta correspondiente.
const upgrade: typeof frozen = JSON.parse(
  readFileSync(new URL('./sydney-upgrade.json', import.meta.url), 'utf8'),
);
test('Sydney upgrades Core 20 and 21 without inventing passes, changing answers or clearing real errors', async () => {
  const old = parseChapterPack(read('21/australia.json'), 'australia');
  const d = device(old);
  await play(
    d,
    old.story!.chapter.missions[1] as unknown as TravelMission,
    'study',
    false,
    'sydney-unknown',
  );
  const initial = d.state();
  const active = initial.chapterProgress!.australia.study!.active!;
  const at = (index: number) => upgrade[index].event.id;
  const earned = getUnifiedMastery(
    initial.unifiedLearning,
    'pattern.sydney.gusts',
    'writing',
  ).independentSuccesses;
  assert.equal(earned, 1);
  const pending = upgrade[6];
  const answer = JSON.parse(pending.attempt.fingerprint).answer;
  Object.assign(active, { token: at(6), answer, result: pending.attempt.result });
  for (const { event, attempt } of upgrade) {
    initial.unifiedLearning.evidence.push(event);
    initial.attempts[event.id] = attempt;
  }
  const ambiguous = structuredClone(initial);
  ambiguous.attempts[at(6)].fingerprint = pending.attempt.fingerprint.replace(
    at(6),
    'different-token',
  );
  d.restart(pack, ambiguous);
  await d.study();
  assert.deepEqual(eventFor(d, at(6)), pending.event);
  d.restart(old, initial);
  const backup = await d.engine.request('/v1/me/export');
  d.restart(pack);
  const view = await d.study();
  const updated = d.state();
  assert.equal(view.active?.contentRevision, 30);
  assert.deepEqual(view.active?.answer, answer);
  assert.notEqual(view.active?.token, at(6));
  assert.equal(view.active?.retry, true);
  assert.equal(view.active?.result, undefined);
  assert.deepEqual(view.risk, initial.chapterProgress!.australia.study!.risk);
  assert.deepEqual(updated.attempts, initial.attempts);
  assert.equal(updated.xp, initial.xp);
  assert.equal(updated.unifiedLearning.evidence.length, initial.unifiedLearning.evidence.length);
  for (const i of [0, 6]) {
    const receipt = eventFor(d, at(i));
    assert.equal(receipt.previousIdentity?.error, upgrade[i].event.error);
    assert.equal(receipt.error, undefined);
    assert.equal(receipt.languageOutcome, 'ungradable');
    assert.deepEqual(receipt.targets, []);
  }
  for (const i of [3, 5]) {
    const receipt = eventFor(d, at(i));
    assert.equal(receipt.previousIdentity?.independent, true);
    assert.equal(receipt.independent, false);
    assert.deepEqual(receipt.aids, ['answer_shown']);
  }
  for (const i of [1, 2, 4, 7, 8]) assert.deepEqual(eventFor(d, at(i)), upgrade[i].event);
  const mastery = (name: string) =>
    getUnifiedMastery(updated.unifiedLearning, 'pattern.sydney.' + name, 'writing');
  assert.deepEqual(mastery('closure').pendingErrors, ['risk_location']);
  assert.deepEqual(mastery('gusts').pendingErrors, []);
  assert.equal(mastery('gusts').independentSuccesses, earned);
  assert.deepEqual(mastery('unknown').pendingErrors, []);
  assert.equal(
    getUnifiedMastery(updated.unifiedLearning, 'pattern.sydney.askRoom', 'grammar_production')
      .independentSuccesses,
    1,
  );
  for (const item of [backup, backup, await d.engine.request('/v1/me/export')]) {
    await d.engine.request('/v1/me/import', { backup: item });
    d.restart();
    assert.deepEqual((await d.study()).active, view.active);
    assert.deepEqual(d.state().attempts, initial.attempts);
    assert.deepEqual(d.state().unifiedLearning, updated.unifiedLearning);
  }
  const retry = await d.study({ action: 'answer', token: view.active!.token, answer });
  assert.equal(retry.active?.result?.outcome, 'target');
  assert.equal(retry.risk?.service, 'unknown');
  assert.equal(eventFor(d, view.active!.token).independent, false);
});

test('Sydney attributes complete sentences to the actual reading or displayed transcript', async () => {
  const d = device();
  const reading = 'Gusts may occur at eleven.';
  const transcript = 'The latest advisory says gusts could hit the coast at eleven.';
  assert.ok(task('compare-read').exercise.passage?.includes(reading));
  assert.ok(task('advisory-listen').transcript?.startsWith(transcript));
  for (const shown of [false, true]) {
    const source = device();
    await play(source, missions[1], 'study', shown, 'sydney-gusts');
    const backup = await source.engine.request('/v1/me/export');
    for (const [text, independent] of [
      [reading, false],
      [transcript, !shown],
      [reading + ' The exposed section is closed.', false],
      ['The ferry has not been confirmed.\n\n' + reading, false],
      [transcript + ' The sheltered trail is still open.', !shown],
      ['The sheltered trail is open. Gusts might occur at eleven.', true],
      ['Gusts might occur at eleven.', true],
    ] as const) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      const token = (await d.study()).active!.token;
      const result = await d.study({ action: 'answer', token, answer: { text } });
      assert.equal(result.active?.result?.outcome, 'target');
      const event = eventFor(d, token);
      assert.equal(event.independent, independent, text);
      assert.deepEqual(event.aids, independent ? [] : ['answer_shown']);
      assert.equal(
        getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.gusts', 'writing')
          .independentSuccesses,
        Number(independent),
      );
    }
  }
});

for (const [name, index, error, alternate, correction, confirm] of [
  [
    'request',
    4,
    'Could you check whether is the ferry running?',
    'Could you check whether the bus is operating?',
    'Could you check if the bus is running?',
    'Can you check whether the train is running?',
  ],
  [
    'askRoom',
    6,
    'Does the hall has a ramp?',
    'Is there a lift in the studio?',
    'Does the studio have a lift?',
    'Does the library have seats?',
  ],
] as const)
  test(
    'Sydney restores a writing-only correction and allows another grammar attempt for ' + name,
    async () => {
      const d = device();
      const id = 'sydney-' + name,
        target = 'pattern.sydney.' + name;
      const path =
        '/v1/reviews/quick?chapter=australia&source=unified&target=' +
        encodeURIComponent('grammar_production:' + target);
      const review = (op?: unknown) => d.engine.request<QuickReviewState>(path, op);
      const pending = () =>
        getUnifiedMastery(d.state().unifiedLearning, target, 'grammar_production').pendingErrors;
      await play(d, missions[index], 'study', false, id);
      const token = (await d.study()).active!.token;
      await d.study({ action: 'answer', token, answer: { text: error } });
      const first = await review();
      assert.equal(first.exerciseId, id + '-guided');
      const respond = (token: string, text: string) =>
        review({ action: 'answer', token, answer: { text } });
      const partial = await respond(first.token, alternate);
      assert.equal(partial.result?.communicationOnly, true);
      assert.equal(partial.guidedSuccess, undefined);
      const original = eventFor(d, first.token);
      assert.deepEqual(original.targets, [{ targetId: target, dimension: 'writing' }]);
      assert.equal(original.independent, false);
      assert.equal(original.outcome, 'target');
      const backup = await d.engine.request('/v1/me/export');
      for (let n = 0; n < 2; n++) {
        await d.engine.request('/v1/me/import', { backup });
        d.restart();
        assert.deepEqual(eventFor(d, first.token), original);
        const recovered = await review();
        assert.equal(recovered.result?.communicationOnly, true);
        assert.equal(recovered.guidedSuccess, undefined);
        assert.deepEqual(pending(), ['question_order']);
      }
      const retry = await review({ action: 'retry', token: first.token });
      assert.notEqual(retry.token, first.token);
      assert.equal(retry.result, undefined);
      const guided = await respond(retry.token, correction);
      assert.equal(guided.guidedSuccess, true);
      assert.equal(eventFor(d, retry.token).independent, false);
      assert.deepEqual(pending(), ['question_order']);
      const fresh = await review({ action: 'continue', token: retry.token });
      assert.equal(fresh.exerciseId, id + '-confirm');
      await respond(fresh.token, confirm);
      assert.equal(eventFor(d, fresh.token).independent, true);
      assert.deepEqual(pending(), []);
    },
  );

// Real guided checkpoints from e81794c2, 85cd9cef and cd308421, plus Core 22 source/answer pairs.
// Puntos de repaso de e81794c2, 85cd9cef y cd308421 y pares de fuente y respuesta del núcleo 22.
const savedDrafts: ((typeof frozen)[number] & {
  checkpoint: NonNullable<OfflineState['travelQuickReview']>;
})[] = JSON.parse(readFileSync(new URL('./sydney-drafts.json', import.meta.url), 'utf8'));
const copiedPairs: (typeof frozen)[] = JSON.parse(
  readFileSync(new URL('./sydney-copies.json', import.meta.url), 'utf8'),
);

test('Sydney upgrades copied clauses without rewriting attempts or granting fresh progress', async () => {
  const d = device();
  await d.study();
  const base = d.state();
  for (const pair of copiedPairs) {
    const state = structuredClone(base);
    for (const { event, attempt } of pair) {
      state.unifiedLearning.evidence.push(event);
      state.attempts[event.id] = attempt;
    }
    d.restart(pack, state);
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      const receipt = eventFor(d, pair[1].event.id);
      assert.equal(receipt.previousIdentity?.independent, true);
      assert.equal(receipt.independent, false);
      assert.deepEqual(receipt.aids, ['answer_shown']);
      assert.deepEqual(eventFor(d, pair[0].event.id), pair[0].event);
      assert.deepEqual(d.state().attempts, state.attempts);
      assert.equal(d.state().xp, state.xp);
      assert.equal(
        getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.gusts', 'writing')
          .independentSuccesses,
        0,
      );
    }
  }
});

for (const { event, attempt, checkpoint } of savedDrafts)
  test(
    'Sydney keeps guided drafts after a false penalty clears · ' +
      event.materialVersion +
      ' ' +
      event.exerciseId,
    async () => {
      const core = event.materialVersion.split(':')[1];
      const legacy = parseChapterPack(read(core + '/australia.json'), 'australia');
      const d = device(legacy);
      await play(
        d,
        legacy.story!.chapter.missions[1] as unknown as TravelMission,
        'study',
        false,
        event.exerciseId,
      );
      const target = event.targets[0].targetId;
      const key = checkpoint.reviewKey!;
      const route =
        '/v1/reviews/quick?source=unified&chapter=australia&target=' + encodeURIComponent(key);
      const review = (op?: unknown) => d.engine.request<QuickReviewState>(route, op);
      const clean = d.state();
      for (const genuine of [false, true]) {
        d.restart(legacy, clean);
        if (genuine) {
          const wrong =
            event.exerciseId === 'sydney-gusts'
              ? 'Gusts may occur at eleven in Wellington.'
              : 'The ferry might still be running in Wellington.';
          const result = await d.study({
            action: 'answer',
            token: (await d.study()).active!.token,
            answer: { text: wrong },
          });
          assert.equal(result.active?.result?.errorType, 'risk_location');
          const q = await review();
          await review({ action: 'draft', token: q.token, answer: checkpoint.answer });
        } else {
          const snapshot = d.state();
          const active = snapshot.chapterProgress!.australia.study!.active!;
          Object.assign(active, {
            token: event.id,
            answer: JSON.parse(attempt.fingerprint).answer,
            result: attempt.result,
          });
          snapshot.attempts[event.id] = attempt;
          snapshot.unifiedLearning.evidence.push(event);
          snapshot.travelReviewCheckpoints = { ['remediation:' + key]: checkpoint };
          d.restart(legacy, snapshot);
        }
        const original = d.state();
        const backup = await d.engine.request('/v1/me/export');
        d.restart(pack);
        for (const restore of [false, true]) {
          if (restore)
            for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
          d.restart();
          const view = await d.study();
          const saved = original.chapterProgress!.australia.study!;
          assert.deepEqual(view.active?.answer, saved.active?.answer);
          assert.deepEqual(view.risk, saved.risk);
          if (!genuine) {
            assert.equal(view.active?.retry, true);
            assert.equal(view.active?.result, undefined);
            assert.equal(eventFor(d, event.id).previousIdentity?.error, 'risk_location');
          }
          const mastery = getUnifiedMastery(d.state().unifiedLearning, target, 'writing');
          assert.deepEqual(mastery.pendingErrors, genuine ? ['risk_location'] : []);
          assert.equal(mastery.independentSuccesses, 0);
          const generic = await d.engine.request<QuickReviewState>(
            '/v1/reviews/quick?source=unified&chapter=australia',
          );
          if (!genuine) assert.notEqual(generic.exerciseId, checkpoint.exerciseId);
          const opened = await review();
          assert.equal(opened.exerciseId, checkpoint.exerciseId);
          assert.deepEqual(opened.answer, checkpoint.answer);
          assert.equal(opened.remediation?.error, genuine ? 'risk_location' : undefined);
          assert.equal(opened.reason, genuine ? 'remediation' : 'practice');
          assert.equal(opened.result, undefined);
          if (!genuine) assert.equal(opened.retry, true);
          const next = await d.engine.request('/v1/me/export');
          await d.engine.request('/v1/me/import', { backup: next });
          d.restart();
          assert.deepEqual((await review()).answer, checkpoint.answer);
          assert.deepEqual(d.state().attempts, original.attempts);
          assert.equal(d.state().xp, original.xp);
        }
        if (!genuine) {
          const { token } = await review();
          const text =
            event.exerciseId === 'sydney-gusts'
              ? 'Gusts might occur at ten.'
              : 'The bus might still be running.';
          const result = await review({ action: 'answer', token, answer: { text } });
          assert.equal(result.result?.outcome, 'target');
          assert.equal(eventFor(d, token).independent, false);
          await review({ action: 'dismiss', token });
          assert.notEqual((await review()).token, token);
        }
      }
    },
  );

for (const [name, index, bad, support, alternate, other, proper] of [
  [
    'request',
    4,
    'Can you check whether is the ferry operating?',
    'Can you check whether the bus is running?',
    'Can you check the train service?',
    'Could you check if the lift is operating?',
    "Is the ten o'clock train running?",
  ],
  [
    'askRoom',
    6,
    'Does the hall has a ramp?',
    'Does the studio have a lift?',
    'Are there seats in the library?',
    'Is there a ground floor entrance in the school?',
    'Does the library have seats?',
  ],
  [
    'follow',
    2,
    'Could you tell me whether is the exposed section still closed?',
    'Could you tell me whether the bridge is still closed?',
    'Is the beach still closed?',
    'Is the park still closed?',
    'Could you confirm if the beach is still closed?',
  ],
] as const)
  test(
    'Sydney distinguishes writing from grammar in fresh and delayed confirmations · ' + name,
    async () => {
      const d = device(),
        id = 'sydney-' + name,
        skill = 'pattern.sydney.' + name;
      const key = 'grammar_production:' + skill;
      const path =
        '/v1/reviews/quick?source=unified&chapter=australia&target=' + encodeURIComponent(key);
      const review = (op?: unknown) => d.engine.request<QuickReviewState>(path, op);
      const respond = (token: string, text: string) =>
        review({ action: 'answer', token, answer: { text } });
      const mastery = () =>
        getUnifiedMastery(d.state().unifiedLearning, skill, 'grammar_production');
      await play(d, missions[index], 'study', false, id);
      await d.study({
        action: 'answer',
        token: (await d.study()).active!.token,
        answer: { text: bad },
      });
      const guided = await review();
      assert.equal((await respond(guided.token, support)).guidedSuccess, true);
      let next = await review({ action: 'continue', token: guided.token });
      for (const [suffix, text] of [
        ['-confirm', alternate],
        ['-later', other],
      ]) {
        assert.equal(next.exerciseId, id + suffix);
        assert.equal(next.remediation?.phase, 'confirmation');
        assert.equal(next.explanation, undefined);
        assert.match(
          next.exercise.promptEs,
          name === 'request'
            ? /is running/
            : name === 'follow'
              ? /indirecta con if o whether/
              : /Does y have/,
        );
        const result = await respond(next.token, text);
        assert.equal(result.result?.outcome, 'communication_only');
        assert.equal(result.result?.correct, false);
        assert.match(result.result!.feedbackEs, /Aún falta comprobar/);
        const receipt = eventFor(d, next.token);
        assert.equal(receipt.independent, true);
        assert.deepEqual(receipt.targets, [{ targetId: skill, dimension: 'writing' }]);
        assert.deepEqual(mastery().pendingErrors, ['question_order']);
        assert.equal(mastery().independentSuccesses, 0);
        const backup = await d.engine.request('/v1/me/export');
        await d.engine.request('/v1/me/import', { backup });
        d.restart();
        assert.deepEqual((await review()).result, result.result);
        await review({ action: 'dismiss', token: next.token });
        next = await review();
      }
      if (name === 'askRoom' || name === 'follow') {
        assert.equal(next.waitingForConfirmation, true);
        const { reviews } = await d.engine.request<{
          reviews: { key: string; waitingForConfirmation?: boolean; canPractice: boolean }[];
        }>('/v1/reviews/today?source=unified');
        const row = reviews.find((r) => r.key === key)!;
        assert.equal(row.waitingForConfirmation, true);
        assert.equal(row.canPractice, false);
        d.tick();
        d.restart();
        next = await review();
        assert.equal(next.exerciseId, id + '-confirm');
      } else assert.equal(next.exerciseId, 'sydney-dispatch-confirm');
      assert.equal((await respond(next.token, proper)).result?.outcome, 'target');
      assert.equal(eventFor(d, next.token).independent, true);
      assert.deepEqual(mastery().pendingErrors, []);
      assert.equal(mastery().independentSuccesses, 1);
    },
  );

const core23: typeof frozen = JSON.parse(
  readFileSync(new URL('./sydney-core23.json', import.meta.url), 'utf8'),
);
test('Core 23 preserves original records and corrects only provable model reuse or false errors', async () => {
  const d = device();
  d.tick();
  await d.study();
  const saved = d.state();
  for (const { event, attempt } of core23) {
    saved.unifiedLearning.evidence.push(event);
    saved.attempts[event.id] = attempt;
  }
  const [penalty, ...others] = core23;
  const update = others.find((x) => x.event.exerciseId === 'sydney-update')!;
  for (const revealed of [false, true]) {
    const snapshot = structuredClone(saved);
    if (!revealed) for (const e of snapshot.unifiedLearning.evidence) delete e.modelShownAt;
    d.restart(pack, snapshot);
    for (let i = 0; i < 2; i++) {
      const backup = await d.engine.request('/v1/me/export');
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(d.state().attempts, snapshot.attempts);
      assert.equal(d.state().xp, saved.xp);
      const e = eventFor(d, update.event.id);
      assert.equal(e.independent, !revealed);
      assert.deepEqual(e.aids, revealed ? ['answer_shown'] : []);
      assert.equal(eventFor(d, penalty.event.id).previousIdentity?.error, 'risk_location');
      assert.equal(eventFor(d, penalty.event.id).languageOutcome, 'ungradable');
      assert.equal(
        getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.gusts', 'writing')
          .independentSuccesses,
        0,
      );
    }
  }
});

test('Sydney model exposure follows the actual claim into a report, expires and survives restore', async () => {
  const d = device();
  await play(d, missions[1], 'study', false, 'sydney-closure');
  const shown: string[] = [];
  for (const [id, text, model] of [
    ['closure', 'The exposed part of the trail has been closed.', 'The exposed section is closed.'],
    ['gusts', 'At eleven, gusts might occur.', 'There could be gusts at eleven.'],
    ['unknown', 'The ferry may be operating.', 'The ferry might still be running.'],
  ]) {
    const active = (await d.study()).active!;
    assert.equal(active.stepId, 'sydney-' + id);
    const token = active.token;
    await d.study({ action: 'answer', token, answer: { text: 'I need more information.' } });
    const v = await d.study({ action: 'revealModel', token });
    assert.equal(v.active?.riskModel, model);
    assert.ok(eventFor(d, token).modelShownAt);
    shown.push(model);
    const retry = (await d.study({ action: 'retry', token })).active!.token;
    const answer = await d.study({ action: 'answer', token: retry, answer: { text } });
    assert.equal(answer.active?.result?.outcome, 'target');
    await d.study({ action: 'advance', token: retry });
  }
  const before = d.state();
  const [a, b, c] = shown;
  for (const [text, independent] of [
    [
      'The exposed part of the trail has been closed. At eleven, gusts might occur. The ferry may be operating.',
      true,
    ],
    ...[
      [a, b, c],
      [a, c, b],
      [b, a, c],
      [b, c, a],
      [c, a, b],
      [c, b, a],
    ].map((parts) => [parts.join(' '), false] as const),
    [a + '\n\nAt eleven, gusts might occur. The ferry may be operating.', false],
    [a + ' ' + b + ' ' + c, true],
  ] as const) {
    if (text === shown.join(' ') && independent) d.tick();
    d.restart(pack, before);
    const token = (await d.study()).active!.token;
    const result = await d.study({ action: 'answer', token, answer: { text } });
    assert.equal(result.active?.result?.outcome, 'target');
    const backup = await d.engine.request('/v1/me/export');
    await d.engine.request('/v1/me/import', { backup });
    d.restart();
    assert.equal((await d.study()).risk?.history.at(-1)?.answer, text);
    assert.equal(eventFor(d, token).independent, independent, text);
    assert.deepEqual(eventFor(d, token).aids, independent ? [] : ['answer_shown']);
    assert.equal(
      getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.update', 'writing')
        .independentSuccesses,
      Number(independent),
    );
  }
});

test('A revised assessment keeps ordinary drafts even when another dimension completed the item', async () => {
  const old = parseChapterPack(read('22/australia.json'), 'australia');
  const d = device(old);
  await play(
    d,
    old.story!.chapter.missions[4] as unknown as TravelMission,
    'study',
    false,
    'sydney-first',
  );
  await d.study({
    action: 'answer',
    token: (await d.study()).active!.token,
    answer: { text: 'If the ferry is suspended, we will postpone the outing.' },
  });
  const initial = d.state();
  const review = (dim: string, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&target=' + dim + ':pattern.sydney.first',
      op,
    );
  const text = "We'll put off the walk if the train isn't ";
  for (const [dim, other] of [
    ['grammar_production', 'writing'],
    ['writing', 'grammar_production'],
  ]) {
    d.restart(old, initial);
    const original = await review(dim);
    assert.equal(original.exerciseId, 'sydney-first-confirm');
    await review(dim, { action: 'draft', token: original.token, answer: { text } });
    const peer = await review(other);
    assert.equal(peer.exerciseId, original.exerciseId);
    assert.notEqual(original.token, peer.token);
    const result = await review(other, {
      action: 'answer',
      token: peer.token,
      answer: { text: 'If the train is suspended, we will postpone the walk.' },
    });
    assert.equal(result.result?.outcome, 'target');
    await review(other, { action: 'dismiss', token: peer.token });
    assert.equal((await review(dim)).answer.text, text);
    const state = d.state(),
      backup = await d.engine.request('/v1/me/export');
    for (const useImport of [false, true]) {
      d.restart(pack, state);
      if (useImport)
        for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
      for (let n = 0; n < 2; n++) {
        const reopened = await review(dim);
        assert.equal(reopened.exerciseId, original.exerciseId);
        assert.equal(reopened.answer.text, text);
        assert.equal(reopened.exercise.promptEs, original.exercise.promptEs);
        assert.equal(reopened.result, undefined);
        assert.deepEqual(d.state().attempts, state.attempts);
        assert.equal(d.state().xp, state.xp);
        assert.deepEqual(
          d.state().chapterProgress!.australia.study!.risk,
          state.chapterProgress!.australia.study!.risk,
        );
        const updated = await d.engine.request('/v1/me/export');
        await d.engine.request('/v1/me/import', { backup: updated });
        d.restart();
      }
    }
  }
});

for (const [name, index, dim, bad, guide, partial, proper] of [
  [
    'first',
    4,
    'grammar_production',
    'If the ferry will be suspended, we’ll postpone the outing.',
    "We'll put off the trip if the bus service isn't operating.",
    [
      'Unless the train is running, we will postpone the walk.',
      "Unless the lift is running, we'll put off the workshop.",
    ],
    [
      "If the train service isn't operating, we'll postpone the walk.",
      "We'll put off the workshop if the lift service is suspended.",
    ],
  ],
  [
    'gusts',
    1,
    'writing',
    'Gusts will definitely occur at eleven.',
    'Gusts may occur at ten.',
    ['Gusts are possible at two.', 'Gusts are possible at noon.'],
    ['Gusts might occur at two.', 'Gusts could occur at noon.'],
  ],
  [
    'unknown',
    1,
    'writing',
    'The ferry is definitely operating.',
    'The bus might still be running.',
    null,
    ['The train might still be operating.', 'The lift could be running.'],
  ],
] as const)
  test(
    'Exhausted Sydney confirmations stay pending instead of offering an unavailable question · ' +
      name,
    async () => {
      const d = device();
      await play(d, missions[index], 'study', false, 'sydney-' + name);
      const main = await d.study({
        action: 'answer',
        token: (await d.study()).active!.token,
        answer: { text: bad },
      });
      const error = main.active!.result!.errorType!;
      const skill = 'pattern.sydney.' + name,
        key = dim + ':' + skill;
      const url = '/v1/reviews/quick?source=unified&target=' + encodeURIComponent(key);
      const review = (op?: unknown) => d.engine.request<QuickReviewState>(url, op);
      const guided = await review();
      assert.equal(
        (await review({ action: 'answer', token: guided.token, answer: { text: guide } }))
          .guidedSuccess,
        true,
      );
      await review({ action: 'continue', token: guided.token });
      const snapshot = d.state();
      for (const answers of [partial, proper]) {
        if (!answers) continue;
        const v = device();
        v.restart(pack, snapshot);
        const quick = (op?: unknown) => v.engine.request<QuickReviewState>(url, op);
        const mastery = () => getUnifiedMastery(v.state().unifiedLearning, skill, dim);
        for (const [i, text] of answers.entries()) {
          const q = await quick();
          assert.equal(q.exerciseId, 'sydney-' + name + (i ? '-later' : '-confirm'));
          if (answers === proper) await quick({ action: 'hint', token: q.token });
          const res = await quick({ action: 'answer', token: q.token, answer: { text } });
          assert.equal(res.result!.outcome, answers === proper ? 'target' : 'communication_only');
          if (answers === proper) assert.equal(eventFor(v, q.token).independent, false);
          await quick({ action: 'dismiss', token: q.token });
        }
        const backup = await v.engine.request('/v1/me/export');
        await v.engine.request('/v1/me/import', { backup });
        v.restart();
        assert.deepEqual(mastery().pendingErrors, [error]);
        const { reviews } = await v.engine.request<{
          reviews: { key: string; canPractice: boolean; waitingForConfirmation?: boolean }[];
        }>('/v1/reviews/today?source=unified&all=true');
        const row = reviews.find((r) => r.key === key)!;
        assert.equal(row.waitingForConfirmation, true);
        assert.equal(row.canPractice, false);
        assert.equal((await quick()).waitingForConfirmation, true);
        assert.equal(
          (await v.engine.request<QuickReviewState>(url + '&chapter=australia'))
            .waitingForConfirmation,
          true,
        );
        v.tick();
        const next = await quick();
        assert.equal(next.exerciseId, 'sydney-' + name + '-confirm');
        assert.equal(
          (await quick({ action: 'answer', token: next.token, answer: { text: proper[0] } })).result
            ?.outcome,
          'target',
        );
        assert.deepEqual(mastery().pendingErrors, []);
      }
    },
  );

test('Core 20 capacity drafts follow the corrected skill without replacing a move response', async () => {
  const old = parseChapterPack(read('20/australia.json'), 'australia');
  const d = device(old);
  await play(
    d,
    old.story!.chapter.missions[6] as unknown as TravelMission,
    'study',
    false,
    'sydney-capacity',
  );
  await d.study({
    action: 'answer',
    token: (await d.study()).active!.token,
    answer: { text: 'We can split the group into two groups of ten.' },
  });
  const review = (name: string, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=writing:pattern.sydney.' + name,
      op,
    );
  const original = await review('move');
  assert.equal(original.exerciseId, 'sydney-capacity-confirm');
  const text = 'We can split them into ';
  await review('move', { action: 'draft', token: original.token, answer: { text } });
  const snapshot = d.state();
  const backup = await d.engine.request('/v1/me/export');
  d.restart(pack, snapshot);
  for (let n = 0; n < 2; n++) {
    if (n) for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
    const move = await review('move');
    assert.notEqual(move.exerciseId, original.exerciseId);
    assert.equal(move.answer.text, undefined);
    await review('move', {
      action: 'draft',
      token: move.token,
      answer: { text: 'We could book ' },
    });
    const updated = await d.engine.request('/v1/me/export');
    await d.engine.request('/v1/me/import', { backup: updated });
    d.restart();
    const restored = await review('capacity');
    assert.equal(restored.exerciseId, original.exerciseId);
    assert.equal(restored.exercise.promptEs, original.exercise.promptEs);
    assert.equal(restored.answer.text, text);
    assert.equal(restored.token, original.token);
    assert.equal(restored.result, undefined);
    assert.equal((await review('move')).answer.text, 'We could book ');
    assert.equal(
      getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.capacity', 'writing')
        .independentSuccesses,
      1,
    );
    assert.deepEqual(d.state().attempts, snapshot.attempts);
    assert.equal(d.state().xp, snapshot.xp);
  }
});

for (const source of ['study', 'story'] as const)
  test(
    'Automatic feedback counts as a displayed example across Sydney turns · ' + source,
    async () => {
      const d = device();
      if (source === 'story') await play(d, missions[0], source);
      await play(d, missions[1], source, false, 'sydney-closure');
      const path = d[source];
      const shown: string[] = [];
      const retries = [
        'The exposed part of the trail has been closed.',
        'At eleven, gusts may occur in Sydney.',
        'The harbor ferry from Circular Quay could be operating.',
      ];
      const wrong = [
        'The exposed section might be closed.',
        'Gusts will definitely occur at eleven.',
        'The ferry is definitely running.',
      ];
      for (const [i, text] of wrong.entries()) {
        const { token } = (await path()).active!;
        const first = await path({ action: 'answer', token, answer: { text } });
        const example = first.active!.result!.acceptedAnswer!;
        assert.ok(example);
        assert.equal(first.active?.result?.correct, false);
        shown.push(example);
        const retry = (await path({ action: 'retry', token })).active!.token;
        const result = await path({ action: 'answer', token: retry, answer: { text: retries[i] } });
        assert.equal(result.active?.result?.outcome, 'target');
        assert.equal(eventFor(d, retry).modelShownAt, undefined);
        await path({ action: 'advance', token: retry });
      }
      const before = d.state();
      for (const [parts, independent] of [
        [[shown[1], shown[0], shown[2]], false],
        [[retries[2], shown[0], retries[1]], false],
        [retries, true],
        [shown, true],
      ] as const) {
        if (parts === shown) d.tick();
        d.restart(pack, before);
        const { token, stepId } = (await path()).active!;
        assert.equal(stepId, 'sydney-update');
        const text = parts.join(' ');
        const result = await path({ action: 'answer', token, answer: { text } });
        assert.equal(result.active?.result?.outcome, 'target');
        const backup = await d.engine.request('/v1/me/export');
        for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
        d.restart();
        assert.equal((await path()).risk?.history.at(-1)?.answer, text);
        const event = eventFor(d, token);
        assert.equal(event.independent, independent, text);
        assert.deepEqual(event.aids, independent ? [] : ['answer_shown']);
        const m = getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.update', 'writing');
        assert.deepEqual(
          [m.independentSuccesses, m.assistedSuccesses],
          [Number(independent), Number(!independent)],
        );
      }
    },
  );

test('Core 24 restores writing and indirect grammar separately without changing attempts or XP', async () => {
  const rows: typeof frozen = JSON.parse(
    readFileSync(new URL('./sydney-core24.json', import.meta.url), 'utf8'),
  );
  const d = device();
  d.tick();
  d.tick();
  await d.study();
  const saved = d.state();
  for (const { event, attempt } of rows) {
    saved.unifiedLearning.evidence.push(event);
    saved.attempts[event.id] = attempt;
  }
  const find = (id: string) =>
    eventFor(d, rows.find((r) => r.event.exerciseId === 'sydney-' + id)!.event.id);
  for (const intact of [true, false]) {
    const initial = structuredClone(saved);
    if (!intact)
      for (const { event } of rows)
        if (event.outcome === 'context_mismatch') delete initial.attempts[event.id];
    d.restart(pack, initial);
    await d.study();
    const baseline = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(d.state().attempts, initial.attempts);
      assert.equal(d.state().xp, initial.xp);
      assert.deepEqual(d.state().unifiedLearning.evidence, baseline.unifiedLearning.evidence);
      assert.equal(find('update').independent, !intact);
      assert.deepEqual(find('update').aids, intact ? ['answer_shown'] : []);
      assert.equal(find('closure').error, 'risk_probability');
      for (const suffix of ['confirm', 'later']) {
        const receipt = find('follow-' + suffix);
        assert.deepEqual(receipt.targets, [
          { targetId: 'pattern.sydney.follow', dimension: 'writing' },
        ]);
        assert.equal(receipt.previousIdentity?.targets.length, 2);
      }
      const grammar = getUnifiedMastery(
        d.state().unifiedLearning,
        'pattern.sydney.follow',
        'grammar_production',
      );
      assert.equal(grammar.independentSuccesses, 0);
      assert.deepEqual(grammar.pendingErrors, ['question_order']);
      assert.equal(grammar.transfer, 'unverified');
      assert.equal(
        getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.follow', 'writing')
          .independentSuccesses,
        2,
      );
    }
  }
});

const followSkill = 'pattern.sydney.follow';
function assertIndirectPending(d: Device, count: number) {
  const { unifiedLearning: saved } = d.state();
  const grammar = getUnifiedMastery(saved, followSkill, 'grammar_production');
  assert.deepEqual(grammar.pendingErrors, ['question_order']);
  assert.equal(grammar.independentSuccesses, 0);
  assert.equal(grammar.transfer, 'unverified');
  const writing = getUnifiedMastery(saved, followSkill, 'writing');
  assert.equal(writing.independentSuccesses, count);
  if (count === 2) assert.equal(writing.transfer, 'verified');
}
for (const continued of [false, true]) {
  test(
    'Switching to writing preserves indirect order before and after delayed review · continue ' +
      continued,
    async () => {
      const d = device();
      const review = (dim: string, op?: unknown) =>
        d.engine.request<QuickReviewState>(
          '/v1/reviews/quick?source=unified&chapter=australia&target=' +
            encodeURIComponent(dim + ':' + followSkill),
          op,
        );
      const grammar = 'grammar_production';
      await play(d, missions[2], 'study', false, 'sydney-follow');
      await d.study({
        action: 'answer',
        token: (await d.study()).active!.token,
        answer: { text: 'Could you confirm if is the exposed section still closed?' },
      });
      const guided = await review(grammar);
      assert.equal(
        (
          await review(grammar, {
            action: 'answer',
            token: guided.token,
            answer: { text: 'Can you confirm whether the bridge is still closed?' },
          })
        ).guidedSuccess,
        true,
      );
      if (continued) await review(grammar, { action: 'continue', token: guided.token });
      assertIndirectPending(d, 0);
      for (const [i, place] of ['beach', 'park'].entries()) {
        if (i) d.tick();
        const p = await review('writing');
        assert.equal(p.exerciseId, i ? 'sydney-follow-later' : 'sydney-follow-confirm');
        assert.match(p.exercise.promptEs, /Puedes hacer una pregunta directa/);
        const result = await review('writing', {
          action: 'answer',
          token: p.token,
          answer: { text: 'Is the ' + place + ' still closed?' },
        });
        assert.equal(result.result?.outcome, 'target');
        assert.deepEqual(eventFor(d, p.token).targets, [
          { targetId: followSkill, dimension: 'writing' },
        ]);
        await review('writing', { action: 'dismiss', token: p.token });
        const backup = await d.engine.request('/v1/me/export');
        await d.engine.request('/v1/me/import', { backup });
        d.restart();
        await d.study();
        assertIndirectPending(d, i + 1);
      }
    },
  );
}

// Study receipts from 6ce89970 and 606c7ef1, including a Core 25 error cleared by Core 26.
// Registros de Estudio de 6ce89970 y 606c7ef1, incluido un error del núcleo 25 que borró el 26.
const locationHistory: Record<
  string,
  (typeof frozen)[number] & { active?: TravelState['active'] }
> = JSON.parse(readFileSync(new URL('./sydney-core26-reports.json', import.meta.url), 'utf8'));

test('Sydney preserves a genuine location repair and any edited draft through a direct or staged upgrade', async () => {
  const old = parseChapterPack(read('26/australia.json'), 'australia');
  const d = device(old);
  await play(
    d,
    old.story!.chapter.missions[1] as unknown as TravelMission,
    'study',
    false,
    'sydney-closure',
  );
  d.tick();
  const saved = d.state();
  const { genuine, cleared, duration } = locationHistory;
  assert.deepEqual(genuine.attempt, cleared.attempt);
  for (const row of [genuine, cleared, duration]) {
    const initial = structuredClone(saved);
    const study = initial.chapterProgress!.australia.study!;
    const checkpoint = structuredClone(row.active!);
    if (row === cleared) checkpoint.answer.text = 'My edit at the quay.  \n\nA second line.\t';
    Object.assign(study.active!, checkpoint);
    initial.unifiedLearning.evidence.push(row.event);
    initial.attempts[row.event.id] = row.attempt;
    d.restart(pack, initial);
    const view = await d.study();
    const baseline = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let n = 0; n < 2; n++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      const resumed = await d.study();
      const state = d.state();
      assert.deepEqual(resumed.active, view.active);
      assert.deepEqual(resumed.active?.answer, checkpoint.answer);
      assert.deepEqual(resumed.risk, study.risk);
      assert.deepEqual(state.attempts, initial.attempts);
      assert.equal(state.xp, initial.xp);
      assert.deepEqual(state.unifiedLearning.evidence, baseline.unifiedLearning.evidence);
      const receipt = eventFor(d, row.event.id);
      const m = getUnifiedMastery(state.unifiedLearning, 'pattern.sydney.closure', 'writing');
      assert.equal(m.independentSuccesses, 0);
      if (row === duration) {
        assert.equal(receipt.previousIdentity?.error, 'risk_location');
        assert.equal(receipt.languageOutcome, 'ungradable');
        assert.deepEqual(m.pendingErrors, []);
        assert.equal(resumed.active?.retry, true);
        assert.notEqual(resumed.active?.token, checkpoint.token);
        assert.equal(resumed.active?.result, undefined);
      } else {
        assert.equal(receipt.error, 'risk_location');
        assert.equal(receipt.languageOutcome, undefined);
        assert.deepEqual(receipt.targets, genuine.event.targets);
        assert.deepEqual(m.pendingErrors, ['risk_location']);
        assert.equal(resumed.active?.token, checkpoint.token);
        assert.deepEqual(resumed.active?.result, checkpoint.result);
      }
    }
  }
});

test('Sydney removes only verified cross-paragraph credit and leaves ambiguous receipts alone', async () => {
  const d = device();
  d.tick();
  await d.study();
  const { credit25, credit26, valid, wrong, cleared } = locationHistory;
  const rows = [credit25, credit26, valid, wrong, cleared];
  const saved = d.state();
  for (const { event, attempt } of rows) {
    saved.unifiedLearning.evidence.push(event);
    saved.attempts[event.id] = attempt;
  }
  for (const intact of [false, true]) {
    const initial = structuredClone(saved);
    if (!intact) {
      delete initial.attempts[credit25.event.id];
      initial.attempts[credit26.event.id].fingerprint = valid.attempt.fingerprint;
      initial.attempts[cleared.event.id].result.errorType = 'risk_status';
    }
    d.restart(pack, initial);
    await d.study();
    const baseline = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let n = 0; n < 2; n++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(d.state().attempts, initial.attempts);
      assert.equal(d.state().xp, initial.xp);
      assert.deepEqual(d.state().unifiedLearning.evidence, baseline.unifiedLearning.evidence);
      for (const { event } of intact ? [valid, wrong] : rows) {
        assert.deepEqual(eventFor(d, event.id), event);
      }
      if (!intact) continue;
      for (const { event } of [credit25, credit26]) {
        const receipt = eventFor(d, event.id);
        assert.deepEqual(receipt.previousIdentity?.targets, event.targets);
        assert.equal(receipt.outcome, 'target');
        assert.equal(receipt.languageOutcome, 'ungradable');
        assert.deepEqual(receipt.targets, []);
        assert.equal(receipt.independent, false);
      }
      const m = getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.closure', 'writing');
      assert.equal(m.independentSuccesses, 1);
      assert.equal(m.errorCounts.risk_location, 2);
    }
  }
});

test('Core 25 repairs only verified credit and preserves the original answers through repeated imports', async () => {
  const rows: typeof frozen = ['sydney-core25', 'sydney-core25-facts'].flatMap((file) =>
    JSON.parse(readFileSync(new URL('./' + file + '.json', import.meta.url), 'utf8')),
  );
  const d = device();
  d.tick();
  d.tick();
  await d.study();
  const saved = d.state();
  for (const { event, attempt } of rows) {
    saved.unifiedLearning.evidence.push(event);
    saved.attempts[event.id] = attempt;
  }
  const reports = rows.filter(({ event }) => event.exerciseId === 'sydney-closure');
  assert.equal(reports.length, 4);
  for (const intact of [true, false]) {
    const initial = structuredClone(saved);
    if (!intact) delete initial.attempts[reports[0].event.id];
    d.restart(pack, initial);
    await d.study();
    const stable = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let n = 0; n < 2; n++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(d.state().attempts, initial.attempts);
      assert.equal(d.state().xp, initial.xp);
      assert.deepEqual(d.state().unifiedLearning.evidence, stable.unifiedLearning.evidence);
      assertIndirectPending(d, 2);
      for (const { event } of rows.filter(
        ({ event }) => event.exerciseId.startsWith('sydney-follow-') && event.independent,
      )) {
        const receipt = eventFor(d, event.id);
        assert.deepEqual(receipt.previousIdentity?.targets, event.targets);
        assert.deepEqual(receipt.targets, [{ targetId: followSkill, dimension: 'writing' }]);
      }
      for (const [i, { event }] of reports.entries()) {
        const receipt = eventFor(d, event.id);
        if (i >= 2 || (!intact && i === 0)) {
          assert.deepEqual(receipt, event);
          continue;
        }
        assert.deepEqual(receipt.previousIdentity?.targets, event.targets);
        assert.equal(receipt.outcome, 'target');
        assert.equal(receipt.languageOutcome, 'ungradable');
        assert.deepEqual(receipt.targets, []);
        assert.equal(receipt.independent, false);
      }
    }
  }
});

test('An exact closure from the displayed reading is accepted as assisted in Study and Story', async () => {
  for (const source of ['study', 'story'] as const) {
    const d = device();
    if (source === 'story') await play(d, missions[0], source);
    await play(d, missions[1], source, false, 'sydney-closure');
    const token = (await d[source]()).active!.token;
    const text = 'The exposed section is closed until further notice.';
    const next = await d[source]({ action: 'answer', token, answer: { text } });
    assert.equal(next.active?.result?.outcome, 'target');
    assert.equal(next.risk?.history.at(-1)?.answer, text);
    const event = eventFor(d, token);
    assert.equal(event.independent, false);
    assert.deepEqual(event.aids, ['answer_shown']);
    assert.equal(
      getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.closure', 'writing')
        .independentSuccesses,
      0,
    );
  }
});

test('Core 25 keeps a guided question draft and a separate Study journal through upgrade and import', async () => {
  const old = parseChapterPack(read('25/australia.json'), 'australia');
  const d = device(old);
  const chapters = old.story!.chapter.missions as unknown as TravelMission[];
  const review = (op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=grammar_production:pattern.sydney.follow',
      op,
    );
  await play(d, chapters[2], 'study', false, 'sydney-follow');
  await d.study({
    action: 'answer',
    token: (await d.study()).active!.token,
    answer: { text: 'Could you tell me whether is the exposed section still closed?' },
  });
  const support = await review();
  const draft = 'Can you confirm whether the bridge is still\t';
  await review({ action: 'draft', token: support.token, answer: { text: draft } });
  await play(d, chapters[1], 'study', false, 'sydney-notice-journal-free');
  const journal = (await d.study()).active!;
  const text =
    'The wind’s changing.  \n\nI’d review at ten.\nSecond line.\t' +
    'Additional draft.\n'.repeat(46);
  await d.study({ action: 'draft', token: journal.token, answer: { text } });
  const original = d.state();
  const backup = await d.engine.request('/v1/me/export');
  d.restart(pack);
  const check = async () => {
    const view = await d.study();
    const q = await review();
    assert.deepEqual(
      [q.exerciseId, q.token, q.answer.text, q.result],
      [support.exerciseId, support.token, draft, undefined],
    );
    assert.deepEqual(
      [view.active?.stepId, view.active?.token, view.active?.answer.text, view.active?.result],
      [journal.stepId, journal.token, text, undefined],
    );
    assert.deepEqual(view.risk, original.chapterProgress!.australia.study!.risk);
    assert.deepEqual(d.state().attempts, original.attempts);
    assert.equal(d.state().xp, original.xp);
    assertIndirectPending(d, 0);
  };
  await check();
  for (const copy of [backup, await d.engine.request('/v1/me/export')]) {
    for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup: copy });
    d.restart();
    await check();
  }
});

test('After indirect confirmation, switching queues cannot verify transfer with a direct question', async () => {
  const d = device();
  const grammar = 'grammar_production';
  const review = (dim: string, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=' +
        encodeURIComponent(dim + ':' + followSkill),
      op,
    );
  const respond = (dim: string, token: string, text: string) =>
    review(dim, { action: 'answer', token, answer: { text } });
  const mastery = () => getUnifiedMastery(d.state().unifiedLearning, followSkill, grammar);

  await play(d, missions[2], 'study', false, 'sydney-follow');
  const start = d.state();
  const token = (await d.study()).active!.token;
  await d.study({
    action: 'answer',
    token,
    answer: { text: 'Is the exposed section still closed?' },
  });
  assert.equal(mastery().independentSuccesses, 1);
  d.restart(pack, start);
  await d.study({
    action: 'answer',
    token,
    answer: { text: 'Could you tell me whether is the exposed section still closed?' },
  });
  const guide = await review(grammar);
  assert.equal(guide.remediation?.error, 'question_order');
  await respond(grammar, guide.token, 'Can you confirm whether the bridge is still closed?');
  const fresh = await review(grammar, { action: 'continue', token: guide.token });
  assert.equal(fresh.exerciseId, 'sydney-follow-confirm');
  await respond(grammar, fresh.token, 'Could you tell me whether the beach is still closed?');
  await review(grammar, { action: 'dismiss', token: fresh.token });
  const confirmed = d.state();
  const before = mastery();
  assert.equal(before.independentSuccesses, 1);
  assert.equal(before.transfer, 'unverified');
  assert.deepEqual(before.pendingErrors, []);

  d.tick();
  for (const dim of ['writing', grammar]) {
    for (const indirect of [false, true]) {
      d.restart(pack, confirmed);
      const later = await review(dim);
      assert.equal(later.exerciseId, 'sydney-follow-later');
      const result = await respond(
        dim,
        later.token,
        indirect ? 'Could you confirm if the park is still closed?' : 'Is the park still closed?',
      );
      assert.equal(
        result.result?.outcome,
        dim === grammar && !indirect ? 'communication_only' : 'target',
      );
      const backup = await d.engine.request('/v1/me/export');
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      const receipt = eventFor(d, later.token);
      assert.equal(receipt.independent, true);
      assert.deepEqual(
        receipt.targets.map((t) => t.dimension),
        indirect ? ['writing', grammar] : ['writing'],
      );
      if (indirect) {
        assert.equal(mastery().independentSuccesses, 2);
        assert.equal(mastery().transfer, 'verified');
      } else assert.deepEqual(mastery(), before);
      if (dim === 'writing')
        assert.equal(
          getUnifiedMastery(d.state().unifiedLearning, followSkill, 'writing').transfer,
          'verified',
        );
    }
  }
});

// Four consecutive real answer receipts from Core 26 (606c7ef1), eight days apart.
// Cuatro respuestas consecutivas del núcleo 26 (606c7ef1) con un intervalo de ocho días.
test('Core 26 preserves the confirmed indirect answer and removes only proven false transfer', async () => {
  const rows: typeof frozen = JSON.parse(
    readFileSync(new URL('./sydney-core26-follow.json', import.meta.url), 'utf8'),
  );
  const d = device();
  d.tick();
  d.tick();
  await d.study();
  const saved = d.state();
  for (const { event, attempt } of rows) {
    saved.unifiedLearning.evidence.push(event);
    saved.attempts[event.id] = attempt;
  }
  const last = rows.at(-1)!.event;
  assert.equal(
    getUnifiedMastery(saved.unifiedLearning, followSkill, 'grammar_production').transfer,
    'verified',
  );
  for (const intact of [true, false]) {
    const initial = structuredClone(saved);
    if (!intact) delete initial.attempts[last.id];
    d.restart(pack, initial);
    await d.study();
    const stable = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      const state = d.state();
      assert.deepEqual(state.attempts, initial.attempts);
      assert.equal(state.xp, initial.xp);
      assert.deepEqual(state.unifiedLearning.evidence, stable.unifiedLearning.evidence);
      for (const { event } of rows.slice(0, -1)) assert.deepEqual(eventFor(d, event.id), event);
      const receipt = eventFor(d, last.id);
      if (intact) {
        assert.deepEqual(receipt.previousIdentity?.targets, last.targets);
        assert.deepEqual(receipt.targets, [{ targetId: followSkill, dimension: 'writing' }]);
      } else assert.deepEqual(receipt, last);
      const grammar = getUnifiedMastery(state.unifiedLearning, followSkill, 'grammar_production');
      assert.deepEqual(grammar.pendingErrors, []);
      assert.equal(grammar.independentSuccesses, intact ? 1 : 2);
      assert.equal(grammar.transfer, intact ? 'unverified' : 'verified');
      assert.equal(
        getUnifiedMastery(state.unifiedLearning, followSkill, 'writing').transfer,
        'verified',
      );
    }
  }
});

test('Sydney records the reading before submission and keeps the other mode independent for new wording', async () => {
  const d = device();
  await play(d, missions[0], 'story');
  await play(d, missions[1], 'story', false, 'sydney-closure');
  const quote = 'The exposed section is closed until further notice.';
  assert.ok(task('compare-read').exercise.passage?.includes(quote));
  d.tick();
  const before = d.state();
  const submit = async (text: string, independent: boolean) => {
    const { token } = (await d.story()).active!;
    const view = await d.story({ action: 'answer', token, answer: { text } });
    assert.equal(view.active?.result?.outcome, 'target');
    assert.equal(view.risk?.history.at(-1)?.answer, text);
    assert.equal(eventFor(d, token).independent, independent);
    assert.deepEqual(eventFor(d, token).aids, independent ? [] : ['answer_shown']);
  };
  await submit(quote, true);
  d.restart(pack, before);
  await play(d, missions[1], 'study', false, 'sydney-compare-read');
  const reading = (await d.study()).active!;
  assert.equal(reading.result, undefined);
  const backup = await d.engine.request('/v1/me/export');
  for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
  d.restart();
  const snapshot = d.state();
  await submit(quote, false);
  const shown = snapshot.unifiedLearning.evidence.filter(
    (e) => e.source === 'study' && e.exerciseId === reading.stepId,
  );
  assert.equal(shown.length, 1);
  assert.equal(shown[0].activity, 'introduced');
  assert.deepEqual(shown[0].targets, []);
  d.restart(pack, snapshot);
  await submit('The exposed section at Bondi is closed.', true);
  d.restart(pack, snapshot);
  d.tick();
  assert.equal((await d.study()).active?.stepId, reading.stepId);
  await submit(quote, true);
  d.restart(pack, snapshot);
  const resumed = await d.study({ action: 'start', missionId: missions[1].id });
  assert.equal(resumed.active?.stepId, reading.stepId);
  await submit(quote, false);
});

test('Sydney distinguishes a copied trigger inside the handover from a new review condition', async () => {
  const d = device();
  await play(d, missions[5], 'study', false, 'sydney-notify');
  assert.equal((await d.study()).risk?.agreed, 'ferry');
  const shown = task('guidance-practice').exercise.passage;
  assert.equal(shown, 'We should reassess the plan if the service changes.');
  const snapshot = d.state();
  for (const [condition, independent] of [
    [shown, false],
    ['We should reassess our decision if the ferry service changes.', true],
    [shown, true],
  ] as const) {
    if (independent && condition === shown) d.tick();
    d.restart(pack, snapshot);
    const token = (await d.study()).active!.token;
    const text: string = 'The ferry is running.\n\nWe agreed to take the ferry. ' + condition;
    const result = await d.study({ action: 'answer', token, answer: { text } });
    assert.equal(result.active?.result?.outcome, 'target');
    assert.equal(result.risk?.handover, text);
    assert.equal(eventFor(d, token).independent, independent);
    assert.deepEqual(eventFor(d, token).aids, independent ? [] : ['answer_shown']);
  }
});

test('Sydney quick review keeps reused feedback assisted in both directions between a fact and a report', async () => {
  const d = device();
  const wrong = 'The exposed section might be closed.';
  await play(d, missions[1], 'study', false, 'sydney-closure');
  const answer = async (text: string) =>
    d.study({
      action: 'answer',
      token: (await d.study()).active!.token,
      answer: { text },
    });
  const failed = await answer(wrong);
  assert.equal(failed.active?.result?.errorType, 'risk_probability');
  await d.study({ action: 'retry', token: failed.active!.token });
  for (const name of ['closure', 'gusts', 'unknown']) {
    const result = await answer(task(name).exercise.acceptedAnswers[0]);
    await d.study({ action: 'advance', token: result.active!.token });
  }
  const report = await answer(
    wrong + ' There could be gusts at eleven. The ferry might still be running.',
  );
  assert.equal(report.active?.result?.errorType, 'risk_probability');
  const before = d.state();
  const review = (name: string, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=' +
        encodeURIComponent('writing:pattern.sydney.' + name),
      op,
    );
  const fresh = async (name: string) => {
    const guided = await review(name);
    assert.equal(guided.exerciseId, 'sydney-' + name + '-guided');
    const support = await review(name, {
      action: 'answer',
      token: guided.token,
      answer: { text: task(name + '-guided').exercise.acceptedAnswers[0] },
    });
    assert.equal(support.guidedSuccess, true);
    const confirmation = await review(name, { action: 'continue', token: guided.token });
    assert.equal(confirmation.exerciseId, 'sydney-' + name + '-confirm');
    return confirmation.token;
  };
  const closure = 'The beach is closed.';
  const otherFacts = ' There could be gusts at two. The train might still be running.';
  for (const [from, to] of [
    ['closure', 'update'],
    ['update', 'closure'],
  ]) {
    d.restart(pack, before);
    const first = await fresh(from);
    const suffix = from === 'update' ? otherFacts : '';
    const result = await review(from, {
      action: 'answer',
      token: first,
      answer: { text: 'The beach might be closed.' + suffix },
    });
    assert.equal(result.result?.acceptedAnswer, closure + suffix);
    assert.ok(eventFor(d, first).modelShownDigest);
    await review(from, { action: 'dismiss', token: first });
    const token = await fresh(to);
    const snapshot = d.state();
    for (const [fact, independent] of [
      [closure, false],
      ['The beach has been closed.', true],
      ['The bulletin confirms the beach is closed.', false],
      ['The bulletin confirms the beach has been closed.', true],
    ] as const) {
      d.restart(pack, snapshot);
      const text = fact + (to === 'update' ? otherFacts : '');
      const submitted = await review(to, { action: 'answer', token, answer: { text } });
      assert.equal(submitted.result?.outcome, 'target');
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      const event = eventFor(d, token);
      assert.equal(event.independent, independent);
      assert.deepEqual(event.aids, independent ? [] : ['answer_shown']);
      const mastery = getUnifiedMastery(
        d.state().unifiedLearning,
        'pattern.sydney.' + to,
        'writing',
      );
      assert.equal(mastery.independentSuccesses, Number(independent));
      assert.deepEqual(mastery.pendingErrors, independent ? [] : ['risk_probability']);
    }
  }
});

test('Sydney trigger corrections retain should in the decision and the guided review', async () => {
  const d = device();
  await play(d, missions[5], 'study', false, 'sydney-trigger');
  const token = (await d.study()).active!.token;
  const before = (await d.study()).risk;
  const original = d.state();
  const named = await d.study({
    action: 'answer',
    token,
    answer: { text: 'We should reassess the plan if the harbor ferry service will change.' },
  });
  assert.equal(named.active?.result?.errorType, 'risk_first');
  assert.deepEqual(named.risk, before);
  assert.deepEqual(
    getUnifiedMastery(d.state().unifiedLearning, 'pattern.sydney.trigger', 'grammar_production')
      .pendingErrors,
    ['risk_first'],
  );
  const repair = await d.engine.request<QuickReviewState>(
    '/v1/reviews/quick?source=unified&chapter=australia&target=grammar_production:pattern.sydney.trigger',
  );
  assert.equal(repair.exerciseId, 'sydney-trigger-guided');
  assert.match(repair.explanation!, /we should/i);
  d.restart(pack, original);
  const failed = await d.study({
    action: 'answer',
    token,
    answer: { text: 'If the service will change, we should reassess the plan.' },
  });
  assert.deepEqual(failed.risk, before);
  const correction = (text: string) => {
    assert.match(text, /presente.*if/i);
    assert.match(text, /we should/i);
    assert.doesNotMatch(text, /\bwill\b/i);
  };
  assert.equal(failed.active?.result?.errorType, 'risk_first');
  correction(failed.active!.result!.feedbackEs);
  const review = (op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=grammar_production:pattern.sydney.trigger',
      op,
    );
  const guided = await review();
  assert.equal(guided.exerciseId, 'sydney-trigger-guided');
  correction(guided.explanation!);
  const snapshot = d.state();
  const respond = (text: string) =>
    review({ action: 'answer', token: guided.token, answer: { text } });
  const incorrect = await respond('If the lift will stop working, we should reassess the plan.');
  assert.equal(incorrect.result?.errorType, 'risk_first');
  correction(incorrect.result!.feedbackEs);
  d.restart(pack, snapshot);
  assert.notEqual(
    (await respond('If the lift stops working, we will reassess the plan.')).result?.outcome,
    'target',
  );
  d.restart(pack, snapshot);
  const right = await respond('If the lift stops working, we should reassess the plan.');
  assert.equal(right.guidedSuccess, true);
  assert.equal(eventFor(d, guided.token).independent, false);
});

// Offline Study and Quick Review receipts from Cores 25, 26 and 27, including the duplicate blank checkpoint.
// Registros sin conexión de Estudio y Repaso rápido de los núcleos 25, 26 y 27, incluida la copia en blanco.
type SydneyRepairDraft = NonNullable<OfflineState['travelQuickReview']>;
const stagedHistory: {
  reports: Record<
    'guide' | 'location' | 'legitimate' | 'feedback' | 'copied',
    (typeof frozen)[number]
  >;
  core25: (typeof frozen)[number];
  core26: (typeof frozen)[number];
  core27: (typeof frozen)[number];
  guided: (typeof frozen)[number];
} & Record<
  'support' | 'confirmation',
  Record<'live' | 'parked' | 'replacement', SydneyRepairDraft>
> = JSON.parse(readFileSync(new URL('./sydney-core27-history.json', import.meta.url), 'utf8'));

test('Core 27 removes only proven report penalties and copied confirmation credit on upgrade', async () => {
  const d = device();
  await d.study();
  const { guide, location, legitimate, feedback, copied } = stagedHistory.reports;
  const start = d.state();
  for (const proof of ['intact', 'missing', 'mismatch'] as const) {
    const initial = structuredClone(start);
    const rows = [guide, proof === 'intact' ? location : legitimate, feedback, copied];
    for (const { event, attempt } of rows) {
      initial.unifiedLearning.evidence.push(structuredClone(event));
      initial.attempts[event.id] = structuredClone(attempt);
    }
    if (proof === 'missing') {
      delete initial.attempts[guide.event.id];
      delete initial.attempts[feedback.event.id];
    }
    if (proof === 'mismatch') {
      initial.attempts[guide.event.id].fingerprint = location.attempt.fingerprint;
      initial.attempts[feedback.event.id].result.acceptedAnswer = 'The bridge is closed.';
    }
    d.restart(pack, initial);
    await d.study();
    const stable = d.state();
    const backup = await d.engine.request('/v1/me/export');
    for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
    d.restart();
    await d.study();
    assert.deepEqual(d.state().attempts, initial.attempts);
    assert.equal(d.state().xp, initial.xp);
    assert.deepEqual(d.state().unifiedLearning.evidence, stable.unifiedLearning.evidence);
    if (proof !== 'intact') {
      assert.deepEqual(stable.unifiedLearning.evidence, initial.unifiedLearning.evidence);
      continue;
    }
    for (const { event } of [guide, location]) {
      const receipt = eventFor(d, event.id);
      assert.equal(receipt.previousIdentity?.error, event.error);
      assert.equal(receipt.languageOutcome, 'ungradable');
      assert.deepEqual(receipt.targets, []);
    }
    const revised = eventFor(d, copied.event.id);
    assert.equal(revised.previousIdentity?.independent, true);
    assert.equal(revised.independent, false);
    assert.deepEqual(revised.aids, ['answer_shown']);
    const writing = getUnifiedMastery(stable.unifiedLearning, 'pattern.sydney.closure', 'writing');
    assert.equal(writing.independentSuccesses, 0);
    assert.deepEqual(writing.pendingErrors, []);
  }
});

test('A staged location repair recovers its real guided or confirmation draft and hint across imports', async () => {
  const d = device();
  await play(d, missions[1], 'study', false, 'sydney-closure');
  const start = d.state();
  const reviewKey = 'writing:pattern.sydney.closure';
  const review = (op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?source=unified&chapter=australia&target=' + reviewKey,
      op,
    );
  for (const phase of ['support', 'confirmation'] as const) {
    const { live, parked, replacement } = stagedHistory[phase];
    for (const core of ['core25', 'core26', 'core27'] as const) {
      const initial = structuredClone(start);
      const rows = [
        stagedHistory[core],
        ...(phase === 'confirmation' ? [stagedHistory.guided] : []),
      ];
      for (const { event, attempt } of rows) {
        initial.unifiedLearning.evidence.push(event);
        initial.attempts[event.id] = attempt;
      }
      initial.travelReviewCheckpoints =
        core === 'core25'
          ? { ['remediation:' + reviewKey]: live }
          : {
              ['sydney-draft:' + parked.token]: parked,
              ...(core === 'core27' && { ['remediation:' + reviewKey]: replacement }),
            };
      d.restart(pack, initial);
      await d.study();
      const saved = await review();
      assert.deepEqual(
        [saved.exerciseId, saved.token, saved.answer, saved.hint, saved.remediation],
        [live.exerciseId, live.token, live.answer, true, live.remediation],
        core + ' ' + phase,
      );
      const backup = await d.engine.request('/v1/me/export');
      for (let n = 0; n < 2; n++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      assert.deepEqual(await review(), saved);
      const state = d.state();
      assert.deepEqual(state.attempts, initial.attempts);
      assert.equal(state.xp, initial.xp);
      assert.deepEqual(
        state.chapterProgress!.australia.study!.risk,
        initial.chapterProgress!.australia.study!.risk,
      );
      assert.deepEqual(Object.keys(state.travelReviewCheckpoints!), ['remediation:' + reviewKey]);
      const result = await review({
        action: 'answer',
        token: saved.token,
        answer: { text: saved.answer.text + 'closed.' },
      });
      assert.equal(result.result?.outcome, 'target');
      const receipt = eventFor(d, saved.token);
      assert.equal(receipt.independent, false);
      assert.ok(receipt.aids.includes('hint'));
      const writing = getUnifiedMastery(
        d.state().unifiedLearning,
        'pattern.sydney.closure',
        'writing',
      );
      assert.equal(writing.independentSuccesses, 0);
      assert.deepEqual(writing.pendingErrors, ['risk_location']);
    }
  }
});

for (const mode of ['Study', 'Quick Review'] as const)
  test('Sydney resumes one draft through two prerequisite updates in ' + mode, async () => {
    const d = device(draft);
    const old = draft.story!.chapter.missions[2] as unknown as TravelMission;
    await play(d, old, 'study', false, 'sydney-follow');
    const quick = mode === 'Quick Review';
    if (quick) {
      const failed = await d.study({
        action: 'answer',
        token: (await d.study()).active!.token,
        answer: { text: 'Could you tell me whether is the exposed section still closed?' },
      });
      assert.equal(failed.active?.result?.errorType, 'question_order');
    }
    const resume = async (op?: TravelOperation) =>
      quick
        ? d.engine.request<QuickReviewState>(
            '/v1/reviews/quick?source=unified&chapter=australia&target=grammar_production:pattern.sydney.follow',
            op,
          )
        : (await d.study(op)).active!;
    const { token } = await resume();
    const subject = quick ? 'the bridge' : 'the exposed section';
    const answer = { text: 'Could you confirm whether ' + subject + '\t' };
    await resume({ action: 'draft', token, answer });
    const before = d.state();
    const exerciseId = quick ? 'sydney-follow-guided' : 'sydney-follow';
    const preparations = () =>
      d
        .state()
        .unifiedLearning.evidence.filter(
          (e) => e.exerciseId === exerciseId && e.format === 'instruction',
        );

    for (const version of [27, 28].map((n) =>
      parseChapterPack(read(n + '/australia.json'), 'australia'),
    )) {
      d.restart(version);
      const pending = await resume();
      assert.equal(pending.token, token);
      assert.deepEqual(pending.answer, answer);
      assert.ok(pending.prerequisiteInstruction);
      const prepared = await resume({ action: 'prepare', token });
      assert.equal(prepared.prerequisiteInstruction, undefined, 'Core ' + version.revision);
      await resume({ action: 'prepare', token });
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      const saved = await resume();
      assert.equal(saved.token, token);
      assert.deepEqual(saved.answer, answer);
      assert.equal(saved.prerequisiteInstruction, undefined);
      assert.equal(saved.result, undefined);
      assert.deepEqual(d.state().attempts, before.attempts);
      assert.equal(d.state().xp, before.xp);
    }
    d.restart(pack);
    const current = await resume();
    assert.equal(current.token, token);
    assert.deepEqual(current.answer, answer);
    assert.equal(current.prerequisiteInstruction, undefined);
    const seen = preparations();
    assert.deepEqual(
      seen.map((e) => e.materialVersion),
      ['australia:27', 'australia:28'],
    );
    assert.equal(seen[0].teaches?.[0].id, 'pattern.sydney.follow');
    assert.match(seen[1].teaches?.[0].form ?? '', /please/);
    const submitted = await resume({
      action: 'answer',
      token,
      answer: { text: answer.text + 'is still closed?' },
    });
    assert.equal(submitted.result?.outcome, 'target');
    assert.equal(eventFor(d, token).independent, false);
    assert.ok(eventFor(d, token).aids.includes('guided'));
    if (quick) assertIndirectPending(d, 0);
  });

// Captured offline, with the confirmation submitted before the Core 28 upgrade.
// Registros sin conexión con la confirmación enviada antes de instalar el núcleo 28.
const history28: {
  events: typeof frozen;
  draft: SydneyRepairDraft;
  duplicate: SydneyRepairDraft;
  upgraded: SydneyRepairDraft;
  reading: (typeof frozen)[number]['event'];
} & Record<'copy' | 'penalty' | 'genuine', (typeof frozen)[number]> = JSON.parse(
  readFileSync(new URL('./sydney-core28-history.json', import.meta.url), 'utf8'),
);

test('Sydney keeps earned credit and restores only a proven hinted duplicate after submission', async () => {
  const d = device();
  await d.study();
  const start = d.state();
  const reviewKey = 'writing:pattern.sydney.closure';
  for (const proof of ['submitted', 'dismissed', 'unassisted', 'missing', 'different'] as const) {
    const initial = structuredClone(start);
    const { events, draft, duplicate, upgraded } = structuredClone(history28);
    const saved = proof === 'dismissed' ? upgraded : draft;
    const receipt = events[2].event;
    for (const { event, attempt } of events) {
      initial.unifiedLearning.evidence.push(event);
      initial.attempts[event.id] = attempt;
    }
    if (proof === 'unassisted') delete saved.hint;
    if (proof === 'missing') delete initial.attempts[events[1].event.id];
    if (proof === 'different') saved.reviewKey = 'writing:pattern.sydney.gusts';
    initial.travelReviewCheckpoints = {
      ['sydney-draft:' + saved.token]: saved,
      ...(proof !== 'dismissed' && { ['remediation:' + reviewKey]: duplicate }),
    };
    d.restart(pack, initial);
    await d.study();
    const stable = d.state();
    const corrected = proof === 'submitted' || proof === 'dismissed';
    const event = eventFor(d, receipt.id);
    assert.equal(event.independent, !corrected, proof);
    if (corrected) {
      assert.equal(event.previousIdentity?.independent, true);
      assert.deepEqual(event.aids, ['hint']);
      const draft = Object.values(stable.travelReviewCheckpoints!).find(
        (c) => c.token === saved.token,
      );
      assert.deepEqual(draft?.answer, saved.answer);
      assert.ok(draft?.hint);
    } else assert.deepEqual(event, receipt);
    const mastery = getUnifiedMastery(stable.unifiedLearning, 'pattern.sydney.closure', 'writing');
    assert.equal(mastery.independentSuccesses, corrected ? 0 : 1, proof);
    assert.deepEqual(mastery.pendingErrors, corrected ? ['risk_location'] : []);
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
    d.restart();
    await d.study();
    assert.deepEqual(d.state().unifiedLearning, stable.unifiedLearning);
    assert.deepEqual(d.state().travelReviewCheckpoints, stable.travelReviewCheckpoints);
    assert.deepEqual(d.state().attempts, initial.attempts);
    assert.equal(d.state().xp, initial.xp);
  }
});

test('Core 28 receipts distinguish a false location penalty, wrong location and copied support', async () => {
  const d = device();
  await d.study();
  const start = d.state();
  for (const proof of ['penalty', 'genuine', 'copy', 'unseen'] as const) {
    const initial = structuredClone(start);
    const { event, attempt } = history28[proof === 'unseen' ? 'copy' : proof];
    if (proof === 'copy') initial.unifiedLearning.evidence.push(history28.reading);
    initial.unifiedLearning.evidence.push(event);
    initial.attempts[event.id] = attempt;
    d.restart(pack, initial);
    await d.study();
    const after = eventFor(d, event.id);
    if (proof === 'penalty') {
      assert.equal(after.error, undefined);
      assert.equal(after.languageOutcome, 'ungradable');
      assert.equal(after.previousIdentity?.error, 'risk_location');
      assert.deepEqual(after.targets, []);
    } else if (proof === 'copy') {
      assert.equal(after.independent, false);
      assert.deepEqual(after.aids, ['answer_shown']);
    } else assert.deepEqual(after, event);
    const backup = await d.engine.request('/v1/me/export');
    for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
    assert.deepEqual(eventFor(d, event.id), after);
    assert.deepEqual(d.state().attempts, initial.attempts);
    assert.equal(d.state().xp, initial.xp);
  }
});

test('A complete copied supporting sentence counts as exposure in any position', async () => {
  const d = device();
  await play(d, missions[1], 'study', false, 'sydney-closure');
  const before = d.state();
  const claim = 'The exposed section at Bondi is closed.';
  const ferry = 'Ferry service is subject to confirmation by the operator.';
  const shelter = 'The sheltered route remains open.';
  for (const [text, copied] of [
    [claim, false],
    [claim + ' ' + ferry, true],
    [shelter + ' ' + claim, true],
    [claim + '\n\n' + shelter + ' ' + ferry, true],
    [claim + ' The sheltered path remains open.', false],
  ] as const) {
    d.restart(pack, before);
    const token = (await d.study()).active!.token;
    await d.study({ action: 'answer', token, answer: { text } });
    const event = eventFor(d, token);
    assert.equal(event.outcome, 'target');
    assert.equal(event.independent, !copied, text);
    assert.deepEqual(event.aids, copied ? ['answer_shown'] : []);
  }
});

test('Core 24 failures retain assistance through all intermediate releases and repeated imports', async () => {
  const fixtures: {
    events: typeof history28.events;
    checkpoints: NonNullable<OfflineState['travelReviewCheckpoints']>;
  }[] = JSON.parse(readFileSync(new URL('./sydney-core29-history.json', import.meta.url), 'utf8'));
  assert.equal(fixtures.length, 2);
  const d = device();
  await d.study();
  const start = d.state();
  for (const fixture of fixtures)
    for (const hinted of [true, false]) {
      const initial = structuredClone(start);
      const { events, checkpoints } = structuredClone(fixture);
      for (const { event, attempt } of events) {
        initial.unifiedLearning.evidence.push(event);
        initial.attempts[event.id] = attempt;
      }
      const key = Object.keys(checkpoints).find((k) => k.startsWith('sydney-draft:'))!;
      assert.ok(checkpoints[key].hint);
      if (!hinted) delete checkpoints[key].hint;
      initial.travelReviewCheckpoints = checkpoints;
      d.restart(pack, initial);
      await d.study();
      const stable = d.state();
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      await d.study();
      for (const state of [stable, d.state()]) {
        const event = state.unifiedLearning.evidence.find((e) => e.id === events[2].event.id)!;
        assert.equal(event.independent, !hinted);
        assert.deepEqual(event.aids, hinted ? ['hint'] : []);
        if (hinted) assert.equal(event.previousIdentity?.independent, true);
        const mastery = getUnifiedMastery(
          state.unifiedLearning,
          'pattern.sydney.closure',
          'writing',
        );
        assert.equal(mastery.independentSuccesses, hinted ? 0 : 1);
        assert.deepEqual(mastery.pendingErrors, hinted ? ['risk_location'] : []);
        const matches = Object.values(state.travelReviewCheckpoints!).filter(
          (q) => q.token === checkpoints[key].token,
        );
        assert.equal(matches.length, 1);
        const draft = matches[0];
        assert.equal(draft.token, checkpoints[key].token);
        assert.deepEqual(draft.answer, checkpoints[key].answer);
        assert.equal(draft.hint, checkpoints[key].hint);
        assert.deepEqual(state.attempts, initial.attempts);
        assert.equal(state.xp, initial.xp);
      }
      assert.deepEqual(d.state().unifiedLearning, stable.unifiedLearning);
    }
});

test('Core 29 preserves an unfinished contrast and reopens a rejected one without retroactive credit', async () => {
  const old = parseChapterPack(read('29/australia.json'), 'australia');
  const d = device(old);
  await play(
    d,
    old.story!.chapter.missions[2] as unknown as TravelMission,
    'study',
    false,
    'sydney-whereas',
  );
  const before = d.state(),
    view = await d.study(),
    token = view.active!.token;
  for (const submitted of [false, true]) {
    d.restart(old, before);
    const answer = {
      text: submitted
        ? 'The exposed section at Bondi is closed, whereas the sheltered trail is open.'
        : 'The exposed section at Bondi  \r\n',
    };
    if (submitted) {
      const rejected = await d.study({ action: 'answer', token, answer });
      assert.equal(rejected.active?.result?.outcome, 'ungradable');
    } else await d.study({ action: 'draft', token, answer });
    const saved = d.state(),
      backup = await d.engine.request('/v1/me/export');
    d.restart(pack);
    for (let i = 0; i < 3; i++) {
      if (i) await d.engine.request('/v1/me/import', { backup });
      const resumed = await d.study();
      assert.equal(resumed.active?.stepId, 'sydney-whereas');
      assert.deepEqual(resumed.active?.answer, answer);
      assert.equal(resumed.active.result, undefined);
      assert.deepEqual(resumed.risk, view.risk);
      const after = d.state();
      assert.deepEqual(after.attempts, saved.attempts);
      assert.equal(after.xp, saved.xp);
      assert.equal(
        getUnifiedMastery(after.unifiedLearning, task('whereas').exercise.skillId, 'writing')
          .independentSuccesses,
        0,
      );
      if (submitted) {
        assert.equal(resumed.active.retry, true);
        assert.notEqual(resumed.active.token, token);
        assert.deepEqual(
          eventFor(d, token),
          saved.unifiedLearning.evidence.find((e) => e.id === token),
        );
      }
    }
  }
});
