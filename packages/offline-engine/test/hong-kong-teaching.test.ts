import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseChapterPack } from '@lingoquest/course-pack';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import { formalTeachingKeys, teachingReferenceKey } from '../src/learning-prerequisites';
import { hkForms } from '../../../content/source/hong-kong-lessons';
import { listeningFixture } from './listening-fixture';

const published = parseChapterPack(
  readFileSync(
    new URL('../../../apps/mobile/public/chapter-packs/20/new-york.json', import.meta.url),
    'utf8',
  ),
  'new-york',
);
const bundled = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
const chapterId = 'new-york';
const missions = published.story?.chapter.missions as unknown as TravelMission[];
const mission = missions.find(({ id }) => id === 'hong-kong-route-change')!;
const practicePath = `/v1/travel?chapter=${chapterId}&source=study`;

for (const needsPreparation of [false, true]) {
  test(`Hong Kong direct Study ${needsPreparation ? 'offers support when a teaching receipt is unavailable' : 'teaches the new route update before independent evidence'}`, async () => {
    const pack = structuredClone(published);
    assert.ok(pack.story?.audit);
    if (needsPreparation) delete pack.story.audit.teaching['hong-kong-teach-change-update'];
    let serialized: string | undefined;
    let sequence = 0;
    const voice = listeningFixture();
    const createEngine = () =>
      new OfflineEngine({
        ...voice.verify,
        getContent: () => content,
        getChapterCards: async (id) => (id === chapterId ? pack : null),
        clock: () => Date.UTC(2026, 11, 12),
        randomId: () => `hong-kong-teaching-${++sequence}`,
        store: {
          getItem: async (key) => (key === OFFLINE_STATE_KEY ? (serialized ?? null) : null),
          setItem: async (key, value) => {
            assert.equal(key, OFFLINE_STATE_KEY);
            serialized = value;
          },
        },
      });
    let engine = createEngine();
    const study = (operation?: TravelOperation) =>
      engine.request<TravelState>(practicePath, operation);
    const saved = (): OfflineState => JSON.parse(serialized!);
    const updateKey = teachingReferenceKey(hkForms.update);
    const didTeachUpdate = () => formalTeachingKeys(saved().unifiedLearning).has(updateKey);

    let view = await study({ action: 'start', missionId: mission.id });
    const scenario = view.active?.scenario;
    assert.ok(scenario && 'kind' in scenario && scenario.kind === 'route');
    assert.deepEqual(scenario.known, ['sam', 'luz']);
    assert.equal(scenario.travelerId, 'sam');
    assert.equal(scenario.original?.routeId, 'mtr');
    assert.equal(scenario.original?.arrival, 610);
    assert.equal(scenario.announcementId, 'north-elevator-closed');
    assert.equal(didTeachUpdate(), false);
    for (const step of mission.steps) {
      assert.equal(view.active?.stepId, step.id);
      const token = view.active!.token;
      if (step.type === 'teach') {
        const words = travelStepVocabulary(mission, step);
        if (step.id === 'hong-kong-teach-change-access') {
          view = await study({ action: 'advance', token });
          assert.equal(view.active?.stepId, step.id);
          const rejected = await study({ action: 'word', token, position: words.length });
          assert.equal(rejected.active?.word ?? 0, 0);
        }
        for (const [index] of words.entries()) {
          await study({ action: 'word', token, position: index + 1 });
        }
      }
      if (step.type === 'exercise') {
        const response = step.exercise.correctOptionId
          ? { optionId: step.exercise.correctOptionId }
          : { text: step.exercise.acceptedAnswers[0] };
        if (view.active?.prerequisiteInstruction) {
          assert.equal(needsPreparation, true);
          assert.equal(
            (await study({ action: 'answer', token, answer: response })).active?.result,
            undefined,
          );
          view = await study({ action: 'prepare', token });
          assert.equal(view.active?.prerequisitePrepared, true);
        }
        if (step.audio) await study(voice.travel(chapterId, step, token));
        if (step.id === 'hong-kong-routes-write') {
          const text = step.exercise.acceptedAnswers
            .find((answer) => answer.startsWith("We'll"))
            ?.replace("'", '’');
          assert.ok(text);
          await study({ action: 'draft', token, answer: { text } });
          engine = createEngine();
          assert.equal((await study()).active?.answer.text, text);
          const answered = await study({ action: 'answer', token, answer: { text } });
          assert.equal(answered.active?.result?.outcome, 'target');
          const evidence = saved().unifiedLearning.evidence.find(({ id }) => id === token);
          assert.equal(evidence?.source, 'study');
          assert.equal(evidence.independent, !needsPreparation);
          assert.ok(
            evidence.targets.some(
              ({ targetId, dimension }) =>
                targetId === hkForms.update.id && dimension === 'writing',
            ),
          );
          assert.ok(
            evidence.targets.every(
              ({ dimension }) => dimension !== 'speaking' && dimension !== 'listening',
            ),
          );
          assert.equal(didTeachUpdate(), true);
          const chapter = saved().chapterProgress?.[chapterId];
          assert.equal(chapter?.travel.active, undefined);
          assert.equal(chapter?.story, undefined);
          return;
        }
        view = await study({ action: 'answer', token, answer: response });
        assert.ok(view.active?.result?.correct, step.id);
      }
      view = await study({ action: 'advance', token });
    }
    assert.fail('Missing Hong Kong route update / Falta el aviso del cambio de ruta de Hong Kong');
  });
}
