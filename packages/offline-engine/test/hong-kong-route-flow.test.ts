import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { LearningError } from '@lingoquest/contracts';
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
import { unifiedMastery } from '../src/learning-evidence';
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
const recommendation = 'pattern.hong-kong.route-recommendation';
const variantEvidence: Record<'sam' | 'luz', Readonly<Record<string, readonly string[]>>> = {
  sam: {
    'hong-kong-ask-needs': [hkForms.needs.id],
    'hong-kong-send-update': [hkForms.because.id, hkForms.update.id],
  },
  luz: { 'hong-kong-send-update': [hkForms.frontReason.id, hkForms.update.id] },
};

type Traveler = (typeof hongKongScenarioPaths)[number]['travelerId'];
type PlayerSnapshot = { saved?: string; sequence: number };
type Evidence = OfflineState['unifiedLearning']['evidence'][number];

function player(snapshot: PlayerSnapshot = { sequence: 0 }) {
  const voice = listeningFixture();
  let { saved, sequence } = snapshot;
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
    snapshot: () => ({ saved, sequence }),
    state: (): OfflineState => JSON.parse(saved!),
    evidence: () => (JSON.parse(saved!) as OfflineState).unifiedLearning.evidence,
  };
}

const rankReplies = {
  sam: [
    'I recommend the MTR because it is the fastest and has step-free access.',
    'I recommend the MTR because it is the fastest and it has step-free access.',
    'I recommend the MTR because it has step-free access and is the fastest.',
    'I recommend the MTR because it has step-free access and it is the fastest.',
    'For Sam, I recommend the MTR because it is the fastest and has step-free access.',
    'The MTR is the best option for Sam because it is the fastest and has step-free access.',
    'I recommend the MTR because it’s the fastest and it has step-free access.',
  ],
  luz: [
    'I recommend a taxi because it has room for two bags and step-free access.',
    'I recommend a taxi because it has room for two bags and has step-free access.',
    'I recommend a taxi because it has room for two bags and it has step-free access.',
    'I recommend the taxi because it has room for two bags and step-free access.',
    'I recommend a taxi because it has step-free access and room for two bags.',
    'For Luz, I recommend a taxi because it has room for two bags and step-free access.',
    'A taxi is the best option for Luz because it has room for two bags and step-free access.',
  ],
} as const;

const rankMismatch = {
  sam: [
    rankReplies.luz[0],
    'For Luz, I recommend the MTR because it is the fastest and has step-free access.',
    'I recommend the MTR because it is the cheapest and has step-free access.',
    'I recommend the MTR because it is the most cheapest and has step-free access.',
    'I recommend the MTR because it takes twenty minutes and has step-free access.',
  ],
  luz: [
    rankReplies.sam[0],
    'For Sam, I recommend a taxi because it has room for two bags and step-free access.',
    'I recommend the Star Ferry because it has room for two bags and step-free access.',
    'I recommend a taxi because it has room for three bags and step-free access.',
    'I recommend a taxi because it has room for two bags and only stairs.',
    'I recommend a taxi because it has room for two bags and step-free access. It costs five Hong Kong dollars.',
    'I recommend a taxi because it has room for two bags and step-free access. It arrives at 10:10.',
    'I recommend a taxi because it has room for two bags.',
    'I recommend a taxi because it has step-free access.',
    'I do not recommend a taxi because it has room for two bags and step-free access.',
    `${rankReplies.luz[0]} I do not recommend a taxi.`,
    'It has room for two bags and step-free access because I recommend a taxi.',
  ],
} as const;

const rankFormErrors = {
  sam: [
    'I recommend the MTR because it is the most fastest and has step-free access.',
    'I recommend the MTR because it is more faster and has step-free access.',
  ],
  luz: [
    'A taxi is the most best option for Luz because it has room for two bags and step-free access.',
  ],
} as const;

const targetKeys = ({ targets }: Pick<Evidence, 'targets'>) =>
  targets.map(({ targetId, dimension }) => `${targetId}:${dimension}`).sort();
const production = (id: string) => [`${id}:grammar_production`, `${id}:writing`];
const rankKeys = [
  ...production(hkForms.because.id),
  ...production(hkForms.superlative.id),
  `${recommendation}:writing`,
];
const counts = (p: ReturnType<typeof player>) =>
  new Map(
    unifiedMastery(p.state().unifiedLearning).map(
      ({ targetId, dimension, independentSuccesses }) => [
        `${targetId}:${dimension}`,
        independentSuccesses,
      ],
    ),
  );

async function checkRankAlternatives(
  p: ReturnType<typeof player>,
  active: NonNullable<TravelState['active']>,
  traveler: Traveler,
) {
  const baseline = p.snapshot();
  const before = counts(p);
  const action = (text: string, token = active.token) =>
    ({ action: 'answer', token, answer: { text } }) as const;
  const known = traveler === 'luz' ? ['luz', 'sam'] : ['sam', 'luz'];
  const route = traveler === 'luz' ? 'taxi' : 'mtr';
  const arrival = traveler === 'luz' ? 615 : 610;
  const reply =
    traveler === 'luz'
      ? 'For Luz, we will take a taxi. It fits both bags, has step-free access, and gets us there at ten fifteen.'
      : 'For Sam, we will take the MTR. It is the fastest step-free route, and we will arrive at ten ten.';
  const checkCounts = (branch: ReturnType<typeof player>, changes: readonly string[]) => {
    const after = counts(branch);
    for (const key of rankKeys)
      assert.equal(
        after.get(key) ?? 0,
        (before.get(key) ?? 0) + Number(changes.includes(key)),
        key,
      );
  };
  const accept = async (
    branch: ReturnType<typeof player>,
    text: string,
    token: string,
    usesSuperlative: boolean,
    aid?: 'hint' | 'retry',
  ) => {
    const response = await branch.travel(action(text, token));
    const active = response.active!;
    assert.equal(active.result?.outcome, 'target', text);
    assert.equal(active.result.errorType, undefined, text);
    assert.equal(active.scenarioReply?.speaker, 'Mei', text);
    assert.equal(active.scenarioReply.line.en, reply, text);
    const state = active.scenario;
    assert.ok(state && 'kind' in state && state.kind === 'route', text);
    assert.deepEqual(state.known, known, text);
    assert.deepEqual(
      state.original && {
        traveler: state.original.travelerId,
        route: state.original.routeId,
        entrance: state.original.entrance,
        arrival: state.original.arrival,
      },
      { traveler, route, entrance: 'north', arrival },
      text,
    );
    const event = branch.evidence().find(({ id }) => id === token);
    assert.ok(event, text);
    const keys = [
      ...production(hkForms.because.id),
      ...(usesSuperlative ? production(hkForms.superlative.id) : []),
      `${recommendation}:writing`,
    ].sort();
    assert.equal(event.source, 'story');
    assert.equal(event.materialVersion, `${chapterId}:${core}`);
    assert.equal(event.independent, !aid, text);
    if (aid) assert.ok(event.aids.includes(aid), text);
    assert.deepEqual(targetKeys(event), keys, text);
    assert.equal(event.error, undefined, text);
    checkCounts(branch, aid ? [] : keys);
    return active;
  };
  for (const [position, text] of rankReplies[traveler].entries()) {
    const branch = player(baseline);
    const accepted = await accept(
      branch,
      text,
      active.token,
      traveler === 'sam' || /best option/.test(text),
    );
    if (!position) {
      const original = branch.snapshot();
      assert.deepEqual((await branch.travel(action(text))).active, accepted);
      assert.deepEqual(branch.snapshot(), original);
    }
  }
  for (const text of rankMismatch[traveler]) {
    const branch = player(baseline);
    await reject(branch, active, text, 'context_mismatch', 'hong_kong_rank_fact', [
      `${recommendation}:writing`,
    ]);
    checkCounts(branch, []);
  }
  for (const text of rankFormErrors[traveler]) {
    const branch = player(baseline);
    await reject(
      branch,
      active,
      text,
      'incorrect',
      'hong_kong_rank_form',
      production(hkForms.superlative.id),
    );
    checkCounts(branch, []);
  }
  for (const suffix of ['?', '?!'])
    await reject(
      player(baseline),
      active,
      rankReplies[traveler][0].replace(/\.$/, suffix),
      'ungradable',
    );

  if (traveler === 'luz') {
    const guided = player(baseline);
    await guided.travel({ action: 'hint', token: active.token });
    await accept(guided, rankReplies.luz[0], active.token, false, 'hint');
    const retry = player(baseline);
    await reject(retry, active, rankMismatch.luz[0], 'context_mismatch', 'hong_kong_rank_fact', [
      `${recommendation}:writing`,
    ]);
    const previous = retry.evidence().find(({ id }) => id === active.token);
    const replay = await retry.travel({ action: 'retry', token: active.token });
    assert.notEqual(replay.active?.token, active.token);
    await accept(retry, rankReplies.luz[0], replay.active!.token, false, 'retry');
    assert.deepEqual(
      retry.evidence().find(({ id }) => id === active.token),
      previous,
    );
  }
  assert.deepEqual(p.snapshot(), baseline);
}

async function reject(
  branch: ReturnType<typeof player>,
  active: NonNullable<TravelState['active']>,
  text: string,
  outcome: 'ungradable' | 'context_mismatch' | 'incorrect',
  error?: LearningError,
  targets?: readonly string[],
) {
  const response = await branch.travel({ action: 'answer', token: active.token, answer: { text } });
  assert.equal(response.active?.result?.outcome, outcome, text);
  assert.equal(response.active.result.errorType, error, text);
  assert.deepEqual(response.active?.scenario, active.scenario, text);
  assert.equal(response.active?.scenarioReply, undefined, text);
  const evidence = branch.evidence().find(({ id }) => id === active.token);
  assert.ok(evidence, text);
  assert.equal(evidence.outcome, outcome, text);
  if (outcome === 'ungradable') assert.equal(evidence.independent, false, text);
  assert.equal(evidence.error, error, text);
  if (targets) assert.deepEqual(targetKeys(evidence), [...targets].sort(), text);
}

async function checkRouteRefusals(
  p: ReturnType<typeof player>,
  active: NonNullable<TravelState['active']>,
  intent: RouteScenarioTurn['intent'],
  traveler: Traveler,
  input: string,
) {
  const snapshot = p.snapshot();
  const wrongEntrance = input.replace('South Entrance', 'North Entrance');
  const wrongArrival = input.replace(traveler === 'sam' ? '10:20' : '10:22', '10:35');
  if (intent === 'propose') {
    const other = traveler === 'sam' ? 'a taxi' : 'the Star Ferry';
    await reject(
      player(snapshot),
      active,
      `Let's take ${other} to the South Entrance.`,
      'context_mismatch',
    );
    await reject(player(snapshot), active, wrongEntrance, 'context_mismatch');
  }
  if (intent === 'directions') {
    const wrongStep =
      traveler === 'sam'
        ? 'Turn right at the ticket booth. Then follow the waterfront path to the South Entrance.'
        : 'Take the ramp to the South Entrance. Then cross at the marked crosswalk.';
    await reject(player(snapshot), active, wrongStep, 'context_mismatch', 'hong_kong_notice_fact');
    await reject(
      player(snapshot),
      active,
      wrongEntrance,
      'context_mismatch',
      'hong_kong_notice_fact',
    );
  }
  if (intent === 'confirm') {
    await reject(
      player(snapshot),
      active,
      wrongArrival,
      'context_mismatch',
      'hong_kong_notice_fact',
    );
    await reject(
      player(snapshot),
      active,
      wrongEntrance,
      'context_mismatch',
      'hong_kong_notice_fact',
    );
  }
  if (intent === 'notify' && traveler === 'sam') {
    await reject(
      player(snapshot),
      active,
      wrongArrival,
      'context_mismatch',
      'hong_kong_notice_fact',
    );
    await reject(
      player(snapshot),
      active,
      'The elevator is out of service because we’ll take the Star Ferry. We’ll arrive at 10:20.',
      'incorrect',
      'hong_kong_reason_order',
      production(hkForms.because.id),
    );
  }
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
          if (step.scenarioTurn.intent === 'recommend')
            await checkRankAlternatives(p, travel.active!, path.travelerId);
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
            await checkRouteRefusals(
              p,
              travel.active!,
              step.scenarioTurn.intent,
              path.travelerId,
              probe.input,
            );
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
            if (step.exercise.learning?.guided) {
              assert.ok(event.aids.includes('guided'), step.id);
              assert.equal(event.independent, false, step.id);
            }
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
