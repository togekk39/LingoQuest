import { z } from 'zod';
import { canonicalStringify, sha256Hex, type ExitForm } from '@lingoquest/course-pack';
import { reviewDate } from './learning-evidence';
import {
  formalListeningPlaybackSchema,
  travelListeningItem,
  type FormalListeningPlayback,
  type ListeningItem,
} from './listening-playback';

const identifier = z.string().min(1).max(160);
const points = z.number().int().min(0).max(2);
const rating = z
  .object({
    fulfillment: points,
    comprehensibility: points,
    control: points,
    vocabulary: points.optional(),
    organization: points,
    conditions: z.array(z.boolean()).min(2).max(6),
  })
  .strict();
const ratings = z
  .object({
    observer: z.string().trim().min(1).max(60),
    observedIndependently: z.literal(true),
    interaction: rating.optional(),
    explanation: rating.optional(),
    writing: rating.optional(),
    mediation: rating.optional(),
    liveExchange: z.literal(true).optional(),
  })
  .strict();
const grid = z.array(z.number().int().min(-1).max(2)).length(4);
const response = z
  .object({ listening: grid, information: grid, writing: z.string().max(2000) })
  .strict();
const stage = z.enum(['initial', 'delayed']);
const skills = ['listening', 'reading', 'interaction', 'explanation', 'writing'] as const;
const b1Skills = [...skills, 'mediation'] as const;
const skill = z.enum(b1Skills);
type Skill = z.infer<typeof skill>;
const draft = response.extend({
  token: identifier,
  stage: stage.optional(),
  transcriptUsed: z.literal(true).optional(),
  playbackBinding: z.string().length(64).optional(),
  version: identifier,
  formId: identifier,
  digest: z.string().regex(/^[0-9a-f]{64}$/),
  startedAt: z.number().int().nonnegative(),
  prepared: z.boolean(),
  playback: formalListeningPlaybackSchema.optional(),
  sealed: z.boolean(),
});
const outcome = z.enum(['passed', 'missed', 'unobserved']);
const result = draft.extend({
  disposition: z.enum(['completed', 'abandoned', 'retired']).optional(),
  needs: z.array(skill).max(6).optional(),
  repaired: z.array(skill).max(6).optional(),
  finishedAt: z.number().int().nonnegative(),
  ratings: ratings.optional(),
  listeningScore: outcome,
  readingScore: outcome,
  interactionScore: outcome,
  explanationScore: outcome,
  writingScore: outcome,
  mediationScore: outcome.optional(),
  passed: z.boolean(),
});
export const bandExitSchema = z
  .object({
    active: draft.optional(),
    attempts: z.array(result),
    due: z.string().datetime().optional(),
  })
  .strict();
type State = z.infer<typeof bandExitSchema>;
export type Rating = z.infer<typeof rating>;
export type Ratings = z.infer<typeof ratings>;
export type ExitResponse = z.infer<typeof response>;
export type ExitAttempt = z.infer<typeof result>;
export interface ExitView extends State {
  prepared: boolean;
  due?: string;
  milestone: boolean;
  next?: string;
  stage: z.infer<typeof stage>;
  exhausted: boolean;
  credited: string[];
  remediation?: { token: string; skills: Skill[] };
}
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('transcript'), token: identifier }).strict(),
  z.object({ action: z.literal('start') }).strict(),
  z.object({ action: z.literal('abandon'), token: identifier }).strict(),
  z.object({ action: z.literal('remediate'), token: identifier, skill }).strict(),
  z
    .object({
      action: z.literal('listened'),
      token: identifier,
      playback: formalListeningPlaybackSchema,
    })
    .strict(),
  z.object({ action: z.enum(['draft', 'seal']), token: identifier, response }).strict(),
  z
    .object({ action: z.literal('finish'), token: identifier, ratings: ratings.optional() })
    .strict(),
]);
export type ExitCommand = z.input<typeof command>;

export function assessGrid(items: ExitForm['listening'], answers: number[]) {
  if (answers.includes(-1)) return 'unobserved';
  const correct = items.filter((entry, i) => entry.correct === answers[i]);
  return correct.length >= 3 &&
    items.every((item, i) => !item.critical || answers[i] === item.correct)
    ? 'passed'
    : 'missed';
}
export function assessPerformance(task: ExitForm['interaction'], score?: Rating) {
  if (!score || score.conditions.length !== task.conditions.length) return 'unobserved';
  return score.fulfillment === 2 &&
    score.comprehensibility >= 1 &&
    score.control >= 1 &&
    score.organization >= 1 &&
    score.conditions.every(Boolean)
    ? 'passed'
    : 'missed';
}
// Stage is routing metadata. Keep the identity of published tasks across bank upgrades.
// La etapa determina la ruta. Conserva la identidad de tareas publicadas al ampliar el banco.
function identity({ stage: _stage, ...task }: ExitForm) {
  return sha256Hex(canonicalStringify(task));
}
const phase = (form: ExitForm) =>
  form.stage ?? (form.id === 'toronto-exit-library' ? 'initial' : 'delayed');
type Draft = z.infer<typeof draft>;
function binding({ token, version, digest, playback }: Draft) {
  return sha256Hex(canonicalStringify({ token, version, digest, playback }));
}
function evaluate(current: Draft, form: ExitForm, scores?: Ratings) {
  const listeningScore =
    !current.transcriptUsed &&
    current.playback?.mode === 'independent' &&
    current.playbackBinding === binding(current) &&
    current.playback.phrase === form.audio &&
    current.playback.activityId === form.id
      ? assessGrid(form.listening, current.listening)
      : 'unobserved';
  const readingScore = assessGrid(form.information, current.information);
  const performance = (task: ExitForm['interaction'], score?: Rating) => {
    if (form.mediation && score?.vocabulary === undefined) return 'unobserved';
    const outcome = assessPerformance(task, score);
    return outcome === 'passed' && form.mediation && score?.vocabulary === 0 ? 'missed' : outcome;
  };
  const interactionScore =
    form.mediation && !scores?.liveExchange
      ? 'unobserved'
      : performance(form.interaction, scores?.interaction);
  const explanationScore = performance(form.explanation, scores?.explanation);
  const writingScore = current.writing.trim()
    ? performance(form.writing, scores?.writing)
    : 'unobserved';
  const mediationScore: z.infer<typeof outcome> =
    form.mediation && current.writing.trim()
      ? performance(form.mediation, scores?.mediation)
      : 'unobserved';
  const results = {
    ...(form.mediation && { mediationScore }),
    listeningScore,
    readingScore,
    interactionScore,
    explanationScore,
    writingScore,
  } as const;
  const needs = (form.mediation ? b1Skills : skills).filter(
    (key) => results[`${key}Score`] !== 'passed',
  );
  return { ...results, needs, passed: current.sealed && current.prepared && needs.length === 0 };
}
function close(current: Draft, now: number, disposition: 'abandoned' | 'retired'): ExitAttempt {
  return {
    ...current,
    disposition,
    finishedAt: now,
    passed: false,
    needs: [],
    listeningScore: 'unobserved',
    readingScore: 'unobserved',
    interactionScore: 'unobserved',
    explanationScore: 'unobserved',
    writingScore: 'unobserved',
  };
}

// Terminal records outrank stale drafts. Different live drafts also count as exposures.
// Los cierres prevalecen sobre borradores anteriores. Otros borradores también cuentan como exposición.
export function mergeExitHistory(local: State, restored: State | undefined, now: number): State {
  const entries = new Map<string, ExitAttempt>();
  const key = (a: Draft) => JSON.stringify([a.token, a.formId, a.startedAt]);
  for (const entry of [...local.attempts, ...(restored?.attempts ?? [])]) {
    const known = entries.get(key(entry));
    if (!known) entries.set(key(entry), entry);
    else {
      if (entry.transcriptUsed) known.transcriptUsed = true;
      if (entry.repaired)
        known.repaired = [...new Set([...(known.repaired ?? []), ...entry.repaired])];
    }
  }
  let active: Draft | undefined;
  for (const a of [local.active, restored?.active]) {
    if (!a) continue;
    const terminal = entries.get(key(a));
    if (terminal) {
      if (a.transcriptUsed) terminal.transcriptUsed = true;
      continue;
    }
    if (!active) active = a;
    else if (key(active) !== key(a)) entries.set(key(a), close(a, now, 'retired'));
    else {
      const assisted = a.transcriptUsed || active.transcriptUsed;
      if (a.sealed && !active.sealed) active = a;
      if (assisted) active.transcriptUsed = true;
    }
  }
  if (
    active &&
    [...entries.values()].some(
      (a) =>
        a.formId === active?.formId || a.digest === active?.digest || a.token === active?.token,
    )
  ) {
    entries.set(key(active), close(active, now, 'retired'));
    active = undefined;
  }
  return {
    attempts: [...entries.values()].sort((a, b) => a.startedAt - b.startedAt),
    active,
    due: local.due ?? restored?.due,
  };
}

export async function bandExit(
  state: State,
  forms: ExitForm[],
  version: string,
  prepared: boolean,
  now: number,
  id: () => string,
  verify: (item: ListeningItem, proof: FormalListeningPlayback) => Promise<boolean>,
  currentRecording: (item: ListeningItem, proof: FormalListeningPlayback) => Promise<boolean>,
  input?: unknown,
): Promise<ExitView> {
  const chapterId = version.split(':')[0];
  const bank = forms.map((form) => ({ form, digest: identity(form), stage: phase(form) }));
  const item = (form: ExitForm, attempt: Draft) => ({
    ...travelListeningItem(chapterId, form.id, form.audio),
    attemptScope: attempt.token,
  });
  const compatible = (a: Draft) =>
    a.version === version ||
    (version === 'tokyo:8' && a.version === 'tokyo:7') ||
    (version === 'toronto:8' &&
      a.version === 'toronto:7' &&
      ['toronto-exit-library', 'toronto-exit-bikes'].includes(a.formId));
  const matches = (a: Draft) =>
    bank.find(
      (b) =>
        b.form.id === a.formId &&
        b.digest === a.digest &&
        (!a.stage || a.stage === b.stage) &&
        compatible(a),
    );
  async function checked(a: Draft, form: ExitForm) {
    if (!a.playback || a.playback.mode !== 'independent') return false;
    const expected = item(form, a);
    if (
      a.playbackBinding === undefined &&
      a.version === 'toronto:7' &&
      (await verify(expected, a.playback))
    )
      a.playbackBinding = binding(a);
    if (a.playbackBinding !== binding(a)) return false;
    if (await currentRecording(expected, a.playback)) return true;
    // Voice 4 carries the same recordings. Only recheck a bound Core 7 proof against its successor.
    // Voz 4 conserva las grabaciones. Solo se coteja una prueba vinculada del núcleo 7 con su sucesora.
    return (
      version === 'tokyo:8' &&
      a.version === 'tokyo:7' &&
      a.playback.revision === 3 &&
      currentRecording(expected, { ...a.playback, revision: 4 })
    );
  }
  const inspect = async (): Promise<Omit<ExitView, 'attempts' | 'active'>> => {
    const seenIds = new Set<string>(),
      seenDigests = new Set<string>(),
      tokens = new Set<string>();
    const credited: string[] = [];
    let due: string | undefined;
    let remediation: ExitView['remediation'];
    for (const attempt of state.attempts) {
      const entry = matches(attempt);
      const fresh =
        !seenIds.has(attempt.formId) &&
        !seenDigests.has(attempt.digest) &&
        !tokens.has(attempt.token);
      seenIds.add(attempt.formId);
      seenDigests.add(attempt.digest);
      tokens.add(attempt.token);
      if (!entry) continue;
      attempt.stage ??= entry.stage;
      attempt.disposition ??= 'completed';
      if (
        !fresh ||
        attempt.disposition !== 'completed' ||
        credited.length === 2 ||
        entry.stage !== (due ? 'delayed' : 'initial') ||
        (due && attempt.startedAt < Date.parse(due))
      )
        continue;
      const hasProof = await checked(attempt, entry.form);
      const scores = evaluate(attempt, entry.form, attempt.ratings);
      if (
        attempt.passed &&
        attempt.finishedAt >= attempt.startedAt &&
        attempt.finishedAt <= now &&
        (entry.form.mediation ? b1Skills : skills).every(
          (s) => attempt[`${s}Score`] === 'passed',
        ) &&
        hasProof &&
        scores.passed
      ) {
        credited.push(attempt.token);
        due ??= reviewDate(attempt.finishedAt, 2);
        remediation = undefined;
      } else if (!attempt.passed) {
        attempt.needs = scores.needs;
        const remaining = attempt.needs.filter((s) => !attempt.repaired?.includes(s));
        if (remaining.length) remediation = { token: attempt.token, skills: remaining };
      }
    }
    const stage = due ? ('delayed' as const) : ('initial' as const);
    const milestone = credited.length === 2;
    const fresh = bank.filter(
      (b) => b.stage === stage && !seenIds.has(b.form.id) && !seenDigests.has(b.digest),
    );
    const active = state.active;
    if (active) {
      const entry = matches(active);
      if (
        !entry ||
        !fresh.includes(entry) ||
        tokens.has(active.token) ||
        milestone ||
        remediation ||
        (due && active.startedAt < Date.parse(due))
      ) {
        state.attempts.push(close(active, now, 'retired'));
        delete state.active;
        return inspect();
      }
      active.stage ??= entry.stage;
      if (active.playback && !(await checked(active, entry.form))) {
        delete active.playback;
        delete active.playbackBinding;
      }
    }
    state.due = due;
    const exhausted = !milestone && !fresh.length;
    const next =
      milestone || remediation || (due && now < Date.parse(due))
        ? undefined
        : (active?.formId ?? fresh[0]?.form.id);
    return { prepared, stage, credited, due, milestone, next, remediation, exhausted };
  };
  const before = await inspect();
  if (input === undefined) return { ...state, ...before };
  const op = command.parse(input);
  const current = state.active;
  if (op.action === 'remediate') {
    const pending = before.remediation;
    if (pending?.token === op.token && pending.skills.includes(op.skill)) {
      const record = state.attempts.find((a) => a.token === op.token)!;
      (record.repaired ??= []).push(op.skill);
    }
  } else if (op.action === 'start') {
    const entry = bank.find((b) => b.form.id === before.next);
    if (prepared && !current && entry) {
      const token = id();
      if (!state.attempts.some((a) => a.token === token))
        state.active = {
          token,
          formId: entry.form.id,
          stage: entry.stage,
          digest: entry.digest,
          version,
          prepared,
          startedAt: now,
          writing: '',
          listening: Array(4).fill(-1),
          information: Array(4).fill(-1),
          sealed: false,
        };
    }
  } else if (current && current.token === op.token) {
    const form = matches(current)!.form;
    if (op.action === 'transcript' && form.mediation && !current.sealed)
      current.transcriptUsed = true;
    if (op.action === 'abandon') {
      state.attempts.push(close(current, now, 'abandoned'));
      delete state.active;
    }
    if (
      op.action === 'listened' &&
      !current.sealed &&
      op.playback.mode === 'independent' &&
      (await verify(item(form, current), op.playback))
    ) {
      current.playback = op.playback;
      current.playbackBinding = binding(current);
    }
    if ((op.action === 'draft' || op.action === 'seal') && !current.sealed) {
      Object.assign(current, op.response);
      if (op.action === 'seal') current.sealed = true;
    }
    if (op.action === 'finish' && current.sealed && now >= current.startedAt) {
      const scores = op.ratings;
      state.attempts.push({
        ...current,
        finishedAt: now,
        disposition: 'completed',
        ...(scores && { ratings: scores }),
        ...evaluate(current, form, scores),
      });
      delete state.active;
    }
  }
  return { ...state, ...(await inspect()) };
}
