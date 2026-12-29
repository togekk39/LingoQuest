import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test, type TestContext } from 'node:test';
import {
  CHAPTER_CATALOG_FILE,
  findVoiceAsset,
  parseChapterPack,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
  type ChapterCatalog,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import { type Answer } from '@lingoquest/contracts';
import { travelTeachingPurpose } from '../../../content/voice/travel-voice';
import {
  getUnifiedMastery,
  homeContentFromPack,
  installHomeContent,
  OfflineEngine,
  type CourseData,
  type CourseExercise,
  type OfflineState,
  type QuickReviewState,
  type StoryResponse,
  type TravelOperation,
  type TravelState,
} from '../src';
import { upgradeTravelCheckpoints } from '../src/travel';
import { listeningFixture } from './listening-fixture';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (file: string) => readFileSync(new URL(file, root), 'utf8');
const catalog: ChapterCatalog = JSON.parse(read(CHAPTER_CATALOG_FILE));
const entry = catalog.chapters.home;
const home = homeContentFromPack(parseChapterPack(read(entry.revision + '/home.json'), 'home'))!;
const content: CourseData = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
).payload;
const date = '2026-12-03T11:00:00Z';
const day = 86400000;

function answerFor(ex: CourseExercise): Answer {
  if (ex.correctOptionId) return { optionId: ex.correctOptionId };
  const text = ex.acceptedAnswers[0].replace("It's", 'It’s');
  if (ex.tokens)
    return { tokens: [...ex.tokens].sort((a, b) => text.indexOf(a) - text.indexOf(b)) };
  return { text };
}

function phone(t: TestContext, source: 'story' | 'study', missingAudio = false, material = home) {
  installHomeContent(material);
  t.after(() => installHomeContent());
  let raw: string | null = null;
  let now = Date.parse(date);
  let seq = 0;
  const voice = listeningFixture();
  const open = () =>
    new OfflineEngine({
      ...(missingAudio ? {} : voice.verify),
      getContent: () => content,
      clock: () => now,
      randomId: () => 'route-test-' + ++seq,
      store: {
        getItem: async () => raw,
        setItem: async (_, v) => {
          raw = v;
        },
      },
    });
  const state = (): OfflineState => JSON.parse(raw!);
  const edit = (change: (s: OfflineState) => void) => {
    const s = state();
    change(s);
    raw = JSON.stringify(s);
  };
  let engine = open();
  const travel = (operation?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?source=' + source, operation);
  const story = (operation?: unknown) => engine.request<StoryResponse>('/v1/story', operation);
  const reopen = () => {
    engine = open();
  };
  const introduced = new Set<string>();
  const last = (item: string) =>
    state()
      .unifiedLearning.evidence.filter((e) => e.exerciseId === item && e.activity === 'answer')
      .at(-1);
  async function play(stopBefore?: string, assisted = false) {
    let save = await travel();
    while (save.active && !save.active.finished) {
      const current = save.active;
      const mission = material.chapter.missions.find((m) => m.id === current.missionId)!;
      const step = mission.steps[current.step];
      const id = step.id;
      if (id === stopBefore) break;
      assert.equal(current.stepId, id);
      assert.equal(current.prerequisiteUnavailable, undefined, id);
      assert.equal(current.prerequisiteInstruction, undefined, id);
      if (step.type === 'teach') introduced.add(id);
      let token = current.token;
      if (step.type === 'exercise') {
        if (step.audio) {
          if (missingAudio || (assisted && id === 'travel_bus_dictation')) {
            await travel({ action: 'transcript', token });
            if (id === 'travel_bus_dictation') {
              await travel({ action: 'draft', token, answer: { text: 'It is next' } });
              edit((s) => {
                const c = (source === 'story' ? s.travel : s.homeStudy)!.active!;
                c.step = 4;
                c.contentRevision = 12;
                delete c.stepId;
              });
              reopen();
              const resumed = (await travel()).active!;
              assert.equal(resumed.stepId, id);
              assert.equal(resumed.answer.text, 'It is next');
              assert.equal(resumed.transcript, true);
              token = resumed.token;
            }
          } else await travel(voice.travel('home', step, token));
        }
        if (assisted && (id === 'travel_bus_ask' || id === 'travel_bag_my_luz')) {
          const wrong =
            id === 'travel_bus_ask' ? { text: 'Where the bus stop is?' } : { optionId: 'choice-1' };
          const missed = await travel({ action: 'answer', token, answer: wrong });
          assert.equal(missed.active?.result?.correct, false, id);
          assert.match(
            missed.active!.result!.feedbackEs,
            id === 'travel_bus_ask' ? /orden|delante/ : /habla o escribe/,
          );
          token = (await travel({ action: 'retry', token })).active!.token;
        }
        const answer =
          id === 'travel_bag_transfer' ? { text: 'IT IS RED' } : answerFor(step.exercise);
        const checked = await travel({ action: 'answer', token, answer });
        assert.ok(checked.active?.result?.correct, id);
        if (assisted && (id === 'travel_bus_ask' || id === 'travel_bag_my_luz'))
          assert.equal(last(id)?.independent, false, id);
        if (id === 'travel_bus_direction' || id === 'travel_bag_label')
          assert.equal(last(id)?.independent, false, id);
        if (id === 'travel_bus_dictation' && (assisted || missingAudio)) {
          assert.ok(
            !last(id)?.targets.some((t) => t.dimension === 'listening') || !last(id)?.independent,
          );
          assert.equal(
            getUnifiedMastery(state().unifiedLearning, 'home.adjacency', 'listening')
              .lastIndependentAt,
            undefined,
          );
        }
        if (id === 'travel_bus_transfer') {
          if (
            state().unifiedLearning.evidence.filter(
              (e) => e.exerciseId === id && e.activity === 'answer',
            ).length === 1
          ) {
            assert.equal(last(id)?.independent, true);
          } else {
            assert.ok(last(id)?.aids.includes('answer_shown'));
            assert.equal(last(id)?.independent, false);
          }
          assert.equal(last(id)?.transfer, true);
          assert.deepEqual(last(id)?.targets, [
            { targetId: 'home.adjacency', dimension: 'writing' },
          ]);
        }
      }
      save = await travel({ action: 'advance', token });
      assert.ok(save.active?.finished || save.active?.token !== token, id);
    }
    if (stopBefore) assert.equal(save.active?.stepId, stopBefore);
    else assert.ok(save.active?.finished);
    return save;
  }
  async function review(suffix: string) {
    const path = '/v1/reviews/quick?source=unified&' + suffix;
    const q = await engine.request<QuickReviewState>(path);
    const ex = material.lesson.exercises.find((ex) => ex.id === q.exerciseId);
    assert.ok(ex && !q.starter, q.exerciseId);
    if (q.audio) await engine.request(path, voice.review(q));
    const op = { action: 'answer', token: q.token, answer: answerFor(ex) };
    const reply = await engine.request<QuickReviewState>(path, op);
    assert.equal(reply.result?.correct, true, q.exerciseId);
    const after = state();
    assert.deepEqual(await engine.request(path, op), reply);
    assert.deepEqual(state(), after);
    return q;
  }
  return {
    travel,
    quick: (target: string, op?: unknown) =>
      engine.request<QuickReviewState>(
        '/v1/reviews/quick?source=unified&target=' + encodeURIComponent(target),
        op,
      ),
    restore: (snapshot: OfflineState) => {
      raw = JSON.stringify(snapshot);
      reopen();
    },
    story,
    play,
    edit,
    state,
    reopen,
    introduced,
    last,
    review,
    tomorrow: () => {
      now += day + 1;
    },
  };
}

for (const path of ['bench', 'luz'] as const)
  test('installed story from the ticket through ' + path + ' to one chapter stamp', async (t) => {
    const p = phone(t, 'story');
    let view = await p.story();
    const act = async (action: string, extra: Record<string, string> = {}) => {
      view = await p.story({ action, ...extra, turn: view.story.turn });
    };
    const interact = (hotspotId: string) => act('interact', { hotspotId });
    const choose = (choiceId: string) => act('choose', { choiceId });
    const close = () => act('closeDialogue');
    const finish = async () => {
      const turn = view.story.turn;
      await act('finishEncounter');
      const before = p.state();
      assert.deepEqual(await p.story({ action: 'finishEncounter', turn }), view);
      assert.deepEqual(p.state(), before);
    };
    const reopen = async () => {
      p.edit((s) => {
        s.story!.revision = 6;
        const c = s.travel?.active;
        if (c?.stepId === 'bag_postcard') {
          c.contentRevision = 12;
          c.step = 7;
        }
      });
      p.reopen();
      view = await p.story();
    };
    const itemCount = (key: string) => view.story.inventory.filter((i) => i.id === key).length;
    await interact('plaza-sam');
    await choose('introduce-yourself');
    p.edit((s) => {
      s.travel!.completed.hello = date;
      delete s.travel!.active;
    });
    await reopen();
    await finish();
    await reopen();
    assert.equal(view.story.dialogue?.id, 'sam-after-introduction');
    assert.equal(itemCount('bus-ticket'), 1);
    assert.ok(!p.state().story?.events['read-bus-ticket']);
    await interact('plaza-ticket');
    await choose('read-ticket');
    await close();
    assert.equal(p.state().story?.events['read-bus-ticket'], true);
    assert.ok(!p.state().story?.events['found-bus-stop']);
    await interact('plaza-to-stop');
    await interact('stop-sign');
    await close();
    assert.equal(p.state().story?.events['found-bus-stop'], true);
    await interact('stop-sam-directions');
    await choose('give-directions');
    await p.play(undefined, path === 'bench');
    await finish();
    assert.equal(view.story.dialogue?.id, 'sam-found-stop');
    assert.equal(p.state().story?.events['guided-sam'], true);
    assert.equal(p.state().story?.quests['find-the-bag'].status, 'active');
    await choose('start-search');
    await choose(path === 'bench' ? 'search-bench' : 'ask-luz');
    await close();
    await reopen();
    assert.equal(p.state().story?.flags['bag-search-path'], path);
    if (path === 'bench') {
      await interact('stop-bench');
      await choose('read-bench-note');
      await close();
    } else {
      await interact('stop-to-plaza');
      await interact('plaza-luz-search');
      await choose('hear-luz-clue');
      await close();
      await interact('plaza-to-stop');
    }
    assert.equal(p.state().story?.events['found-bag-clue'], true);
    await interact('stop-to-lost-property');
    await interact('lost-luz');
    await choose('read-sam-message');
    const boundary = await p.play('bag_postcard', path === 'bench');
    if (path === 'bench') {
      assert.equal(p.last('travel_bag_write')?.independent, true);
      const my = getUnifiedMastery(
        p.state().unifiedLearning,
        'home.ownership-word',
        'vocabulary_recognition',
      );
      assert.equal(my.needsReview, true);
      assert.ok(my.pendingErrors.includes('vocabulary_sense'));
    }
    await reopen();
    assert.equal(view.story.encounter?.ready, true);
    await finish();
    assert.equal(p.state().story?.events['identified-bag'], true);
    assert.equal(itemCount('sam-blue-bag'), 0);
    assert.equal(itemCount('sam-postcard'), 0);
    assert.ok(!p.state().travel?.completed.bag);
    await assert.rejects(
      p.travel({ action: 'advance', token: boundary.active!.token }),
      /mochila azul/,
    );
    if (path === 'bench') {
      await interact('lost-red-bag');
      assert.equal(view.story.dialogue?.id, 'red-bag');
      assert.equal(itemCount('sam-blue-bag'), 0);
      await close();
    }
    await interact('lost-blue-bag');
    await choose('take-blue-bag');
    await close();
    await reopen();
    assert.equal(itemCount('sam-blue-bag'), 1);
    assert.equal(itemCount('sam-postcard'), 0);
    assert.ok(!p.state().story?.events['returned-sam-bag']);
    await interact('lost-sam-return');
    await choose('show-blue-bag');
    assert.equal(view.travel.active?.token, boundary.active?.token);
    await p.play();
    await finish();
    await reopen();
    assert.equal(view.story.dialogue?.id, 'sam-departure-foundation');
    assert.equal(p.state().story?.events['returned-sam-bag'], true);
    assert.equal(p.state().story?.inventory['sam-blue-bag'].used, true);
    assert.equal(p.state().story?.quests['review-bag'].status, 'active');
    assert.equal(itemCount('sam-postcard'), 1);
    assert.deepEqual(p.state().travel?.stamps, {});
    await close();
    if (path === 'bench') p.tomorrow();
    const q = await p.review('mission=bag');
    if (path === 'bench') assert.ok(q.exerciseId.startsWith('travel_bag_my_'));
    const stamp = p.state().travel?.stamps.home;
    assert.ok(stamp);
    await reopen();
    assert.equal(p.state().story?.quests['review-bag'].status, 'completed');
    assert.deepEqual(p.state().travel?.stamps, { home: stamp });
    assert.deepEqual(Object.keys(p.state().travel!.completed).sort(), ['bag', 'bus', 'hello']);
    assert.equal(itemCount('bus-ticket'), 1);
    assert.equal(itemCount('sam-postcard'), 1);
    assert.ok(!p.state().chapterProgress?.mexico);
    assert.ok(catalog.chapters.mexico && stamp);
  });

for (const missionId of ['bus', 'bag'])
  test('direct study, resume and replay without RPG rewards: ' + missionId, async (t) => {
    const p = phone(t, 'study', missionId === 'bus');
    const start = () => p.travel({ action: 'start', missionId });
    await start();
    const first = (await p.play(missionId === 'bus' ? 'travel_bus_ask' : 'travel_bag_write'))
      .active!;
    assert.ok(p.introduced.has(missionId === 'bus' ? 'bus_is' : 'bag_my'));
    if (missionId === 'bag') assert.ok(p.introduced.has('bag_name'));
    await p.travel({ action: 'draft', token: first.token, answer: { text: 'My draft' } });
    p.reopen();
    assert.equal((await start()).active?.answer.text, 'My draft');
    const done = await p.play();
    await p.travel({ action: 'dismiss', token: done.active!.token });
    p.introduced.clear();
    await start();
    await p.play();
    assert.ok(!p.introduced.has('bag_my') && !p.introduced.has('bag_name'));
    assert.ok(p.state().homeStudy?.completed[missionId]);
    assert.deepEqual(p.state().travel?.completed, {});
    assert.deepEqual(p.state().travel?.stamps, {});
    assert.equal(p.state().story, undefined);
    assert.equal(p.state().xp, 0);
  });

test('Home reviews gate cross-mission words until the first formal teaching', async (t) => {
  for (const [mission, other, keys, remote] of [
    [
      'bag',
      'bus',
      ['reading:home.statement-be', 'writing:home.statement-be'],
      ['travel_review_item_color_read', 'travel_review_item_color'],
    ],
    ['bus', 'bag', ['writing:home.adjacency'], ['travel_review_place_location']],
  ] as const) {
    const p = phone(t, 'study');
    await p.travel({ action: 'start', missionId: mission });
    const completed = await p.play();
    await p.travel({ action: 'dismiss', token: completed.active!.token });
    p.tomorrow();
    const isolated = p.state();
    for (const key of keys) {
      const q = await p.quick(key);
      assert.equal(q.starter, false);
      assert.ok(!remote.some((id) => id === q.exerciseId), q.exerciseId);
      assert.equal(q.prerequisiteUnavailable, undefined);
    }
    assert.equal(
      getUnifiedMastery(p.state().unifiedLearning, 'home.' + other, 'vocabulary_recognition').state,
      'not_introduced',
    );
    p.restore(isolated);
    await p.travel({ action: 'start', missionId: other });
    await p.play(other === 'bus' ? 'travel_bus_vehicle' : 'travel_bag_object');
    for (const [i, key] of keys.entries()) {
      const q = await p.quick(key);
      assert.equal(q.exerciseId, remote[i]);
      assert.equal(q.prerequisiteInstruction, undefined);
    }
    assert.equal(p.state().story, undefined);
  }
});

test('two owners require the writer’s name, and an old color draft cannot answer the new question', async (t) => {
  const p = phone(t, 'study');
  await p.travel({ action: 'start', missionId: 'bag' });
  await p.play();
  p.tomorrow();
  const key = 'reading:home.ownership';
  const ready = p.state();
  const owner = () => getUnifiedMastery(p.state().unifiedLearning, 'home.ownership', 'reading');
  for (const text of ['red', 'Ana', 'Emma']) {
    p.restore(ready);
    const q = await p.quick(key);
    assert.equal(q.exerciseId, 'travel_review_item_owner_read');
    assert.match(q.exercise.passage!, /Ana\. My bag is blue\.[\s\S]+Emma\. My bag is red\./);
    const marked = await p.quick(key, { action: 'answer', token: q.token, answer: { text } });
    assert.equal(marked.result?.correct, text === 'Emma');
    assert.equal(owner().transfer, text === 'Emma' ? 'verified' : 'unverified');
  }
  p.restore(ready);
  const previous = homeContentFromPack(parseChapterPack(read('26/home.json'), 'home'))!;
  installHomeContent(previous);
  const rollback = await p.quick(key);
  assert.match(rollback.exercise.passage!, /Ana/);
  assert.deepEqual((await p.quick(key)).exercise, rollback.exercise);
  const result = await p.quick(key, {
    action: 'answer',
    token: rollback.token,
    answer: { text: 'Emma' },
  });
  assert.equal(result.result?.correct, true);

  const legacy = phone(t, 'study', false, previous);
  await legacy.travel({ action: 'start', missionId: 'bag' });
  await legacy.play();
  legacy.tomorrow();
  const old = await legacy.quick(key);
  assert.equal(old.exercise.passage, 'Hi! My name is Emma. My bag is red.');
  await legacy.quick(key, { action: 'draft', token: old.token, answer: { text: 'red' } });
  installHomeContent(home);
  legacy.reopen();
  const changed = await legacy.quick(key);
  assert.notEqual(changed.token, old.token);
  assert.deepEqual(changed.answer, {});
  assert.equal(changed.result, undefined);
  assert.match(changed.exercise.passage!, /Ana/);
});

test('same noun in both article choices, compatible bag prompts and revision 13 resumption', async (t) => {
  const p = phone(t, 'study');
  await p.travel({ action: 'start', missionId: 'bus' });
  const before = await p.play('travel_bus_the_park');
  const active = before.active!;
  const item = home.chapter.missions.find((m) => m.id === 'bus')!.steps[active.step];
  assert.ok(item.type === 'exercise');
  assert.ok(item.exercise.options?.every((o) => o.text.includes('parque')));
  assert.match(item.exercise.promptEs, /al usar the/);
  const wrong = await p.travel({
    action: 'answer',
    token: active.token,
    answer: { optionId: 'choice-1' },
  });
  assert.equal(wrong.active?.result?.correct, false);
  const saved: TravelState = {
    completed: { hello: date },
    stamps: { home: date },
    active: { ...active, contentRevision: 13, answer: { optionId: 'choice-0' } },
  };
  upgradeTravelCheckpoints(saved, home.chapter);
  assert.equal(saved.active?.stepId, 'bus_the_park');
  assert.deepEqual(saved.active?.answer, {});
  assert.notEqual(saved.active?.token, active.token);
  assert.equal(saved.stamps.home, date);
  const write = home.chapter.missions
    .find((m) => m.id === 'bag')!
    .steps.find((s) => s.id === 'travel_bag_write');
  assert.ok(write?.type === 'exercise');
  assert.doesNotMatch(write.situation, /sin repetir/);
  assert.ok(write.exercise.acceptedAnswers.includes('It is blue.'));
  assert.ok(write.exercise.acceptedAnswers.includes('The bag is blue.'));
});

test('indexed and paused checkpoints keep only compatible drafts, hints and answers', () => {
  const base = {
    contentRevision: 12,
    missionId: 'bus',
    token: 'old-route-123',
    answer: { text: 'Where is the' },
    hint: true,
    transcript: false,
    finished: false,
  };
  for (const [missionId, step, expected] of [
    ['bus', 5, 'travel_bus_ask'],
    ['bus', 4, 'travel_bus_dictation'],
    ['bag', 4, 'travel_bag_write'],
    ['bus', 1, 'bus_vehicle'],
    ['bag', 1, 'bag_object'],
    ['bag', 99, 'bag_object'],
  ] as const) {
    const same = expected.startsWith('travel_');
    const old = { ...base, missionId, step, transcript: step === 4 };
    const travel: TravelState = {
      completed: { hello: date },
      stamps: { home: date },
      paused: { [missionId]: old },
    };
    upgradeTravelCheckpoints(travel, home.chapter);
    const current = travel.paused![missionId];
    assert.equal(current.stepId, expected);
    assert.deepEqual(current.answer, same ? old.answer : {});
    assert.equal(current.hint, same);
    assert.equal(current.transcript, same && old.transcript);
    assert.equal(travel.stamps.home, date);
    assert.equal(travel.completed.hello, date);
  }
  const old = { ...base, step: 3, answer: { tokens: ['It’s', 'next'] } };
  const travel: TravelState = { completed: { hello: date }, stamps: {}, active: old };
  upgradeTravelCheckpoints(travel, home.chapter);
  assert.deepEqual(travel.active?.answer, old.answer);
  assert.equal(travel.active?.stepId, 'travel_bus_direction');
});

test('installed teaching examples resolve exact English, role and verified offline bytes', () => {
  const manifest: VoicePackManifest = JSON.parse(read(voiceManifestPath(entry.voicePack!)));
  for (const m of home.chapter.missions.filter((m) => ['bus', 'bag'].includes(m.id))) {
    for (const step of m.steps) {
      if (step.type !== 'teach') continue;
      for (const { en: phrase } of step.examples) {
        const clip = findVoiceAsset(manifest, 'home', {
          phrase,
          context: step.id,
          characterId: step.speaker!.toLowerCase(),
          purpose: travelTeachingPurpose('home', phrase),
          locale: 'en-US',
        });
        assert.ok(clip, step.id);
        assert.equal(clip.asset.text, phrase);
        const bytes = readFileSync(new URL(voiceAssetPath(clip.asset), root));
        assert.ok(verifyVoiceAsset(bytes, clip.asset), clip.assetId);
      }
    }
  }
});

test('a pre-update study draft gets the missing lesson and can resume without changing the story', async (t) => {
  const p = phone(t, 'study');
  await p.travel({ action: 'country', country: 'HN' });
  p.edit((s) => {
    s.travel!.completed.hello = date;
    s.travel!.active = {
      contentRevision: 12,
      missionId: 'bus',
      step: 5,
      token: 'old-question-12',
      answer: { text: 'Where is the' },
      hint: true,
      transcript: false,
      finished: false,
    };
  });
  p.reopen();
  let current = (await p.travel({ action: 'start', missionId: 'bus' })).active!;
  assert.equal(current.stepId, 'travel_bus_ask');
  assert.equal(current.hint, true);
  assert.equal(current.answer.text, 'Where is the');
  assert.ok(current.prerequisiteInstruction?.sections.length);
  current = (await p.travel({ action: 'prepare', token: current.token })).active!;
  assert.equal(current.answer.text, 'Where is the');
  const attempt = {
    action: 'answer',
    token: current.token,
    answer: { text: 'Where is the bus stop?' },
  } as const;
  const answered = await p.travel(attempt);
  assert.equal(!!answered.active?.result?.correct, true);
  assert.equal(p.last('travel_bus_ask')?.independent, false);
  p.reopen();
  assert.deepEqual((await p.travel()).active, answered.active);
  assert.equal(p.state().story, undefined);
  assert.deepEqual(p.state().travel?.completed, { hello: date });
  assert.equal(
    getUnifiedMastery(p.state().unifiedLearning, 'home.blue', 'vocabulary_recognition').state,
    'not_introduced',
  );
});

test('older chapter completion, old feedback and the journal survive without new word scores', async (t) => {
  const p = phone(t, 'story');
  await p.travel({ action: 'country', country: 'HN' });
  p.edit((s) => {
    s.travel!.completed = { hello: date, bus: date, bag: date };
    s.travel!.stamps.home = date;
    s.travel!.note = 'The park';
    s.travel!.active = {
      missionId: 'bag',
      contentRevision: 12,
      step: 4,
      token: 'previous-bag',
      stepId: 'travel_bag_write',
      answer: { text: 'It is blue.' },
      hint: false,
      transcript: false,
      finished: false,
      result: { correct: true, feedbackEs: '¡Muy bien!', pending: false, xpAwarded: 0 },
    };
  });
  p.reopen();
  const view = await p.story();
  assert.deepEqual(view.travel.completed, { hello: date, bus: date, bag: date });
  assert.equal(view.travel.note, 'The park');
  assert.equal(view.travel.stamps.home, date);
  assert.equal(p.state().homeStudy?.active?.result?.correct, true);
  assert.equal(p.state().unifiedLearning.evidence.length, 0);
});
