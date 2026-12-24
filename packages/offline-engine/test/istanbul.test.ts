import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { type Answer } from '@lingoquest/contracts';
import { parseChapterPack, chapterReferenceRevision } from '@lingoquest/course-pack';
import { assessLodging } from '../src/lodging-assessment';
import { evaluateLodging, fitsBooking } from '../src/lodging';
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
import { istanbulProbes } from './istanbul-probes';
import { listeningFixture } from './listening-fixture';
const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
const pack = parseChapterPack(read('21/rome.json'), 'rome');
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'istanbul-' + name)!;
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
      getChapterCards: async (id) => (id === 'rome' ? active : null),
      clock: () => now,
      randomId: () => 'istanbul-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=rome&source=' + source, op);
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
  for (const s of mission.steps) {
    if ('lodgingBranch' in s && s.lodgingBranch && s.lodgingBranch !== view.lodging?.proposal)
      continue;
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
        await path({ ...d.voice.travel('rome', s, token + '-cancelled'), token });
        await blocked();
        if (help) {
          await path({ action: 'listenWithHelp', token });
          const playback = d.voice.complete(
            { ...travelListeningItem('rome', s.id, s.audio), attemptScope: token },
            0.75,
          );
          await path({ action: 'listened', token, playback });
        } else await path(d.voice.travel('rome', s, token));
      }
      const prompts =
        s.lodgingTurn === 'ask'
          ? branch
            ? [3, 1, 2, 0]
            : [0, 2, 1, 3]
          : [s.lodgingTurn === 'select' ? branch : 0];
      for (const [i, n] of prompts.entries()) {
        token = view.active!.token;
        const answer: Answer = e.correctOptionId
          ? { optionId: e.correctOptionId }
          : { text: e.acceptedAnswers[n] };
        if (s.lodgingTurn === 'write') {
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
        if (s.lodgingTurn === 'ask') {
          const l = view.lodging!;
          assert.deepEqual(Object.keys(l.confirmed).sort(), [...l.asked].sort());
          assert.equal(l.asked.length, i + 1);
          assert.equal(l.unknown.length, 3 - i);
          assert.equal(l.offered, undefined);
          assert.equal(l.confirmed[l.asked[i]], s.storyReplies![n].line.en);
          assert.equal(
            evaluateLodging(story.chapter.lodging!, l, s, answer, false).state,
            undefined,
          );
          if (i < 3) {
            view = await path({ action: 'advance', token });
            assert.equal(view.active!.stepId, s.id);
            assert.notEqual(view.active!.token, token);
          }
        }
        if (s.lodgingTurn === 'select' || s.lodgingTurn === 'counter') {
          assert.equal(view.lodging!.counteroffer?.commitment, undefined);
          assert.equal(view.lodging!.counteroffer?.pending, undefined);
        }
        if (s.lodgingTurn === 'details')
          assert.deepEqual(view.lodging!.counteroffer, def.counters[view.lodging!.proposal!]);
        if (['select', 'counter', 'details', 'condition'].includes(s.lodgingTurn ?? ''))
          assert.equal(view.lodging!.agreement, undefined);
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
  if (name === 'write-here') await play(d, missions[3], 'study', 0);
  await play(
    d,
    missions.find((m) => m.steps.includes(item))!,
    'study',
    name.endsWith('-nearby') ? 1 : 0,
    false,
    item.id,
  );
  const token = (await d.study()).active!.token;
  const mastery = (dimension: typeof writing | typeof grammar) =>
    getUnifiedMastery(d.state().unifiedLearning, item.exercise.skillId, dimension);
  const review = (dimension: typeof writing | typeof grammar, op?: unknown) =>
    d.engine.request<QuickReviewState>(
      '/v1/reviews/quick?chapter=rome&source=unified&target=' +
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

const def = story.chapter.lodging!;
test('The booking and historical card identities survive both upgrades and restore', async () => {
  const d = device();
  await d.study();
  const state = d.state();
  const old = parseChapterPack(read('6/rome.json'), 'rome');
  const card = parseChapterPack(read('19/rome.json'), 'rome');
  assert.equal(chapterReferenceRevision(pack), 19);
  for (const p of [old, card, parseChapterPack(read('20/rome.json'), 'rome'), pack]) {
    const id = 'evidence-' + p.revision;
    assert.equal(
      recordChapterCardEvent(
        state.unifiedLearning,
        p,
        {
          chapterId: 'rome',
          revision: p.revision,
          cardNumber: 1,
          id,
          stage: 'question',
          selected: p.lesson.question.answerIndex,
        },
        Date.now(),
      ).recorded,
      true,
    );
  }
  d.restart(pack, state);
  const backup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/me/import', { backup });
  assert.deepEqual(
    d
      .state()
      .unifiedLearning.evidence.filter((e) => e.materialId === 'published.rome.card-1')
      .map((e) => [e.materialVersion, e.contextId]),
    [
      ['rome:6', 'published.rome.card-1'],
      ['rome:19', 'published.rome.card-1.route-19'],
      ['rome:19', 'published.rome.card-1.route-19'],
      ['rome:19', 'published.rome.card-1.route-19'],
    ],
  );
});
test('Only a double for both guests and both nights before four without a surcharge fits', () => {
  assert.equal(fitsBooking(def, 'single'), false);
  for (const b of ['here', 'nearby'] as const) {
    assert.equal(fitsBooking(def, b), true);
    for (const change of [
      { room: 'single' as const },
      { guests: 1 },
      { nights: 1 },
      { price: 'extra' as const },
      { available: 960 },
    ])
      assert.equal(
        fitsBooking({ ...def, offers: { ...def.offers, [b]: { ...def.offers[b], ...change } } }, b),
        false,
      );
  }
});
for (const branch of [0, 1])
  test(
    'Offline Story keeps proposal, promises and written confirmation distinct ' + branch,
    async () => {
      const d = device();
      for (const m of missions) await play(d, m, 'story', branch);
      const saved = d.state().chapterProgress!.rome;
      assert.ok(saved.travel.stamps.rome);
      assert.equal(saved.study, undefined);
      const l = saved.travel.lodging!;
      const b = branch ? 'nearby' : 'here';
      assert.deepEqual(l.booking, def.booking);
      assert.deepEqual(l.timeline, def.timeline);
      assert.deepEqual(l.feasible, ['here', 'nearby']);
      assert.equal(l.proposal, b);
      assert.equal(l.agreement!.branch, b);
      assert.deepEqual(l.agreement!.terms, def.offers[b]);
      assert.deepEqual(l.agreement!.commitment, def.counters[b].commitment);
      assert.equal(l.agreement!.service, 'pending');
      assert.equal(l.agreement!.pending, 'receipt');
      assert.equal(l.written, task('write-' + b).exercise.acceptedAnswers[0]);
      assert.equal(saved.bandExit, undefined);
      const checks = d.state().unifiedLearning.evidence.filter((e) => e.listening);
      assert.equal(checks.length, 4);
      assert.ok(checks.every((e) => !e.exerciseId.includes(branch ? 'here' : 'nearby')));
    },
  );
test('Each direct Study entry has all receipts and an honest snapshot without invented replies', async () => {
  for (const [i, m] of missions.entries()) {
    const d = device();
    await play(d, m, 'study', 1, true);
    const state = d.state().chapterProgress!.rome;
    assert.deepEqual(state.travel.completed, {});
    assert.equal(state.story, undefined);
    assert.deepEqual(state.travel.lodging, undefined);
    if (i !== 1) assert.deepEqual(state.study!.lodging!.asked, []);
    if (i > 1) assert.equal(state.study!.lodging!.snapshot, true);
    assert.ok(
      d
        .state()
        .unifiedLearning.evidence.filter((e) => e.listening)
        .every((e) => !e.independent),
    );
  }
});
test('Story and Study restore different inquiries, hints and drafts', async () => {
  const d = device();
  await play(d, missions[0], 'story', 0);
  for (const path of ['study', 'story'] as const) {
    await play(d, missions[1], path, 0, false, 'istanbul-ask');
    const run = d[path],
      token = (await run()).active!.token;
    await run({
      action: 'answer',
      token,
      answer: {
        text: path === 'story' ? 'Is there an extra fee?' : 'Can you repair the room today?',
      },
    });
    const next = (await run({ action: 'advance', token })).active!;
    await run({ action: 'hint', token: next.token });
    await run({
      action: 'draft',
      token: next.token,
      answer: { text: path === 'story' ? 'Is another' : 'Can the hotel' },
    });
  }
  const backup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/me/import', { backup });
  d.restart();
  for (const path of ['study', 'story'] as const) {
    const v = await d[path]();
    assert.deepEqual(v.lodging!.asked, [path === 'story' ? 'fee' : 'repair']);
    assert.equal(v.active!.hint, true);
    assert.equal(v.active!.answer.text, path === 'story' ? 'Is another' : 'Can the hotel');
  }
});
test('Independent positive and negative English matrix consumes the entire response', () => {
  const cases: [string, string, string, string?][] = [
    ...[
      'I was unpacking when I noticed the leak.',
      'While I was unpacking, I noticed the leak.',
      'I noticed the leak while I was unpacking.',
      'When I noticed the leak, I was unpacking.',
    ].map((text): [string, string, string] => ['background', text, 'target']),
    ['background', 'I were unpacking when I noticed the leak.', 'incorrect', 'past_be'],
    ['background', 'I was unpack when I noticed the leak.', 'incorrect', 'ongoing_form'],
    ['background', 'I was unpacking when I notice the leak.', 'incorrect', 'interruption_form'],
    [
      'background',
      'We were unpacking when Maya noticed the leak.',
      'context_mismatch',
      'incident_person',
    ],
    [
      'background',
      'I noticed the leak before I was unpacking.',
      'context_mismatch',
      'incident_order',
    ],
    ['background', 'I unpacked my luggage and noticed a leak.', 'communication_only'],
    ['background', 'I was unpacking when I did not notice a leak.', 'ungradable'],
    ['background', 'I was unpacking when while I noticed a leak.', 'incorrect', 'time_clause'],
    [
      'account',
      'We arrived at 15:00. At 15:10 I noticed a leak while I was unpacking. I reported it at 15:15.',
      'target',
    ],
    [
      'account',
      'We arrived at 15:10. At 15:10 I noticed a leak while I was unpacking. I reported it at 15:15.',
      'context_mismatch',
      'incident_time',
    ],
    ['request', 'Would it be possible to moving to another room?', 'incorrect', 'possible_request'],
    ['request', 'Could you arranged another room?', 'incorrect', 'could_request'],
    ...[
      'Could you arrange another room?',
      'Could we move to another double room?',
      'Is there another double room available?',
      "I'd like to request another double room.",
    ].map((t): [string, string, string] => ['request', t, 'communication_only']),
    ['request', 'Would it be possible to arrange two rooms?', 'context_mismatch', 'room_type'],
    ['request', 'Would it be possible to arrange another room? No, cancel it.', 'ungradable'],
    [
      'complaint',
      'There is a leak. We booked a double room for two nights. We can’t use the room. Would it be possible to arrange another double room?',
      'target',
    ],
    ['condition-nearby', 'We could walk there if the price stays the same.', 'target'],
    [
      'condition-nearby',
      'If the price changes, we could walk there.',
      'context_mismatch',
      'room_fee',
    ],
    [
      'condition-here',
      'If the price stays the same, we could walk there.',
      'context_mismatch',
      'room_offer',
    ],
    ['condition-here', 'If we could wait in the lobby, the price stays the same.', 'ungradable'],
    [
      'accept-here',
      'We accept the double room here at the original price for two nights. It will be ready at 3:50 p.m.',
      'target',
    ],
    [
      'accept-here',
      'We accept the double room here for two days at the original price. It will be ready at 15:50.',
      'context_mismatch',
      'room_nights',
    ],
    ['select', 'We prefer the single room here.', 'context_mismatch', 'room_type'],
    [
      'reference',
      'We need the key. Could you send them? We agreed on a replacement. Could you confirm this in writing?',
      'incorrect',
      'cohesive_reference',
    ],
    ['background', 'Something entirely different.', 'ungradable'],
  ];
  for (const [name, text, outcome, error] of cases) {
    const result = assessLodging(task(name), { text });
    assert.deepEqual([result.outcome, result.error], [outcome, error], name + ' ' + text);
  }
});
const final =
  'We reported a leak. We agreed on the double room nearby at the original price for two nights. It will be ready at 15:40. Deniz agreed to send us the address and directions by half past three. The receipt is still pending. Could you confirm when we will get the receipt? Thank you.';
test('Saved agreement controls the closing turn, including work that has not occurred', async () => {
  const { d } = await atTask('write-nearby');
  const v = (await d.study()).lodging!;
  const go = (text: string, context = v) =>
    evaluateLodging(def, context, task('write-nearby'), { text }, true);
  assert.equal(go(final).state?.written, final);
  assert.equal(
    go(final.replace('half past three', 'three thirty p.m.')).state?.written !== undefined,
    true,
  );
  for (const [text, error] of [
    [task('write-here').exercise.acceptedAnswers[0], 'room_offer'],
    [final.replace('Deniz', 'Maya'), 'promise_owner'],
    [final.replace('half past three', 'quarter to four'), 'promise_deadline'],
    [final.replace('is still pending', 'has been sent'), 'promise_status'],
    [final.replace('at the original price for two nights', 'for two nights for free'), 'room_fee'],
    [final.replace(/Deniz.*three\. /, ''), 'room_promise'],
  ]) {
    const result = go(text);
    assert.equal(result.state, undefined);
    assert.equal(result.verdict.error, error, text);
  }
  assert.equal(
    go(final, { ...v, agreement: { ...v.agreement!, pending: 'breakfast' } }).state,
    undefined,
  );
  assert.equal(go(final, { ...v, timeline: { ...v.timeline, report: 935 } }).state, undefined);
});
test('OfflineEngine distinguishes communication, uncertain input and real errors', async () => {
  for (const [name, text, outcome, error] of [
    ['request', 'Could you arrange another room?', 'communication_only', undefined],
    ['background', 'I unpacked my luggage and noticed a leak.', 'communication_only', undefined],
    ['request', 'I need help with something.', 'ungradable', undefined],
    ['write-nearby', final.replace('Deniz', 'Maya'), 'context_mismatch', 'promise_owner'],
    [
      'write-nearby',
      final.replace('half past three', 'quarter to four'),
      'context_mismatch',
      'promise_deadline',
    ],
    [
      'reason',
      'Could you arrange another room because we booked one night?',
      'context_mismatch',
      'room_nights',
    ],
  ] as const) {
    const { attempt, mastery } = await atTask(name);
    const before = mastery(grammar);
    const receipt = await attempt(text);
    assert.deepEqual(
      [receipt.outcome, receipt.error, dimensions(receipt.targets)],
      [outcome, error, outcome === 'ungradable' ? [] : [writing]],
      text,
    );
    assert.deepEqual(mastery(grammar), before);
    assert.equal(mastery(writing).communicationSuccesses, outcome === 'communication_only' ? 1 : 0);
    assert.deepEqual(mastery(writing).pendingErrors, error ? [error] : []);
  }
});
test('OfflineEngine separates facts from grammar through repair, fresh confirmation and eight-day transfer', async () => {
  for (const [name, text, dimension, error] of [
    ['background', 'I were unpacking when I noticed a leak.', grammar, 'past_be'],
    ['background', 'I was unpack my luggage when I noticed a leak.', grammar, 'ongoing_form'],
    ['request', 'Would it be possible to move to another single room?', writing, 'room_type'],
    [
      'request',
      'Would it be possible to moving to another double room?',
      grammar,
      'possible_request',
    ],
  ] as const) {
    const { d, attempt, review, mastery } = await atTask(name);
    const other = dimension === writing ? grammar : writing;
    const before = mastery(other);
    const wrong = await attempt(text);
    if (error === 'ongoing_form') {
      const backup = d.state();
      d.restart(pack, backup);
      assert.deepEqual(await attempt(text), wrong);
      assert.equal(JSON.parse(d.state().attempts[wrong.id].fingerprint).answer.text, text);
    }
    assert.deepEqual(
      [wrong.outcome, wrong.error, dimensions(wrong.targets)],
      [dimension === writing ? 'context_mismatch' : 'incorrect', error, [dimension]],
      text,
    );
    assert.deepEqual(mastery(other), before);
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    assert.equal(mastery(dimension).independentSuccesses, 0);
    if (error === 'past_be' || error === 'ongoing_form') {
      const retry = await d.study({ action: 'retry', token: wrong.id });
      const token = retry.active!.token;
      const pending = mastery(grammar);
      const view = await d.study({
        action: 'answer',
        token,
        answer: {
          text:
            error === 'ongoing_form'
              ? 'While unpacking my bags, I noticed a leak.'
              : 'I unpacked my luggage and noticed a leak.',
        },
      });
      assert.equal(evidence(d, token).outcome, 'communication_only');
      assert.deepEqual(dimensions(evidence(d, token).targets), [writing]);
      assert.equal(mastery(writing).communicationSuccesses, 1);
      assert.deepEqual(mastery(grammar), pending);
      assert.equal(travelStoryReply(task(name), view.active!), undefined);
    }
    const answers = new Set(task(name).exercise.acceptedAnswers);
    for (const stage of ['guided', 'confirm', 'later']) {
      if (stage === 'later') d.tick();
      const view = await review(dimension);
      const variant = task((dimension === writing ? 'negotiate-facts' : name) + '-' + stage);
      assert.equal(view.exerciseId, variant.id, error + ' ' + stage);
      const model = variant.exercise.acceptedAnswers[0];
      assert.ok(!answers.has(model));
      answers.add(model);
      const result = await review(dimension, {
        action: 'answer',
        token: view.token,
        answer: { text: model },
      });
      assert.equal(result.result?.outcome, 'target', variant.id);
      const receipt = evidence(d, view.token);
      assert.equal(receipt.independent, stage !== 'guided');
      assert.deepEqual(
        dimensions(receipt.targets),
        dimension === writing ? [writing] : [writing, grammar],
      );
      if (dimension === writing) assert.deepEqual(mastery(grammar), before);
      assert.equal(receipt.error, undefined);
      if (error === 'past_be' || error === 'ongoing_form') {
        assert.equal(mastery(writing).communicationSuccesses, 1);
        assert.equal(mastery(grammar).incorrectAttempts, 1);
      }
      const record = mastery(dimension);
      assert.deepEqual(record.pendingErrors, stage === 'guided' ? [error] : []);
      assert.equal(
        record.independentSuccesses,
        stage === 'guided' ? 0 : stage === 'confirm' ? 1 : 2,
      );
      if (stage !== 'later') assert.deepEqual(receipt.remediates, [error]);
      if (stage === 'guided')
        assert.equal(record.remediationSupport[error]?.exerciseId, variant.id);
      else assert.deepEqual(record.remediationSupport, {});
      await review(dimension, { action: 'dismiss', token: view.token });
    }
  }
});

test('Istanbul curriculum and voice ledger matches the immutable release', () => {
  execFileSync(process.execPath, [
    fileURLToPath(new URL('../../../scripts/istanbul-validation.mjs', import.meta.url)),
    '--verify',
  ]);
});

test('Only the demonstrated pattern survives duplicate submission and offline restore', async () => {
  for (const [name, input, pattern] of [
    [
      'account',
      'We arrived at 15:00. At 15:10, I was unpacking my luggage when I noticed a leak. I reported it at 15:15.',
      'sequence',
    ],
    ['details-here', 'Could you confirm where we can wait and leave our bags?', 'where'],
    ['details-nearby', 'Could you send us the address and directions?', 'modal'],
    ['reason', 'Because we booked two nights, could you arrange another room?', 'could'],
  ]) {
    const { attempt, d, mastery, token } = await atTask(name);
    const result = await attempt(input);
    const targetId = 'pattern.istanbul.' + pattern;
    assert.deepEqual(result.targets, [
      { targetId, dimension: writing },
      { targetId, dimension: grammar },
    ]);
    assert.equal(result.independent, true);
    assert.equal(mastery(writing).independentSuccesses, 1);
    assert.equal(mastery(grammar).independentSuccesses, 1);
    const backup = await d.engine.request('/v1/me/export');
    await d.engine.request('/v1/me/import', { backup });
    d.restart();
    await d.study({ action: 'answer', token, answer: { text: input } });
    const state = d.state().unifiedLearning;
    assert.deepEqual(
      state.evidence.filter((e) => e.id === token),
      [result],
    );
    for (const absent of ['account', 'ask', ...(pattern === 'could' ? [] : ['could'])]) {
      const successes = state.evidence.filter(
        (e) =>
          e.exerciseId === result.exerciseId &&
          e.targets.some(
            (t) => t.dimension === grammar && t.targetId === 'pattern.istanbul.' + absent,
          ),
      );
      assert.deepEqual(successes, []);
    }
  }
});
test('A pending receipt without a question or a request without a reason preserves communication only', async () => {
  for (const [name, text, missing, dimension] of [
    ['reason', 'Could you arrange another room?', 'pattern.istanbul.could', grammar],
    [
      'write-nearby',
      final.replace('Could you confirm when we will get the receipt? ', ''),
      'pattern.istanbul.receipt',
      writing,
    ],
  ] as const) {
    const { d, attempt, mastery } = await atTask(name);
    const missingRecord = () => getUnifiedMastery(d.state().unifiedLearning, missing, dimension);
    const before = missingRecord();
    const previous = (await d.study()).lodging;
    const communication = await attempt(text);
    assert.equal(communication.outcome, 'communication_only');
    assert.deepEqual(dimensions(communication.targets), [writing]);
    assert.equal(communication.error, undefined);
    assert.equal(mastery(writing).communicationSuccesses, 1);
    assert.deepEqual(missingRecord(), before);
    assert.deepEqual((await d.study()).lodging, previous);
    const token = (await d.study({ action: 'retry', token: communication.id })).active!.token;
    const answer = {
      text:
        name === 'reason' ? 'Because we booked two nights, could you arrange another room?' : final,
    };
    await d.study({ action: 'answer', token, answer });
    const retry = evidence(d, token);
    assert.equal(retry.outcome, 'target');
    assert.ok(retry.targets.some((t) => t.targetId === missing && t.dimension === dimension));
    assert.equal(retry.independent, false);
    assert.equal(missingRecord().independentSuccesses, 0);
    assert.equal(missingRecord().assistedSuccesses, 1);
    if (name === 'write-nearby') {
      const agreement = (await d.study()).lodging!;
      assert.equal(agreement.written, final);
      assert.equal(agreement.agreement?.pending, 'receipt');
      assert.equal(agreement.agreement?.service, 'pending');
    }
  }
});
test('Core 20 history keeps writing, valid forms, pending service and rewards across repeated imports', async () => {
  const reviewed = parseChapterPack(read('20/rome.json'), 'rome');
  const d = device(reviewed);
  for (const m of reviewed.story!.chapter.missions as unknown as TravelMission[])
    await play(d, m, 'story', 1);
  const projected = d.state();
  const legacy = d.state();
  const previous = legacy.chapterProgress!.rome;
  assert.ok(previous.travel.stamps.rome);
  const history = legacy.unifiedLearning.evidence;
  const affected = history.filter((e) => e.previousIdentity);
  assert.deepEqual(
    affected.map((e) => e.exerciseId),
    ['istanbul-account', 'istanbul-details-nearby'],
  );
  for (const event of affected) {
    assert.deepEqual(dimensions(event.targets), [writing]);
    event.targets = event.previousIdentity!.targets;
    delete event.previousIdentity;
    assert.deepEqual(dimensions(event.targets), [writing, grammar]);
    assert.equal(
      getUnifiedMastery(legacy.unifiedLearning, event.targets[0].targetId, grammar)
        .independentSuccesses,
      1,
    );
  }
  d.restart(pack, legacy);
  await d.story();
  const check = () => {
    const current = d.state();
    const learning = current.unifiedLearning;
    assert.deepEqual(
      learning.evidence.filter((e) => e.activity === 'answer'),
      projected.unifiedLearning.evidence.filter((e) => e.activity === 'answer'),
    );
    for (const key of ['account', 'ask', 'where', 'modal', 'sequence']) {
      assert.equal(
        getUnifiedMastery(learning, 'pattern.istanbul.' + key, grammar).independentSuccesses,
        0,
      );
    }
    for (const target of ['account', 'ask'])
      assert.ok(
        getUnifiedMastery(learning, 'pattern.istanbul.' + target, writing).independentSuccesses > 0,
      );
    assert.equal(
      getUnifiedMastery(learning, 'pattern.istanbul.could', grammar).independentSuccesses,
      1,
    );
    assert.equal(
      getUnifiedMastery(learning, 'pattern.istanbul.receipt', writing).independentSuccesses,
      0,
    );
    assert.deepEqual(current.chapterProgress!.rome.travel.completed, previous.travel.completed);
    assert.deepEqual(current.chapterProgress!.rome.travel.stamps, previous.travel.stamps);
    assert.deepEqual(current.chapterProgress!.rome.travel.lodging, previous.travel.lodging);
    assert.equal(current.xp, legacy.xp);
  };
  check();
  const backup = await d.engine.request('/v1/me/export');
  for (let i = 0; i < 2; i++) {
    await d.engine.request('/v1/me/import', { backup });
    d.restart();
    await d.story();
    check();
  }
});

test('Targeted reviews require a new answer after guided support in each corrected construction', async () => {
  for (const [name, text, issue, key, guided, confirm, later] of [
    [
      'account',
      'We arrived at three. At three ten, I were unpacking my luggage when I noticed the leak. I reported it at three fifteen.',
      'past_be',
      'sequence',
      'We arrived at 15:10. At 15:15, while I was reading, I heard a noise. I called at 15:20.',
      'We arrived at 15:15. At 15:20, when I saw water, I was waiting. I reported it at 15:30.',
      'We arrived at 15:30. At 15:40, the phone rang while I was reading. I called Maya at 15:50.',
    ],
    [
      'details-here',
      'Could you tell us where can we wait and leave our bags?',
      'indirect_order',
      'where',
      'Could you tell us where we can wait?',
      'Could you confirm where we can leave our bags?',
      'Could you tell us where we can get the key?',
    ],
    [
      'details-nearby',
      'Could you sent us the address and directions?',
      'could_request',
      'modal',
      'Could you please send us the address?',
      'Could you send us the directions?',
      'Could you send the key to the room?',
    ],
    [
      'reason',
      'Because we booked two nights, could you arranged another room?',
      'could_request',
      'could',
      'Because we need two beds, could you arrange a replacement room?',
      "Because we can't use this room, could you arrange another dry room?",
      "Because we can't get in, could you send a replacement key?",
    ],
  ] as const) {
    const { attempt, d, review, mastery } = await atTask(name);
    const wrong = await attempt(text);
    const targetId = 'pattern.istanbul.' + key;
    assert.deepEqual(wrong.targets, [{ targetId, dimension: grammar }]);
    assert.equal(wrong.error, issue);
    const contexts = new Set([wrong.contextId]);
    for (const [stage, answer] of [
      ['guided', guided],
      ['confirm', confirm],
      ['later', later],
    ]) {
      if (stage === 'later') d.tick();
      const plan = await review(grammar);
      assert.equal(plan.exerciseId, 'istanbul-' + name + '-' + stage);
      const response = await review(grammar, {
        action: 'answer',
        token: plan.token,
        answer: { text: answer },
      });
      assert.equal(response.result?.outcome, 'target', name + ' ' + stage);
      const event = evidence(d, plan.token);
      assert.equal(event.independent, stage !== 'guided');
      assert.deepEqual(event.targets, [
        { targetId, dimension: writing },
        { targetId, dimension: grammar },
      ]);
      assert.ok(!contexts.has(event.contextId));
      contexts.add(event.contextId);
      assert.deepEqual(mastery(grammar).pendingErrors, stage === 'guided' ? [issue] : []);
      assert.equal(
        mastery(grammar).independentSuccesses,
        stage === 'guided' ? 0 : stage === 'confirm' ? 1 : 2,
      );
      await review(grammar, { action: 'dismiss', token: plan.token });
    }
    assert.equal(mastery(grammar).transfer, 'verified');
  }
});

test('OfflineEngine stores uncertain mixed facts without completion or a grammar burden', async () => {
  for (const [name, text] of [
    [
      'complaint',
      'We booked a double room for two nights? There is a leak. We cannot use the room. Would it be possible to arrange another room?',
    ],
    [
      'reference',
      'We need the key. Could you send it? We agreed on a replacement? Could you confirm this in writing?',
    ],
    [
      'delivery',
      'I was waiting when I received a delivery message. The order was missing. Could you check the order? If there is no extra fee, we could accept a replacement. You agreed to resend the order by four?',
    ],
    ['write-nearby', final.replace('pending.', 'pending?')],
  ]) {
    const { d, attempt, mastery } = await atTask(name);
    const lodging = (await d.study()).lodging;
    const before = [mastery(writing), mastery(grammar)];
    const event = await attempt(text);
    assert.deepEqual(
      [event.outcome, event.error, event.targets],
      ['ungradable', undefined, []],
      text,
    );
    d.restart(pack, d.state());
    assert.deepEqual(await attempt(text), event);
    const view = await d.study();
    assert.equal(view.active?.result?.correct, false);
    assert.match(view.active!.result!.feedbackEs!, /afirmaci/);
    assert.deepEqual(view.lodging, lodging);
    assert.deepEqual([mastery(writing), mastery(grammar)], before);
    assert.equal(JSON.parse(d.state().attempts[event.id].fingerprint).answer.text, text);
  }
});

test('Core 21 replays only matching questioned facts and keeps genuine independent credit', async () => {
  for (const [name, phrase] of [
    ['complaint', 'two nights.'],
    ['reference', 'the key.'],
    ['delivery', 'by four.'],
  ]) {
    const { d, token, attempt, mastery } = await atTask(name);
    const model = task(name).exercise.acceptedAnswers[0];
    const original = await attempt(model);
    const backup = await d.engine.request<{ state: OfflineState }>('/v1/me/export');
    const { state } = backup;
    const receipt = state.attempts[token];
    const uncertain = model.replace(phrase, phrase.slice(0, -1) + '?');
    assert.notEqual(uncertain, model);
    const clone = (id: string) => {
      const event = { ...original, id };
      state.unifiedLearning.evidence.push(event);
      const fingerprint = receipt.fingerprint.replace(token, id).replace(model, uncertain);
      state.attempts[id] = { ...receipt, fingerprint };
      return event;
    };
    const disputed = clone('questioned');
    const missing = clone('missing');
    delete state.attempts[missing.id];
    const mismatch = clone('mismatch');
    state.attempts[mismatch.id].fingerprint = receipt.fingerprint;
    const protectedEvent = clone('protected');
    protectedEvent.previousIdentity = { targets: original.targets };
    const prior = clone('prior');
    prior.materialVersion = 'rome:20';
    const before = state.xp;
    for (const b of [backup, backup]) {
      await d.engine.request('/v1/me/import', { backup: b });
      d.restart();
      await d.engine.initialize();
      const replay = evidence(d, disputed.id);
      assert.deepEqual(replay, {
        ...disputed,
        targets: [],
        languageOutcome: 'ungradable',
        previousIdentity: { targets: original.targets, errors: original.errors },
      });
      assert.deepEqual(d.state().attempts[disputed.id], state.attempts[disputed.id]);
      for (const kept of [original, missing, mismatch, prior, protectedEvent])
        assert.deepEqual(evidence(d, kept.id), kept);
      assert.equal(d.state().xp, before);
      for (const dim of [grammar, writing] as const)
        assert.equal(mastery(dim).independentSuccesses, 5);
    }
    const restored = await d.engine.request('/v1/me/export');
    const events = d.state().unifiedLearning.evidence;
    await d.engine.request('/v1/me/import', { backup: restored });
    d.restart();
    await d.study();
    assert.deepEqual(d.state().unifiedLearning.evidence, events);
  }
});

test('OfflineEngine saves only diagnosed evidence and keeps both promised services pending', async () => {
  for (const branch of ['here', 'nearby']) {
    const { attempt, d, mastery } = await atTask('write-' + branch);
    const base = task('write-' + branch).exercise.acceptedAnswers[0];
    const before = d.state();
    const lodging = (await d.study()).lodging!;
    for (const [part, replacement, error] of [
      ['at the original price', 'at the higher price', 'room_fee'],
      ['The receipt is still pending.', 'We have already received the receipt.', 'promise_status'],
      ['The receipt is still pending.', 'The receipt is already received.', 'promise_status'],
      ['The receipt is still pending.', 'The receipt has not arrived yet.', undefined],
      ['The receipt is still pending.', 'We have not received the receipt.', undefined],
    ] as const) {
      d.restart(pack, before);
      const text = base.replace(part, replacement);
      const event = await attempt(text);
      assert.deepEqual(
        [event.outcome, event.error],
        [error ? 'context_mismatch' : 'target', error],
        text,
      );
      assert.deepEqual(dimensions(event.targets), error ? [writing] : [writing, writing]);
      const backup = await d.engine.request('/v1/me/export');
      await d.engine.request('/v1/me/import', { backup });
      d.restart();
      assert.deepEqual(await attempt(text), event);
      assert.deepEqual(mastery(writing).pendingErrors, error ? [error] : []);
      assert.equal(mastery(writing).independentSuccesses, error ? 0 : 1);
      assert.equal(mastery(grammar).incorrectAttempts, 0);
      const after = (await d.study()).lodging!;
      assert.deepEqual(after.agreement, lodging.agreement);
      assert.equal(after.agreement?.service, 'pending');
      assert.equal(after.written, error ? undefined : text);
    }
  }
});

test('Every independent contrast has the expected persisted mastery and transaction effect', async () => {
  const probes = istanbulProbes();
  for (const name of new Set(probes.map((p) => p.name))) {
    const { d, token, mastery } = await atTask(name);
    const lodging = (await d.study()).lodging;
    const snapshot = d.state();
    const skill = task(name).exercise.skillId;
    const targets = [skill, 'pattern.istanbul.modal', 'pattern.istanbul.receipt'];
    for (const { text, outcome, error } of probes.filter((p) => p.name === name)) {
      d.restart(pack, snapshot);
      const view = await d.study({ action: 'answer', token, answer: { text } });
      const state = d.state();
      const event = evidence(d, token);
      assert.deepEqual([event.outcome, event.error], [outcome, error], text);
      assert.equal(view.active?.result?.correct, outcome === 'target', text);
      assert.equal(JSON.parse(state.attempts[token].fingerprint).answer.text, text);
      const expected = assessLodging(task(name), { text }).targets;
      assert.deepEqual(event.targets, expected, text);
      for (const target of targets)
        for (const dim of [writing, grammar] as const) {
          const old = getUnifiedMastery(snapshot.unifiedLearning, target, dim);
          const after =
            target === skill ? mastery(dim) : getUnifiedMastery(state.unifiedLearning, target, dim);
          if (!event.targets.some((t) => t.targetId === target && t.dimension === dim)) {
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
      const field =
        name === 'complaint' ? 'complaint' : name.startsWith('write-') ? 'written' : undefined;
      assert.deepEqual(
        view.lodging,
        outcome === 'target' && field ? { ...lodging, [field]: text } : lodging,
        text,
      );
    }
  }
});
