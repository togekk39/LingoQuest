import { listeningPlaybackSchema } from './listening-playback';
import {
  answerOutcomeSchema,
  learningErrorSchema,
  normalizeAnswerText,
  type LearningError,
} from '@lingoquest/contracts';
import { z } from 'zod';
import { canonicalLearningId } from './learning-registry';
import { revisedHongKongReview, supersededHongKongReview } from './hong-kong-review-revision';

const dayMs = 86_400_000;
const reviewIntervals = [1, 3, 7, 14, 30];
export const reviewDate = (timestamp: number, interval: number) =>
  new Date(timestamp + reviewIntervals[interval] * dayMs).toISOString();
const identifier = z.string().min(1).max(250);
export const unifiedLearningDimensions = [
  'listening',
  'reading',
  'writing',
  'speaking',
  'vocabulary_recall',
  'vocabulary_recognition',
  'grammar_understanding',
  'grammar_production',
] as const;
const dimensionSchema = z.enum(unifiedLearningDimensions);
const sourceSchema = z.enum([
  'story',
  'study',
  'review',
  'remediation',
  'placement',
  'challenge',
  'speech',
]);
const aidSchema = z.enum([
  'hint',
  'translation',
  'transcript',
  'answer_shown',
  'guided',
  'starter',
  'retry',
]);
const activitySchema = z.enum([
  'introduced',
  'answer',
  'speaking_practice',
  'speech_transcript',
  'recording',
]);
const formatSchema = z.enum([
  'single_choice',
  'meaning',
  'matching',
  'cloze',
  'reorder',
  'correction',
  'short_text',
  'instruction',
  'dialogue',
  'speaking',
]);
const targetSchema = z.object({ targetId: identifier, dimension: dimensionSchema }).strict();
const teachingReferenceSchema = z.object({ id: identifier, form: identifier.optional() }).strict();
const timestamp = z.number().int().min(0).max(8_639_997_408_000_000);
export const learningEvidenceSchema = z
  .object({
    id: identifier,
    source: sourceSchema,
    materialId: identifier,
    exerciseId: identifier,
    materialVersion: identifier,
    timestamp,
    modelShownAt: timestamp.optional(),
    modelShownDigest: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
    contextId: identifier,
    practiceKey: identifier.optional(),
    format: formatSchema,
    activity: activitySchema,
    outcome: answerOutcomeSchema.optional(),
    languageOutcome: answerOutcomeSchema.optional(),
    identityMismatch: z.literal(true).optional(),
    aids: z.array(aidSchema).max(aidSchema.options.length),
    retry: z.boolean(),
    independent: z.boolean(),
    targets: z.array(targetSchema).max(100),
    teaches: z.array(teachingReferenceSchema).max(100).optional(),
    previousIdentity: z
      .object({
        targets: z.array(targetSchema).max(100),
        error: learningErrorSchema.optional(),
        errors: z.array(learningErrorSchema).max(learningErrorSchema.options.length).optional(),
        languageOutcome: answerOutcomeSchema.optional(),
        independent: z.boolean().optional(),
        aids: z.array(aidSchema).max(aidSchema.options.length).optional(),
        teaches: z.array(teachingReferenceSchema).max(100).optional(),
      })
      .strict()
      .optional(),
    error: learningErrorSchema.optional(),
    errors: z.array(learningErrorSchema).max(learningErrorSchema.options.length).optional(),
    remediates: z.array(learningErrorSchema).max(learningErrorSchema.options.length).optional(),
    transfer: z.boolean().optional(),
    listening: listeningPlaybackSchema.optional(),
    assistedListening: z.literal(true).optional(),
    listeningPrompt: z.string().min(1).max(3000).optional(),
  })
  .strict()
  .refine((event) => event.activity !== 'answer' || event.outcome !== undefined);

export const legacyLearningScheduleSchema = targetSchema
  .extend({
    nextReviewAt: z.string().datetime(),
    lastPracticedAt: z.string().datetime().optional(),
  })
  .strict();
export const unifiedLearningSchema = z
  .object({
    evidence: z.array(learningEvidenceSchema),
    legacySchedules: z.array(legacyLearningScheduleSchema),
  })
  .strict();

export type UnifiedLearningDimension = z.infer<typeof dimensionSchema>;
export type UnifiedLearningSource = z.infer<typeof sourceSchema>;
export type UnifiedLearningAid = z.infer<typeof aidSchema>;
export type UnifiedEvidenceTarget = z.infer<typeof targetSchema>;
export type LearningEvidence = z.infer<typeof learningEvidenceSchema>;
export type LegacyLearningSchedule = z.infer<typeof legacyLearningScheduleSchema>;
export type UnifiedLearningState = z.infer<typeof unifiedLearningSchema>;

export const unifiedMasteryStates = [
  'not_introduced',
  'introduced',
  'guided_practice',
  'independent_performance',
  'demonstrated',
] as const;
export type UnifiedMasteryState = (typeof unifiedMasteryStates)[number];
type VerificationState = 'unverified' | 'verified';

export interface RemediationSupport {
  exerciseId: string;
  contextId: string;
  timestamp: number;
  failedExerciseId?: string;
}

export interface ListeningConfirmationOrigin {
  exerciseId: string;
  contextId: string;
  phrase?: string;
  assetId?: string;
  digest?: string;
  historical?: true;
}

export interface UnifiedMastery extends UnifiedEvidenceTarget {
  state: UnifiedMasteryState;
  retention: VerificationState;
  transfer: VerificationState;
  needsReview: boolean;
  nextReviewAt?: string;
  lastPracticedAt?: string;
  lastIndependentAt?: string;
  lastDelayedSuccessAt?: string;
  lastTransferSuccessAt?: string;
  independentSuccesses: number;
  assistedSuccesses: number;
  assistedListeningSuccesses: number;
  communicationSuccesses: number;
  incorrectAttempts: number;
  delayedSuccesses: number;
  transferSuccesses: number;
  pendingErrors: LearningError[];
  remediationSupport: Partial<Record<LearningError, RemediationSupport>>;
  pendingListeningConfirmation?: ListeningConfirmationOrigin[];
  errorCounts: Partial<Record<LearningError, number>>;
  legacy: boolean;
}

export type UnifiedReviewCandidate = {
  exerciseId: string;
  contextId: string;
  targets: UnifiedEvidenceTarget[];
  guided?: boolean;
  listeningText?: string;
  listeningAssetId?: string;
  listeningDigest?: string;
  errors?: LearningError[];
  remediates?: LearningError[];
};

export function emptyUnifiedLearning(): UnifiedLearningState {
  return { evidence: [], legacySchedules: [] };
}

export function unifiedMasteryKey({ targetId, dimension }: UnifiedEvidenceTarget) {
  return `${dimension}:${canonicalLearningId(targetId)}`;
}

export function masteryAtLeast(state: UnifiedMasteryState, minimum: UnifiedMasteryState) {
  return unifiedMasteryStates.indexOf(state) >= unifiedMasteryStates.indexOf(minimum);
}

function compareEvents(a: LearningEvidence, b: LearningEvidence) {
  return a.timestamp - b.timestamp;
}

export function learningEvidenceOutcome(event: LearningEvidence) {
  return event.languageOutcome ?? event.outcome;
}

function usedListeningSupport(event: LearningEvidence) {
  return event.assistedListening || event.listening?.mode === 'supported';
}

export function isListeningConfirmationCandidate(
  candidate: Pick<
    UnifiedReviewCandidate,
    'guided' | 'exerciseId' | 'contextId' | 'listeningText' | 'listeningAssetId' | 'listeningDigest'
  >,
  pending: readonly ListeningConfirmationOrigin[],
) {
  const { exerciseId, contextId, listeningText, listeningAssetId, listeningDigest } = candidate;
  return (
    !candidate.guided &&
    !!listeningText &&
    !!listeningAssetId &&
    !!listeningDigest &&
    pending.every(
      (origin) =>
        exerciseId !== origin.exerciseId &&
        contextId !== origin.contextId &&
        !!origin.phrase &&
        normalizeAnswerText(listeningText) !== normalizeAnswerText(origin.phrase) &&
        listeningAssetId !== origin.assetId &&
        listeningDigest !== origin.digest,
    )
  );
}

function recordListeningSupport(mastery: UnifiedMastery, event: LearningEvidence) {
  if (
    mastery.dimension !== 'listening' ||
    event.outcome !== 'target' ||
    learningEvidenceOutcome(event) !== 'target' ||
    event.identityMismatch ||
    !usedListeningSupport(event)
  )
    return;
  const pending = mastery.pendingListeningConfirmation;
  const playback = event.listening;
  mastery.assistedListeningSuccesses++;
  const origin = {
    exerciseId: event.exerciseId,
    contextId: event.contextId,
    phrase: playback?.phrase ?? event.listeningPrompt,
    assetId: playback?.assetId,
    digest: playback?.digest,
    ...(!event.assistedListening &&
      !playback?.chapterId &&
      !playback?.digest && { historical: true as const }),
  };
  if (!pending) mastery.pendingListeningConfirmation = [origin];
  else if (
    !pending.some(
      (entry) =>
        entry.exerciseId === origin.exerciseId &&
        entry.contextId === origin.contextId &&
        entry.phrase === origin.phrase &&
        entry.assetId === origin.assetId &&
        entry.digest === origin.digest &&
        entry.historical === origin.historical,
    )
  )
    pending.push(origin);
}

export function changedHomeQuestion(exerciseId: string) {
  return exerciseId === 'travel_bus_the_park' || exerciseId === 'travel_review_item_owner_read';
}

function canCountIndependently(event: LearningEvidence) {
  // Preserve past attempts without using the old noun/color choices to prove grammar or ownership.
  // Conserva los intentos sin usar la elección anterior de lugar o color para probar gramática o posesión.
  if (event.materialVersion === 'home:13' && changedHomeQuestion(event.exerciseId)) return false;
  return (
    event.independent &&
    event.activity === 'answer' &&
    event.format !== 'speaking' &&
    event.format !== 'dialogue' &&
    event.format !== 'instruction' &&
    event.format !== 'reorder' &&
    !event.retry &&
    !usedListeningSupport(event) &&
    event.aids.length === 0 &&
    learningEvidenceOutcome(event) !== 'ungradable'
  );
}

export function gradableReviewAnswer(event: LearningEvidence, currentVersion?: string) {
  const retired = supersededHongKongReview(event.exerciseId, event.materialVersion);
  return (
    event.source !== 'placement' &&
    event.activity === 'answer' &&
    learningEvidenceOutcome(event) !== 'ungradable' &&
    !(
      retired &&
      // Core 22 kept the same prompts. Genuine attempts still count for freshness.
      // El núcleo 22 conservó las consignas. Los intentos reales siguen contando como recientes.
      (event.previousIdentity ||
        (event.materialVersion === 'new-york:20' &&
          revisedHongKongReview(event.exerciseId, currentVersion)))
    )
  );
}

export function recentReviewExposure(
  event: LearningEvidence,
  now: number,
  currentVersion?: string,
) {
  return (
    (gradableReviewAnswer(event, currentVersion) &&
      event.timestamp <= now &&
      now - event.timestamp < dayMs) ||
    (event.modelShownAt !== undefined &&
      event.modelShownAt <= now &&
      now - event.modelShownAt < dayMs)
  );
}

export function hasRecentGradableAnswer(
  state: UnifiedLearningState,
  exerciseId: string,
  now: number,
  currentVersion?: string,
) {
  return state.evidence.some(
    (event) => event.exerciseId === exerciseId && recentReviewExposure(event, now, currentVersion),
  );
}

// Core 20 cannot prove after, whether or a reason in these tasks. Keep the original receipt.
// Estas tareas del núcleo 20 no prueban after, whether ni una razón. Se conserva el registro original.
export function projectIstanbulEvidence(event: LearningEvidence): LearningEvidence {
  if (event.materialVersion !== 'rome:20' || event.activity !== 'answer' || event.previousIdentity)
    return event;
  const task = event.exerciseId.replace(/-(guided|confirm|later)$/, '');
  const invalid =
    task === 'istanbul-account'
      ? 'account'
      : task === 'istanbul-details-here' || task === 'istanbul-details-nearby'
        ? 'ask'
        : task === 'istanbul-request' || task === 'istanbul-complaint'
          ? 'could'
          : undefined;
  if (!invalid) return event;
  const targets = event.targets.filter(
    (t) => t.dimension !== 'grammar_production' || t.targetId !== 'pattern.istanbul.' + invalid,
  );
  if (targets.length === event.targets.length) return event;
  const { error, errors, languageOutcome, teaches } = event;
  return {
    ...event,
    previousIdentity: { targets: event.targets, error, errors, languageOutcome, teaches },
    targets,
  };
}

export function recordUnifiedEvidence(state: UnifiedLearningState, input: LearningEvidence) {
  if (state.evidence.some(({ id }) => id === input.id)) return false;
  const event = projectIstanbulEvidence(learningEvidenceSchema.parse(input));
  const targets = [
    ...new Map(event.targets.map((target) => [unifiedMasteryKey(target), target])).values(),
  ].map(({ targetId, dimension }) => ({ targetId: canonicalLearningId(targetId), dimension }));
  const aids = new Set(event.aids);
  const assistedListening = usedListeningSupport(event);
  if (assistedListening) aids.add('guided');
  if (event.format === 'reorder' || event.activity === 'speech_transcript') aids.add('guided');
  if (event.retry) aids.add('retry');
  if (
    event.activity === 'answer' &&
    event.source !== 'placement' &&
    (event.practiceKey
      ? state.evidence.some(
          (prior) =>
            prior.exerciseId === event.exerciseId &&
            prior.practiceKey === event.practiceKey &&
            prior.activity === 'answer' &&
            learningEvidenceOutcome(prior) === 'target',
        )
      : hasRecentGradableAnswer(state, event.exerciseId, event.timestamp, event.materialVersion))
  )
    aids.add('answer_shown');
  state.evidence.push({
    ...event,
    ...(assistedListening && { assistedListening: true }),
    targets,
    aids: [...aids],
    independent: canCountIndependently({ ...event, aids: [...aids] }),
  });
  return true;
}

export function emptyUnifiedMastery({
  targetId,
  dimension,
}: UnifiedEvidenceTarget): UnifiedMastery {
  return {
    targetId: canonicalLearningId(targetId),
    dimension,
    state: 'not_introduced',
    retention: 'unverified',
    transfer: 'unverified',
    needsReview: false,
    independentSuccesses: 0,
    assistedSuccesses: 0,
    assistedListeningSuccesses: 0,
    communicationSuccesses: 0,
    incorrectAttempts: 0,
    delayedSuccesses: 0,
    transferSuccesses: 0,
    pendingErrors: [],
    remediationSupport: {},
    errorCounts: {},
    legacy: false,
  };
}

export function isRemediationFollowUp(
  candidate: Omit<UnifiedReviewCandidate, 'targets'>,
  error: LearningError,
  support: RemediationSupport,
  pendingListening?: readonly ListeningConfirmationOrigin[],
) {
  return (
    !candidate.guided &&
    candidate.exerciseId !== support.exerciseId &&
    candidate.exerciseId !== support.failedExerciseId &&
    candidate.contextId !== support.contextId &&
    (candidate.errors?.includes(error) || candidate.remediates?.includes(error)) === true &&
    (!pendingListening || isListeningConfirmationCandidate(candidate, pendingListening))
  );
}

function raise(mastery: UnifiedMastery, state: UnifiedMasteryState) {
  if (!masteryAtLeast(mastery.state, state)) mastery.state = state;
}

function reduceMastery(mastery: UnifiedMastery, evidence: LearningEvidence[]) {
  const qualifyingPrompts = new Set<string>();
  const independentContexts = new Set<string>();
  const challengePrompts = new Map<string, boolean>();
  const pendingErrors = new Map<LearningError, string>();
  let interval = 0;
  let lastIndependent = -Infinity;
  let lastIndependentExercise = '';
  for (const event of evidence) {
    const outcome = learningEvidenceOutcome(event);
    const independent = canCountIndependently(event);
    if (event.source === 'placement') continue;
    if (event.activity === 'introduced') {
      raise(mastery, 'introduced');
      continue;
    }
    if (event.activity !== 'answer') {
      raise(mastery, 'guided_practice');
      continue;
    }
    if (event.source === 'challenge') {
      // Keep replay history without awarding repeated evidence for the same challenge item.
      // Conserva el historial sin premiar repetidamente el mismo ejercicio de desafío.
      const earned = outcome === 'target' && independent;
      const previous = challengePrompts.get(event.exerciseId);
      if (previous || (previous === false && !earned)) continue;
      challengePrompts.set(event.exerciseId, earned);
    }
    const date = new Date(event.timestamp).toISOString();
    const pendingListening = mastery.pendingListeningConfirmation;
    const playback = event.listening;
    const candidate =
      pendingListening &&
      playback?.chapterId &&
      playback.mode === 'independent' &&
      playback.rate === 1
        ? {
            ...event,
            listeningText: playback.phrase,
            listeningAssetId: playback.assetId,
            listeningDigest: playback.digest,
          }
        : event;
    const confirmedErrors =
      outcome === 'target' && independent && pendingErrors.size
        ? [...pendingErrors.keys()].filter((error) => {
            const support = mastery.remediationSupport[error];
            return support && isRemediationFollowUp(candidate, error, support, pendingListening);
          })
        : [];
    const confirmsListening =
      pendingListening &&
      independent &&
      event.outcome === 'target' &&
      outcome === 'target' &&
      !event.identityMismatch &&
      (!pendingErrors.size || confirmedErrors.length > 0) &&
      isListeningConfirmationCandidate(candidate, pendingListening);
    recordListeningSupport(mastery, event);
    if (confirmsListening) delete mastery.pendingListeningConfirmation;
    // Preserve credited results from older saves while keeping confirmation pending.
    // Conserva los resultados de copias anteriores y mantén pendiente la comprobación.
    const historicalIndependent =
      event.listening?.mode === 'independent' &&
      !event.listening.chapterId &&
      !event.listening.digest &&
      pendingListening?.every(({ historical }) => historical);
    const countsIndependently =
      independent &&
      (!pendingListening || !mastery.pendingListeningConfirmation || historicalIndependent);
    mastery.lastPracticedAt = date;
    raise(mastery, 'guided_practice');
    if (outcome === 'communication_only') mastery.communicationSuccesses++;
    if (outcome === 'incorrect' || outcome === 'context_mismatch') {
      mastery.incorrectAttempts++;
      if (event.error) {
        mastery.errorCounts[event.error] = (mastery.errorCounts[event.error] ?? 0) + 1;
        if (!pendingErrors.has(event.error) || !event.aids.includes('guided'))
          pendingErrors.set(event.error, event.exerciseId);
        delete mastery.remediationSupport[event.error];
      }
    }
    if (outcome !== 'target' || !countsIndependently) {
      if (outcome === 'target') {
        mastery.assistedSuccesses++;
        if (event.aids.includes('guided'))
          for (const error of event.remediates ?? []) {
            const failedExerciseId = pendingErrors.get(error);
            if (failedExerciseId)
              mastery.remediationSupport[error] = {
                exerciseId: event.exerciseId,
                contextId: event.contextId,
                timestamp: event.timestamp,
                failedExerciseId,
              };
          }
      }
      mastery.needsReview = true;
      // Keep earned progress while bringing a weak target forward in the queue.
      // Conserva el progreso ganado y adelanta el objetivo por reforzar en la cola.
      interval = Math.max(0, interval - 1);
      const due =
        outcome === 'incorrect' || outcome === 'context_mismatch'
          ? event.timestamp
          : event.timestamp + dayMs;
      mastery.nextReviewAt = new Date(
        Math.min(due, mastery.nextReviewAt ? Date.parse(mastery.nextReviewAt) : due),
      ).toISOString();
      continue;
    }
    mastery.independentSuccesses++;
    mastery.lastIndependentAt = date;
    const demonstrated = masteryAtLeast(mastery.state, 'demonstrated');
    const differentPrompt = event.exerciseId !== lastIndependentExercise;
    const newPrompt = !qualifyingPrompts.has(event.exerciseId);
    const newContext = !independentContexts.has(event.contextId);
    const delayed = demonstrated && differentPrompt && event.timestamp - lastIndependent >= dayMs;
    const transferred = event.transfer && qualifyingPrompts.size > 0 && newPrompt && newContext;
    qualifyingPrompts.add(event.exerciseId);
    independentContexts.add(event.contextId);
    raise(mastery, qualifyingPrompts.size >= 2 ? 'demonstrated' : 'independent_performance');
    if (delayed) {
      mastery.delayedSuccesses++;
      mastery.retention = 'verified';
      mastery.lastDelayedSuccessAt = date;
      if (!mastery.nextReviewAt || Date.parse(mastery.nextReviewAt) <= event.timestamp)
        interval = Math.min(reviewIntervals.length - 1, interval + 1);
    }
    if (transferred) {
      mastery.transferSuccesses++;
      mastery.transfer = 'verified';
      mastery.lastTransferSuccessAt = date;
    }
    for (const error of confirmedErrors) {
      pendingErrors.delete(error);
      delete mastery.remediationSupport[error];
    }
    mastery.needsReview = pendingErrors.size > 0 || !!mastery.pendingListeningConfirmation;
    lastIndependent = event.timestamp;
    lastIndependentExercise = event.exerciseId;
    if (
      newPrompt ||
      delayed ||
      !mastery.nextReviewAt ||
      Date.parse(mastery.nextReviewAt) <= event.timestamp
    )
      mastery.nextReviewAt = reviewDate(event.timestamp, interval);
  }
  mastery.pendingErrors = [...pendingErrors.keys()];
  return mastery;
}

export function unifiedMastery(state: UnifiedLearningState): UnifiedMastery[] {
  const byTarget = new Map<string, { mastery: UnifiedMastery; evidence: LearningEvidence[] }>();
  const bucket = (target: UnifiedEvidenceTarget) => {
    const key = unifiedMasteryKey(target);
    const found = byTarget.get(key);
    if (found) return found;
    const entry = { mastery: emptyUnifiedMastery(target), evidence: [] };
    byTarget.set(key, entry);
    return entry;
  };
  for (const schedule of state.legacySchedules) {
    const { mastery } = bucket(schedule);
    mastery.legacy = true;
    if (!mastery.nextReviewAt || schedule.nextReviewAt < mastery.nextReviewAt)
      mastery.nextReviewAt = schedule.nextReviewAt;
    if (
      schedule.lastPracticedAt &&
      (!mastery.lastPracticedAt || schedule.lastPracticedAt > mastery.lastPracticedAt)
    )
      mastery.lastPracticedAt = schedule.lastPracticedAt;
  }
  const seen = new Set<string>();
  for (const event of state.evidence) {
    if (
      seen.has(event.id) ||
      event.source === 'placement' ||
      learningEvidenceOutcome(event) === 'ungradable'
    )
      continue;
    seen.add(event.id);
    for (const target of new Map(
      event.targets.map((target) => [unifiedMasteryKey(target), target]),
    ).values())
      bucket(target).evidence.push(event);
  }
  return [...byTarget.values()].map(({ mastery, evidence }) =>
    reduceMastery(mastery, evidence.sort(compareEvents)),
  );
}

export function getUnifiedMastery(
  state: UnifiedLearningState,
  targetId: string,
  dimension: UnifiedLearningDimension,
): UnifiedMastery {
  const key = unifiedMasteryKey({ targetId, dimension });
  return (
    unifiedMastery(state).find((target) => unifiedMasteryKey(target) === key) ??
    emptyUnifiedMastery({ targetId, dimension })
  );
}

export function unifiedReviewQueue(state: UnifiedLearningState, now: number) {
  const priority = (mastery: UnifiedMastery) =>
    Number(mastery.pendingErrors.length === 0) * 2 +
    Number(!mastery.nextReviewAt || Date.parse(mastery.nextReviewAt) > now);
  const dueAt = (mastery: UnifiedMastery) =>
    mastery.nextReviewAt ? Date.parse(mastery.nextReviewAt) : Infinity;
  const difficulty = (mastery: UnifiedMastery) => {
    const supported =
      mastery.incorrectAttempts + mastery.assistedSuccesses + mastery.communicationSuccesses;
    return supported / Math.max(1, supported + mastery.independentSuccesses);
  };
  return unifiedMastery(state)
    .map((item) => ({ ...item, needsReview: item.needsReview || dueAt(item) <= now }))
    .sort(
      (a, b) => priority(a) - priority(b) || dueAt(a) - dueAt(b) || difficulty(b) - difficulty(a),
    );
}

export function rankUnifiedReviewCandidates<T extends UnifiedReviewCandidate>(
  state: UnifiedLearningState,
  mastery: UnifiedMastery,
  candidates: readonly T[],
  now: number,
) {
  const key = unifiedMasteryKey(mastery);
  const prior = state.evidence.filter(
    (event) =>
      event.source !== 'placement' &&
      event.activity === 'answer' &&
      learningEvidenceOutcome(event) !== 'ungradable' &&
      event.targets.some((target) => unifiedMasteryKey(target) === key),
  );
  const awaitingListeningConfirmation = mastery.pendingListeningConfirmation;
  const contexts = new Set(prior.map(({ contextId }) => contextId));
  const recentIds = new Set(
    prior.filter((event) => now - event.timestamp < dayMs).map(({ exerciseId }) => exerciseId),
  );
  const seenIds = new Set(prior.map(({ exerciseId }) => exerciseId));
  const score = (item: T) => {
    const addressesError = mastery.pendingErrors.some((error) => {
      const guidance = mastery.remediationSupport[error];
      return guidance
        ? isRemediationFollowUp(item, error, guidance, awaitingListeningConfirmation)
        : item.guided && item.remediates?.includes(error);
    });
    return (
      Number(!addressesError) * 100 +
      Number(recentIds.has(item.exerciseId)) * 20 +
      Number(seenIds.has(item.exerciseId)) * 5 +
      Number(contexts.has(item.contextId)) * 2 +
      Number(!!item.guided)
    );
  };
  const matchesListeningPlan = (item: T) => {
    if (!awaitingListeningConfirmation) return true;
    if (!mastery.pendingErrors.length)
      return (
        isListeningConfirmationCandidate(item, awaitingListeningConfirmation) &&
        !hasRecentGradableAnswer(state, item.exerciseId, now)
      );
    return mastery.pendingErrors.some((error) => {
      const guidance = mastery.remediationSupport[error];
      return guidance
        ? isRemediationFollowUp(item, error, guidance, awaitingListeningConfirmation)
        : item.remediates?.includes(error) || item.errors?.includes(error);
    });
  };
  return candidates
    .filter(
      (item) =>
        item.targets.some((target) => unifiedMasteryKey(target) === key) &&
        matchesListeningPlan(item),
    )
    .sort((a, b) => score(a) - score(b));
}
