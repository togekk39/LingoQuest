import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { exerciseAnswerKey } from '@lingoquest/contracts';
import { CHAPTER_CATALOG_FILE, parseChapterPack, type RiskState } from '@lingoquest/course-pack';
import { beginRisk, evaluateRisk } from '../src/risk';
import { assessRisk } from '../src/risk-assessment';
import type { TravelExerciseStep, TravelMission, TravelStep } from '../src/travel-content';

const root = new URL('../../../apps/mobile/public/chapter-packs/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const revision = JSON.parse(read(CHAPTER_CATALOG_FILE)).chapters.australia.revision;
const story = parseChapterPack(read(revision + '/australia.json'), 'australia').story!;
const missions = story.chapter.missions as unknown as TravelMission[];
const items = new Map(
  ([...missions.flatMap((m) => m.steps), ...story.practice] as TravelStep[])
    .filter((s): s is TravelExerciseStep => s.type === 'exercise')
    .map((s) => [s.id, s]),
);
const data = readFileSync(new URL('sydney-foundation.tsv', import.meta.url), 'utf8');
assert.equal(
  createHash('sha256').update(data).digest('hex'),
  '04f41c9293392ee023c322ce1cb2e0fd4e0296e3da64eb8493947a0aa4365967',
);
const rows = data
  .trimEnd()
  .split('\n')
  .slice(1)
  .map((row) => {
    const [id, family, exercise, stage, mode, prior, raw, outcome, error, dimensions, transition] =
      row.split('\t');
    return {
      id,
      family,
      exercise,
      stage,
      mode,
      prior,
      text: JSON.parse(raw) as string,
      outcome,
      error,
      dimensions,
      transition,
    };
  });
assert.equal(rows.length, 768);
assert.equal(new Set(rows.map((r) => r.text)).size, 736);
assert.equal(new Set(rows.map((r) => r.exercise + '\t' + r.text)).size, rows.length);
assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);

// Setup uses a fixed sailing and decision. Expected answers come only from the ledger.
// La preparación fija una salida y una decisión. Solo el registro define las respuestas esperadas.
function checkpoints(study: boolean) {
  const states = new Map<string, RiskState>();
  let current: RiskState | undefined;
  const route: Record<string, string> = {
    propose: 'We could use the sheltered trail because it has seats.',
    dispatch: "Is the ten o'clock ferry running?",
    revise: 'Now I recommend taking the ferry because it has seats.',
    defend:
      'Although the ferry is running, we will postpone the outing if the service is suspended.',
    trigger: 'We should reassess the plan if the service changes.',
  };
  for (const m of missions.slice(0, 6)) {
    current = beginRisk(m, current, study);
    for (const s of m.steps) {
      if (s.type !== 'exercise' || !s.riskTurn) continue;
      states.set(s.id, current);
      const ex = s.exercise;
      const answer = ex.options
        ? { optionId: ex.correctOptionId }
        : { text: route[s.riskTurn] ?? ex.acceptedAnswers[0] };
      current = evaluateRisk(current, story.chapter.riskSources!, s, answer, study).state;
      assert.ok(current, s.id);
    }
  }
  return states;
}
const paths = [checkpoints(false), checkpoints(true)];
test('A complete supplemental clause keeps its own qualifier in a different domain', () => {
  const ex = {
    projectEnglish: true as const,
    messageFrames: [[[''], ['The class starts at nine.'], ['']]],
    messageDetails: [[['The museum is open.'], ['', 'on Friday']]],
  };
  const key = (s: string) => exerciseAnswerKey(ex, s);
  assert.equal(key('The museum is open on Friday. The class starts at nine.'), 'frame:0');
  assert.equal(key('The class starts at nine. The museum is open on Friday.'), 'frame:0');
  for (const text of [
    'The class starts at nine on Friday.',
    'The museum is open on Monday. The class starts at nine.',
    'The museum is open on Friday.',
    'The museum is closed. The class starts at nine.',
  ])
    assert.notEqual(key(text), 'frame:0');
});
for (const split of ['M', 'P', 'H']) {
  test('Frozen Sydney grading and decision ledger ' + split, () => {
    const selected = rows.filter((r) => r.id.startsWith(split));
    const failed: string[] = [];
    let checks = 0,
      transitions = 0,
      advanced = 0,
      blocked = 0;
    for (const r of selected) {
      const step = items.get(r.exercise)!;
      const main = r.mode === 'story+study';
      const name = r.exercise.split('-')[1];
      const skill = name === 'although' ? 'lq-hobart-risk.concede' : 'pattern.sydney.' + name;
      for (const n of main ? [0, 1] : [-1]) {
        const saved = paths[n]?.get(r.exercise);
        const before = structuredClone(saved);
        const equal = (a: unknown, b: unknown) => {
          checks++;
          assert.deepEqual(a, b, r.id);
        };
        if (main) {
          assert.ok(saved, r.id);
          equal(saved.service, r.prior === 'unknown' ? 'unknown' : 'running');
          if (r.prior === 'agreed-ferry') equal(saved.agreed, 'ferry');
          if (r.prior === 'revised-ferry') equal(saved.revised, 'ferry');
        } else equal(r.exercise.endsWith('-' + r.stage), true);
        const answer = { text: r.text };
        const result = main
          ? evaluateRisk(saved, story.chapter.riskSources!, step, answer, n === 1)
          : undefined;
        const verdict = result?.verdict ?? assessRisk(step, answer);
        const actual = [
          verdict.outcome,
          verdict.error ?? '',
          verdict.targets
            ?.map((t) => t.dimension)
            .sort()
            .join(' ') ?? '',
          main ? (result?.state?.history.at(-1)?.turn ?? 'blocked') : 'none',
        ];
        const expected = [r.outcome, r.error, r.dimensions, r.transition];
        checks += 4;
        if (actual.some((v, k) => v !== expected[k])) failed.push([r.id, n, ...actual].join('/'));
        for (const target of verdict.targets ?? []) equal(target.targetId, skill);
        if (main) {
          transitions++;
          equal(saved, before);
          if (result?.state) {
            advanced++;
            equal(result.state.history.at(-1)?.answer, r.text);
            equal(result.state.history.length, saved!.history.length + 1);
            equal(result.state.service, saved!.service);
            equal(result.state.agreed, saved!.agreed);
            equal(result.state.invitation, false);
          } else blocked++;
        }
      }
    }
    console.log({
      split,
      revision,
      texts: new Set(selected.map((r) => r.text)).size,
      pairs: selected.length,
      checks,
      transitions,
      advanced,
      blocked,
      misses: new Set(failed.map((f) => f.split('/')[0])).size,
      failed: failed.length,
    });
    assert.equal(failed.length, 0, failed.join('\n'));
  });
}
