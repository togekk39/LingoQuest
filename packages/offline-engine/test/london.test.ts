import { assessTransport, demonstratesTransportFragment } from '../src/transport-assessment';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  clockLabel,
  judgeAnswer,
  resolveClockHour,
  resolveClockMinute,
  spokenClock,
  type Answer,
} from '@lingoquest/contracts';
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
  torontoLondonHandoff,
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
import { evaluateJourney } from '../src/transport';
import { activeTravelCourse } from '../src/travel-challenges';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
function release(v: number) {
  const catalog = chapterCatalogSchema.parse(JSON.parse(read('catalog-v' + v + '.json'))).chapters;
  const entry = catalog.london;
  const body = read(entry.revision + '/london.json');
  assert.equal(sha256Hex(body), entry.sha256);
  assert.equal(Buffer.byteLength(body), entry.sizeBytes);
  const pack = parseChapterPack(body, 'london');
  const voices = parseVoicePackManifest(
    read(voiceManifestPath(entry.voicePack!)),
    entry.voicePack!,
  );
  return { catalog, pack, voices };
}
const prior = release(28);
const { pack, catalog, voices } = release(29);
const story = pack.story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const core = missions.flatMap((m) =>
  m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise'),
);
const exercises = [...core, ...(story.practice as TravelExerciseStep[])];
const step = (id: string) => exercises.find((s) => s.id === 'london-' + id)!;
const toronto = parseChapterPack(read('8/toronto.json'), 'toronto');
const plan = story.chapter.transport!;
const day = 86_400_000;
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
      getChapterCards: async (id) => (id === 'london' ? active : id === 'toronto' ? toronto : null),
      clock: () => now,
      randomId: () => 'london-device-' + ++seq,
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
    engine.request<TravelState>('/v1/travel?chapter=london&source=' + source, op);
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

test('London preserves the full v28 catalog outside London, reference identities and all 11 Voice 2 assets and chunks', () => {
  assert.equal(Object.keys(catalog).length, 20);
  for (const [id, entry] of Object.entries(prior.catalog))
    if (id !== 'london') assert.deepEqual(catalog[id], entry, id);
  assert.deepEqual(
    [prior.pack.revision, prior.voices.revision, pack.revision, voices.revision],
    [6, 2, 7, 3],
  );
  assert.equal(chapterReferenceRevision(pack), 6);
  assert.equal(pack.lesson.title, 'Un transbordo imprevisto');
  for (const k of ['lesson', 'additionalLessons', 'unit'] as const)
    assert.deepEqual(pack[k], prior.pack[k]);
  for (const [k, v] of Object.entries(prior.pack.images)) assert.deepEqual(pack.images[k], v);
  assert.equal(voices.profileVersion, 'kokoro-production-v1');
  assert.deepEqual(voices.compatibleChapters.london, [6, 7]);
  assert.equal(Object.keys(prior.voices.assets).length, 11);
  assert.deepEqual(voices.chunks!.slice(0, 1), prior.voices.chunks);
  for (const [id, a] of Object.entries(prior.voices.assets)) assert.deepEqual(voices.assets[id], a);
  for (const [key, id] of Object.entries(prior.voices.aliases.london))
    assert.equal(voices.aliases.london[key], id);
  for (const a of Object.values(voices.assets)) {
    assert.ok(verifyVoiceAsset(readFileSync(new URL(voiceAssetPath(a), root)), a));
    if (a.characterId?.startsWith('london.')) assert.equal(a.locale, 'en-GB');
    if (['sam', 'luz'].includes(a.characterId ?? ''))
      assert.equal(a.profileId, a.characterId + '.us.v1');
  }
  const listening = exercises.filter((s) => s.audio);
  assert.equal(listening.length, 12);
  const ids = listening.map((s) => {
    const item = travelListeningItem('london', s.id, s.audio!);
    const found = findVoiceAsset(voices, 'london', {
      phrase: s.audio!,
      assessment: true,
      context: item.context,
    })!;
    assert.equal(found.asset.locale, 'en-GB');
    assert.equal(found.asset.context, item.context);
    assert.equal(found.asset.engine, 'kokoro-onnx');
    assert.ok(s.audio!.split('. ').length >= 2);
    return found.assetId;
  });
  assert.equal(new Set(ids).size, 12);
  for (const s of core)
    for (const r of s.storyReplies ?? (s.storyReply ? [s.storyReply] : [])) {
      const found = findVoiceAsset(voices, 'london', {
        phrase: r.line.en,
        characterId: r.speaker === 'Luz' ? 'luz' : 'london.' + r.speaker.toLowerCase(),
        purpose: 'npc-reply',
        context: s.id,
      })!;
      assert.equal(found.asset.context, s.id);
    }
  assert.equal(story.chapter.exitForms, undefined);
  assert.equal(toronto.story!.chapter.exitForms?.length, 6);
});

test('London minute clocks preserve periods, relative hours, units and distinct deadlines', () => {
  const cases: [number, string[]][] = [
    [565, ['09:25', '9:25 a.m.', 'nine twenty-five', 'nine twenty five in the morning']],
    [570, ['09:30', 'nine thirty', 'half past nine']],
    [585, ['09:45', 'nine forty-five', 'quarter to ten', 'a quarter to ten']],
    [615, ['quarter past ten', 'ten fifteen a.m.']],
    [860, ['14:20', 'two twenty p.m.', '2:20 pm']],
    [5, ['00:05', 'twelve oh five am']],
    [1425, ['quarter to twelve p.m.', '23:45']],
  ];
  for (const [minutes, forms] of cases)
    for (const form of [...forms, spokenClock(minutes), clockLabel(minutes)])
      assert.equal(resolveClockMinute(form, [minutes]), minutes, form);
  for (const form of ['9:25', 'nine twenty five'])
    assert.equal(resolveClockMinute(form, [565, 1285]), undefined);
  assert.equal(resolveClockMinute('09:25', [565, 1285]), 565);
  assert.equal(resolveClockMinute('9:25 p.m.', [565, 1285]), 1285);
  for (const form of [
    '21:25',
    'nine twenty five pm',
    '9:2',
    '09:26',
    '09:75',
    'nine thirty',
    'fifteen minutes',
    'fifteen kilometers',
  ])
    assert.equal(resolveClockMinute(form, [565]), undefined, form);
  assert.equal(resolveClockMinute('quarter past ten', [585]), undefined);
  assert.equal(resolveClockHour('nine twenty-five', [9]), undefined);
  const duration = {
    type: 'short_text' as const,
    clockMinutes: [565],
    transportEnglish: true as const,
    acceptedAnswers: ['Walk for fifteen minutes and arrive by 09:25.'],
  };
  assert.equal(
    judgeAnswer(duration, { text: 'Walk for fifteen minutes and arrive by nine twenty-five.' }),
    'target',
  );
  for (const text of [
    'Walk for fifteen kilometers and arrive by 09:25.',
    'Walk for fifteen minutes and arrive at 09:25.',
    'Walk for fifteen minutes and arrive by 21:25.',
  ])
    assert.equal(judgeAnswer(duration, { text }), 'incorrect');
});

test('Full English answers across Story, Study, guided repair, confirmation, transfer and challenges', () => {
  const cases: [string, string, string][] = [
    [
      'report',
      'The Underground is suspended between Holborn and Bank. Please leave platform one.',
      'The subway is suspended between Holborn and Bank. Leave platform 2.',
    ],
    [
      'report-guided',
      'The service is suspended between Bank and Liverpool Street. Leave platform three.',
      'The service is suspended between Bank and Holborn. Leave platform 3.',
    ],
    [
      'report-confirm',
      'The subway is suspended between Oxford Circus and Bond Street. Leave platform five.',
      'The service suspended between Oxford Circus and Bond Street. Leave platform 5.',
    ],
    [
      'report-later',
      'The Tube is suspended between Holborn and Oxford Circus. Leave platform two.',
      'The Tube is suspended between Holborn and Bank. Leave platform two.',
    ],
    ['timetable', 'The next bus leaves at nine twenty a.m.', 'The next bus leave at 9:20.'],
    ['timetable-guided', 'The train departs at eight twenty-five.', 'The train departs at 08:30.'],
    [
      'timetable-confirm',
      'The bus leaves at a quarter to eleven.',
      'The bus leaves at quarter past eleven.',
    ],
    ['timetable-later', 'The train leaves at two twenty p.m.', 'The train leaves at 2:20 am.'],
    ['choose', 'We’ll take the bus at nine twenty and get there at nine thirty-five.', 'Bus'],
    [
      'choose-guided',
      'We will walk at quarter past eight and arrive at eight thirty-five.',
      'We will walk at 08:15 and arrive at 08:30.',
    ],
    [
      'choose-confirm',
      'We’ll catch the bus at ten ten and arrive at ten twenty-five.',
      'We will take the bus at 10:10 and arrive at 22:25.',
    ],
    [
      'choose-later',
      'We will go on foot at two twenty pm and arrive at quarter to three.',
      'We will walk at two twenty am and arrive at 14:45.',
    ],
    ['when', 'We’ll call the office when we arrive.', 'If we arrive, we will call the office.'],
    [
      'precaution',
      'We’ll take a map in case the path is closed.',
      'We will take a map because the path is closed.',
    ],
    [
      'reason',
      'Because the station is closed, we’ll walk.',
      'We’ll walk in case the station is closed.',
    ],
    [
      'ask',
      'Could you please tell me when the next bus leaves?',
      'Could you tell me when does the next bus leave?',
    ],
    ['ask-guided', 'Do you know when the train leaves?', 'Do you know when does the train leave?'],
    [
      'ask-confirm',
      'Could you confirm if the south entrance is open?',
      'Could you confirm if is the south entrance open?',
    ],
    [
      'ask-later',
      'Can you tell me which platform the train leaves from?',
      'Can you tell me which platform does the train leave from?',
    ],
    [
      'check',
      'So, if I understand correctly, we use Exit Four and the elevator is working.',
      'If I understand correctly, we use Exit One and the lift is working.',
    ],
    [
      'open-question',
      'The bus leaves at 9:20 a.m. Do you know when the train leaves?',
      'The bus leaves at nine twenty. The train will leave at nine forty.',
    ],
  ];
  for (const [name, good, bad] of cases) {
    const e = step(name).exercise;
    assert.equal(judgeAnswer(e, { text: good }), 'target', name + ' ' + good);
    assert.equal(judgeAnswer(e, { text: bad }), 'incorrect', name + ' ' + bad);
  }
  for (const [id, text] of [
    ['ask', 'When does the next bus leave?'],
    ['report', 'A signal fault has stopped trains between Holborn and Bank. Leave platform 1.'],
    ['timetable', 'The bus will leave at 09:20.'],
  ]) {
    const s = step(id),
      answer = { text };
    const verdict = judgeAnswer(s.exercise, answer);
    assert.equal(verdict, 'communication_only', id);
    assert.deepEqual(
      rpgAnswerTargets(s, answer, verdict).map((t) => t.dimension),
      ['writing'],
    );
  }
  for (const s of core.filter((s) => !s.exercise.learning?.guided && !s.exercise.ungradable)) {
    const family = [s, ...['guided', 'confirm', 'later'].map((k) => step(s.id.slice(7) + '-' + k))];
    assert.equal(
      new Set(family.map((x) => x.audio ?? x.exercise.passage ?? x.exercise.acceptedAnswers[0]))
        .size,
      4,
      s.id,
    );
    for (const x of family.slice(1))
      assert.deepEqual(x.exercise.learning?.remediates, s.exercise.learning?.errors);
  }
  const cloze = story.challenges!.cloze_battle.find((e) => e.id === 'london-cloze-5')!;
  assert.equal(judgeAnswer(cloze, { text: 'the train leaves' }), 'target');
  assert.equal(judgeAnswer(cloze, { text: 'does the train leave' }), 'incorrect');
});

test('The live plan, not a transport keyword or a correct sentence from the other branch, selects the reply', () => {
  const send = step('send'),
    revise = step('revise');
  for (const i of [0, 1]) {
    const primary = plan.plans[i].primary;
    const journey = {
      original: primary,
      revised: plan.plans[i],
      exit: 4,
      lift: 'working' as const,
      checked: true as const,
      estimate: '09:40',
    };
    for (const s of [send, revise]) {
      const evaluate = (text: string) => evaluateJourney(plan, journey, s, { text }, false);
      const model = s.exercise.acceptedAnswers[i];
      assert.equal(evaluate(model).verdict.outcome, 'target');
      for (const bad of [
        s.exercise.acceptedAnswers[1 - i],
        model.replace('If ', 'When '),
        model.replace(primary.arrival, '09:45'),
        model.replace('When we arrive', 'When we will arrive'),
        model.replace('If the', 'If the wrong'),
        model.split('. ').slice(1).join('. '),
      ]) {
        assert.equal(evaluate(bad).verdict.outcome, 'incorrect', bad);
        assert.deepEqual(evaluate(bad).journey, journey);
      }
    }
    const text = send.exercise.acceptedAnswers[i];
    assert.equal(
      evaluateJourney(plan, journey, send, { text: text.replace('may run', 'will run') }, false)
        .verdict.outcome,
      'incorrect',
    );
    assert.equal(
      evaluateJourney(plan, { ...journey, exit: 2 }, send, { text }, false).verdict.outcome,
      'ungradable',
    );
    assert.equal(
      evaluateJourney(plan, { ...journey, revised: plan.plans[1 - i] }, send, { text }, false)
        .verdict.outcome,
      'ungradable',
    );
  }
});

test('The original London attempt and the Toronto invitation survive backup, installation and first visits', async () => {
  const d = device(prior.pack);
  const card = (revision: number) =>
    d.engine.request<{ recorded: boolean }>('/v1/learning/chapter-card', {
      id: 'london-reference-' + revision,
      chapterId: 'london',
      revision,
      cardNumber: 1,
      stage: 'question',
      selected: prior.pack.lesson.question.answerIndex,
    });
  assert.ok((await card(6)).recorded);
  await d.engine.request('/v1/story?chapter=toronto');
  const snapshot = d.state();
  const source = snapshot.chapterProgress!.toronto.story!;
  const { postcardId, readEvent } = torontoLondonHandoff;
  source.inventory[postcardId] = { used: false };
  source.events[readEvent] = true;
  d.restart(prior.pack, snapshot);
  const backup = await d.engine.request<{ state: OfflineState }>('/v1/me/export');
  await d.engine.request('/v1/me', undefined, 'DELETE');
  await d.engine.request('/v1/me/import', { backup });
  d.restart(pack);
  await d.study();
  assert.equal(d.state().chapterProgress?.london.story, undefined);
  for (let i = 0; i < 2; i++) await d.engine.request('/v1/story?chapter=london');
  assert.deepEqual(d.state().chapterProgress!.toronto.story, source);
  assert.deepEqual(d.state().chapterProgress!.london.story!.inventory[postcardId], { used: false });
  assert.equal(d.state().chapterProgress!.london.story!.events[readEvent], true);
  assert.deepEqual(d.state().unifiedLearning, backup.state.unifiedLearning);
  await assert.rejects(card(6));
  assert.ok((await card(7)).recorded);
  const records = d
    .state()
    .unifiedLearning.evidence.filter((e) => e.id.startsWith('chapter-card:london-reference-'));
  assert.equal(records.length, 2);
  assert.deepEqual(records[0].targets, records[1].targets);
  assert.equal(records[0].materialVersion, records[1].materialVersion);
});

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
        await path({ ...d.voice.travel('london', s, token + '-cancelled'), token });
        await blocked();
        if (help) {
          await path({ action: 'listenWithHelp', token });
          const playback = d.voice.complete(
            { ...travelListeningItem('london', s.id, s.audio), attemptScope: token },
            0.75,
          );
          await path({ action: 'listened', token, playback });
        } else await path(d.voice.travel('london', s, token));
      }
      const idx = ['choose', 'revise', 'send'].includes(s.journeyTurn ?? '') ? branch : 0;
      const prompts = s.journeyTurn === 'ask' ? [2, branch, 1 - branch] : [idx];
      for (const [i, n] of prompts.entries()) {
        token = view.active!.token;
        const text = s.journeyTurn === 'ask' ? s.storyReplies![n].answers[0] : e.acceptedAnswers[n];
        const answer: Answer = e.correctOptionId ? { optionId: e.correctOptionId } : { text };
        if (s.journeyTurn === 'ask' && i === 0) {
          assert.equal(view.journey?.exit, undefined);
          assert.equal(view.journey?.lift, undefined);
        }
        if (s.journeyTurn === 'send') {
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
        if (s.journeyTurn === 'ask') {
          assert.equal(view.journey?.exit, prompts.slice(0, i + 1).includes(0) ? 4 : undefined);
          assert.equal(
            view.journey?.lift,
            prompts.slice(0, i + 1).includes(1) ? 'working' : undefined,
          );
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

for (const [source, i] of [
  ['story', 0],
  ['study', 1],
] as const)
  test(
    'Offline ' +
      source +
      ' teaches the whole plan before assessment and saves exactly one receipt per turn',
    async () => {
      const d = device();
      const modes = ['grammar_rush', 'cloze_battle', 'reading_quest'];
      const level = async (mode: string) =>
        (
          await d.engine.request<{ levels: { unlocked: boolean }[] }>(
            '/v1/challenges/tracks/london_journey/levels?type=' + mode,
          )
        ).levels;
      for (const mode of modes) assert.equal((await level(mode))[0].unlocked, false);
      for (const m of missions) await play(d, m, source, i);
      const { journey, completed } = await d[source]();
      assert.deepEqual(
        Object.keys(completed),
        missions.map((m) => m.id),
      );
      assert.deepEqual(journey, {
        original: plan.plans[i].primary,
        revised: plan.plans[i],
        departure: '09:20',
        exit: 4,
        lift: 'working',
        estimate: '09:40',
        checked: true,
        sent: step('send').exercise.acceptedAnswers[i],
      });
      assert.deepEqual((await d[source === 'study' ? 'story' : 'study']()).completed, {});
      assert.equal(d.state().chapterProgress?.london.bandExit, undefined);
      assert.equal(
        d
          .state()
          .unifiedLearning.evidence.filter(
            (e) => e.independent && e.listening && e.activity === 'answer',
          ).length,
        3,
      );
      for (const mode of modes) {
        const levels = await level(mode);
        assert.equal(activeTravelCourse.challengeLevels.length, 13);
        assert.equal(levels.length, 1);
        assert.ok(levels[0].unlocked, mode);
        const run = await d.engine.request<{ question: { id: string }; deadlineAt: number | null }>(
          '/v1/challenges/runs',
          {
            clientRequestId: 'london-' + mode,
            trackId: 'london_journey',
            level: 1,
            mode: 'practice',
            type: mode,
            relaxed: true,
          },
        );
        assert.ok(run.question.id.startsWith('london-'));
        assert.equal(run.deadlineAt, null);
      }
    },
  );
test('Isolated Study entries teach local prerequisites, respect supported audio and never create a Story record', async () => {
  for (const [i, m] of missions.entries()) {
    const d = device();
    await play(d, m, 'study', 0, true);
    const progress = d.state().chapterProgress!.london;
    assert.deepEqual(progress.travel.completed, {});
    assert.equal(progress.story, undefined);
    if (i === 2 || i === 4) assert.ok(progress.study?.journey?.snapshot);
    const evidence = d.state().unifiedLearning.evidence.filter((e) => e.listening);
    assert.ok(evidence.every((e) => !e.independent));
  }
});

test('London item, teaching, voice and answer ledger matches the immutable release', () => {
  const script = fileURLToPath(new URL('../../../scripts/london-validation.mjs', import.meta.url));
  execFileSync(process.execPath, [script, '--verify']);
});

test('Each London misconception opens a guided repair and a fresh independent confirmation, then an unseen delayed task', async () => {
  const mistakes = [
    ['alert-listen', 'transport_fact', ''],
    [
      'report',
      'transport_access',
      'The service is suspended between Holborn and Bank. Leave platform 2.',
    ],
    ['timetable', 'transport_clock', 'The bus departs at 21:20.'],
    [
      'revise',
      'transport_trigger',
      'We will take the bus and arrive at 09:35. If the bus is full, we will take the bus and arrive at 09:40. When we arrive, we will call the office.',
    ],
    ['when', 'transport_link', 'If we arrive, we will call the office.'],
    ['ask', 'indirect_order', 'Could you tell me when does the next bus leave?'],
    [
      'open-question',
      'transport_certainty',
      'The bus leaves at nine twenty. The train will leave at nine forty.',
    ],
    ['send', 'transport_relay', 'The Tube is suspended.'],
  ];
  for (const [slug, error, text] of mistakes) {
    const d = device();
    const main = step(slug);
    const m = missions.find((m) => m.steps.includes(main))!;
    await play(d, m, 'study', 0, false, main.id);
    const token = (await d.study()).active!.token;
    if (main.audio) await d.study(d.voice.travel('london', main, token));
    const answer = text
      ? { text }
      : {
          optionId: main.exercise.options!.find((o) => o.id !== main.exercise.correctOptionId)!.id,
        };
    const result = (await d.study({ action: 'answer', token, answer })).active!.result;
    assert.equal(result?.errorType, error, slug);
    const { dimension, targetId } = main.targets![0];
    const mastery = () => getUnifiedMastery(d.state().unifiedLearning, targetId, dimension);
    assert.deepEqual(mastery().pendingErrors, [error], slug);
    const review = (op?: unknown) =>
      d.engine.request<QuickReviewState>(
        '/v1/reviews/quick?chapter=london&source=unified&target=' +
          encodeURIComponent(dimension + ':' + targetId),
        op,
      );
    for (const stage of ['guided', 'confirm', 'later']) {
      if (stage === 'later') d.tick();
      const view = await review();
      const variant = step(slug + '-' + stage);
      assert.equal(view.exerciseId, variant.id, slug + ' ' + stage);
      if (variant.audio) await review(d.voice.review(view));
      const e = variant.exercise;
      const answer = e.correctOptionId
        ? { optionId: e.correctOptionId }
        : { text: e.acceptedAnswers[0] };
      const response = await review({ action: 'answer', token: view.token, answer });
      assert.equal(response.result?.outcome, 'target', slug + ' ' + stage);
      const receipt = d.state().unifiedLearning.evidence.find((r) => r.id === view.token);
      assert.equal(receipt?.independent, stage !== 'guided', slug + ' ' + stage);
      assert.deepEqual(mastery().pendingErrors, stage === 'guided' ? [error] : [], slug);
      await review({ action: 'dismiss', token: view.token });
    }
  }
});

test('Resuming the desk retrieves its own unanswered questions and draft after a separate practice trip', async () => {
  const d = device();
  await play(d, missions[3], 'study', 0, false, 'london-ask');
  const token = (await d.study()).active!.token;
  await d.study({
    action: 'answer',
    token,
    answer: { text: 'Could you tell me where the bus stop is?' },
  });
  const next = (await d.study({ action: 'advance', token })).active!.token;
  const draft = { text: 'Could you tell me whether' };
  await d.study({ action: 'draft', token: next, answer: draft });
  await play(d, missions[1], 'study', 1);
  assert.equal((await d.study()).journey?.original?.route, 'walk');
  const saved = await d.study({ action: 'start', missionId: missions[3].id });
  assert.equal(saved.active?.token, next);
  assert.deepEqual(saved.active?.answer, draft);
  assert.equal(saved.journey?.exit, 4);
  assert.equal(saved.journey?.lift, undefined);
  assert.equal((await d.story()).journey, undefined);
});

const latest = release(30);
const current = latest.pack.story!;
const scenes = current.chapter.missions as unknown as TravelMission[];
const activities = [
  ...scenes.flatMap((m) => m.steps.filter((s): s is TravelExerciseStep => s.type === 'exercise')),
  ...(current.practice as TravelExerciseStep[]),
];
const task = (name: string) => activities.find((s) => s.id === 'london-' + name)!;
const assess = (name: string, text: string) => assessTransport(task(name), { text });
const evidence = (d: Device, id: string) =>
  d.state().unifiedLearning.evidence.find((e) => e.id === id)!;
const writing = 'writing',
  grammar = 'grammar_production';
const dimensions = (targets?: ReadonlyArray<{ dimension: string }>) =>
  targets?.map((t) => t.dimension);

test('Core 8 and Voice 4 keep all prior media, reference cards and the other 19 catalog entries', () => {
  assert.deepEqual([latest.pack.revision, latest.voices.revision], [8, 4]);
  assert.equal(chapterReferenceRevision(latest.pack), 6);
  assert.deepEqual(latest.voices.compatibleChapters.london, [6, 7, 8]);
  for (const [key, value] of Object.entries(catalog))
    if (key !== 'london') assert.deepEqual(latest.catalog[key], value);
  for (const k of ['assets', 'aliases', 'chunks'] as const)
    assert.deepEqual(latest.voices[k], voices[k]);
  for (const k of ['images', 'lesson', 'additionalLessons', 'unit'] as const)
    assert.deepEqual(latest.pack[k], pack[k]);
  assert.equal(activities.filter((s) => s.audio).length, 12);
  assert.equal(Object.keys(latest.voices.assets).length, 148);
});

test('Core 8 uses complete scoped service combinations across tasks and exact Robin replies', () => {
  const t = current.chapter.transport!;
  const question = task('ask');
  for (const noun of ['bus', 'next bus', 'replacement bus', 'next replacement bus']) {
    for (const verb of ['leaves', 'departs']) {
      for (const time of ['09:20', 'nine twenty', '9:20 a.m.']) {
        const text = 'The ' + noun + ' ' + verb + ' at ' + time + '.';
        assert.equal(assess('timetable', text).outcome, 'target', text);
        assert.equal(
          assess('open-question', text + ' Do you know what time the next train departs?').outcome,
          'target',
        );
      }
      for (const start of [
        'Could you tell me',
        'Could you please tell me',
        'Do you know',
        'Can you tell me',
        'Could you confirm',
      ]) {
        for (const wh of ['which exit', 'where', 'when', 'what time']) {
          const exit = ['which exit', 'where'].includes(wh);
          const text = start + ' ' + wh + ' the ' + noun + ' ' + verb + (exit ? ' from?' : '?');
          const { verdict, journey } = evaluateJourney(t, {}, question, { text }, false);
          assert.equal(verdict.outcome, 'target', text);
          assert.deepEqual(dimensions(verdict.targets), [writing, grammar]);
          assert.deepEqual(journey, exit ? { exit: 4 } : { departure: '09:20' });
          assert.equal(verdict.evidenceContext, exit ? 'exit' : 'departure');
        }
      }
    }
  }
  for (const [name, text] of [
    ['ask', 'Could you tell me whether the elevator is working?'],
    ['ask', 'Do you know if the lift works?'],
    ['ask-guided', 'Do you know when the next train departs?'],
    ['ask-confirm', 'Could you please tell me if the south entrance is open?'],
    ['ask-later', 'Can you tell me which platform the next train departs from?'],
    ['timetable-guided', 'The next train departs at eight twenty-five.'],
    ['timetable-confirm', 'The next bus leaves at quarter to eleven.'],
    ['timetable-later', 'The train departs at two twenty p.m.'],
    [
      'open-question-guided',
      'The next train departs at 08:15. Can you tell me what time the next bus leaves?',
    ],
    ['open-question-confirm', 'The bus departs at 10:25. Do you know when the train departs?'],
    [
      'open-question-later',
      'The next train leaves at 14:20. Could you confirm what time the bus leaves?',
    ],
  ])
    assert.equal(assess(name, text).outcome, 'target', text);
  for (const text of [
    'The coach leaves at nine twenty.',
    'The train departs at nine twenty.',
    'The replacement bus leaves at 09:20 minutes.',
    'The bus departs at half past nine.',
    'The replacement bus leaves at quarter to ten.',
    'The next replacement bus leaves at 9:20 p.m.',
  ])
    assert.notEqual(assess('timetable', text).outcome, 'target', text);
  assert.notEqual(
    assess('timetable-confirm', 'The replacement bus leaves at 10:45.').outcome,
    'target',
  );
  for (const subway of ['Tube', 'Underground', 'subway'])
    assert.equal(
      assess(
        'report',
        'The ' + subway + ' is suspended between Holborn and Bank. Leave platform 1.',
      ).outcome,
      'target',
    );
  const fragment = current.challenges!.cloze_battle[5];
  assert.equal(demonstratesTransportFragment(fragment, 'the next bus leaves'), false);
  assert.ok(demonstratesTransportFragment(fragment, 'does the next train depart'));
  for (const [i, text, expected] of [
    [1, 'departs', 'target'],
    [5, 'the next train departs', 'target'],
    [5, 'the bus leaves', 'incorrect'],
    [5, 'does the next train leave', 'incorrect'],
  ] as const)
    assert.equal(judgeAnswer(current.challenges!.cloze_battle[i], { text }), expected);
});

const wrongPlatform = 'The service is suspended between Holborn and Bank. Leave platform 2.';
const wrongPassive = 'The service are suspended between Holborn and Bank. Leave platform 1.';
const north = 'Could you tell me whether the north entrance is open?';
const infinitive = 'Could you tell me which exit to use for the bus?';
const directExit = 'Which exit should we use for the replacement bus?';
const exitQuestion = 'Could you tell me which exit the replacement bus leaves from?';
const inverted = 'Could you tell me which exit does the replacement bus leave from?';
const timetableText = 'The replacement bus leaves at 09:20.';
const wrongBackup =
  'We will take the bus and arrive at 09:35. If the bus is full, we will take the bus and arrive at 09:40. When we arrive, we will call the office.';
const update =
  'The Tube is suspended. We cannot take the train at 09:15. We will take the replacement bus and expect to arrive at 09:35. If the bus is full, we will walk. The train may run at 09:40. When we arrive, we will call the office.';
test('A whole-message comparison distinguishes transport facts, grammar, alternatives and unknown replies', () => {
  for (const [name, text, error, dimension] of [
    ['report', wrongPlatform, 'transport_access', writing],
    ['report', wrongPassive, 'transport_passive', grammar],
    [
      'report',
      'The service is suspended between Holborn and Oxford Circus. Leave platform 1.',
      'transport_fact',
      writing,
    ],
    [
      'report-guided',
      'The service are suspended between Bank and Liverpool Street. Leave platform 3.',
      'transport_passive',
      grammar,
    ],
    ['timetable', 'The next replacement bus departs at 9:25 a.m.', 'transport_clock', writing],
    ['timetable', 'The train departs at nine twenty.', 'transport_fact', writing],
    ['timetable', 'The bus leave at 09:20.', 'transport_verb', grammar],
    ['choose', 'We will take the train at 09:20 and arrive at 09:35.', 'transport_fact', writing],
    [
      'choose',
      'We will take the replacement bus at 09:20 and arrive at 09:45.',
      'transport_clock',
      writing,
    ],
    ['choose', 'We will walks at 09:15 and arrive at 09:40.', 'will_base', grammar],
    ['revise', wrongBackup, 'transport_trigger', writing],
    [
      'revise',
      wrongBackup
        .replace('we will take the bus and arrive at 09:40', 'we will walk and arrive at 09:40')
        .replace('bus is full', 'path is closed'),
      'transport_trigger',
      writing,
    ],
    ['when', 'When we arrive, we will call Sam.', 'transport_fact', writing],
    ['when', 'When we will arrive, we will call the office.', 'transport_link', grammar],
    ['precaution', 'We will take a map because the path is closed.', 'transport_link', grammar],
    ['precaution', 'We will take a map in case the bus is late.', 'transport_trigger', writing],
    ['reason', 'We will walk because the station are closed.', 'transport_verb', grammar],
    ['reason', 'We will walk because the train is delayed.', 'transport_fact', writing],
    ['ask', inverted, 'indirect_order', grammar],
    ['ask', 'Could you tell me when does the bus leave?', 'indirect_order', grammar],
    ['ask', 'Could you tell me whether is the lift working?', 'indirect_order', grammar],
    ['ask', 'Could you tell me when the train leaves?', 'transport_fact', writing],
    ['ask-guided', 'Could you tell me when the train leave?', 'transport_verb', grammar],
    ['ask-confirm', north, 'transport_access', writing],
    [
      'check',
      'So, if I understand correctly, we use Exit 5 and the elevator is working.',
      'transport_access',
      writing,
    ],
    [
      'check',
      'So, if I understand correctly, we use Exit 4 and the lift are working.',
      'transport_verb',
      grammar,
    ],
    [
      'open-question',
      'The bus leaves at nine twenty. The train will leave at nine forty.',
      'transport_certainty',
      writing,
    ],
    [
      'open-question',
      'The bus leaves at 09:30. Could you tell me when the train leaves?',
      'transport_clock',
      writing,
    ],
    ['send', update.replace('may run', 'will run'), 'transport_certainty', writing],
    ['send', update.replace('09:40', '09:41'), 'transport_clock', writing],
    ['send', update.replace('If the bus', 'When the bus'), 'transport_link', grammar],
    ['send', update.replace('is suspended', 'are suspended'), 'transport_passive', grammar],
    ['send', 'The Tube is suspended.', 'transport_relay', writing],
  ]) {
    const verdict = assess(name, text);
    assert.deepEqual(
      [verdict.outcome, verdict.error, dimensions(verdict.targets)],
      ['incorrect', error, [dimension]],
      text,
    );
  }
  for (const [name, text] of [
    ['ask', infinitive],
    ['ask', directExit],
    ['timetable', 'The next replacement bus will depart at nine twenty.'],
    ['report', 'They have suspended the service between Holborn and Bank. Leave platform 1.'],
  ]) {
    const verdict = assess(name, text);
    assert.deepEqual(
      [verdict.outcome, verdict.error, dimensions(verdict.targets)],
      ['communication_only', undefined, [writing]],
      text,
    );
  }
  for (const name of ['ask', 'report', 'when', 'revise', 'send']) {
    const unknown = assess(name, 'Maybe Robin and a bus at 9:20?');
    assert.deepEqual(
      [unknown.outcome, unknown.error, unknown.targets],
      ['ungradable', undefined, []],
    );
  }
});

async function atTask(name: string, old = false) {
  const d = device(old ? pack : latest.pack);
  const item = old ? step(name) : task(name);
  await play(
    d,
    (old ? missions : scenes).find((m) => m.steps.includes(item))!,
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
      '/v1/reviews/quick?chapter=london&source=unified&target=' +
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

test('Core 8 Study and adaptive review isolate facts and forms through independent confirmation and delayed transfer', async () => {
  for (const [name, text, dimension, error, family] of [
    ['report', wrongPlatform, writing, 'transport_access', 'platform'],
    ['report', wrongPassive, grammar, 'transport_passive', 'report'],
    ['timetable', 'The bus leaves at 21:20.', writing, 'transport_clock', 'timetable'],
    ['timetable', 'The bus leave at nine twenty.', grammar, 'transport_verb', 'timetable'],
    ['ask', inverted, grammar, 'indirect_order', 'ask'],
    ['ask', 'Do you know when the train departs?', writing, 'transport_fact', 'ask'],
    ['when', 'When we will arrive, we will call the office.', grammar, 'transport_link', 'when'],
    ['choose', 'We will walks at 09:15 and arrive at 09:40.', grammar, 'will_base', 'choose'],
    ['send', 'The Tube is suspended.', writing, 'transport_relay', 'send'],
    ['revise', wrongBackup, writing, 'transport_trigger', 'revise'],
    ['send', update.replace('may run', 'will run'), writing, 'transport_certainty', 'send'],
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
    assert.deepEqual(mastery(other), before, text);
    assert.deepEqual(mastery(dimension).pendingErrors, [error]);
    assert.equal(mastery(dimension).independentSuccesses, 0);
    const next = (op?: unknown) => review(dimension, op);
    for (const stage of ['guided', 'confirm', 'later']) {
      if (stage === 'later') d.tick();
      const view = await next();
      const variant = task(family + '-' + stage);
      assert.equal(view.exerciseId, variant.id, error + ' ' + stage);
      const answer = { text: variant.exercise.acceptedAnswers[0] };
      const result = await next({ action: 'answer', token: view.token, answer });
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
      if (family === 'platform') assert.deepEqual(mastery(grammar), before);
      await next({ action: 'dismiss', token: view.token });
    }
  }
});

test('A communicative answer never clears a pending indirect form. The addressed entrance remains a separate review', async () => {
  const { d, review, attempt, mastery } = await atTask('ask');
  await attempt(inverted);
  const submit = async (text: string, id: string) => {
    const view = await review(grammar);
    assert.equal(view.exerciseId, 'london-ask-' + id);
    await review(grammar, { action: 'answer', token: view.token, answer: { text } });
    const receipt = evidence(d, view.token);
    await review(grammar, { action: 'dismiss', token: view.token });
    return receipt;
  };
  await submit('Do you know what time the next train departs?', 'guided');
  const alternative = await submit('Is the south entrance open?', 'confirm');
  assert.equal(alternative.outcome, 'communication_only');
  assert.equal(alternative.languageOutcome, undefined);
  assert.deepEqual(dimensions(alternative.targets), [writing]);
  assert.deepEqual(mastery(grammar).pendingErrors, ['indirect_order']);
  assert.equal(mastery(grammar).independentSuccesses, 0);
  assert.equal(mastery(writing).communicationSuccesses, 1);
  const confirmation = await submit(
    'Could you please tell me which platform the next train departs from?',
    'later',
  );
  assert.equal(confirmation.independent, true);
  assert.deepEqual(mastery(grammar).pendingErrors, []);
  assert.equal(mastery(grammar).independentSuccesses, 1);
  const second = await atTask('ask');
  await second.attempt(inverted);
  for (const text of ['Do you know when the train leaves?', north]) {
    const v = await second.review(grammar);
    await second.review(grammar, { action: 'answer', token: v.token, answer: { text } });
    await second.review(grammar, { action: 'dismiss', token: v.token });
  }
  assert.deepEqual(second.mastery(writing).pendingErrors, ['transport_access']);
  assert.deepEqual(second.mastery(grammar).pendingErrors, ['indirect_order']);
  assert.equal(second.mastery(grammar).incorrectAttempts, 1);
  assert.ok(second.mastery(grammar).remediationSupport.indirect_order);
  const independent = await second.review(grammar);
  assert.equal(independent.exerciseId, 'london-ask-later');
  await second.review(grammar, {
    action: 'answer',
    token: independent.token,
    answer: { text: 'Do you know which platform the train leaves from?' },
  });
  assert.deepEqual(second.mastery(grammar).pendingErrors, []);
  assert.deepEqual(second.mastery(writing).pendingErrors, ['transport_access']);
});

test('Natural questions preserve other facts, prevent repeat credit and permit a finite retry before check-back', async () => {
  const bus = await atTask('timetable');
  const passed = await bus.attempt(timetableText);
  assert.deepEqual(
    [passed.outcome, passed.error, dimensions(passed.targets)],
    ['target', undefined, [writing, grammar]],
  );
  for (const text of [infinitive, directExit]) {
    const { d, token, attempt, mastery } = await atTask('ask');
    const event = await attempt(text);
    assert.deepEqual(
      [event.outcome, event.error, dimensions(event.targets)],
      ['communication_only', undefined, [writing]],
    );
    assert.equal(mastery(grammar).independentSuccesses, 0);
    assert.equal(mastery(writing).communicationSuccesses, 1);
    assert.equal(mastery(writing).independentSuccesses, 0);
    assert.equal((await d.study()).journey?.exit, undefined);
    const retry = await d.study({ action: 'retry', token });
    const answered = await d.study({
      action: 'answer',
      token: retry.active!.token,
      answer: { text: exitQuestion },
    });
    assert.equal(answered.journey?.exit, 4);
    assert.equal(
      travelStoryReply(task('ask'), answered.active!)?.line.en,
      'Use Exit Four. The bus stop is just outside.',
    );
    assert.equal(mastery(grammar).independentSuccesses, 0);
  }
  const { d, attempt, token, mastery } = await atTask('ask');
  const correct = await attempt(exitQuestion);
  assert.equal(correct.practiceKey, 'exit');
  assert.equal(mastery(grammar).independentSuccesses, 1);
  const q = (token: string, text: string) => d.study({ action: 'answer', token, answer: { text } });
  const next = await d.study({ action: 'advance', token });
  const repeat = await q(
    next.active!.token,
    'Do you know where the next replacement bus departs from?',
  );
  assert.equal(repeat.active?.result?.outcome, 'ungradable');
  assert.deepEqual(evidence(d, next.active!.token).targets, []);
  assert.equal(repeat.journey?.lift, undefined);
  assert.equal(mastery(grammar).independentSuccesses, 1);
  const follow = await d.study({ action: 'retry', token: repeat.active!.token });
  const lift = await q(follow.active!.token, 'Do you know if the elevator works?');
  assert.deepEqual(lift.journey, { exit: 4, lift: 'working' });
  assert.equal(
    travelStoryReply(task('ask'), lift.active!)?.line.en,
    'Yes, the lift is working. You can use it now.',
  );
  const readback = await d.study({ action: 'advance', token: lift.active!.token });
  assert.equal(readback.active?.stepId, 'london-check');
  const confirmed = await q(
    readback.active!.token,
    'So, if I understand correctly, we use Exit 4 and the elevator is working.',
  );
  assert.equal(confirmed.journey?.checked, true);
});

test('Both Core 8 routes survive restart, export and restore. A message for the other plan earns no form error', async () => {
  for (const [source, branch] of [
    ['study', 0],
    ['story', 1],
  ] as const) {
    const d = device(latest.pack);
    for (const m of scenes) await play(d, m, source, branch);
    const saved = (await d[source]()).journey!;
    assert.equal(saved.sent, task('send').exercise.acceptedAnswers[branch]);
    assert.deepEqual(saved.revised, current.chapter.transport!.plans[branch]);
    for (const name of ['revise', 'send']) {
      const s = task(name);
      const { journey, verdict } = evaluateJourney(
        current.chapter.transport!,
        saved,
        s,
        { text: s.exercise.acceptedAnswers[1 - branch] },
        false,
      );
      assert.deepEqual(journey, saved);
      assert.deepEqual(
        [verdict.error, dimensions(verdict.targets)],
        ['transport_trigger', [writing]],
      );
    }
    assert.ok(
      d
        .state()
        .chapterReviewArchive?.london.practice.some(
          ({ step }) => step.errorTargets?.transport_passive,
        ),
    );
  }
});

test('Core 7 corrections require the original matching fingerprint, preserve attempts and replay idempotently after backup restore', async () => {
  for (const [name, text, diagnosis, targets, effective] of [
    ['report', wrongPlatform, 'transport_access', [writing], 'incorrect'],
    ['report', wrongPassive, 'transport_passive', [grammar], 'incorrect'],
    ['timetable', timetableText, undefined, [], 'ungradable'],
    ['ask', exitQuestion, undefined, [], 'ungradable'],
    ['ask', infinitive, undefined, [writing], 'communication_only'],
    ['ask', 'When does the next bus leave?', undefined, [writing], 'communication_only'],
    ['ask', inverted, 'indirect_order', [grammar], 'incorrect'],
  ] as const) {
    const { d, attempt, mastery, token } = await atTask(name, true);
    const original = await attempt(text);
    const backup = await d.engine.request('/v1/me/export');
    const saved = d.state();
    const raw = saved.attempts[token];
    assert.equal(original.materialVersion, 'london:7');
    assert.equal(JSON.parse(raw.fingerprint).answer.text, text);
    if ([exitQuestion, timetableText].includes(text)) assert.equal(original.outcome, 'incorrect');
    if (text === infinitive) assert.equal(original.outcome, 'target');
    d.restart(latest.pack);
    await d.study();
    const fixed = evidence(d, token);
    assert.deepEqual(fixed.previousIdentity?.targets, original.targets, text);
    assert.equal(fixed.previousIdentity?.error, original.error);
    assert.deepEqual(
      [fixed.error, dimensions(fixed.targets), fixed.languageOutcome ?? fixed.outcome],
      [diagnosis, targets, effective],
      text,
    );
    for (const key of [
      'id',
      'outcome',
      'timestamp',
      'materialVersion',
      'contextId',
      'independent',
      'aids',
    ] as const)
      assert.deepEqual(fixed[key], original[key]);
    assert.deepEqual(d.state().attempts[token], raw);
    assert.equal(mastery(grammar).independentSuccesses, 0);
    assert.equal(mastery(writing).independentSuccesses, 0);
    assert.deepEqual(mastery(grammar).pendingErrors, targets[0] === grammar ? [diagnosis] : []);
    assert.deepEqual(
      mastery(writing).pendingErrors,
      diagnosis && targets[0] === writing ? [diagnosis] : [],
    );
    await d.engine.request('/v1/me/import', { backup });
    assert.deepEqual(evidence(d, token), fixed);
    const upgraded = await d.engine.request('/v1/me/export');
    await d.engine.request('/v1/me/import', { backup: upgraded });
    d.restart();
    await d.study();
    assert.deepEqual(evidence(d, token), fixed);
    assert.deepEqual(d.state().attempts[token], raw);
    const mismatch = structuredClone(saved);
    mismatch.attempts[token].fingerprint = JSON.stringify({
      ...JSON.parse(raw.fingerprint),
      clientAttemptId: 'different-attempt',
    });
    d.restart(latest.pack, mismatch);
    await d.study();
    assert.deepEqual(evidence(d, token), original);
    const incomplete = structuredClone(saved);
    delete incomplete.attempts[token];
    d.restart(latest.pack, incomplete);
    await d.study();
    assert.deepEqual(evidence(d, token), original);
  }
  const old = await atTask('ask', true);
  await old.attempt(inverted);
  let last = '';
  for (const text of ['Do you know when the train leaves?', north]) {
    const view = await old.review(writing);
    last = view.token;
    await old.review(writing, { action: 'answer', token: last, answer: { text } });
    await old.review(writing, { action: 'dismiss', token: last });
  }
  assert.equal(evidence(old.d, last).error, 'indirect_order');
  old.d.restart(latest.pack);
  await old.d.study();
  assert.equal(evidence(old.d, last).error, 'transport_access');
  assert.deepEqual(dimensions(evidence(old.d, last).targets), [writing]);
  assert.deepEqual(old.mastery(grammar).pendingErrors, ['indirect_order']);
  assert.deepEqual(old.mastery(writing).pendingErrors, ['transport_access']);
  const { d, attempt, token } = await atTask('revise', true);
  const original = await attempt(wrongBackup);
  d.restart(latest.pack);
  await d.study();
  assert.deepEqual(evidence(d, token), original);
});

test('The Core 7 desk draft, earlier answer, hint and current step survive Core 8 installation and restore', async () => {
  const { d, attempt, token } = await atTask('ask', true);
  await attempt('Could you tell me where the bus stop is?');
  const next = (await d.study({ action: 'advance', token })).active!.token;
  const answer = { text: 'Could you tell me whether the elevator' };
  await d.study({ action: 'hint', token: next });
  await d.study({ action: 'draft', token: next, answer });
  d.restart(latest.pack);
  const backup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/me/import', { backup });
  const resumed = await d.study();
  assert.equal(resumed.active?.stepId, 'london-ask');
  assert.deepEqual(resumed.active?.answer, answer);
  assert.ok(resumed.active?.hint);
  assert.equal(resumed.journey?.exit, 4);
  const view = await d.study({
    action: 'answer',
    token: resumed.active!.token,
    answer: { text: 'Do you know if the elevator works?' },
  });
  assert.equal(view.journey?.lift, 'working');
  assert.equal(evidence(d, resumed.active!.token).independent, false);
});
