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
const pack = parseChapterPack(read('7/paris.json'), 'paris');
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
          ? branch * 2 + 1 - branch
          : ['recommend', 'follow', 'guess'].includes(s.visitTurn ?? '')
            ? branch
            : ['propose', 'confirm'].includes(s.visitTurn ?? '')
              ? 1 - branch
              : 0;
      const prompts = s.visitTurn === 'ask' ? [4, branch, 2, 1 - branch, 3] : [idx];
      for (const [i, n] of prompts.entries()) {
        token = view.active!.token;
        const answer: Answer = e.correctOptionId
          ? { optionId: e.correctOptionId }
          : { text: e.acceptedAnswers[n] };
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

async function atTask(name: string) {
  const d = device();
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
  for (const [id, text, error, dim] of [
    ['guess', 'An exhibit which shows maps.', 'relative_reference', writing],
    ['guess', 'An exhibit shows old photos.', 'relative_order', grammar],
    ['artists', 'Artists work with wood.', 'relative_order', grammar],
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
    assert.deepEqual(
      [v.outcome, v.error, dimensions(v.targets)],
      ['incorrect', error, [dim]],
      text,
    );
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
    const answers = new Set(task(name).exercise.acceptedAnswers);
    for (const stage of ['guided', 'confirm', 'later']) {
      if (stage === 'later') d.tick();
      const view = await review(dimension);
      const variant = task(name + '-' + stage);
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
test('Published cards, existing voices, contextual replies and listening identities all survive the upgrade', () => {
  const catalog = (v: number) =>
    chapterCatalogSchema.parse(JSON.parse(read('catalog-v' + v + '.json'))).chapters;
  const before = catalog(30),
    after = catalog(31);
  for (const [id, entry] of Object.entries(before))
    if (id !== 'paris') assert.deepEqual(after[id], entry);
  const manifest = (entry: typeof before.paris) =>
    parseVoicePackManifest(read(voiceManifestPath(entry.voicePack!)), entry.voicePack!);
  const old = manifest(before.paris),
    now = manifest(after.paris);
  assert.deepEqual(now.compatibleChapters.paris, [6, 7]);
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
  assert.equal(sha256Hex(read('7/paris.json')), after.paris.sha256);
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
