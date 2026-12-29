import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CHAPTER_CATALOG_FILE, parseChapterPack } from '@lingoquest/course-pack';
import {
  OfflineEngine,
  OFFLINE_STATE_KEY,
  cardListeningItem,
  chapter,
  travelListeningItem,
  type CourseData,
  type OfflineState,
  type TravelPlacementQuestion,
  type TravelState,
} from '../src';
import { listeningFixture, openHomeBusListening } from './listening-fixture';

const content: CourseData = {
  units: [],
  lessons: {},
  challengePools: { grammar_rush: [], cloze_battle: [], reading_quest: [] },
  challengeLevels: [],
  placementQuestions: [],
  missions: [],
  speechDrills: [],
};
const storyTravel = '/v1/travel?source=story';
const placementPath = '/v1/travel/placement';

function fixture() {
  const voice = listeningFixture();
  let data: string | undefined;
  let id = 0;
  const directory = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
  const { chapters } = JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, directory), 'utf8'));
  const pack = parseChapterPack(
    readFileSync(new URL(`${chapters.mexico.revision}/mexico.json`, directory), 'utf8'),
    'mexico',
  );
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      getChapterCards: async (chapterId) => (chapterId === pack.chapterId ? pack : null),
      getContent: () => content,
      randomId: () => `listening-checkpoint-${++id}`,
      store: {
        async getItem(key) {
          return key === OFFLINE_STATE_KEY ? (data ?? null) : null;
        },
        async setItem(key, value) {
          assert.equal(key, OFFLINE_STATE_KEY);
          data = value;
        },
      },
    });
  return {
    voice,
    open,
    pack,
    read: (): OfflineState => JSON.parse(data!),
    save: (state: OfflineState) => {
      data = JSON.stringify(state);
    },
  };
}

test('a formal Travel completion needs the exact recording and a live request for the current item', async () => {
  const { voice, open, read } = fixture();
  const engine = open();
  const { step, token } = await openHomeBusListening(engine, chapter);
  const post = (body: unknown) => engine.request<TravelState>(storyTravel, body);
  const { playback } = voice.travel('home', step, token);
  const item = travelListeningItem('home', step.id, step.audio!);
  const retired = voice.complete({ ...item, attemptScope: 'a-retired-checkpoint' });
  const placementItem = travelListeningItem('home', 'route_bus_listen', item.phrase);
  const otherRecording = voice.complete({ ...placementItem, attemptScope: token });
  const answer = { action: 'answer', token, answer: { optionId: step.exercise.correctOptionId } };
  await assert.rejects(post({ action: 'listened', token }), { status: 400 });
  await assert.rejects(post({ action: 'listened', token, playback: { ...playback, rate: 0.75 } }), {
    status: 400,
  });
  for (const invalid of [
    { ...playback, activityId: 'travel_hello_recognize' },
    { ...playback, phrase: 'Which way is the bus stop?' },
    { ...playback, chapterId: 'mexico' },
    { ...playback, assetId: otherRecording.assetId, digest: otherRecording.digest },
    { ...playback, revision: playback.revision + 1 },
    { ...playback, digest: '0'.repeat(64) },
    { ...playback, runId: 'no-completed-run' },
    retired,
  ]) {
    const { active } = await post({ action: 'listened', token, playback: invalid });
    assert.equal(active?.audioPlayed, undefined);
    assert.equal(active?.listening, undefined);
  }
  await post({ action: 'listenWithHelp', token });
  assert.equal((await post(answer)).active?.result, undefined);
  assert.equal(
    read().unifiedLearning.evidence.some(({ id }) => id === token),
    false,
  );
  await assert.rejects(
    engine.request('/v1/attempts', {
      lessonId: 'travel_home',
      exerciseId: step.exercise.id,
      clientAttemptId: 'generic-answer-0001',
      answer: answer.answer,
    }),
    { code: 'LISTENING_REQUIRED' },
  );
  const accepted = await post({ action: 'listened', token, playback });
  assert.equal(accepted.active?.audioPlayed, true);
  assert.deepEqual(accepted.active?.listening, playback);
  const restored = await open().request<TravelState>(storyTravel);
  assert.deepEqual(restored.active?.listening, playback);
  assert.equal(restored.active?.guidedListening, true);
  await post({ action: 'listened', token, playback });
  assert.equal((await post(answer)).active?.result?.correct, true);
  const saved = read().unifiedLearning.evidence.filter(({ id }) => id === token);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].independent, false);
  assert.equal(saved[0].assistedListening, true);
  assert.deepEqual(saved[0].listening, playback);
});

test('guided replays retain the latest completed rate and cannot become independent at 1.25×', async () => {
  const { open, voice } = fixture();
  const engine = open();
  const { step, token } = await openHomeBusListening(engine, chapter);
  const item = { ...travelListeningItem('home', step.id, step.audio!), attemptScope: token };
  const post = (body: unknown) => engine.request<TravelState>(storyTravel, body);
  await post({ action: 'listenWithHelp', token });
  for (const rate of [0.75, 1.25] as const) {
    const playback = voice.complete(item, rate);
    const result = await post({ action: 'listened', token, playback });
    assert.deepEqual(result.active?.listening, playback);
  }
  const fast = voice.complete(item, 1.25);
  await assert.rejects(
    post({ action: 'listened', token, playback: { ...fast, mode: 'independent' } }),
    { status: 400 },
  );
  const replay = await post({ action: 'listened', token, playback: voice.complete(item, 1) });
  assert.equal(replay.active?.listening?.mode, 'supported');
  assert.equal(replay.active?.listening?.rate, 1.25);
});

test('restoring a proofless or obsolete checkpoint keeps its draft and help and asks to hear the item again', async () => {
  const { open, save, read, voice } = fixture();
  const original = open();
  const { step, token } = await openHomeBusListening(original, chapter);
  const state = read();
  const current = state.travel!.active!;
  const draft = { optionId: 'stop' };
  const { playback } = voice.travel('home', step, token);
  current.answer = draft;
  current.guidedListening = true;
  current.audioPlayed = true;
  current.listening = { ...playback, revision: playback.revision + 1 };
  save(state);
  const restarted = open();
  const { active } = await restarted.request<TravelState>(storyTravel);
  assert.equal(active?.token, token);
  assert.equal(active?.guidedListening, true);
  assert.deepEqual(active?.answer, draft);
  assert.equal(active?.audioPlayed, undefined);
  assert.equal(active?.listening, undefined);
  assert.deepEqual(read().unifiedLearning.evidence, state.unifiedLearning.evidence);
  const old = read();
  old.travel!.active!.audioPlayed = true;
  save(old);
  const answered = await restarted.request<TravelState>(storyTravel, {
    action: 'answer',
    token,
    answer: draft,
  });
  assert.equal(answered.active?.result, undefined);
  assert.equal(answered.active?.audioPlayed, undefined);
  assert.equal(answered.active?.guidedListening, true);
  await restarted.request(storyTravel, { action: 'listened', token, playback });
  const backup = await restarted.request('/v1/me/export');
  await restarted.request('/v1/me/import', { backup });
  const imported = (await restarted.request<TravelState>(storyTravel)).active;
  assert.notEqual(imported?.token, token);
  assert.deepEqual(imported?.answer, draft);
  assert.equal(imported?.listening, undefined);
  assert.equal(imported?.guidedListening, true);
});

test('listening cards reject bare heard and foreign runs while remaining guided after valid playback', async () => {
  const { voice, open, read, pack } = fixture();
  const engine = open();
  const cardNumber = 2;
  const question = pack.additionalLessons[cardNumber - 2].question;
  assert.ok(question.listening);
  const item = cardListeningItem(pack.chapterId, cardNumber, question.listening.en);
  const id = 'listening-card-attempt';
  const event = {
    id,
    stage: 'question',
    chapterId: pack.chapterId,
    revision: pack.revision,
    cardNumber,
    selected: question.answerIndex,
  };
  const submit = (more: object = {}) =>
    engine.request<{ recorded: boolean }>('/v1/learning/chapter-card', { ...event, ...more });
  await assert.rejects(submit({ heard: true }), { status: 400 });
  assert.equal((await submit()).recorded, false);
  assert.equal(
    (await submit({ listening: voice.complete({ ...item, attemptScope: 'retired-card-attempt' }) }))
      .recorded,
    false,
  );
  const playback = voice.complete({ ...item, attemptScope: id });
  assert.equal((await submit({ listening: playback })).recorded, true);
  assert.equal((await submit({ listening: playback })).recorded, false);
  const [recorded] = read().unifiedLearning.evidence;
  assert.ok(recorded.aids.includes('guided'));
  assert.equal(recorded.independent, false);
  assert.deepEqual(recorded.listening, playback);
});

test('Home diagnostic cannot pass its listening item with a boolean or a different item with the same words', async () => {
  const { voice, open, read } = fixture();
  const engine = open();
  const { questions } = await engine.request<{ questions: TravelPlacementQuestion[] }>(
    placementPath,
  );
  const index = questions.findIndex(({ audio }) => !!audio);
  const { audio, exercise } = questions[index];
  assert.equal(exercise.id, 'route_bus_listen');
  const answers = questions.map((_, i) => ({
    answer: i === index ? { optionId: 'stop' } : null,
    transcript: false,
  }));
  const substitute = voice.complete({
    ...travelListeningItem('home', 'travel_bus_listen', audio!),
    attemptScope: 'diagnostic-0001',
  });
  const submit = (assessmentId: string, metadata: object) =>
    engine.request<{ placement: { correct: number } }>(placementPath, {
      assessmentId,
      answers: answers.map((answer, i) => (i === index ? { ...answer, ...metadata } : answer)),
    });
  await assert.rejects(submit('diagnostic-0001', { audioPlayed: true }), { status: 400 });
  assert.equal(
    (await submit('diagnostic-0001', { listening: { ...substitute, activityId: exercise.id } }))
      .placement.correct,
    0,
  );
  const valid = voice.complete({
    ...travelListeningItem('home', exercise.id, audio!),
    attemptScope: 'diagnostic-0002',
  });
  assert.equal((await submit('diagnostic-0002', { listening: valid })).placement.correct, 1);
  assert.equal((await submit('diagnostic-0002', { listening: valid })).placement.correct, 1);
  const events = read().unifiedLearning.evidence.filter(
    ({ exerciseId }) => exerciseId === exercise.id,
  );
  assert.deepEqual(
    events.map(({ outcome }) => outcome),
    ['ungradable', 'target'],
  );
  assert.deepEqual(events[1].listening, valid);
});
