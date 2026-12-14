import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { judgeAnswer, type Answer } from '@lingoquest/contracts';
import {
  chapterCatalogSchema,
  chapterReferenceRevision,
  parseChapterPack,
  parseVoicePackManifest,
  sha256Hex,
  verifyVoiceAsset,
  voiceAssetPath,
  voiceManifestPath,
  findVoiceAsset,
} from '@lingoquest/course-pack';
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
import { listeningFixture } from './listening-fixture';
import { rpgAnswerTargets } from '../src/rpg-answer-evidence';
import { assessMuseum } from '../src/museum-assessment';
import { feasibleVisit } from '../src/museum';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
const pack = parseChapterPack(read('8/paris.json'), 'paris');
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const task = (name: string) => exercises.find((s) => s.id === 'paris-' + name)!;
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
      getChapterCards: async (id) => (id === 'paris' ? active : null),
      clock: () => now,
      randomId: () => 'paris-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=paris&source=' + source, op);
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
  plan = 1 - branch,
  responses: Record<string, string> = {},
) {
  const path = d[source];
  let view = await path({ action: 'start', missionId: mission.id });
  for (const s of mission.steps) {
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
        await path({ ...d.voice.travel('paris', s, token + '-cancelled'), token });
        await blocked();
        if (help) {
          await path({ action: 'listenWithHelp', token });
          const playback = d.voice.complete(
            { ...travelListeningItem('paris', s.id, s.audio), attemptScope: token },
            0.75,
          );
          await path({ action: 'listened', token, playback });
        } else await path(d.voice.travel('paris', s, token));
      }
      const idx =
        s.visitTurn === 'send'
          ? branch * 2 + plan
          : ['recommend', 'follow', 'guess'].includes(s.visitTurn ?? '')
            ? branch
            : ['propose', 'confirm'].includes(s.visitTurn ?? '')
              ? plan
              : 0;
      const prompts = s.visitTurn === 'ask' ? [4, branch, 2, 1 - branch, 3] : [idx];
      for (const [i, n] of prompts.entries()) {
        token = view.active!.token;
        const answer: Answer = e.correctOptionId
          ? { optionId: e.correctOptionId }
          : { text: responses[s.id] ?? e.acceptedAnswers[n] };
        if (s.visitTurn === 'send') {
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
          assert.equal(event.independent, !(e.learning?.guided || (help && s.audio)), s.id);
        if (s.audio) assert.equal(event.listening?.mode, help ? 'supported' : 'independent');
        await path({ action: 'answer', token, answer });
        assert.deepEqual(events(), [event]);
        if (s.storyReplies)
          assert.equal(travelStoryReply(s, view.active!)?.line.en, s.storyReplies[n].line.en);
        if (s.visitTurn === 'ask') {
          const v = view.visit!;
          if (i === 0) {
            assert.deepEqual(v.interests, {});
            assert.deepEqual(v.starts, ['workshop']);
          }
          if (i === 1) {
            assert.deepEqual(v.asked, [branch ? 'Alex' : 'Nina']);
            assert.deepEqual(Object.keys(v.interests), v.asked);
            assert.equal(v.access, undefined);
            assert.equal(v.deadline, undefined);
          }
          if (i === 2) assert.equal(v.access, true);
          if (i < prompts.length - 1) {
            view = await path({ action: 'advance', token });
            assert.equal(view.active!.stepId, s.id);
            assert.notEqual(view.active!.token, token);
          }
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
      '/v1/reviews/quick?chapter=paris&source=unified&target=' +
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

test('Isolated Study entries teach local prerequisites, respect supported audio and never create a Story record', async () => {
  for (const [i, m] of missions.entries()) {
    const d = device();
    await play(d, m, 'study', 0, true);
    if (i !== 1) assert.deepEqual(d.state().chapterProgress!.paris.study?.visit?.interests, {});
    const progress = d.state().chapterProgress!.paris;
    assert.deepEqual(progress.travel.completed, {});
    assert.equal(progress.story, undefined);
    if (i === 2 || i === 4) assert.ok(progress.study?.visit?.snapshot);
    const evidence = d.state().unifiedLearning.evidence.filter((e) => e.listening);
    assert.ok(evidence.every((e) => !e.independent));
  }
});

for (const branch of [0, 1])
  test('Paris offline, independent recommendation and negotiated decision ' + branch, async () => {
    const d = device();
    for (const m of missions) await play(d, m, 'story', branch);
    const saved = d.state().chapterProgress!.paris;
    assert.ok(saved.travel.stamps.paris);
    assert.equal(saved.study?.active, undefined);
    assert.equal(saved.bandExit, undefined);
    const v = saved.travel.visit!;
    assert.deepEqual(v.guesses, [branch ? 'workshop' : 'photos', 'carving']);
    assert.equal(v.original?.visitor, branch ? 'Alex' : 'Nina');
    assert.equal(v.original?.activity, branch ? 'carving' : 'photos');
    assert.equal(v.original?.reasons.length, 2);
    assert.equal(v.decision, branch ? 'photos' : 'workshop');
    assert.equal(v.deferred, branch ? 'workshop' : 'photos');
    assert.equal(v.sent, task('send').exercise.acceptedAnswers[branch ? 2 : 1]);
    for (const type of ['grammar_rush', 'cloze_battle', 'reading_quest']) {
      const levels = await d.engine.request<{ levels: { unlocked: boolean }[] }>(
        '/v1/challenges/tracks/paris_journey/levels?type=' + type,
      );
      assert.equal(levels.levels.length, 1);
      assert.ok(levels.levels[0].unlocked, type);
      const run = await d.engine.request<{ question: { id: string }; deadlineAt: number | null }>(
        '/v1/challenges/runs',
        {
          clientRequestId: 'paris-run-' + type,
          trackId: 'paris_journey',
          level: 1,
          mode: 'practice',
          type,
          relaxed: true,
        },
      );
      assert.ok(run.question.id.startsWith('paris-'));
      assert.equal(run.deadlineAt, null);
    }
    assert.equal(v.deadline, 645);
    assert.equal(v.access, true);
    assert.deepEqual(
      Object.keys(saved.travel.completed),
      missions.map((m) => m.id),
    );
    assert.equal(
      d
        .state()
        .unifiedLearning.evidence.some(
          (e) => e.independent && e.targets.some((t) => t.dimension === 'speaking'),
        ),
      false,
    );
  });
test('Access, capacity and both walks are hard constraints', () => {
  const program = story.chapter.museum!;
  assert.ok(!feasibleVisit(program, 'carving'));
  for (const c of ['photos', 'workshop'] as const) {
    assert.ok(feasibleVisit(program, c));
    for (const changes of [
      { places: 4 },
      { accessible: false },
      { start: 609 },
      { duration: 35 },
    ]) {
      const copy = structuredClone(program);
      Object.assign(copy.activities[c], changes);
      assert.ok(!feasibleVisit(copy, c));
    }
  }
});
const grade = (id: string, text: string, branch?: number) =>
  assessMuseum(task(id), { text }, branch);
const ninaReversed =
  'For Nina, I recommend visiting the photo exhibit because she likes old photos and it shows everyday life.';
const alexReversed =
  'Alex, I’d recommend visiting the sculpture gallery because you can meet the artists and it features wooden sculptures.';
const recommendations: Record<string, string> = {
  guided:
    'Sam, I recommend visiting the workshop because you can make prints and it is interactive.',
  confirm:
    'For Luz, I recommend visiting the gallery because she can meet artists and it has music.',
  later:
    'For Alex, I’d recommend visiting the exhibit because he likes historical photos and it shows history.',
};
const summary = (guest: number, plan: number) =>
  'Sam prefers the photo exhibit and Luz prefers the workshop. The photo exhibit is the one that shows old photos. ' +
  (guest
    ? 'I recommended the sculpture gallery for Alex because he can meet the artists and it features wood sculptures. '
    : 'I recommended the photo exhibit for Nina because she likes old photos and it shows everyday life. ') +
  (plan
    ? 'We chose the workshop. We will skip the photo exhibit. We will meet at 10:40.'
    : 'We chose the photo exhibit. We will skip the workshop. We will meet at 10:35.');

test('Reviewed facts can trade places without changing recipients, scope or evidence', () => {
  for (const text of [
    ninaReversed,
    alexReversed,
    'For Nina, I recommend visiting the photo exhibit because it shows everyday life and she likes old photos.',
    'Nina, I’d recommend visiting the photo exhibition because you like historic pictures and it shows daily life.',
    'I recommend visiting the photo exhibit for Nina because it shows everyday life and old photos.',
    'For Nina, I recommend visiting the photo exhibit because it shows old photos of everyday life.',
    'I recommend visiting the sculpture gallery for Alex because he can see wood sculptures and meet the artists.',
    'I recommend visiting the sculpture gallery for Alex because he can meet the artists and see wood sculptures.',
    'I recommend visiting the sculpture gallery for Alex because he can meet the artists and he can see wooden sculptures.',
  ]) {
    const verdict = grade('recommend', text);
    assert.equal(verdict.outcome, 'target', text);
    assert.equal(verdict.error, undefined);
    assert.deepEqual(dimensions(verdict.targets), [writing, grammar]);
  }
  for (const [stage, text] of Object.entries(recommendations)) {
    const result = grade('recommend-' + stage, text);
    assert.equal(result.outcome, 'target', text);
    assert.deepEqual(dimensions(result.targets), [writing, grammar]);
  }
  for (const [id, topic, interest] of [
    ['podcast', 'music', 'songs'],
    ['podcast-guided', 'history', 'stories'],
    ['podcast-confirm', 'art', 'painting'],
    ['podcast-later', 'sports', 'sports'],
  ]) {
    const text =
      'I recommend listening to the ' +
      topic +
      ' podcast because it is short and the students like ' +
      interest +
      '.';
    const result = grade(id, text);
    assert.equal(result.outcome, 'target', text);
    assert.deepEqual(dimensions(result.targets), [writing, grammar]);
    assert.equal(grade(id, text.replace('it is short', 'it is long')).error, 'visitor_reason');
    assert.equal(
      grade(id, text.replace('I recommend listening', 'You could listen')).outcome,
      'communication_only',
    );
  }
  for (const text of [
    'You should visit the photo exhibit for Nina because she likes old photos and it shows everyday life.',
    'Alex, I’d recommend the sculpture gallery because you can meet the artists and it features wood sculptures.',
  ]) {
    const result = grade('recommend', text);
    assert.equal(result.outcome, 'communication_only');
    assert.deepEqual(dimensions(result.targets), [writing]);
  }
  for (const text of [
    ninaReversed.replace('she likes old photos and ', ''),
    ninaReversed.replace('she likes old photos', 'it shows everyday life'),
    ninaReversed.replace('she likes', 'he likes'),
    ninaReversed.replace('she likes', 'you like'),
    ninaReversed.replace('she likes', 'she does not like'),
    ninaReversed.replace('and it shows', 'but it shows'),
    ninaReversed.replace('everyday life', 'wood sculptures'),
    ninaReversed.replace('because', 'if'),
    ninaReversed.replace('Nina', 'Alex'),
    ninaReversed.replace('photo exhibit', 'sculpture gallery'),
    alexReversed.replace('you can', 'she can'),
    alexReversed.replace('meet the artists', 'make prints'),
    'For Nina, I recommend visiting the photo exhibit because it shows old photos and it shows old photos.',
    'For Nina, I recommend visiting the photo exhibit because it does not show old photos and she likes history.',
    'For Nina, I recommend visiting the photo exhibit because it shows old photos and she likes history but she hates photos.',
    'For Alex, I recommend visiting the sculpture gallery because he can see wood sculptures and see wood sculptures.',
  ])
    assert.ok(!['target', 'communication_only'].includes(grade('recommend', text).outcome), text);
});

test('Only the recommendation reasons move inside each of four ordered summaries', () => {
  for (const guest of [0, 1])
    for (const plan of [0, 1]) {
      const text = summary(guest, plan);
      const branch = 2 * guest + plan;
      for (const actual of [0, 1, 2, 3]) {
        const result = grade('send', text, actual);
        assert.equal(result.outcome, branch === actual ? 'target' : 'context_mismatch', text);
        assert.equal(result.error, branch === actual ? undefined : 'visit_summary');
      }
      for (const changed of [
        text.replace(/(We chose [^.]+\. )(We will skip [^.]+\. )/, '$2$1'),
        text.replace(/(We chose [^.]+\. )/, 'We chose the sculpture gallery. '),
        text.replace(/We will skip [^.]+\. /, ''),
        text.replace(/10:\d\d/, '10:45'),
        text.replace('I recommended', 'We chose'),
        text.replace(
          /and it (?:features wood sculptures|shows everyday life)/,
          'and it is interactive',
        ),
      ])
        assert.notEqual(grade('send', changed, branch).outcome, 'target', changed);
    }
  for (const stage of ['guided', 'confirm', 'later']) {
    const id = 'send-' + stage;
    const ex = task(id).exercise;
    assert.equal(ex.museumReasons, undefined);
    const [first, second, ...rest] = ex.acceptedAnswers[0].split('. ');
    assert.notEqual(grade(id, [second, first, ...rest].join('. ')).outcome, 'target');
  }
});

test('Reversed Study recommendations earn independent evidence and save the exact visitor reply', async () => {
  for (const [index, text] of [ninaReversed, alexReversed].entries()) {
    const { d, attempt, mastery } = await atTask('recommend');
    const receipt = await attempt(text);
    assert.equal(receipt.independent, true);
    assert.equal(receipt.outcome, 'target');
    assert.equal(receipt.error, undefined);
    assert.deepEqual(dimensions(receipt.targets), [writing, grammar]);
    for (const dimension of [writing, grammar] as const) {
      const record = mastery(dimension);
      assert.deepEqual(record.pendingErrors, []);
      assert.deepEqual(record.remediationSupport, {});
      assert.deepEqual(
        [record.incorrectAttempts, record.independentSuccesses, record.communicationSuccesses],
        [0, 1, 0],
      );
    }
    const { name, choice, reasons } = story.chapter.museum!.visitors[index];
    const view = await d.study();
    assert.deepEqual(view.visit?.original, {
      visitor: name,
      activity: choice,
      reasons,
      message: text,
    });
    assert.equal(travelStoryReply(task('recommend'), view.active!)?.speaker, name);
    assert.equal(view.visit?.decision, undefined);
  }
});

test('Independent Story choices also allow Nina with photos and Alex with the workshop', async () => {
  for (const branch of [0, 1]) {
    const d = device();
    const individual = branch ? alexReversed : ninaReversed;
    const sent = summary(branch, branch);
    const responses = {
      'paris-recommend': individual,
      'paris-send': sent,
      'paris-podcast':
        'I recommend listening to the music podcast because it is short and the students like songs.',
    };
    for (const m of missions)
      await play(d, m, 'story', branch, false, undefined, branch, responses);
    const state = d.state();
    const visit = state.chapterProgress!.paris.travel.visit!;
    assert.equal(visit.sent, sent);
    assert.equal(visit.original?.message, individual);
    assert.equal(visit.original?.visitor, branch ? 'Alex' : 'Nina');
    assert.equal(visit.decision, branch ? 'workshop' : 'photos');
    assert.equal(visit.deferred, branch ? 'photos' : 'workshop');
    for (const key of Object.keys(responses)) {
      const events = state.unifiedLearning.evidence.filter(
        (e) => e.exerciseId === key && e.activity === 'answer',
      );
      assert.equal(events.length, 1);
      assert.equal(events[0].error, undefined);
      assert.deepEqual(dimensions(events[0].targets), [writing, grammar]);
    }
  }
});

test('A clear statement leaves grammar untouched until a supported relative clause unlocks the reply', async () => {
  for (const [name, plain, requested, activity] of [
    ['artists', 'Artists work with wood.', 'Artists who work with wood.', 'carving'],
    ['guess', 'An exhibit shows old photos.', 'An exhibit which shows old photos.', 'photos'],
  ]) {
    const { d, token, attempt, mastery } = await atTask(name);
    const grammarBefore = mastery(grammar);
    const visit = (await d.study()).visit;
    const receipt = await attempt(plain);
    assert.equal(receipt.outcome, 'communication_only');
    assert.equal(receipt.error, undefined);
    assert.deepEqual(dimensions(receipt.targets), [writing]);
    assert.deepEqual(mastery(grammar), grammarBefore);
    assert.deepEqual(mastery(writing).pendingErrors, []);
    assert.equal(mastery(writing).communicationSuccesses, 1);
    assert.equal(mastery(writing).independentSuccesses, 0);
    const held = await d.study({ action: 'advance', token });
    assert.equal(held.active?.token, token);
    assert.match(held.active!.result!.feedbackEs, /La pista se entiende.*(who|which) o that/);
    assert.equal(travelStoryReply(task(name), held.active!), undefined);
    assert.deepEqual(held.visit, visit);
    const next = (await d.study({ action: 'retry', token })).active!.token;
    const view = await d.study({ action: 'answer', token: next, answer: { text: requested } });
    assert.equal(view.active!.result?.outcome, 'target');
    assert.equal(
      travelStoryReply(task(name), view.active!)?.line.en,
      task(name).storyReplies![0].line.en,
    );
    assert.deepEqual(view.visit?.guesses, [...visit!.guesses, activity]);
    const retried = evidence(d, next);
    assert.ok(retried.aids.includes('retry'));
    assert.equal(retried.independent, false);
    assert.deepEqual(dimensions(retried.targets), [writing, grammar]);
    assert.deepEqual(mastery(grammar).pendingErrors, []);
    assert.deepEqual(mastery(grammar).remediationSupport, {});
    assert.equal(mastery(grammar).independentSuccesses, 0);
    assert.equal(mastery(grammar).assistedSuccesses, 1);
    assert.equal(mastery(writing).communicationSuccesses, 1);
  }
});

test('Independent combinations bind a whole clause to its antecedent and the addressed visitor', () => {
  for (const subject of ['Artists', 'The artists', 'I mean the artists'])
    for (const relative of ['who', 'that'])
      for (const predicate of ['carve wood', 'work with wood', 'make wooden sculptures']) {
        const s = subject + ' ' + relative + ' ' + predicate;
        assert.equal(grade('artists', s).outcome, 'target', s);
        assert.equal(grade('artists', s.replace(relative, 'which')).error, 'relative_pronoun', s);
      }
  for (const relative of ['which', 'that'])
    for (const feature of [
      'historic pictures',
      'historical photographs',
      'daily life',
      'old photos of everyday life',
    ]) {
      const s = 'I mean the exhibition ' + relative + ' shows ' + feature;
      assert.equal(grade('guess', s).outcome, 'target', s);
      assert.equal(grade('guess', s.replace(relative, 'who')).error, 'relative_pronoun');
    }
  for (const [id, text] of [
    ['guess', 'A workshop which teaches printing.'],
    ['object', 'The exhibition which Nina likes.'],
    ['extra', 'The photography exhibit, which is on the ground floor, is accessible!'],
    ['worth', 'The interactive workshop is worth visiting.'],
    [
      'recommend',
      'Alex, I’d recommend visiting the sculpture gallery because you can see wooden sculptures and meet the artists.',
    ],
    [
      'recommend-guided',
      'For Sam, I recommend visiting the workshop because it is interactive and he can make prints.',
    ],
    [
      'recommend-confirm',
      'For Luz, I’d recommend visiting the gallery because it has music and she can meet artists.',
    ],
    [
      'recommend-later',
      'Alex, I recommend visiting the exhibit because it shows history and you like old photos.',
    ],
    ['advice', 'You could try the interactive workshop.'],
    ['advice', 'You should visit the workshop.'],
    ['ask', 'What are you interested in, Alex?'],
    [
      'recommend',
      'For Nina, I’d recommend visiting the photography exhibition because it shows historical photographs and daily life.',
    ],
    [
      'recommend',
      "I'd recommend visiting the sculpture gallery for Alex because he can meet the artists and see wooden sculptures.",
    ],
    ['follow', 'It ends at half past ten.'],
    ['confirm', "We chose the interactive workshop. We'll be back at ten forty."],
    [
      'send',
      'Luz prefers the interactive workshop and Sam prefers the photography exhibition. The workshop is the one which teaches printing. I recommended visiting the sculpture gallery for Alex because he can see wooden sculptures and meet the artists. We agreed on the photo exhibit. We’ll skip the workshop. We’ll meet at ten thirty-five.',
    ],
  ])
    assert.equal(grade(id, text).outcome, 'target', text);
  for (const lead of [
    'I see your point, but',
    'I understand your point but',
    'I understand your point. However,',
    'I agree that the photography exhibit sounds good. However,',
    'I agree that the photo exhibit sounds interesting, but',
    "That's a good point. However,",
    'I understand why you prefer the photography exhibit, but',
  ]) {
    const s = 'Sam, ' + lead + ' I prefer the interactive workshop because we can make prints.';
    assert.equal(grade('propose', s).outcome, 'target', s);
    assert.equal(grade('propose', s.replace('Sam', 'Luz')).error, 'visit_view', s);
  }
  for (const [id, text] of [
    ['object', 'The exhibit Nina likes.'],
    ['guess', 'An exhibit shows old photos.'],
    ['guess', 'An exhibit with old photos.'],
    ['artists', 'Artists work with wood.'],
    ['artists', 'Wood artists.'],
    ['extra', 'The photo exhibit is on the ground floor and accessible.'],
    ['advice', "I'd recommend the workshop."],
    ['worth', 'I recommend visiting the workshop.'],
    ['worth', 'You should visit the workshop.'],
    ['worth', 'You could try the interactive workshop.'],
    [
      'recommend-confirm',
      'For Luz, you should visit the gallery because it has music and she can meet artists.',
    ],
    [
      'recommend-later',
      'Alex, you could try the exhibit because it shows history and you like old photos.',
    ],
    [
      'recommend',
      'For Nina, you could visit the photo exhibit because it shows old photos and everyday life.',
    ],
    [
      'recommend',
      "I'd recommend the sculpture gallery for Alex because he can meet the artists and see wood sculptures.",
    ],
  ]) {
    const v = grade(id, text);
    assert.equal(v.outcome, 'communication_only', text);
    assert.deepEqual(dimensions(v.targets), [writing]);
  }
});
test('A known wrong fact, a malformed clause and an unknown answer have different targets', () => {
  for (const [id, text, error, dim, outcome = 'incorrect'] of [
    ['guess', 'An exhibit which shows maps.', 'relative_reference', writing],
    ['guess', 'An exhibit that it shows old photos.', 'relative_order', grammar],
    ['guess', 'It is an exhibit shows old photos.', 'relative_order', grammar],
    ['guess', 'An exhibit who shows old photos.', 'relative_pronoun', grammar],
    ['artists', 'Artists who they work with wood.', 'relative_order', grammar],
    ['artists', 'Artists which work with wood.', 'relative_pronoun', grammar],
    ['artists', 'Artists who work with paper.', 'relative_reference', writing, 'context_mismatch'],
    ['artists', 'Artists which work with paper.', 'relative_pronoun', grammar],
    ['object', 'The exhibit that likes Nina.', 'relative_order', grammar],
    ['object', 'The exhibit that Sam likes.', 'relative_reference', writing],
    [
      'extra',
      'The photo exhibit, that is on the ground floor, is accessible.',
      'relative_extra',
      grammar,
    ],
    [
      'extra',
      'The photo exhibit which is on the ground floor is accessible.',
      'relative_extra',
      grammar,
    ],
    [
      'extra',
      'The photo exhibit, which is on the ground floor is accessible.',
      'relative_extra',
      grammar,
    ],
    ['worth', 'The workshop is worth to visit.', 'worth_gerund', grammar],
    [
      'recommend-confirm',
      'For Luz, I recommend to visit the gallery because it has music and she can meet artists.',
      'recommend_gerund',
      grammar,
    ],
    [
      'recommend',
      'Nina, I recommend visiting the sculpture gallery because he can see wood sculptures and meet the artists.',
      'visitor_match',
      writing,
    ],
    ['advice', 'You should visiting the workshop.', 'advice_base', grammar],
    [
      'recommend',
      'I recommend to visit the photo exhibit for Nina because it shows old photos and everyday life.',
      'recommend_gerund',
      grammar,
    ],
    [
      'recommend',
      'I recommend visiting the photo exhibit for Alex because it shows old photos and everyday life.',
      'visitor_match',
      writing,
    ],
    [
      'recommend',
      'I recommend visiting the photo exhibit for Nina because it is interactive and we can make prints.',
      'visitor_reason',
      writing,
    ],
    [
      'recommend',
      'I recommend visiting the photo exhibit for Nina because it shows old photos.',
      'visitor_reason',
      writing,
    ],
    [
      'propose',
      'Sam, I see your point, but I prefer the sculpture gallery because we can make prints.',
      'visit_constraint',
      writing,
    ],
    [
      'propose',
      'Luz, I see your point, but I prefer the workshop because we can make prints.',
      'visit_view',
      writing,
    ],
    ['follow', 'It ends at 10:15.', 'visit_constraint', writing],
    [
      'confirm',
      'We agreed on the workshop. We will be back at 10:45.',
      'visit_constraint',
      writing,
    ],
    [
      'send',
      'Sam prefers the photo exhibit and Luz prefers the workshop.',
      'visit_summary',
      writing,
    ],
  ]) {
    const v = grade(id, text);
    assert.deepEqual([v.outcome, v.error, dimensions(v.targets)], [outcome, error, [dim]], text);
  }
  for (const [id, text] of [
    ['propose', 'I agree but however.'],
    ['recommend', 'I recommend.'],
    ['ask', 'Alex, Nina, I like things'],
    ['guess', 'frame:0'],
    ['worth', 'Visit wood.'],
    ['guess', 'An exhibit that shows old photos and nothing whatsoever.'],
  ]) {
    const v = grade(id, text);
    assert.deepEqual([v.outcome, v.error, v.targets], ['ungradable', undefined, []], text);
  }
});
test('All branch combinations reject a different saved recommendation, agreement or return time', () => {
  const answers = task('send').exercise.acceptedAnswers;
  for (const [branch, message] of answers.entries())
    for (let i = 0; i < 4; i++)
      assert.equal(grade('send', message, i).outcome, branch === i ? 'target' : 'context_mismatch');
  for (const id of ['follow', 'confirm']) {
    const v = grade(id, task(id).exercise.acceptedAnswers[0], 1);
    assert.equal(v.error, 'visit_constraint');
    assert.deepEqual(dimensions(v.targets), [writing]);
  }
});
test('OfflineEngine separates facts from grammar through repair, fresh confirmation and eight-day transfer', async () => {
  for (const [name, text, dimension, error] of [
    ['worth', 'The workshop is worth to visit.', grammar, 'worth_gerund'],
    ['artists', 'Artists which work with wood.', grammar, 'relative_pronoun'],
    ['artists', 'Artists who they work with wood.', grammar, 'relative_order'],
    [
      'recommend',
      'I recommend visiting the photo exhibit for Alex because it shows old photos and everyday life.',
      writing,
      'visitor_match',
    ],
    [
      'recommend',
      'I recommend to visit the photo exhibit for Nina because it shows old photos and everyday life.',
      grammar,
      'recommend_gerund',
    ],
    [
      'propose',
      'Sam, I see your point, but I prefer the sculpture gallery because we can make prints.',
      writing,
      'visit_constraint',
    ],
    [
      'extra',
      'The photo exhibit, that is on the ground floor, is accessible.',
      grammar,
      'relative_extra',
    ],
  ] as const) {
    const { d, attempt, review, mastery } = await atTask(name);
    const other = dimension === writing ? grammar : writing;
    const before = mastery(other);
    const wrong = await attempt(text);
    assert.deepEqual(
      [wrong.outcome, wrong.error, dimensions(wrong.targets)],
      ['incorrect', error, [dimension]],
      text,
    );
    assert.deepEqual(mastery(other), before);
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    assert.equal(mastery(dimension).independentSuccesses, 0);
    assert.equal((await d.study()).visit?.proposal, undefined);
    assert.equal((await d.study()).visit?.original, undefined);
    if (error === 'relative_order') {
      const retry = await d.study({ action: 'retry', token: wrong.id });
      const token = retry.active!.token;
      const pending = mastery(grammar);
      const view = await d.study({
        action: 'answer',
        token,
        answer: { text: 'Artists work with wood.' },
      });
      assert.equal(evidence(d, token).outcome, 'communication_only');
      assert.deepEqual(dimensions(evidence(d, token).targets), [writing]);
      assert.equal(mastery(writing).communicationSuccesses, 1);
      assert.deepEqual(mastery(grammar), pending);
      assert.deepEqual(view.visit?.guesses, ['photos']);
      assert.equal(travelStoryReply(task(name), view.active!), undefined);
    }
    const answers = new Set(task(name).exercise.acceptedAnswers);
    for (const stage of ['guided', 'confirm', 'later']) {
      if (stage === 'later') d.tick();
      const view = await review(dimension);
      const variant = task(name + '-' + stage);
      assert.equal(view.exerciseId, variant.id, error + ' ' + stage);
      const model =
        name === 'recommend' ? recommendations[stage] : variant.exercise.acceptedAnswers[0];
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
      assert.deepEqual(dimensions(receipt.targets), [writing, grammar]);
      assert.equal(receipt.error, undefined);
      if (error === 'relative_order') {
        assert.equal(mastery(writing).communicationSuccesses, 1);
        assert.equal(mastery(grammar).incorrectAttempts, 1);
        assert.deepEqual((await d.study()).visit?.guesses, ['photos']);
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
test('A different recommendation form communicates without satisfying pending gerund practice', async () => {
  const { d, attempt, review, mastery } = await atTask('recommend');
  await attempt(
    'I recommend to visit the photo exhibit for Nina because it shows old photos and everyday life.',
  );
  const v = await review(grammar);
  await review(grammar, {
    action: 'answer',
    token: v.token,
    answer: {
      text: 'You could visit the workshop for Sam because it is interactive and he can make prints.',
    },
  });
  const event = evidence(d, v.token);
  assert.equal(event.outcome, 'communication_only');
  assert.deepEqual(dimensions(event.targets), [writing]);
  assert.deepEqual(mastery(grammar).pendingErrors, ['recommend_gerund']);
  assert.equal(mastery(grammar).independentSuccesses, 0);
});
test('Study recovers the interview and draft without leaking later practice or mistaken replies', async () => {
  const { d, token } = await atTask('ask');
  await d.study({ action: 'answer', token, answer: { text: 'Alex, what do you prefer?' } });
  const question = (await d.study({ action: 'advance', token })).active!;
  await d.study({ action: 'draft', token: question.token, answer: { text: 'Nina, what' } });
  d.restart();
  const other = await d.study({ action: 'start', missionId: missions[4].id });
  assert.ok(other.visit?.snapshot);
  d.restart();
  const resumed = await d.study({ action: 'start', missionId: missions[1].id });
  assert.equal(resumed.active?.answer.text, 'Nina, what');
  assert.deepEqual(resumed.visit?.asked, ['Alex']);
  assert.equal(resumed.visit?.decision, undefined);
  const repeated = await d.study({
    action: 'answer',
    token: question.token,
    answer: { text: 'What are you interested in, Alex?' },
  });
  assert.equal(repeated.active?.result?.outcome, 'ungradable');
  assert.deepEqual(repeated.visit?.asked, ['Alex']);
  assert.deepEqual(evidence(d, question.token).targets, []);
});
test('No guessed error or silent progress on unclear language, and a natural alternative allows a retry', async () => {
  for (const [text, outcome] of [
    ['I recommend a thing over there', 'ungradable'],
    [
      'For Nina, you should visit the photo exhibit because it shows old photos and everyday life.',
      'communication_only',
    ],
  ]) {
    const { d, token, attempt, mastery } = await atTask('recommend');
    const record = await attempt(text);
    assert.equal(record.outcome, outcome);
    assert.equal(record.error, undefined);
    assert.deepEqual(dimensions(record.targets), outcome === 'ungradable' ? [] : [writing]);
    assert.equal(mastery(grammar).independentSuccesses, 0);
    assert.deepEqual(mastery(grammar).pendingErrors, []);
    assert.equal((await d.study({ action: 'advance', token })).active?.token, token);
    const retry = await d.study({ action: 'retry', token });
    const v = await d.study({
      action: 'answer',
      token: retry.active!.token,
      answer: {
        text: 'For Nina, I recommend visiting the photo exhibit because it shows old photos and everyday life.',
      },
    });
    assert.equal(v.visit?.original?.visitor, 'Nina');
    assert.equal(mastery(grammar).independentSuccesses, 0);
  }
});
const oldPack = parseChapterPack(read('7/paris.json'), 'paris');
// Captured from c2d3aac9. Running the new diagnostic against the old pack cannot recreate these false errors.
// Capturas de c2d3aac9. El diagnóstico nuevo con el paquete anterior ya no produce estos errores falsos.
const statements = JSON.parse(
  readFileSync(new URL('paris-core7.json', import.meta.url), 'utf8'),
) as { event: ReturnType<typeof evidence>; attempt: OfflineState['attempts'][string] }[];

async function legacy(name: string, text: string) {
  const context = await atTask(name, oldPack);
  const { d, attempt, token } = context;
  await attempt(text);
  const fixture = statements.find(({ event }) => event.exerciseId === task(name).id);
  if (fixture) {
    const state = d.state();
    assert.equal(fixture.event.id, token);
    assert.equal(state.attempts[token].fingerprint, fixture.attempt.fingerprint);
    state.attempts[token] = fixture.attempt;
    state.chapterProgress!.paris.study!.active!.result = fixture.attempt.result;
    Object.assign(
      state.unifiedLearning.evidence.find((e) => e.id === token)!,
      fixture.event,
    );
    d.restart(oldPack, state);
  }
  return context;
}

test('Core 7 corrections keep the exact attempt, revoke only the false burden and survive two restores', async () => {
  for (const [name, text, error] of [
    ['artists', 'Artists work with wood.', 'relative_order'],
    ['guess', 'An exhibit shows old photos.', 'relative_order'],
    ['recommend', ninaReversed, 'visitor_reason'],
    ['send', summary(0, 1), 'visitor_reason'],
  ]) {
    const { d, token, mastery } = await legacy(name, text);
    const backup = await d.engine.request('/v1/me/export');
    const original = evidence(d, token);
    const raw = d.state().attempts[token];
    assert.equal(original.materialVersion, 'paris:7');
    assert.equal(original.outcome, 'incorrect');
    assert.equal(original.error, error);
    const dimension = error === 'relative_order' ? grammar : writing;
    const before = mastery(dimension);
    assert.deepEqual(before.pendingErrors, [error]);
    d.restart(pack);
    await d.engine.initialize();
    const fixed = evidence(d, token);
    const { error: originalError, ...unchanged } = original;
    assert.deepEqual(fixed, {
      ...unchanged,
      targets: [],
      errors: [],
      previousIdentity: {
        targets: original.targets,
        error: originalError,
        errors: original.errors,
      },
      languageOutcome: 'ungradable',
    });
    assert.deepEqual(d.state().attempts[token], raw);
    assert.equal(JSON.parse(raw.fingerprint).answer.text, text);
    const clean = mastery(dimension);
    assert.deepEqual(clean.pendingErrors, []);
    assert.deepEqual(clean.remediationSupport, {});
    assert.equal(clean.incorrectAttempts, before.incorrectAttempts - 1);
    assert.equal(clean.independentSuccesses, before.independentSuccesses);
    assert.equal(clean.communicationSuccesses, before.communicationSuccesses);
    const open = (await d.study()).active!;
    assert.notEqual(open.token, token);
    assert.equal(open.retry, true);
    assert.equal(open.answer.text, text);
    assert.equal(open.result, undefined);
    await d.engine.request('/v1/me/import', { backup });
    assert.deepEqual(evidence(d, token), fixed);
    const upgraded = await d.engine.request('/v1/me/export');
    await d.engine.request('/v1/me/import', { backup: upgraded });
    d.restart();
    const resumed = (await d.study()).active!;
    assert.deepEqual(evidence(d, token), fixed);
    assert.deepEqual(d.state().attempts[token], raw);
    assert.deepEqual(mastery(dimension), clean);
    const next = await d.study({ action: 'answer', token: resumed.token, answer: { text } });
    assert.equal(
      next.active!.result?.outcome,
      error === 'relative_order' ? 'communication_only' : 'target',
    );
    assert.equal(evidence(d, resumed.token).independent, false);
    assert.deepEqual(d.state().attempts[token], raw);
  }
});

test('Core 7 migration cannot infer a summary from another token, a later visit or a partial record', async () => {
  const { d, token } = await legacy('send', summary(0, 1));
  const baseline = d.state();
  const cases: ((state: OfflineState) => void)[] = [
    (s) => {
      delete s.attempts[token];
    },
    (s) => {
      s.attempts[token].fingerprint = 'incomplete';
    },
    (s) => {
      s.attempts[token].fingerprint += ' ';
    },
    (s) => {
      s.attempts[token].result.errorType = 'visit_summary';
    },
    (s) => {
      s.attempts[token].result.correct = true;
    },
    (s) => {
      s.attempts[token].result.outcome = 'target';
    },
    (s) => {
      delete s.chapterProgress!.paris.study!.active;
    },
    (s) => {
      s.chapterProgress!.paris.study!.active!.token = 'another-attempt';
    },
    (s) => {
      s.chapterProgress!.paris.study!.active!.answer.text = summary(1, 1);
    },
    (s) => {
      s.chapterProgress!.paris.study!.visit!.original!.message = alexReversed;
    },
    (s) => {
      delete s.chapterProgress!.paris.study!.visit!.original;
    },
    (s) => {
      delete s.chapterProgress!.paris.study!.visit!.decision;
    },
    (s) => {
      s.chapterProgress!.paris.study!.visit!.decision = 'photos';
    },
    (s) => {
      delete s.chapterProgress!.paris.study!.visit!.tradeoff;
    },
  ];
  for (const change of [
    { hintUsed: true },
    { clientAttemptId: 'other-attempt' },
    { exerciseId: 'paris-recommend' },
    { lessonId: 'another-lesson' },
    { answer: { text: summary(0, 0) } },
    { answer: { text: summary(0, 1).replace('old photos and it', 'music and it') } },
  ])
    cases.push((s) => {
      const a = s.attempts[token];
      a.fingerprint = JSON.stringify({ ...JSON.parse(a.fingerprint), ...change });
    });
  for (const changes of [
    { materialVersion: 'paris:6' },
    { contextId: 'paris.recommend' },
    { materialId: 'another-lesson' },
    { exerciseId: 'paris-send-confirm' },
    { outcome: 'ungradable' },
    { error: 'visitor_match' },
    { targets: [{ targetId: 'pattern.paris.people', dimension: writing }] },
    { targets: [{ targetId: 'pattern.paris.summary', dimension: grammar }] },
  ])
    cases.push((s) => {
      Object.assign(
        s.unifiedLearning.evidence.find((e) => e.id === token)!,
        changes,
      );
    });
  for (const change of cases) {
    const state = structuredClone(baseline);
    change(state);
    const old = state.unifiedLearning.evidence.find((e) => e.id === token);
    d.restart(pack, state);
    await d.engine.initialize();
    assert.deepEqual(evidence(d, token), old, String(change));
    assert.deepEqual(d.state().attempts[token], state.attempts[token]);
  }
});

test('A real Core 7 error survives an adjacent reversed confirmation and an in-progress upgrade', async () => {
  const { d, attempt, token, review, mastery } = await atTask('recommend', oldPack);
  const wrong = await attempt(
    'For Nina, I recommend visiting the photo exhibit because it is interactive and we can make prints.',
  );
  assert.equal(wrong.error, 'visitor_reason');
  const guided = await review(writing);
  await review(writing, {
    action: 'answer',
    token: guided.token,
    answer: {
      text: 'For Sam, I recommend visiting the workshop because it is interactive and he can make prints.',
    },
  });
  await review(writing, { action: 'dismiss', token: guided.token });
  const confirm = await review(writing);
  assert.equal(confirm.exerciseId, 'paris-recommend-confirm');
  await review(writing, {
    action: 'answer',
    token: confirm.token,
    answer: { text: recommendations.confirm },
  });
  assert.equal(evidence(d, confirm.token).error, 'visitor_reason');
  assert.equal(mastery(writing).incorrectAttempts, 2);
  d.restart(pack);
  await d.study();
  assert.deepEqual(evidence(d, token), wrong);
  assert.equal(evidence(d, confirm.token).previousIdentity?.error, 'visitor_reason');
  assert.deepEqual(mastery(writing).pendingErrors, ['visitor_reason']);
  assert.equal(mastery(writing).remediationSupport.visitor_reason?.exerciseId, guided.exerciseId);
  assert.equal(mastery(writing).incorrectAttempts, 1);
  assert.equal(mastery(writing).independentSuccesses, 0);
  const other = await atTask('artists', oldPack);
  const mistake = await other.attempt('Artists who they work with wood.');
  assert.equal(mistake.error, 'relative_order');
  const retry = (await other.d.study({ action: 'retry', token: other.token })).active!;
  await other.d.study({
    action: 'draft',
    token: retry.token,
    answer: { text: 'Artists who work' },
  });
  const draft = (await other.d.study()).active!;
  other.d.restart(pack);
  const restored = (await other.d.study()).active!;
  assert.deepEqual(evidence(other.d, other.token), mistake);
  assert.deepEqual(other.mastery(grammar).pendingErrors, ['relative_order']);
  assert.equal(restored.contentRevision, 8);
  assert.equal(restored.answer.text, 'Artists who work');
  assert.equal(restored.hint, true);
  assert.equal(restored.retry, true);
  assert.equal(restored.token, draft.token);
});

test('Published cards, existing voices, contextual replies and listening identities all survive the upgrade', () => {
  const catalog = (v: number) =>
    chapterCatalogSchema.parse(JSON.parse(read('catalog-v' + v + '.json'))).chapters;
  const before = catalog(30),
    original = catalog(31),
    after = catalog(32);
  for (const [id, entry] of Object.entries(before))
    if (id !== 'paris') assert.deepEqual(after[id], entry);
  const manifest = (entry: typeof before.paris) =>
    parseVoicePackManifest(read(voiceManifestPath(entry.voicePack!)), entry.voicePack!);
  const old = manifest(before.paris),
    now = manifest(after.paris);
  const third = manifest(original.paris);
  assert.deepEqual(third.compatibleChapters.paris, [6, 7]);
  assert.deepEqual(now.compatibleChapters.paris, [6, 7, 8]);
  assert.deepEqual(now.assets, third.assets);
  assert.deepEqual(now.chunks, third.chunks);
  assert.deepEqual(now.aliases, third.aliases);
  assert.equal(Object.keys(third.assets).length, 179);
  assert.equal(new Set(Object.values(third.assets).map((a) => a.sha256)).size, 178);
  assert.equal(now.chunks?.length, 5);
  assert.equal(sha256Hex(read('7/paris.json')), original.paris.sha256);
  for (const [id, entry] of Object.entries(original))
    if (id !== 'paris') assert.deepEqual(after[id], entry);
  assert.equal(Object.keys(old.assets).length, 11);
  for (const [id, asset] of Object.entries(old.assets)) assert.deepEqual(now.assets[id], asset);
  assert.deepEqual(now.chunks!.slice(0, 1), old.chunks);
  for (const [alias, id] of Object.entries(old.aliases.paris))
    assert.equal(now.aliases.paris[alias], id);
  for (const asset of Object.values(now.assets)) {
    assert.ok(verifyVoiceAsset(readFileSync(new URL(voiceAssetPath(asset), root)), asset));
    assert.equal(asset.locale, 'en-US');
    assert.equal(asset.profileId, asset.characterId + '.us.v1');
  }
  assert.equal(sha256Hex(read('8/paris.json')), after.paris.sha256);
  assert.equal(chapterReferenceRevision(pack), 6);
  const card = parseChapterPack(read('6/paris.json'), 'paris');
  for (const key of ['lesson', 'additionalLessons', 'unit'] as const)
    assert.deepEqual(pack[key], card[key]);
  assert.equal(story.chapter.exitForms, undefined);
  const contexts = new Set<string>();
  for (const step of exercises) {
    if (step.audio) {
      const { context } = travelListeningItem('paris', step.id, step.audio);
      const media = findVoiceAsset(now, 'paris', {
        phrase: step.audio,
        context,
        assessment: true,
      })!;
      assert.equal(media.asset.context, context);
      assert.ok(step.audio.split('. ').length >= 2);
      contexts.add(media.assetId);
    }
    for (const { speaker, line } of step.storyReplies ?? []) {
      const characterId = ['Sam', 'Luz'].includes(speaker)
        ? speaker.toLowerCase()
        : 'paris.' + speaker.toLowerCase();
      const found = findVoiceAsset(now, 'paris', {
        phrase: line.en,
        characterId,
        purpose: 'npc-reply',
        context: step.id,
      })!;
      assert.equal(found.asset.context, step.id);
    }
  }
  assert.equal(contexts.size, 20);
});
test('Each graded family has distinct transfer data, reviewed grammar and teaching references', () => {
  for (const s of core.filter((s) => !s.exercise.ungradable && !s.exercise.learning?.guided)) {
    const models = new Set<string>();
    for (const variant of [
      s,
      ...['guided', 'confirm', 'later'].map((suffix) => task(s.id.slice(6) + '-' + suffix)),
    ]) {
      assert.ok(variant.requires?.length);
      for (const text of variant.exercise.acceptedAnswers) {
        assert.ok(!models.has(text), variant.id);
        models.add(text);
        if (!variant.exercise.options) {
          assert.equal(judgeAnswer(variant.exercise, { text }), 'target');
          assert.deepEqual(rpgAnswerTargets(variant, { text }, 'target'), variant.targets);
        }
      }
    }
  }
});

test('Paris curriculum and voice ledger matches the immutable release', () => {
  execFileSync(process.execPath, [
    fileURLToPath(new URL('../../../scripts/paris-validation.mjs', import.meta.url)),
    '--verify',
  ]);
});
