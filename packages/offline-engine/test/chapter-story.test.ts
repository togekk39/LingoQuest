import { CHAPTER_CATALOG_FILE } from '@lingoquest/course-pack';
import { homeContentFromPack, installHomeContent, getUnifiedMastery } from '../src/index';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Answer } from '@lingoquest/contracts';
import { listeningFixture } from './listening-fixture';
import {
  chapter,
  OfflineEngine,
  type CourseData,
  type OfflineState,
  type QuickReviewState,
  type StoryOperation,
  type StoryResponse,
  type TravelStep,
  type TravelOperation,
  type TravelState,
} from '../src/index.ts';
import { travelLesson } from '../src/travel-content.ts';
import { previousPlazaMeeting } from '../src/plaza-lesson';

const content = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
).payload as CourseData;

function device() {
  let raw: string | null = null;
  let nonce = 0;
  let fail = false;
  let now = Date.parse('2026-11-20T12:00:00Z');
  const voice = listeningFixture();
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      store: {
        async getItem() {
          return raw;
        },
        async setItem(_, value) {
          if (fail) throw new Error('write failed');
          raw = value;
        },
      },
      getContent: () => content,
      clock: () => now,
      randomId: () => `chapter-story-${++nonce}`,
    });
  return {
    open,
    voice,
    reopen(backup: unknown) {
      return open().request('/v1/me/import', { backup });
    },
    state: () => JSON.parse(raw!) as OfflineState,
    setFailure: (value: boolean) => {
      fail = value;
    },
    nextDay: () => {
      now += 86_400_000;
    },
  };
}

const storyPath = '/v1/story';
const journey = (engine: OfflineEngine, operation?: TravelOperation) =>
  engine.request<TravelState>('/v1/travel', operation);

const answerFor = (exercise: (typeof travelLesson.exercises)[number]): Answer => {
  if (exercise.correctOptionId) return { optionId: exercise.correctOptionId };
  if (exercise.tokens)
    return {
      tokens: exercise.acceptedAnswers[0].replace(/\./g, '').replace("It's", 'It’s').split(' '),
    };
  return {
    text: exercise.introduction
      ? exercise.introduction.greetingRequired
        ? "Hi, I'm Ana Pérez."
        : 'My name is Ana Pérez.'
      : exercise.acceptedAnswers[0],
  };
};

async function finishLesson(
  engine: OfflineEngine,
  voice: ReturnType<typeof listeningFixture>,
  endBefore?: string,
) {
  let saved = await journey(engine);
  const mission = chapter.missions.find(({ id }) => id === saved.active?.missionId);
  assert.ok(mission);
  while (saved.active && !saved.active.finished) {
    const { step, token } = saved.active;
    const activity: TravelStep = mission.steps[step];
    if (activity.id === endBefore) break;
    if (activity.type === 'exercise') {
      if (activity.audio) await journey(engine, voice.travel('home', activity, token));
      const checked = await journey(engine, {
        action: 'answer',
        token,
        answer:
          activity.exercise.introduction && saved.practiceName
            ? {
                text:
                  (activity.exercise.introduction.greetingRequired ? 'Hi! I am ' : 'My name is ') +
                  saved.practiceName,
              }
            : answerFor(activity.exercise),
      });
      assert.equal(checked.active?.result?.correct, true, activity.id);
    }
    saved = await journey(engine, { action: 'advance', token });
    assert.ok(saved.active?.finished || saved.active?.token !== token, activity.id);
  }
  return saved;
}

type StoryAction = StoryOperation extends infer Op
  ? Op extends { turn: number }
    ? Omit<Op, 'turn'>
    : never
  : never;

async function openNamePrompt(engine: OfflineEngine, snapshot: StoryResponse) {
  return engine.request<StoryResponse>(storyPath, {
    action: 'interact',
    hotspotId: 'plaza-sam',
    turn: snapshot.story.turn,
  });
}

test('story launch restores a pre-RPG format-2 checkpoint and is atomic on write failure', async () => {
  const storage = device();
  const legacy = storage.open();
  await journey(legacy, { action: 'country', country: 'PE' });
  await journey(legacy, { action: 'start', missionId: 'hello' });
  const first = (await journey(legacy)).active!;
  const saved = await journey(legacy, { action: 'advance', token: first.token });
  const backup = await legacy.request('/v1/me/export');
  assert.equal(storage.state().story, undefined);
  await storage.reopen(backup);

  const engine = storage.open();
  const entry = await engine.request<StoryResponse>(storyPath);
  assert.equal(entry.story.origin, 'Perú');
  assert.deepEqual(entry.travel, saved);
  const sam = await openNamePrompt(engine, entry);
  const introduce = { action: 'choose', choiceId: 'introduce-yourself', turn: sam.story.turn };
  storage.setFailure(true);
  await assert.rejects(engine.request(storyPath, introduce), /write failed/);
  assert.deepEqual(await storage.open().request(storyPath), sam);
  storage.setFailure(false);
  const opened = await storage.open().request<StoryResponse>(storyPath, introduce);
  assert.equal(opened.story.encounter?.missionId, 'hello');
  assert.equal(saved.active?.stepId, 'hello_teach');
  assert.deepEqual(opened.travel.active, saved.active);
  assert.deepEqual(await storage.open().request(storyPath, introduce), opened);

  const pending = { action: 'finishEncounter', turn: opened.story.turn };
  assert.deepEqual(await engine.request(storyPath, pending), opened);
  const storyBackup = await engine.request('/v1/me/export');
  await engine.request('/v1/me', undefined, 'DELETE');
  await storage.reopen(storyBackup);
  assert.deepEqual(await storage.open().request(storyPath), opened);
});

test('the opening teaches before assessing and restores the name draft after another conversation', async () => {
  const storage = device();
  let engine = storage.open();
  let snapshot = await engine.request<StoryResponse>(storyPath);
  async function act(operation: StoryAction) {
    snapshot = await engine.request<StoryResponse>(storyPath, {
      ...operation,
      turn: snapshot.story.turn,
    });
  }

  await act({ action: 'interact', hotspotId: 'plaza-sam' });
  assert.equal(snapshot.story.dialogue?.npc?.id, 'sam');
  assert.equal(snapshot.story.dialogue?.line, undefined);
  assert.deepEqual(snapshot.story.dialogue?.choices, [
    { id: 'introduce-yourself', label: 'Saludar a Sam' },
  ]);
  engine = storage.open();
  assert.deepEqual(await engine.request(storyPath), snapshot);
  assert.equal((await journey(engine)).active, undefined);
  assert.deepEqual(storage.state().attempts, {});
  await act({ action: 'choose', choiceId: 'introduce-yourself' });
  assert.equal(snapshot.story.encounter?.npc?.id, 'sam');
  assert.equal(snapshot.story.encounter?.suspended, false);
  const teaching = snapshot.travel.active!;
  assert.equal(teaching.stepId, 'hello_teach');
  const hello = chapter.missions[0];
  assert.deepEqual(
    hello.vocabulary.map(({ term, storyPrompt }) => [term, storyPrompt?.speaker]),
    [
      ['Hi', 'Sam'],
      ['I am', 'Luz'],
      ['My name is', 'Luz'],
    ],
  );
  assert.deepEqual(
    hello.steps.flatMap((step) =>
      step.type === 'teach' ? [[step.id, ...step.examples.map(({ en }) => en)]] : [],
    ),
    [
      ['hello_teach', 'Hi'],
      ['hello_alternative', 'Hello'],
      ['hello_i', 'I'],
      ['hello_am', 'am'],
      ['hello_frame', 'I am'],
      ['hello_short', 'I am', "I'm"],
      ['hello_my', 'my'],
      ['hello_name', 'name'],
      ['hello_label', 'my name'],
      ['hello_is', 'is'],
      ['hello_card', 'My name is'],
      ['hello_card_short', "My name's"],
      ['hello_your', 'your'],
      ['hello_question', "What's your name?"],
      ['hello_meet', "It's nice to meet you."],
    ],
  );
  assert.deepEqual(
    hello.steps.slice(teaching.step, teaching.step + 3).map((step) => step.id),
    ['hello_teach', 'travel_hello_recognize', 'hello_sam'],
  );
  const vocab = await journey(engine, { action: 'word', token: teaching.token, position: 2 });
  assert.deepEqual(vocab.active, teaching);
  assert.deepEqual((await journey(storage.open())).active, teaching);
  assert.deepEqual(storage.state().attempts, {});
  assert.equal(storage.state().travelLearning, undefined);
  const listening = await journey(engine, { action: 'advance', token: teaching.token });
  assert.equal(listening.active?.stepId, 'travel_hello_recognize');

  const atWriting = await finishLesson(engine, storage.voice, 'travel_hello_write');
  assert.equal(atWriting.active?.stepId, 'travel_hello_write');
  assert.equal(Object.keys(storage.state().attempts).length, 5);
  const reorder = storage.state().travelLearning?.targets.find(({ skill }) => skill === 'grammar');
  assert.equal(reorder?.assistance.guided, 1);
  assert.deepEqual(reorder?.successes.understanding, { independent: 0, assisted: 1 });
  const draft = await journey(engine, {
    action: 'draft',
    token: atWriting.active!.token,
    answer: { text: 'Hi! I am Ana' },
  });
  const introductionTurn = snapshot.story.turn;
  await act({ action: 'suspendEncounter' });
  assert.equal(snapshot.story.encounter?.suspended, true);
  snapshot = await openNamePrompt(engine, snapshot);
  assert.equal(snapshot.story.dialogue?.id, 'sam-introduction');
  assert.deepEqual(snapshot.story.dialogue?.choices, []);
  const unchanged = snapshot;
  await act({ action: 'choose', choiceId: 'introduce-yourself' });
  assert.deepEqual(snapshot, unchanged);
  await act({ action: 'interact', hotspotId: 'plaza-luz' });
  assert.equal(snapshot.story.dialogue?.npc?.id, 'luz');
  assert.equal(snapshot.story.encounter?.suspended, true);
  assert.deepEqual(snapshot.travel, draft);

  engine = storage.open();
  assert.deepEqual(await engine.request(storyPath), snapshot);
  const resumePath = '/v1/story/encounter';
  assert.deepEqual(await engine.request(resumePath, { turn: introductionTurn }), snapshot);
  storage.setFailure(true);
  await assert.rejects(engine.request(resumePath, { turn: snapshot.story.turn }), /write failed/);
  storage.setFailure(false);
  assert.deepEqual(await engine.request(storyPath), snapshot);
  const resumed = await engine.request<StoryResponse>(resumePath, { turn: snapshot.story.turn });
  assert.equal(resumed.story.encounter?.suspended, false);
  assert.equal(resumed.story.dialogue, undefined);
  assert.deepEqual(resumed.travel, draft);
  snapshot = resumed;
  await act({ action: 'interact', hotspotId: 'plaza-luz' });
  assert.equal(snapshot.story.encounter?.suspended, true);
  assert.equal(snapshot.story.dialogue?.npc?.id, 'luz');
  snapshot = await engine.request<StoryResponse>(resumePath, { turn: snapshot.story.turn });

  const atSpeaking = await finishLesson(engine, storage.voice, 'hello_speak');
  await journey(engine, {
    action: 'speak',
    token: atSpeaking.active!.token,
    practice: 'imitated',
  });
  await finishLesson(engine, storage.voice);
  await act({ action: 'finishEncounter' });
  assert.equal(snapshot.story.dialogue?.id, 'sam-after-introduction');
  assert.equal(snapshot.story.dialogue?.line?.en, 'Can you help me find the bus stop?');
  assert.deepEqual(
    storage.state().travelLearning?.targets.find(({ skill }) => skill === 'speaking')
      ?.speakingPractice,
    { imitated: 1 },
  );
  assert.equal(snapshot.story.quests.find(({ id }) => id === 'meet-sam')?.status, 'completed');
  assert.equal(snapshot.story.inventory.filter(({ id }) => id === 'bus-ticket').length, 1);
});

test('Luz search route requires canonical learning and item use before one passport reward', async () => {
  const storage = device();
  let engine = storage.open();
  let snapshot = await engine.request<StoryResponse>(storyPath);
  async function act(operation: StoryAction) {
    snapshot = await engine.request<StoryResponse>(storyPath, {
      ...operation,
      turn: snapshot.story.turn,
    });
  }
  const interact = async (hotspotId: string) => act({ action: 'interact', hotspotId });
  const choose = async (choiceId: string) => act({ action: 'choose', choiceId });
  const close = async () => act({ action: 'closeDialogue' });
  const finish = async () => act({ action: 'finishEncounter' });

  snapshot = await openNamePrompt(engine, snapshot);
  await choose('introduce-yourself');
  await finishLesson(engine, storage.voice);
  await finish();
  assert.ok(snapshot.story.hotspots.some(({ id }) => id === 'plaza-luz-after-introduction'));
  await interact('plaza-ticket');
  assert.equal(snapshot.story.dialogue?.title, 'Cartel del parque');
  await choose('read-ticket');
  await close();
  assert.ok(!snapshot.story.hotspots.some(({ id }) => id === 'plaza-sam-ticket'));
  await interact('plaza-ticket');
  assert.deepEqual(snapshot.story.dialogue?.choices, []);
  await close();
  await interact('plaza-to-stop');
  await interact('stop-sign');
  assert.equal(snapshot.story.dialogue?.title, 'Señal de la parada');
  await close();
  await interact('stop-sam-directions');
  await choose('give-directions');
  await finishLesson(engine, storage.voice);
  await finish();
  await interact('stop-sam-search');
  await choose('ask-luz');
  await close();
  await interact('stop-to-plaza');
  await interact('plaza-luz-search');
  await choose('hear-luz-clue');
  assert.equal(snapshot.story.dialogue?.npc?.id, 'luz');
  await close();
  await interact('plaza-to-stop');
  assert.ok(!snapshot.story.hotspots.some(({ id }) => id === 'stop-sam-search'));
  await interact('stop-to-lost-property');
  await interact('lost-sam-return');
  assert.equal(snapshot.story.dialogue, undefined);
  await interact('lost-luz');
  await choose('read-sam-message');
  assert.ok(!snapshot.story.hotspots.some(({ id }) => id === 'lost-to-stop'));
  const readingMessage = snapshot;
  await interact('lost-to-stop');
  assert.deepEqual(snapshot, readingMessage);
  const boundary = await finishLesson(engine, storage.voice, 'bag_postcard');
  assert.equal(boundary.active?.stepId, 'bag_postcard');
  assert.equal(boundary.stamps.home, undefined);

  engine = storage.open();
  snapshot = await engine.request<StoryResponse>(storyPath);
  assert.equal(snapshot.story.encounter?.ready, true);
  await finish();
  await interact('lost-luz-identified');
  assert.equal(snapshot.story.dialogue?.id, 'luz-two-bags');
  await interact('lost-red-bag');
  assert.equal(snapshot.story.dialogue?.npc?.id, 'luz');
  assert.equal(snapshot.story.dialogue?.line?.en, 'It’s red.');
  await interact('lost-blue-bag');
  await choose('take-blue-bag');
  await close();
  await interact('lost-sam-return');
  await choose('show-blue-bag');
  assert.equal(snapshot.travel.active?.token, boundary.active?.token);
  await finishLesson(engine, storage.voice);
  const finishRequest = { action: 'finishEncounter', turn: snapshot.story.turn };
  await finish();
  const after = storage.state();
  assert.equal(Object.keys(after.travel!.stamps).length, 1);
  assert.equal(snapshot.story.inventory.filter(({ id }) => id === 'sam-postcard').length, 1);
  assert.equal(snapshot.story.inventory.find(({ id }) => id === 'sam-blue-bag')?.used, true);
  assert.deepEqual(await storage.open().request(storyPath, finishRequest), snapshot);
  assert.deepEqual(storage.state(), after);
  await interact('lost-luz-after-return');
  assert.equal(snapshot.story.dialogue?.id, 'luz-postcard');
  await interact('lost-sam-finale-luz');
  assert.equal(snapshot.story.dialogue?.id, 'sam-finale-luz');
  await close();
  assert.ok(
    after.travelLearning?.targets.every(
      ({ speakingPractice }) => Object.keys(speakingPractice).length === 0,
    ),
  );

  storage.nextDay();
  const reviewPath = '/v1/reviews/quick?source=travel&mission=bag';
  const review = await engine.request<QuickReviewState>(reviewPath);
  const exercise = travelLesson.exercises.find(({ id }) => id === review.exerciseId);
  assert.ok(exercise && !review.starter);
  if (review.audio) await engine.request(reviewPath, storage.voice.review(review));
  const submission = { action: 'answer', token: review.token, answer: answerFor(exercise) };
  const reviewed = await engine.request<QuickReviewState>(reviewPath, submission);
  assert.equal(reviewed.result?.correct, true);
  const reviewCompleted = storage.state();
  assert.equal(reviewCompleted.story?.quests['review-bag'].status, 'completed');
  assert.deepEqual(await engine.request(reviewPath, submission), reviewed);
  assert.deepEqual(storage.state(), reviewCompleted);
});

test('Sam separates story identity from English evidence and remembers an unset player’s chosen name', async () => {
  for (const [profile, name] of [
    ['Ana O’Connor', 'Ana O’Connor'],
    ['  Mai-Linh Nguyễn  ', 'Mai-Linh Nguyễn'],
    [undefined, 'Amaya'],
    [undefined, 'Young'],
    [undefined, 'Happy'],
  ] as const) {
    const storage = device();
    const engine = storage.open();
    if (profile)
      await engine.request('/v1/me/settings', {
        name: profile,
        goalMinutes: 10,
        reducedMotion: false,
      });
    const sam = await openNamePrompt(engine, await engine.request<StoryResponse>(storyPath));
    const snapshot = await engine.request<StoryResponse>(storyPath, {
      action: 'choose',
      choiceId: 'introduce-yourself',
      turn: sam.story.turn,
    });
    assert.equal(snapshot.travel.active?.stepId, 'hello_teach');
    let current = (await finishLesson(engine, storage.voice, 'travel_hello_write')).active!;
    const writing = chapter.missions[0].steps[current.step];
    assert.equal(writing.type, 'exercise');
    assert.equal(writing.storyPrompt?.speaker, 'Sam');
    assert.equal(writing.storyReply, undefined);
    async function gradeReply(text: string) {
      return journey(engine, { action: 'answer', token: current.token, answer: { text } });
    }
    if (profile) {
      const wrongName = await gradeReply('Hi! I am Luz.');
      const result = wrongName.active?.result;
      assert.equal(result?.correct, false);
      assert.equal(result?.identityMismatch, true);
      assert.equal(result?.errorType, undefined);
      assert.match(result?.feedbackEs ?? '', /La estructura en inglés es correcta/);
      const record = storage
        .state()
        .travelLearning?.targets.find(
          (item) => item.conceptId === 'introduction' && item.skill === 'writing',
        );
      assert.equal(record?.successes.production?.independent, 1);
      assert.deepEqual(record?.errors, {});
      assert.equal(record?.communicationSuccesses ?? 0, 0);
      assert.deepEqual(
        await journey(engine, { action: 'advance', token: current.token }),
        wrongName,
      );
      current = (await journey(engine, { action: 'retry', token: current.token })).active!;
      assert.equal(current.hint, false);
    }
    const correct = await gradeReply(`Hello! My name is ${name}.`);
    assert.equal(correct.active?.result?.correct, true);
    if (!profile) {
      assert.equal(correct.introductionName, name);
      assert.equal((await journey(storage.open())).introductionName, name);
      assert.equal(storage.state().user.name, 'Explorador');
    }
    assert.deepEqual((await journey(storage.open())).active, correct.active);
    current = (await journey(engine, { action: 'advance', token: current.token })).active!;
    assert.equal(current.stepId, 'hello_speak');
    current = (await finishLesson(engine, storage.voice, 'travel_hello_transfer')).active!;
    assert.equal(current.stepId, 'travel_hello_transfer');
    const transfer = await gradeReply(`I'm ${name}.`);
    assert.equal(transfer.active?.stepId, 'travel_hello_transfer');
    assert.equal(transfer.active?.result?.correct, true);
  }
});

test('age and state replies never become names or name-writing successes', async () => {
  for (const [name, text, hint] of [
    [undefined, 'Hi, I am twenty years old.', /edad/],
    ['Ana', 'Hi, I am twenty years old.', /edad/],
    [undefined, 'Hi! I am excited.', /cómo estás/],
    ['Ana', 'Hi! I am cold.', /cómo estás/],
  ] as const) {
    const storage = device();
    const engine = storage.open();
    await journey(engine, { action: 'start', missionId: 'hello' });
    const first = await finishLesson(engine, storage.voice, 'travel_hello_write');
    if (name) await journey(engine, { action: 'practiceName', name });
    const token = first.active!.token;
    const result = await journey(engine, { action: 'answer', token, answer: { text } });
    assert.equal(result.active?.result?.correct, false);
    assert.equal(result.active?.result?.identityMismatch, undefined);
    assert.match(result.active!.result!.feedbackEs, hint);
    assert.equal(result.introductionName, undefined);
    const restored = storage.open();
    const blocked = await journey(restored, { action: 'advance', token });
    assert.equal(blocked.active?.stepId, 'travel_hello_write');
    assert.equal(blocked.active.answer.text, text);
    assert.equal(blocked.practiceName, name);
    const learning = storage.state().unifiedLearning;
    const evidence = learning.evidence.find((e) => e.id === token)!;
    assert.equal(evidence.outcome, 'incorrect');
    assert.equal(evidence.languageOutcome, undefined);
    assert.equal(evidence.identityMismatch, undefined);
    for (const id of ['home.i-am', 'home.introduce'])
      assert.equal(getUnifiedMastery(learning, id, 'writing').independentSuccesses, 0, id);
    const next = await journey(restored, { action: 'retry', token });
    const fixed = await journey(restored, {
      action: 'answer',
      token: next.active!.token,
      answer: { text: name ? 'hi i am ana' : 'hi i am irving' },
    });
    assert.equal(fixed.active?.result?.correct, true);
    assert.equal(fixed.practiceName ?? fixed.introductionName, name ?? 'irving');
    const retry = storage
      .state()
      .unifiedLearning.evidence.find((e) => e.id === next.active!.token)!;
    assert.equal(retry.independent, false);
    assert.ok(retry.aids.includes('retry'));
  }
});

test('Luz requires a name even after a successful introduction to Sam', async () => {
  const storage = device();
  const engine = storage.open();
  await journey(engine, { action: 'start', missionId: 'hello' });
  const transfer = await finishLesson(engine, storage.voice, 'travel_hello_transfer');
  const token = transfer.active!.token;
  const before = storage.state().unifiedLearning;
  const rejected = await journey(engine, {
    action: 'answer',
    token,
    answer: { text: 'I am twenty years old.' },
  });
  assert.equal(rejected.active?.result?.correct, false);
  assert.equal(rejected.introductionName, transfer.introductionName);
  const after = storage.state().unifiedLearning;
  for (const id of ['home.i-am', 'home.introduce']) {
    const master = (state: typeof before) => getUnifiedMastery(state, id, 'writing');
    assert.equal(master(after).independentSuccesses, master(before).independentSuccesses);
    assert.equal(master(after).transfer, master(before).transfer);
  }
  assert.equal(
    (await journey(storage.open(), { action: 'advance', token })).completed.hello,
    undefined,
  );
});

test('restored names require an accepted declaration when the name also describes a state', async () => {
  const storage = device();
  const engine = storage.open();
  await journey(engine, { action: 'start', missionId: 'hello' });
  const first = await finishLesson(engine, storage.voice, 'travel_hello_write');
  const token = first.active!.token;
  const result = await journey(engine, {
    action: 'answer',
    token,
    answer: { text: 'Hi! My name’s Happy.' },
  });
  assert.equal(result.active?.result?.correct, true);
  await journey(engine, { action: 'advance', token });
  const backup = await engine.request<{ state: OfflineState }>('/v1/me/export');
  const attempt = backup.state.attempts[token];
  const input = JSON.parse(attempt.fingerprint);
  for (const [fingerprint, expected] of [
    [attempt.fingerprint, 'Happy'],
    [JSON.stringify({ ...input, answer: { text: 'Hi! I am Happy.' } }), undefined],
    [JSON.stringify({ ...input, exerciseId: 'travel_hello_recall' }), undefined],
    [JSON.stringify({ ...input, clientAttemptId: 'other-attempt' }), undefined],
    ['invalid-travel_hello_write', undefined],
  ] as const) {
    attempt.fingerprint = fingerprint;
    await storage.reopen(backup);
    const restored = await journey(storage.open());
    assert.equal(restored.introductionName, expected);
    assert.deepEqual(restored.active, backup.state.travel!.active);
    assert.deepEqual(
      storage.state().unifiedLearning.evidence,
      backup.state.unifiedLearning.evidence,
    );
  }
});

test('old inferred descriptions are cleared without changing the draft or chosen alias', async () => {
  const storage = device();
  const engine = storage.open();
  await journey(engine, { action: 'start', missionId: 'hello' });
  const first = await finishLesson(engine, storage.voice, 'travel_hello_write');
  await journey(engine, { action: 'practiceName', name: 'Al' });
  await journey(engine, {
    action: 'draft',
    token: first.active!.token,
    answer: { text: 'Hi I am Al' },
  });
  const backup = await engine.request<{ state: OfflineState }>('/v1/me/export');
  backup.state.travel!.introductionName = 'twenty years old';
  await storage.reopen(backup);
  const restored = await journey(storage.open());
  assert.equal(restored.introductionName, undefined);
  assert.equal(restored.practiceName, 'Al');
  assert.equal(restored.active?.answer.text, 'Hi I am Al');
  assert.equal(restored.active?.token, first.active!.token);
  assert.deepEqual(storage.state().unifiedLearning.evidence, backup.state.unifiedLearning.evidence);
});

test('an unfinished tile draft keeps its order when the name tile becomes personal', async () => {
  const storage = device();
  const engine = storage.open();
  const backup = await engine.request<{ state: OfflineState }>('/v1/me/export');
  backup.state.travel = {
    completed: {},
    stamps: {},
    active: {
      missionId: 'hello',
      contentRevision: 2,
      step: 4,
      token: 'old-name-tiles',
      answer: { tokens: ['I', 'Luz'] },
      finished: false,
      hint: false,
      transcript: false,
    },
  };
  await storage.reopen(backup);
  const restored = await journey(storage.open());
  assert.equal(restored.active?.stepId, 'travel_hello_build');
  assert.equal(restored.active?.token, 'old-name-tiles');
  assert.deepEqual(restored.active?.answer.tokens, ['I', '[tu nombre]']);
});

const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const installed = (catalog: string) => {
  const { chapters } = JSON.parse(readFileSync(new URL(catalog, packs), 'utf8'));
  const pack = JSON.parse(
    readFileSync(new URL(`${chapters.home.revision}/home.json`, packs), 'utf8'),
  );
  const home = homeContentFromPack(pack)!;
  assert.ok(home);
  return home;
};

test('previous Home packs retain their recorded meeting example and get the same reviews', () => {
  const current = installed('catalog-v61.json');
  const hello = current.chapter.missions[0];
  assert.deepEqual(installed(CHAPTER_CATALOG_FILE).chapter.missions[0], hello);
  const meeting = hello.steps.find((step) => step.id === 'hello_meet');
  assert.ok(meeting?.type === 'teach');
  assert.equal(meeting.examples[0].en, 'Nice to meet you.');
  for (const catalog of ['catalog-v57.json', 'catalog-v58.json']) {
    const upgraded = installed(catalog);
    assert.deepEqual(upgraded.chapter.missions[0], {
      ...hello,
      steps: hello.steps.map((step) => (step.id === 'hello_meet' ? previousPlazaMeeting : step)),
    });
    assert.deepEqual(upgraded.adventure.dialogues, current.adventure.dialogues);
    assert.deepEqual(upgraded.lesson.exercises, current.lesson.exercises);
    assert.deepEqual(
      upgraded.practice.filter((step) => step.id.startsWith('travel_review_')),
      current.practice.filter((step) => step.id.startsWith('travel_review_')),
    );
    assert.equal(upgraded.adventure.revision, current.adventure.revision);
    assert.equal(upgraded.chapter.revision, current.chapter.revision);
  }
});

test('installed plaza teaches one step at a time, separates mistakes and awards exactly one ticket', async (t) => {
  const home = installed(CHAPTER_CATALOG_FILE);
  installHomeContent(home);
  t.after(() => installHomeContent());
  const storage = device();
  let engine = storage.open();
  let view = await openNamePrompt(engine, await engine.request<StoryResponse>(storyPath));
  async function act(operation: StoryAction) {
    view = await engine.request<StoryResponse>(storyPath, { ...operation, turn: view.story.turn });
  }
  assert.equal(view.story.dialogue?.line, undefined);
  await act({ action: 'choose', choiceId: 'introduce-yourself' });
  let current = view.travel.active!;
  assert.equal(current.stepId, 'hello_teach');
  const move = async (operation: TravelOperation) => {
    current = (await engine.request<TravelState>('/v1/travel?source=story', operation)).active!;
  };
  const answer = (value: Answer) => move({ action: 'answer', token: current.token, answer: value });
  const evidence = () => storage.state().unifiedLearning.evidence;
  const attempt = (id: string) =>
    evidence()
      .reverse()
      .find((e) => e.exerciseId === id && e.activity === 'answer')!;
  const targets = (id: string) =>
    attempt(id)
      .targets.map((t) => t.targetId)
      .sort();
  const name = 'Ángela de la Cruz';
  const steps = home.chapter.missions[0].steps;
  for (const step of steps.slice(current.step)) {
    assert.equal(current.stepId, step.id);
    assert.equal(current.prerequisiteInstruction, undefined, step.id);
    assert.equal(storage.state().story?.inventory['bus-ticket'], undefined);
    if (step.id === 'hello_frame') {
      await move({ action: 'practiceName', name: 'Luna' });
      await move({ action: 'practiceName', name });
    }
    if (step.type === 'exercise') {
      if (step.audio) {
        assert.equal(step.audio, 'Hi');
        await move(storage.voice.travel('home', step, current.token));
        assert.ok(current.audioPlayed);
      }
      if (step.id === 'travel_hello_build') {
        for (const [tokens, reason] of [
          [['am', '[tu nombre]'], /Falta I/],
          [['am', 'I', '[tu nombre]'], /Primero va I/],
        ] as const) {
          await answer({ tokens: [...tokens] });
          assert.match(current.result!.feedbackEs, reason);
          await move({ action: 'retry', token: current.token });
        }
      }
      if (step.id === 'travel_hello_my') {
        await answer({ optionId: 'option-0' });
        assert.equal(current.result?.correct, false);
        await move({ action: 'retry', token: current.token });
        assert.equal(current.hint, true);
        engine = storage.open();
        assert.deepEqual((await journey(engine)).active, current);
      }
      let value = answerFor(step.exercise);
      if (step.id === 'travel_hello_write') value = { text: 'hi, i am angela de la cruz!' };
      if (step.id === 'travel_hello_transfer') value = { text: `My name is ${name}.` };
      await answer(value);
      assert.equal(current.result?.correct, true, step.id);
    }
    await move({ action: 'advance', token: current.token });
  }
  assert.ok(current.finished);
  assert.equal(storage.state().travel?.practiceName, name);
  assert.equal(attempt('travel_hello_recognize').targets[0].dimension, 'listening');
  assert.equal(attempt('travel_hello_recognize').independent, true);
  assert.equal(
    evidence().some((e) => e.exerciseId === 'hello_sam' && e.independent),
    false,
  );
  assert.equal(attempt('travel_hello_recall').independent, true);
  assert.deepEqual(targets('travel_hello_i'), ['home.pronoun-i']);
  assert.deepEqual(targets('travel_hello_am'), ['home.am']);
  assert.equal(attempt('travel_hello_build').independent, false);
  assert.deepEqual(targets('travel_hello_write'), ['home.i-am', 'home.introduce']);
  assert.equal(attempt('travel_hello_my').independent, false);
  assert.deepEqual(targets('travel_hello_name'), ['lex.u01_l01_v07']);
  assert.deepEqual(targets('travel_hello_is'), ['home.is-name']);
  assert.deepEqual(targets('travel_hello_transfer'), ['home.introduce', 'home.name-is']);
  assert.equal(attempt('travel_hello_transfer').transfer, true);
  const my = getUnifiedMastery(
    storage.state().unifiedLearning,
    'home.ownership-word',
    'vocabulary_recognition',
  );
  assert.ok(my.needsReview && my.nextReviewAt);
  assert.equal(my.independentSuccesses, 0);
  assert.equal(my.incorrectAttempts, 1);
  const review = await engine.request<QuickReviewState>(
    '/v1/reviews/quick?source=unified&target=vocabulary_recognition%3Ahome.ownership-word',
  );
  assert.equal(review.exerciseId, 'travel_hello_my');
  const finish = { action: 'finishEncounter', turn: view.story.turn };
  await act({ action: 'finishEncounter' });
  assert.equal(
    view.story.quests.filter((q) => q.id === 'catch-the-bus' && q.status === 'active').length,
    1,
  );
  assert.equal(view.story.inventory.filter((item) => item.id === 'bus-ticket').length, 1);
  assert.deepEqual(await storage.open().request(storyPath, finish), view);
  const backup = await engine.request<{ state: OfflineState }>('/v1/me/export');
  backup.state.story!.revision = 5;
  backup.state.travel!.active = {
    missionId: 'hello',
    contentRevision: 11,
    step: 8,
    stepId: 'hello_speak',
    finished: true,
    token: 'completed-old-hello',
    hint: false,
    transcript: false,
    answer: {},
  };
  await storage.reopen(backup);
  engine = storage.open();
  view = await engine.request<StoryResponse>(storyPath);
  assert.equal(view.travel.active?.finished, true);
  assert.equal(view.travel.active?.stepId, 'travel_hello_transfer');
  const completed = storage.state().travel!.completed.hello;
  assert.ok(completed);
  if (view.travel.active?.finished)
    await journey(engine, { action: 'dismiss', token: view.travel.active.token });
  await journey(engine, { action: 'start', missionId: 'hello' });
  const replay = await finishLesson(engine, storage.voice);
  assert.equal(replay.completed.hello, completed);
  assert.equal(storage.state().story!.events['greeted-sam'], true);
  assert.deepEqual(storage.state().story!.inventory, backup.state.story!.inventory);
  assert.deepEqual(storage.state().story!.quests, backup.state.story!.quests);
  await act({ action: 'interact', hotspotId: 'plaza-ticket' });
  await act({ action: 'choose', choiceId: 'read-ticket' });
  await act({ action: 'closeDialogue' });
  await act({ action: 'interact', hotspotId: 'plaza-to-stop' });
  assert.equal(view.story.scene.id, 'bus-stop');
});

test('direct study works with or without electives and a transcript never earns listening credit', async (t) => {
  installHomeContent(installed('catalog-v57.json'));
  t.after(() => installHomeContent());
  for (const electives of [false, true]) {
    const storage = device();
    const engine = storage.open();
    if (electives) {
      const backup = await engine.request<{ state: OfflineState }>('/v1/me/export');
      const done = new Date().toISOString();
      backup.state.travel = {
        completed: { 'foundation-greetings': done, 'foundation-names': done },
        stamps: {},
      };
      await storage.reopen(backup);
    }
    const opening = await journey(engine, { action: 'start', missionId: 'hello' });
    assert.equal(opening.active?.stepId, 'hello_welcome');
    const teaching = (await journey(engine, { action: 'advance', token: opening.active!.token }))
      .active!;
    assert.equal(teaching.stepId, 'hello_teach');
    assert.deepEqual((await journey(storage.open())).active, teaching);
    const listen = (await journey(engine, { action: 'advance', token: teaching.token })).active!;
    assert.equal(listen.stepId, 'travel_hello_recognize');
    await journey(engine, { action: 'transcript', token: listen.token });
    const checked = await journey(engine, {
      action: 'answer',
      token: listen.token,
      answer: { optionId: 'hello' },
    });
    assert.equal(checked.active?.result?.correct, true);
    const event = storage.state().unifiedLearning.evidence.find((e) => e.id === listen.token)!;
    assert.ok(event.aids.includes('transcript'));
    assert.equal(event.independent, false);
    assert.deepEqual(
      event.targets.map((t) => t.dimension),
      ['vocabulary_recognition', 'vocabulary_recognition'],
    );
    await journey(engine, { action: 'advance', token: listen.token });
    const completed = await finishLesson(storage.open(), storage.voice);
    assert.ok(completed.completed.hello);
    assert.equal(storage.state().story, undefined);
    const story = await engine.request<StoryResponse>(storyPath);
    assert.equal(story.story.inventory.length, 0);
  }
});

test('due plaza reviews test the actual greeting and writing form, including after offline help', async (t) => {
  t.after(() => installHomeContent());
  for (const [catalog, greeting, days] of [
    [CHAPTER_CATALOG_FILE, 'Hi', 2],
    ['catalog-v58.json', 'Hello', 14],
    ['catalog-v57.json', 'Hi', 14],
  ] as const) {
    installHomeContent(installed(catalog));
    const storage = device();
    const engine = storage.open();
    await journey(engine, { action: 'start', missionId: 'hello' });
    const submit = async (answer: Answer) => {
      const token = (await journey(engine)).active!.token;
      const checked = await journey(engine, { action: 'answer', token, answer });
      assert.ok(checked.active?.result?.correct);
      await journey(engine, { action: 'advance', token });
    };
    const listen = await finishLesson(engine, storage.voice, 'travel_hello_recognize');
    await journey(engine, { action: 'transcript', token: listen.active!.token });
    await submit({ optionId: 'hello' });
    await finishLesson(engine, storage.voice, 'travel_hello_recall');
    await submit({ text: greeting });
    const writing = await finishLesson(engine, storage.voice, 'travel_hello_write');
    await journey(engine, { action: 'hint', token: writing.active!.token });
    await submit({ text: 'hi i am maría del río' });
    assert.equal((await journey(storage.open())).introductionName, 'maría del río');
    await finishLesson(engine, storage.voice, 'travel_hello_transfer');
    await submit({ text: 'My name is Maria del Rio.' });
    const mastery = () =>
      getUnifiedMastery(storage.state().unifiedLearning, 'home.i-am', 'writing');
    assert.equal(mastery().independentSuccesses, 0);
    assert.equal(mastery().needsReview, true);
    for (let day = 0; day < days; day++) storage.nextDay();
    const restored = storage.open();
    const { reviews } = await restored.request<{
      reviews: { key: string; canPractice: boolean }[];
    }>('/v1/reviews/today?source=unified');
    const word = greeting === 'Hi' ? 'lex.u01_l01_v02' : 'lex.u01_l01_v01';
    const practice = async (key: string, exerciseId: string, answer: Answer) => {
      assert.ok(
        reviews.some((row) => row.key === key && row.canPractice),
        key,
      );
      const path = '/v1/reviews/quick?source=unified&target=' + encodeURIComponent(key);
      const item = await restored.request<QuickReviewState>(path);
      assert.equal(item.exerciseId, exerciseId);
      assert.equal(item.prerequisiteInstruction, undefined);
      assert.equal(item.audio, undefined);
      const request = { action: 'answer', token: item.token, answer };
      const checked = await storage.open().request<QuickReviewState>(path, request);
      assert.ok(checked.result?.correct, exerciseId);
      assert.deepEqual(await restored.request(path, request), checked);
      const evidence = storage.state().unifiedLearning.evidence.filter((e) => e.id === item.token);
      assert.equal(evidence.length, 1);
      assert.ok(evidence[0].independent);
      assert.ok(evidence[0].targets.some((v) => v.dimension + ':' + v.targetId === key));
      return evidence[0].targets;
    };
    const introBefore = getUnifiedMastery(
      storage.state().unifiedLearning,
      'home.introduce',
      'writing',
    );
    assert.deepEqual(await practice('writing:home.i-am', 'travel_review_i_am', { text: 'I am' }), [
      { targetId: 'home.i-am', dimension: 'writing' },
    ]);
    assert.equal(mastery().independentSuccesses, 1);
    assert.equal(mastery().needsReview, false);
    assert.deepEqual(
      getUnifiedMastery(storage.state().unifiedLearning, 'home.introduce', 'writing'),
      introBefore,
    );
    const read = await practice('vocabulary_recognition:lex.u01_l01_v02', 'travel_review_hi_read', {
      optionId: 'hello',
    });
    assert.ok(read.every(({ dimension }) => dimension === 'vocabulary_recognition'));
    assert.ok(read.some(({ targetId }) => targetId === 'home.greeting-word'));
    const recall = await practice(
      'vocabulary_recall:' + word,
      'travel_review_' + greeting.toLowerCase() + '_recall',
      { text: greeting },
    );
    assert.deepEqual(
      recall.map((v) => v.targetId),
      [word, 'home.greeting-word'],
    );
    assert.equal(storage.state().story, undefined);
  }
});

test('indexed Home drafts never move the old listening answer onto a different question', async (t) => {
  installHomeContent(installed(CHAPTER_CATALOG_FILE));
  t.after(() => installHomeContent());
  for (const step of [2, 3, 6]) {
    const storage = device();
    const backup = await storage.open().request<{ state: OfflineState }>('/v1/me/export');
    const answer = step === 6 ? { text: 'Hi, I am Méli' } : step === 3 ? { optionId: 'hello' } : {};
    backup.state.travel = {
      completed: {},
      stamps: {},
      active: {
        missionId: 'hello',
        step,
        contentRevision: 11,
        token: 'old-plaza-token',
        answer,
        hint: true,
        transcript: step === 3,
        finished: false,
        ...(step === 2 && { word: 2 }),
      },
    };
    await storage.reopen(backup);
    let current = (await journey(storage.open())).active!;
    if (step === 6) {
      assert.equal(current.stepId, 'travel_hello_write');
      assert.deepEqual(current.answer, answer);
      assert.equal(current.hint, true);
      assert.ok(current.prerequisiteInstruction?.sections.some((s) => s.title.startsWith('am ·')));
      const prepared = await journey(storage.open(), { action: 'prepare', token: current.token });
      assert.deepEqual(prepared.active?.answer, answer);
      assert.equal(prepared.active?.hint, true);
      assert.equal(prepared.active?.prerequisiteInstruction, undefined);
    } else {
      assert.equal(current.stepId, 'hello_teach');
      assert.deepEqual(current.answer, {});
      current = (await journey(storage.open(), { action: 'advance', token: current.token }))
        .active!;
      assert.equal(current.stepId, 'travel_hello_recognize');
      assert.deepEqual(current.answer, answer);
      assert.equal(current.hint, step === 3);
      assert.equal(current.transcript, step === 3);
      assert.ok(!current.audioPlayed);
    }
  }
});
