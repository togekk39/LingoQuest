import assert from 'node:assert/strict';
import test from 'node:test';
import { tokyoTransfer as forms } from '../../../content/source/tokyo-transfer';
import { exitFormsSchema } from '../../course-pack/src/band-exit';
import {
  bandExit,
  assessGrid,
  bandExitSchema,
  mergeExitHistory,
  type Ratings,
  type ExitCommand,
} from '../src/band-exit';

const keys = ['1201/2010', '0210/1202', '2012/1201', '0121/2012', '2010/1201', '1020/2012'];
const day = 86400000;
function session(upgradeAt?: 'draft' | 'seal') {
  let version = 'tokyo:7';
  let state = bandExitSchema.parse({ attempts: [] }),
    now = day,
    seq = 0;
  const call = (op?: ExitCommand, prepared = true) =>
    bandExit(
      state,
      forms,
      version,
      prepared,
      now,
      () => 'trial-' + ++seq,
      async (item, proof) =>
        proof.runId === item.attemptScope &&
        proof.digest === 'a'.repeat(64) &&
        proof.activityId === item.activityId &&
        proof.phrase === item.phrase,
      async (item, proof) => proof.runId === item.attemptScope && proof.digest === 'a'.repeat(64),
      op,
    );
  const start = async () => (await call({ action: 'start' })).active!;
  async function submit(
    n: number,
    mode: 'complete' | 'self' | 'missing' | 'supported' | 'critical' = 'complete',
  ) {
    const form = forms[n],
      { token, formId } = await start();
    assert.equal(formId, form.id);
    const playback = {
      chapterId: 'tokyo',
      activityId: form.id,
      assetId: 'voice',
      digest: 'a'.repeat(64),
      revision: 3,
      runId: token,
      phrase: form.audio,
      rate: 1,
      mode: 'independent',
    } as const;
    for (const wrong of [
      { runId: 'other' },
      { mode: 'supported' as const },
      { phrase: 'new' },
      { digest: 'f'.repeat(64) },
    ])
      assert.equal(
        (await call({ action: 'listened', token, playback: { ...playback, ...wrong } })).active
          ?.playback,
        undefined,
      );
    if (mode === 'supported') await call({ action: 'transcript', token });
    await call({ action: 'listened', token, playback });
    const [listening, information] = keys[n].split('/').map((x) => x.split('').map(Number));
    if (mode === 'critical') listening[0] = (listening[0] + 1) % 3;
    const response = {
      listening,
      information,
      writing: 'Here is our update.\n\nPlease call before you leave.',
    };
    await call({ action: 'draft', token, response });
    if (upgradeAt === 'draft') version = 'tokyo:8';
    assert.ok((await call({ action: 'finish', token })).active);
    state = bandExitSchema.parse(JSON.parse(JSON.stringify(state)));
    assert.equal((await start()).writing, response.writing);
    const before = structuredClone(state);
    await call({ action: 'seal', token, response });
    if (upgradeAt === 'seal') version = 'tokyo:8';
    state = mergeExitHistory(state, before, now);
    assert.equal(
      (await call({ action: 'draft', token, response: { ...response, writing: 'changed' } })).active
        ?.writing,
      response.writing,
    );
    const rating = (task: typeof form.writing) => ({
      fulfillment: 2,
      comprehensibility: 2,
      control: 1,
      organization: 1,
      vocabulary: 2,
      conditions: task.conditions.map(() => true),
    });
    const ratings: Ratings = {
      observer: 'simulated',
      observedIndependently: true,
      liveExchange: true,
      interaction: rating(form.interaction),
      writing: rating(form.writing),
      explanation: rating(form.explanation),
      mediation: rating(form.mediation!),
    };
    if (mode === 'missing') {
      delete ratings.liveExchange;
      ratings.mediation!.conditions = [];
      await assert.rejects(call({ action: 'finish', token, ratings }));
      ratings.mediation!.conditions = [true, true];
    }
    await call({ action: 'finish', token, ratings: mode === 'self' ? undefined : ratings });
    state = mergeExitHistory(state, before, now);
    return call({ action: 'finish', token, ratings });
  }
  async function repair() {
    const pending = (await call()).remediation!;
    for (const skill of pending.skills)
      await call({ action: 'remediate', token: pending.token, skill });
  }
  return {
    call,
    start,
    submit,
    repair,
    at: (date: number) => (now = date),
    upgrade: () => {
      version = 'tokyo:8';
    },
    snapshot: () => structuredClone(state),
    restore: (data: typeof state) => {
      state = mergeExitHistory(state, data, now);
    },
    reload: () => {
      state = bandExitSchema.parse(JSON.parse(JSON.stringify(state)));
      state = mergeExitHistory(state, structuredClone(state), now);
    },
  };
}
test('B1 protected keys, distinct sources and mediation', () => {
  exitFormsSchema.parse(forms);
  for (const [i, f] of forms.entries()) {
    assert.equal(f.stage, i < 3 ? 'initial' : 'delayed');
    assert.equal(
      [f.listening, f.information].map((grid) => grid.map((q) => q.correct).join('')).join('/'),
      keys[i],
    );
    assert.ok(f.mediation);
  }
  assert.equal(exitFormsSchema.safeParse(forms.slice(1)).success, false);
  assert.equal(
    exitFormsSchema.safeParse(forms.map((f, i) => (i ? f : { ...f, mediation: undefined })))
      .success,
    false,
  );
});
test('B1 observation gaps, assisted listening, remediation and initial exhaustion', async () => {
  const d = session();
  assert.equal((await d.call({ action: 'start' }, false)).active, undefined);
  const first = await d.submit(0, 'self');
  assert.deepEqual(first.remediation?.skills, [
    'interaction',
    'explanation',
    'writing',
    'mediation',
  ]);
  assert.equal(first.next, undefined);
  await d.repair();
  assert.deepEqual((await d.submit(1, 'supported')).remediation?.skills, ['listening']);
  d.reload();
  await d.repair();
  const end = await d.submit(2, 'missing');
  assert.deepEqual(end.remediation?.skills, ['interaction', 'mediation']);
  assert.equal(end.exhausted, true);
  assert.deepEqual(end.credited, []);
  assert.equal(end.attempts.length, 3);
});
test('B1 first exposure survives abandonment and delayed failure, clock and restore boundaries', async () => {
  const d = session();
  const { token } = await d.start();
  d.reload();
  assert.equal((await d.start()).token, token);
  await d.call({ action: 'abandon', token });
  const initial = await d.submit(1);
  assert.equal(initial.next, undefined);
  assert.equal(initial.due, new Date(8 * day).toISOString());
  d.at(day - 1);
  assert.deepEqual((await d.call()).credited, []);
  d.at(8 * day - 1);
  d.reload();
  assert.equal(await d.start(), undefined);
  d.at(8 * day);
  assert.equal((await d.call()).next, forms[3].id);
  d.at(8 * day + 1);
  d.reload();
  const fail = await d.submit(3, 'critical');
  assert.deepEqual(fail.credited, initial.credited);
  assert.deepEqual(fail.remediation?.skills, ['listening']);
  await d.repair();
  d.reload();
  assert.equal((await d.submit(4)).milestone, true);
  d.reload();
  assert.equal((await d.call()).credited.length, 2);
  assert.equal(await d.start(), undefined);
});

test('Six B1 grids keep the essential constraints even at three of four', () => {
  const critical = ['1110/0111', '1101/0111', '1110/0111', '1110/0111', '1011/0111', '1110/1111'];
  for (const [i, f] of forms.entries())
    for (const [j, grid] of [f.listening, f.information].entries()) {
      const flags = critical[i].split('/')[j];
      const solution = keys[i].split('/')[j].split('').map(Number);
      assert.equal(assessGrid(grid, solution), 'passed');
      for (let q = 0; q < 4; q++) {
        const answers = [...solution];
        answers[q] = -1;
        assert.equal(assessGrid(grid, answers), 'unobserved');
        for (const wrong of [0, 1, 2].filter((x) => x !== solution[q])) {
          answers[q] = wrong;
          assert.equal(
            assessGrid(grid, answers),
            flags[q] === '1' ? 'missed' : 'passed',
            f.id + ' ' + q,
          );
        }
      }
    }
});
test('Transcript use cannot be rolled back by importing a copy of the same attempt', async () => {
  const d = session();
  const { token } = await d.start();
  const clean = d.snapshot();
  await d.call({ action: 'transcript', token });
  const assisted = d.snapshot();
  d.restore(clean);
  d.reload();
  assert.equal((await d.call()).active?.transcriptUsed, true);
  const other = session();
  const complete = await other.submit(0);
  assert.equal(complete.credited.length, 1);
  other.restore(assisted);
  other.restore(assisted);
  assert.deepEqual((await other.call()).credited, []);
  assert.equal((await other.call()).active, undefined);
  assert.equal((await other.call()).next, forms[1].id);
});
test('Delayed bank exhaustion leaves the first recorded success intact', async () => {
  const d = session();
  const initial = await d.submit(0);
  d.at(8 * day);
  for (const i of [3, 4, 5]) {
    const failed = await d.submit(i, 'critical');
    assert.deepEqual(failed.credited, initial.credited);
    assert.equal(failed.milestone, false);
    await d.repair();
    d.reload();
  }
  assert.equal((await d.call()).exhausted, true);
  assert.equal(await d.start(), undefined);
});

for (const phase of ['draft', 'seal', 'finished'] as const)
  test('Tokyo 7 to 8 retains B1 after ' + phase, async () => {
    const d = session(phase === 'finished' ? undefined : phase);
    const { token } = await d.start();
    await d.call({ action: 'abandon', token });
    const result = await d.submit(1);
    assert.equal(result.attempts[1].formId, forms[1].id);
    assert.deepEqual(result.credited, [result.attempts[1].token]);
    const snapshot = d.snapshot();
    d.upgrade();
    for (let i = 0; i < 2; i++) {
      d.reload();
      d.restore(snapshot);
      const saved = await d.call();
      assert.equal(saved.attempts.length, 2);
      assert.deepEqual(saved.credited, result.credited);
      assert.equal(saved.due, new Date(8 * day).toISOString());
    }
    d.at(8 * day);
    assert.equal((await d.start()).formId, forms[3].id);
  });
