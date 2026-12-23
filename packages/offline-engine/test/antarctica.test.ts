import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { parseChapterPack } from '@lingoquest/course-pack';
import { judgeAnswer, type Progress } from '@lingoquest/contracts';
import {
  OfflineEngine,
  OFFLINE_STATE_KEY,
  type TravelMission,
  type OfflineState,
  type StoryResponse,
} from '../src';
import {
  assessExpedition,
  expeditionSchema,
  recordDecision,
  type Expedition,
} from '../src/antarctica';
import { travelStateSchema } from '../src/travel';
import {
  b2Exit,
  b2ExitSchema,
  b2Skills,
  mergeB2History,
  type B2Review,
  type B2Command,
} from '../src/b2-exit';
import { antarcticaProbes } from './antarctica-probes';
const read = (path: string) =>
  readFileSync(new URL('../../../apps/mobile/' + path, import.meta.url), 'utf8');
const pack = parseChapterPack(read('public/chapter-packs/7/antarctica.json'), 'antarctica');
const chapter = pack.story!.chapter;
const missions = chapter.missions as unknown as TravelMission[];
const forms = chapter.b2Forms!;
const at = Date.UTC(2027, 2, 7);
const iso = new Date(at).toISOString();
const step = (id: string) => {
  const s = missions.flatMap((m) => m.steps).find((s) => s.id === 'antarctica-' + id);
  assert.ok(s?.type === 'exercise', id);
  return s;
};
function authorize(book: Expedition, index: number) {
  const s = step('outcome');
  const text = ['Plan the revised visit.', 'Keep the onboard session.'][index];
  if (assessExpedition(s, { text }, book).outcome === 'target') recordDecision(book, s, text);
  return book.outcome ?? 'hold';
}
async function replay() {
  const bundle = JSON.parse(read('src/content/bundled-course.json'));
  let saved: string | null = null;
  const engine = new OfflineEngine({
    clock: () => at,
    getChapterCards: async (id) => (id === 'antarctica' ? pack : null),
    getContent: () => ({ ...bundle.payload, courseVersion: bundle.manifest.version }),
    store: {
      getItem: async (k) => (k === OFFLINE_STATE_KEY ? saved : null),
      setItem: async (_k, v) => {
        saved = v;
      },
    },
  });
  const path = '/v1/story?chapter=antarctica';
  await engine.request(path);
  const data: OfflineState = JSON.parse(saved!);
  data.xp = 90;
  data.travel = { completed: {}, stamps: { home: iso, kenya: iso } };
  data.chapterProgress!.kenya = { travel: { completed: {}, stamps: { kenya: iso } } };
  const entry = data.chapterProgress!.antarctica;
  entry.travel.stamps = { antarctica: iso };
  entry.travel.completed = Object.fromEntries(missions.map((m) => [m.id, iso]));
  entry.travel.expedition = {
    plan: 'onboard',
    record: 'Pending.',
    update: 'pending',
    outcome: 'onboard',
  };
  const story = entry.story!;
  story.events['ice-home'] = true;
  story.dialogueId = 'ice-homecoming';
  story.sceneId = missions.at(-1)!.id + '-scene';
  saved = JSON.stringify(data);
  let turn = story.turn;
  for (const choiceId of [
    'ice-replay-ship',
    'ice-deck-memory',
    'ice-present',
    'ice-skip',
    'ice-finish',
  ]) {
    const response = await engine.request<StoryResponse>(path, {
      action: 'choose',
      choiceId,
      turn,
    });
    assert.equal(response.story.turn, ++turn);
  }
  const after = await engine.request<Progress>('/v1/me/progress');
  assert.equal(after.xp, 90);
  assert.equal(Object.keys(after.travelStamps!).length, 3);
}
async function assessment(id: string) {
  const state = b2ExitSchema.parse({ attempts: [] });
  let now = at;
  let seq = 0;
  const call = (op: B2Command) =>
    b2Exit(
      state,
      forms,
      'antarctica:7',
      true,
      now,
      () => 'b2-attempt-' + ++seq,
      async (item, p) => item.activityId === p.activityId && item.phrase === p.phrase,
      async () => true,
      op,
    );
  const { token } = (await call({ action: 'start' })).active!;
  const form = forms[0];
  if (id === 'E3') await call({ action: 'assist', token, skill: 'listening' });
  for (const [i, phrase] of form.audio.entries())
    await call({
      action: 'listened',
      token,
      playback: {
        chapterId: 'antarctica',
        activityId: 'antarctica-exit-archive-' + i,
        assetId: 'recording-' + i,
        revision: 3,
        runId: 'test-run-' + i,
        phrase,
        mode: 'independent',
        rate: 1,
        digest: 'a'.repeat(64),
      },
    });
  const response = {
    listening: [1, id === 'E2' ? 0 : 2, 0, 2, 1],
    reading: [0, 1, 2, 0, 1],
    writing: 'Synthetic report for the board.',
    plan: 'Two sittings.',
  };
  if (id === 'E3') {
    const backup = b2ExitSchema.parse({
      attempts: [],
      active: { ...state.active, savedAt: ++now, response, assisted: [] },
    });
    state.active = mergeB2History(state, backup, now).active;
    assert.deepEqual(state.active?.response, response);
    assert.deepEqual(state.active?.assisted, ['listening']);
  }
  await call({ action: 'seal', token, response });
  await call({ action: 'proposal', token });
  await call({ action: 'partner', token });
  const rating: NonNullable<B2Review['writing']> = {
    scores: [2, 2, 2, 2],
    conditionsMet: true,
    independent: true,
    sample: 'Synthetic observation.',
  };
  const review: B2Review = {
    observer: 'test',
    trained: true,
    observed: true,
    liveExchange: true,
    writing: rating,
    interaction: rating,
    ...(id !== 'E3' && { explanation: rating }),
  };
  const view = await call({ action: 'finish', token, review: id === 'E4' ? undefined : review });
  const [first] = view.results;
  if (id === 'E1') {
    assert.ok(view.met);
    assert.deepEqual(Object.values(first.skills), Array(5).fill('met'));
  }
  if (id === 'E2') {
    assert.equal(first.counts.listening, 4);
    assert.equal(first.skills.listening, 'practice');
    assert.equal(view.met, false);
  }
  if (id === 'E3') {
    assert.equal(first.skills.listening, 'pending');
    assert.equal(first.skills.explanation, 'pending');
    assert.equal(first.skills.reading, 'met');
    assert.equal(view.met, false);
  }
  if (id === 'E4') {
    for (const skill of b2Skills.filter((s) => view.needs.includes(s)))
      await call({ action: 'practice', token, skill });
    now += 7 * 86400000;
    const next = await call({ action: 'start' });
    assert.equal(next.active?.formId, 'antarctica-exit-exhibition');
    assert.equal(next.results[0].token, token);
    assert.deepEqual(next.results[0].response, response);
  }
}
assert.equal(antarcticaProbes.length, 24);
assert.equal(new Set(antarcticaProbes.map((p) => p[0])).size, 24);
for (const [id, prompt, input, expected, transition] of antarcticaProbes) {
  test('Antarctica ' + id + ' · ' + prompt + ' · ' + expected, async () => {
    if (id.startsWith('E')) return assessment(id);
    const cases: Record<string, string> = {
      P1: 'must',
      P2: 'must',
      B1: 'owner',
      B2: 'owner',
      B3: 'owner',
      R2: 'attribution',
      C1: 'alternative',
      C2: 'alternative',
      C3: 'alternative',
      A1: 'plain',
      A2: 'plain',
    };
    if (cases[id]) {
      const s = step(cases[id]);
      const verdict = assessExpedition(s, { text: input }, {});
      assert.equal(verdict.outcome === 'target', transition === 'advance');
      if (transition === 'advance') assert.ok(verdict.targets?.length);
      return;
    }
    if (id === 'P3' || id === 'R1') {
      const ex = step(id === 'P3' ? 'field' : 'chronology').exercise;
      const translations: Record<string, string> = {
        'Snowfall covered some markers.': 'La nevada cubrió algunas señales.',
        'Snowfall, delay, request, update.': 'Nevada, aplazamiento, solicitud, actualización.',
      };
      const optionId = ex.options!.find((x) => x.text === translations[input])!.id;
      assert.equal(judgeAnswer(ex, { optionId }), 'target');
      return;
    }
    if (id === 'P4' || id === 'B4' || id === 'C4') {
      const b: Expedition = id === 'C4' ? { update: 'pending', record: 'Still waiting.' } : {};
      if (id === 'P4')
        assert.notEqual(assessExpedition(step('owner'), { text: input }, b).outcome, 'target');
      if (id === 'C4')
        recordDecision(
          b,
          step('alternative'),
          'If the markers had remained visible, the team might have considered an earlier landing.',
        );
      assert.equal(authorize(b, 0), 'hold');
      assert.notEqual(b.update, 'cleared');
      return;
    }
    if (id === 'R3') {
      const b: Expedition = { plan: 'onboard' };
      recordDecision(b, step('attribution'), 'Sam recommended a delay.');
      assert.equal(b.record, undefined);
      assert.equal(b.update, undefined);
      const steps = missions[2].steps;
      assert.ok(
        steps.findIndex((s) => s.id === 'antarctica-dispatch') < steps.indexOf(step('update')),
      );
      return;
    }
    if (id === 'R4' || id === 'A3') {
      const book: Expedition = { plan: 'onboard' };
      recordDecision(book, step('update'), 'Read the first file.');
      assert.equal(book.update, 'cleared');
      assert.match(book.record!, /landing is authorized/);
      authorize(book, id === 'A3' ? 0 : 1);
      const restored = expeditionSchema.parse(JSON.parse(JSON.stringify(book)));
      assert.equal(restored.outcome, transition);
      if (id === 'R4') {
        const text = input.split(': ')[1];
        const restoredState = travelStateSchema.parse(
          JSON.parse(
            JSON.stringify({
              completed: {},
              stamps: {},
              expedition: restored,
              active: {
                missionId: 'antarctica-report-final',
                step: 8,
                token: 'restored-draft',
                contentRevision: 7,
                expedition: book,
                answer: { text },
                hint: false,
                transcript: false,
                audioPlayed: true,
                finished: false,
              },
            }),
          ),
        );
        assert.equal(restoredState.active?.answer.text, text);
        assert.equal(restoredState.active?.expedition?.outcome, 'onboard');
      }
      return;
    }
    assert.equal(id, 'A4');
    await replay();
  });
}
