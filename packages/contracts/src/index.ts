import { z } from 'zod';
export {
  challengeQuestionCount,
  challengeRequiredUnit,
  selectChallengeQuestions,
} from './challenge-selection.ts';
export {
  createPhraseNormalizer,
  equivalentAnswerText,
  equivalentExerciseAnswer,
  exerciseAnswerKey,
  exercisePhraseKey,
  hasMixedLodgingIntent,
  matchMessageFrame,
  judgeAnswer,
  spellingModel,
  normalizeAnswerText,
  type AnswerKey,
  type MuseumReasonPair,
} from './answer-grading.ts';
export {
  hourWord,
  resolveClockHour,
  clockLabel,
  spokenClock,
  resolveClockMinute,
  normalizeMinuteClocks,
} from './clock-times.ts';
export {
  introductionDescription,
  matchesIntroductionName,
  meetsIntroduction,
  playerIntroductionName,
  readIntroduction,
} from './introduction.ts';

export const answerSchema = z
  .object({
    optionId: z.string().max(100).optional(),
    text: z.string().max(2000).optional(),
    tokens: z.array(z.string().max(200)).max(60).optional(),
    matches: z
      .record(z.string().min(1).max(100), z.string().min(1).max(100))
      .refine(
        (pairs) => Object.keys(pairs).length > 0 && Object.keys(pairs).length <= 10,
        'Relaciona entre una y diez parejas.',
      )
      .optional(),
  })
  .strict()
  .refine(
    (a) => Object.values(a).filter((v) => v !== undefined).length === 1,
    'Envía una sola respuesta.',
  );
export type Answer = z.infer<typeof answerSchema>;
export const idSchema = z.string().min(8).max(100);
export const attemptSchema = z
  .object({
    clientAttemptId: idSchema,
    lessonId: z.string().min(1).max(60),
    exerciseId: z.string().min(1).max(100),
    answer: answerSchema,
    hintUsed: z.boolean().optional().default(false),
  })
  .strict();
export type AttemptInput = z.input<typeof attemptSchema>;
export const runSchema = z
  .object({
    clientRequestId: idSchema,
    trackId: z.enum(['present_simple', 'past_simple', 'real_life']),
    level: z.number().int().min(1).max(13),
    mode: z.enum(['practice', 'ranked']),
    type: z.enum(['grammar_rush', 'cloze_battle', 'reading_quest']).default('grammar_rush'),
    relaxed: z.boolean().default(false),
  })
  .strict();
export const submissionSchema = z
  .object({
    clientSubmissionId: idSchema,
    questionPosition: z.number().int().min(1).max(20),
    answer: answerSchema,
  })
  .strict();
export const profileSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    goalMinutes: z.union([z.literal(5), z.literal(10), z.literal(15)]).optional(),
    motivation: z.enum(['travel', 'work', 'life']).optional(),
    reducedMotion: z.boolean().optional(),
  })
  .strict();
export const credentialsSchema = z
  .object({
    email: z
      .string()
      .email()
      .max(254)
      .transform((s) => s.toLowerCase()),
    password: z.string().min(8).max(128),
    name: z.string().trim().min(1).max(60).optional(),
  })
  .strict();

export type ExerciseType =
  'single_choice' | 'meaning' | 'matching' | 'cloze' | 'reorder' | 'correction' | 'short_text';
export type EvidenceDimension =
  'vocabulary_recognition' | 'vocabulary_recall' | 'grammar_understanding' | 'grammar_production';
export const learningErrorSchema = z.enum([
  'risk_probability',
  'risk_source',
  'risk_inference',
  'risk_location',
  'risk_time',
  'risk_scope',
  'risk_status',
  'risk_contrast',
  'risk_concession',
  'risk_double',
  'risk_first',
  'risk_second',
  'risk_would',
  'risk_recommend',
  'risk_unless',
  'risk_precaution',
  'risk_reverse',
  'risk_access',
  'risk_alternative',
  'risk_superseded',
  'risk_evidence',
  'risk_counter',
  'risk_trigger',
  'risk_grouping',
  'risk_paragraph',
  'gallery_person',
  'gallery_scope',
  'gallery_status',
  'gallery_owner',
  'gallery_limit',
  'gallery_order',
  'gallery_reason',
  'gallery_prefer',
  'gallery_rather',
  'gallery_indirect',
  'gallery_base',
  'gallery_paragraph',
  'gallery_grouping',
  'gallery_date',
  'gallery_milestone',
  'gallery_preference',
  'gallery_link',
  'subject_omission',
  'be_omission',
  'be_agreement',
  'third_person',
  'tense',
  'preposition',
  'article',
  'word_order',
  'letter_order',
  'false_friend',
  'vocabulary_sense',
  'countability',
  'quantity_question',
  'quantity_count_question',
  'quantity_mass_question',
  'price_question',
  'request_form',
  'replacement_form',
  'did_base',
  'past_be',
  'past_spelling',
  'past_ending',
  'past_order',
  'vocabulary_form',
  'progressive_spelling',
  'progressive_negative',
  'habit_state',
  'can_base',
  'can_polarity',
  'team_availability',
  'team_state',
  'team_order',
  'going_base',
  'going_question_be',
  'going_question_agreement',
  'going_yes_no_agreement',
  'going_question_base',
  'going_yes_no_base',
  'going_yes_no_order',
  'going_negative_agreement',
  'going_negative',
  'will_base',
  'future_intent',
  'will_polarity',
  'lets_base',
  'how_about_form',
  'plan_reason',
  'plan_time',
  'plan_availability',
  'plan_history',
  'plan_event',
  'plan_agreement',
  'perfect_auxiliary',
  'perfect_agreement',
  'perfect_participle',
  'perfect_word_order',
  'perfect_adverb',
  'perfect_finished_time',
  'miami_timeline_fact',
  'miami_experience_fact',
  'miami_preparation_state',
  'hong_kong_route_fact',
  'hong_kong_comparative_form',
  'hong_kong_comparative_than',
  'hong_kong_rank_fact',
  'hong_kong_rank_form',
  'hong_kong_notice_fact',
  'hong_kong_reason_order',
  'hong_kong_interview_fact',
  'hong_kong_interview_form',
  'toronto_facilities',
  'toronto_requirements',
  'toronto_booking',
  'toronto_calendar',
  'toronto_reply',
  'toronto_exchange',
  'transport_passive',
  'transport_verb',
  'transport_fact',
  'transport_access',
  'transport_clock',
  'transport_trigger',
  'transport_link',
  'indirect_order',
  'transport_certainty',
  'transport_relay',
  'relative_reference',
  'relative_pronoun',
  'relative_order',
  'relative_extra',
  'recommend_gerund',
  'worth_gerund',
  'visitor_match',
  'visitor_reason',
  'visit_constraint',
  'visit_view',
  'advice_base',
  'visit_concession',
  'visit_summary',
  'visit_review',
  'incident_time',
  'incident_person',
  'incident_order',
  'ongoing_form',
  'interruption_form',
  'time_clause',
  'could_request',
  'possible_request',
  'room_type',
  'room_nights',
  'room_fee',
  'room_offer',
  'room_condition',
  'room_promise',
  'promise_owner',
  'promise_deadline',
  'since_for',
  'continuing_state',
  'progressive_been',
  'progressive_ing',
  'how_long',
  'question_order',
  'checkback_order',
  'timeline_subject',
  'timeline_time',
  'timeline_status',
  'timeline_frequency',
  'followup_material',
  'followup_polarity',
  'followup_place',
  'followup_update',
  'followup_condition',
  'briefing_detail',
  'route_condition',
  'relay_order',
  'relay_prohibition',
  'relay_recipient',
  'condition_agreement',
  'reported_form',
  'reported_negative',

  'promise_status',
  'cohesive_reference',
]);
export type LearningError = z.infer<typeof learningErrorSchema>;
export interface Translation {
  en: string;
  es: string;
}
export interface VocabularyItem {
  id: string;
  en: string;
  es: string;
  partOfSpeech: string;
  example: Translation;
  status: 'new' | 'review';
  audioAssetId?: string;
  illustrationAssetId?: string;
}
export interface LessonGrammar {
  skillId: string;
  prerequisiteSkillIds: string[];
  explanationEs: string;
  examples: Translation[];
  taughtForms?: Translation[];
}
export interface DialogueTurn extends Translation {
  speaker: string;
  glosses: Translation[];
}
export interface LessonStage {
  type: 'goal' | 'vocabulary' | 'grammar' | 'dialogue' | 'practice' | 'speaking' | 'recap';
  exerciseIds?: string[];
}
export interface PublicExercise {
  id: string;
  type: ExerciseType;
  promptEs: string;
  sentence?: string;
  options?: { id: string; text: string }[];
  tokens?: string[];
  skillId: string;
  passage?: string;
  difficulty: number;
  vocabularyIds?: string[];
  dimension?: EvidenceDimension;
  contextualGlosses?: Translation[];
  optionsLanguage?: 'en' | 'es';
  matchingPairs?: { id: string; left: string; right: string }[];
  requiredLessonIds?: string[];
}
export interface PublicLesson {
  id: string;
  unitId: string;
  title: string;
  introEs: string;
  examples: { en: string; es: string }[];
  speakingText: string;
  exercises: PublicExercise[];
  estimatedMinutes?: number;
  objectiveEs?: string;
  contextEs?: string;
  cefr?: 'A1' | 'A2' | 'B1' | 'B2';
  order?: number;
  properNames?: string[];
  vocabulary?: VocabularyItem[];
  grammar?: LessonGrammar;
  dialogue?: DialogueTurn[];
  stages?: LessonStage[];
  review?: { vocabularyIds: string[]; skillIds: string[] };
}
export interface User {
  id: string;
  name: string;
  email?: string;
  isGuest: boolean;
  goalMinutes: 5 | 10 | 15;
  motivation: 'travel' | 'work' | 'life';
  reducedMotion: boolean;
}

export function suggestPlacementLevel(
  questions: readonly Pick<PublicExercise, 'id' | 'difficulty'>[],
  answered: number,
  correct: ReadonlySet<string>,
): 'A1' | 'A2' {
  const later = questions.filter((question) => question.difficulty >= 6);
  return answered === questions.length &&
    later.length > 0 &&
    correct.size >= Math.ceil(questions.length * 0.75) &&
    later.filter((question) => correct.has(question.id)).length >= Math.ceil((later.length * 2) / 3)
    ? 'A2'
    : 'A1';
}

export interface Mastery {
  skillId: string;
  targetId?: string;
  dimension?: EvidenceDimension;
  practicedFormats?: ExerciseType[];
  value: number;
  evidenceCount: number;
  unpromptedSuccessCount: number;
  lastPracticedAt: string;
  nextReviewAt: string;
  lastDelayedSuccessAt: string | null;
}
export interface ChallengeProgress {
  trackId: string;
  type: string;
  highestLevel: number;
  bestScores: Record<string, number>;
  badge: boolean;
  mode: 'practice' | 'ranked';
}
export interface Progress {
  user: User;
  completedLessons: string[];
  xp: number;
  learningDays: string[];
  streak: number;
  mastery: Mastery[];
  reviewCount: number;
  challengeProgress: ChallengeProgress[];
  travelStamps?: Record<string, string>;
  antarcticaOutcome?: 'visit' | 'onboard';
}
export interface AttemptResult {
  correct: boolean;
  outcome?: AnswerOutcome;
  communicationOnly?: true;
  identityMismatch?: true;
  feedbackEs: string;
  acceptedAnswer?: string;
  errorType?: LearningError;
  xpAwarded: number;
  pending: false;
}
// Feedback automatically displays the supplied model on an unsuccessful attempt.
// En un intento fallido, el comentario muestra automáticamente el modelo proporcionado.
export function feedbackExample(result: AttemptResult) {
  return !result.correct && result.acceptedAnswer ? result.acceptedAnswer : undefined;
}
export const answerOutcomeSchema = z.enum([
  'target',
  'communication_only',
  'context_mismatch',
  'incorrect',
  'ungradable',
]);
export type AnswerOutcome = z.infer<typeof answerOutcomeSchema>;
export interface RunAnswerFeedback {
  questionId: string;
  correct: boolean;
  outcome?: AnswerOutcome;
  feedbackEs: string;
  acceptedAnswer: string;
}
export type ChallengeStatus = 'active' | 'passed' | 'failed' | 'abandoned';
export interface RunView {
  runId: string;
  trackId: string;
  type: string;
  level: number;
  mode: 'practice' | 'ranked';
  relaxed: boolean;
  status: ChallengeStatus;
  deadlineAt: string | null;
  serverNow: string;
  heartsRemaining: number;
  heartsInitial: number;
  questionsTotal: number;
  completedQuestions: number;
  correctCount: number;
  score: number;
  reason?: string;
  question: PublicExercise | null;
  questionPosition: number;
  feedback?: RunAnswerFeedback[];
}
