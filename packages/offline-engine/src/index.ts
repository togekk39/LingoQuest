import { assessCapeTown, copiedCapeSource } from './cape-town';
import { hasTokyoCorrections, migrateTokyoEvidence } from './tokyo-core7';
import { hasSingaporeCorrections, migrateSingaporeEvidence } from './singapore-core7';
import {
  canResubmitSydneyReport,
  hasSydneyCorrections,
  migrateSydneyEvidence,
  copiedSydneyExample,
  recordSourceExposure,
  requiresIndirectOrder,
} from './sydney-history';
import { assessNairobi, deskCoverage, nairobiCorrection } from './nairobi';
import { assessWellington, exhibitionPlan, usedWellingtonModel } from './wellington';
import { riskModelIndex } from './risk';
import { assessRisk, riskQuestionForm, riskCorrection, indirectQuestion } from './risk-assessment';
import { assessGallery } from './gallery-assessment';
import { assessTimeline } from './timeline-assessment';
import { assessBriefing } from './briefing-assessment';
import { hasIstanbulCorrections, migrateIstanbulEvidence } from './istanbul-core21';
import { assessLodging } from './lodging-assessment';
import { assessMuseum } from './museum-assessment';
import { hasParisCorrections, migrateParisEvidence } from './paris-core7';
import { migrateLondonEvidence } from './london-core7';
import { assessTransport, demonstratesTransportFragment } from './transport-assessment';
import {
  cardListeningItem,
  formalListeningPlaybackSchema,
  keepListeningPlayback,
  listeningPlaybackSchema,
  matchesListeningRecording,
  travelListeningItem,
  type FormalListeningPlayback,
  type ListeningItem,
  type ListeningPlayback,
  type ListeningRecording,
} from './listening-playback';
export {
  cardListeningItem,
  travelListeningItem,
  type FormalListeningPlayback,
  type ListeningItem,
  type ListeningPlayback,
  type ListeningRecording,
} from './listening-playback';
import { foundationPath } from './foundation-path';
import { z, ZodError } from 'zod';
import {
  sha256Hex,
  utf8Bytes,
  chapterMaterialRevision,
  type ChapterPack,
  type RpgAdventureAudit,
} from '@lingoquest/course-pack';
import {
  answerSchema,
  attemptSchema,
  challengeQuestionCount,
  challengeRequiredUnit,
  equivalentAnswerText,
  exercisePhraseKey,
  feedbackExample,
  judgeAnswer,
  learningErrorSchema,
  matchesIntroductionName,
  normalizeAnswerText,
  playerIntroductionName,
  profileSchema,
  readIntroduction,
  runSchema,
  selectChallengeQuestions,
  spellingModel,
  suggestPlacementLevel,
  submissionSchema,
  type Answer,
  type AnswerKey,
  type AnswerOutcome,
  type AttemptInput,
  type AttemptResult,
  type ChallengeProgress,
  type Mastery,
  type Progress,
  type PublicExercise,
  type PublicLesson,
  type EvidenceDimension,
  type ExerciseType,
  type LearningError,
  type RunView,
  type User,
} from '@lingoquest/contracts';
import {
  route as travelRoute,
  lisbonMiamiHandoff,
  miamiHongKongHandoff,
  hongKongTorontoHandoff,
  torontoLondonHandoff,
  londonParisHandoff,
  parisIstanbulHandoff,
  istanbulCairoHandoff,
  cairoSingaporeHandoff,
  singaporeTokyoHandoff,
  tokyoSydneyHandoff,
  sydneyWellingtonHandoff,
  wellingtonNairobiHandoff,
  nairobiCapeTownHandoff,
  capeTownAntarcticaHandoff,
  salvadorLisbonHandoff,
} from './travel-route';
import {
  chapter,
  chapterStory,
  homeAdventureAudit,
  homeSupportingLessons,
  travelLesson,
  travelPracticeSteps,
} from './home-content';
import {
  emptyStory,
  readStory,
  recordStoryReview,
  resumeStoryEncounter,
  storyStateSchema,
  updateStory,
  upgradeStory,
  type StoryContext,
  type StoryDefinition,
  type StoryState,
  type StoryView,
} from './story';
import { travelPracticeStep, travelReviewPlans, travelReviewRows } from './travel-review';
import type { UnifiedReviewRow } from './unified-review';
import {
  canConfirmRemediation,
  exerciseCheckedErrors,
  planRemediation,
  resolveReviewListeningCandidates,
  reviewCandidate,
  reviewTargetsForMission,
  unifiedReviewPlans,
} from './unified-review';
import {
  exactRpgAssessment,
  exactRpgReferences,
  formalDefinitions,
  formalTeachingKeys,
  isRetainedChapterDefinition,
  preparationId,
  recordReviewInstruction,
  reviewPrerequisites,
  reviewedHomeInstruction,
  teachingReferenceKey,
  homeReviewContextReady,
  reviewedHomeRequirements,
  rpgAssessmentDigest,
  rpgIntroductionTargets,
  rpgTeachingDigest,
  textbookFormalReferences,
  type ReviewInstruction,
} from './learning-prerequisites';
import type { TravelChapter, TravelExerciseStep } from './travel-content';
import { travelStepVocabulary } from './travel-vocabulary';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import { rpgScenarioDigest, type ScenarioVerdict } from './scenario';
import { revisedHongKongReview } from './hong-kong-review-revision';
import {
  changedHomeQuestion,
  emptyUnifiedLearning,
  getUnifiedMastery,
  recentReviewExposure,
  learningEvidenceOutcome,
  masteryAtLeast,
  recordUnifiedEvidence,
  unifiedMasteryKey,
  unifiedLearningSchema,
  unifiedReviewQueue,
  type LearningEvidence,
  type UnifiedLearningAid,
  type UnifiedLearningSource,
  type UnifiedLearningState,
} from './learning-evidence';
import {
  canonicalLearningId,
  exerciseEvidenceContext,
  exerciseEvidenceTargets,
  homeChoiceEvidenceTargets,
  homeTeachingEvidenceTargets,
  lessonEvidenceTargets,
} from './learning-registry';
import {
  canSkipStudyExercise,
  studyIntroEventId,
  studyLearningStatus,
  studyMaterialVersion,
} from './study-learning';
export type { StudyLearningStatus } from './study-learning';
import {
  archivedChapterReviews,
  archivedReviewLessons,
  archivedTravelReviewStep,
  chapterReviewArchiveSchema,
  challengeHistorySchema,
  freezeChallengeHistory,
  migrateUnifiedLearning,
  rememberChapterReview,
  rememberReviewLessons,
  reviewArchiveSchema,
  type ChapterPractice,
  type ChapterReviewArchive,
  type ChallengeHistory,
  type ReviewArchive,
} from './learning-persistence';
import { chapterCardEventSchema, recordChapterCardEvent } from './chapter-card-learning';
import {
  findLearningError,
  learningErrorFeedback,
  learningKey,
  recordCommunicationSuccess,
  recordLearningAttempt,
  recordSpeakingPractice,
  travelLearningSchema,
  type LearningAid,
  type LearningReviewReason,
  type LearningTarget,
  type TravelLearningState,
} from './travel-learning';
import {
  assessTravelPlacement,
  placementQuestions,
  placementResponsesSchema,
} from './travel-placement';
import { recordSpeechPractice } from './speech-learning';
import {
  activeTravelCourse,
  adventureChallengeTracks,
  availableTravelRanks,
  HOME_TRAVEL_TRACK,
  TORONTO_TRAVEL_TRACK,
  LONDON_TRAVEL_TRACK,
  PARIS_TRAVEL_TRACK,
  CAIRO_TRAVEL_TRACK,
  TOKYO_TRAVEL_TRACK,
  SYDNEY_TRAVEL_TRACK,
  WELLINGTON_TRAVEL_TRACK,
  NAIROBI_TRAVEL_TRACK,
  ANTARCTICA_TRAVEL_TRACK,
  CAPE_TOWN_TRAVEL_TRACK,
  SINGAPORE_TRAVEL_TRACK,
  HONG_KONG_TRAVEL_TRACK,
  MIAMI_TRAVEL_TRACK,
  travelChallengeItems,
} from './travel-challenges';
import {
  challengeLearningGate,
  selectAdventureChallengeVariation,
  type ChallengeType,
} from './challenge-learning';
import {
  emptyTravel,
  travelStateSchema,
  updateTravel,
  upgradeTravelCheckpoints,
  parseTravelOperation,
  draftAnswerSchema,
  savedResultSchema,
  type TravelState,
} from './travel';
export { activeTravelCourse, travelChallengePools } from './travel-challenges';
export {
  matchesIntroductionName,
  meetsIntroduction,
  playerIntroductionName,
  readIntroduction,
} from '@lingoquest/contracts';
export { chapter, installHomeContent, type HomeContent } from './home-content';
export { homeContentFromPack } from './home-pack';
export { plazaGrammarReference } from './plaza-lesson';
export * from './learning-evidence';
export * from './learning-registry';
export { formatPlanTime, planTurnReady, type PlanScenarioState } from './plan-scenario';
export { routePlanDetails, routeTurnReady, type RouteScenarioState } from './route-scenario';
export { learningErrorFeedback } from './travel-learning';
export { learningSkills, travelConcepts, travelCurriculum } from './travel-curriculum';
export type { TravelReviewRow } from './travel-review';
export type { UnifiedReviewRow } from './unified-review';
export type {
  LearningError,
  LearningRecord,
  LearningSkill,
  LearningStage,
  LearningTarget,
  SpeechPractice,
  TravelLearningState,
} from './travel-learning';
export { menuReplyAudio } from './scenario';
export {
  homeCountries,
  route,
  routeCardUpdate,
  salvadorLisbonHandoff,
  lisbonMiamiHandoff,
  miamiHongKongHandoff,
  hongKongTorontoHandoff,
  torontoLondonHandoff,
  londonParisHandoff,
  parisIstanbulHandoff,
  istanbulCairoHandoff,
  cairoSingaporeHandoff,
  tokyoSydneyHandoff,
  sydneyWellingtonHandoff,
  wellingtonNairobiHandoff,
  nairobiCapeTownHandoff,
  capeTownAntarcticaHandoff,
  singaporeTokyoHandoff,
  type Destination,
  type HomeCountry,
} from './travel-route';
export type { TravelChapter, TravelMission, TravelStep, TravelVocabulary } from './travel-content';
export { travelStepVocabulary } from './travel-vocabulary';
export { canStartTravelMission, nextTravelMission, travelStoryReply } from './travel';
export {
  formatScenarioAmount,
  formatScenarioSelection,
  rpgScenarioDigest,
  scenarioSelectionTotal,
  type ScenarioDefinition,
  type MenuScenarioDefinition,
  type MenuScenarioState,
  type EventScenarioDefinition,
  type TeamScenarioDefinition,
  type PreparationScenarioDefinition,
  type ScenarioLine,
  type ScenarioState,
  type ScenarioTurn,
} from './scenario';
export {
  teamAvailability,
  teamWorkVisible,
  teamTurnReady,
  type TeamScenarioState,
} from './team-scenario';
export {
  preparationCanSelect,
  preparationTurnReady,
  type PreparationScenarioState,
} from './preparation-scenario';
export { confirmedEventFact, eventScenarioReady, type EventScenarioState } from './event-scenario';
export type {
  TravelPlacement,
  TravelPlacementQuestion,
  TravelPlacementResponse,
} from './travel-placement';
export type { TravelCheckpoint, TravelState, TravelOperation } from './travel';
export type { StoryOperation, StoryState, StoryView } from './story';

export interface StoryResponse {
  story: StoryView;
  travel: TravelState;
  firstVisit?: true;
}

/** Device-local learning only. Scores are personal practice, never verified rankings. */
export interface CourseExercise extends PublicExercise, AnswerKey {
  feedbackEs: string;
  learning?: LearningTarget;
}
export interface CourseLesson extends PublicLesson {
  exercises: CourseExercise[];
  estimatedMinutes: number;
}
interface LearningMastery extends Mastery {
  targetId: string;
  dimension: EvidenceDimension;
  practicedFormats: ExerciseType[];
  practicedExerciseIds: string[];
}

export interface CourseUnit {
  id: string;
  title: string;
  titleEs: string;
  description: string;
  cefr: string;
  lessons: { id: string; title: string; estimatedMinutes: number; skills: string[]; seq: number }[];
}
export interface ChallengeLevel {
  level: number;
  name_es: string;
  hearts: number;
  grammar_rush_total_seconds: number;
  reading_clock_multiplier: number;
  cloze_clock_multiplier: number;
  [key: string]: unknown;
}
export interface CourseData {
  units: CourseUnit[];
  lessons: Record<string, CourseLesson>;
  challengePools: {
    grammar_rush: CourseExercise[];
    cloze_battle: CourseExercise[];
    reading_quest: CourseExercise[];
  };
  challengeLevels: ChallengeLevel[];
  placementQuestions: CourseExercise[];
  missions: unknown[];
  speechDrills: unknown[];
  contentStatus?: unknown;
  courseVersion?: string;
  lessonVersions?: Record<string, string>;
}
export interface LocalStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export interface OfflineEngineOptions {
  store: LocalStore;
  getContent: () => Promise<CourseData> | CourseData;
  getChapterCards?: (id: string) => Promise<ChapterContent | null>;
  resolveListeningRecording?: (
    item: Omit<ListeningItem, 'attemptScope'>,
  ) => Promise<ListeningRecording | undefined>;
  verifyListeningPlayback?: (
    item: ListeningItem,
    playback: FormalListeningPlayback,
  ) => Promise<boolean>;
  lock?: <T>(work: () => Promise<T>) => Promise<T>;
  clock?: () => number;
  randomId?: () => string;
}
type ChapterContent = Pick<
  ChapterPack,
  | 'chapterId'
  | 'revision'
  | 'referenceRevision'
  | 'lesson'
  | 'additionalLessons'
  | 'story'
  | 'unit'
  | 'voicePack'
>;

interface InstalledAdventure {
  chapter: TravelChapter;
  definition: StoryDefinition;
  lessons: Map<string, CourseLesson>;
  exercises: Map<string, ChapterPractice>;
  practice: ChapterPractice[];
  version: string;
  audit?: RpgAdventureAudit;
  requiresUpdate: boolean;
  definitions: ReturnType<typeof formalDefinitions>;
  challenges?: CourseData['challengePools'];
}

function reviewedAdventure(
  chapter: TravelChapter,
  definition: StoryDefinition,
  chapterLessonList: CourseLesson[],
  practiceSteps: TravelExerciseStep[],
  version: string,
  chapterAudit?: RpgAdventureAudit,
  challenges?: CourseData['challengePools'],
): InstalledAdventure {
  const lessons = new Map(chapterLessonList.map((lesson) => [lesson.id, lesson]));
  const chapterLessons = { lessons: Object.fromEntries(lessons) };
  const existingDefinitions = formalDefinitions(chapterLessons);
  const knownIds = new Set([...existingDefinitions.keys()].map(canonicalLearningId));
  const auditDefinitions = chapterAudit?.definitions ?? [];
  const introducedIds = new Set(auditDefinitions.map(({ id }) => canonicalLearningId(id)));
  const audit =
    introducedIds.size === auditDefinitions.length &&
    auditDefinitions.every(
      (entry) =>
        !knownIds.has(canonicalLearningId(entry.id)) ||
        (!existingDefinitions.has(entry.id) && isRetainedChapterDefinition(chapter.id, entry)),
    ) &&
    chapter.missions.every(
      ({ scenario }) =>
        !scenario ||
        (chapterAudit?.scenarios &&
          own(chapterAudit.scenarios, scenario.id) === rpgScenarioDigest(scenario)),
    )
      ? chapterAudit
      : undefined;
  const definitions = formalDefinitions(chapterLessons, [], audit?.definitions);
  const exercises = new Map<string, ChapterPractice>();
  const add = (step: TravelExerciseStep, authoredAudio?: true) => {
    const lesson = step.lessonId && lessons.get(step.lessonId);
    if (!lesson) return;
    const reviewedDigest = audit && own(audit.assessments, step.id);
    const entry: ChapterPractice = {
      step,
      lesson,
      version,
      chapterId: chapter.id,
      authoredAudio,
      definitions: audit?.definitions,
      reviewedDigest:
        reviewedDigest &&
        exactRpgAssessment(step, definitions) &&
        reviewedDigest === rpgAssessmentDigest(step)
          ? reviewedDigest
          : undefined,
    };
    exercises.set(step.exercise.id, entry);
    return entry;
  };
  for (const { steps, authoredAudio } of chapter.missions)
    for (const step of steps) if (step.type === 'exercise') add(step, authoredAudio);
  const authoredReviewAudio = chapter.missions.some(({ authoredAudio }) => authoredAudio);
  const practice = practiceSteps.flatMap((step) => {
    const requires =
      chapter.reviewedHomeCore && !step.lessonId ? reviewedHomeRequirements(step, true) : undefined;
    if (requires) {
      const legacyStep = {
        ...step,
        lessonId: travelLesson.id,
        requires,
        targets: exerciseEvidenceTargets(step.exercise, travelLesson.id),
      };
      if (!exactRpgAssessment(legacyStep, definitions)) return [];
      const entry: ChapterPractice = {
        step: legacyStep,
        lesson: travelLesson,
        version,
        chapterId: chapter.id,
        reviewedDigest: rpgAssessmentDigest(legacyStep),
      };
      exercises.set(step.exercise.id, entry);
      return [entry];
    }
    const entry = add(step, authoredReviewAudio || undefined);
    return entry?.reviewedDigest ? [entry] : [];
  });
  return {
    chapter,
    definition,
    lessons,
    version,
    exercises,
    practice,
    audit,
    requiresUpdate: !chapterAudit,
    definitions,
    challenges,
  };
}

function installedAdventure(pack: ChapterContent | null): InstalledAdventure | undefined {
  if (!pack?.story || (!pack.unit && !pack.story.supportingLessons?.length)) return;
  let chapter = pack.story.chapter as unknown as TravelChapter;
  let definition = pack.story.adventure as unknown as StoryDefinition;
  if (pack.chapterId === 'brazil' && pack.revision < 19) {
    const handoff = salvadorLisbonHandoff;
    chapter = { ...chapter, collectible: handoff.name, message: handoff.message };
    definition = {
      ...definition,
      items: definition.items.map((item) =>
        item.id === handoff.postcardId
          ? { ...item, name: handoff.name, description: handoff.description }
          : item,
      ),
      quests: definition.quests.map((quest) =>
        quest.rewardItems?.includes(handoff.postcardId)
          ? {
              ...quest,
              goals: quest.goals.map((goal) =>
                goal.id === 'postcard' ? { ...goal, label: handoff.goal } : goal,
              ),
            }
          : quest,
      ),
      scenes: definition.scenes.map((scene) => ({
        ...scene,
        hotspots: scene.hotspots.map((hotspot) =>
          hotspot.id === 'salvador-display-postcard'
            ? { ...hotspot, label: handoff.hotspot }
            : hotspot,
        ),
      })),
      dialogues: definition.dialogues.map((dialogue) =>
        dialogue.id === 'salvador-postcard'
          ? {
              ...dialogue,
              text: handoff.dialogue,
              choices: dialogue.choices.map((choice) =>
                choice.id === 'salvador-take-postcard'
                  ? { ...choice, label: handoff.choice }
                  : choice,
              ),
            }
          : dialogue,
      ),
    };
  }
  return reviewedAdventure(
    chapter,
    definition,
    [...(pack.unit?.lessons ?? []), ...(pack.story.supportingLessons ?? [])],
    pack.story.practice as TravelExerciseStep[],
    `${pack.chapterId}:${chapterMaterialRevision(pack)}`,
    pack.story.audit,
    pack.story.challenges as CourseData['challengePools'] | undefined,
  );
}

let cachedHomeAdventure: InstalledAdventure | undefined;
function installedHomeAdventure() {
  if (!homeAdventureAudit) return;
  if (cachedHomeAdventure?.chapter !== chapter || cachedHomeAdventure.audit !== homeAdventureAudit)
    cachedHomeAdventure = reviewedAdventure(
      chapter,
      chapterStory,
      [travelLesson, ...(homeSupportingLessons ?? [])],
      travelPracticeSteps,
      `home:${chapter.revision}`,
      homeAdventureAudit,
    );
  return cachedHomeAdventure;
}

import { assessExpedition } from './antarctica';
import { b2ExitSchema, b2Exit, mergeB2History } from './b2-exit';
export {
  b2Skills,
  type B2View,
  type B2Command,
  type B2Review,
  type B2Response,
  type B2Skill,
} from './b2-exit';
export type { Expedition } from './antarctica';
import { bandExitSchema, bandExit, mergeExitHistory } from './band-exit';
export type { ExitView, ExitCommand, ExitResponse, Rating, Ratings } from './band-exit';
const chapterProgressSchema = z
  .object({
    travel: travelStateSchema,
    story: storyStateSchema.optional(),
    study: travelStateSchema.optional(),
    bandExit: bandExitSchema.optional(),
    b2Exit: b2ExitSchema.optional(),
  })
  .strict();
type ChapterProgress = z.infer<typeof chapterProgressSchema>;
interface StoredRun {
  id: string;
  trackId: string;
  type: 'grammar_rush' | 'cloze_battle' | 'reading_quest';
  level: number;
  mode: 'practice';
  relaxed: boolean;
  items: CourseExercise[];
  startedAt: number;
  contentVersion?: string;
  itemVersions?: Record<string, string>;
  deadline: number | null;
  heartsInitial: number;
  hearts: number;
  position: number;
  correctCount: number;
  status: RunView['status'];
  score: number;
  reason?: string;
  answers: NonNullable<RunView['feedback']>;
  submissions: Record<string, { fingerprint: string; result: RunView }>;
}
export interface OfflineState {
  formatVersion: 2;
  user: User;
  completedLessons: string[];
  xp: number;
  learningDays: string[];
  mastery: LearningMastery[];
  attempts: Record<string, { fingerprint: string; result: AttemptResult }>;
  visitedExercises: Record<string, string[]>;
  runs: Record<string, StoredRun>;
  runRequests: Record<string, { fingerprint: string; runId: string }>;
  challengeProgress: ChallengeProgress[];
  challengeHistory?: ChallengeHistory;
  reviewRewards: string[];
  skillDayBaseline: Record<string, { day: string; lastPracticedAt: string | null }>;
  travel?: TravelState;
  homeStudy?: TravelState;
  story?: StoryState;
  chapterProgress?: Record<string, ChapterProgress>;
  travelLearning?: TravelLearningState;
  unifiedLearning: UnifiedLearningState;
  reviewArchive?: ReviewArchive;
  chapterReviewArchive?: ChapterReviewArchive;
  lessonCheckpoints?: Record<string, LessonCheckpoint>;
  quickReview?: QuickCheckpoint;
  travelQuickReview?: QuickCheckpoint;
  travelReviewCheckpoints?: Record<string, QuickCheckpoint>;
}
export const OFFLINE_STATE_KEY = 'lq_offline_state_v1';
export class LocalError extends Error {
  constructor(
    message: string,
    readonly status = 400,
    readonly code = 'LOCAL_REQUEST_ERROR',
  ) {
    super(message);
  }
}
const dayMs = 86400000;
const today = (time: number) => new Date(time).toISOString().slice(0, 10);
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));
function own<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}
function set<T>(record: Record<string, T>, key: string, value: T) {
  Object.defineProperty(record, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });
}
export const normalize = normalizeAnswerText;
export function grade(exercise: CourseExercise, answer: Answer) {
  return judgeAnswer(exercise, answer) === 'target';
}
function displayedAnswer(e: CourseExercise) {
  if (e.introduction) return e.introduction.model;
  if (e.type === 'matching')
    return (e.matchingPairs ?? []).map((p) => `${p.left} = ${p.right}`).join('; ');
  return (
    e.acceptedAnswers.find((a) => a !== e.correctOptionId) ??
    e.options?.find((o) => o.id === e.correctOptionId)?.text ??
    e.acceptedAnswers[0] ??
    ''
  );
}
export function publicExercise(e: CourseExercise): PublicExercise {
  return {
    id: e.id,
    type: e.type,
    promptEs: e.promptEs,
    sentence: e.sentence,
    options: e.options,
    tokens: e.tokens,
    skillId: e.skillId,
    passage: e.passage,
    difficulty: e.difficulty,
    dimension: e.dimension,
    vocabularyIds: e.vocabularyIds,
    contextualGlosses: e.contextualGlosses,
    optionsLanguage: e.optionsLanguage,
    matchingPairs: e.matchingPairs,
    requiredLessonIds: e.requiredLessonIds,
  };
}
const tracks = [
  {
    id: 'present_simple',
    titleEs: 'Retos del viajero',
    descriptionEs: 'Pon a prueba lo aprendido al viajar, coordinar planes y resolver imprevistos.',
    requiredUnitId: 'u02',
    defaultType: 'grammar_rush',
  },
];
export function timeBudget(
  content: CourseData,
  type: string,
  level: number,
  items: CourseExercise[],
) {
  const rule = content.challengeLevels.find((l) => l.level === level);
  if (!rule) throw new LocalError('Nivel no disponible.');
  if (type === 'grammar_rush') return rule.grammar_rush_total_seconds;
  const words = [...new Set(items.map((i) => i.passage ?? i.sentence ?? ''))]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return type === 'reading_quest'
    ? Math.max(
        180,
        Math.ceil(((words / 130) * 60 + items.length * 25) * rule.reading_clock_multiplier),
      )
    : Math.max(
        150,
        Math.ceil(((words / 130) * 60 + items.length * 20) * rule.cloze_clock_multiplier),
      );
}
function requiredLessons(content: CourseData, requiredUnitId: string) {
  const stop = travelRoute.findIndex(({ unitId }) => unitId === requiredUnitId);
  if (
    stop >= 0 &&
    travelRoute
      .slice(0, stop + 1)
      .some(({ unitId }) => unitId && !content.units.some(({ id }) => id === unitId))
  )
    return [];
  const unitIndex = content.units.findIndex((u) => u.id === requiredUnitId);
  return unitIndex < 0
    ? []
    : content.units.slice(0, unitIndex + 1).flatMap((u) => u.lessons.map((l) => l.id));
}
function trackUnlocked(state: OfflineState, content: CourseData, requiredUnitId: string) {
  const required = requiredLessons(content, requiredUnitId);
  return required.length > 0 && required.every((id) => state.completedLessons.includes(id));
}
function challengeUnit(content: CourseData, level: number) {
  return challengeRequiredUnit(content.challengePools.grammar_rush, level);
}
function questions(content: CourseData, type: StoredRun['type'], level: number) {
  const required = new Set(requiredLessons(content, challengeUnit(content, level)));
  const learned = Object.values(content.lessons).filter((l) => required.has(l.id));
  const vocabulary = new Set(learned.flatMap((l) => (l.vocabulary ?? []).map((v) => v.id)));
  const skills = new Set(learned.flatMap((l) => l.exercises.map((e) => e.skillId)));
  return selectChallengeQuestions(
    content.challengePools[type],
    type,
    level,
    (e) =>
      !!e.requiredLessonIds?.length &&
      e.requiredLessonIds.every((id) => required.has(id)) &&
      skills.has(e.skillId) &&
      (e.vocabularyIds ?? []).every((id) => vocabulary.has(id)),
  );
}

function recordAssessmentAnswer(
  state: OfflineState,
  exercise: CourseExercise,
  context: Pick<
    LearningEvidence,
    'id' | 'source' | 'materialId' | 'materialVersion' | 'timestamp' | 'outcome' | 'listening'
  >,
  aids: UnifiedLearningAid[] = [],
  lessonId = context.materialId,
  answer?: Answer,
) {
  const relevant =
    !exercise.transportForms ||
    exercise.type !== 'cloze' ||
    context.outcome === 'target' ||
    demonstratesTransportFragment(exercise, answer?.text ?? '');
  const error =
    relevant && context.outcome === 'incorrect' && exercise.learning && answer
      ? findLearningError(exercise.learning, answer, exercise.acceptedAnswers)
      : undefined;
  recordUnifiedEvidence(state.unifiedLearning, {
    ...context,
    exerciseId: exercise.id,
    contextId: exerciseEvidenceContext(exercise, lessonId),
    format: exercise.type,
    activity: 'answer',
    aids,
    retry: false,
    independent: aids.length === 0,
    targets: relevant ? exerciseEvidenceTargets(exercise, lessonId) : [],
    error,
  });
}

function taughtForReview(state: OfflineState, lessonId: string, exercise: CourseExercise) {
  return (
    !exercise.ungradable &&
    (state.completedLessons.includes(lessonId) ||
      own(state.visitedExercises, lessonId)?.includes(exercise.id))
  );
}

function reviewStarterWord(lesson: CourseLesson, exercise: CourseExercise) {
  if (exercise.type === 'meaning' && !exercise.ungradable)
    return lesson.vocabulary?.find((entry) => exercise.vocabularyIds?.includes(entry.id));
}

function studyIntroduction(
  state: OfflineState,
  content: CourseData,
  lesson: CourseLesson,
  stage: 'vocabulary' | 'grammar',
  now: number,
  formal?: { wordId?: string },
) {
  const materialVersion = studyMaterialVersion(content, lesson.id);
  const context = formal?.wordId
    ? { ...lesson, vocabulary: lesson.vocabulary?.filter(({ id }) => id === formal.wordId) }
    : lesson;
  const targets = lessonEvidenceTargets(context, stage);
  const teaches = formal ? textbookFormalReferences(lesson, stage, formal.wordId) : [];
  if (teaches.length) {
    const exerciseId = `formal:${stage}:${formal?.wordId ?? lesson.id}`;
    recordUnifiedEvidence(state.unifiedLearning, {
      id: studyIntroEventId(lesson.id, materialVersion, exerciseId),
      source: 'study',
      materialId: lesson.id,
      exerciseId,
      materialVersion,
      timestamp: now,
      contextId: lesson.id,
      format: 'instruction',
      activity: 'introduced',
      aids: ['guided', 'translation'],
      retry: false,
      independent: false,
      targets,
      teaches,
    });
    return;
  }
  for (const target of targets) {
    const exerciseId = `${stage}:${target.targetId}:${target.dimension}`;
    recordUnifiedEvidence(state.unifiedLearning, {
      id: studyIntroEventId(lesson.id, materialVersion, exerciseId),
      source: 'study',
      materialId: lesson.id,
      exerciseId,
      materialVersion,
      timestamp: now,
      contextId: lesson.id,
      format: 'instruction',
      activity: 'introduced',
      aids: ['guided', 'translation'],
      retry: false,
      independent: false,
      targets: [target],
    });
  }
}

function createUnifiedReviewCandidates(
  state: OfflineState,
  content: CourseData,
  archive: ReturnType<typeof archivedReviewLessons>,
  chapterPractice: readonly ChapterPractice[] = [],
) {
  const active = [...Object.values(content.lessons), travelLesson];
  const available = new Set<string>();
  const taught = formalTeachingKeys(state.unifiedLearning);
  const historicLessons = archive.map(({ lesson }) => lesson);
  const definitions = formalDefinitions(content, historicLessons);
  const resolvedDefinitions = new Map<
    NonNullable<ChapterPractice['definitions']>,
    ReturnType<typeof formalDefinitions>
  >();
  const courseCandidates = [...active, ...archive.map(({ lesson }) => lesson)].flatMap((lesson) =>
    lesson.exercises.flatMap((exercise) => {
      const id = `${lesson.id}:${exercise.id}`;
      if (available.has(id) || exercise.ungradable) return [];
      available.add(id);
      if (lesson.id !== travelLesson.id && !taughtForReview(state, lesson.id, exercise)) return [];
      const step = travelPracticeStep(exercise.id);
      if (exercise.learning?.skill === 'listening' && !step?.audio) return [];
      return [
        reviewCandidate(
          lesson,
          exercise,
          reviewPrerequisites(content, lesson, exercise, taught, definitions),
          undefined,
          undefined,
          step?.audio ? travelListeningItem(chapter.id, step.id, step.audio) : undefined,
        ),
      ];
    }),
  );
  return [
    ...courseCandidates,
    ...chapterPractice.flatMap(({ lesson, step, chapterId, definitions: chapterDefinitions }) => {
      const { exercise, requires } = step;
      if (exercise.ungradable || exercise.spelling) return [];
      let candidatesDefinitions = chapterDefinitions && resolvedDefinitions.get(chapterDefinitions);
      if (!candidatesDefinitions && chapterDefinitions?.length) {
        candidatesDefinitions = formalDefinitions(content, historicLessons, chapterDefinitions);
        resolvedDefinitions.set(chapterDefinitions, candidatesDefinitions);
      }
      return [
        reviewCandidate(
          lesson,
          exercise,
          reviewPrerequisites(
            content,
            lesson,
            exercise,
            taught,
            candidatesDefinitions ?? definitions,
            requires,
          ),
          step.targets,
          step.recommendUnverified,
          step.audio ? travelListeningItem(chapterId, step.id, step.audio) : undefined,
        ),
      ];
    }),
  ];
}

function progress(state: OfflineState, now: number): Progress {
  const days = new Set(state.learningDays);
  let current = today(now);
  if (!days.has(current)) current = today(now - dayMs);
  let streak = 0;
  while (days.has(current)) {
    streak++;
    current = today(Date.parse(`${current}T12:00:00Z`) - dayMs);
  }
  const travelStamps = Object.fromEntries(
    travelRoute.flatMap(({ id }) => {
      const destination = own(state.chapterProgress ?? {}, id);
      const earned =
        own(destination?.travel.stamps ?? {}, id) ?? own(state.travel?.stamps ?? {}, id);
      return earned ? [[id, earned]] : [];
    }),
  );
  return {
    user: state.user,
    completedLessons: state.completedLessons,
    xp: state.xp,
    learningDays: state.learningDays,
    streak,
    mastery: state.mastery,
    reviewCount: unifiedReviewQueue(state.unifiedLearning, now).filter(
      ({ needsReview }) => needsReview,
    ).length,
    challengeProgress: state.challengeProgress,
    travelStamps,
    ...(travelStamps.antarctica &&
      state.chapterProgress?.antarctica?.travel.expedition?.outcome && {
        antarcticaOutcome: state.chapterProgress.antarctica.travel.expedition.outcome,
      }),
  };
}
function finish(state: OfflineState, run: StoredRun, now: number) {
  if (run.status !== 'active') return;
  if (run.deadline !== null && now >= run.deadline) {
    run.status = 'failed';
    run.reason = 'timeout';
  } else if (run.hearts <= 0) {
    run.status = 'failed';
    run.reason = 'hearts';
  } else if (run.position >= run.items.length) run.status = 'passed';
  else return;
  const remaining =
    run.deadline === null ? 0 : Math.max(0, Math.floor((run.deadline - now) / 1000));
  run.score = 100 * run.correctCount + 2 * Math.min(remaining, 300) + 25 * run.hearts;
  if (run.status === 'passed') {
    let record = state.challengeProgress.find(
      (p) => p.trackId === run.trackId && p.type === run.type && p.mode === 'practice',
    );
    if (!record) {
      record = {
        trackId: run.trackId,
        type: run.type,
        mode: 'practice',
        highestLevel: 0,
        bestScores: {},
        badge: false,
      };
      state.challengeProgress.push(record);
    }
    record.highestLevel = Math.max(record.highestLevel, run.level);
    record.bestScores[String(run.level)] = Math.max(
      record.bestScores[String(run.level)] ?? 0,
      run.score,
    );
  }
}
function view(run: StoredRun, now: number): RunView {
  return {
    runId: run.id,
    trackId: run.trackId,
    type: run.type,
    level: run.level,
    mode: 'practice',
    relaxed: run.relaxed,
    status: run.status,
    deadlineAt: run.deadline === null ? null : new Date(run.deadline).toISOString(),
    serverNow: new Date(now).toISOString(),
    heartsRemaining: run.hearts,
    heartsInitial: run.heartsInitial,
    questionsTotal: run.items.length,
    completedQuestions: run.position,
    correctCount: run.status === 'active' ? 0 : run.correctCount,
    score: run.score,
    reason: run.reason,
    question:
      run.status === 'active' && run.items[run.position]
        ? publicExercise(run.items[run.position])
        : null,
    questionPosition: run.position + 1,
    ...(run.status === 'active' ? {} : { feedback: run.answers }),
  };
}

const iso = z.string().datetime();
const resultSchema = savedResultSchema;
const lessonCheckpointSchema = z
  .object({
    eventId: z.string().min(8).max(100),
    stage: z.number().int().min(0).max(30),
    vocabulary: z.number().int().min(0).max(100),
    exercise: z.number().int().min(-1).max(100),
    answer: draftAnswerSchema,
    hint: z.boolean(),
    help: z.boolean(),
    xp: z.number().int().min(0).max(1000000),
    weak: z.array(z.string().max(100)).max(1000),
    reviewAt: iso.nullable(),
    activityId: z.string().min(8).max(100),
    retry: z.boolean().optional(),
    referenceUsed: z.boolean().optional(),
    skipped: z.array(z.string().max(100)).max(30).optional(),
    skippedVersion: z.string().max(250).optional(),
  })
  .strict();
export type LessonCheckpoint = z.infer<typeof lessonCheckpointSchema>;
const reviewReasonSchema = z.enum(['remediation', 'due', 'practice']);
const quickCheckpointSchema = z
  .object({
    token: z.string().min(8).max(100),
    lessonId: z.string().min(1).max(60),
    exerciseId: z.string().min(1).max(100),
    answer: draftAnswerSchema,
    result: resultSchema.optional(),
    starter: z.boolean(),
    hint: z.boolean().optional(),
    transcript: z.boolean().optional(),
    listened: z.boolean().optional(),
    listening: listeningPlaybackSchema.optional(),
    guidedListening: z.literal(true).optional(),
    retry: z.boolean().optional(),
    prerequisite: z.literal('prepared').optional(),
    reason: reviewReasonSchema.optional(),
    remediation: z
      .object({
        phase: z.enum(['support', 'confirmation']),
        error: learningErrorSchema,
      })
      .strict()
      .optional(),
    reviewKey: z.string().min(1).max(250).optional(),
    assessmentDigest: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .strict();
type QuickCheckpoint = z.infer<typeof quickCheckpointSchema>;
function reviewQuestionForm(saved: QuickCheckpoint) {
  return saved.reviewKey?.startsWith('grammar_production:') ||
    saved.remediation?.error === 'question_order'
    ? riskQuestionForm(saved.exerciseId)
    : undefined;
}
export type QuickReviewState = QuickCheckpoint & {
  listeningItem?: Omit<ListeningItem, 'attemptScope'>;
  chapterId?: string;
  exercise: PublicExercise;
  situation?: string;
  hintText?: string;
  audio?: string;
  authoredAudio?: true;
  transcriptText?: string;
  explanation?: string;
  guidedSuccess?: true;
  normalListeningSuggested?: true;
  listeningConfirmation?: true;
  waitingForConfirmation?: true;
  prerequisiteInstruction?: Pick<ReviewInstruction, 'sections'>;
  prerequisiteUnavailable?: true;
};
export type QuickReviewResponse =
  | QuickReviewState
  | {
      waitingForConfirmation: true;
      reason: 'remediation';
    };
const userSchema = z
  .object({
    id: z.string().min(1).max(100),
    name: z.string().trim().min(1).max(60),
    email: z.string().email().optional(),
    isGuest: z.boolean(),
    goalMinutes: z.union([z.literal(5), z.literal(10), z.literal(15)]),
    motivation: z.enum(['travel', 'work', 'life']),
    reducedMotion: z.boolean(),
  })
  .strict();
const masterySchema = z
  .object({
    skillId: z.string().max(100),
    targetId: z.string().min(1).max(100),
    dimension: z.enum([
      'vocabulary_recognition',
      'vocabulary_recall',
      'grammar_understanding',
      'grammar_production',
    ]),
    practicedFormats: z
      .array(
        z.enum([
          'single_choice',
          'meaning',
          'matching',
          'cloze',
          'reorder',
          'correction',
          'short_text',
        ]),
      )
      .max(20),
    practicedExerciseIds: z.array(z.string().min(1).max(100)).max(10000),
    value: z.number().min(0).max(1),
    evidenceCount: z.number().int().min(0).max(10000000),
    unpromptedSuccessCount: z.number().int().min(0).max(10000000),
    lastPracticedAt: iso,
    nextReviewAt: iso,
    lastDelayedSuccessAt: iso.nullable(),
  })
  .strict();
/** Backups contain learning evidence only. Challenge snapshots and provider settings are not restored. */
const backupStateSchema = z
  .object({
    formatVersion: z.literal(2),
    user: userSchema,
    completedLessons: z.array(z.string().max(100)).max(10000),
    xp: z.number().int().min(0).max(1000000000),
    learningDays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(50000),
    mastery: z.array(masterySchema).max(10000),
    attempts: z.record(
      z.object({ fingerprint: z.string().max(10000), result: resultSchema }).strict(),
    ),
    visitedExercises: z.record(z.array(z.string().max(100)).max(10000)),
    runs: z.record(z.unknown()),
    runRequests: z.record(z.unknown()),
    challengeProgress: z
      .array(
        z
          .object({
            trackId: z.string().max(100),
            type: z.enum(['grammar_rush', 'cloze_battle', 'reading_quest']),
            mode: z.literal('practice'),
            highestLevel: z.number().int().min(0).max(13),
            bestScores: z.record(z.number().int().min(0).max(1000000000)),
            badge: z.literal(false),
          })
          .strict(),
      )
      .max(1000),
    reviewRewards: z.array(z.string().max(500)).max(200000),
    travel: travelStateSchema.optional(),
    homeStudy: travelStateSchema.optional(),
    story: storyStateSchema.optional(),
    chapterProgress: z.record(chapterProgressSchema).optional(),
    travelLearning: travelLearningSchema.optional(),
    challengeHistory: challengeHistorySchema.optional(),
    unifiedLearning: unifiedLearningSchema.optional(),
    reviewArchive: reviewArchiveSchema.optional(),
    chapterReviewArchive: chapterReviewArchiveSchema.optional(),
    lessonCheckpoints: z.record(lessonCheckpointSchema).optional(),
    quickReview: quickCheckpointSchema.optional(),
    travelQuickReview: quickCheckpointSchema.optional(),
    travelReviewCheckpoints: z.record(quickCheckpointSchema).optional(),
    skillDayBaseline: z.record(
      z.object({ day: z.string().max(10), lastPracticedAt: iso.nullable() }).strict(),
    ),
  })
  .strict();
const backupSchema = z
  .object({
    format: z.literal('lingoquest-backup'),
    formatVersion: z.literal(2),
    exportedAt: iso,
    state: backupStateSchema,
    progress: z.unknown().optional(),
    attempts: z.unknown().optional(),
    privacy: z.unknown().optional(),
  })
  .strict();

export const MAX_BACKUP_BYTES = 10_000_000;

export function serializeProgressBackup(backup: unknown) {
  if (!backupSchema.safeParse(backup).success)
    throw new LocalError('No se pudo verificar el respaldo. Conserva tu progreso actual.');
  const text = JSON.stringify(backup);
  if (utf8Bytes(text).length > MAX_BACKUP_BYTES)
    throw new LocalError('El respaldo supera los 10 MB. Conserva tu progreso actual.');
  return text;
}

function storyContext(
  story: StoryState,
  travel: TravelState,
  learning?: TravelLearningState,
  unified?: UnifiedLearningState,
  definition: StoryDefinition = chapterStory,
  travelChapter: TravelChapter = chapter,
  origin = travel.country,
  now = Date.now(),
): StoryContext {
  const encounter = definition.encounters.find((entry) => entry.id === story.encounterId);
  let readyEncounterId: string | undefined;
  if (encounter) {
    const { missionId, endBeforeStepId } = encounter;
    const saved =
      travel.active?.missionId === missionId ? travel.active : travel.paused?.[missionId];
    const boundary = travelChapter.missions
      .find((mission) => mission.id === missionId)
      ?.steps.findIndex((step) => step.id === endBeforeStepId);
    if (
      travel.completed[missionId] ||
      (endBeforeStepId &&
        boundary !== undefined &&
        boundary >= 0 &&
        saved?.contentRevision === travelChapter.revision &&
        saved.step >= boundary)
    )
      readyEncounterId = encounter.id;
  }
  const demonstratedConcepts =
    learning?.targets
      .filter(
        ({ successes }) =>
          (successes.production?.independent ?? 0) > 0 ||
          (successes.transfer?.independent ?? 0) > 0,
      )
      .map(({ conceptId }) => conceptId) ?? [];
  if (
    unified &&
    masteryAtLeast(getUnifiedMastery(unified, 'home.introduce', 'writing').state, 'demonstrated')
  )
    demonstratedConcepts.push('introduction');
  const recommendations = definition.dialogues
    .find(({ id }) => id === story.dialogueId)
    ?.choices.filter(({ recommendation }) => recommendation);
  const path =
    recommendations?.length && unified ? foundationPath(travelChapter, travel, unified, now) : [];
  const eligible = recommendations?.filter(({ recommendation }) => {
    if (!recommendation || !unified) return false;
    const { missionId, diagnosticItem } = recommendation;
    const entry = path.find(({ id }) => id === missionId);
    if (!entry || entry.status === 'ready' || travel.completed[missionId]) return false;
    if (entry.resume) return true;
    return (
      !diagnosticItem ||
      !unified.evidence.some(
        ({ source, exerciseId, materialVersion, outcome, aids }) =>
          source === 'placement' &&
          exerciseId === diagnosticItem &&
          materialVersion === `home:${travelChapter.revision}` &&
          outcome === 'target' &&
          !aids.includes('transcript'),
      )
    );
  });
  const next =
    eligible?.find(({ recommendation }) =>
      path.some(({ id, resume }) => resume && id === recommendation?.missionId),
    ) ?? eligible?.[0];
  return {
    country: origin,
    completedMissions: Object.keys(travel.completed),
    clearedMissions: travel.cleared ?? [],
    demonstratedConcepts,
    readyEncounterId,
    recommendedChoiceId: next?.id,
  };
}

// Preserve old direct-study checkpoints without taking a checkpoint away from Sam or Luz.
// Conserva el estudio directo anterior sin quitarle a Sam o Luz un punto de la aventura.
function restoreHomeStudy(state: OfflineState) {
  const main = state.travel;
  if (!main) return;
  for (const id of ['bus', 'bag']) {
    const encounter = state.story?.encounterId;
    const inStory =
      id === 'bus'
        ? encounter === 'guide-sam'
        : encounter === 'identify-bag' ||
          encounter === 'return-bag' ||
          (state.story?.events['identified-bag'] && !state.story.events['returned-sam-bag']);
    if (inStory) continue;
    const active = main.active?.missionId === id;
    const saved = active ? main.active : main.paused?.[id];
    if (
      !saved ||
      saved.contentRevision >= 13 ||
      state.homeStudy?.active?.missionId === id ||
      state.homeStudy?.paused?.[id]
    )
      continue;
    const study = (state.homeStudy ??= emptyTravel());
    if (active && !study.active) study.active = saved;
    else (study.paused ??= {})[id] = saved;
    if (active) delete main.active;
    else delete main.paused?.[id];
  }
}

function plazaCorrection(id: string, error: string, answer: Answer) {
  if (id === 'travel_bus_ask' || id === 'travel_bus_question') {
    if (error === 'be_omission') return 'Falta is después de Where.';
    if (error === 'article') return 'Falta the antes de bus stop.';
    if (error === 'word_order')
      return 'Revisa el orden. Coloca is antes del lugar, justo después de Where.';
  }
  if (id === 'travel_bag_label')
    return 'Para una etiqueta, pon el color antes del objeto y omite el verbo.';
  if (!id.startsWith('travel_hello_')) return;
  if (
    id === 'travel_hello_card' ||
    id === 'travel_hello_label' ||
    id === 'travel_hello_is' ||
    id === 'travel_hello_card_recall' ||
    /\bmy name\b/i.test(answer.text ?? '')
  ) {
    return id === 'travel_hello_label'
      ? 'Primero va my y luego name.'
      : 'Después de My name va is. Luego va tu nombre.';
  }
  if (error === 'subject_omission') return 'Falta I. En inglés tienes que decir quién habla.';
  if (error === 'word_order')
    return 'Cambia el orden. Primero va I, después am y al final tu nombre.';
  if (error === 'be_omission' || error === 'be_agreement')
    return 'Para presentarte con I, coloca am antes de tu nombre.';
}

export class OfflineEngine {
  private async currentListeningPlayback(
    item: Omit<ListeningItem, 'attemptScope'>,
    playback?: ListeningPlayback,
  ) {
    const parsed = formalListeningPlaybackSchema.safeParse(playback);
    if (!parsed.success) return;
    const recording = await this.options.resolveListeningRecording?.(item);
    if (recording && matchesListeningRecording(parsed.data, item, recording)) return parsed.data;
  }

  private async verifyListeningPlayback(item: ListeningItem, playback: FormalListeningPlayback) {
    return (
      !!(await this.currentListeningPlayback(item, playback)) &&
      !!(await this.options.verifyListeningPlayback?.(item, playback))
    );
  }
  private tail: Promise<unknown> = Promise.resolve();
  private readonly clock: () => number;
  private readonly id: () => string;
  constructor(private readonly options: OfflineEngineOptions) {
    this.clock = options.clock ?? Date.now;
    this.id =
      options.randomId ??
      (() =>
        globalThis.crypto?.randomUUID?.() ??
        `local-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  }
  private initial(user?: User): OfflineState {
    return {
      formatVersion: 2,
      user: user ?? {
        id: this.id(),
        name: 'Explorador',
        isGuest: false,
        goalMinutes: 10,
        motivation: 'life',
        reducedMotion: false,
      },
      completedLessons: [],
      xp: 0,
      learningDays: [],
      mastery: [],
      attempts: {},
      visitedExercises: {},
      runs: {},
      runRequests: {},
      challengeProgress: [],
      reviewRewards: [],
      skillDayBaseline: {},
      unifiedLearning: emptyUnifiedLearning(),
    };
  }
  async initialize() {
    return this.request<Progress>('/v1/me/progress');
  }
  async request<T = unknown>(path: string, body?: unknown, method?: string): Promise<T> {
    const run = async () => {
      try {
        // A confirmed reset must remain available when stored JSON or the active
        // course cannot be opened. It does not need to read the damaged state.
        const verb = method ?? (body === undefined ? 'GET' : 'POST');
        if (path === '/v1/me' && verb === 'DELETE') {
          await this.options.store.setItem(OFFLINE_STATE_KEY, JSON.stringify(this.initial()));
          return { deleted: true, recordingsStored: false } as T;
        }
        const raw = await this.options.store.getItem(OFFLINE_STATE_KEY);
        let state: OfflineState;
        if (raw) {
          try {
            const saved = JSON.parse(raw) as Omit<OfflineState, 'unifiedLearning'> & {
              unifiedLearning?: OfflineState['unifiedLearning'];
            };
            if (saved.formatVersion !== 2)
              throw new LocalError(
                'El curso de desarrollo cambió. Tus datos anteriores siguen guardados. Exporta una copia y restablece el progreso para empezar el nuevo curso; los respaldos de la versión anterior no se pueden restaurar aquí.',
                409,
                'LOCAL_DATA_RESET_REQUIRED',
              );
            if (!saved.user || !Array.isArray(saved.completedLessons)) throw new Error();
            state = { ...saved, unifiedLearning: migrateUnifiedLearning(saved) };
          } catch (error) {
            if (error instanceof LocalError) throw error;
            throw new LocalError(
              'No pudimos abrir tus datos locales. Conserva una copia antes de restablecerlos.',
              500,
              'LOCAL_DATA_UNREADABLE',
            );
          }
        } else state = this.initial();
        if (path === '/v1/me/progress' && verb === 'DELETE') {
          const next = this.initial(state.user);
          const { country, practiceName } = state.travel ?? {};
          next.travel = { ...emptyTravel(), country, practiceName };
          await this.options.store.setItem(OFFLINE_STATE_KEY, JSON.stringify(next));
          return { deleted: true } as T;
        }
        const content = await this.options.getContent();
        let result;
        if (path === '/v1/learning/chapter-card' && verb === 'POST') {
          const event = chapterCardEventSchema.parse(body);
          const pack = await this.options.getChapterCards?.(event.chapterId);
          if (!pack) throw new LocalError('Descarga el capítulo para practicar.', 404);
          if (pack.revision !== event.revision)
            throw new LocalError('Vuelve a abrir el capítulo para ver la versión actual.', 409);
          const card = [pack.lesson, ...pack.additionalLessons][event.cardNumber - 1];
          const phrase = event.stage === 'question' && card?.question.listening?.en;
          const proof =
            phrase &&
            event.listening &&
            (await this.verifyListeningPlayback(
              {
                ...cardListeningItem(pack.chapterId, event.cardNumber, phrase),
                attemptScope: event.id,
              },
              event.listening,
            ))
              ? event.listening
              : undefined;
          result = {
            state,
            value: recordChapterCardEvent(state.unifiedLearning, pack, event, this.clock(), proof),
          };
        } else {
          const [route, query] = path.split('?');
          const params = new URLSearchParams(query);
          const chapterId = params.get('chapter');
          const isReview = route.startsWith('/v1/reviews/') && params.get('source') === 'unified';
          const isChallenge = route.startsWith('/v1/challenges/');
          const explicit = chapterId && chapterId !== 'home' ? chapterId : undefined;
          const requested =
            route === '/v1/story' ||
            route === '/v1/story/encounter' ||
            route === '/v1/band-exit' ||
            route === '/v1/travel' ||
            route === '/v1/speech/practice' ||
            isReview
              ? explicit
              : undefined;
          const ids = new Set(
            requested
              ? [requested]
              : isReview || isChallenge || route === '/v1/me/export'
                ? Object.keys(state.chapterProgress ?? {})
                : [],
          );
          if (isChallenge) {
            for (const { chapterId } of adventureChallengeTracks) ids.add(chapterId);
          }
          if (
            route === '/v1/me' &&
            verb === 'GET' &&
            state.unifiedLearning.evidence.some(
              (e) => e.materialVersion === 'london:7' && !e.previousIdentity,
            )
          )
            ids.add('london');
          if (
            (route === '/v1/me/progress' || route === '/v1/me/export') &&
            verb === 'GET' &&
            hasParisCorrections(state)
          )
            ids.add('paris');
          if (
            (route === '/v1/me/progress' || route === '/v1/me/export') &&
            verb === 'GET' &&
            hasIstanbulCorrections(state)
          )
            ids.add('rome');
          if (
            (route === '/v1/me' || route === '/v1/me/progress' || route === '/v1/me/export') &&
            verb === 'GET' &&
            hasSingaporeCorrections(state)
          )
            ids.add('singapore');
          if (
            (route === '/v1/me' || route === '/v1/me/progress' || route === '/v1/me/export') &&
            verb === 'GET' &&
            hasTokyoCorrections(state)
          )
            ids.add('tokyo');
          if (
            verb === 'GET' &&
            ['/v1/me', '/v1/me/progress', '/v1/me/export'].includes(route) &&
            hasSydneyCorrections(state)
          )
            ids.add('australia');
          const adventures = new Map<string, InstalledAdventure>();
          const home =
            !requested &&
            (isReview ||
              isChallenge ||
              [
                '/v1/travel',
                '/v1/story',
                '/v1/story/encounter',
                '/v1/speech/practice',
                '/v1/me/export',
              ].includes(route)) &&
            installedHomeAdventure();
          if (home) adventures.set('home', home);
          for (const id of ids) {
            const pack = await this.options.getChapterCards?.(id);
            const adventure = pack?.chapterId === id ? installedAdventure(pack) : undefined;
            if (adventure) adventures.set(id, adventure);
          }
          if (
            requested &&
            !adventures.has(requested) &&
            (!isReview || !archivedChapterReviews(state).has(requested))
          )
            throw new LocalError('Descarga el capítulo para practicar.', 404);
          const singapore = adventures.get('singapore');
          if (singapore?.version === 'singapore:8' && hasSingaporeCorrections(state))
            migrateSingaporeEvidence(state, singapore.exercises);
          const sydney = adventures.get('australia');
          if (sydney && hasSydneyCorrections(state)) migrateSydneyEvidence(state, sydney.exercises);
          const tokyo = adventures.get('tokyo');
          if (tokyo?.version === 'tokyo:8' && hasTokyoCorrections(state))
            migrateTokyoEvidence(state, tokyo.exercises);
          const istanbul = adventures.get('rome');
          if (istanbul?.version === 'rome:21') migrateIstanbulEvidence(state, istanbul.exercises);
          const london = adventures.get('london');
          if (london?.version === 'london:8') migrateLondonEvidence(state, london.exercises);
          const paris = adventures.get('paris');
          if (paris) migrateParisEvidence(state, paris.chapter, paris.exercises, this.id);
          result = await this.dispatch(state, content, path, body, verb, adventures);
          for (const { chapter, practice, version, definitions } of adventures.values())
            rememberChapterReview(result.state, chapter, practice, version, definitions);
        }
        rememberReviewLessons(result.state, content);
        const serialized = JSON.stringify(result.state);
        if (serialized !== raw) await this.options.store.setItem(OFFLINE_STATE_KEY, serialized);
        return copy(result.value) as T;
      } catch (error) {
        if (error instanceof ZodError)
          throw new LocalError(
            'Revisa los datos: el formato no es válido.',
            400,
            'VALIDATION_ERROR',
          );
        throw error;
      }
    };
    const locked = () => (this.options.lock ? this.options.lock(run) : run());
    const result = this.tail.then(locked, locked);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
  private attempt(
    state: OfflineState,
    content: CourseData,
    input: AttemptInput,
    aids: LearningAid[] = [],
    playerName?: string,
    context: {
      source?: UnifiedLearningSource;
      aids?: UnifiedLearningAid[];
      retry?: boolean;
      contentVersion?: string;
      contextId?: string;
      remediates?: LearningError[];
      errors?: LearningError[];
      evidenceOutcome?: AnswerOutcome;
      listening?: ListeningPlayback;
      assistedListening?: true;
      listeningPrompt?: string;
      authored?: ChapterPractice;
      sources?: ReadonlyMap<string, ChapterPractice>;
      questionForm?: ReturnType<typeof riskQuestionForm>;
      scenarioVerdict?: ScenarioVerdict;
    } = {},
  ) {
    const parsed = attemptSchema.parse(input);
    const fingerprint = JSON.stringify(parsed);
    const previous = own(state.attempts, parsed.clientAttemptId);
    if (previous) {
      if (previous.fingerprint !== fingerprint)
        throw new LocalError(
          'Esta actividad ya se guardó con otra respuesta.',
          409,
          'IDEMPOTENCY_CONFLICT',
        );
      return previous.result;
    }
    const lesson =
      context.authored?.lesson ??
      own(content.lessons, parsed.lessonId) ??
      (parsed.lessonId === travelLesson.id ? travelLesson : undefined);
    const exercise =
      context.authored?.step.exercise ?? lesson?.exercises.find((e) => e.id === parsed.exerciseId);
    if (!lesson || !exercise)
      throw new LocalError('Ejercicio no disponible en el curso instalado.', 404);
    const scenarioVerdict: ScenarioVerdict | undefined =
      context.scenarioVerdict ??
      (context.authored?.step.scenarioTurn ||
      context.authored?.step.riskTurn ||
      context.authored?.step.galleryTurn ||
      context.authored?.step.followupTurn ||
      context.authored?.step.briefingTurn ||
      context.authored?.step.lodgingTurn ||
      context.authored?.step.visitTurn ||
      context.authored?.step.journeyTurn
        ? {
            outcome: 'ungradable' as const,
            feedbackEs: 'Abre el encuentro para continuar esta conversación.',
          }
        : context.authored?.chapterId === 'antarctica' && exercise.projectEnglish
          ? assessExpedition(context.authored.step, parsed.answer)
          : context.authored?.chapterId === 'south-africa' && exercise.projectEnglish
            ? assessCapeTown(context.authored.step, parsed.answer)
            : context.authored?.chapterId === 'kenya' && exercise.projectEnglish
              ? assessNairobi(context.authored.step, parsed.answer)
              : context.authored?.chapterId === 'new-zealand' && exercise.projectEnglish
                ? assessWellington(context.authored.step, parsed.answer)
                : context.authored && exercise.id.startsWith('sydney-') && !exercise.ungradable
                  ? assessRisk(context.authored.step, parsed.answer, context.questionForm)
                  : context.authored && exercise.projectEnglish
                    ? assessGallery(context.authored.step, parsed.answer)
                    : context.authored && exercise.timelineEnglish
                      ? assessTimeline(context.authored.step, parsed.answer)
                      : context.authored && exercise.briefingEnglish
                        ? assessBriefing(context.authored.step, parsed.answer)
                        : context.authored && exercise.lodgingEnglish
                          ? assessLodging(context.authored.step, parsed.answer)
                          : context.authored && exercise.museumEnglish
                            ? assessMuseum(context.authored.step, parsed.answer)
                            : context.authored && exercise.transportForms
                              ? assessTransport(context.authored.step, parsed.answer)
                              : undefined);
    const outcome = scenarioVerdict?.outcome ?? judgeAnswer(exercise, parsed.answer, playerName);
    const needsStatement =
      !scenarioVerdict &&
      outcome === 'ungradable' &&
      !exercise.ungradable &&
      exercise.answerIntent === 'statement';
    const correct = outcome === 'target';
    const now = this.clock();
    const learning =
      lesson.id === travelLesson.id || context.authored ? exercise.learning : undefined;
    const date = today(now);
    const introduction =
      exercise.introduction && parsed.answer.text !== undefined
        ? readIntroduction(parsed.answer.text, false, playerName)
        : undefined;
    const identityMismatch = !!(
      playerName &&
      introduction?.name &&
      (introduction.greeting || !exercise.introduction?.greetingRequired) &&
      !matchesIntroductionName(introduction.name, playerName)
    );
    const formCorrect = correct || (identityMismatch && introduction?.form === 'target');
    const contextId = context.contextId ?? exerciseEvidenceContext(exercise, lesson.id);
    const assessesLexicalSense =
      exercise.type === 'meaning' && exercise.vocabularyIds?.length === 1;
    const checksErrors =
      context.errors ?? (exercise.spelling ? ['letter_order'] : exerciseCheckedErrors(exercise));
    const contextError =
      outcome === 'context_mismatch' && context.authored?.reviewedDigest && learning
        ? context.authored.step.errorTargets
          ? checksErrors.find(
              (error) =>
                context.authored?.step.errorTargets?.[error]?.length &&
                learning.errorAnswers?.[error]?.some((sample) =>
                  equivalentAnswerText(parsed.answer.text ?? '', sample),
                ),
            )
          : learning.errorAnswers?.past_order?.some((sample) =>
                equivalentAnswerText(parsed.answer.text ?? '', sample),
              )
            ? 'past_order'
            : undefined
        : undefined;
    const order = exercise.id === 'travel_hello_build' && !correct && parsed.answer.tokens;
    const errorType = order
      ? order[0] === 'am' && !order.includes('I')
        ? 'subject_omission'
        : 'word_order'
      : scenarioVerdict
        ? scenarioVerdict.error
        : outcome === 'context_mismatch'
          ? contextError
          : !formCorrect && !introduction?.description && outcome !== 'ungradable'
            ? (introduction?.error ??
              (exercise.spelling ? 'letter_order' : undefined) ??
              (assessesLexicalSense &&
              !learning &&
              exercise.options?.some(({ id }) => id === parsed.answer.optionId)
                ? 'vocabulary_sense'
                : findLearningError(
                    learning ?? {
                      conceptId: exercise.skillId,
                      skill: 'writing',
                      evidence: 'production',
                      contextId,
                      errors: checksErrors,
                    },
                    parsed.answer,
                    exercise.acceptedAnswers,
                    exercise.clockMinutes,
                  )))
            : undefined;
    const supports = new Set<UnifiedLearningAid>([
      ...aids.filter((aid): aid is Exclude<LearningAid, 'none'> => aid !== 'none'),
      ...(context.aids ?? []),
    ]);
    if (parsed.hintUsed && !supports.size) supports.add('hint');
    // Core 7 shows both complete proposals in the prompt, even on the first attempt.
    // El núcleo 7 muestra ambas propuestas completas en la consigna desde el primer intento.
    if (context.authored?.chapterId === 'kenya' && exercise.id === 'nairobi-choose')
      supports.add('answer_shown');
    if (
      context.authored?.chapterId === 'australia' &&
      context.sources &&
      !supports.has('transcript') &&
      (outcome === 'target' || outcome === 'communication_only') &&
      copiedSydneyExample(
        state.unifiedLearning.evidence,
        context.authored.step,
        parsed.answer.text,
        now,
        context.sources,
        state.attempts,
      )
    )
      supports.add('answer_shown');
    if (
      (context.authored?.chapterId === 'new-zealand' ||
        context.authored?.chapterId === 'kenya' ||
        context.authored?.chapterId === 'south-africa' ||
        context.authored?.chapterId === 'antarctica') &&
      (outcome === 'target' || outcome === 'communication_only') &&
      !supports.has('transcript') &&
      usedWellingtonModel(
        state.unifiedLearning.evidence,
        context.authored.step,
        parsed.answer.text,
        now,
      )
    )
      supports.add('answer_shown');
    if (
      (context.authored?.chapterId === 'south-africa' ||
        context.authored?.chapterId === 'antarctica') &&
      context.sources &&
      (outcome === 'target' || outcome === 'communication_only') &&
      copiedCapeSource(
        state.unifiedLearning.evidence,
        context.sources,
        context.authored.step,
        parsed.answer.text,
        now,
      )
    )
      supports.add('answer_shown');
    if (learning?.guided || exercise.options?.length === 1) supports.add('guided');
    const retry = !!context.retry || supports.has('retry');
    if (retry) supports.add('retry');
    const source = context.source ?? (lesson.id === travelLesson.id ? 'story' : 'study');
    const prerequisites =
      (source === 'review' || source === 'remediation') && !supports.has('starter')
        ? reviewPrerequisites(
            content,
            lesson,
            exercise,
            formalTeachingKeys(state.unifiedLearning),
            formalDefinitions(
              content,
              archivedReviewLessons(state).map(({ lesson }) => lesson),
              context.authored?.definitions,
            ),
            context.authored?.step.requires,
          )
        : { missing: [] };
    const evidenceOutcome =
      context.evidenceOutcome ?? (prerequisites?.missing.length === 0 ? undefined : 'ungradable');
    let evidencedTargets = needsStatement
      ? []
      : scenarioVerdict
        ? (scenarioVerdict.targets ?? [])
        : outcome === 'context_mismatch' && errorType === 'past_order'
          ? (context.authored?.step.targets ?? []).filter(
              ({ targetId, dimension }) =>
                targetId === learning?.conceptId && dimension === 'grammar_production',
            )
          : context.authored?.step.targets
            ? rpgAnswerTargets(context.authored.step, parsed.answer, outcome, errorType)
            : exerciseEvidenceTargets(
                exercise,
                lesson.id,
                parsed.answer,
                supports.has('transcript'),
              );
    if (lesson.id === 'travel_home' && introduction?.pattern && formCorrect)
      evidencedTargets = [
        ...evidencedTargets,
        { targetId: 'home.' + introduction.pattern, dimension: 'writing' },
      ];
    // A direct question can earn writing credit throughout indirect-question repair and transfer.
    // La pregunta directa puede valer en escritura durante la corrección y la transferencia de la indirecta.
    const writingOnly =
      correct &&
      context.authored &&
      requiresIndirectOrder(state.unifiedLearning, context.authored.step) &&
      !indirectQuestion(exercisePhraseKey(exercise, parsed.answer.text ?? ''));
    const actualAlternative =
      !exercise.transportForms &&
      !exercise.projectEnglish &&
      !exercise.timelineEnglish &&
      !exercise.briefingEnglish &&
      !exercise.lodgingEnglish &&
      !exercise.museumEnglish &&
      !!scenarioVerdict?.targets?.length &&
      outcome === 'communication_only';
    recordUnifiedEvidence(state.unifiedLearning, {
      id: parsed.clientAttemptId,
      source,
      materialId: lesson.id,
      exerciseId: exercise.id,
      materialVersion:
        context.contentVersion ??
        (lesson.id === travelLesson.id
          ? `home:${chapter.revision}`
          : studyMaterialVersion(content, lesson.id)),
      timestamp: now,
      contextId: scenarioVerdict?.evidenceContext
        ? `${contextId}:${scenarioVerdict.evidenceContext}`
        : contextId,
      ...(scenarioVerdict?.evidenceContext && { practiceKey: scenarioVerdict.evidenceContext }),
      format: exercise.type,
      activity: 'answer',
      outcome: evidenceOutcome ?? outcome,
      languageOutcome:
        !evidenceOutcome && (actualAlternative || (identityMismatch && formCorrect))
          ? 'target'
          : undefined,
      identityMismatch: identityMismatch ? true : undefined,
      aids: [...supports],
      retry,
      independent: !supports.size,
      targets: writingOnly
        ? evidencedTargets.filter((t) => t.dimension !== 'grammar_production')
        : [...evidencedTargets],
      error: evidenceOutcome === 'ungradable' ? undefined : errorType,
      errors: checksErrors,
      remediates: context.remediates ?? learning?.remediates,
      transfer: learning?.evidence === 'transfer',
      ...(context.listening && { listening: context.listening }),
      ...(context.assistedListening && {
        assistedListening: true,
        listeningPrompt: context.listening ? undefined : context.listeningPrompt,
      }),
    });
    const finish = (result: AttemptResult) => {
      const example = feedbackExample(result);
      if (
        example &&
        (context.authored?.chapterId === 'australia' ||
          context.authored?.chapterId === 'new-zealand' ||
          context.authored?.chapterId === 'kenya' ||
          context.authored?.chapterId === 'south-africa' ||
          context.authored?.chapterId === 'antarctica') &&
        exercise.projectEnglish
      ) {
        const receipt = state.unifiedLearning.evidence.at(-1);
        if (receipt?.id === parsed.clientAttemptId) {
          receipt.modelShownAt = now;
          receipt.modelShownDigest = sha256Hex(example);
        }
      }
      set(state.attempts, parsed.clientAttemptId, { fingerprint, result });
      return result;
    };
    const identityFeedback = `Usa tu propio nombre para presentarte: ${playerName}.`;
    const model =
      scenarioVerdict && !exercise.projectEnglish && !exercise.timelineEnglish
        ? undefined
        : exercise.introduction && playerName
          ? exercise.introduction.model.replace('[tu nombre]', () => playerName)
          : exercise.spelling
            ? playerName
              ? spellingModel(playerName)
              : exercise.spelling.model
            : (scenarioVerdict?.model ?? displayedAnswer(exercise));
    let visited = own(state.visitedExercises, lesson.id);
    if (!visited) {
      visited = [];
      set(state.visitedExercises, lesson.id, visited);
    }
    if (!visited.includes(exercise.id)) visited.push(exercise.id);
    if (!state.learningDays.includes(date)) state.learningDays.push(date);
    const countLegacy =
      !scenarioVerdict &&
      !context.authored?.step.answerEvidence &&
      (!context.authored || evidenceOutcome !== 'ungradable');
    if (
      outcome === 'communication_only' ||
      outcome === 'ungradable' ||
      (identityMismatch && !formCorrect)
    ) {
      const communicates = outcome === 'communication_only';
      if (communicates && learning && countLegacy)
        recordCommunicationSuccess((state.travelLearning ??= { targets: [] }), learning, {
          exerciseId: exercise.id,
          now,
        });
      const result: AttemptResult = {
        correct: false,
        outcome,
        ...(communicates ? { communicationOnly: true, acceptedAnswer: model } : {}),
        ...(outcome === 'ungradable' &&
          (context.authored?.chapterId === 'new-zealand' ||
            context.authored?.chapterId === 'kenya' ||
            context.authored?.chapterId === 'south-africa' ||
            context.authored?.chapterId === 'antarctica') &&
          exercise.projectEnglish && { acceptedAnswer: model }),
        ...(identityMismatch ? { identityMismatch: true, acceptedAnswer: model } : {}),
        feedbackEs: identityMismatch
          ? identityFeedback
          : (scenarioVerdict?.feedbackEs ??
            (communicates
              ? (exercise.communicationOnly?.feedbackEs ??
                'Lograste comunicarte. Puedes practicar la expresión indicada.')
              : needsStatement
                ? 'Escribe tu respuesta como una afirmación para que podamos anotarla.'
                : (exercise.ungradable?.feedbackEs ??
                  'Faltan datos para evaluar esta respuesta.'))),
        xpAwarded: 0,
        pending: false,
      };
      return finish(result);
    }
    let unassisted = !parsed.hintUsed;
    if (learning && learning.skill !== 'speaking' && countLegacy) {
      const support = parsed.hintUsed && !aids.length ? (['hint'] as const) : aids;
      unassisted = recordLearningAttempt(
        (state.travelLearning ??= { targets: [] }),
        { ...exercise, learning },
        formCorrect,
        [...support],
        errorType,
        now,
      );
    }
    if (learning && correct && exercise.communicationOnly && countLegacy)
      recordCommunicationSuccess((state.travelLearning ??= { targets: [] }), learning);
    let xpAwarded = 0;
    const dimension = exercise.dimension ?? 'grammar_understanding';
    const targets = dimension.startsWith('vocabulary_')
      ? (exercise.vocabularyIds ?? [])
      : [exercise.skillId];
    for (const targetId of countLegacy ? new Set(targets) : []) {
      const key = `${dimension}:${targetId}`;
      let mastery = state.mastery.find((m) => m.targetId === targetId && m.dimension === dimension);
      if (!mastery) {
        mastery = {
          skillId: exercise.skillId,
          targetId,
          dimension,
          practicedFormats: [],
          practicedExerciseIds: [],
          value: 0,
          evidenceCount: 0,
          unpromptedSuccessCount: 0,
          lastPracticedAt: new Date(now).toISOString(),
          nextReviewAt: new Date(now + dayMs).toISOString(),
          lastDelayedSuccessAt: null,
        };
        state.mastery.push(mastery);
      }
      if (own(state.skillDayBaseline, key)?.day !== date)
        set(state.skillDayBaseline, key, {
          day: date,
          lastPracticedAt: mastery.evidenceCount ? mastery.lastPracticedAt : null,
        });
      const evidenceKey = `evidence:${date}:${exercise.id}:${key}`;
      if (state.reviewRewards.includes(evidenceKey)) continue;
      const independent =
        (dimension === 'vocabulary_recall' || dimension === 'grammar_production') &&
        exercise.type === 'short_text' &&
        unassisted;
      const baseline = own(state.skillDayBaseline, key)!.lastPracticedAt;
      const delayed =
        formCorrect && unassisted && baseline !== null && Date.parse(baseline) <= now - dayMs;
      mastery.evidenceCount++;
      if (formCorrect && independent) mastery.unpromptedSuccessCount++;
      if (formCorrect && !mastery.practicedFormats.includes(exercise.type))
        mastery.practicedFormats.push(exercise.type);
      if (formCorrect && !mastery.practicedExerciseIds.includes(exercise.id))
        mastery.practicedExerciseIds.push(exercise.id);
      if (delayed) mastery.lastDelayedSuccessAt = new Date(now).toISOString();
      // Delayed success is always needed beyond the initial range. A production
      // target with one authored prompt can also qualify through repeated unaided
      // answers; evidence deduplication still counts that prompt only once per day.
      // Recognition and independent production remain different targets at every stage.
      const varied =
        mastery.practicedFormats.length >= 2 || mastery.practicedExerciseIds.length >= 2;
      const repeatedProduction =
        dimension === 'grammar_production' && mastery.unpromptedSuccessCount >= 3;
      const ceiling = mastery.lastDelayedSuccessAt && (varied || repeatedProduction) ? 0.95 : 0.65;
      mastery.value = Math.max(
        0,
        Math.min(ceiling, mastery.value + (formCorrect ? (independent ? 0.12 : 0.06) : -0.03)),
      );
      if (delayed && independent) {
        const reward = `review:${date}:${key}`;
        if (!state.reviewRewards.includes(reward)) {
          state.reviewRewards.push(reward);
          state.xp += 5;
          xpAwarded += 5;
        }
      }
      const interval =
        formCorrect && mastery.lastDelayedSuccessAt
          ? [1, 3, 7, 14][Math.min(3, Math.floor(mastery.evidenceCount / 3))]
          : 1;
      mastery.lastPracticedAt = new Date(now).toISOString();
      mastery.nextReviewAt = new Date(now + interval * dayMs).toISOString();
      state.reviewRewards.push(evidenceKey);
    }
    const errorFeedback = introduction?.description
      ? {
          age: 'Dijiste tu edad. Para presentarte, di tu nombre o apodo.',
          state: 'Dijiste cómo estás. Para presentarte, di tu nombre o apodo.',
          activity: 'Dijiste lo que haces. Para presentarte, di tu nombre o apodo.',
        }[introduction.description]
      : errorType &&
        (plazaCorrection(exercise.id, errorType, parsed.answer) ??
          nairobiCorrection(exercise.id, errorType) ??
          riskCorrection(exercise.id, errorType) ??
          learningErrorFeedback[errorType]);
    const result: AttemptResult = {
      correct,
      outcome,
      identityMismatch: identityMismatch ? true : undefined,
      feedbackEs: identityMismatch
        ? `La estructura en inglés es correcta. ${identityFeedback}`
        : outcome === 'context_mismatch'
          ? (scenarioVerdict?.feedbackEs ??
            exercise.contextMismatch?.feedbackEs ??
            exercise.feedbackEs)
          : `${correct ? '¡Muy bien!' : 'Buen intento. Puedes volver a intentarlo.'}${errorFeedback ? ` ${errorFeedback}` : ''} ${scenarioVerdict?.feedbackEs ?? exercise.feedbackEs}`,
      acceptedAnswer: model,
      errorType,
      xpAwarded,
      pending: false,
    };
    return finish(result);
  }
  private async dispatch(
    state: OfflineState,
    content: CourseData,
    path: string,
    body: unknown,
    method: string,
    adventures: ReadonlyMap<string, InstalledAdventure>,
  ): Promise<{ state: OfflineState; value: unknown }> {
    const [route, query = ''] = path.split('?');
    const params = new URLSearchParams(query);
    const now = this.clock();
    const done = (value: unknown) => ({ state, value });
    const requestedChapterId = params.get('chapter') ?? '';
    const homeJourney = [
      '/v1/story',
      '/v1/story/encounter',
      '/v1/travel',
      '/v1/speech/practice',
    ].includes(route);
    const adventure = adventures.get(requestedChapterId || (homeJourney ? 'home' : ''));
    const activeChapter = adventure?.chapter ?? chapter;
    const definition = adventure?.definition ?? chapterStory;
    const isHomeChapter = activeChapter.id === 'home';
    const reviewedLessons = Object.fromEntries(
      [...adventures.values()].flatMap(({ lessons }) => [...lessons]),
    );
    const reviewContent = adventures.size
      ? { ...content, lessons: { ...reviewedLessons, ...content.lessons } }
      : content;
    const unavailableArchives =
      route.startsWith('/v1/reviews/') && params.get('source') === 'unified'
        ? [...archivedChapterReviews(state)].filter(([id, archive]) => {
            if (requestedChapterId && id !== requestedChapterId) return false;
            const installed = adventures.get(id);
            return (
              !installed ||
              Number(installed.version.split(':')[1]) < Number(archive.version.split(':')[1])
            );
          })
        : [];
    const archivesByChapter = new Map(unavailableArchives);
    const chapterPractice = [
      ...(requestedChapterId ? (adventure ? [adventure] : []) : [...adventures.values()])
        .filter(({ chapter }) => !archivesByChapter.has(chapter.id))
        .flatMap(({ practice }) => practice),
      ...unavailableArchives.flatMap(([, archive]) => archive.practice),
    ];
    const adventureExercises = new Map(
      chapterPractice.map((entry) => [entry.step.exercise.id, entry]),
    );
    const journey = () => {
      if (!adventure || isHomeChapter) return state;
      const progress = (state.chapterProgress ??= {});
      let entry = own(progress, activeChapter.id);
      if (!entry) {
        entry = { travel: emptyTravel() };
        set(progress, activeChapter.id, entry);
      }
      return entry;
    };
    if (route === '/v1/band-exit') {
      if (
        !adventure?.audit ||
        !(activeChapter.id === 'antarctica'
          ? activeChapter.b2Forms
          : ['toronto', 'tokyo'].includes(activeChapter.id) && activeChapter.exitForms)
      )
        throw new LocalError('Descarga la aventura con la evaluación de salida.', 404);
      const progress = journey() as ChapterProgress;
      const receipts = state.unifiedLearning.evidence.filter(
        (e) =>
          (e.materialVersion === adventure.version ||
            (adventure.version === 'tokyo:8' && e.materialVersion === 'tokyo:7') ||
            (adventure.version === 'toronto:8' && e.materialVersion === 'toronto:7')) &&
          e.format === 'instruction' &&
          e.activity === 'introduced' &&
          e.timestamp <= now &&
          (e.source === 'story' || e.source === 'study'),
      );
      const taughtMissions = activeChapter.missions.filter((m) =>
        m.steps.every(
          (step) =>
            step.type !== 'teach' ||
            !step.instruction ||
            (adventure.audit!.teaching[step.id] ===
              rpgTeachingDigest(step, travelStepVocabulary(m, step)) &&
              [
                ...(step.instruction.references ?? []),
                ...travelStepVocabulary(m, step).flatMap((word) => word.teaches ?? []),
              ].every((ref) =>
                receipts.some(
                  (e) =>
                    e.exerciseId === step.id &&
                    e.teaches?.some((t) => t.id === ref.id && t.form === ref.form),
                ),
              )),
        ),
      );
      const prepared = taughtMissions.length === activeChapter.missions.length;
      if (activeChapter.id === 'antarctica' && activeChapter.b2Forms) {
        return done({
          taught: taughtMissions.length,
          ...(await b2Exit(
            (progress.b2Exit ??= { attempts: [] }),
            activeChapter.b2Forms,
            adventure.version,
            prepared,
            now,
            this.id,
            (item, proof) => this.verifyListeningPlayback(item, proof),
            async (item, proof) => !!(await this.currentListeningPlayback(item, proof)),
            method === 'POST' ? body : undefined,
          )),
        });
      }
      const stateForExit = (progress.bandExit ??= { attempts: [] });
      return done(
        await bandExit(
          stateForExit,
          activeChapter.exitForms!,
          adventure.version,
          prepared,
          now,
          this.id,
          (item, proof) => this.verifyListeningPlayback(item, proof),
          async (item, proof) => !!(await this.currentListeningPlayback(item, proof)),
          method === 'POST' ? body : undefined,
        ),
      );
    }
    const homeVersion = `home:${chapter.revision}`;
    const auditedExercise = (step: TravelExerciseStep) =>
      !isHomeChapter || !!step.lessonId || !!activeChapter.reviewedHomeCore;
    const adventurePrerequisites = (
      step: TravelExerciseStep,
      checkpoint?: TravelState['active'],
      text = checkpoint?.answer.text,
    ) => {
      if (!adventure) return;
      if (activeChapter.reviewedHomeCore && !step.lessonId) {
        const requires = reviewedHomeRequirements(step);
        if (!requires) return;
        return reviewPrerequisites(
          reviewContent,
          travelLesson,
          step.exercise,
          formalTeachingKeys(state.unifiedLearning),
          adventure.definitions,
          requires,
        );
      }
      const reviewed = adventure.exercises.get(step.exercise.id);
      if (!reviewed?.reviewedDigest) return;
      const prerequisites = reviewPrerequisites(
        reviewContent,
        reviewed.lesson,
        step.exercise,
        formalTeachingKeys(state.unifiedLearning, adventure.version),
        adventure.definitions,
        step.requires,
      );
      if (
        prerequisites?.missing.length &&
        activeChapter.id === 'australia' &&
        checkpoint &&
        text === checkpoint.answer.text &&
        canResubmitSydneyReport(state, step, checkpoint, prerequisites.missing)
      )
        return { missing: [] };
      return prerequisites;
    };
    const canSkipKnown = (step: TravelExerciseStep) =>
      !step.scenarioTurn &&
      !!step.targets?.length &&
      adventurePrerequisites(step)?.missing.length === 0 &&
      step.targets.every(({ targetId, dimension }) => {
        const mastery = getUnifiedMastery(state.unifiedLearning, targetId, dimension);
        return (
          masteryAtLeast(mastery.state, 'demonstrated') &&
          !mastery.needsReview &&
          (!mastery.nextReviewAt || Date.parse(mastery.nextReviewAt) > now)
        );
      });
    const travelView = (travel: TravelState): TravelState => {
      if (travel.active?.missionId === 'nairobi-agreement')
        travel = { ...travel, active: { ...travel.active, deskCoverage: deskCoverage(travel) } };
      if (travel.active?.missionId === 'wellington-exhibition')
        travel = {
          ...travel,
          active: { ...travel.active, exhibitionPlan: exhibitionPlan(travel) },
        };
      if (travel.active && travel.risk) {
        const { result, stepId } = travel.active;
        const step = stepId && adventure?.exercises.get(stepId)?.step;
        // Use the recording for the learner's last agreement or revised event decision.
        // Se usa la grabación del último acuerdo o del plan actualizado para el evento.
        const riskModel =
          stepId === 'sydney-absent-speak' && travel.risk.agreed === 'ferry'
            ? adventure?.exercises.get('sydney-notify')?.step.exercise.acceptedAnswers[
                riskModelIndex(travel.risk, 'notify')
              ]
            : stepId === 'sydney-event-speak' && travel.risk.eventFinal === 'postpone'
              ? adventure?.exercises.get('sydney-amend')?.step.exercise.acceptedAnswers[1]
              : result && step && step.riskTurn && step.exercise.projectEnglish
                ? (result.acceptedAnswer ??
                  step.exercise.acceptedAnswers[riskModelIndex(travel.risk, step.riskTurn)])
                : undefined;
        travel = { ...travel, active: { ...travel.active, risk: travel.risk, riskModel } };
      }
      if (travel.active && travel.gallery)
        travel = { ...travel, active: { ...travel.active, gallery: travel.gallery } };
      if (travel.active && travel.followup)
        travel = { ...travel, active: { ...travel.active, followup: travel.followup } };
      if (travel.active && travel.briefing)
        travel = { ...travel, active: { ...travel.active, briefing: travel.briefing } };
      if (travel.active && travel.lodging)
        travel = { ...travel, active: { ...travel.active, lodging: travel.lodging } };
      if (travel.active && travel.visit)
        travel = { ...travel, active: { ...travel.active, visit: travel.visit } };
      if (travel.active && travel.journey)
        travel = { ...travel, active: { ...travel.active, journey: travel.journey } };
      const current = travel.active;
      if (!adventure || !current || current.finished || current.result) return travel;
      const mission = activeChapter.missions.find(({ id }) => id === current.missionId);
      const step = mission?.steps[current.step];
      if (step?.type !== 'exercise' || !auditedExercise(step)) return travel;
      const prerequisites = adventurePrerequisites(step, current);
      if (prerequisites?.missing.length === 0)
        return (mission?.optional || (step.skipWhenMastered && step.exercise.learning?.guided)) &&
          canSkipKnown(step)
          ? { ...travel, active: { ...current, canSkipKnown: true } }
          : travel;
      const instruction = prerequisites?.instruction;
      return {
        ...travel,
        active: {
          ...current,
          ...(instruction
            ? { prerequisiteInstruction: { sections: instruction.sections } }
            : { prerequisiteUnavailable: true }),
          ...(adventure.requiresUpdate && { prerequisiteUpdateRequired: true }),
        },
      };
    };
    const exposeHome = (
      source: 'story' | 'study',
      token: string,
      itemId: string,
      contextId: string,
      translation: boolean,
      format: 'instruction' | 'dialogue' | 'single_choice',
      targets: LearningEvidence['targets'],
      outcome?: 'target' | 'incorrect',
      teaches?: LearningEvidence['teaches'],
    ) => {
      if (targets.length || teaches?.length)
        recordUnifiedEvidence(state.unifiedLearning, {
          id: `home:${token}:${itemId}`,
          source,
          materialId: travelLesson.id,
          exerciseId: itemId,
          materialVersion: homeVersion,
          timestamp: now,
          contextId,
          format,
          activity: outcome ? 'answer' : 'introduced',
          outcome,
          aids: [
            ...(translation ? (['translation'] as const) : []),
            ...(outcome ? (['guided'] as const) : []),
          ],
          retry: false,
          independent: false,
          targets,
          teaches,
        } satisfies LearningEvidence);
    };
    const normalizeTravelListening = async (travel: TravelState) => {
      const current = travel.active;
      if (!current || current.result || (!current.audioPlayed && !current.listening)) return;
      const mission = activeChapter.missions.find(({ id }) => id === current.missionId);
      const step = mission?.steps[current.step];
      const proof =
        step?.type === 'exercise' && step.audio
          ? await this.currentListeningPlayback(
              travelListeningItem(activeChapter.id, step.id, step.audio),
              current.listening,
            )
          : undefined;
      if (proof) {
        current.audioPlayed = true;
      } else {
        delete current.audioPlayed;
        delete current.listening;
      }
    };
    const changeTravel = async (
      travel: TravelState,
      operation: unknown,
      source: 'story' | 'study',
      entryStepId?: string,
      studySnapshot = false,
    ) => {
      const input = parseTravelOperation(operation);
      if (input.action === 'revealModel') {
        const current = travel.active;
        const model = travelView(travel).active?.riskModel;
        if (!current?.result || current.finished || current.token !== input.token || !model) return;
        const receipt = state.unifiedLearning.evidence.find(
          (e) =>
            e.id === input.token &&
            e.activity === 'answer' &&
            e.source === source &&
            e.exerciseId === current.stepId,
        );
        if (receipt) {
          receipt.modelShownAt = now;
          receipt.modelShownDigest = sha256Hex(model);
          current.answerShown = true;
        }
        return;
      }
      if (input.action === 'listened') {
        const current = travel.active;
        if (!current || current.token !== input.token || current.result || current.finished) return;
        const mission = activeChapter.missions.find(({ id }) => id === current.missionId);
        const step = mission?.steps[current.step];
        if (
          step?.type !== 'exercise' ||
          !step.audio ||
          (input.playback.mode === 'supported' && !current.guidedListening) ||
          !(await this.verifyListeningPlayback(
            {
              ...travelListeningItem(activeChapter.id, step.id, step.audio),
              attemptScope: current.token,
            },
            input.playback,
          ))
        )
          return;
      }
      const previousToken = travel.active?.token;
      const showTranscript =
        input.action === 'answer' &&
        input.showTranscriptOnFeedback &&
        previousToken === input.token &&
        !travel.active?.result &&
        !travel.active?.transcript;
      const revealTranscript = input.action === 'transcript' && !travel.active?.transcript;
      updateTravel(
        travel,
        input,
        now,
        this.id,
        (input, aids, conditions) => {
          const authored = adventure?.exercises.get(input.exerciseId);
          if (adventure && (!isHomeChapter || authored) && !authored?.reviewedDigest)
            throw new LocalError('Esta actividad no está instalada.', 404);
          const requiresSelectedName = !!authored?.step.exercise.spelling;
          const identifiesPlayer =
            !!authored?.step.exercise.introduction ||
            (isHomeChapter &&
              (input.exerciseId === 'travel_hello_write' ||
                input.exerciseId === 'travel_hello_transfer'));
          const playerName =
            identifiesPlayer || requiresSelectedName
              ? (travel.practiceName ??
                state.travel?.practiceName ??
                playerIntroductionName(state.user.name) ??
                travel.introductionName)
              : undefined;
          const result = this.attempt(state, content, input, aids, playerName, {
            source,
            contentVersion: adventure?.version ?? homeVersion,
            authored,
            sources: adventure?.exercises,
            retry: conditions.retry,
            listening: conditions.listening,
            assistedListening: conditions.assistedListening,
            listeningPrompt: conditions.listeningPrompt,
            scenarioVerdict: conditions.scenarioVerdict,
            ...(conditions.referenceAnswer && { aids: ['answer_shown'] }),
            ...(conditions.missingAudio &&
              (!isHomeChapter || !aids.includes('transcript')) && {
                evidenceOutcome: 'ungradable',
              }),
          });
          if (identifiesPlayer && !playerName && (result.correct || result.communicationOnly))
            travel.introductionName = readIntroduction(input.answer.text ?? '').name;
          return result;
        },
        (target, practice) =>
          recordSpeakingPractice((state.travelLearning ??= { targets: [] }), target, practice),
        entryStepId,
        ({ itemId, missionId, token, translation, word }) => {
          const mission = activeChapter.missions.find(({ id }) => id === missionId);
          const step = mission?.steps.find(({ id }) => id === itemId);
          if (adventure && (!isHomeChapter || (step?.type === 'teach' && step.instruction))) {
            if (!mission || step?.type !== 'teach' || !step.instruction || !adventure.audit) return;
            const vocabulary = travelStepVocabulary(mission, step);
            if (own(adventure.audit.teaching, step.id) !== rpgTeachingDigest(step, vocabulary))
              return;
            const { instruction } = step;
            const stage = word === undefined ? 'grammar' : 'vocabulary';
            if (instruction.stage !== 'both' && instruction.stage !== stage) return;
            const teaches =
              stage === 'grammar'
                ? instruction.references
                : vocabulary.find(({ term }) => term === word)?.teaches;
            if (!exactRpgReferences(teaches, adventure.definitions)) return;
            recordUnifiedEvidence(state.unifiedLearning, {
              id: `rpg-instruction:${activeChapter.id}:${token}:${itemId}`,
              source,
              materialId: instruction.lessonId,
              exerciseId: itemId,
              materialVersion: adventure.version,
              timestamp: now,
              contextId: missionId,
              format: 'instruction',
              activity: 'introduced',
              aids: translation ? ['guided', 'translation'] : ['guided'],
              retry: false,
              independent: false,
              targets: rpgIntroductionTargets(teaches, adventure.definitions),
              teaches: [...teaches],
            });
            return;
          }
          exposeHome(
            source,
            token,
            itemId,
            missionId,
            translation,
            'instruction',
            homeTeachingEvidenceTargets(itemId, word),
            undefined,
            reviewedHomeInstruction(step, word),
          );
        },
        activeChapter,
        adventure && {
          appliesToTeaching: (step) => !isHomeChapter || !!step.instruction,
          allow: (step) =>
            !auditedExercise(step) ||
            adventurePrerequisites(
              step,
              travel.active,
              input.action === 'answer' ? (input.answer.text ?? '') : travel.active?.answer.text,
            )?.missing.length === 0,
          canSkipKnown,
          alreadyIntroduced: (step) => {
            if (
              ![
                'bag_my',
                'bag_is',
                'bag_it',
                'bag_the',
                'bag_known',
                'bag_hi',
                'bag_name',
              ].includes(step.id)
            )
              return false;
            const references = reviewedHomeInstruction(step);
            const taught = formalTeachingKeys(state.unifiedLearning);
            return (
              references.length > 0 &&
              references.every((ref) => taught.has(teachingReferenceKey(ref)))
            );
          },
          prepare: (step, token) => {
            const instruction = adventurePrerequisites(step)?.instruction;
            if (!instruction) return false;
            recordUnifiedEvidence(state.unifiedLearning, {
              id: preparationId(
                state.unifiedLearning,
                `rpg-instruction:${activeChapter.id}:${token}:prepare`,
                adventure.version,
              ),
              source,
              materialId: step.lessonId ?? travelLesson.id,
              exerciseId: step.exercise.id,
              materialVersion: adventure.version,
              timestamp: now,
              contextId: exerciseEvidenceContext(step.exercise, step.lessonId ?? travelLesson.id),
              format: 'instruction',
              activity: 'introduced',
              aids: ['guided'],
              retry: false,
              independent: false,
              targets: rpgIntroductionTargets(instruction.teaches, adventure.definitions),
              teaches: instruction.teaches,
            });
            return true;
          },
        },
        studySnapshot,
      );
      const current = travel.active;
      if (!current?.stepId || current.finished) return;
      const item = adventure?.exercises.get(current.stepId);
      // Save the new exposure after grading. Playback itself never implies visible feedback.
      // Registra la exposición después de evaluar. Escuchar no implica haber visto el texto.
      // Reopening a visible checkpoint is a new exposure. Background reads never count.
      // Reabrir una actividad visible vuelve a mostrar el texto. Las consultas de fondo no cuentan.
      const entering =
        current.token !== previousToken ||
        (input.action === 'start' && input.missionId === current.missionId) ||
        (input.action === 'prepare' && input.token === current.token);
      if (
        (entering && (current.result || current.transcript) && item?.step.transcript) ||
        (revealTranscript && current.transcript) ||
        (showTranscript && current.result && current.token === previousToken)
      )
        recordSourceExposure(state.unifiedLearning, item, source, current.token, now, 'transcript');
      if (current.result) return;
      // Only enter a reading when the exercise is visible, never on a background state query.
      // Registra la lectura solo al mostrar el ejercicio, nunca al consultar el estado en segundo plano.
      if (
        (item?.chapterId === 'australia' ||
          item?.chapterId === 'south-africa' ||
          item?.chapterId === 'antarctica') &&
        item.step.exercise.passage &&
        entering &&
        adventurePrerequisites(item.step)?.missing.length === 0
      )
        recordSourceExposure(state.unifiedLearning, item, source, current.token, now, 'reading');
    };
    if (route.startsWith('/v1/auth/') || route.startsWith('/v1/sync/'))
      throw new LocalError(
        'Esta edición funciona sin cuenta ni sincronización en línea.',
        410,
        'ONLINE_SERVICE_DISABLED',
      );
    if (route === '/health')
      return done({ status: 'ok', mode: 'offline', storage: 'device', paidProviders: false });
    if (route === '/v1/speech/practice' && method === 'POST') {
      const practice = recordSpeechPractice(
        state.unifiedLearning,
        content,
        body,
        now,
        activeChapter,
        adventure?.version,
      );
      if (!practice) throw new LocalError('La práctica oral no está disponible.', 404);
      return done(practice);
    }
    if (route === '/v1/catalog')
      return done({
        units: content.units,
        placementAvailable: content.placementQuestions.length > 0,
        contentVersion: 1,
        contentStatus: 'draft',
        locale: 'es-419',
        mode: 'offline',
      });
    if (route === '/v1/me/progress') return done(progress(state, now));
    if (
      !chapter.missions.length &&
      ((!adventure && route.startsWith('/v1/story')) ||
        route === '/v1/travel/placement' ||
        (route === '/v1/reviews/quick' && params.get('source') === 'travel'))
    )
      throw new LocalError('Descarga La primera postal para continuar.', 404);
    if (route === '/v1/travel/placement') {
      if (method === 'GET') return done({ questions: placementQuestions(publicExercise) });
      const travel = (state.travel ??= emptyTravel());
      const input = placementResponsesSchema.parse(body);
      if (
        input.assessmentId &&
        input.assessmentId === travel.placementAssessmentId &&
        travel.placement
      )
        return done({ placement: travel.placement, travel });
      const { placement, responses, assessmentId } = await assessTravelPlacement(
        input,
        (item, playback) => this.verifyListeningPlayback(item, playback),
      );
      for (const { exercise, transcript, outcome, listening } of responses)
        recordAssessmentAnswer(
          state,
          exercise,
          {
            id: `placement:home:${assessmentId ?? `${outcome}:${transcript}`}:${exercise.id}`,
            source: 'placement',
            materialId: travelLesson.id,
            materialVersion: `home:${chapter.revision}`,
            timestamp: now,
            outcome,
            listening,
          },
          transcript ? ['transcript'] : [],
        );
      travel.placement = placement;
      travel.placementAssessmentId = assessmentId;
      const preceding = chapter.missions.slice(
        0,
        chapter.missions.findIndex((m) => m.id === placement.missionId),
      );
      travel.cleared = (['hello', 'bus'] as const).filter(
        (id) => travel.cleared?.includes(id) || preceding.some((m) => m.id === id),
      );
      return done({ placement, travel });
    }
    if (isHomeChapter && activeChapter.studySnapshots && homeJourney) restoreHomeStudy(state);
    if (route === '/v1/travel') {
      const source = params.get('source') === 'story' ? 'story' : 'study';
      const progress = journey();
      const main = (progress.travel ??= emptyTravel());
      const operation = method === 'POST' ? parseTravelOperation(body) : undefined;
      const separate = isHomeChapter && activeChapter.studySnapshots && source === 'study';
      const routeStudy =
        separate &&
        (operation?.action === 'start'
          ? ['bus', 'bag'].includes(operation.missionId)
          : !operation
            ? !!state.homeStudy?.active
            : 'token' in operation &&
              (operation.token === state.homeStudy?.active?.token ||
                (operation.token === main.active?.token &&
                  ['bus', 'bag'].includes(main.active.missionId))));
      const studySnapshot =
        !!routeStudy || (!isHomeChapter && source === 'study' && !!activeChapter.studySnapshots);
      const travel = routeStudy
        ? (state.homeStudy ??= emptyTravel())
        : studySnapshot && adventure
          ? ((progress as ChapterProgress).study ??= emptyTravel())
          : main;
      if (separate && !routeStudy && operation?.action === 'start' && state.homeStudy?.active) {
        const { active } = state.homeStudy;
        if (!active.finished) (state.homeStudy.paused ??= {})[active.missionId] = active;
        delete state.homeStudy.active;
      }
      upgradeTravelCheckpoints(travel, activeChapter, this.id, state.attempts);
      await normalizeTravelListening(travel);
      if (method === 'POST') {
        const previous = travel.active;
        if (
          isHomeChapter &&
          activeChapter.studySnapshots &&
          travel === main &&
          previous?.stepId === 'bag_postcard' &&
          operation?.action === 'advance' &&
          !previous.finished &&
          !(
            progress.story?.encounterId === 'return-bag' &&
            progress.story.events['showed-sam-bag'] &&
            progress.story.inventory['sam-blue-bag']?.used
          )
        )
          throw new LocalError('Recoge la mochila azul y muéstrasela a Sam para continuar.', 409);
        await changeTravel(travel, operation, source, undefined, studySnapshot);
        if (travel.active !== previous) await normalizeTravelListening(travel);
      }
      const view = travelView(travel);
      const studyView = separate
        ? {
            ...main,
            ...view,
            stamps: main.stamps,
            completed: { ...state.homeStudy?.completed, ...main.completed },
            paused: { ...main.paused, ...state.homeStudy?.paused },
            active:
              !routeStudy && view.active && ['bus', 'bag'].includes(view.active.missionId)
                ? undefined
                : view.active,
          }
        : view;
      return done(
        method === 'GET' && isHomeChapter
          ? {
              ...studyView,
              foundationPath: foundationPath(
                activeChapter,
                main,
                state.unifiedLearning,
                now,
                adventure?.practice.map(({ step }) => step),
              ),
            }
          : studyView,
      );
    }
    if (route === '/v1/story' || (route === '/v1/story/encounter' && method === 'POST')) {
      const progress = journey();
      const travel = (progress.travel ??= emptyTravel());
      const firstVisit = method === 'GET' && route === '/v1/story' && !progress.story;
      const story = (progress.story ??= emptyStory(definition));
      const incomingHandoff = [
        lisbonMiamiHandoff,
        miamiHongKongHandoff,
        hongKongTorontoHandoff,
        torontoLondonHandoff,
        londonParisHandoff,
        parisIstanbulHandoff,
        istanbulCairoHandoff,
        cairoSingaporeHandoff,
        singaporeTokyoHandoff,
        tokyoSydneyHandoff,
        sydneyWellingtonHandoff,
        wellingtonNairobiHandoff,
        nairobiCapeTownHandoff,
        capeTownAntarcticaHandoff,
      ].find(
        ({ destinationId }) =>
          destinationId === activeChapter.id &&
          method === 'GET' &&
          (firstVisit || destinationId !== lisbonMiamiHandoff.destinationId),
      );
      if (incomingHandoff) {
        const { sourceId, postcardId, readEvent } = incomingHandoff;
        const prior = own(state.chapterProgress ?? {}, sourceId)?.story;
        if (prior?.events[readEvent] && own(prior.inventory, postcardId)) {
          set(story.events, readEvent, true);
          if (!own(story.inventory, postcardId)) set(story.inventory, postcardId, { used: false });
        }
      }
      if (story.revision > definition.revision)
        throw new LocalError(
          !isHomeChapter
            ? 'Actualiza el capítulo para continuar con esta partida.'
            : 'Actualiza La primera postal para continuar con esta partida.',
          409,
        );
      upgradeTravelCheckpoints(travel, activeChapter, this.id, state.attempts);
      await normalizeTravelListening(travel);
      upgradeStory(definition, story);
      const context = () =>
        storyContext(
          story,
          travel,
          state.travelLearning,
          state.unifiedLearning,
          definition,
          activeChapter,
          travel.country ?? state.travel?.country,
          now,
        );
      if (activeChapter.id === 'antarctica') {
        const book = travel.expedition;
        if (book?.outcome === 'visit' && book.update === 'cleared' && book.record)
          story.events['ice-visit'] = true;
        if (book?.outcome === 'onboard') story.events['ice-ship'] = true;
        if (state.travel?.completed.hello) story.events['ice-origin'] = true;
      }
      const before = story.encounterId;
      let launch = false;
      if (route === '/v1/story/encounter') {
        const request = z
          .object({ turn: z.number().int().nonnegative().safe() })
          .strict()
          .parse(body);
        launch = resumeStoryEncounter(story, request.turn);
      } else if (method === 'POST') {
        updateStory(
          definition,
          story,
          context(),
          body,
          ({ kind, itemId, dialogueId, token, translation }) => {
            if (!isHomeChapter) return;
            const guided = kind === 'guided';
            exposeHome(
              'story',
              token,
              itemId,
              dialogueId,
              translation,
              guided ? 'single_choice' : 'dialogue',
              guided ? homeChoiceEvidenceTargets(itemId) : homeTeachingEvidenceTargets(itemId),
              guided ? (itemId === 'luz-practice-is' ? 'incorrect' : 'target') : undefined,
            );
          },
        );
        launch = story.encounterId !== before;
        if (launch && before && travel.active?.finished) {
          const previous = definition.encounters.find((entry) => entry.id === before);
          if (travel.active.missionId === previous?.missionId)
            await changeTravel(travel, { action: 'dismiss', token: travel.active.token }, 'story');
        }
      }
      if (
        activeChapter.id === 'antarctica' &&
        story.events['ice-home'] &&
        travel.expedition?.outcome &&
        activeChapter.missions.every((m) => travel.completed[m.id])
      )
        travel.stamps.antarctica ??= new Date(now).toISOString();
      const view = readStory(definition, story, context());
      if (
        view.encounter &&
        !view.encounter.ready &&
        (launch ||
          (view.encounter.entryStepId &&
            !view.encounter.suspended &&
            travel.active?.missionId === view.encounter.missionId))
      ) {
        const { missionId, entryStepId } = view.encounter;
        await changeTravel(travel, { action: 'start', missionId }, 'story', entryStepId);
        await normalizeTravelListening(travel);
        if (travel.active?.missionId !== missionId)
          throw new LocalError('Completa la misión anterior para continuar.', 409);
      }
      return done({
        story: view,
        travel: travelView(travel),
        ...(firstVisit && { firstVisit: true }),
      } satisfies StoryResponse);
    }
    if (route === '/v1/travel/learning' && method === 'GET')
      return done(state.travelLearning ?? { targets: [] });
    if (route === '/v1/lessons/resume') {
      const recent = Object.keys(state.lessonCheckpoints ?? {})
        .reverse()
        .filter((id) => own(content.lessons, id));
      return done(params.get('all') === 'true' ? recent : (recent[0] ?? null));
    }
    const studyMatch = route.match(/^\/v1\/lessons\/([^/]+)\/(learning|study-events)$/);
    if (studyMatch) {
      const lesson = own(content.lessons, studyMatch[1]);
      if (!lesson) throw new LocalError('Esta lección no está instalada.', 404);
      if (studyMatch[2] === 'learning')
        return done(
          studyLearningStatus(state.unifiedLearning, state.completedLessons, content, lesson, now),
        );
      const input = z
        .discriminatedUnion('action', [
          z.object({ action: z.literal('skip'), eventId: z.string().min(8).max(100) }).strict(),
          z.object({ action: z.literal('reference') }).strict(),
        ])
        .parse(body);
      if (input.action === 'reference') {
        studyIntroduction(state, content, lesson, 'vocabulary', now);
        studyIntroduction(state, content, lesson, 'grammar', now);
        return done({ saved: true });
      }
      const checkpoint = own(state.lessonCheckpoints ?? {}, lesson.id);
      const id =
        checkpoint && lesson.stages?.[checkpoint.stage]?.exerciseIds?.[checkpoint.exercise];
      const exercise = lesson.exercises.find((item) => item.id === id);
      if (
        !checkpoint ||
        checkpoint.eventId !== input.eventId ||
        !exercise ||
        !canSkipStudyExercise(
          state.unifiedLearning,
          state.completedLessons,
          content,
          lesson,
          exercise,
          now,
        )
      )
        throw new LocalError(
          'Todavía puedes practicar este ejercicio.',
          409,
          'STUDY_SKIP_UNAVAILABLE',
        );
      const version = studyMaterialVersion(content, lesson.id);
      if (checkpoint.skippedVersion !== version) {
        checkpoint.skippedVersion = version;
        checkpoint.skipped = [];
      }
      if (!checkpoint.skipped?.includes(exercise.id)) (checkpoint.skipped ??= []).push(exercise.id);
      return done({ saved: checkpoint });
    }
    const checkpointMatch = route.match(/^\/v1\/lessons\/([^/]+)\/checkpoint$/);
    if (checkpointMatch) {
      const lesson = own(content.lessons, checkpointMatch[1]);
      if (!lesson) throw new LocalError('Esta lección no está instalada.', 404);
      const checkpoints = (state.lessonCheckpoints ??= {});
      if (method === 'DELETE') delete checkpoints[lesson.id];
      if (method === 'POST') {
        const parsed = lessonCheckpointSchema.parse(body);
        const prior = own(checkpoints, lesson.id);
        const sameActivity = prior?.activityId === parsed.activityId;
        const next = {
          ...parsed,
          skipped: sameActivity ? prior.skipped : undefined,
          skippedVersion: sameActivity ? prior.skippedVersion : undefined,
        };
        const stage = lesson.stages?.[next.stage];
        if (stage?.type === 'vocabulary' && next.exercise < 0) {
          const item = lesson.vocabulary?.[next.vocabulary];
          if (item)
            studyIntroduction(state, content, lesson, 'vocabulary', now, { wordId: item.id });
        }
        if (stage?.type === 'grammar' && next.exercise < 0)
          studyIntroduction(state, content, lesson, 'grammar', now, {});
        delete checkpoints[lesson.id];
        set(checkpoints, lesson.id, next);
      }
      let saved = own(checkpoints, lesson.id);
      const stages = lesson.stages ?? [];
      const stage = saved && stages[saved.stage];
      if (
        !saved ||
        !stage ||
        (stage.type === 'vocabulary' && saved.vocabulary >= (lesson.vocabulary?.length ?? 0)) ||
        saved.exercise >= (stage.exerciseIds?.length ?? 0)
      )
        return done(null);
      // Resume newly added practice before completion. / Retoma la práctica nueva antes de completar.
      if (method === 'GET' && stage.type === 'speaking') {
        const skipped =
          saved.skippedVersion === studyMaterialVersion(content, lesson.id)
            ? saved.skipped
            : undefined;
        const visited = own(state.visitedExercises, lesson.id) ?? [];
        const remaining = stages.map(
          ({ exerciseIds }) =>
            exerciseIds?.findIndex((id) => !visited.includes(id) && !skipped?.includes(id)) ?? -1,
        );
        const nextStage = remaining.findIndex((index) => index >= 0);
        if (nextStage >= 0) {
          saved = {
            ...saved,
            eventId: this.id(),
            stage: nextStage,
            exercise: remaining[nextStage],
            vocabulary: 0,
            answer: {},
            hint: false,
            help: false,
            retry: false,
            referenceUsed: false,
          };
          set(checkpoints, lesson.id, saved);
        }
      }
      const result = own(state.attempts, saved.eventId)?.result;
      return done({ saved, result });
    }
    const recentExercises = () =>
      new Set(
        state.unifiedLearning.evidence.flatMap((event) =>
          recentReviewExposure(event, now, adventureExercises.get(event.exerciseId)?.version)
            ? [event.exerciseId]
            : [],
        ),
      );
    if (route === '/v1/reviews/quick') {
      const travelOnly = params.get('source') === 'travel';
      const courseOnly = params.get('source') === 'course';
      const unified = params.get('source') === 'unified';
      const target = travelOnly || unified ? params.get('target') : null;
      const mission = travelOnly || unified ? params.get('mission') : null;
      const reviewKey = target ? `target:${target}` : mission ? `mission:${mission}` : undefined;
      const archivedChapter = archivesByChapter.get(requestedChapterId);
      const chapterScoped = !!(adventure || archivedChapter);
      const scopedKey = chapterScoped
        ? `chapter:${requestedChapterId}:${reviewKey ?? 'all'}`
        : reviewKey;
      if (
        chapterScoped &&
        mission &&
        (archivedChapter
          ? !Object.hasOwn(archivedChapter.missionTargets, mission)
          : !activeChapter.missions.some(({ id }) => id === mission))
      )
        throw new LocalError('Esta misión no está disponible.', 404);
      const checkpointKey = travelOnly || unified ? 'travelQuickReview' : 'quickReview';
      const travelStarter = travelLesson.exercises[0];
      const archive = unified ? archivedReviewLessons(state) : [];
      const archiveById = new Map(
        archive.map(({ lesson, version }) => [lesson.id, { lesson, version }]),
      );
      const lessons = travelOnly
        ? [travelLesson]
        : [
            ...Object.values(content.lessons),
            ...(courseOnly ? [] : [travelLesson]),
            ...archive.map(({ lesson }) => lesson),
          ];
      const update =
        method === 'POST'
          ? z
              .discriminatedUnion('action', [
                z
                  .object({
                    action: z.literal('draft'),
                    token: z.string(),
                    answer: draftAnswerSchema,
                  })
                  .strict(),
                z
                  .object({
                    action: z.literal('answer'),
                    token: z.string(),
                    answer: answerSchema,
                    showTranscriptOnFeedback: z.boolean().optional(),
                  })
                  .strict(),
                z
                  .object({
                    action: z.literal('listened'),
                    token: z.string(),
                    playback: formalListeningPlaybackSchema,
                  })
                  .strict(),
                z
                  .object({
                    action: z.enum([
                      'dismiss',
                      'hint',
                      'transcript',
                      'listenWithHelp',
                      'prepare',
                      'continue',
                      'retry',
                    ]),
                    token: z.string(),
                  })
                  .strict(),
              ])
              .parse(body)
          : undefined;
      const checkpoints = state.travelReviewCheckpoints ?? {};
      const missionTargets = archivedChapter
        ? new Set(
            mission
              ? archivedChapter.missionTargets[mission]
              : Object.values(archivedChapter.missionTargets).flat(),
          )
        : adventure
          ? new Set(
              [
                ...activeChapter.missions
                  .filter(({ id }) => !mission || id === mission)
                  .flatMap(({ steps }) => steps),
                ...chapterPractice
                  .filter(({ step }) => !mission || step.reviewMissionId === mission)
                  .map(({ step }) => step),
              ].flatMap((step) =>
                step.type === 'exercise' && (step.lessonId || activeChapter.reviewedHomeCore)
                  ? (
                      step.targets ??
                      exerciseEvidenceTargets(step.exercise, step.lessonId ?? travelLesson.id)
                    ).map(({ targetId }) => canonicalLearningId(targetId))
                  : [],
              ),
            )
          : mission
            ? reviewTargetsForMission(mission)
            : undefined;
      const reviewCandidates = () =>
        createUnifiedReviewCandidates(state, reviewContent, archive, chapterPractice).filter(
          ({ exerciseId }) => !chapterScoped || adventureExercises.has(exerciseId),
        );
      const mayNeedListeningConfirmation =
        unified &&
        state.unifiedLearning.evidence.some(
          (event) => event.assistedListening || event.listening?.mode === 'supported',
        );
      const candidates = mayNeedListeningConfirmation
        ? await resolveReviewListeningCandidates(
            state,
            reviewCandidates(),
            this.options.resolveListeningRecording,
          )
        : undefined;
      const recent = recentExercises();
      let cachedPlans: ReturnType<typeof unifiedReviewPlans> | undefined;
      const plans = () =>
        (cachedPlans ??= unifiedReviewPlans(
          state,
          content,
          candidates ?? reviewCandidates(),
          now,
          mission,
          missionTargets,
          chapterPractice.flatMap(({ definitions }) => definitions ?? []),
          recent,
        ));
      const planFor = (key?: string) => plans().find(({ row }) => row.key === key);
      const nextRemediation = (key?: string, error?: LearningError) => {
        const plan = planFor(key);
        return plan && planRemediation(plan, recent, error);
      };
      const confirmationPlan = (saved: QuickCheckpoint) => {
        if (!mayNeedListeningConfirmation || !saved.reviewKey) return;
        const plan = planFor(saved.reviewKey);
        if (plan?.mastery.pendingListeningConfirmation) return plan;
      };
      const canResumeConfirmation = (saved: QuickCheckpoint) => {
        const plan = confirmationPlan(saved);
        if (!plan || saved.remediation?.phase === 'support') return true;
        const remediation = saved.remediation;
        if (saved.result && (!remediation || !plan.mastery.pendingErrors.length)) return true;
        if (!remediation && plan.mastery.pendingErrors.length) return false;
        return plan.candidates.some(
          (item) =>
            item.exerciseId === saved.exerciseId &&
            (!remediation ||
              (canConfirmRemediation(plan, item, remediation.error) &&
                (saved.result || !recent.has(item.exerciseId)))),
        );
      };
      const nextForSaved = (saved: QuickCheckpoint) => {
        const next = nextRemediation(saved.reviewKey, saved.remediation?.error);
        if (next?.phase !== 'waiting' || !confirmationPlan(saved)) return next;
        return nextRemediation(saved.reviewKey) ?? next;
      };
      const waitingView = () =>
        done({ waitingForConfirmation: true, reason: 'remediation' } satisfies QuickReviewResponse);
      const scope = {
        key: scopedKey,
        saved: scopedKey ? own(checkpoints, scopedKey) : state[checkpointKey],
      };
      const recovery = unified
        ? [
            ...Object.entries(checkpoints).map(([key, saved]) => ({ key, saved })),
            { key: undefined, saved: state.travelQuickReview },
          ]
            .filter(
              ({ key, saved }) =>
                saved?.reviewKey &&
                (saved.remediation ||
                  (target &&
                    key?.startsWith('sydney-draft:') &&
                    !planFor(saved.reviewKey)?.mastery.pendingErrors.length)) &&
                (!chapterScoped || adventureExercises.has(saved.exerciseId)) &&
                (!target || saved.reviewKey === target) &&
                (!missionTargets ||
                  missionTargets.has(saved.reviewKey.slice(saved.reviewKey.indexOf(':') + 1))),
            )
            .sort(
              (a, b) =>
                Number(b.key?.startsWith('remediation:')) -
                Number(a.key?.startsWith('remediation:')),
            )
        : [];
      const isWaiting = ({ saved }: typeof scope) => {
        if (!saved?.remediation) return false;
        const completedSupport = saved.remediation.phase === 'support' && saved.result?.correct;
        return (
          (completedSupport || !canResumeConfirmation(saved)) &&
          nextForSaved(saved)?.phase === 'waiting'
        );
      };
      const slot =
        (update && [scope, ...recovery].find(({ saved }) => saved?.token === update.token)) ||
        recovery.find((entry) => target || !isWaiting(entry)) ||
        (!target && isWaiting(scope) ? { ...scope, saved: undefined } : scope);
      const previous = slot.saved;
      let reviewTeaching: ReadonlySet<string> | undefined;
      const contextReady = (id: string) =>
        homeReviewContextReady(id, (reviewTeaching ??= formalTeachingKeys(state.unifiedLearning)));
      const reviewDigest = (id: string) => {
        const reviewed = adventureExercises.get(id)?.reviewedDigest;
        if (reviewed || !changedHomeQuestion(id)) return reviewed;
        const step = travelPracticeStep(id);
        return step && rpgAssessmentDigest(step);
      };
      const currentDigest = previous && reviewDigest(previous.exerciseId);
      const savedAuthored = previous && adventureExercises.get(previous.exerciseId);
      const revisedAssessment =
        previous &&
        currentDigest &&
        (previous.assessmentDigest
          ? previous.assessmentDigest !== currentDigest
          : changedHomeQuestion(previous.exerciseId) ||
            revisedHongKongReview(previous.exerciseId, savedAuthored?.version));
      const remove = (key: string | undefined) => {
        if (key) delete checkpoints[key];
        else delete state[checkpointKey];
      };
      const save = (next: QuickCheckpoint) => {
        const key =
          unified && next.remediation && next.reviewKey
            ? `remediation:${next.reviewKey}`
            : scopedKey;
        if (key) set((state.travelReviewCheckpoints ??= checkpoints), key, next);
        else state[checkpointKey] = next;
        if (next.remediation && previous?.reviewKey === next.reviewKey && slot.key !== key)
          remove(slot.key);
      };
      const savedLesson =
        savedAuthored?.lesson ??
        (previous &&
          lessons.find(
            (lesson) =>
              lesson.id === previous.lessonId &&
              lesson.exercises.some(({ id }) => id === previous.exerciseId),
          ));
      const savedExercise =
        savedAuthored?.step.exercise ??
        savedLesson?.exercises.find((e) => e.id === previous?.exerciseId);
      const existing =
        savedLesson &&
        savedExercise &&
        (savedAuthored ||
          savedLesson.id === travelLesson.id ||
          taughtForReview(state, savedLesson.id, savedExercise) ||
          reviewStarterWord(savedLesson, savedExercise))
          ? savedExercise
          : undefined;
      if (
        previous &&
        existing &&
        !savedAuthored &&
        savedLesson?.id !== travelLesson.id &&
        !taughtForReview(state, previous.lessonId, existing)
      )
        previous.starter = true;
      let definitions: ReturnType<typeof formalDefinitions> | undefined;
      const archivedLessons = archive.map(({ lesson }) => lesson);
      const definitionsFor = (authored?: ChapterPractice) =>
        authored?.definitions?.length
          ? formalDefinitions(reviewContent, archivedLessons, authored.definitions)
          : (definitions ??= formalDefinitions(reviewContent, archivedLessons));
      const prerequisiteFor = (lesson: CourseLesson, exercise: CourseExercise) => {
        const authored = adventureExercises.get(exercise.id);
        return reviewPrerequisites(
          reviewContent,
          lesson,
          exercise,
          formalTeachingKeys(state.unifiedLearning),
          definitionsFor(authored),
          authored?.step.requires,
        );
      };
      const reviewStep = (saved: QuickCheckpoint, exerciseId: string) =>
        adventureExercises.get(exerciseId)?.step ??
        (saved.lessonId === travelLesson.id ? travelPracticeStep(exerciseId) : undefined);
      const reviewListeningItem = (saved: QuickCheckpoint, exerciseId: string) => {
        const step = reviewStep(saved, exerciseId);
        if (step?.audio)
          return travelListeningItem(
            adventureExercises.get(exerciseId)?.chapterId ?? 'home',
            step.id,
            step.audio,
          );
      };
      if (previous && existing && !previous.result && (previous.listened || previous.listening)) {
        const item = reviewListeningItem(previous, existing.id);
        const proof = item && (await this.currentListeningPlayback(item, previous.listening));
        if (proof) {
          previous.listened = true;
        } else {
          delete previous.listened;
          delete previous.listening;
        }
      }
      const forReview = (
        saved: QuickCheckpoint,
        exercise: CourseExercise,
        waiting = false,
      ): QuickReviewState => {
        const authored = adventureExercises.get(exercise.id);
        const step = reviewStep(saved, exercise.id);
        const archivedStep =
          saved.lessonId === travelLesson.id && !step
            ? archivedTravelReviewStep(state, exercise.id)
            : undefined;
        const lesson =
          saved.starter && saved.lessonId !== travelLesson.id
            ? lessons.find((entry) => entry.id === saved.lessonId)
            : undefined;
        const word = lesson && reviewStarterWord(lesson, exercise);
        const material =
          unified && !saved.starter && !saved.result && !waiting
            ? (authored?.lesson ??
              lessons.find(
                ({ id, exercises }) =>
                  id === saved.lessonId && exercises.some((item) => item.id === exercise.id),
              ))
            : undefined;
        const prerequisites = material && prerequisiteFor(material, exercise);
        const instruction = prerequisites?.instruction;
        const unavailable =
          material && (!prerequisites || (prerequisites.missing.length && !instruction));
        if (
          !waiting &&
          !instruction &&
          !unavailable &&
          !saved.result &&
          exercise.passage &&
          (update?.token !== saved.token || update.action === 'prepare')
        )
          recordSourceExposure(
            state.unifiedLearning,
            authored,
            saved.reason === 'remediation' ? 'remediation' : 'review',
            saved.token,
            now,
            'reading',
          );
        const guidedSuccess =
          saved.remediation?.phase === 'support' &&
          !!saved.result?.correct &&
          state.unifiedLearning.evidence.some(
            (event) =>
              event.id === saved.token &&
              learningEvidenceOutcome(event) === 'target' &&
              event.aids.includes('guided') &&
              event.remediates?.includes(saved.remediation!.error) &&
              (!saved.reviewKey ||
                event.targets.some((t) => unifiedMasteryKey(t) === saved.reviewKey)),
          );
        // Writing credit alone cannot confirm the requested grammar, even on a later review.
        // El crédito de escritura no confirma la gramática solicitada, ni en un repaso posterior.
        const form = reviewQuestionForm(saved);
        const formHint = form?.feedback;
        const requestedForm =
          (form?.indirectOnly || saved.remediation?.phase !== 'support') && form?.prompt;
        const basePrompt = exercise.promptEs.replace(
          'la playa sigue cerrado',
          'la playa sigue cerrada',
        );
        const prompt = form?.indirectOnly
          ? basePrompt.replace(' Puedes hacer una pregunta directa o pedir confirmación.', '')
          : basePrompt;
        const missingForm =
          formHint &&
          saved.result?.correct &&
          (saved.remediation?.phase === 'support'
            ? !guidedSuccess
            : state.unifiedLearning.evidence.some(
                (event) =>
                  event.id === saved.token &&
                  !event.targets.some((t) => unifiedMasteryKey(t) === saved.reviewKey),
              ));
        const normalListeningSuggested =
          step?.audio &&
          (authored?.step.targets ?? exerciseEvidenceTargets(exercise, saved.lessonId)).some(
            ({ targetId, dimension }) => {
              if (dimension !== 'listening') return false;
              const mastery = getUnifiedMastery(state.unifiedLearning, targetId, dimension);
              return (
                mastery.assistedListeningSuccesses >= 2 &&
                mastery.independentSuccesses === 0 &&
                !mastery.pendingErrors.length
              );
            },
          );
        const listeningConfirmation =
          step?.audio &&
          !saved.result &&
          !saved.guidedListening &&
          saved.remediation?.phase !== 'support' &&
          !!confirmationPlan(saved) &&
          canResumeConfirmation(saved);
        return {
          ...saved,
          chapterId: authored?.chapterId,
          ...(missingForm &&
            saved.result && {
              result: {
                ...saved.result,
                correct: false,
                outcome: 'communication_only' as const,
                communicationOnly: true,
                feedbackEs:
                  'Tu pregunta se entiende. ' +
                  (saved.remediation?.phase === 'support'
                    ? 'Practica ahora la estructura del repaso. '
                    : 'Aún falta comprobar la estructura en otra pregunta. ') +
                  formHint,
              },
            }),
          ...(normalListeningSuggested && { normalListeningSuggested: true }),
          ...(listeningConfirmation && { listeningConfirmation: true }),
          exercise: publicExercise(
            word
              ? {
                  ...exercise,
                  promptEs: `«${word.en}» significa «${word.es}». ${exercise.promptEs}`,
                }
              : { ...exercise, promptEs: requestedForm ? prompt + ' ' + requestedForm : prompt },
          ),
          situation: form?.indirectOnly ? undefined : (step?.situation ?? archivedStep?.situation),
          hintText: step?.hint ?? archivedStep?.hint,
          audio: step?.audio,
          listeningItem: reviewListeningItem(saved, exercise.id),
          authoredAudio: authored?.authoredAudio,
          transcriptText: step?.transcript,
          explanation:
            saved.remediation?.phase === 'support'
              ? (nairobiCorrection(exercise.id, saved.remediation.error) ??
                riskCorrection(exercise.id, saved.remediation.error) ??
                learningErrorFeedback[saved.remediation.error])
              : undefined,
          ...(waiting && { waitingForConfirmation: true }),
          ...(guidedSuccess && { guidedSuccess: true }),
          ...(instruction && { prerequisiteInstruction: { sections: instruction.sections } }),
          ...(unavailable && { prerequisiteUnavailable: true }),
        };
      };
      const create = (
        lesson: CourseLesson,
        exercise: CourseExercise,
        starter = false,
        reason?: LearningReviewReason,
        reviewKey?: string,
        remediation?: QuickCheckpoint['remediation'],
        retry = false,
      ) => {
        const assessmentDigest = reviewDigest(exercise.id);
        const carry =
          revisedAssessment &&
          previous &&
          !previous.result &&
          previous.exerciseId === exercise.id &&
          !changedHomeQuestion(exercise.id);
        const saved: QuickCheckpoint = {
          token: this.id(),
          lessonId: lesson.id,
          exerciseId: exercise.id,
          answer: carry ? previous.answer : {},
          starter,
          reason,
          reviewKey,
          remediation,
          ...(retry && { retry }),
          ...(assessmentDigest && { assessmentDigest }),
          ...(carry && {
            hint: previous.hint,
            transcript: previous.transcript,
            guidedListening: previous.guidedListening,
            prerequisite: previous.prerequisite,
            retry: previous.retry,
          }),
        };
        save(saved);
        // During a rollback, display the same archived Home question used by the grader.
        // Al volver a una versión anterior, muestra la misma pregunta de Casa que se calificará.
        const archivedHome =
          lesson.id === 'travel_home' && archivesByChapter.has('home')
            ? adventureExercises.get(exercise.id)?.step.exercise
            : undefined;
        return done(forReview(saved, archivedHome ?? exercise));
      };
      const createRemediation = (
        next: Exclude<ReturnType<typeof planRemediation>, { phase: 'waiting' } | undefined>,
        key?: string,
      ) =>
        create(next.candidate.lesson, next.candidate.exercise, false, 'remediation', key, {
          phase: next.phase,
          error: next.error,
        });
      const supportAlreadyConfirmed = (saved: QuickCheckpoint) =>
        saved.remediation?.phase === 'support' &&
        !!saved.result?.correct &&
        !!plans().find(
          ({ row, mastery }) =>
            row.key === saved.reviewKey &&
            !mastery.pendingErrors.includes(saved.remediation!.error),
        );
      const resumeSupported = (saved: QuickCheckpoint, exercise: CourseExercise) => {
        if (saved.remediation?.phase !== 'support' || !saved.result?.correct) return;
        const next = nextForSaved(saved);
        if (next?.phase === 'waiting') return done(forReview(saved, exercise, true));
        if (
          next?.phase === 'confirmation' ||
          (next?.phase === 'support' && next.error !== saved.remediation.error)
        )
          return createRemediation(next, saved.reviewKey);
      };
      const superseded =
        !!previous &&
        (!!revisedAssessment ||
          (!unified && previous.lessonId === 'travel_home' && !contextReady(previous.exerciseId)) ||
          !canResumeConfirmation(previous));
      if (superseded && previous) {
        remove(slot.key);
        const next = nextForSaved(previous);
        if (next && next.phase !== 'waiting') return createRemediation(next, previous.reviewKey);
        if (next?.phase === 'waiting' && (target || update?.token === previous.token))
          return waitingView();
      }
      if (update) {
        if (!superseded && previous && existing && update.token === previous.token) {
          if (update.action === 'continue' && unified) {
            if (supportAlreadyConfirmed(previous)) {
              remove(slot.key);
              return done(null);
            }
            return resumeSupported(previous, existing) ?? done(forReview(previous, existing));
          }
          if (
            update.action === 'retry' &&
            previous.result &&
            previous.remediation?.phase === 'support'
          ) {
            const next = nextRemediation(previous.reviewKey, previous.remediation.error);
            if (next?.phase === 'confirmation' || next?.phase === 'waiting')
              return done(forReview(previous, existing));
            return create(
              savedLesson!,
              existing,
              previous.starter,
              previous.reason,
              previous.reviewKey,
              previous.remediation,
              true,
            );
          }
          if (update.action === 'dismiss' && previous.result) {
            if (unified && previous.remediation?.phase === 'support')
              return done(forReview(previous, existing));
            remove(slot.key);
            return done(null);
          }
          if (!previous.result) {
            const step = reviewStep(previous, existing.id);
            if (update.action === 'draft') {
              previous.answer = update.answer;
              if (unified) return done(null);
            }
            if (
              update.action === 'hint' &&
              (step?.hint || archivedTravelReviewStep(state, existing.id)?.hint)
            )
              previous.hint = true;
            if (update.action === 'transcript' && step?.transcript && !previous.transcript) {
              previous.transcript = true;
              recordSourceExposure(
                state.unifiedLearning,
                savedAuthored,
                previous.reason === 'remediation' ? 'remediation' : 'review',
                previous.token,
                now,
                'transcript',
              );
            }
            if (update.action === 'listenWithHelp' && step?.audio) previous.guidedListening = true;
            if (update.action === 'listened') {
              const item = reviewListeningItem(previous, existing.id);
              if (
                item &&
                (update.playback.mode === 'independent' || previous.guidedListening) &&
                (await this.verifyListeningPlayback(
                  { ...item, attemptScope: previous.token },
                  update.playback,
                ))
              ) {
                previous.listened = true;
                previous.listening = keepListeningPlayback(previous.listening, update.playback);
              }
            }
            const archivedVersion = archiveById.get(previous.lessonId);
            const isArchived = savedLesson === archivedVersion?.lesson;
            const prerequisites =
              unified &&
              !previous.starter &&
              (update.action === 'prepare' || update.action === 'answer')
                ? prerequisiteFor(savedLesson!, existing)
                : undefined;
            if (update.action === 'prepare' && prerequisites?.instruction) {
              const version =
                savedAuthored?.version ??
                (isArchived ? archivedVersion?.version : undefined) ??
                (previous.lessonId === travelLesson.id
                  ? `home:${chapter.revision}`
                  : studyMaterialVersion(content, previous.lessonId));
              recordReviewInstruction(
                state.unifiedLearning,
                savedLesson!,
                existing,
                prerequisites.instruction,
                now,
                previous.token,
                version,
                savedAuthored &&
                  rpgIntroductionTargets(
                    prerequisites.instruction.teaches,
                    definitionsFor(savedAuthored),
                  ),
              );
              previous.prerequisite = 'prepared';
            }
            if (update.action === 'answer') {
              if (unified && !previous.starter && (!prerequisites || prerequisites.missing.length))
                return done(forReview(previous, existing));
              if (step?.audio && !previous.listened && !previous.transcript)
                return done(forReview(previous, existing));
              const aids: LearningAid[] = [];
              if (previous.starter) aids.push('starter');
              if (previous.hint) aids.push('hint');
              if (previous.transcript) aids.push('transcript');
              if (
                previous.remediation?.phase === 'support' ||
                previous.guidedListening ||
                previous.listening?.mode === 'supported'
              )
                aids.push('guided');
              if (previous.retry) aids.push('retry');
              const gradingContent =
                isArchived && savedLesson
                  ? { ...content, lessons: { ...content.lessons, [savedLesson.id]: savedLesson } }
                  : reviewContent;
              previous.result = this.attempt(
                state,
                gradingContent,
                {
                  lessonId: previous.lessonId,
                  exerciseId: previous.exerciseId,
                  clientAttemptId: previous.token,
                  answer: update.answer,
                  hintUsed: aids.length > 0,
                },
                aids,
                undefined,
                {
                  source: previous.reason === 'remediation' ? 'remediation' : 'review',
                  questionForm: reviewQuestionForm(previous),
                  listening: previous.listening,
                  assistedListening: previous.guidedListening,
                  listeningPrompt: step?.audio,
                  ...(savedAuthored && {
                    authored: savedAuthored,
                    sources:
                      adventures.get(savedAuthored.chapterId)?.exercises ?? adventureExercises,
                    contentVersion: savedAuthored.version,
                  }),
                  ...(previous.prerequisite && { aids: ['guided'] }),
                  ...(isArchived && { contentVersion: archivedVersion?.version }),
                  ...(previous.remediation &&
                    (previous.remediation.phase === 'support' ||
                      step?.exercise.transportForms ||
                      step?.exercise.museumEnglish ||
                      step?.exercise.projectEnglish ||
                      step?.exercise.timelineEnglish ||
                      step?.exercise.briefingEnglish ||
                      step?.exercise.lodgingEnglish) && {
                      remediates: [previous.remediation.error],
                      ...((step?.exercise.transportForms ||
                        step?.exercise.museumEnglish ||
                        step?.exercise.projectEnglish ||
                        step?.exercise.timelineEnglish ||
                        step?.exercise.briefingEnglish ||
                        step?.exercise.lodgingEnglish) && {
                        errors: [previous.remediation.error],
                      }),
                    }),
                  ...(step?.audio &&
                    !previous.listened &&
                    !(savedAuthored?.authoredAudio && previous.transcript) && {
                      evidenceOutcome: 'ungradable',
                    }),
                },
              );
              if (update.showTranscriptOnFeedback && step?.transcript && !previous.transcript)
                recordSourceExposure(
                  state.unifiedLearning,
                  savedAuthored,
                  previous.reason === 'remediation' ? 'remediation' : 'review',
                  previous.token,
                  now,
                  'transcript',
                );
              previous.answer = update.answer;
              const progress = adventure ? journey() : state;
              if (
                !archivedChapter &&
                progress.story &&
                progress.travel &&
                (travelOnly || unified) &&
                mission &&
                !(
                  isHomeChapter &&
                  activeChapter.studySnapshots &&
                  mission === 'bag' &&
                  !progress.story.events['returned-sam-bag']
                ) &&
                !previous.starter &&
                (!step?.audio || previous.listened) &&
                previous.result.correct
              ) {
                recordStoryReview(
                  definition,
                  progress.story,
                  mission,
                  storyContext(
                    progress.story,
                    progress.travel,
                    state.travelLearning,
                    state.unifiedLearning,
                    definition,
                    activeChapter,
                  ),
                );
                if (
                  isHomeChapter &&
                  activeChapter.studySnapshots &&
                  mission === 'bag' &&
                  progress.story.quests['review-bag']?.status === 'completed' &&
                  progress.story.events['returned-sam-bag'] &&
                  progress.story.inventory['sam-postcard'] &&
                  activeChapter.missions.every(
                    (m) =>
                      m.optional ||
                      progress.travel?.completed[m.id] ||
                      progress.travel?.cleared?.some((id) => id === m.id),
                  )
                )
                  progress.travel.stamps.home ??= new Date(now).toISOString();
              }
            }
          }
        }
      }
      if (!superseded && previous && existing) {
        const confirmed = unified && !update && supportAlreadyConfirmed(previous);
        if (confirmed) remove(slot.key);
        if (unified && !update && !confirmed) {
          const resumed = resumeSupported(previous, existing);
          if (resumed) return resumed;
        }
        if (!confirmed) return done(forReview(previous, existing));
      }
      if (unified) {
        if (!chapterScoped && mission && !chapter.missions.some((item) => item.id === mission))
          throw new LocalError('Esta misión no está disponible.', 404);
        const availablePlans = plans();
        if (
          mission &&
          activeChapter.missions.some(({ id, optional }) => id === mission && optional)
        ) {
          const priority = ({ row, mastery }: (typeof availablePlans)[number]) =>
            row.reason === 'remediation'
              ? 0
              : row.reason === 'due'
                ? 1
                : mastery.independentSuccesses === 0
                  ? 2
                  : 3;
          availablePlans.sort((a, b) => priority(a) - priority(b));
        }
        for (const plan of availablePlans) {
          if (target && plan.row.key !== target) continue;
          if (plan.mastery.pendingErrors.length) {
            const next = planRemediation(plan, recent);
            if (next && next.phase !== 'waiting') return createRemediation(next, plan.row.key);
          } else if (plan.candidates.length) {
            const [candidate] = plan.candidates;
            return create(
              candidate.lesson,
              candidate.exercise,
              false,
              plan.row.reason,
              plan.row.key,
            );
          }
        }
        const waiting = recovery.find(isWaiting)?.saved;
        const waitingExercise =
          waiting &&
          (adventureExercises.get(waiting.exerciseId)?.step.exercise ??
            lessons
              .find(({ id }) => id === waiting.lessonId)
              ?.exercises.find(({ id }) => id === waiting.exerciseId));
        if (waiting?.remediation?.phase === 'support' && waitingExercise)
          return done(forReview(waiting, waitingExercise, true));
        if (
          availablePlans.some(
            (plan) =>
              (!target || plan.row.key === target) &&
              (plan.mastery.pendingListeningConfirmation || plan.row.waitingForConfirmation) &&
              planRemediation(plan, recent)?.phase === 'waiting',
          )
        )
          return waitingView();
        if (target)
          throw new LocalError('Por ahora falta otra pregunta para practicar esta habilidad.', 404);
        if (chapterScoped)
          throw new LocalError('Aún no hay un repaso disponible para este capítulo.', 404);
        if (travelStarter) return create(travelLesson, travelStarter, true);
        for (const lesson of lessons) {
          const exercise = lesson.exercises.find((item) => reviewStarterWord(lesson, item));
          if (exercise) return create(lesson, exercise, true);
        }
        throw new LocalError('No hay ejercicios instalados.', 404);
      }
      if (travelOnly) {
        if (mission && !chapter.missions.some((item) => item.id === mission))
          throw new LocalError('Esta misión no está disponible.', 404);
        const plan = travelReviewPlans(state, now, mission).find(
          (entry) => entry.candidates.length && (!target || learningKey(entry.target) === target),
        );
        if (plan) return create(travelLesson, plan.candidates[0].exercise, false, plan.reason);
        if (target)
          throw new LocalError('Esta habilidad todavía no tiene un repaso disponible.', 404);
        return create(travelLesson, travelStarter, true);
      }
      const ranked = [...state.mastery].sort(
        (a, b) =>
          Number(Date.parse(b.nextReviewAt) <= now) - Number(Date.parse(a.nextReviewAt) <= now) ||
          a.value - b.value ||
          Date.parse(a.lastPracticedAt) - Date.parse(b.lastPracticedAt),
      );
      for (const target of ranked) {
        for (const lesson of lessons) {
          const exercise = lesson.exercises.find(
            (e) =>
              e !== travelStarter &&
              (lesson.id !== 'travel_home' || contextReady(e.id)) &&
              taughtForReview(state, lesson.id, e) &&
              e.dimension === target.dimension &&
              (target.dimension.startsWith('vocabulary_')
                ? e.vocabularyIds?.includes(target.targetId)
                : e.skillId === target.targetId),
          );
          if (exercise) return create(lesson, exercise);
        }
      }
      if (courseOnly || !travelStarter) {
        for (const lesson of lessons) {
          const exercise = lesson.exercises.find((item) => reviewStarterWord(lesson, item));
          if (exercise) return create(lesson, exercise, true);
        }
        throw new LocalError('No hay ejercicios instalados.', 404);
      }
      return create(travelLesson, travelStarter, true);
    }
    if (route === '/v1/me/export')
      return done({
        format: 'lingoquest-backup',
        formatVersion: 2,
        exportedAt: new Date(now).toISOString(),
        state,
        progress: progress(state, now),
        privacy: { storedOnDevice: true, recordingsStored: false, onlineServices: false },
      });
    if (route === '/v1/me/import' && method === 'POST') {
      const input = z.object({ backup: z.unknown() }).strict().parse(body);
      if (utf8Bytes(JSON.stringify(input.backup)).length > MAX_BACKUP_BYTES)
        throw new LocalError('La copia supera el tamaño permitido.');
      if (
        typeof input.backup === 'object' &&
        input.backup !== null &&
        'formatVersion' in input.backup &&
        input.backup.formatVersion !== 2
      )
        throw new LocalError(
          'Este respaldo pertenece al curso de desarrollo anterior. Conserva el archivo; el nuevo curso necesita progreso nuevo.',
          409,
          'BACKUP_VERSION_UNSUPPORTED',
        );
      const imported = backupSchema.parse(input.backup);
      const next = {
        ...imported.state,
        unifiedLearning: migrateUnifiedLearning(imported.state),
        challengeHistory: freezeChallengeHistory(
          imported.state.challengeHistory,
          imported.state.runs,
        ),
        user: { ...imported.state.user, email: undefined, isGuest: false },
        runs: {},
        runRequests: {},
      } as OfflineState;
      if (
        next.unifiedLearning.evidence.some(
          (e) => e.materialVersion === 'london:7' && !e.previousIdentity,
        )
      ) {
        const london = installedAdventure((await this.options.getChapterCards?.('london')) ?? null);
        if (london?.version === 'london:8') migrateLondonEvidence(next, london.exercises);
      }
      if (hasSingaporeCorrections(next)) {
        const singapore = installedAdventure(
          (await this.options.getChapterCards?.('singapore')) ?? null,
        );
        if (singapore?.version === 'singapore:8')
          migrateSingaporeEvidence(next, singapore.exercises);
      }
      if (hasSydneyCorrections(next)) {
        const sydney = installedAdventure(
          (await this.options.getChapterCards?.('australia')) ?? null,
        );
        if (sydney) migrateSydneyEvidence(next, sydney.exercises);
      }
      if (hasTokyoCorrections(next)) {
        const tokyo = installedAdventure((await this.options.getChapterCards?.('tokyo')) ?? null);
        if (tokyo?.version === 'tokyo:8') migrateTokyoEvidence(next, tokyo.exercises);
      }
      if (hasIstanbulCorrections(next)) {
        const istanbul = installedAdventure((await this.options.getChapterCards?.('rome')) ?? null);
        if (istanbul?.version === 'rome:21') migrateIstanbulEvidence(next, istanbul.exercises);
      }
      if (hasParisCorrections(next)) {
        const paris = installedAdventure((await this.options.getChapterCards?.('paris')) ?? null);
        if (paris) migrateParisEvidence(next, paris.chapter, paris.exercises, this.id);
      }
      for (const [chapterId, local] of Object.entries(state.chapterProgress ?? {})) {
        if (!local.bandExit && !local.b2Exit) continue;
        const chapters = (next.chapterProgress ??= {});
        const dest = own(chapters, chapterId) ?? { travel: emptyTravel() };
        if (local.b2Exit) dest.b2Exit = mergeB2History(local.b2Exit, dest.b2Exit, now);
        if (local.bandExit) dest.bandExit = mergeExitHistory(local.bandExit, dest.bandExit, now);
        set(chapters, chapterId, dest);
      }
      const journeys = Object.values(next.chapterProgress ?? {}).flatMap(({ travel, study }) => [
        travel,
        study,
      ]);
      for (const travel of [next.travel, next.homeStudy, ...journeys]) {
        for (const saved of [travel?.active, ...Object.values(travel?.paused ?? {})]) {
          if (!saved || saved.result || saved.finished) continue;
          if (saved.audioPlayed || saved.listening) saved.token = this.id();
          delete saved.audioPlayed;
          delete saved.listening;
        }
      }
      for (const saved of [
        next.quickReview,
        next.travelQuickReview,
        ...Object.values(next.travelReviewCheckpoints ?? {}),
      ]) {
        if (!saved || saved.result) continue;
        if (saved.listened || saved.listening) saved.token = this.id();
        delete saved.listened;
        delete saved.listening;
      }
      return { state: next, value: { restored: true, progress: progress(next, now) } };
    }
    if (route === '/v1/me' && method === 'DELETE') {
      const next = this.initial();
      return { state: next, value: { deleted: true, recordingsStored: false } };
    }
    if (route === '/v1/me/settings' || (route === '/v1/me' && method === 'PATCH')) {
      Object.assign(state.user, profileSchema.parse(body));
      return done({ user: state.user });
    }
    const lessonMatch = route.match(/^\/v1\/lessons\/([^/]+)(\/complete)?$/);
    if (lessonMatch) {
      const lesson = own(content.lessons, lessonMatch[1]);
      if (!lesson) throw new LocalError('Esta lección no está instalada.', 404);
      if (lessonMatch[2]) {
        const input = z
          .object({ checkpoint: lessonCheckpointSchema.optional() })
          .strict()
          .parse(body ?? {});
        const prior = own(state.lessonCheckpoints ?? {}, lesson.id);
        const version = studyMaterialVersion(content, lesson.id);
        const skipped =
          prior?.skippedVersion === version &&
          (!input.checkpoint || prior.activityId === input.checkpoint.activityId)
            ? prior.skipped
            : undefined;
        if (
          !lesson.exercises.every(
            (e) =>
              own(state.visitedExercises, lesson.id)?.includes(e.id) || skipped?.includes(e.id),
          )
        )
          throw new LocalError(
            'Practica los ejercicios primero. Puedes continuar aunque te equivoques.',
            409,
            'LESSON_INCOMPLETE',
          );
        let xpAwarded = 0;
        if (!state.completedLessons.includes(lesson.id)) {
          state.completedLessons.push(lesson.id);
          state.xp += 25;
          xpAwarded = 25;
        }
        if (!state.learningDays.includes(today(now))) state.learningDays.push(today(now));
        if (input.checkpoint) {
          const checkpoints = (state.lessonCheckpoints ??= {});
          if (
            prior?.activityId === input.checkpoint.activityId &&
            prior.stage === input.checkpoint.stage
          )
            return done({
              completed: true,
              pending: false,
              xpAwarded: 0,
              progress: progress(state, now),
              learning: studyLearningStatus(
                state.unifiedLearning,
                state.completedLessons,
                content,
                lesson,
                now,
              ),
              checkpoint: prior,
            });
          const next = {
            ...input.checkpoint,
            skipped,
            skippedVersion: skipped ? version : undefined,
            xp: input.checkpoint.xp + xpAwarded,
          };
          set(checkpoints, lesson.id, next);
        }
        return done({
          completed: true,
          pending: false,
          xpAwarded,
          progress: progress(state, now),
          learning: studyLearningStatus(
            state.unifiedLearning,
            state.completedLessons,
            content,
            lesson,
            now,
          ),
          checkpoint: own(state.lessonCheckpoints ?? {}, lesson.id),
        });
      }
      return done({
        ...lesson,
        exercises: lesson.exercises.map(publicExercise),
        contentVersion: 1,
        contentStatus: 'draft',
        mode: 'offline',
      });
    }
    if (route === '/v1/attempts' && method === 'POST') {
      const input = z
        .object({
          checkpoint: lessonCheckpointSchema.optional(),
          learningSource: z.enum(['study', 'review']).optional(),
        })
        .passthrough()
        .parse(body);
      const { checkpoint, learningSource, ...answer } = input;
      const parsed = attemptSchema.parse(answer);
      if (parsed.lessonId === travelLesson.id && travelPracticeStep(parsed.exerciseId)?.audio)
        throw new LocalError(
          'Abre la actividad para escuchar el mensaje antes de responder.',
          409,
          'LISTENING_REQUIRED',
        );
      const prior = own(state.lessonCheckpoints ?? {}, parsed.lessonId);
      const studyAids: UnifiedLearningAid[] = [];
      if (checkpoint?.retry) studyAids.push('answer_shown');
      if (checkpoint?.referenceUsed || (checkpoint?.hint && !checkpoint.retry))
        studyAids.push('hint', 'translation');
      const result = this.attempt(state, content, parsed, [], undefined, {
        source: learningSource,
        // The Study correction shows the reference answer. / La corrección del curso muestra la respuesta modelo.
        aids: studyAids,
        retry: checkpoint?.retry,
      });
      if (
        checkpoint?.eventId === parsed.clientAttemptId &&
        (!prior || prior.eventId === checkpoint.eventId)
      )
        set((state.lessonCheckpoints ??= {}), parsed.lessonId, {
          ...checkpoint,
          skipped: prior?.skipped,
          skippedVersion: prior?.skippedVersion,
        });
      return done(result);
    }
    if (route === '/v1/reviews/today') {
      if (params.get('source') === 'unified') {
        const all = params.get('all') === 'true';
        const archive = archivedReviewLessons(state);
        const reviews: UnifiedReviewRow[] = unifiedReviewPlans(
          state,
          content,
          await resolveReviewListeningCandidates(
            state,
            createUnifiedReviewCandidates(state, reviewContent, archive, chapterPractice),
            this.options.resolveListeningRecording,
          ),
          now,
          undefined,
          undefined,
          chapterPractice.flatMap(({ definitions }) => definitions ?? []),
          recentExercises(),
        )
          .map(({ row }) => row)
          .filter(
            (row) =>
              all || (row.reason !== 'practice' && (row.canPractice || row.waitingForConfirmation)),
          );
        return done({ reviews, total: reviews.length });
      }
      if (params.get('source') === 'travel') {
        const reviews = travelReviewRows(state, now, params.get('all') === 'true', publicExercise);
        return done({ reviews, total: reviews.length });
      }
      const lessons =
        params.get('source') === 'course'
          ? Object.values(content.lessons)
          : [...Object.values(content.lessons), travelLesson];
      const reviews = state.mastery
        .filter((m) => params.get('all') === 'true' || Date.parse(m.nextReviewAt) <= now)
        .sort((a, b) => a.value - b.value)
        .map((m) => {
          const related = lessons.filter((lesson) =>
            lesson.exercises.some(
              (e) =>
                taughtForReview(state, lesson.id, e) &&
                e.dimension === m.dimension &&
                (m.dimension.startsWith('vocabulary_')
                  ? e.vocabularyIds?.includes(m.targetId)
                  : e.skillId === m.targetId),
            ),
          );
          const lesson =
            [...related].reverse().find((l) => state.completedLessons.includes(l.id)) ?? related[0];
          const vocabulary = lessons
            .flatMap((l) => l.vocabulary ?? [])
            .find((v) => v.id === m.targetId);
          return {
            key: `${m.dimension}:${m.targetId}`,
            skillId: m.skillId,
            targetId: m.targetId,
            dimension: m.dimension,
            targetLabelEs: vocabulary
              ? `${vocabulary.en} · ${vocabulary.es}`
              : (lesson?.title ?? m.skillId),
            mastery: m.value,
            dueAt: m.nextReviewAt,
            due: Date.parse(m.nextReviewAt) <= now,
            lessonId: lesson?.id,
            travel: lesson?.id === travelLesson.id,
            exercises: related
              .flatMap((l) =>
                l.exercises.filter(
                  (e) =>
                    taughtForReview(state, l.id, e) &&
                    e.dimension === m.dimension &&
                    (m.dimension.startsWith('vocabulary_')
                      ? e.vocabularyIds?.includes(m.targetId)
                      : e.skillId === m.targetId),
                ),
              )
              .slice(0, 4)
              .map(publicExercise),
          };
        })
        .filter((review) => params.get('source') !== 'course' || review.lessonId);
      return done({ reviews, total: reviews.length });
    }
    if (route === '/v1/pronunciation/drills')
      return done({ drills: content.speechDrills, provider: 'device', recordingsStored: false });
    if (route === '/v1/speech/assess')
      return done({
        status: 'unscorable',
        provider: 'disabled_offline',
        feedbackEs:
          'Escucha y compara tu grabación en tu dispositivo. No se realiza una evaluación automática ni se envía audio.',
        stored: false,
      });
    if (route === '/v1/missions')
      return done({
        missions: content.missions,
        provider: 'authored_finite_state',
        contentStatus: 'draft',
      });
    if (route === '/v1/placement') {
      if (method === 'GET')
        return done({
          questions: content.placementQuestions.map(publicExercise),
          optional: true,
          contentStatus: 'draft',
        });
      const input = z
        .object({
          assessmentId: z.string().min(8).max(100).optional(),
          answers: z
            .array(z.object({ exerciseId: z.string(), answer: answerSchema }).strict())
            .min(1)
            .max(15),
        })
        .strict()
        .parse(body);
      const correct = new Set<string>();
      const seen = new Set<string>();
      for (const answer of input.answers) {
        if (seen.has(answer.exerciseId)) throw new LocalError('Responde una vez a cada pregunta.');
        seen.add(answer.exerciseId);
        const exercise = content.placementQuestions.find((e) => e.id === answer.exerciseId);
        if (!exercise) throw new LocalError('Pregunta no instalada.');
        const outcome = judgeAnswer(exercise, answer.answer);
        if (outcome === 'target') correct.add(exercise.id);
        recordAssessmentAnswer(
          state,
          exercise,
          {
            id: `placement:course:${input.assessmentId ?? outcome}:${exercise.id}`,
            source: 'placement',
            materialId: 'course-placement',
            materialVersion: studyMaterialVersion(content, exercise.requiredLessonIds?.[0] ?? ''),
            timestamp: now,
            outcome,
          },
          [],
          exercise.requiredLessonIds?.[0],
        );
      }
      return done({
        level: suggestPlacementLevel(content.placementQuestions, input.answers.length, correct),
        correct: correct.size,
        total: input.answers.length,
        feedbackEs:
          'Es una orientación personal, no una certificación. Explora las lecciones a tu ritmo.',
      });
    }
    const requiredHomeMissions = chapter.missions.filter(({ optional }) => !optional);
    const completedHomeMissions = requiredHomeMissions.filter(
      (mission) => state.travel?.completed[mission.id],
    );
    const homeChallengeTaught =
      requiredHomeMissions.length > 0 &&
      completedHomeMissions.length === requiredHomeMissions.length &&
      !!state.travel?.stamps[chapter.id];
    const challengeTrack = (id: string) =>
      adventureChallengeTracks.find((track) => track.id === id);
    const challengeAdventure = (chapterId: string) => {
      const entry = adventures.get(chapterId);
      return entry?.challenges && entry.audit?.challenges && !entry.requiresUpdate
        ? entry
        : undefined;
    };
    let learningGate: ReturnType<typeof challengeLearningGate> | undefined;
    const chapterExercises = [...adventures.values()].flatMap(({ exercises }) =>
      [...exercises.values()].flatMap(({ step, lesson, version, reviewedDigest }) =>
        reviewedDigest
          ? [
              {
                lessonId: lesson.id,
                exercise: step.exercise,
                version,
                requires: step.requires,
                targets: step.targets,
                scenarioTurn: step.scenarioTurn,
              },
            ]
          : [],
      ),
    );
    const challengeGate = () =>
      (learningGate ??= challengeLearningGate(
        state,
        reviewContent,
        chapterExercises,
        formalDefinitions(
          reviewContent,
          [],
          [...adventures.values()].flatMap(({ audit }) => audit?.definitions ?? []),
        ),
      ));
    const rankAdmission = (trackId: string, type: ChallengeType, level: number) => {
      const track = challengeTrack(trackId);
      if (track) {
        const entry = challengeAdventure(track.chapterId);
        const candidates =
          level === 1 ? (entry?.challenges?.[type] ?? []).filter((item) => !item.ungradable) : [];
        const count = challengeQuestionCount(type);
        if (candidates.length < count) return { taught: false, ready: false, items: [] };
        const gate = challengeGate()('adventure', type, candidates, entry?.audit?.challenges);
        const unavailable = new Set([...gate.missingTeaching, ...gate.missingPractice]);
        const items = candidates.filter(({ id }) => !unavailable.has(id)).slice(0, count);
        return {
          taught: candidates.length - gate.missingTeaching.length >= count,
          ready: items.length === count,
          items,
        };
      }
      const home = trackId === HOME_TRAVEL_TRACK;
      const unit = challengeUnit(content, level);
      const taught = home
        ? homeChallengeTaught && level <= availableTravelRanks
        : trackUnlocked(state, content, unit);
      const items = home ? travelChallengeItems(type, level) : questions(content, type, level);
      const complete = items.length === (home ? level + 2 : challengeQuestionCount(type));
      const gate =
        taught && complete ? challengeGate()(home ? 'home' : 'course', type, items) : undefined;
      if (home || !gate?.ready) return { taught, ready: gate?.ready ?? false, items };
      const alternatives = new Map(
        [...adventures.values()].flatMap(({ challenges, audit, version }) =>
          (challenges?.[type] ?? []).map(
            (item) => [item, { version, reviews: audit?.challenges }] as const,
          ),
        ),
      );
      const variation = Object.values(state.runs).filter(
        (run) => run.trackId === 'present_simple' && run.type === type && run.level === level,
      ).length;
      const selected = selectAdventureChallengeVariation(
        items,
        [...alternatives.keys()],
        level,
        variation,
        (item) => challengeGate()('adventure', type, [item], alternatives.get(item)?.reviews).ready,
      );
      const selectedVersion = alternatives.get(selected[0])?.version;
      return {
        taught,
        ready: true,
        items: selected,
        itemVersions: selectedVersion ? { [selected[0].id]: selectedVersion } : undefined,
      };
    };
    const challengeTypes: readonly ChallengeType[] = [
      'grammar_rush',
      'cloze_battle',
      'reading_quest',
    ];
    const firstRankOpen = (trackId: string) =>
      challengeTypes.some((type) => rankAdmission(trackId, type, 1).ready);
    if (route === '/v1/challenges/tracks' && params.get('source') === 'travel') {
      const homeOpen = firstRankOpen(HOME_TRAVEL_TRACK);
      return done({
        tracks: [
          {
            id: HOME_TRAVEL_TRACK,
            titleEs: 'Pruebas de La primera postal',
            descriptionEs:
              'Pon en práctica los saludos, las indicaciones y las descripciones del capítulo.',
            unlocked: homeOpen,
            needsEvidence: homeChallengeTaught && !homeOpen,
            available: requiredHomeMissions.length > 0,
            completedLessons: completedHomeMissions.length,
            requiredLessons: requiredHomeMissions.length,
            published: false,
            rankedAvailable: false,
            highestPracticeLevel: Math.max(
              0,
              ...state.challengeProgress
                .filter((p) => p.trackId === HOME_TRAVEL_TRACK)
                .map((p) => p.highestLevel),
            ),
          },
          ...adventureChallengeTracks.flatMap(
            ({ chapterId, unitId, id, titleEs, descriptionEs }) => {
              const entry = challengeAdventure(chapterId);
              if (!entry) return [];
              const statuses = challengeTypes.map((type) => rankAdmission(id, type, 1));
              const unlocked = statuses.some(({ ready }) => ready);
              const local = own(state.chapterProgress ?? {}, chapterId);
              const lessonIds = ['01', '02', '03', '04'].map((n) => `${unitId}_l${n}`);
              const objectives = entry.chapter.missions.filter(({ objectiveId }) => !!objectiveId);
              const byObjective =
                id === HONG_KONG_TRAVEL_TRACK ||
                id === TORONTO_TRAVEL_TRACK ||
                id === LONDON_TRAVEL_TRACK ||
                id === PARIS_TRAVEL_TRACK ||
                id === CAIRO_TRAVEL_TRACK ||
                id === SINGAPORE_TRAVEL_TRACK ||
                id === TOKYO_TRAVEL_TRACK ||
                id === SYDNEY_TRAVEL_TRACK ||
                id === WELLINGTON_TRAVEL_TRACK ||
                id === NAIROBI_TRAVEL_TRACK ||
                id === ANTARCTICA_TRAVEL_TRACK ||
                id === CAPE_TOWN_TRAVEL_TRACK;
              return [
                {
                  id,
                  chapterId,
                  titleEs,
                  descriptionEs,
                  unlocked,
                  requiredUnitId: unitId,
                  needsEvidence: !unlocked && statuses.some(({ taught }) => taught),
                  available: true,
                  completedLessons: byObjective
                    ? objectives.filter(
                        ({ id }) => local?.travel.completed[id] || local?.study?.completed[id],
                      ).length
                    : lessonIds.filter((id) => state.completedLessons.includes(id)).length,
                  requiredLessons: byObjective ? objectives.length : lessonIds.length,
                  published: false,
                  rankedAvailable: false,
                  highestPracticeLevel: Math.max(
                    0,
                    ...state.challengeProgress
                      .filter((p) => p.trackId === id)
                      .map((p) => p.highestLevel),
                  ),
                },
              ];
            },
          ),
        ],
      });
    }
    if (route === '/v1/challenges/tracks')
      return done({
        tracks: tracks.map((track) => {
          const required = requiredLessons(content, track.requiredUnitId);
          const taught = trackUnlocked(state, content, track.requiredUnitId);
          const unlocked = taught && firstRankOpen(track.id);
          return {
            ...track,
            unlocked,
            needsEvidence: taught && !unlocked,
            completedLessons: required.filter((id) => state.completedLessons.includes(id)).length,
            requiredLessons: required.length,
            available: track.id === 'present_simple' && content.challengeLevels.length > 0,
            published: false,
            rankedAvailable: false,
            highestPracticeLevel: Math.max(
              0,
              ...state.challengeProgress
                .filter((p) => p.trackId === track.id)
                .map((p) => p.highestLevel),
            ),
          };
        }),
        draftNoticeEs:
          'Práctica local sin clasificación. Los resultados permanecen en este dispositivo.',
      });
    const levelMatch = route.match(/^\/v1\/challenges\/tracks\/([^/]+)\/levels$/);
    if (levelMatch) {
      const trackId = levelMatch[1];
      const isHomeTrack = trackId === HOME_TRAVEL_TRACK;
      const track = challengeTrack(trackId);
      if (
        !tracks.some(({ id }) => id === trackId) &&
        !isHomeTrack &&
        !(track && challengeAdventure(track.chapterId))
      )
        throw new LocalError('Tema no disponible.', 404);
      const challengeContent = track?.course ?? (isHomeTrack ? activeTravelCourse : content);
      const type = z
        .enum(['grammar_rush', 'cloze_battle', 'reading_quest'])
        .parse(params.get('type') ?? 'grammar_rush');
      const record = state.challengeProgress.find((p) => p.trackId === trackId && p.type === type);
      return done({
        levels: challengeContent.challengeLevels.map((level) => {
          const unit = track?.unitId ?? challengeUnit(challengeContent, level.level);
          const { taught, ready: unlocked, items } = rankAdmission(trackId, type, level.level);
          return {
            level: level.level,
            nameEs: level.name_es,
            hearts: level.hearts,
            seconds: timeBudget(challengeContent, type, level.level, items),
            unlocked,
            needsEvidence: taught && !unlocked,
            unlockUnit: unit,
            planned: isHomeTrack && level.level > availableTravelRanks,
            bestScore: record?.bestScores[String(level.level)] ?? 0,
          };
        }),
        practiceOnly: true,
      });
    }
    if (route === '/v1/challenges/runs' && method === 'POST') {
      const input = runSchema
        .extend({
          trackId: runSchema.shape.trackId.or(
            z.enum([
              HOME_TRAVEL_TRACK,
              MIAMI_TRAVEL_TRACK,
              HONG_KONG_TRAVEL_TRACK,
              TORONTO_TRAVEL_TRACK,
              LONDON_TRAVEL_TRACK,
              PARIS_TRAVEL_TRACK,
              CAIRO_TRAVEL_TRACK,
              TOKYO_TRAVEL_TRACK,
              SYDNEY_TRAVEL_TRACK,
              WELLINGTON_TRAVEL_TRACK,
              NAIROBI_TRAVEL_TRACK,
              ANTARCTICA_TRAVEL_TRACK,
              CAPE_TOWN_TRAVEL_TRACK,
              SINGAPORE_TRAVEL_TRACK,
            ]),
          ),
        })
        .parse(body);
      const isHomeTrack = input.trackId === HOME_TRAVEL_TRACK;
      const track = challengeTrack(input.trackId);
      const challengeContent = track?.course ?? (isHomeTrack ? activeTravelCourse : content);
      if (input.mode !== 'practice')
        throw new LocalError(
          'Solo hay práctica local, sin clasificación en línea.',
          403,
          'RANKED_DISABLED',
        );
      if (input.trackId !== 'present_simple' && !isHomeTrack && !track)
        throw new LocalError(
          'Este tema aún no forma parte del contenido instalado.',
          404,
          'CONTENT_UNAVAILABLE',
        );
      const fingerprint = JSON.stringify(input);
      const previous = own(state.runRequests, input.clientRequestId);
      if (previous) {
        if (previous.fingerprint !== fingerprint)
          throw new LocalError(
            'Esta solicitud ya se usó con otras reglas.',
            409,
            'IDEMPOTENCY_CONFLICT',
          );
        const run = own(state.runs, previous.runId);
        if (!run) throw new LocalError('La práctica anterior ya no está disponible.', 404);
        finish(state, run, now);
        return done(view(run, now));
      }
      const {
        taught,
        ready,
        items: selected,
        itemVersions,
      } = rankAdmission(input.trackId, input.type, input.level);
      if (!ready)
        throw new LocalError(
          taught
            ? 'Practica las ideas necesarias y acierta sin ayuda para abrir este desafío.'
            : 'Primero completa las lecciones relacionadas. Los desafíos son opcionales y solo usan material aprendido.',
          403,
          'CHALLENGE_LOCKED',
        );
      const items = copy(selected);
      const config = challengeContent.challengeLevels.find((l) => l.level === input.level)!;
      const id = this.id();
      const run: StoredRun = {
        id,
        trackId: input.trackId,
        type: input.type,
        level: input.level,
        mode: 'practice',
        relaxed: input.relaxed,
        items,
        startedAt: now,
        contentVersion: track
          ? challengeAdventure(track.chapterId)?.version
          : isHomeTrack
            ? `home:${chapter.revision}`
            : studyMaterialVersion(content, ''),
        ...(itemVersions && { itemVersions }),
        deadline: input.relaxed
          ? null
          : now + timeBudget(challengeContent, input.type, input.level, items) * 1000,
        heartsInitial: config.hearts,
        hearts: config.hearts,
        position: 0,
        correctCount: 0,
        status: 'active',
        score: 0,
        answers: [],
        submissions: {},
      };
      set(state.runs, id, run);
      set(state.runRequests, input.clientRequestId, { fingerprint, runId: id });
      return done(view(run, now));
    }
    const runMatch = route.match(
      /^\/v1\/challenges\/runs\/([^/]+)\/(current|answers|finish|abandon)$/,
    );
    if (runMatch) {
      const run = own(state.runs, runMatch[1]);
      if (!run) throw new LocalError('No encontramos esta práctica local.', 404);
      const operation = runMatch[2];
      if (operation === 'answers') {
        const input = submissionSchema.parse(body);
        const fingerprint = JSON.stringify(input);
        const previous = own(run.submissions, input.clientSubmissionId);
        if (previous) {
          if (previous.fingerprint !== fingerprint)
            throw new LocalError(
              'La respuesta ya se guardó con otros datos.',
              409,
              'IDEMPOTENCY_CONFLICT',
            );
          return done(previous.result);
        }
        finish(state, run, now);
        if (run.status !== 'active') return done(view(run, now));
        if (input.questionPosition !== run.position + 1)
          throw new LocalError('La pregunta ya cambió.', 409, 'QUESTION_ORDER');
        const exercise = run.items[run.position];
        const outcome = judgeAnswer(exercise, input.answer);
        const materialId = run.trackId === HOME_TRAVEL_TRACK ? travelLesson.id : run.trackId;
        recordAssessmentAnswer(
          state,
          exercise,
          {
            id: `challenge:${run.id}:${run.position}`,
            source: 'challenge',
            materialId,
            materialVersion:
              run.itemVersions?.[exercise.id] ??
              run.contentVersion ??
              (run.trackId === HOME_TRAVEL_TRACK
                ? `home:${chapter.revision}`
                : studyMaterialVersion(content, '')),
            timestamp: now,
            outcome,
          },
          [],
          exercise.requiredLessonIds?.at(-1),
          input.answer,
        );
        const correct = outcome === 'target';
        if (correct) run.correctCount++;
        else if (outcome !== 'ungradable') run.hearts = Math.max(0, run.hearts - 1);
        run.answers.push({
          questionId: exercise.id,
          correct,
          outcome,
          feedbackEs:
            outcome === 'communication_only'
              ? exercise.communicationOnly!.feedbackEs
              : outcome === 'ungradable'
                ? (exercise.ungradable?.feedbackEs ?? 'Faltan datos para evaluar esta respuesta.')
                : outcome === 'context_mismatch'
                  ? exercise.contextMismatch!.feedbackEs
                  : exercise.feedbackEs,
          acceptedAnswer: outcome === 'ungradable' ? '' : displayedAnswer(exercise),
        });
        run.position++;
        finish(state, run, now);
        const value = view(run, now);
        set(run.submissions, input.clientSubmissionId, { fingerprint, result: value });
        return done(value);
      }
      if (operation === 'abandon' && run.status === 'active') {
        run.status = 'abandoned';
        run.reason = 'user_exit';
      } else finish(state, run, now);
      return done(view(run, now));
    }
    throw new LocalError(
      'Esta función no está disponible en la edición sin conexión.',
      404,
      'LOCAL_ROUTE_NOT_FOUND',
    );
  }
}

export { riskNotebook, currentRiskSources } from './risk';
