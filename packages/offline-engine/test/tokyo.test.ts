import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  contrasts,
  composition,
  corrections,
  handover,
  condition,
  preference,
} from './tokyo-probes';
import { beginGallery, evaluateGallery, galleryDecision, galleryAllows } from '../src/gallery';
import { assessGallery } from '../src/gallery-assessment';
import { type ExitView } from '../src/band-exit';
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

const pack = parseChapterPack(read('8/tokyo.json'), 'tokyo');
const reviewed = parseChapterPack(read('7/tokyo.json'), 'tokyo');
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'tokyo-' + name)!;
const day = 86400000;
function device(initial = pack) {
  let active = initial,
    seq = 0,
    now = Date.UTC(2026, 11, 13, 9, 10),
    saved: string;
  const voice = listeningFixture(() => (active.revision === 7 ? 3 : 4));
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      getChapterCards: async (id) => (id === 'tokyo' ? active : null),
      clock: () => now,
      randomId: () => 'tokyo-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=tokyo&source=' + source, op);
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
  const pos = steps.findIndex((s) => s.type === 'exercise' && s.galleryTurn === 'board');
  if (reverse && pos >= 0) steps.splice(pos, 3, ...steps.slice(pos, pos + 3).reverse());
  for (const s of steps) {
    if (
      reverse &&
      s.type === 'exercise' &&
      (s.galleryTurn === 'approval' || s.galleryTurn === 'absence')
    ) {
      view = await path({
        action: 'scenarioSpeaker',
        token: view.active!.token,
        personId: s.galleryTurn,
      });
    }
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
        else await path(d.voice.travel('tokyo', s, token));
      }
      const answer = e.options
        ? { optionId: e.correctOptionId }
        : { text: e.acceptedAnswers[reverse && s.galleryTurn === 'offer' ? 1 : 0] };
      if (!reverse && source === 'story' && s.galleryTurn === 'delivery') answer.text = handover;
      if (!reverse && source === 'story' && s.galleryTurn === 'conditional')
        answer.text = condition;
      if (s.galleryTurn === 'delivery') assert.equal(view.gallery?.handover, 'pending');
      if (
        !reverse &&
        source === 'story' &&
        (s.galleryTurn === 'conditional' || s.galleryTurn === 'delivery')
      ) {
        const cases =
          s.galleryTurn === 'conditional'
            ? [corrections[2][1], corrections[3][1], "We'll use the signs if we get approval."]
            : [handover.replace('Luz', 'Sam'), handover + ' Publish the journal.'];
        for (const text of cases) {
          const branch = device();
          branch.restart(pack, d.state());
          const rejected = await branch.story({ action: 'answer', token, answer: { text } });
          assert.deepEqual(rejected.gallery, view.gallery);
          assert.equal(rejected.active?.result?.correct, false);
          assert.equal(rejected.stamps.tokyo, undefined);
          const event = evidence(branch, token);
          if (text.includes("don't")) {
            assert.equal(event.outcome, 'communication_only');
            assert.deepEqual(event.targets, [
              { targetId: 'pattern.tokyo.condition', dimension: 'writing' },
            ]);
          } else assert.notEqual(event.outcome, 'communication_only');
        }
      }
      if (s.id === 'tokyo-progress-journal-free') {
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
      const [receipt] = events();
      assert.equal(receipt.source, source);
      if (
        s.galleryTurn === 'delivery' ||
        s.galleryTurn === 'who' ||
        s.galleryTurn === 'conditional'
      ) {
        assert.equal(
          view.gallery?.handover,
          { delivery: 'sent', who: 'clarified', conditional: 'confirmed' }[s.galleryTurn],
        );
        assert.equal(receipt.independent, true);
        assert.deepEqual(receipt.targets, s.targets);
        assert.equal(JSON.parse(d.state().attempts[token].fingerprint).answer.text, answer.text);
        assert.equal(d.state().attempts[token].result.outcome, 'target');
      }
      assert.ok(receipt.targets.every((t) => t.dimension !== 'speaking'));
      if (s.audio) assert.equal(receipt.independent, !reverse);
      if (s.galleryTurn) {
        assert.equal(view.gallery?.history.at(-1)?.turn, s.galleryTurn);
        assert.equal(evaluateGallery(view.gallery, s, answer, source === 'study').state, undefined);
        if (s.storyReply || s.storyReplies)
          assert.equal(
            travelStoryReply(s, view.active!)?.line.en,
            view.gallery?.history.at(-1)?.reply,
          );
      }
      await path({ action: 'answer', token, answer });
      assert.deepEqual(events(), [receipt]);
    }
    view = await path({ action: 'advance', token });
  }
  assert.ok(view.active?.finished, m.id);
  await path({ action: 'dismiss', token: view.active.token });
  d.restart();
}
const journal = {
  subject: 'origami',
  purpose: 'journal',
  action: 'photograph',
  audience: 'private',
} as const;
const drawing = {
  subject: 'drawing',
  purpose: 'exhibition',
  action: 'display',
  audience: 'gallery',
} as const;
const exit = (d: Device, op?: unknown) =>
  d.engine.request<ExitView>('/v1/band-exit?chapter=tokyo', op);
test('Tokyo separates people, purposes, requests, grants and withdrawals', () => {
  let state = beginGallery(missions[0]);
  assert.equal(galleryDecision(state, journal), 'unknown');
  assert.equal(
    evaluateGallery(
      state,
      task('notify'),
      { text: task('notify').exercise.acceptedAnswers[0] },
      false,
    ).state,
    undefined,
  );
  for (const s of core.filter((s) => s.galleryTurn)) {
    const answer = s.exercise.options
      ? { optionId: s.exercise.correctOptionId }
      : { text: s.exercise.acceptedAnswers[0] };
    if (s.galleryTurn === 'delivery') {
      assert.equal(evaluateGallery({ ...state, version: 1 }, s, answer, false).state, undefined);
      const bad = structuredClone(state);
      bad.tasks[2].status = 'completed';
      assert.equal(evaluateGallery(bad, s, answer, false).state, undefined);
    }
    state = evaluateGallery(state, s, answer, false).state!;
    assert.ok(state, s.id);
    if (s.galleryTurn === 'ask') assert.equal(galleryDecision(state, journal), 'requested');
    if (s.galleryTurn === 'guest') {
      assert.ok(galleryAllows(state, journal) && galleryAllows(state, drawing));
      for (const proposal of [
        { ...journal, flash: true },
        { ...journal, visitors: true },
        { ...journal, subject: 'Eva' },
        { ...journal, action: 'publish', purpose: 'online', audience: 'public' },
        { ...drawing, subject: 'origami' },
      ] as const)
        assert.equal(galleryAllows(state, proposal), false);
    }
    if (s.galleryTurn === 'absence') {
      assert.equal(galleryDecision(state, drawing), 'withdrawn');
      assert.ok(state.permissions.some((p) => p.subject === 'drawing' && p.decision === 'granted'));
      assert.equal(state.approval, 'unknown');
    }
    if (s.galleryTurn === 'approval') {
      const proposal = { ...drawing, subject: 'labels', action: 'print' } as const;
      assert.equal(galleryDecision(state, proposal), 'awaiting');
      assert.equal(galleryAllows(state, proposal), false);
    }
    if (s.galleryTurn === 'rumor') {
      assert.equal(state.notice, task('venue-listen').audio);
      assert.equal(state.access, undefined);
    }
  }
});
for (const reverse of [false, true])
  test('Tokyo offline, restart, duplicate submissions and inquiry order ' + reverse, async () => {
    const d = device(reverse ? reviewed : pack);
    assert.equal((await exit(d, { action: 'start' })).active, undefined);
    for (const m of missions) await play(d, m, 'story', reverse);
    const journey = await d.story(),
      g = journey.gallery!;
    assert.equal(g.history.length, 32);
    assert.equal(g.invitation, true);
    assert.equal(g.agreed, reverse ? 'drawing' : 'return');
    assert.equal(g.alternative, 'signs');
    assert.deepEqual(
      g.history.slice(16, 19).map((h) => h.turn),
      reverse ? ['approval', 'absence', 'board'] : ['board', 'absence', 'approval'],
    );
    assert.equal(g.handover, 'confirmed');
    assert.equal(g.approval, 'pending');
    assert.equal(g.version, 3);
    assert.equal(g.tasks[1].owner, 'Sam');
    assert.ok(g.final);
    assert.ok(journey.stamps.tokyo);
    assert.equal(d.state().chapterProgress?.australia, undefined);
    assert.equal((await exit(d)).milestone, false);
    const active = (await exit(d, { action: 'start' })).active!;
    assert.equal(active.formId, 'tokyo-exit-market');
    const proof = d.voice.travel('tokyo', story.chapter.exitForms![0], active.token);
    await exit(d, proof);
    const backup = await d.engine.request('/v1/me/export');
    d.restart(pack);
    assert.equal((await exit(d)).active?.token, active.token);
    assert.deepEqual((await exit(d)).active?.playback, proof.playback);
    assert.deepEqual((await d.story()).gallery, g);
    await exit(d, { action: 'abandon', token: active.token });
    for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
    d.restart();
    assert.equal((await exit(d)).next, 'tokyo-exit-appointment');
    assert.equal((await exit(d)).attempts.length, 1);
    assert.deepEqual((await d.story()).gallery, g);
    if (!reverse)
      for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest']) {
        const result = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
          '/v1/challenges/tracks/tokyo_journey/levels?type=' + type,
        );
        assert.equal(result.levels[0].unlocked, true, type);
      }
  });
for (const [name, wrong, error, dimension] of [
  [
    'offer',
    "I'd rather to wait because the room is crowded. We could return after the workshop.",
    'gallery_rather',
    'grammar_production',
  ],
  [
    'offer',
    "I'd rather not wait because the room is crowded. We could return after the workshop.",
    'gallery_preference',
    'writing',
  ],
  ['conditional', "If we get approval, we'll use the signs.", 'gallery_limit', 'writing'],
  ['delivery', handover.replace('Sam', 'Luz'), 'gallery_owner', 'writing'],
  ['summary', corrections[7][1], 'gallery_paragraph', 'writing'],
  ['report', 'Haru asked us not share the draft.', 'reported_form', 'grammar_production'],
  ['assign', 'Luz will finish the captions.', 'gallery_owner', 'writing'],
] as const)
  test(
    'Tokyo Study, guided repair, confirmation and transfer ' + name + ' ' + dimension,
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
      assert.equal((await d.story()).gallery, undefined);
      const url =
        '/v1/reviews/quick?chapter=tokyo&source=unified&target=' +
        encodeURIComponent(dimension + ':' + target);
      for (const stage of ['guided', 'confirm', 'later']) {
        if (stage === 'later') d.tick();
        const v = await d.engine.request<QuickReviewState>(url);
        const variant = task(name + '-' + stage);
        assert.equal(v.exerciseId, variant.id);
        let text = variant.exercise.acceptedAnswers[0];
        if (name === 'conditional')
          text =
            "We'll use the " +
            { guided: 'photos', confirm: 'captions', later: 'labels' }[stage] +
            ' unless we get approval.';
        if (name === 'delivery')
          text = composition()
            .reverse()
            .find(
              (p) =>
                'tokyo-' + p.name === variant.id &&
                p.text.includes('if we get approval,') &&
                p.outcome === 'target',
            )!.text;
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
test('All reviewed Tokyo frames keep their grade in every stage', () => {
  for (const s of exercises.filter((s) => s.exercise.projectEnglish)) {
    for (const model of s.exercise.acceptedAnswers) {
      assert.equal(assessGallery(s, { text: model }).outcome, 'target', s.id);
      assert.notEqual(
        assessGallery(s, { text: model + ' I will post everything online.' }).outcome,
        'target',
        s.id,
      );
    }
    for (const model of s.exercise.communicationOnly?.answers ?? [])
      assert.equal(assessGallery(s, { text: model }).outcome, 'communication_only', s.id);
  }
});

test('Tokyo responses agree across Story, Study and review without advancing on a mismatch', () => {
  const cases = [...contrasts(), ...composition()];
  const check = (step: TravelExerciseStep) => {
    for (const p of cases.filter((c) => 'tokyo-' + c.name === step.id)) {
      const result = assessGallery(step, { text: p.text });
      assert.deepEqual([result.outcome, result.error], [p.outcome, p.error], p.name + ' ' + p.text);
      if (p.outcome === 'communication_only')
        assert.deepEqual(
          result.targets?.map((t) => t.dimension),
          ['writing'],
        );
      if (p.outcome === 'ungradable') assert.deepEqual(result.targets, []);
      if (p.outcome === 'target') assert.ok(result.targets?.length);
      if (/^(conditional|delivery|offer|summary)(-|$)/.test(p.name)) {
        const dimensions =
          p.outcome === 'target'
            ? ['writing', 'grammar_production']
            : p.outcome === 'incorrect'
              ? ['grammar_production']
              : p.outcome === 'ungradable'
                ? []
                : ['writing'];
        assert.deepEqual(
          result.targets,
          dimensions.map((dimension) => ({ targetId: step.exercise.skillId, dimension })),
          p.text,
        );
      }
    }
  };
  exercises.forEach(check);
  assert.ok(cases.every((c) => task(c.name)));
  for (const study of [false, true]) {
    let current = beginGallery(missions[0], undefined, study);
    for (const m of missions) {
      if (study) current = beginGallery(m, undefined, true);
      for (const step of m.steps) {
        if (step.type !== 'exercise' || !step.galleryTurn) continue;
        const snapshot = structuredClone(current);
        for (const p of cases.filter((c) => 'tokyo-' + c.name === step.id)) {
          const r = evaluateGallery(current, step, { text: p.text }, study);
          assert.equal(r.verdict.outcome, p.outcome, p.text);
          assert.equal(!!r.state, p.outcome === 'target', p.text);
          assert.deepEqual(current, snapshot);
        }
        const e = step.exercise;
        current = evaluateGallery(
          current,
          step,
          e.options ? { optionId: e.correctOptionId } : { text: e.acceptedAnswers[0] },
          study,
        ).state!;
        assert.ok(current, step.id);
      }
    }
    assert.equal(current.invitation, !study);
  }
});

const evidence = (d: Device, token: string) =>
  d.state().unifiedLearning.evidence.find((e) => e.id === token)!;
async function studyAt(name: string, initial = pack) {
  const d = device(initial),
    item = task(name);
  await play(
    d,
    missions.find((m) => m.steps.includes(item))!,
    'study',
    false,
    item.id,
  );
  const active = (await d.study()).active!;
  return { d, item, token: active.token };
}

test('Tokyo correction receipts, duplicate requests and handover state', async () => {
  for (const name of ['conditional', 'delivery', 'summary']) {
    const { d, item, token } = await studyAt(name);
    const initial = d.state();
    const before = (await d.study()).gallery;
    for (const [exercise, text, , , expected, error, transition] of corrections) {
      if (name !== exercise) continue;
      d.restart(pack, initial);
      const op = { action: 'answer' as const, token, answer: { text } };
      const view = await d.study(op);
      const receipt = evidence(d, token);
      assert.equal(receipt.independent, true);
      assert.equal(receipt.outcome, expected);
      assert.equal(receipt.error ?? '', error);
      assert.deepEqual(
        receipt.targets,
        expected === 'target'
          ? item.targets
          : [{ targetId: item.exercise.skillId, dimension: 'writing' }],
      );
      const stored = d.state().attempts[token];
      assert.equal(JSON.parse(stored.fingerprint).answer.text, text);
      assert.deepEqual(view.active?.result, stored.result);
      assert.equal(stored.result.errorType ?? '', error);
      if (expected === 'target') {
        assert.equal(view.gallery?.handover, transition);
        assert.equal(view.gallery?.history.at(-1)?.reply, item.storyReply?.line.en);
      } else {
        assert.deepEqual(view.gallery, before);
        assert.equal(
          getUnifiedMastery(d.state().unifiedLearning, item.exercise.skillId, 'grammar_production')
            .independentSuccesses,
          0,
        );
        if (expected === 'communication_only')
          assert.equal(
            getUnifiedMastery(d.state().unifiedLearning, item.exercise.skillId, 'writing')
              .communicationSuccesses,
            1,
          );
      }
      await d.study(op);
      const backup = await d.engine.request('/v1/me/export');
      for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
      d.restart();
      assert.deepEqual((await d.study()).gallery, view.gallery);
      assert.deepEqual(
        d.state().unifiedLearning.evidence.filter((e) => e.id === token),
        [receipt],
      );
      assert.equal((await d.story()).gallery, undefined);
    }
    if (name !== 'summary') {
      for (const text of name === 'conditional'
        ? ["We'll use the signs if we get approval."]
        : [handover.replace('Sam', 'Luz'), handover + ' Share the journal online.']) {
        d.restart(pack, initial);
        const v = await d.study({ action: 'answer', token, answer: { text } });
        assert.deepEqual(v.gallery, before);
        assert.equal(v.active?.result?.correct, false);
      }
    }
  }
});

test('Preference polarity in a real confirmation affects only writing', async () => {
  const { d, item, token } = await studyAt('offer');
  await d.study({
    action: 'answer',
    token,
    answer: {
      text: "I'd rather not wait because the room is crowded. We could return after the workshop.",
    },
  });
  const target = item.exercise.skillId;
  const url =
    '/v1/reviews/quick?chapter=tokyo&source=unified&target=' +
    encodeURIComponent('writing:' + target);
  for (const [id, text] of [
    [
      'tokyo-offer-guided',
      "I'd rather come back later because the studio is full. We could use the drawing.",
    ],
    ['tokyo-offer-confirm', preference],
  ]) {
    const v = await d.engine.request<QuickReviewState>(url);
    assert.equal(v.exerciseId, id);
    await d.engine.request(url, { action: 'answer', token: v.token, answer: { text } });
    const receipt = evidence(d, v.token);
    if (text === preference) {
      assert.equal(receipt.independent, true);
      assert.equal(receipt.error, 'gallery_preference');
      assert.equal(receipt.outcome, 'context_mismatch');
      assert.deepEqual(receipt.targets, [{ targetId: target, dimension: 'writing' }]);
      const stored = d.state().attempts[v.token];
      assert.match(stored.result.feedbackEs, /Revisa la preferencia/);
      assert.equal(JSON.parse(stored.fingerprint).answer.text, text);
    }
    await d.engine.request(url, { action: 'dismiss', token: v.token });
  }
  const backup = await d.engine.request('/v1/me/export');
  for (let i = 0; i < 2; i++) await d.engine.request('/v1/me/import', { backup });
  d.restart();
  await d.study();
  const grammar = getUnifiedMastery(d.state().unifiedLearning, target, 'grammar_production');
  assert.deepEqual(grammar.pendingErrors, []);
  assert.equal(grammar.incorrectAttempts, 0);
  assert.equal(grammar.independentSuccesses, 0);
  assert.deepEqual(getUnifiedMastery(d.state().unifiedLearning, target, 'writing').pendingErrors, [
    'gallery_preference',
  ]);
});

// Captured by running the Study and remediation paths at 5cbbef2e.
// Capturados al ejecutar Estudio y recuperación en 5cbbef2e.
type Frozen = {
  event: OfflineState['unifiedLearning']['evidence'][number];
  attempt: OfflineState['attempts'][string];
};
const frozen: Frozen[] = JSON.parse(
  readFileSync(new URL('./tokyo-core7.json', import.meta.url), 'utf8'),
);

test('Tokyo Core 7 historical diagnostics require attributable evidence and never grant completion', async () => {
  for (const [i, { event, attempt }] of frozen.entries()) {
    if (event.source === 'remediation') continue;
    const { d, token } = await studyAt(event.exerciseId.slice(6), reviewed);
    const text = JSON.parse(attempt.fingerprint).answer.text;
    await d.study({ action: 'answer', token, answer: { text } });
    const old = d.state();
    assert.equal(token, event.id);
    assert.equal(old.attempts[token].fingerprint, attempt.fingerprint);
    old.attempts[token] = attempt;
    old.unifiedLearning.evidence[old.unifiedLearning.evidence.findIndex((e) => e.id === token)] =
      event;
    const current = old.chapterProgress!.tokyo.study!.active!;
    current.result = attempt.result;
    if (i === 4) {
      const confirmation = frozen[5];
      old.attempts[confirmation.event.id] = confirmation.attempt;
      old.unifiedLearning.evidence.push(confirmation.event);
    }
    if (i === 0) {
      const tampered = structuredClone(old);
      tampered.attempts[token].fingerprint = attempt.fingerprint.replace(token, token + '-other');
      d.restart(pack, tampered);
      await d.study();
      assert.deepEqual(evidence(d, token), event);
    }
    d.restart(reviewed, old);
    const backup = await d.engine.request('/v1/me/export');
    d.restart(pack);
    const view = await d.study();
    const saved = d.state();
    for (let j = 0; j < 2; j++) {
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      assert.deepEqual((await d.study()).active, view.active);
      assert.deepEqual(d.state().unifiedLearning, saved.unifiedLearning);
      assert.deepEqual(d.state().attempts[token], attempt);
      assert.equal(d.state().xp, old.xp);
    }
    assert.equal((await d.story()).gallery, undefined);
    assert.deepEqual(view.gallery, old.chapterProgress!.tokyo.study!.gallery);
    const receipt = evidence(d, token);
    if (i === 0 || i === 2) {
      assert.deepEqual(receipt.targets, []);
      assert.equal(receipt.languageOutcome, 'ungradable');
      assert.equal(receipt.previousIdentity?.error, event.error);
      const [{ targetId, dimension }] = event.targets;
      assert.deepEqual(
        getUnifiedMastery(saved.unifiedLearning, targetId, dimension).pendingErrors,
        [],
      );
    } else assert.deepEqual(receipt, event);
    if (i === 4) {
      const prior = frozen[5];
      assert.deepEqual(saved.attempts[prior.event.id], prior.attempt);
      assert.equal(evidence(d, prior.event.id).previousIdentity?.error, 'gallery_rather');
      const grammar = getUnifiedMastery(
        saved.unifiedLearning,
        event.materialId,
        'grammar_production',
      );
      assert.deepEqual(grammar.pendingErrors, ['gallery_rather']);
      assert.equal(grammar.incorrectAttempts, 1);
    }
    if ([0, 2, 3].includes(i)) {
      assert.equal(view.active?.retry, true);
      assert.equal(view.active?.answer.text, text);
      assert.equal(view.active?.result, undefined);
      const retry = view.active!.token;
      assert.notEqual(retry, token);
      const result = await d.study({ action: 'answer', token: retry, answer: { text } });
      assert.equal(evidence(d, retry).independent, false);
      assert.equal(
        result.active?.result?.outcome,
        i === 0 ? 'communication_only' : i === 2 ? 'context_mismatch' : 'target',
      );
    }
  }
});
