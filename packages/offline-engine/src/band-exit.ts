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
  })
  .strict();
const grid = z.array(z.number().int().min(-1).max(2)).length(4);
const response = z
  .object({ listening: grid, information: grid, writing: z.string().max(2000) })
  .strict();
const draft = response.extend({
  token: identifier,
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
  finishedAt: z.number().int().nonnegative(),
  ratings: ratings.optional(),
  listeningScore: outcome,
  readingScore: outcome,
  interactionScore: outcome,
  explanationScore: outcome,
  writingScore: outcome,
  passed: z.boolean(),
});
export const bandExitSchema = z
  .object({ active: draft.optional(), attempts: z.array(result) })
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
}
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start') }).strict(),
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

function assessGrid(items: ExitForm['listening'], answers: number[]) {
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
const identity = (form: ExitForm) => sha256Hex(canonicalStringify(form));
function evaluate(
  current: z.infer<typeof draft>,
  form: ExitForm,
  scores?: Ratings,
): Pick<
  ExitAttempt,
  | 'listeningScore'
  | 'readingScore'
  | 'interactionScore'
  | 'explanationScore'
  | 'writingScore'
  | 'passed'
> {
  const listeningScore =
    current.playback?.mode === 'independent' &&
    current.playback.phrase === form.audio &&
    current.playback.activityId === form.id
      ? assessGrid(form.listening, current.listening)
      : 'unobserved';
  const readingScore = assessGrid(form.information, current.information);
  const interactionScore = assessPerformance(form.interaction, scores?.interaction);
  const explanationScore = assessPerformance(form.explanation, scores?.explanation);
  const writingScore = current.writing.trim()
    ? assessPerformance(form.writing, scores?.writing)
    : 'unobserved';
  const passed =
    current.sealed &&
    current.prepared &&
    [listeningScore, readingScore, interactionScore, explanationScore, writingScore].every(
      (value) => value === 'passed',
    );
  return { listeningScore, readingScore, interactionScore, explanationScore, writingScore, passed };
}
export async function bandExit(
  state: State,
  forms: ExitForm[],
  version: string,
  prepared: boolean,
  now: number,
  id: () => string,
  verify: (item: ListeningItem, proof: FormalListeningPlayback) => Promise<boolean>,
  input?: unknown,
): Promise<ExitView> {
  const status = () => {
    const pass = (item: ExitAttempt, form: ExitForm) =>
      item.version === version &&
      item.formId === form.id &&
      item.digest === identity(form) &&
      item.finishedAt >= item.startedAt &&
      item.passed &&
      evaluate(item, form, item.ratings).passed;
    const first = state.attempts.find((item) => pass(item, forms[0]));
    const due = first ? reviewDate(first.finishedAt, 2) : undefined;
    const milestone =
      !!due &&
      state.attempts.some((item) => item.startedAt >= Date.parse(due) && pass(item, forms[1]));
    return {
      prepared,
      due,
      milestone,
      next: milestone || (due && now < Date.parse(due)) ? undefined : forms[first ? 1 : 0].id,
    };
  };
  const { next } = status();
  const form = prepared ? forms.find((f) => f.id === next) : undefined;
  if (
    state.active &&
    (!form ||
      state.active.version !== version ||
      state.active.digest !== identity(form) ||
      state.active.formId !== next)
  )
    delete state.active;
  if (input !== undefined && form) {
    const op = command.parse(input);
    const current = state.active;
    if (op.action === 'start') {
      state.active ??= {
        token: id(),
        formId: form.id,
        digest: identity(form),
        version,
        prepared,
        startedAt: now,
        writing: '',
        listening: Array(4).fill(-1),
        information: Array(4).fill(-1),
        sealed: false,
      };
    } else if (current && current.token === op.token) {
      if (
        op.action === 'listened' &&
        !current.sealed &&
        op.playback.mode === 'independent' &&
        (await verify(
          { ...travelListeningItem('toronto', form.id, form.audio), attemptScope: current.token },
          op.playback,
        ))
      )
        current.playback = op.playback;
      if ((op.action === 'draft' || op.action === 'seal') && !current.sealed) {
        Object.assign(current, op.response);
        if (op.action === 'seal') current.sealed = true;
      }
      if (op.action === 'finish' && current.sealed && now >= current.startedAt) {
        const scores = op.ratings;
        state.attempts.push({
          ...current,
          finishedAt: now,
          ...(scores && { ratings: scores }),
          ...evaluate(current, form, scores),
        });
        delete state.active;
      }
    }
  }
  return { ...state, ...status() };
}
