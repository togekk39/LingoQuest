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

import { probes } from './nairobi-probes';

const read = (path: string) =>
  readFileSync(new URL('../../../apps/mobile/' + path, import.meta.url), 'utf8');
const pack = parseChapterPack(read('public/chapter-packs/7/kenya.json'), 'kenya');
const bundle = JSON.parse(read('src/content/bundled-course.json'));
const content: CourseData = { ...bundle.payload, courseVersion: bundle.manifest.version };
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const chapter = 'kenya';
const prepared = new Map<string, string>();
assert.equal(probes.length, 24);
assert.equal(new Set(probes.map((row) => row[0])).size, 24);

for (const [id, name, input, condition, outcome, credit, advance] of probes) {
  test('Nairobi ' + id + ' · ' + name, async () => {
    const stepId = 'nairobi-' + name;
    const mission = missions.find((m) => m.steps.some((step) => step.id === stepId))!;
    const index = mission.steps.findIndex((step) => step.id === stepId);
    const step = mission.steps[index];
    assert.ok(step.type === 'exercise');
    let saved = prepared.get(mission.id);
    let seq = 0;

    const device = () =>
      new OfflineEngine({
        getContent: () => content,
        getChapterCards: async (id) => (id === chapter ? pack : null),
        clock: () => Date.UTC(2026, 11, 21, 12),
        randomId: () => 'nairobi-' + id + '-' + ++seq,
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
    const path = '/v1/travel?chapter=kenya&source=study';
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
    const token = 'nairobi-probe-' + id;
    Object.assign(travel.active!, {
      step: index,
      stepId,
      token,
      ...(condition === 'model' && { answerShown: true }),
    });
    if (condition === 'A' || condition === 'B')
      travel.agreements = {
        [mission.id]: { kind: 'coverage', plan: condition, status: 'confirmed', update: 'June 11' },
      };
    saved = JSON.stringify(start);
    const resumed = device();
    const act = (operation: TravelOperation) => resumed.request<TravelState>(path, operation);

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
    if (credit === 'form' || credit === 'writing') assert.equal(event.independent, true);
    if (credit === 'partial') {
      assert.deepEqual(dims, ['writing']);
      assert.equal(result?.communicationOnly, true);
    }
    if (credit === 'fact' || credit === 'grammar') {
      assert.deepEqual(dims, credit === 'fact' ? ['writing'] : ['grammar_production']);
      assert.equal(event.error, step.exercise.learning!.errors![credit === 'fact' ? 0 : 1]);
    }
    if (!advance) {
      assert.equal(result?.correct, false);
      assert.equal(result?.xpAwarded, 0);
    }
    const after = await act({ action: 'advance', token });
    assert.equal(after.active?.step, index + Number(advance));
    if (condition === 'A' || condition === 'B')
      assert.deepEqual(after.agreements?.[mission.id], {
        kind: 'coverage',
        plan: condition,
        status: advance ? 'final' : 'confirmed',
        update: 'June 11',
      });
  });
}
