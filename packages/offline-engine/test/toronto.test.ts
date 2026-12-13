import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { judgeAnswer, resolveClockHour } from '@lingoquest/contracts';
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
  getUnifiedMastery,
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
import { rpgAnswerTargets } from '../src/rpg-answer-evidence';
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
const historical = release(27);
const { pack, voices } = release(28);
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
for (const { pack, voices } of [historical, release(28)])
  test(
    'Toronto 6/2 → ' +
      pack.revision +
      '/' +
      voices.revision +
      ' retains the reference, aliases, media, card history and Ana’s passport entry across restore',
    async () => {
      assert.deepEqual(
        [prior.pack.revision, prior.voices.revision, pack.revision, voices.revision],
        pack === historical.pack ? [6, 2, 7, 3] : [6, 2, 8, 4],
      );
      assert.equal(chapterReferenceRevision(pack), 6);
      assert.equal(pack.lesson.title, 'Inscripción en el centro comunitario');
      for (const k of ['lesson', 'additionalLessons', 'unit'] as const)
        assert.deepEqual(pack[k], prior.pack[k]);
      for (const [key, item] of Object.entries(prior.pack.images))
        assert.deepEqual(pack.images[key], item);
      assert.deepEqual(
        voices.compatibleChapters.toronto,
        pack === historical.pack ? [6, 7] : [6, 7, 8],
      );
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
      assert.ok((await card(pack.revision)).recorded);
      const evidence = d
        .state()
        .unifiedLearning.evidence.filter((e) => e.id.startsWith('chapter-card:toronto-reference-'));
      assert.equal(evidence.length, 2);
      assert.deepEqual(evidence[0].targets, evidence[1].targets);
      assert.equal(evidence[0].materialVersion, evidence[1].materialVersion);
    },
  );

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
            ? 'I confirm booking T42 for 10:00 a.m. The fee is CAD 5.'
            : step.id === 'toronto-schedule'
              ? 'We are meeting Sam at two p.m. and still meeting Luz at three p.m.'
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
      time: '10:00',
      feeCAD: 5,
      refundCAD: 0,
    },
    'toronto-invite': { kind: 'invitation', day: 'Friday 18', person: 'Taylor', time: '19:00' },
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
    [
      'toronto-exit-library',
      'toronto-exit-bikes',
      'toronto-exit-ferry',
      'toronto-exit-repair',
      'toronto-exit-museum',
      'toronto-exit-tools',
    ],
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
    assert.equal(current.stage, form.stage);
    assert.equal(current.version, 'toronto:8');
    assert.equal((await d.exit({ action: 'start' })).active?.token, token);
    const stale = d.voice.travel('toronto', form, token + '-old');
    assert.equal((await d.exit({ ...stale, token })).active?.playback, undefined);
    if (mode !== 'absent') await d.exit(d.voice.travel('toronto', form, token));
    const response = {
      listening: form.listening.map((q) => q.correct),
      information: form.information.map((q) => q.correct),
      writing:
        index >= 2
          ? [
              'F28: one adult and my eight-year-old, free. Bay Street on Tuesday at 10 a.m. at no extra cost, please.',
              'Max, could you pick up my blue coat with the new zipper at noon on Friday? Order R15. I will email them your name.',
              'The ocean tour is in English at three on Saturday afternoon. Exchange tickets at the blue desk ten minutes early.',
              'Please bring the van at eight on Monday morning for the large ladder. We get the twenty dollars in cash back when we return it.',
            ][index - 2]
          : index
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
    const resumed = (await d.exit()).active!;
    assert.equal(resumed.writing, response.writing);
    assert.equal(resumed.token, token);
    if (!['absent', 'expired'].includes(mode)) assert.equal(resumed.playback?.activityId, form.id);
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
  const prepared = d.state();
  const preparedBackup = await d.engine.request('/v1/me/export');
  async function repair(skills: string[]) {
    const pending = (await d.exit()).remediation!;
    assert.deepEqual(pending.skills, skills);
    assert.equal((await d.exit({ action: 'start' })).active, undefined);
    for (const skill of pending.skills) {
      await d.exit({ action: 'remediate', token: pending.token, skill });
      d.restart();
    }
    assert.equal((await d.exit()).remediation, undefined);
  }
  const absent = await attempt(0, 'absent');
  assert.equal(absent.passed, false);
  assert.equal(absent.readingScore, 'passed');
  assert.deepEqual(
    [absent.listeningScore, absent.interactionScore, absent.explanationScore, absent.writingScore],
    Array(4).fill('unobserved'),
  );
  await repair(['listening', 'interaction', 'explanation', 'writing']);
  const expired = await attempt(2, 'expired');
  assert.equal(expired.listeningScore, 'unobserved');
  assert.equal(expired.passed, false);
  await repair(['listening']);
  const low = await attempt(3, 'rubric');
  assert.deepEqual(
    [low.interactionScore, low.explanationScore, low.writingScore],
    Array(3).fill('missed'),
  );
  await repair(['interaction', 'explanation', 'writing']);
  assert.ok((await d.exit()).exhausted);
  assert.equal((await d.exit({ action: 'start' })).active, undefined);
  assert.deepEqual(d.state().chapterProgress?.toronto.study, progress.study);
  assert.equal((await d.exit()).milestone, false);
  await d.engine.request('/v1/me/import', { backup: preparedBackup });
  assert.equal((await d.exit()).attempts.length, 3);
  assert.ok((await d.exit()).exhausted);
  // Independent device snapshots isolate different first exposures.
  // Las copias de dispositivos independientes aíslan distintas primeras exposiciones.
  d.restore(prepared);
  const active = (await d.exit({ action: 'start' })).active!;
  await d.exit(d.voice.travel('toronto', forms[0], active.token));
  const abandonedBackup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/story?chapter=toronto');
  await d.study();
  d.restart();
  const paused = (await d.exit()).active!;
  assert.equal(paused.token, active.token);
  assert.equal(paused.playback?.activityId, forms[0].id);
  await d.exit({ action: 'abandon', token: active.token });
  await d.engine.request('/v1/me/import', { backup: abandonedBackup });
  d.restart();
  assert.equal((await d.exit()).attempts[0].disposition, 'abandoned');
  assert.equal((await d.exit()).next, forms[2].id);
  assert.equal((await attempt(2, 'critical')).readingScore, 'missed');
  await repair(['reading']);
  assert.ok((await attempt(3, 'complete')).passed);
  d.restore(prepared);
  const first = await attempt(0, 'complete');
  assert.ok(first.passed);
  const firstSnapshot = d.state();
  const retokened = structuredClone(firstSnapshot);
  retokened.chapterProgress!.toronto.bandExit!.attempts[0].token = 'different-token';
  d.restore(retokened);
  assert.deepEqual((await d.exit()).credited, []);
  assert.equal((await d.exit()).next, forms[2].id);
  d.restore(firstSnapshot);
  d.tick(7 * day - 1);
  assert.equal((await d.exit({ action: 'start' })).active, undefined);
  assert.equal((await d.exit()).due, new Date(first.finishedAt + 7 * day).toISOString());
  d.tick(1);
  d.restart();
  assert.equal((await attempt(1, 'critical')).readingScore, 'missed');
  assert.deepEqual((await d.exit()).credited, [first.token]);
  await repair(['reading']);
  assert.equal((await d.exit()).next, forms[4].id);
  const afterBikes = d.state();
  const museum = (await d.exit({ action: 'start' })).active!;
  await d.exit({ action: 'abandon', token: museum.token });
  assert.ok((await attempt(5, 'complete')).passed);
  assert.ok((await d.exit()).milestone);
  d.restore(afterBikes);
  assert.ok((await attempt(4, 'complete')).passed);
  assert.ok((await d.exit()).milestone);
  await d.engine.request('/v1/me/import', { backup: preparedBackup });
  assert.ok((await d.exit()).milestone);
  d.restore(firstSnapshot);
  assert.ok((await attempt(1, 'complete')).passed);
  d.restart();
  assert.equal((await d.exit()).milestone, true);
  assert.deepEqual(d.state().unifiedLearning, originalLearning);
  const invalidated = d.state();
  invalidated.chapterProgress!.toronto.bandExit!.attempts.at(-1)!.digest = 'a'.repeat(64);
  d.restore(invalidated);
  assert.equal((await d.exit()).milestone, false);
  assert.equal((await d.exit()).next, forms[4].id);
  const legacy = structuredClone(firstSnapshot);
  const [old] = legacy.chapterProgress!.toronto.bandExit!.attempts;
  old.version = 'toronto:7';
  delete old.stage;
  delete old.playbackBinding;
  delete old.disposition;
  delete old.needs;
  for (const event of legacy.unifiedLearning.evidence)
    if (event.materialVersion === 'toronto:8') event.materialVersion = 'toronto:7';
  const retry = structuredClone(legacy);
  retry.chapterProgress!.toronto.bandExit!.attempts.unshift({
    ...old,
    token: 'failed-legacy',
    passed: false,
    readingScore: 'missed',
    information: [-1, -1, -1, -1],
  });
  d.restore(retry);
  assert.equal((await d.exit()).attempts.length, 2);
  assert.deepEqual((await d.exit()).credited, []);
  await repair(['listening', 'reading']);
  assert.equal((await d.exit()).next, forms[2].id);
  assert.equal((await d.exit()).prepared, true);
  const unaudited = device();
  unaudited.restore(legacy);
  assert.equal((await unaudited.exit()).next, forms[2].id);
  assert.equal((await unaudited.exit()).attempts[0].passed, true);
  d.restore(legacy);
  assert.deepEqual((await d.exit()).credited, [first.token]);
  assert.equal((await d.exit()).next, forms[1].id);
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
const byId = (slug: string) => exercises.find((s) => s.id === 'toronto-' + slug)!;
test('Voice 4 keeps every prior identity, alias and chunk, and every other catalog entry', () => {
  for (const [key, item] of Object.entries(historical.voices.assets))
    assert.deepEqual(voices.assets[key], item);
  for (const [key, id] of Object.entries(historical.voices.aliases.toronto))
    assert.equal(voices.aliases.toronto[key], id);
  assert.deepEqual(voices.chunks!.slice(0, 5), historical.voices.chunks);
  assert.equal(Object.keys(voices.assets).length, 235);
  assert.equal(new Set(Object.values(voices.assets).map((a) => a.sha256)).size, 234);
  const catalog = (v: number) => JSON.parse(read('catalog-v' + v + '.json')).chapters;
  for (const [id, entry] of Object.entries(catalog(27)))
    if (id !== 'toronto') assert.deepEqual(catalog(28)[id], entry);
  assert.deepEqual(pack.story!.audit!.teaching, historical.pack.story!.audit!.teaching);
});
test('Toronto answers separate facts and grammar in each reviewed context', () => {
  const cases = [
    ['', 'B', 'six'],
    ['-guided', 'C', 'three'],
    ['-confirm', 'A', 'four'],
    ['-later', 'D', 'two'],
  ];
  for (const [suffix, room, n] of cases) {
    const step = byId('facilities' + suffix);
    const full = `There is an accessible restroom in Room ${room}. There are ${n} chairs and there is equipment.`;
    assert.equal(judgeAnswer(step.exercise, { text: full }), 'target');
    assert.deepEqual(
      rpgAnswerTargets(step, { text: full }, 'target').map((t) => t.dimension),
      ['grammar_production', 'writing'],
    );
    for (const text of [
      `Room ${room} has ${n} chairs. There is an accessible restroom and there is equipment.`,
      `There are ${n} chairs, equipment and an accessible restroom in Room ${room}.`,
      `Room ${room} has ${n} chairs, equipment and an accessible restroom.`,
    ]) {
      const outcome = judgeAnswer(step.exercise, { text });
      assert.equal(outcome, 'communication_only', text);
      assert.deepEqual(rpgAnswerTargets(step, { text }, outcome), [
        { targetId: 'lq-toronto-signup.exist', dimension: 'writing' },
      ]);
    }
    assert.equal(
      judgeAnswer(step.exercise, { text: full.replace(n + ' chairs', 'eight chairs') }),
      'incorrect',
    );
  }
  for (const [slug, text, grammar] of [
    ['move', 'Can we meet Sam at 14:00?', false],
    ['move', 'Could we move the meeting with Sam to two p.m.?', true],
    ['exchange', 'Could I exchange the bag for a blue one on Friday?', false],
    ['exchange', 'Could I exchange it for a blue one on Friday?', true],
    ['it', 'Could I change it?', true],
    ['confirm-booking', 'I confirm booking T42 for ten. The fee is CAD 5.', false],
  ] as const) {
    const step = byId(slug);
    assert.equal(judgeAnswer(step.exercise, { text }), 'target', text);
    assert.equal(
      rpgAnswerTargets(step, { text }, 'target').some((t) => t.dimension === 'grammar_production'),
      grammar,
      text,
    );
  }
  const cloze = pack.story!.challenges!.cloze_battle;
  assert.deepEqual(
    cloze.map((q) => (q.learning as { conceptId: string }).conceptId),
    ['singular', 'plural', 'optional', 'it', 'progressive', 'because'].map(
      (k) => 'pattern.toronto.' + k,
    ),
  );
});
test('Toronto clocks disambiguate days, booking options, fixed times and invitations', () => {
  const check = (slug: string, text: string, ok = true) =>
    assert.equal(judgeAnswer(byId(slug).exercise, { text }), ok ? 'target' : 'incorrect', text);
  for (const clock of [
    'ten',
    "ten o'clock",
    '10',
    '10:00',
    'ten a.m.',
    '10 a.m.',
    '10:00 AM',
    'ten in the morning',
  ]) {
    check(
      'confirm-booking',
      `I confirm booking T42 for ${clock.replace(/\.$/, '')}. The fee is CAD 5.`,
    );
    check('request', `Could I change booking T42 to ${clock} because I work?`);
  }
  for (const clock of [
    'two',
    'two o’clock',
    '2',
    '2:00',
    '14:00',
    'two p.m.',
    '2 p.m.',
    '2:00 PM',
    'two in the afternoon',
  ]) {
    check('schedule', `We are meeting Sam at ${clock} and still meeting Luz at three p.m.`);
  }
  check('schedule', 'We are meeting Sam at 14:00 and still meeting Luz at 15:00.');
  check('confirm-booking', 'I confirm booking T42 for 10:00 a.m. The fee is CAD 5.');
  for (const bad of [
    'two a.m.',
    '02:00',
    '2 in the morning',
    '2:10',
    '14:00 AM',
    '2 p.m. tomorrow',
    'two noon',
    'three',
    '2:00:00',
    '2:00 p.m. a.m.',
  ])
    check('schedule', `We are meeting Sam at ${bad} and still meeting Luz at 15:00.`, false);
  for (const bad of [
    '22:00',
    'ten p.m.',
    '10:00 PM',
    '10:30',
    '10 a.m. on Friday',
    '10 00',
    '10:00 or 11:00',
  ])
    check('confirm-booking', `I confirm booking T42 for ${bad}. The fee is CAD 5.`, false);
  check('confirm-booking', 'I confirm booking T42 for ten. The fee is CAD 5:00.', false);
  check('reply', "Hi Taylor, I can't come at six p.m. because I work. 19:00 works for me. Thanks!");
  check(
    'reply',
    "Hi Taylor, I can't come at six a.m. because I work. 19:00 works for me. Thanks!",
    false,
  );
  for (const [i, suffix] of ['', '-guided', '-confirm', '-later'].entries()) {
    const a = i % 2 ? 'Luz' : 'Sam',
      b = i % 2 ? 'Sam' : 'Luz';
    check(
      'schedule' + suffix,
      `We are meeting ${a} at ${14 + i}:00 and still meeting ${b} at ${15 + i}:00.`,
    );
    check('move' + suffix, `Can we meet ${a} at ${i + 2} a.m.?`, false);
    const ref = ['T42', 'T17', 'T25', 'T63'][i],
      slot = [10, 9, 11, 8][i];
    check(
      'request' + suffix,
      `Could I change booking ${ref} to ${slot} in the morning because I work?`,
    );
    check(
      'confirm-booking' + suffix,
      `I confirm booking ${ref} for ${slot}:00 PM. The fee is CAD ${[5, 3, 4, 5][i]}.`,
      false,
    );
  }
  for (const token of ['noon', '12 p.m.', '12:00 PM'])
    assert.equal(resolveClockHour(token, [0, 12]), 12);
  for (const token of ['midnight', '12 a.m.', '00:00'])
    assert.equal(resolveClockHour(token, [0, 12]), 0);
  assert.equal(resolveClockHour('noon', [0]), undefined);
  assert.equal(resolveClockHour('midnight', [12]), undefined);
  assert.equal(resolveClockHour('two', [2, 14]), undefined);
  assert.equal(resolveClockHour('02:00', [2, 14]), 2);
  assert.equal(resolveClockHour('14:00', [2, 14]), 14);
});
test('Toronto direct names and spoken marks preserve exact positions and Ñ', () => {
  const ex = byId('surname').exercise;
  const cases: [string, string[], string[]][] = [
    [
      'Pérez',
      ['P É R E Z', 'P E accent mark R E Z', 'P E R E zed', 'P E\u0301 R E zee'],
      [
        'Perez',
        'P E R É Z',
        'P E R E accent mark Z',
        'P É R É Z',
        'P E R Z',
        'P R E E Z',
        'P E space R E Z',
      ],
    ],
    ['Perez', ['P E R E Z'], ['P É R E Z', 'P E accent mark R E Z', 'Pérez', 'P E R E Z hyphen']],
    [
      'Muñoz',
      ['M U Ñ O zed', 'M U N with a tilde O zee', 'M U N\u0303 O Z'],
      ['M U N O Z', 'Munoz', 'M U Ñ Z O'],
    ],
    ['Peña', ['P E Ñ A', 'P E N with a tilde A'], ['P-E-N-A', 'P E N A', 'P Ñ E A']],
    [
      'Díaz Paz',
      ['D I accent mark A Z space P A zed', 'D I A Z P A Z'],
      ['D Í A space Z P A Z', 'D I Á Z space P A Z', 'D I A Z hyphen P A Z'],
    ],
    [
      'García-López',
      ['G A R C Í A hyphen L Ó P E Z', 'G A R C I A - L O P E Z'],
      ['G A R C I hyphen A L O P E Z', 'G A R C I - A L O P E Z', 'G A R C Í A hyphen L O P É Z'],
    ],
    [
      "O'Neill",
      ['O apostrophe N E I L L', 'O’Neill', 'O N E I L L'],
      ["O N ' E I L L", 'O N apostrophe E I L L', 'O apostrophe N E L L'],
    ],
    [
      'Álvarez',
      ['A accent mark L V A R E zee', 'A L V A R E Z'],
      ['A L V Á R E Z', 'Alvarez', 'A L V A R E Z Z'],
    ],
    [
      'María-José de la Cruz',
      [
        'M-A-R-I-A J-O-S-E D-E L-A C-R-U-Z',
        'M A R Í A hyphen J O S É space D E space L A space C R U zed',
      ],
      [
        'M A R I hyphen A J O S E D E L A C R U Z',
        'M A R Í A hyphen J O S É space D E L space A space C R U Z',
      ],
    ],
  ];
  for (const [name, good, bad] of cases) {
    for (const text of [name, name.normalize('NFD'), ...good])
      assert.equal(judgeAnswer(ex, { text }, name), 'target', text);
    for (const text of bad) assert.equal(judgeAnswer(ex, { text }, name), 'incorrect', text);
  }
});
async function reach(
  d: ReturnType<typeof device>,
  slug: string,
  course = pack,
  source: 'story' | 'study' = 'study',
) {
  const travel = (op?: TravelOperation) =>
    d.engine.request<TravelState>('/v1/travel?chapter=toronto&source=' + source, op);
  const mission = (course.story!.chapter.missions as unknown as TravelMission[]).find((m) =>
    m.steps.some((s) => s.id === slug),
  )!;
  let current = await travel({ action: 'start', missionId: mission.id });
  for (const step of mission.steps) {
    const token = current.active!.token;
    assert.equal(current.active!.stepId, step.id);
    if (step.id === slug)
      return async (text: string) =>
        (await travel({ action: 'answer', token, answer: { text } })).active!;
    if (step.type === 'teach')
      for (const [i] of travelStepVocabulary(mission, step).entries())
        await travel({ action: 'word', token, position: i + 1 });
    if (step.type === 'exercise') {
      if (step.audio) await travel(d.voice.travel('toronto', step, token));
      const answer = step.exercise.correctOptionId
        ? { optionId: step.exercise.correctOptionId }
        : { text: step.exercise.acceptedAnswers[0] };
      assert.equal(
        (await travel({ action: 'answer', token, answer })).active!.result!.correct,
        true,
      );
    }
    current = await travel({ action: 'advance', token });
  }
  throw Error(slug);
}
test('Only independent production of both forms clears the facilities grammar error', async () => {
  const target = 'lq-toronto-signup.exist';
  const d = device();
  const check = await reach(d, 'toronto-facilities');
  const initial = d.state();
  const mastery = () => getUnifiedMastery(d.state().unifiedLearning, target, 'grammar_production');
  const partial = await check(
    'Room B has six chairs. There is an accessible restroom and there is equipment.',
  );
  assert.equal(partial.result!.outcome, 'communication_only');
  assert.equal(mastery().independentSuccesses, 0);
  assert.equal(
    getUnifiedMastery(d.state().unifiedLearning, target, 'writing').communicationSuccesses,
    1,
  );
  d.restore(initial);
  const wrong = await check(
    'There are eight chairs in Room B. There is equipment and an accessible restroom.',
  );
  assert.equal(wrong.result!.errorType, 'toronto_facilities');
  const review = (op?: unknown) =>
    d.engine.request<import('../src').QuickReviewState>(
      '/v1/reviews/quick?chapter=toronto&source=unified&target=grammar_production%3Alq-toronto-signup.exist',
      op,
    );
  const support = await review();
  assert.equal(support.exerciseId, 'toronto-facilities-guided');
  await review({
    action: 'answer',
    token: support.token,
    answer: { text: byId('facilities-guided').exercise.acceptedAnswers[0] },
  });
  await review({ action: 'dismiss', token: support.token });
  const follow = await review();
  assert.equal(follow.exerciseId, 'toronto-facilities-confirm');
  const snapshot = d.state();
  const incomplete = await review({
    action: 'answer',
    token: follow.token,
    answer: { text: 'There are four chairs, equipment and an accessible restroom in Room A.' },
  });
  assert.equal(incomplete.result!.outcome, 'communication_only');
  assert.deepEqual(mastery().pendingErrors, ['toronto_facilities']);
  assert.equal(mastery().independentSuccesses, 0);
  d.restore(snapshot);
  const valid = await review({
    action: 'answer',
    token: follow.token,
    answer: {
      text: 'There is an accessible restroom in Room A. There are four chairs and there is equipment.',
    },
  });
  assert.equal(valid.result!.outcome, 'target');
  assert.deepEqual(mastery().pendingErrors, []);
  assert.equal(mastery().independentSuccesses, 1);
});
test('Core 7 upgrades pin attempts and outcomes, removing only unsupported credit and known timing penalties', async () => {
  const d = device(historical.pack);
  const answer = await reach(d, 'toronto-facilities', historical.pack);
  const old = await answer('There are six chairs, equipment and an accessible restroom in Room B.');
  assert.equal(old.result?.outcome, 'target');
  const original = d.state();
  const event = original.unifiedLearning.evidence.find((e) => e.id === old.token)!;
  assert.equal(event.targets.length, 2);
  d.restart(pack);
  await d.study();
  const upgraded = d.state();
  const fixed = upgraded.unifiedLearning.evidence.find((e) => e.id === old.token)!;
  assert.deepEqual(fixed, {
    ...event,
    targets: event.targets.filter((t) => t.dimension === 'writing'),
    previousIdentity: { targets: event.targets },
  });
  assert.deepEqual(upgraded.attempts, original.attempts);
  const backup = await d.engine.request('/v1/me/export');
  await d.engine.request('/v1/me/import', { backup });
  d.restart();
  await d.study();
  assert.deepEqual(d.state().unifiedLearning, upgraded.unifiedLearning);
  const missing = structuredClone(original);
  delete missing.attempts[old.token];
  d.restore(missing);
  await d.study();
  assert.deepEqual(d.state().unifiedLearning, original.unifiedLearning);
  const earlier = device(historical.pack);
  const submit = await reach(earlier, 'toronto-schedule', historical.pack);
  const clock = await submit('We are meeting Sam at 14:00 and still meeting Luz at 15:00.');
  assert.equal(clock.result?.outcome, 'incorrect');
  const snapshot = earlier.state();
  earlier.restart(pack);
  await earlier.study();
  const corrected = earlier.state().unifiedLearning.evidence.find((e) => e.id === clock.token)!;
  assert.deepEqual(corrected.targets, []);
  assert.equal(corrected.outcome, 'incorrect');
  assert.deepEqual(
    corrected.previousIdentity?.targets,
    snapshot.unifiedLearning.evidence.find((e) => e.id === clock.token)!.targets,
  );
  assert.deepEqual(earlier.state().attempts, snapshot.attempts);
  const cloze = {
    ...event,
    id: 'challenge:historical:0',
    source: 'challenge' as const,
    format: 'cloze' as const,
    exerciseId: 'toronto-cloze-0',
    materialId: 'toronto_journey',
    targets: event.targets.filter((t) => t.dimension === 'grammar_production'),
  };
  original.unifiedLearning.evidence.push(cloze);
  d.restore(original);
  await d.study();
  assert.deepEqual(
    d.state().unifiedLearning.evidence.find((e) => e.id === cloze.id),
    {
      ...cloze,
      targets: [{ targetId: 'pattern.toronto.singular', dimension: 'grammar_production' }],
      previousIdentity: { targets: cloze.targets },
    },
  );
});
