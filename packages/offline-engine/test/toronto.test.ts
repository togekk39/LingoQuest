import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { judgeAnswer } from '@lingoquest/contracts';
import {
  chapterCatalogSchema,
  chapterReferenceRevision,
  parseChapterPack,
  parseVoicePackManifest,
  sha256Hex,
  voiceManifestPath,
  verifyVoiceAsset,
  voiceAssetPath,
} from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  hongKongTorontoHandoff,
  type CourseData,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
  type ExitView,
  type ExitCommand,
} from '../src';
import { listeningFixture } from './listening-fixture';
import { formalTeachingKeys, teachingReferenceKey } from '../src/learning-prerequisites';
import type { TravelExerciseStep } from '../src/travel-content';
import { travelCards } from '../../../content/source/prerequisites/published-travel';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const bundle = JSON.parse(read('../../src/content/bundled-course.json'));
const content = { ...bundle.payload, courseVersion: bundle.manifest.version } as CourseData;
function release(version: number) {
  const entry = chapterCatalogSchema.parse(JSON.parse(read(`catalog-v${version}.json`))).chapters
    .toronto;
  const body = read(`${entry.revision}/toronto.json`);
  assert.equal(Buffer.byteLength(body), entry.sizeBytes);
  assert.equal(sha256Hex(body), entry.sha256);
  const pack = parseChapterPack(body, 'toronto');
  const voices = parseVoicePackManifest(
    read(voiceManifestPath(entry.voicePack!)),
    entry.voicePack!,
  );
  return { pack, voices };
}
const prior = release(26);
const { pack, voices } = release(27);
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const steps = missions
  .flatMap((m) => m.steps)
  .filter((s): s is TravelExerciseStep => s.type === 'exercise');
const exercises = [...steps, ...(pack.story!.practice as TravelExerciseStep[])];
const forms = pack.story!.chapter.exitForms!;
const hk = parseChapterPack(read('23/new-york.json'), 'new-york');
const day = 86_400_000;
function device(initial = pack) {
  let clock = Date.UTC(2026, 11, 12, 17, 8, 1),
    seq = 0;
  let saved: string | undefined;
  let installed = initial;
  const voice = listeningFixture();
  const open = () =>
    new OfflineEngine({
      ...voice.verify,
      getContent: () => content,
      getChapterCards: async (id) => (id === 'toronto' ? installed : id === 'new-york' ? hk : null),
      clock: () => clock,
      randomId: () => 'toronto-test-' + ++seq,
      store: {
        getItem: async (key) => (key === OFFLINE_STATE_KEY ? (saved ?? null) : null),
        setItem: async (key, value) => {
          assert.equal(key, OFFLINE_STATE_KEY);
          saved = value;
        },
      },
    });
  let engine = open();
  const state = (): OfflineState => JSON.parse(saved!);
  const study = (op?: TravelOperation) =>
    engine.request<TravelState>('/v1/travel?chapter=toronto&source=study', op);
  const exit = (op?: ExitCommand) => engine.request<ExitView>('/v1/band-exit?chapter=toronto', op);
  return {
    voice,
    study,
    state,
    exit,
    get engine() {
      return engine;
    },
    tick: (ms: number) => (clock += ms),
    restore: (snapshot: OfflineState) => {
      saved = JSON.stringify(snapshot);
      engine = open();
    },
    restart: (newPack = installed) => {
      installed = newPack;
      engine = open();
    },
  };
}
test('Toronto 6/2 → 7/3 retains the reference, aliases, media, card history and Ana’s passport entry across restore', async () => {
  assert.deepEqual(
    [prior.pack.revision, prior.voices.revision, pack.revision, voices.revision],
    [6, 2, 7, 3],
  );
  assert.equal(chapterReferenceRevision(pack), 6);
  assert.equal(pack.lesson.title, 'Inscripción en el centro comunitario');
  for (const k of ['lesson', 'additionalLessons', 'unit'] as const)
    assert.deepEqual(pack[k], prior.pack[k]);
  for (const [key, item] of Object.entries(prior.pack.images))
    assert.deepEqual(pack.images[key], item);
  assert.deepEqual(voices.compatibleChapters.toronto, [6, 7]);
  assert.equal(Object.keys(prior.voices.assets).length, 19);
  assert.deepEqual(voices.chunks![0], prior.voices.chunks![0]);
  for (const [id, asset] of Object.entries(prior.voices.assets)) {
    assert.deepEqual(voices.assets[id], asset);
    const media = readFileSync(new URL(voiceAssetPath(asset), root));
    assert.ok(verifyVoiceAsset(media, asset));
    assert.ok(!verifyVoiceAsset(media.subarray(1), asset));
  }
  for (const [k, id] of Object.entries(prior.voices.aliases.toronto))
    assert.equal(voices.aliases.toronto[k], id);
  const d = device(prior.pack);
  const card = (revision: number) =>
    d.engine.request<{ recorded: boolean }>('/v1/learning/chapter-card', {
      id: 'toronto-reference-' + revision,
      chapterId: 'toronto',
      revision,
      cardNumber: 1,
      stage: 'question',
      selected: prior.pack.lesson.question.answerIndex,
    });
  assert.ok((await card(6)).recorded);
  await d.engine.request('/v1/story?chapter=new-york');
  const snapshot = d.state();
  const source = snapshot.chapterProgress!['new-york'].story!;
  const { postcardId, readEvent } = hongKongTorontoHandoff;
  source.inventory[postcardId] = { used: false };
  source.events[readEvent] = true;
  d.restore(snapshot);
  const backup = await d.engine.request<{ state: OfflineState }>('/v1/me/export');
  await d.engine.request('/v1/me', undefined, 'DELETE');
  await d.engine.request('/v1/me/import', { backup });
  d.restart(pack);
  await d.study();
  assert.equal(d.state().chapterProgress?.toronto.story, undefined);
  await d.engine.request('/v1/story?chapter=toronto');
  await d.engine.request('/v1/story?chapter=toronto');
  assert.deepEqual(d.state().chapterProgress?.['new-york'].story, source);
  const destination = d.state().chapterProgress!.toronto;
  assert.deepEqual(destination.story!.inventory[postcardId], { used: false });
  assert.equal(destination.story!.events[readEvent], true);
  assert.deepEqual(destination.travel.completed, {});
  assert.deepEqual(d.state().unifiedLearning, backup.state.unifiedLearning);
  assert.equal((await d.exit()).prepared, false);
  await assert.rejects(card(6));
  assert.ok((await card(7)).recorded);
  const evidence = d
    .state()
    .unifiedLearning.evidence.filter((e) => e.id.startsWith('chapter-card:toronto-reference-'));
  assert.equal(evidence.length, 2);
  assert.deepEqual(evidence[0].targets, evidence[1].targets);
  assert.equal(evidence[0].materialVersion, evidence[1].materialVersion);
});

test('Toronto reviewed structures accept full natural equivalents and reject wrong facts and forms', () => {
  const matrix: [string, string, string[]][] = [
    [
      'ask-equipment',
      'Is there equipment available in Room B?',
      ['Are there equipment in Room B?', 'Is there any equipment in Room A?'],
    ],
    [
      'ask-count',
      'How many chairs does Room B have?',
      ['How much chairs are there in Room B?', 'How many tables are there in Room B?'],
    ],
    [
      'facilities',
      "There's an accessible restroom in Room B. There are six chairs and there is equipment.",
      [
        'There are six chairs in Room A. There is equipment and an accessible restroom.',
        'There are five chairs, equipment and an accessible restroom in Room B.',
        'There are six chairs, equipment and a restroom in Room B.',
      ],
    ],
    ['ask-id', 'Is my photo ID required?', ['Can I bring a notebook?']],
    [
      'form',
      'I have to bring photo ID but I don’t have to bring a notebook.',
      [
        'I have to bring photo ID but I must not bring a notebook.',
        'I can bring photo ID. I do not have to bring a notebook.',
      ],
    ],
    [
      'permission',
      "I can bring my notebook, but I can't bring food.",
      [
        "I have to bring my notebook. I can't bring food.",
        'I can bring my notebook. I can bring food.',
      ],
    ],
    [
      'request',
      "I'd like to move my booking T42 to 10:00 because I work.",
      [
        'Could I change booking T24 to ten because I work?',
        'Could I reschedule booking T42 to nine because I work?',
      ],
    ],
    ['it', 'Could I please change it?', ['Could I please change them?']],
    ['them', 'I’d like to move them, please.', ['I would like to move it.']],
    ['fee', 'Can you tell me how much the fee is?', ['How much is the refund?']],
    [
      'confirm-booking',
      'I confirm my booking T42 for eleven. The fee is five Canadian dollars.',
      [
        'I confirm booking T42 at ten. The fee is CAD 4.',
        'I confirm booking T42 at eight. The fee is CAD 5.',
        'I confirm booking T42 for ten. The refund is CAD 5.',
        'I confirm booking T42 for ten. The fee is CAD 5 and I get CAD 5 back.',
      ],
    ],
    [
      'schedule',
      'We’re meeting Sam at two and still meeting Luz at three.',
      [
        'We are meeting Sam at two. We are still meeting Luz at four.',
        'We are going to meet Sam at two. We are still meeting Luz at three.',
        'We meet Sam at two. We meet Luz at three.',
      ],
    ],
    [
      'reply',
      "Hello Taylor, I work, so I can't come at six. Seven works for me. Thank you!",
      ["Hi Taylor, I can't come at seven because I work. Six works for me. Thanks!"],
    ],
    [
      'exchange',
      'Could I exchange the bag for a blue one on Friday, please?',
      [
        'Could I exchange it for a red one on Friday?',
        'Could I exchange it for a blue bag on Saturday?',
        'Could I get a refund on Friday?',
      ],
    ],
    [
      'outcome',
      'I got a red bag, so I’ll exchange it for a blue one on Friday.',
      ['I got a blue bag. I will exchange it for a red one on Friday.'],
    ],
  ];
  for (const [slug, ok, bad] of matrix) {
    const { exercise } = steps.find((s) => s.id === 'toronto-' + slug)!;
    assert.equal(judgeAnswer(exercise, { text: ok }), 'target', ok);
    for (const text of bad) assert.equal(judgeAnswer(exercise, { text }), 'incorrect', text);
  }
  for (const { exercise } of exercises) {
    if (exercise.spelling) continue;
    if (exercise.options)
      for (const { id } of exercise.options)
        assert.equal(
          judgeAnswer(exercise, { optionId: id }),
          id === exercise.correctOptionId ? 'target' : 'incorrect',
          exercise.id,
        );
    else
      for (const text of exercise.acceptedAnswers)
        assert.equal(judgeAnswer(exercise, { text }), 'target', text);
  }
  const { exercise } = steps.find((s) => s.id === 'toronto-surname')!;
  for (const [name, text] of [
    ['O’Neill', 'O apostrophe N E I L L'],
    ['Pérez', 'P E accent mark R E zed'],
    ['Muñoz', 'M U N with a tilde O zee'],
    ['Díaz Paz', 'D Í A Z space P A Z'],
    ['García-López', 'G A R C Í A hyphen L Ó P E Z'],
    ['María-José de la Cruz', 'María-José de la Cruz'],
    ['Peña', 'P E Ñ A'],
    ['Álvarez', 'Álvarez'],
  ])
    assert.equal(judgeAnswer(exercise, { text }, name), 'target', name);
  assert.equal(judgeAnswer(exercise, { text: 'C R U Z' }, 'Muñoz'), 'incorrect');
  assert.equal(judgeAnswer(exercise, { text: 'P E N A' }, 'Peña'), 'incorrect');
  assert.equal(
    judgeAnswer(exercise, { text: 'O apostrophe N E I L L - P A Z' }, "O'Neill-Paz"),
    'target',
  );
  const vocabulary = travelCards.toronto[0].vocabulary;
  for (const { id, forms } of pack.story!.audit!.definitions)
    if (id.startsWith('published.toronto.card-1.word-'))
      assert.equal(forms[0], vocabulary[Number(id.split('-').at(-1)) - 1]);
});

test('Study alone teaches all six objectives, persists choices, and unlocks independent A2 transfer with delayed retention', async () => {
  const d = device();
  assert.equal(missions.length, 5);
  assert.deepEqual(
    missions.flatMap((m) => [m.objectiveId, ...(m.additionalObjectiveIds ?? [])]),
    pack.story!.supportingLessons!.map((l) => l.id),
  );
  assert.equal((await d.exit({ action: 'start' })).active, undefined);
  await d.study({ action: 'practiceName', name: 'Muñoz' });
  for (const mission of missions) {
    let view = await d.study({ action: 'start', missionId: mission.id });
    for (const step of mission.steps) {
      assert.equal(view.active?.stepId, step.id);
      const token = view.active!.token;
      if (step.type === 'teach') {
        for (const [i] of travelStepVocabulary(mission, step).entries())
          await d.study({ action: 'word', token, position: i + 1 });
      }
      if (step.type === 'exercise') {
        assert.equal(view.active?.prerequisiteInstruction, undefined, step.id);
        const keys = formalTeachingKeys(d.state().unifiedLearning);
        for (const ref of step.requires ?? [])
          assert.ok(keys.has(teachingReferenceKey(ref)), step.id + ' ' + ref.id);
        if (step.audio) await d.study(d.voice.travel('toronto', step, token));
        const text = step.exercise.spelling
          ? 'M U N with a tilde O zed'
          : step.id === 'toronto-confirm-booking'
            ? 'I confirm booking T42 for eleven. The fee is CAD 5.'
            : step.exercise.acceptedAnswers[0];
        const answer = step.exercise.correctOptionId
          ? { optionId: step.exercise.correctOptionId }
          : { text };
        if (step.id === 'toronto-ask-equipment') {
          await d.study({ action: 'draft', token, answer });
          await d.study({ action: 'hint', token });
          const backup = await d.engine.request('/v1/me/export');
          await d.engine.request('/v1/me', undefined, 'DELETE');
          await d.engine.request('/v1/me/import', { backup });
          d.restart();
          const resumed = await d.study();
          assert.equal(resumed.active?.answer.text, text);
          assert.equal(resumed.active?.hint, true);
        }
        if (step.id === 'toronto-schedule') {
          const wrong = await d.study({
            action: 'answer',
            token,
            answer: { text: 'We are meeting Sam at two. We are meeting Luz at four.' },
          });
          assert.equal(wrong.active?.result?.correct, false);
          assert.equal(
            d.state().chapterProgress?.toronto.study?.agreements?.[mission.id],
            undefined,
          );
          assert.equal((await d.study({ action: 'advance', token })).active?.stepId, step.id);
          view = await d.study({ action: 'retry', token });
        }
        const attempt = view.active!.token;
        view = await d.study({ action: 'answer', token: attempt, answer });
        assert.ok(view.active?.result?.correct, step.id + ' ' + text);
        const evidence = d.state().unifiedLearning.evidence.find((e) => e.id === attempt);
        assert.equal(evidence?.source, 'study', step.id);
        assert.equal(
          evidence.independent,
          !step.exercise.learning?.guided &&
            !['toronto-ask-equipment', 'toronto-schedule'].includes(step.id),
          step.id,
        );
        assert.ok(evidence.targets.every((t) => t.dimension !== 'speaking'));
        if (step.audio) assert.ok(evidence.targets.some((t) => t.dimension === 'listening'));
      }
      view = await d.study({ action: 'advance', token: view.active!.token });
    }
    assert.equal(view.active?.finished, true, mission.id);
    await d.study({ action: 'dismiss', token: view.active!.token });
    d.restart();
  }
  const progress = d.state().chapterProgress!.toronto;
  assert.equal(progress.story, undefined);
  assert.deepEqual(progress.travel.completed, {});
  assert.equal(Object.keys(progress.study!.completed).length, 5);
  assert.deepEqual(progress.study!.agreements, {
    'toronto-book': {
      kind: 'booking',
      reference: 'T42',
      day: 'Saturday 12',
      original: '09:00',
      time: '11:00',
      feeCAD: 5,
      refundCAD: 0,
    },
    'toronto-arrangement': {
      kind: 'calendar',
      day: 'Saturday 12',
      person: 'Sam',
      time: '14:00',
      fixedPerson: 'Luz',
      fixedTime: '15:00',
    },
  });
  const originalLearning = d.state().unifiedLearning;
  const firstView = await d.exit();
  assert.ok(firstView.prepared);
  assert.equal(firstView.milestone, false);
  assert.deepEqual(
    forms.map((f) => f.id),
    ['toronto-exit-library', 'toronto-exit-bikes'],
  );
  for (const form of forms) {
    assert.ok(
      !exercises.some((e) => e.audio === form.audio || e.exercise.passage === form.reading),
    );
    assert.ok(
      Object.values(voices.assets).some(
        (asset) => asset.text === form.audio && asset.purpose === 'assessment',
      ),
    );
  }
  async function attempt(
    index: number,
    mode: 'absent' | 'expired' | 'critical' | 'rubric' | 'complete',
  ) {
    const form = forms[index];
    const current = (await d.exit({ action: 'start' })).active!;
    assert.equal(current.formId, form.id);
    const token = current.token;
    const stale = d.voice.travel('toronto', form, token + '-old');
    assert.equal((await d.exit({ ...stale, token })).active?.playback, undefined);
    if (mode !== 'absent') await d.exit(d.voice.travel('toronto', form, token));
    const response = {
      listening: form.listening.map((q) => q.correct),
      information: form.information.map((q) => q.correct),
      writing: index
        ? 'Ren, we need two adult bikes. Meet me at the shop at four on Sunday with photo ID.'
        : 'Jo, I changed the booking to four people. Meet me in the garden room on Wednesday from eleven to twelve. Bring your library card.',
    };
    if (mode === 'critical') response.information[0] = (response.information[0] + 1) % 3;
    await d.exit({ action: 'draft', token, response });
    if (mode === 'expired') {
      const old = d.state();
      old.chapterProgress!.toronto.bandExit!.active!.playback!.digest = 'f'.repeat(64);
      d.restore(old);
      const resumed = (await d.exit()).active!;
      assert.equal(resumed.playback, undefined);
      assert.deepEqual(resumed.information, response.information);
      assert.equal(resumed.writing, response.writing);
    }
    d.restart();
    assert.equal((await d.exit()).active?.writing, response.writing);
    await d.exit({ action: 'seal', token, response });
    assert.equal(
      (await d.exit({ action: 'draft', token, response: { ...response, writing: '' } })).active
        ?.writing,
      response.writing,
    );
    const score = (task: typeof form.interaction) => ({
      fulfillment: 2,
      comprehensibility: 1,
      control: 1,
      organization: 1,
      conditions: task.conditions.map(() => true),
    });
    const ratings = {
      observer: 'examiner-1',
      observedIndependently: true as const,
      interaction: score(form.interaction),
      explanation: score(form.explanation),
      writing: score(form.writing),
    };
    if (mode === 'rubric') {
      ratings.interaction.conditions[0] = false;
      ratings.explanation.control = 0;
      ratings.writing.fulfillment = 1;
    }
    const result = await d.exit({ action: 'finish', token, ...(mode !== 'absent' && { ratings }) });
    assert.equal(
      (await d.exit({ action: 'finish', token, ratings })).attempts.length,
      result.attempts.length,
    );
    return result.attempts.at(-1)!;
  }
  const absent = await attempt(0, 'absent');
  assert.equal(absent.passed, false);
  assert.equal(absent.readingScore, 'passed');
  assert.deepEqual(
    [absent.listeningScore, absent.interactionScore, absent.explanationScore, absent.writingScore],
    Array(4).fill('unobserved'),
  );
  const expired = await attempt(0, 'expired');
  assert.equal(expired.listeningScore, 'unobserved');
  assert.equal(expired.passed, false);
  assert.equal((await attempt(0, 'critical')).readingScore, 'missed');
  const low = await attempt(0, 'rubric');
  assert.deepEqual(
    [low.interactionScore, low.explanationScore, low.writingScore],
    Array(3).fill('missed'),
  );
  const first = await attempt(0, 'complete');
  assert.ok(first.passed);
  d.tick(7 * day - 1);
  assert.equal((await d.exit({ action: 'start' })).active, undefined);
  assert.equal((await d.exit()).due, new Date(first.finishedAt + 7 * day).toISOString());
  d.tick(1);
  d.restart();
  assert.ok((await attempt(1, 'complete')).passed);
  d.restart();
  assert.equal((await d.exit()).milestone, true);
  assert.deepEqual(d.state().unifiedLearning, originalLearning);
  const invalidated = d.state();
  invalidated.chapterProgress!.toronto.bandExit!.attempts.at(-1)!.digest = 'a'.repeat(64);
  d.restore(invalidated);
  assert.equal((await d.exit()).milestone, false);
});

test('Toronto challenge tracks need matching preparation and independent practice', async () => {
  const d = device();
  const modes = ['grammar_rush', 'cloze_battle', 'reading_quest'] as const;
  const levels = async (type: string) =>
    (
      await d.engine.request<{ levels: { unlocked: boolean; needsEvidence: boolean }[] }>(
        '/v1/challenges/tracks/toronto_journey/levels?type=' + type,
      )
    ).levels[0];
  for (const mode of modes) assert.equal((await levels(mode)).unlocked, false);
  await d.study({ action: 'practiceName', name: 'Paz' });
  for (const mission of missions) {
    let view = await d.study({ action: 'start', missionId: mission.id });
    for (const step of mission.steps) {
      const token = view.active!.token;
      if (step.type === 'teach')
        for (const [i] of travelStepVocabulary(mission, step).entries())
          await d.study({ action: 'word', token, position: i + 1 });
      if (step.type === 'exercise') {
        if (step.audio) await d.study(d.voice.travel('toronto', step, token));
        const answer = step.exercise.correctOptionId
          ? { optionId: step.exercise.correctOptionId }
          : { text: step.exercise.spelling ? 'P A zed' : step.exercise.acceptedAnswers.at(-1) };
        const checked = await d.study({ action: 'answer', answer, token });
        assert.ok(checked.active?.result?.correct, step.id);
      }
      view = await d.study({ action: 'advance', token });
    }
    await d.study({ action: 'dismiss', token: view.active!.token });
  }
  for (const mode of modes) {
    const level = await levels(mode);
    assert.ok(level.unlocked, mode + JSON.stringify(level));
    const run = await d.engine.request<{ question: { id: string }; deadlineAt: number | null }>(
      '/v1/challenges/runs',
      {
        clientRequestId: 'toronto-' + mode,
        trackId: 'toronto_journey',
        level: 1,
        mode: 'practice',
        type: mode,
        relaxed: true,
      },
    );
    assert.ok(pack.story!.challenges![mode].some((q) => q.id === run.question.id));
    assert.equal(run.deadlineAt, null);
  }
});
