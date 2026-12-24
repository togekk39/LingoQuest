import { z } from 'zod';
import { canonicalStringify, sha256Hex, type B2Form } from '@lingoquest/course-pack';
import { reviewDate } from './learning-evidence';
import {
  formalListeningPlaybackSchema,
  travelListeningItem,
  type FormalListeningPlayback,
  type ListeningItem,
} from './listening-playback';

export const b2Skills = ['listening', 'reading', 'writing', 'explanation', 'interaction'] as const;
export type B2Skill = (typeof b2Skills)[number];
const skill = z.enum(b2Skills);
const id = z.string().trim().min(1).max(160);
const time = z.number().int().nonnegative();
const point = z.number().int().min(0).max(3);
const observation = z
  .object({
    scores: z.tuple([point, point, point, point]),
    independent: z.literal(true),
    conditionsMet: z.boolean(),
    sample: z.string().trim().min(1).max(600),
  })
  .strict();
const review = z
  .object({
    observer: id,
    trained: z.literal(true),
    observed: z.literal(true),
    writing: observation.optional(),
    explanation: observation.optional(),
    interaction: observation.optional(),
    liveExchange: z.literal(true).optional(),
  })
  .strict();
export type B2Review = z.infer<typeof review>;
const grid = z.array(z.number().int().min(-1).max(2)).length(5);
const response = z
  .object({
    listening: grid,
    reading: grid,
    writing: z.string().max(6000),
    plan: z.string().max(1200),
  })
  .strict();
export type B2Response = z.infer<typeof response>;
const proof = z
  .object({ playback: formalListeningPlaybackSchema, binding: z.string().length(64) })
  .strict();
const draft = z
  .object({
    token: id,
    formId: id,
    digest: z.string().length(64),
    version: id,
    rubric: z.literal('b2-provisional-1'),
    startedAt: time,
    savedAt: time,
    prepared: z.literal(true),
    response,
    assisted: z.array(skill).max(5),
    recordings: z.array(proof).max(6),
    sealedAt: time.optional(),
    proposedAt: time.optional(),
    partnerAt: time.optional(),
  })
  .strict();
const result = draft.extend({
  finishedAt: time,
  review: review.optional(),
  practiced: z.array(skill).max(5),
  deletedAt: time.optional(),
  disposition: z.enum(['submitted', 'abandoned', 'retired']),
});
export const b2ExitSchema = z
  .object({ active: draft.optional(), attempts: z.array(result) })
  .strict();
type State = z.infer<typeof b2ExitSchema>;
type Draft = z.infer<typeof draft>;
type Attempt = z.infer<typeof result>;
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start') }).strict(),
  z
    .object({ action: z.literal('listened'), token: id, playback: formalListeningPlaybackSchema })
    .strict(),
  z.object({ action: z.enum(['save', 'seal']), token: id, response }).strict(),
  z.object({ action: z.enum(['assist', 'practice']), token: id, skill }).strict(),
  z.object({ action: z.enum(['proposal', 'partner', 'abandon', 'delete']), token: id }).strict(),
  z.object({ action: z.literal('finish'), token: id, review: review.optional() }).strict(),
]);
export type B2Command = z.input<typeof command>;
type Verify = (item: ListeningItem, playback: FormalListeningPlayback) => Promise<boolean>;
const digest = (x: unknown) => sha256Hex(canonicalStringify(x));
const binding = (a: Draft, p: FormalListeningPlayback) => digest([a.token, a.version, a.digest, p]);
const recording = (a: Draft, f: B2Form, i: number) => ({
  ...travelListeningItem('antarctica', f.id + '-' + i, f.audio[i]),
  attemptScope: a.token,
});
const matches = (a: Draft, form: B2Form) => a.formId === form.id && a.digest === digest(form);
const retired = (a: Draft, now: number): Attempt => ({
  ...a,
  disposition: 'retired',
  finishedAt: now,
  practiced: [],
});
function erase(a: Attempt, now: number) {
  a.deletedAt = Math.min(a.deletedAt ?? now, now);
  a.recordings = [];
  a.response = { listening: Array(5).fill(-1), reading: Array(5).fill(-1), writing: '', plan: '' };
  delete a.review;
}
function draftStage(a: Draft) {
  if (a.partnerAt !== undefined) return 3;
  if (a.proposedAt !== undefined) return 2;
  return a.sealedAt !== undefined ? 1 : 0;
}
function mergeDraft(local: Draft, restored: Draft): Draft {
  const compatible =
    local.formId === restored.formId &&
    local.digest === restored.digest &&
    local.version === restored.version &&
    local.startedAt === restored.startedAt;
  const newerResponse =
    local.sealedAt === undefined &&
    restored.sealedAt === undefined &&
    restored.savedAt > local.savedAt;
  const preferRestored = compatible && (draftStage(restored) > draftStage(local) || newerResponse);
  return {
    ...(preferRestored ? restored : local),
    assisted: [...new Set([...local.assisted, ...restored.assisted])],
  };
}
export function mergeB2History(local: State, restored: State | undefined, now: number): State {
  const attempts = new Map<string, Attempt>();
  let active: Draft | undefined;
  for (const a of [...local.attempts, ...(restored?.attempts ?? [])]) {
    const saved = attempts.get(a.token);
    if (!saved) {
      attempts.set(a.token, a);
      continue;
    }
    if (a.deletedAt !== undefined) erase(saved, a.deletedAt);
    saved.assisted = [...new Set([...saved.assisted, ...a.assisted])];
    saved.practiced = [...new Set([...saved.practiced, ...a.practiced])];
  }
  for (const a of [local.active, restored?.active]) {
    if (!a) continue;
    const closed = attempts.get(a.token);
    if (closed) {
      closed.assisted = [...new Set([...closed.assisted, ...a.assisted])];
      continue;
    }
    if ([...attempts.values()].some((b) => b.formId === a.formId || b.digest === a.digest)) {
      attempts.set(a.token, retired(a, now));
      continue;
    }
    if (!active) {
      active = a;
      continue;
    }
    if (a.token !== active.token) {
      attempts.set(a.token, retired(a, now));
      continue;
    }
    active = mergeDraft(active, a);
  }
  return { active, attempts: [...attempts.values()].sort((a, b) => a.startedAt - b.startedAt) };
}

type Status = 'pending' | 'practice' | 'met';
export function scoreB2(a: Attempt, form: B2Form, validPlayback: boolean) {
  const count = (s: 'listening' | 'reading') =>
    (s === 'listening' ? form.listening : form.information).filter(
      (q, i) => q.correct === a.response[s][i],
    ).length;
  function score(s: B2Skill): Status {
    if (
      a.disposition !== 'submitted' ||
      a.deletedAt !== undefined ||
      a.assisted.includes(s) ||
      a.sealedAt === undefined ||
      a.sealedAt < a.startedAt ||
      a.sealedAt > a.finishedAt
    )
      return 'pending';
    if (s === 'listening' || s === 'reading') {
      const grid = s === 'listening' ? form.listening : form.information;
      const choices = a.response[s];
      if (choices.includes(-1) || (s === 'listening' && !validPlayback)) return 'pending';
      return count(s) >= 4 && grid.every((q, i) => !q.critical || choices[i] === q.correct)
        ? 'met'
        : 'practice';
    }
    const rating = a.review?.[s];
    if (!rating || (s === 'writing' && !a.response.writing.trim())) return 'pending';
    if (
      s !== 'writing' &&
      (a.proposedAt === undefined || a.proposedAt < a.sealedAt || a.proposedAt > a.finishedAt)
    )
      return 'pending';
    if (
      s === 'interaction' &&
      (!a.review?.liveExchange ||
        a.partnerAt === undefined ||
        a.partnerAt < a.proposedAt! ||
        a.partnerAt > a.finishedAt)
    )
      return 'pending';
    return rating.conditionsMet && rating.scores.every((v) => v >= 2) ? 'met' : 'practice';
  }
  const skills = Object.fromEntries(b2Skills.map((s) => [s, score(s)])) as Record<B2Skill, Status>;
  return {
    skills,
    counts: { listening: count('listening'), reading: count('reading') },
    met: b2Skills.every((s) => skills[s] === 'met'),
  };
}
export async function b2Exit(
  state: State,
  forms: B2Form[],
  version: string,
  prepared: boolean,
  now: number,
  id: () => string,
  verify: Verify,
  current: Verify,
  input?: unknown,
) {
  const valid = (a: Draft) => forms.find((f) => matches(a, f));
  async function check(a: Draft, f: B2Form) {
    for (const [i, p] of a.recordings.entries()) {
      if (
        !f.audio[i] ||
        p.playback.mode !== 'independent' ||
        p.binding !== binding(a, p.playback) ||
        !(await current(recording(a, f, i), p.playback))
      )
        return false;
    }
    return true;
  }
  async function view() {
    const seen = new Set<string>();
    const results = [];
    let due: number | undefined;
    let needs: B2Skill[] = [];
    for (const [i, a] of state.attempts.entries()) {
      const f = valid(a);
      const index = f ? forms.indexOf(f) : -1;
      const fresh = ![a.token, a.formId, a.digest].some((k) => seen.has(k));
      [a.token, a.formId, a.digest].forEach((k) => seen.add(k));
      // Erasing earlier work cannot add practice requirements to an alternate already started.
      // Borrar un trabajo anterior no agrega requisitos de práctica a una versión ya iniciada.
      const previous = state.attempts[i - 1];
      const erasedAfterStart =
        previous?.deletedAt !== undefined &&
        previous.deletedAt >= a.startedAt &&
        previous.disposition === 'submitted' &&
        matches(previous, forms[0]);
      const eligible =
        f &&
        fresh &&
        (index === 0
          ? due === undefined
          : due !== undefined && a.startedAt >= due && (!needs.length || erasedAfterStart));
      const scored = scoreB2(
        eligible ? a : { ...a, disposition: 'retired' },
        f ?? forms[0],
        !!f && a.recordings.length === f.audio.length && (await check(a, f)),
      );
      results.push({ ...a, ...scored, met: scored.met && a.finishedAt <= now });
      due = Date.parse(reviewDate(a.finishedAt, 2));
      needs = b2Skills.filter((s) => scored.skills[s] !== 'met' && !a.practiced.includes(s));
    }
    const next = forms.find((f) => !seen.has(f.id) && !seen.has(digest(f)));
    const active = state.active;
    const available = prepared && !needs.length && (due === undefined || now >= due);
    return {
      active,
      prepared,
      results,
      needs,
      due,
      exhausted: !next,
      canStart: !active && !!next && available,
      met: results.some((a) => a.met),
    };
  }
  const a = state.active;
  const f = a && valid(a);
  if (
    a &&
    (!f ||
      state.attempts.some(
        (b) => b.formId === a.formId || b.digest === a.digest || b.token === a.token,
      ))
  ) {
    state.attempts.push(retired(a, now));
    delete state.active;
  } else if (a && f && !(await check(a, f))) a.recordings = [];
  if (input === undefined) return view();
  const op = command.parse(input);
  if (op.action === 'start') {
    const before = await view();
    const next = forms.find(
      (f) => !state.attempts.some((b) => b.formId === f.id || b.digest === digest(f)),
    );
    if (before.canStart && next) {
      const token = id();
      if (!state.attempts.some((b) => b.token === token))
        state.active = {
          token,
          version,
          formId: next.id,
          digest: digest(next),
          rubric: 'b2-provisional-1',
          prepared: true,
          startedAt: now,
          savedAt: now,
          assisted: [],
          recordings: [],
          response: {
            listening: Array(5).fill(-1),
            reading: Array(5).fill(-1),
            writing: '',
            plan: '',
          },
        };
    }
  } else if (op.action === 'practice') {
    const previous = state.attempts.at(-1);
    if (
      previous?.token === op.token &&
      !state.active &&
      now >= previous.finishedAt &&
      (await view()).needs.includes(op.skill)
    )
      previous.practiced.push(op.skill);
  } else if (op.action === 'delete') {
    const previous = state.attempts.find((t) => t.token === op.token);
    if (previous) erase(previous, now);
    if (a && a.token === op.token && state.active) {
      const removed = retired(a, now);
      erase(removed, now);
      state.attempts.push(removed);
      delete state.active;
    }
  } else if (a && f && state.active && a.token === op.token && now >= a.savedAt) {
    a.savedAt = now;
    if (op.action === 'assist' && !a.assisted.includes(op.skill)) a.assisted.push(op.skill);
    if (op.action === 'abandon') {
      state.attempts.push({ ...retired(a, now), disposition: 'abandoned' });
      delete state.active;
    }
    if (a.sealedAt === undefined) {
      if (op.action === 'save' || op.action === 'seal') {
        a.response = op.response;
        if (op.action === 'seal') a.sealedAt = now;
      }
      if (
        op.action === 'listened' &&
        op.playback.mode === 'independent' &&
        a.recordings.length < f.audio.length &&
        (await verify(recording(a, f, a.recordings.length), op.playback))
      )
        a.recordings.push({ playback: op.playback, binding: binding(a, op.playback) });
    } else {
      if (op.action === 'proposal') a.proposedAt ??= now;
      if (op.action === 'partner' && a.proposedAt !== undefined) a.partnerAt ??= now;
      if (op.action === 'finish') {
        state.attempts.push({
          ...a,
          review: op.review,
          practiced: [],
          finishedAt: now,
          disposition: 'submitted',
        });
        delete state.active;
      }
    }
  }
  return view();
}
export type B2View = Awaited<ReturnType<typeof b2Exit>> & { taught: number };
