import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  CHAPTER_CATALOG_FILE,
  parseChapterPack,
  type RouteScenarioDefinition,
  type RouteScenarioTurn,
} from '@lingoquest/course-pack';
import { hkForms } from '../../../content/source/hong-kong-lessons';
import { hongKongScenarioPaths } from '../../../content/source/hong-kong-scenario-review';
import {
  OFFLINE_STATE_KEY,
  OfflineEngine,
  travelStepVocabulary,
  type CourseData,
  type OfflineState,
  type StoryOperation,
  type StoryResponse,
  type TravelMission,
  type TravelOperation,
  type TravelState,
} from '../src';
import { listeningFixture } from './listening-fixture';

const chapterId = 'new-york';
const packs = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL(CHAPTER_CATALOG_FILE, packs), 'utf8'));
const core = catalog.chapters[chapterId].revision;
const pack = parseChapterPack(
  readFileSync(new URL(`${core}/${chapterId}.json`, packs), 'utf8'),
  chapterId,
);
const bundled = JSON.parse(
  readFileSync(
    new URL('../../../apps/mobile/src/content/bundled-course.json', import.meta.url),
    'utf8',
  ),
);
const content = { ...bundled.payload, courseVersion: bundled.manifest.version } as CourseData;
const missions = pack.story!.chapter.missions as unknown as TravelMission[];
const variantEvidence: Record<'sam' | 'luz', Readonly<Record<string, readonly string[]>>> = {
  sam: {
    'hong-kong-ask-needs': [hkForms.needs.id],
    'hong-kong-recommend': [hkForms.superlative.id, hkForms.because.id],
    'hong-kong-send-update': [hkForms.because.id, hkForms.update.id],
  },
  luz: { 'hong-kong-send-update': [hkForms.frontReason.id, hkForms.update.id] },
};

function player() {
  const voice = listeningFixture();
  let saved: string | undefined;
  let sequence = 0;
  const engine = new OfflineEngine({
    ...voice.verify,
    getChapterCards: async (id) => (id === chapterId ? pack : null),
    getContent: () => content,
    clock: () => Date.UTC(2026, 11, 12),
    randomId: () => `hong-kong-route-flow-${++sequence}`,
    store: {
      getItem: async (key) => (key === OFFLINE_STATE_KEY ? (saved ?? null) : null),
      setItem: async (key, value) => {
        assert.equal(key, OFFLINE_STATE_KEY);
        saved = value;
      },
    },
  });
  return {
    voice,
    story: (operation?: StoryOperation) =>
      engine.request<StoryResponse>(`/v1/story?chapter=${chapterId}`, operation),
    travel: (operation: TravelOperation) =>
      engine.request<TravelState>(`/v1/travel?chapter=${chapterId}&source=story`, operation),
    evidence: () => (JSON.parse(saved!) as OfflineState).unifiedLearning.evidence,
  };
}

for (const path of hongKongScenarioPaths) {
  test(`Hong Kong core ${core} Story completes the ${path.travelerId} route and awards only evidenced forms`, async () => {
    const p = player();
    let view: StoryResponse = await p.story();
    let probeIndex = 0;
    for (const mission of missions) {
      view = await p.story({
        action: 'interact',
        turn: view.story.turn,
        hotspotId: `${mission.id}-open`,
      });
      view = await p.story({
        action: 'choose',
        turn: view.story.turn,
        choiceId: `${mission.id}-start`,
      });
      let travel: TravelState = view.travel;
      for (const step of mission.steps) {
        assert.equal(travel.active?.stepId, step.id);
        assert.equal(travel.active?.prerequisiteInstruction, undefined, step.id);
        assert.equal(travel.active?.prerequisiteUnavailable, undefined, step.id);
        const token = travel.active!.token;
        if (step.type === 'teach') {
          for (const [index] of travelStepVocabulary(mission, step).entries())
            await p.travel({ action: 'word', token, position: index + 1 });
        }
        if (step.type === 'exercise' && step.scenarioTurn?.action === 'route') {
          const definition = mission.scenario;
          assert.ok(definition && 'kind' in definition && definition.kind === 'route');
          const probes = path.steps.filter(({ stepId }) => step.id === stepId);
          assert.ok(probes.length, step.id);
          for (const probe of probes) {
            assert.equal(probe, path.steps[probeIndex++], 'Run scenario turns in authored order');
            const turnToken: string = travel.active!.token;
            const personId = 'personId' in probe ? probe.personId : undefined;
            if (personId) await p.travel({ action: 'scenarioSpeaker', token: turnToken, personId });
            const action = {
              action: 'answer',
              token: turnToken,
              answer: { text: probe.input },
            } as const;
            travel = await p.travel(action);
            const active = travel.active!;
            const state = active.scenario;
            assert.ok(state && 'kind' in state && state.kind === 'route');
            assert.equal(active.result?.outcome, 'target', `${step.id}: ${probe.input}`);
            assert.equal(active.result?.errorType, undefined, step.id);
            const expected: RouteScenarioTurn['answers'][number] | undefined =
              step.scenarioTurn.answers.find(
                (entry) =>
                  (!personId || personId === entry.travelerId) &&
                  entry.expected.includes(probe.input),
              );
            assert.ok(expected, probe.input);
            const contact: RouteScenarioDefinition['travelers'][number] | undefined =
              definition.travelers.find(({ id }) => id === personId);
            assert.deepEqual(
              active.scenarioReply,
              contact
                ? { speaker: contact.name, line: contact.needs }
                : { speaker: definition.speaker, line: expected.reply },
            );
            const evidence = p.evidence();
            const event: OfflineState['unifiedLearning']['evidence'][number] | undefined =
              evidence.find(({ id }) => id === turnToken);
            assert.equal(event?.outcome, 'target');
            assert.equal(event.error, undefined, step.id);
            assert.deepEqual(event.targets, expected.targets, step.id);
            assert.ok(
              event.targets.every(
                ({ dimension }) => dimension === 'grammar_production' || dimension === 'writing',
              ),
            );
            const demonstrated: readonly string[] | undefined =
              variantEvidence[path.travelerId][step.id];
            if (demonstrated)
              assert.deepEqual(
                event.targets.map(({ targetId, dimension }) => `${targetId}:${dimension}`).sort(),
                demonstrated.flatMap((id) => [`${id}:grammar_production`, `${id}:writing`]).sort(),
                step.id,
              );
            if (event.targets.length) assert.equal(event.independent, true);
            if (personId) {
              assert.equal(state.known.at(-1), personId);
              assert.equal(new Set(state.known).size, state.known.length);
            }
            if (step.scenarioTurn.intent === 'notify') {
              assert.equal(state.original?.routeId, path.originalRouteId);
              assert.equal(state.original?.entrance, 'north');
              assert.equal(state.confirmed?.routeId, path.revisedRouteId);
              assert.equal(state.confirmed?.arrival, path.arrival);
              assert.equal(state.confirmed?.entrance, 'south');
              assert.deepEqual(state.sent, { plan: state.confirmed, message: probe.input });
            }
            const duplicate = await p.travel(action);
            assert.deepEqual(duplicate.active?.scenario, state);
            assert.deepEqual(p.evidence(), evidence);
            travel = await p.travel({ action: 'advance', token: turnToken });
          }
          continue;
        }
        if (step.type === 'exercise') {
          if (step.audio) await p.travel(p.voice.travel(chapterId, step, token));
          const { acceptedAnswers, correctOptionId, ungradable } = step.exercise;
          const result = await p.travel({
            action: 'answer',
            token,
            answer: correctOptionId
              ? { optionId: correctOptionId }
              : {
                  text:
                    acceptedAnswers[0] ??
                    'I’d like to welcome visitors. I can help on Saturday. What time does the shift start?',
                },
          });
          assert.equal(
            result.active?.result?.outcome,
            ungradable ? 'ungradable' : 'target',
            step.id,
          );
        }
        travel = await p.travel({ action: 'advance', token });
      }
      assert.ok(travel.completed[mission.id], mission.id);
      view = await p.story({ action: 'finishEncounter', turn: view.story.turn });
      view = await p.story({
        action: 'choose',
        turn: view.story.turn,
        choiceId: `${mission.id}-continue`,
      });
    }
    assert.equal(probeIndex, path.steps.length);
    assert.equal(view.story.dialogue?.id, 'hong-kong-toronto-invite');
    view = await p.story({
      action: 'choose',
      turn: view.story.turn,
      choiceId: 'hong-kong-toronto-save',
    });
    assert.ok(view.story.inventory.some(({ id }) => id === 'hong-kong-toronto-invitation'));
  });
}
