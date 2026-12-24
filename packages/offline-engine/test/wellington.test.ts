import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { parseChapterPack } from '@lingoquest/course-pack';
import {
  OfflineEngine,
  OFFLINE_STATE_KEY,
  travelStepVocabulary,
  getUnifiedMastery,
  type CourseData,
  type OfflineState,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import { listeningFixture } from './listening-fixture';
import { probes } from './wellington-probes';

const read = (path: string) =>
  readFileSync(new URL('../../../apps/mobile/' + path, import.meta.url), 'utf8');
const pack = parseChapterPack(read('public/chapter-packs/7/new-zealand.json'), 'new-zealand');
const bundle = JSON.parse(read('src/content/bundled-course.json'));
const content: CourseData = { ...bundle.payload, courseVersion: bundle.manifest.version };
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const chapter = 'new-zealand';
const prepared = new Map<string, string>();
assert.equal(probes.length, 24);
assert.equal(new Set(probes.map((row) => row[0])).size, 24);

for (const [id, name, input, condition, outcome, credit, advance] of probes) {
  test('Wellington ' + id + ' · ' + name, async () => {
    const stepId = 'wellington-' + name;
    const mission = missions.find((m) => m.steps.some((step) => step.id === stepId))!;
    const index = mission.steps.findIndex((step) => step.id === stepId);
    const step = mission.steps[index];
    assert.ok(step.type === 'exercise');
    let saved = prepared.get(mission.id);
    let seq = 0;
    const voice = listeningFixture(() => 3);
    const device = () =>
      new OfflineEngine({
        ...voice.verify,
        getContent: () => content,
        getChapterCards: async (id) => (id === chapter ? pack : null),
        clock: () => Date.UTC(2026, 11, 21, 12),
        randomId: () => 'wellington-' + id + '-' + ++seq,
        store: {
          getItem: async (key) => (key === OFFLINE_STATE_KEY ? (saved ?? null) : null),
          setItem: async (key, value) => {
            assert.equal(key, OFFLINE_STATE_KEY);
            saved = value;
          },
        },
      });
    const state = (): OfflineState => JSON.parse(saved!);
    const engine = device();
    const path = '/v1/travel?chapter=new-zealand&source=study';
    if (!saved) {
      let view = await engine.request<TravelState>(path, {
        action: 'start',
        missionId: mission.id,
      });
      for (const s of mission.steps) {
        if (s.type !== 'teach' && s.type !== 'dialogue') break;
        const token = view.active!.token;
        if (s.type === 'teach')
          for (const [i] of travelStepVocabulary(mission, s).entries())
            await engine.request(path, { action: 'word', token, position: i + 1 });
        view = await engine.request(path, { action: 'advance', token });
      }
      prepared.set(mission.id, saved!);
    }
    // Restore the stated checkpoint without grading any intervening answers.
    // Restaura el punto indicado sin calificar respuestas intermedias.
    const start = state();
    const travel = start.chapterProgress![chapter].study!;
    const token = 'wellington-probe-' + id;
    Object.assign(travel.active!, {
      step: index,
      stepId,
      token,
      ...(condition === 'model' && { answerShown: true }),
    });
    if (condition === 'A' || condition === 'B')
      travel.agreements = { [mission.id]: { kind: 'exhibition', plan: condition } };
    saved = JSON.stringify(start);
    const resumed = device();
    const act = (operation: TravelOperation) => resumed.request<TravelState>(path, operation);
    if (condition === 'heard') await act(voice.travel(chapter, step, token));
    const result = (await act({ action: 'answer', answer: { text: input }, token })).active!.result;
    assert.equal(result?.outcome, outcome, input);
    const learning = state().unifiedLearning;
    const event = learning.evidence.find((e) => e.id === token)!;
    assert.equal(event.outcome, outcome);
    const dims = event.targets.map((t) => t.dimension).sort();
    const mastery = getUnifiedMastery(learning, step.exercise.skillId, 'grammar_production');
    assert.equal(mastery.independentSuccesses, Number(credit === 'form'));
    if (credit === 'form') assert.deepEqual(dims, ['grammar_production', 'writing']);
    if (credit === 'writing') assert.deepEqual(dims, ['writing']);
    if (credit === 'assisted') {
      assert.equal(event.independent, false);
      assert.ok(event.aids.includes('answer_shown'));
      assert.equal(mastery.assistedSuccesses, 1);
    }
    if (credit === 'synthesis') {
      assert.equal(event.independent, true);
      assert.deepEqual(dims, ['listening', 'reading', 'writing']);
    }
    if (credit === 'none') {
      assert.equal(result?.correct, false);
      assert.equal(result?.xpAwarded, 0);
      for (const dim of ['writing', 'listening', 'reading'] as const)
        assert.equal(
          getUnifiedMastery(learning, step.exercise.skillId, dim).independentSuccesses,
          0,
        );
    }
    const after = await act({ action: 'advance', token });
    assert.equal(after.active?.step, index + Number(advance));
    if (condition === 'A' || condition === 'B')
      assert.deepEqual(after.agreements?.[mission.id], {
        kind: 'exhibition',
        plan: id === 'PR2' ? 'B' : condition,
      });
  });
}
