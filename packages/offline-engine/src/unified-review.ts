import type { LearningError } from '@lingoquest/contracts';
import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import { chapter, travelLesson } from './home-content';
import type { CourseData, CourseExercise, CourseLesson, OfflineState } from './index';
import type { reviewPrerequisites } from './learning-prerequisites';
import {
  emptyUnifiedMastery,
  recentReviewExposure,
  isRemediationFollowUp,
  rankUnifiedReviewCandidates,
  unifiedMastery,
  unifiedMasteryKey,
  unifiedReviewQueue,
  type UnifiedEvidenceTarget,
  type UnifiedMastery,
  type UnifiedReviewCandidate,
} from './learning-evidence';
import type { ListeningItem, ListeningRecording } from './listening-playback';
import {
  buildLearningRegistry,
  canonicalLearningId,
  exerciseEvidenceContext,
  exerciseEvidenceTargets,
  homeSpeakingEvidenceTargets,
} from './learning-registry';
import { writtenLearningErrors, type LearningReviewReason } from './travel-learning';

const dimensionLabels: Record<UnifiedMastery['dimension'], string> = {
  vocabulary_recognition: 'Vocabulario',
  vocabulary_recall: 'Vocabulario',
  grammar_understanding: 'Gramática',
  grammar_production: 'Gramática',
  listening: 'Comprensión auditiva',
  reading: 'Lectura',
  writing: 'Escritura',
  speaking: 'Práctica oral',
};

export interface UnifiedReviewRow {
  key: string;
  targetId: string;
  dimension: UnifiedMastery['dimension'];
  targetLabelEs: string;
  skillLabelEs: string;
  state: UnifiedMastery['state'];
  retention: UnifiedMastery['retention'];
  transfer: UnifiedMastery['transfer'];
  nextReviewAt?: string;
  reason: LearningReviewReason;
  canPractice: boolean;
  independentSuccesses: number;
  assistedSuccesses: number;
  pendingListeningConfirmation?: true;
  waitingForConfirmation?: true;
}

export function exerciseCheckedErrors(exercise: CourseExercise): LearningError[] {
  if (exercise.learning)
    return [
      ...new Set([
        ...(exercise.learning.errors ?? []),
        ...(Object.keys(exercise.learning.errorAnswers ?? {}) as LearningError[]),
      ]),
    ];
  if (exercise.type === 'meaning' && exercise.vocabularyIds?.length === 1)
    return ['vocabulary_sense'];
  if (exercise.options) return [];
  return writtenLearningErrors(
    exercise.introduction
      ? [...exercise.acceptedAnswers, exercise.introduction.model]
      : exercise.acceptedAnswers,
  );
}

export function reviewCandidate(
  lesson: CourseLesson,
  exercise: CourseExercise,
  prerequisites: ReturnType<typeof reviewPrerequisites>,
  targets: readonly UnifiedEvidenceTarget[] = exerciseEvidenceTargets(exercise, lesson.id),
  recommendUnverified = false,
  listeningItem?: Omit<ListeningItem, 'attemptScope'>,
) {
  return {
    lesson,
    exercise,
    exerciseId: exercise.id,
    contextId: exerciseEvidenceContext(exercise, lesson.id),
    targets: targets.map(({ targetId, dimension }) => ({
      targetId: canonicalLearningId(targetId),
      dimension,
    })),
    guided: !!exercise.learning?.guided || exercise.type === 'reorder',
    errors:
      (exercise.projectEnglish ||
        exercise.timelineEnglish ||
        exercise.briefingEnglish ||
        exercise.transportForms ||
        exercise.museumEnglish ||
        exercise.lodgingEnglish) &&
      exercise.learning?.remediates
        ? exercise.learning.remediates
        : exerciseCheckedErrors(exercise),
    remediates: exercise.learning?.remediates,
    prerequisites,
    recommendUnverified,
    listeningText: listeningItem?.phrase,
    listeningItem,
  };
}

export type ReviewCandidate = ReturnType<typeof reviewCandidate> &
  Pick<UnifiedReviewCandidate, 'listeningAssetId' | 'listeningDigest'>;

export function reviewReady(candidate: ReviewCandidate) {
  return candidate.prerequisites?.missing.length === 0;
}

export async function resolveReviewListeningCandidates(
  state: OfflineState,
  candidates: ReviewCandidate[],
  resolve?: (item: Omit<ListeningItem, 'attemptScope'>) => Promise<ListeningRecording | undefined>,
) {
  if (!resolve) return candidates;
  const pending = new Set(
    unifiedMastery(state.unifiedLearning)
      .filter((item) => item.pendingListeningConfirmation)
      .map(unifiedMasteryKey),
  );
  if (!pending.size) return candidates;
  return Promise.all(
    candidates.map(async (candidate) => {
      if (
        !candidate.listeningItem ||
        candidate.guided ||
        !reviewReady(candidate) ||
        !candidate.targets.some((target) => pending.has(unifiedMasteryKey(target)))
      )
        return candidate;
      const recording = await resolve(candidate.listeningItem).catch(() => undefined);
      return recording
        ? { ...candidate, listeningAssetId: recording.assetId, listeningDigest: recording.digest }
        : candidate;
    }),
  );
}

export interface ReviewPlan {
  row: UnifiedReviewRow;
  mastery: UnifiedMastery;
  candidates: ReviewCandidate[];
}

export type RemediationStep =
  | { phase: 'support' | 'confirmation'; error: LearningError; candidate: ReviewCandidate }
  | { phase: 'waiting'; error: LearningError };

export function reviewTargetsForMission(missionId?: string | null) {
  return new Set(
    chapter.missions
      .find(({ id }) => id === missionId)
      ?.steps.flatMap((step) =>
        step.type === 'exercise'
          ? exerciseEvidenceTargets(step.exercise, travelLesson.id).map(({ targetId }) => targetId)
          : [],
      ),
  );
}

export function canConfirmRemediation(
  { mastery }: Pick<ReviewPlan, 'mastery'>,
  candidate: ReviewCandidate,
  error: LearningError,
) {
  const support = mastery.remediationSupport[error];
  return (
    !!support &&
    mastery.pendingErrors.includes(error) &&
    candidate.targets.some((target) => unifiedMasteryKey(target) === unifiedMasteryKey(mastery)) &&
    reviewReady(candidate) &&
    isRemediationFollowUp(candidate, error, support, mastery.pendingListeningConfirmation)
  );
}

export function planRemediation(
  plan: Pick<ReviewPlan, 'mastery' | 'candidates'>,
  recentExercises: ReadonlySet<string>,
  error?: LearningError,
): RemediationStep | undefined {
  const errors = error
    ? plan.mastery.pendingErrors.filter((item) => item === error)
    : plan.mastery.pendingErrors;
  let waiting: RemediationStep | undefined;
  for (const item of errors) {
    const support = plan.mastery.remediationSupport[item];
    if (!support) continue;
    const candidate = plan.candidates.find(
      (entry) => canConfirmRemediation(plan, entry, item) && !recentExercises.has(entry.exerciseId),
    );
    if (candidate) return { phase: 'confirmation', error: item, candidate };
    waiting ??= { phase: 'waiting', error: item };
  }
  for (const item of errors) {
    if (plan.mastery.remediationSupport[item]) continue;
    const candidate =
      plan.candidates.find((entry) => entry.remediates?.includes(item)) ??
      plan.candidates.find((entry) => entry.errors.includes(item));
    if (candidate) return { phase: 'support', error: item, candidate };
  }
  return waiting;
}

export function unifiedReviewPlans(
  state: OfflineState,
  content: CourseData,
  candidates: ReviewCandidate[],
  now: number,
  missionId?: string | null,
  missionTargets = reviewTargetsForMission(missionId),
  definitions: readonly RpgFormalDefinition[] = [],
  recent: ReadonlySet<string> = new Set(
    state.unifiedLearning.evidence
      .filter((e) => recentReviewExposure(e, now))
      .map((e) => e.exerciseId),
  ),
): ReviewPlan[] {
  const records = unifiedReviewQueue(state.unifiedLearning, now);
  const knownTargets = new Set(records.map(({ targetId }) => targetId));
  const registry = buildLearningRegistry(content, definitions);
  const available = candidates.filter(
    (candidate) => reviewReady(candidate) || candidate.prerequisites?.instruction,
  );
  const byKey = new Map(records.map((record) => [unifiedMasteryKey(record), record]));
  const speakingTargets = chapter.missions.flatMap(({ steps }) =>
    steps.flatMap((step) =>
      step.type === 'speak' && step.learning ? homeSpeakingEvidenceTargets(step.learning) : [],
    ),
  );
  const missing = [...available.flatMap(({ targets }) => targets), ...speakingTargets].filter(
    (target) => knownTargets.has(target.targetId) && !byKey.has(unifiedMasteryKey(target)),
  );
  for (const target of missing) {
    const key = unifiedMasteryKey(target);
    const taught = available.some(
      (candidate) =>
        reviewReady(candidate) &&
        candidate.targets.some((entry) => unifiedMasteryKey(entry) === key),
    );
    byKey.set(key, { ...emptyUnifiedMastery(target), ...(taught && { state: 'introduced' }) });
  }

  return [...byKey].flatMap(([key, mastery]) => {
    if (missionTargets.size && !missionTargets.has(mastery.targetId)) return [];
    if (missionId && !missionTargets.size) return [];
    const definition = registry.get(mastery.targetId);
    const ranked = rankUnifiedReviewCandidates(state.unifiedLearning, mastery, available, now);
    const alternatives = [
      ...ranked.filter(reviewReady),
      ...ranked.filter((candidate) => candidate.prerequisites?.instruction),
    ];
    const recommended =
      !mastery.independentSuccesses &&
      alternatives.some((candidate) => candidate.recommendUnverified && reviewReady(candidate));
    const due =
      recommended ||
      mastery.needsReview ||
      (!!mastery.nextReviewAt && Date.parse(mastery.nextReviewAt) <= now);
    const reason = mastery.pendingErrors.length ? 'remediation' : due ? 'due' : 'practice';
    // Offer the same follow-up as dispatch, including when all fresh prompts are exhausted.
    // Se ofrece el mismo seguimiento que al abrir el repaso, incluso si se agotan las preguntas.
    const checkAvailability =
      mastery.pendingErrors.length > 0 &&
      (mastery.pendingListeningConfirmation ||
        mastery.pendingErrors.some((error) => mastery.remediationSupport[error]));
    const remediation = checkAvailability
      ? planRemediation({ mastery, candidates: alternatives }, recent)
      : undefined;
    const waitingForConfirmation = remediation?.phase === 'waiting';
    return [
      {
        row: {
          key,
          targetId: mastery.targetId,
          dimension: mastery.dimension,
          targetLabelEs: definition?.labelEs ?? alternatives[0]?.lesson.title ?? mastery.targetId,
          skillLabelEs: dimensionLabels[mastery.dimension],
          state: mastery.state,
          retention: mastery.retention,
          transfer: mastery.transfer,
          nextReviewAt: mastery.nextReviewAt,
          reason,
          canPractice: checkAvailability
            ? !!remediation && !waitingForConfirmation
            : alternatives.length > 0,
          independentSuccesses: mastery.independentSuccesses,
          assistedSuccesses: mastery.assistedSuccesses,
          ...(mastery.pendingListeningConfirmation && { pendingListeningConfirmation: true }),
          ...(waitingForConfirmation && { waitingForConfirmation: true }),
        },
        mastery,
        candidates: alternatives,
      },
    ];
  });
}
