import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { parseChapterPack, sha256Hex } from '@lingoquest/course-pack';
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

import { probes } from './cape-town-probes';

const read = (path: string) =>
  readFileSync(new URL('../../../apps/mobile/' + path, import.meta.url), 'utf8');
const pack = parseChapterPack(read('public/chapter-packs/8/south-africa.json'), 'south-africa');
const bundle = JSON.parse(read('src/content/bundled-course.json'));
const content: CourseData = { ...bundle.payload, courseVersion: bundle.manifest.version };
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const chapter = 'south-africa';
const prepared = new Map<string, string>();
assert.equal(probes.length, 24);
assert.equal(new Set(probes.map((row) => row[0])).size, 24);

for (const [id, name, prompt, input, condition, outcome, credit, advance] of probes) {
  test('Cape Town ' + id + ' · ' + name, async () => {
    const stepId = 'cape-' + name;
    const mission = missions.find((m) => m.steps.some((step) => step.id === stepId))!;
    const index = mission.steps.findIndex((step) => step.id === stepId);
    const step = mission.steps[index];
    assert.ok(step.type === 'exercise');
    assert.ok(step.exercise.promptEs.startsWith(prompt), step.id);
    let saved = prepared.get(mission.id);
    let seq = 0;

    const device = () =>
      new OfflineEngine({
        getContent: () => content,
        getChapterCards: async (id) => (id === chapter ? pack : null),
        clock: () => Date.UTC(2026, 11, 22, 12),
        randomId: () => 'cape-' + id + '-' + ++seq,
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
    const path = '/v1/travel?chapter=south-africa&source=study';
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
    const token = 'cape-probe-' + id;
    Object.assign(travel.active!, {
      step: index,
      stepId,
      token,
      notebook: {},
    });
    if (condition === 'notice' || condition === 'transcript') {
      const transcript = condition === 'transcript';
      const sourceId = transcript ? 'cape-explainer-listen' : 'cape-notice';
      const source = mission.steps.find((s) => s.id === sourceId);
      assert.ok(source?.type === 'exercise');
      const shown = transcript ? source.transcript : source.exercise.passage;
      assert.equal(shown, input);
      start.unifiedLearning.evidence.push({
        id: token + '-exposure',
        source: 'study',
        materialVersion: 'south-africa:8',
        materialId: step.lessonId!,
        exerciseId: sourceId,
        contextId: sourceId,
        timestamp: Date.UTC(2026, 11, 22, 12),
        format: source.exercise.type,
        activity: 'introduced',
        aids: transcript ? ['transcript'] : [],
        independent: false,
        retry: false,
        targets: [],
        modelShownDigest: sha256Hex(input),
      });
    }
    if (condition === 'A' || condition === 'B' || condition.startsWith('verified-')) {
      const plan = condition.endsWith('B') ? 'B' : 'A';
      travel.active!.notebook = {
        publication: {
          plan,
          message: plan === 'A' ? 'Share a cautious notice.' : 'Request verification.',
          objection: plan === 'A' ? 'Will readers worry?' : 'Why wait?',
        },
        ...(condition.startsWith('verified-') && { verified: true }),
      };
    }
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
      assert.equal(
        getUnifiedMastery(learning, step.exercise.skillId, 'writing').assistedSuccesses,
        1,
      );
      assert.equal(
        getUnifiedMastery(learning, step.exercise.skillId, 'writing').independentSuccesses,
        0,
      );
    }
    if (credit === 'form' || credit === 'writing') assert.equal(event.independent, true);
    if (credit === 'partial') {
      assert.deepEqual(dims, ['writing']);
      assert.equal(result?.communicationOnly, true);
    }
    if (credit === 'fact') {
      assert.deepEqual(dims, ['writing']);
      assert.equal(event.error, step.exercise.learning!.errors![0]);
    }
    if (!advance) {
      assert.equal(result?.correct, false);
      assert.equal(result?.xpAwarded, 0);
    }
    const after = await act({ action: 'advance', token });
    assert.equal(after.active?.step, index + Number(advance));
    if (name === 'decide' && advance)
      assert.equal(after.active?.notebook?.publication?.plan, id === 'AR1' ? 'A' : 'B');
    if (!advance) assert.deepEqual(after.active?.notebook, travel.active?.notebook);
  });
}
