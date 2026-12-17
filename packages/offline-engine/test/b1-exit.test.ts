import assert from 'node:assert/strict';
import test from 'node:test';
import { tokyoTransfer as forms } from '../../../content/source/tokyo-transfer';
import { exitFormsSchema } from '../../course-pack/src/band-exit';
import {
  bandExit,
  bandExitSchema,
  mergeExitHistory,
  type Ratings,
  type ExitCommand,
} from '../src/band-exit';

const keys = ['1201/2010', '0210/1202', '2012/1201', '0121/2012', '2010/1201', '1020/2012'];
const day = 86400000;
function session() {
  let state = bandExitSchema.parse({ attempts: [] }),
    now = day,
    seq = 0;
  const call = (op?: ExitCommand, prepared = true) =>
    bandExit(
      state,
      forms,
      'tokyo:7',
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
    assert.ok((await call({ action: 'finish', token })).active);
    state = bandExitSchema.parse(JSON.parse(JSON.stringify(state)));
    assert.equal((await start()).writing, response.writing);
    const before = structuredClone(state);
    await call({ action: 'seal', token, response });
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
