import { expeditionSchema, iceSnapshot, assessExpedition, recordDecision } from './antarctica';
import { assessCapeTown, sourceNotebook } from './cape-town';
import { riskStateSchema, riskInquiries, type RiskState } from '@lingoquest/course-pack';
import { assessNairobi, deskCoverage } from './nairobi';
import { assessWellington, exhibitionPlan } from './wellington';
import { beginRisk, evaluateRisk, isRiskInquiry, learnedRisk, riskModelIndex } from './risk';
import { galleryStateSchema, galleryInquiries, type GalleryState } from '@lingoquest/course-pack';
import { beginGallery, evaluateGallery, isGalleryInquiry, known } from './gallery';
import { beginFollowup, evaluateFollowup, inquiry as followupInquiry, learned } from './followup';
import { followupStateSchema, inquiryTurns, type FollowupState } from '@lingoquest/course-pack';
import { beginBriefing, evaluateBriefing } from './briefing';
import { briefingStateSchema, type BriefingState } from '@lingoquest/course-pack';
import { beginLodging, evaluateLodging } from './lodging';
import { lodgingStateSchema, type LodgingState } from '@lingoquest/course-pack';
import {
  formalListeningPlaybackSchema,
  keepListeningPlayback,
  listeningPlaybackSchema,
  type ListeningPlayback,
} from './listening-playback';
import type { FoundationPathEntry } from './foundation-path';
import { z } from 'zod';
import { beginVisit, evaluateVisit } from './museum';
import { visitSchema, type Visit, journeySchema, type Journey } from '@lingoquest/course-pack';
import { beginJourney, evaluateJourney, storyReplyIndex } from './transport';
import {
  answerOutcomeSchema,
  answerSchema,
  attemptSchema,
  equivalentExerciseAnswer,
  introductionDescription,
  playerIntroductionName,
  readIntroduction,
  type AttemptInput,
  type AttemptResult,
} from '@lingoquest/contracts';
import { travelPlacementSchema } from './travel-placement';
import { chapter as homeChapter, travelLesson } from './home-content';
import type { TravelChapter, TravelStep } from './travel-content';
import type { TravelExerciseStep } from './travel-content';
import type { OfflineState } from './index';
import { advanceTeamTurn, teamTurnReady, teamScenarioStateSchema } from './team-scenario';
import {
  continuePlanScenario,
  planChangeModel,
  planScenarioStateSchema,
  planTurnReady,
} from './plan-scenario';
import {
  advancePreparationTurn,
  continuePreparationScenario,
  preparationCanSelect,
  preparationScenarioStateSchema,
  preparationTurnReady,
} from './preparation-scenario';
import { continueRouteScenario, routeScenarioStateSchema, routeTurnReady } from './route-scenario';
import { eventScenarioReady } from './event-scenario';
import { travelStepVocabulary } from './travel-vocabulary';
import type { ReviewInstruction } from './learning-prerequisites';
import {
  learningErrorSchema,
  speechPracticeSchema,
  type LearningAid,
  type LearningTarget,
  type SpeechPractice,
} from './travel-learning';
import { homeCountries, type HomeCountry } from './travel-route';
import {
  evaluateScenarioTurn,
  rpgScenarioDigest,
  scenarioReplySchema,
  scenarioStateSchema,
  startScenario,
  type ScenarioVerdict,
} from './scenario';

export const draftAnswerSchema = z
  .object({
    optionId: z.string().max(100).optional(),
    text: z.string().max(2000).optional(),
    tokens: z.array(z.string().max(200)).max(60).optional(),
    matches: z.record(z.string().min(1).max(100), z.string().min(1).max(100)).optional(),
  })
  .strict();
export const savedResultSchema = z
  .object({
    correct: z.boolean(),
    outcome: answerOutcomeSchema.optional(),
    communicationOnly: z.literal(true).optional(),
    identityMismatch: z.literal(true).optional(),
    feedbackEs: z.string().max(5000),
    acceptedAnswer: z.string().max(5000).optional(),
    errorType: learningErrorSchema.optional(),
    xpAwarded: z.number().int().min(0).max(1000000),
    pending: z.literal(false),
  })
  .strict();

const countrySchema = z.custom<HomeCountry>(
  (code) => typeof code === 'string' && Object.hasOwn(homeCountries, code),
);
const serviceAgreementSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('publication'), plan: z.enum(['A', 'B']) }).strict(),
  z
    .object({
      kind: z.literal('consultation'),
      update: z.literal('June 11'),
      asked: z.enum(['Amina', 'both']),
    })
    .strict(),
  z
    .object({
      kind: z.literal('coverage'),
      update: z.literal('June 11'),
      plan: z.enum(['A', 'B']),
      status: z.enum(['proposed', 'offered', 'confirmed', 'final']),
    })
    .strict(),
  z.object({ kind: z.literal('exhibition'), plan: z.enum(['A', 'B']) }).strict(),
  z
    .object({
      kind: z.literal('invitation'),
      day: z.string().max(40),
      person: z.string().max(40),
      time: z.string().max(10),
    })
    .strict(),
  z
    .object({
      kind: z.literal('booking'),
      reference: z.string().max(40),
      day: z.string().max(40),
      original: z.string().max(10),
      time: z.string().max(10),
      feeCAD: z.number().nonnegative(),
      refundCAD: z.number().nonnegative(),
    })
    .strict(),
  z
    .object({
      kind: z.literal('calendar'),
      day: z.string().max(40),
      person: z.string().max(40),
      time: z.string().max(10),
      fixedPerson: z.string().max(40),
      fixedTime: z.string().max(10),
    })
    .strict(),
]);
export type ServiceAgreement = z.infer<typeof serviceAgreementSchema>;
const checkpointSchema = z
  .object({
    missionId: z.string().max(100),
    contentRevision: z.number().int().positive(),
    token: z.string().min(8).max(100),
    step: z.number().int().min(0).max(100),
    stepId: z.string().max(100).optional(),
    word: z.number().int().min(0).max(100).optional(),
    answer: draftAnswerSchema,
    hint: z.boolean(),
    transcript: z.boolean(),
    audioPlayed: z.literal(true).optional(),
    listening: listeningPlaybackSchema.optional(),
    guidedListening: z.literal(true).optional(),
    answerShown: z.literal(true).optional(),
    identityRetry: z.literal(true).optional(),
    retry: z.boolean().optional(),
    prerequisitePrepared: z.literal(true).optional(),
    result: savedResultSchema.optional(),
    notebook: sourceNotebook.optional(),
    expedition: expeditionSchema.optional(),
    pausedRisk: riskStateSchema.optional(),
    pausedGallery: galleryStateSchema.optional(),
    pausedFollowup: followupStateSchema.optional(),
    inquiryDrafts: z
      .object({
        map: draftAnswerSchema.optional(),
        needs: draftAnswerSchema.optional(),
        board: draftAnswerSchema.optional(),
        absence: draftAnswerSchema.optional(),
        approval: draftAnswerSchema.optional(),
        onset: draftAnswerSchema.optional(),
        frequency: draftAnswerSchema.optional(),
        log: draftAnswerSchema.optional(),
      })
      .strict()
      .optional(),
    pausedBriefing: briefingStateSchema.optional(),
    pausedLodging: lodgingStateSchema.optional(),
    pausedVisit: visitSchema.optional(),
    pausedJourney: journeySchema.optional(),
    scenario: scenarioStateSchema.optional(),
    scenarioReply: scenarioReplySchema.optional(),
    scenarioSpeaker: z.string().min(1).max(100).optional(),
    resumeExercise: z
      .object({
        stepId: z.string().max(100),
        answer: draftAnswerSchema,
        hint: z.boolean(),
        transcript: z.boolean(),
        retry: z.boolean().optional(),
        answerShown: z.literal(true).optional(),
        guidedListening: z.literal(true).optional(),
      })
      .strict()
      .optional(),
    scenarioDraft: z
      .object({ stepId: z.string().max(100), answer: draftAnswerSchema })
      .strict()
      .optional(),
    finished: z.boolean(),
  })
  .strict();

export const travelStateSchema = z
  .object({
    country: countrySchema.optional(),
    introductionName: z.string().trim().min(1).max(120).optional(),
    practiceName: z.string().trim().min(1).max(120).optional(),
    active: checkpointSchema.optional(),
    paused: z.record(checkpointSchema).optional(),
    placement: travelPlacementSchema.optional(),
    placementAssessmentId: z.string().min(8).max(100).optional(),
    cleared: z.array(z.enum(['hello', 'bus', 'bag'])).optional(),
    completed: z.record(z.string().datetime()),
    teamHistory: z.record(teamScenarioStateSchema).optional(),
    planHistory: z.record(planScenarioStateSchema).optional(),
    preparationHistory: z.record(preparationScenarioStateSchema).optional(),
    agreements: z.record(serviceAgreementSchema).optional(),
    expedition: expeditionSchema.optional(),
    fieldNotes: z.record(z.string().max(2000)).optional(),
    risk: riskStateSchema.optional(),
    gallery: galleryStateSchema.optional(),
    followup: followupStateSchema.optional(),
    briefing: briefingStateSchema.optional(),
    lodging: lodgingStateSchema.optional(),
    visit: visitSchema.optional(),
    journey: journeySchema.optional(),
    routeHistory: z.record(routeScenarioStateSchema).optional(),
    stamps: z.record(z.string().datetime()),
    note: z.string().max(500).optional(),
  })
  .strict();

export type TravelState = z.infer<typeof travelStateSchema> & {
  active?: TravelCheckpoint;
  foundationPath?: FoundationPathEntry[];
};
export type TravelCheckpoint = z.infer<typeof checkpointSchema> & {
  prerequisiteInstruction?: Pick<ReviewInstruction, 'sections'>;
  risk?: RiskState;
  riskModel?: string;
  deskCoverage?: ReturnType<typeof deskCoverage>;
  exhibitionPlan?: 'A' | 'B';
  gallery?: GalleryState;
  followup?: FollowupState;
  briefing?: BriefingState;
  lodging?: LodgingState;
  visit?: Visit;
  journey?: Journey;
  prerequisiteUnavailable?: true;
  prerequisiteUpdateRequired?: true;
  canSkipKnown?: true;
};
export const emptyTravel = (): TravelState => ({ completed: {}, stamps: {} });

export function travelStoryReply(
  step: TravelExerciseStep,
  { result, answer, scenarioReply }: Pick<TravelCheckpoint, 'result' | 'answer' | 'scenarioReply'>,
) {
  if (!result || result.identityMismatch) return;
  if (result.correct || result.communicationOnly) {
    if (step.scenarioTurn) return scenarioReply;
    if (
      (step.exercise.transportForms ||
        step.exercise.museumEnglish ||
        step.exercise.projectEnglish ||
        step.exercise.timelineEnglish ||
        step.exercise.briefingEnglish ||
        step.exercise.lodgingEnglish) &&
      result.communicationOnly
    )
      return;
    const text = answer.text;
    if (step.storyReplies && text) return step.storyReplies[storyReplyIndex(step, text)];
    return step.storyReply;
  }
  if (
    step.scenarioTurn?.action === 'inquire' ||
    step.scenarioTurn?.action === 'team' ||
    step.scenarioTurn?.action === 'plan'
  )
    return scenarioReply;
  if (step.exercise.ungradable && result.outcome === 'ungradable') return step.storyReply;
}

export function canStartTravelMission(
  travel: TravelState,
  missionId: string,
  chapter: TravelChapter = homeChapter,
  studySnapshot = false,
) {
  const i = chapter.missions.findIndex((mission) => mission.id === missionId);
  if (chapter.missions[i]?.optional || (i >= 0 && studySnapshot && chapter.studySnapshots))
    return true;
  return (
    i >= 0 &&
    chapter.missions
      .slice(0, i)
      .every(
        (entry) =>
          entry.optional ||
          !!travel.completed[entry.id] ||
          travel.cleared?.some((id) => id === entry.id),
      )
  );
}

export function nextTravelMission(travel: TravelState, chapter: TravelChapter = homeChapter) {
  if (travel.active) {
    const active = chapter.missions.find((mission) => mission.id === travel.active?.missionId);
    if (active && !active.optional) return active;
  }
  return chapter.missions.find(
    (mission) =>
      !mission.optional &&
      !travel.completed[mission.id] &&
      !travel.cleared?.some((id) => id === mission.id),
  );
}

const operationSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('country'), country: countrySchema }).strict(),
  z.object({ action: z.literal('practiceName'), name: z.string().max(120) }).strict(),
  z.object({ action: z.literal('start'), missionId: z.string().max(100) }).strict(),
  z
    .object({
      action: z.literal('word'),
      token: z.string(),
      position: z.number().int().nonnegative(),
      translationShown: z.boolean().optional(),
    })
    .strict(),
  z.object({ action: z.literal('note'), text: z.string().max(500) }).strict(),
  z
    .object({
      action: z.literal('scenarioSpeaker'),
      token: z.string(),
      personId: z.string().min(1).max(100),
    })
    .strict(),
  z.object({ action: z.literal('draft'), token: z.string(), answer: draftAnswerSchema }).strict(),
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
        'hint',
        'transcript',
        'listenWithHelp',
        'revealModel',
        'retry',
        'dismiss',
        'prepare',
        'skipKnown',
      ]),
      token: z.string(),
    })
    .strict(),
  z
    .object({
      action: z.literal('advance'),
      token: z.string(),
      translationShown: z.boolean().optional(),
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
    .object({ action: z.literal('speak'), token: z.string(), practice: speechPracticeSchema })
    .strict(),
]);
export type TravelOperation = z.input<typeof operationSchema>;
export const parseTravelOperation = (body: unknown) => operationSchema.parse(body);

export interface TravelLearningActivity {
  kind: 'introduced';
  missionId: string;
  itemId: string;
  token: string;
  translation: boolean;
  word?: string;
}

export interface TravelAttemptConditions {
  missingAudio: boolean;
  listening?: ListeningPlayback;
  assistedListening?: true;
  listeningPrompt?: string;
  referenceAnswer: boolean;
  retry: boolean;
  scenarioVerdict?: ScenarioVerdict;
}

interface TravelPrerequisiteGate {
  allow(step: TravelExerciseStep): boolean;
  prepare(step: TravelExerciseStep, token: string): boolean;
  canSkipKnown?(step: TravelExerciseStep): boolean;
  alreadyIntroduced?(step: Extract<TravelStep, { type: 'teach' }>): boolean;
  appliesToTeaching?(step: Extract<TravelStep, { type: 'teach' }>): boolean;
}

const revisionOneSteps: Record<string, string[]> = {
  hello: ['hello_welcome', 'hello_sam', 'hello_teach', 'travel_hello_write', 'hello_speak'],
  bus: ['bus_sam', 'bus_teach', 'travel_bus_listen', 'travel_bus_direction', 'bus_lost'],
  bag: ['bag_luz', 'bag_teach', 'travel_bag_read', 'travel_bag_write', 'bag_postcard'],
};

// Released Home revisions 2–12 used these positions before step IDs were mandatory.
// Las revisiones 2–12 de Casa usaban estas posiciones antes de exigir identificadores.
const previousRoute = {
  bus: [
    'bus_sam',
    'bus_teach',
    'travel_bus_listen',
    'travel_bus_direction',
    'travel_bus_dictation',
    'travel_bus_ask',
    'travel_bus_transfer',
    'bus_lost',
  ],
  bag: [
    'bag_luz',
    'bag_teach',
    'travel_bag_read',
    'travel_bag_owner',
    'travel_bag_write',
    'travel_bag_transfer',
    'bag_speak',
    'bag_postcard',
  ],
};

const previousIntroduction = [
  'hello_welcome',
  'hello_sam',
  'hello_teach',
  'travel_hello_recognize',
  'travel_hello_build',
  'travel_hello_recall',
  'travel_hello_write',
  'travel_hello_transfer',
  'hello_speak',
];

// Recheck ambiguous names against the saved reply without using the name itself as confirmation.
// Verifica los nombres ambiguos con la respuesta guardada, sin usar el nombre como confirmación.
function declaredIntroductionName(name: string, attempts: OfflineState['attempts']) {
  if (introductionDescription(name, true)) return false;
  for (const id in attempts) {
    if (!Object.hasOwn(attempts, id)) continue;
    const { fingerprint, result } = attempts[id];
    if ((!result.correct && !result.communicationOnly) || !fingerprint.includes('travel_hello_'))
      continue;
    try {
      const input = attemptSchema.parse(JSON.parse(fingerprint));
      if (
        input.clientAttemptId === id &&
        input.lessonId === travelLesson.id &&
        (input.exerciseId === 'travel_hello_write' ||
          input.exerciseId === 'travel_hello_transfer') &&
        input.answer.text &&
        readIntroduction(input.answer.text).name === name
      )
        return true;
    } catch {
      continue;
    }
  }
  return false;
}

export function upgradeTravelCheckpoints(
  travel: TravelState,
  chapter: TravelChapter = homeChapter,
  id: () => string = () =>
    globalThis.crypto?.randomUUID?.() ??
    `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  attempts: OfflineState['attempts'] = {},
) {
  // Older builds could save a description as the inferred name. Keep chosen names and progress.
  // Versiones anteriores podían guardar una descripción como nombre. Conserva los nombres elegidos y el progreso.
  if (
    chapter.id === 'home' &&
    travel.introductionName &&
    introductionDescription(travel.introductionName) &&
    !declaredIntroductionName(travel.introductionName, attempts)
  )
    delete travel.introductionName;
  function upgrade(saved: TravelCheckpoint) {
    if (saved.contentRevision >= chapter.revision) return saved;
    const mission = chapter.missions.find((item) => item.id === saved.missionId);
    if (
      chapter.id === 'home' &&
      chapter.revision >= 13 &&
      saved.contentRevision <= 12 &&
      (mission?.id === 'bus' || mission?.id === 'bag')
    ) {
      const known =
        saved.contentRevision === 1 ? revisionOneSteps[mission.id] : previousRoute[mission.id];
      const prior = saved.stepId ?? known[saved.step];
      const index = mission.steps.findIndex((entry) => entry.id === prior);
      if (saved.finished)
        return {
          ...checkpoint(chapter, mission.id, mission.steps.length - 1, saved.token),
          finished: true,
        };
      if (index < 0 || !known.includes(prior)) {
        const restart = mission.id === 'bus' ? 'bus_vehicle' : 'bag_object';
        const start = mission.steps.findIndex(({ id }) => id === restart);
        return checkpoint(chapter, mission.id, Math.max(start, 0), id());
      }
      return { ...saved, step: index, stepId: prior, contentRevision: chapter.revision };
    }
    const stableId =
      saved.stepId ??
      (chapter.id !== 'home'
        ? undefined
        : saved.contentRevision === 1 && Object.hasOwn(revisionOneSteps, saved.missionId)
          ? revisionOneSteps[saved.missionId][saved.step]
          : saved.missionId === 'hello'
            ? previousIntroduction[saved.step]
            : saved.contentRevision === 2
              ? mission?.steps[saved.step]?.id
              : undefined);
    if (
      chapter.id === 'home' &&
      saved.contentRevision < 12 &&
      mission?.id === 'hello' &&
      mission.steps.some((step) => step.id === 'hello_am')
    ) {
      if (saved.finished) {
        const last = mission.steps.length - 1;
        return {
          ...checkpoint(chapter, mission.id, last, saved.token),
          finished: true,
        };
      }
      if (
        !stableId ||
        ['hello_welcome', 'hello_sam', 'hello_teach', 'travel_hello_recognize'].includes(
          stableId,
        ) ||
        !mission.steps.some((step) => step.id === stableId)
      ) {
        const start = mission.steps.findIndex((step) => step.id === 'hello_teach');
        const greeting = checkpoint(chapter, mission.id, start, id());
        if (stableId === 'travel_hello_recognize' && !saved.result) {
          greeting.resumeExercise = {
            stepId: stableId,
            answer: saved.answer,
            hint: saved.hint,
            transcript: saved.transcript,
            retry: saved.retry,
            answerShown: saved.answerShown,
            guidedListening: saved.guidedListening,
          };
        }
        return greeting;
      }
    }
    if (
      chapter.id === 'home' &&
      chapter.revision >= 14 &&
      saved.contentRevision === 13 &&
      mission?.id === 'bus' &&
      !saved.finished &&
      stableId === 'travel_bus_the_park'
    ) {
      // The old choice named a place. The new choices distinguish two meanings of the article.
      // La opción anterior nombraba un lugar. Las nuevas distinguen dos sentidos del artículo.
      const intro = mission.steps.findIndex((item) => item.id === 'bus_the_park');
      return checkpoint(chapter, mission.id, Math.max(intro, 0), id());
    }
    const replacement = stableId ? mission?.replacedSteps?.[stableId] : undefined;
    const currentId = replacement ?? stableId;
    const step = mission?.steps.findIndex((item) => item.id === currentId) ?? -1;
    if (replacement) {
      saved = { ...saved, answer: {}, result: undefined, scenarioReply: undefined };
    }
    if (mission?.scenario) {
      const authoredScenario = mission.scenario;
      const currentDigest = rpgScenarioDigest(authoredScenario);
      const compatible = saved.scenario?.definitionDigest === currentDigest;
      if (
        step >= 0 &&
        'kind' in authoredScenario &&
        authoredScenario.kind === 'plan' &&
        saved.scenario &&
        'kind' in saved.scenario &&
        saved.scenario.kind === 'plan' &&
        saved.scenario.scenarioId === authoredScenario.id &&
        authoredScenario.resumeDigests?.includes(saved.scenario.definitionDigest)
      ) {
        return {
          ...saved,
          step,
          stepId: currentId,
          contentRevision: chapter.revision,
          scenario: { ...saved.scenario, definitionDigest: currentDigest },
          ...(mission.steps[step].type === 'teach' && { word: 0 }),
        };
      }
      if (
        saved.contentRevision === 16 &&
        chapter.id === 'brazil' &&
        step >= 0 &&
        'kind' in authoredScenario &&
        authoredScenario.kind === 'team' &&
        saved.scenario &&
        'kind' in saved.scenario &&
        saved.scenario.kind === 'team'
      ) {
        const previous = saved.scenario;
        const fresh = startScenario(authoredScenario);
        const rename = (taskId: string) =>
          authoredScenario.carryFrom && taskId === 'wash' ? 'wash-final' : taskId;
        const oldWork = previous.work.map((entry) => ({ ...entry, taskId: rename(entry.taskId) }));
        const migrated = {
          ...previous,
          definitionDigest: fresh.definitionDigest,
          work: fresh.work.map((item) => {
            if (item.taskId === 'wash' && authoredScenario.carryFrom) return item;
            const prior = oldWork.find(({ taskId }) => taskId === item.taskId);
            if (
              authoredScenario.groups &&
              item.taskId === 'rice' &&
              prior &&
              oldWork.some(({ taskId, status }) => taskId === 'wash' && status === 'done')
            )
              return { ...prior, status: 'done' as const };
            return prior ?? item;
          }),
          history: previous.history.map((entry) => ({ ...entry, taskId: rename(entry.taskId) })),
          confirmed: previous.confirmed.map(rename),
          observations: previous.observations.map(rename),
          checked: false,
        };
        const current = mission.steps[step];
        const changedTurn =
          current.type === 'exercise' &&
          current.scenarioTurn?.action === 'team' &&
          (current.scenarioTurn.confirmAny || current.scenarioTurn.handover);
        const retry = !saved.finished && changedTurn && !!saved.result;
        return {
          ...saved,
          scenario: migrated,
          step,
          stepId: currentId,
          contentRevision: chapter.revision,
          ...(retry && { token: id(), result: undefined, scenarioReply: undefined, retry: true }),
        };
      }
      const firstTurn = mission.steps.findIndex(
        (entry) => entry.type === 'exercise' && entry.scenarioTurn,
      );
      if (saved.finished) {
        const finalStep = step < 0 ? mission.steps.length - 1 : step;
        return {
          ...saved,
          step: finalStep,
          stepId: mission.steps[finalStep]?.id,
          contentRevision: chapter.revision,
        };
      }
      if (
        !compatible &&
        firstTurn >= 0 &&
        (step === -1 || step > firstTurn || (step === firstTurn && !!saved.result))
      ) {
        const relevant = mission.steps[step];
        const scenarioDraft =
          relevant?.type === 'exercise' &&
          relevant.scenarioTurn?.action === 'request' &&
          !saved.result &&
          saved.answer.text
            ? { stepId: relevant.id, answer: saved.answer }
            : undefined;
        return {
          ...checkpoint(chapter, mission.id, firstTurn, id()),
          ...(scenarioDraft && { scenarioDraft }),
        };
      }
      if (!compatible)
        saved = {
          ...saved,
          scenario: startScenario(authoredScenario),
          scenarioReply: undefined,
        };
    }
    if (step < 0) return saved;
    const answer =
      stableId === 'travel_hello_build' && !saved.result && saved.answer.tokens
        ? {
            ...saved.answer,
            tokens: saved.answer.tokens.map((word) => (word === 'Luz' ? '[tu nombre]' : word)),
          }
        : saved.answer;
    return {
      ...saved,
      step,
      stepId: currentId,
      answer,
      ...(chapter.id !== 'home' && mission?.steps[step]?.type === 'teach' && { word: undefined }),
      contentRevision: chapter.revision,
    };
  }
  if (travel.active) travel.active = upgrade(travel.active);
  for (const [key, saved] of Object.entries(travel.paused ?? {}))
    travel.paused![key] = upgrade(saved);
}

function checkpoint(
  chapter: TravelChapter,
  missionId: string,
  step: number,
  token: string,
  previous?: TravelCheckpoint,
): TravelCheckpoint {
  const mission = chapter.missions.find((entry) => entry.id === missionId);
  const stepId = mission?.steps[step]?.id;
  const draft = previous?.scenarioDraft;
  const resumeDraft = draft && draft.stepId === stepId;
  const scenario = previous?.scenario ?? (mission?.scenario && startScenario(mission.scenario));
  return {
    missionId,
    step,
    stepId,
    token,
    contentRevision: chapter.revision,
    answer: resumeDraft ? draft.answer : {},
    hint: false,
    transcript: false,
    finished: false,
    ...(previous?.resumeExercise &&
      (previous.resumeExercise.stepId === stepId
        ? previous.resumeExercise
        : { resumeExercise: previous.resumeExercise })),
    ...(previous?.expedition && { expedition: previous.expedition }),
    ...(previous?.notebook && { notebook: previous.notebook }),
    ...(scenario && { scenario }),
    ...(previous?.scenarioSpeaker && { scenarioSpeaker: previous.scenarioSpeaker }),
    ...(draft && !resumeDraft && { scenarioDraft: draft }),
  };
}

export function updateTravel(
  travel: TravelState,
  input: ReturnType<typeof parseTravelOperation>,
  now: number,
  id: () => string,
  attempt: (
    input: AttemptInput,
    aids: LearningAid[],
    conditions: TravelAttemptConditions,
  ) => AttemptResult,
  speaking: (target: LearningTarget, practice: SpeechPractice) => void,
  entryStepId?: string,
  activity?: (event: TravelLearningActivity) => void,
  chapter: TravelChapter = homeChapter,
  prerequisites?: TravelPrerequisiteGate,
  studySnapshot = false,
) {
  if (input.action === 'country') {
    travel.country = input.country;
    return;
  }
  if (input.action === 'practiceName') {
    const name = playerIntroductionName(input.name);
    if (name) travel.practiceName = name;
    return;
  }
  if (input.action === 'note') {
    if (travel.stamps[chapter.id]) travel.note = input.text;
    return;
  }
  const current = travel.active;
  if (input.action === 'start') {
    const mission = chapter.missions.find(({ id: missionId }) => missionId === input.missionId);
    const entry = entryStepId
      ? Math.max(0, mission?.steps.findIndex(({ id: stepId }) => stepId === entryStepId) ?? -1)
      : 0;
    if (
      current?.missionId === input.missionId &&
      current.contentRevision === chapter.revision &&
      (!current.finished || !mission?.scenario)
    )
      return;
    if (!canStartTravelMission(travel, input.missionId, chapter, studySnapshot)) return;
    if (
      (chapter.riskSources ||
        chapter.id === 'tokyo' ||
        chapter.id === 'antarctica' ||
        chapter.followup) &&
      !studySnapshot &&
      travel.completed[input.missionId]
    )
      return;
    const paused = (travel.paused ??= {});
    if (current && !current.finished && current.contentRevision === chapter.revision)
      paused[current.missionId] =
        studySnapshot && chapter.riskSources && travel.risk
          ? { ...current, pausedRisk: travel.risk }
          : studySnapshot && chapter.id === 'tokyo' && travel.gallery
            ? { ...current, pausedGallery: travel.gallery }
            : studySnapshot && chapter.followup && travel.followup
              ? { ...current, pausedFollowup: travel.followup }
              : studySnapshot && chapter.briefing && travel.briefing
                ? { ...current, pausedBriefing: travel.briefing }
                : studySnapshot && chapter.lodging && travel.lodging
                  ? { ...current, pausedLodging: travel.lodging }
                  : studySnapshot && chapter.museum && travel.visit
                    ? { ...current, pausedVisit: travel.visit }
                    : studySnapshot && chapter.transport && travel.journey
                      ? { ...current, pausedJourney: travel.journey }
                      : current;
    const saved = paused[input.missionId];
    travel.active =
      saved?.contentRevision === chapter.revision
        ? saved
        : checkpoint(chapter, input.missionId, entry, id());
    const next = travel.active;
    if (chapter.id === 'antarctica' && !next.expedition)
      next.expedition = studySnapshot ? iceSnapshot(next.missionId) : { ...travel.expedition };
    if (chapter.id === 'south-africa' && !next.notebook) {
      next.notebook = {};
      if (next.missionId === 'cape-edition') {
        const savedPlan = travel.agreements?.['cape-desk'];
        const prior = savedPlan?.kind === 'publication' && travel.completed['cape-desk'];
        const plan = prior ? savedPlan.plan : 'B';
        const steps = chapter.missions.find((m) => m.id === 'cape-desk')?.steps;
        const decision = steps?.find((step) => step.id === 'cape-decide');
        const response = steps?.find((step) => step.id === 'cape-rebut');
        if (
          (prior || studySnapshot) &&
          decision?.type === 'exercise' &&
          response?.type === 'exercise'
        ) {
          const index = Number(plan === 'B');
          const notes = prior ? travel.fieldNotes : undefined;
          next.notebook = {
            verified: true,
            publication: {
              plan,
              message: notes?.['cape-decide'] ?? decision.exercise.acceptedAnswers[index],
              objection: decision.storyReplies![index].line.en,
              response: notes?.['cape-rebut'] ?? response.exercise.acceptedAnswers[index],
            },
          };
        }
      }
    }
    if (chapter.riskSources && mission) {
      if (studySnapshot && next.pausedRisk) {
        travel.risk = next.pausedRisk;
        delete next.pausedRisk;
      } else if (!saved) travel.risk = beginRisk(mission, travel.risk, studySnapshot);
    }
    if (chapter.id === 'tokyo' && mission) {
      if (studySnapshot && next.pausedGallery) {
        travel.gallery = next.pausedGallery;
        delete next.pausedGallery;
      } else if (!saved) travel.gallery = beginGallery(mission, travel.gallery, studySnapshot);
    }
    if (chapter.followup && mission) {
      if (studySnapshot && next.pausedFollowup) {
        travel.followup = next.pausedFollowup;
        delete next.pausedFollowup;
      } else if (!saved)
        travel.followup = beginFollowup(chapter.followup, mission, travel.followup, studySnapshot);
    }
    if (chapter.briefing && mission) {
      if (studySnapshot && next.pausedBriefing) {
        travel.briefing = next.pausedBriefing;
        delete next.pausedBriefing;
      } else if (!saved)
        travel.briefing = beginBriefing(chapter.briefing, mission, travel.briefing, studySnapshot);
    }
    if (chapter.lodging && mission) {
      if (studySnapshot && next.pausedLodging) {
        travel.lodging = next.pausedLodging;
        delete next.pausedLodging;
      } else if (!saved)
        travel.lodging = beginLodging(chapter.lodging, mission, travel.lodging, studySnapshot);
    }
    if (chapter.museum && mission) {
      if (studySnapshot && next.pausedVisit) {
        travel.visit = next.pausedVisit;
        delete next.pausedVisit;
      } else if (!saved)
        travel.visit = beginVisit(chapter.museum, mission, travel.visit, studySnapshot);
    }
    if (chapter.transport && mission) {
      if (studySnapshot && next.pausedJourney) {
        travel.journey = next.pausedJourney;
        delete next.pausedJourney;
      } else if (!saved)
        travel.journey = beginJourney(chapter.transport, mission, travel.journey, studySnapshot);
    }
    const definition = mission?.scenario;
    if (
      !saved &&
      definition &&
      'kind' in definition &&
      definition.kind === 'team' &&
      definition.carryFrom &&
      next.scenario &&
      'kind' in next.scenario &&
      next.scenario.kind === 'team'
    ) {
      const earlier = travel.teamHistory?.[definition.carryFrom];
      if (earlier?.phase === 'complete') {
        const continued = next.scenario;
        continued.work = continued.work.map((task) =>
          definition.tasks.some(({ id, recordOnly }) => id === task.taskId && recordOnly)
            ? (earlier.work.find(
                ({ taskId, status }) => taskId === task.taskId && status === 'done',
              ) ?? task)
            : task,
        );
      }
    }
    if (
      !saved &&
      definition &&
      'kind' in definition &&
      definition.kind === 'plan' &&
      definition.carryFrom &&
      next.scenario &&
      'kind' in next.scenario &&
      next.scenario.kind === 'plan'
    ) {
      const earlier = travel.planHistory?.[definition.carryFrom];
      if (earlier) next.scenario = continuePlanScenario(definition, next.scenario, earlier);
    }
    if (
      !saved &&
      definition &&
      'kind' in definition &&
      definition.kind === 'preparation' &&
      definition.carryFrom &&
      next.scenario &&
      'kind' in next.scenario &&
      next.scenario.kind === 'preparation'
    ) {
      const earlier = travel.preparationHistory?.[definition.carryFrom];
      if (earlier) next.scenario = continuePreparationScenario(definition, next.scenario, earlier);
    }
    if (
      !saved &&
      !studySnapshot &&
      definition &&
      'kind' in definition &&
      definition.kind === 'route' &&
      definition.carryFrom &&
      next.scenario &&
      'kind' in next.scenario &&
      next.scenario.kind === 'route'
    ) {
      const earlier = travel.routeHistory?.[definition.carryFrom];
      const source = chapter.missions.find(
        ({ scenario }) => scenario?.id === definition.carryFrom,
      )?.scenario;
      if (
        earlier &&
        source &&
        'kind' in source &&
        source.kind === 'route' &&
        earlier.definitionDigest === rpgScenarioDigest(source)
      )
        next.scenario = continueRouteScenario(definition, next.scenario, earlier);
    }
    delete paused[input.missionId];
    return;
  }
  if (!current || input.token !== current.token || current.contentRevision !== chapter.revision)
    return;
  if (current.finished) {
    if (input.action === 'dismiss') delete travel.active;
    return;
  }
  const mission = chapter.missions.find((item) => item.id === current.missionId);
  const step = mission?.steps[current.step];
  if (!mission || !step) return;
  const scenario = mission.scenario;
  const timeline =
    scenario && 'kind' in scenario && scenario.kind === 'timeline' ? scenario : undefined;
  const team = scenario && 'kind' in scenario && scenario.kind === 'team' ? scenario : undefined;
  const teamState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'team'
      ? current.scenario
      : undefined;
  const teamTurn =
    step.type === 'exercise' && step.scenarioTurn?.action === 'team'
      ? step.scenarioTurn
      : undefined;
  const eventState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'timeline'
      ? current.scenario
      : undefined;
  const plan = scenario && 'kind' in scenario && scenario.kind === 'plan' ? scenario : undefined;
  const planTurn =
    step.type === 'exercise' && step.scenarioTurn?.action === 'plan'
      ? step.scenarioTurn
      : undefined;
  const planState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'plan'
      ? current.scenario
      : undefined;
  const preparation =
    scenario && 'kind' in scenario && scenario.kind === 'preparation' ? scenario : undefined;
  const preparationTurn =
    step.type === 'exercise' && step.scenarioTurn?.action === 'preparation'
      ? step.scenarioTurn
      : undefined;
  const preparationState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'preparation'
      ? current.scenario
      : undefined;
  const route = scenario && 'kind' in scenario && scenario.kind === 'route' ? scenario : undefined;
  const routeTurn =
    step.type === 'exercise' && step.scenarioTurn?.action === 'route'
      ? step.scenarioTurn
      : undefined;
  const routeState =
    current.scenario && 'kind' in current.scenario && current.scenario.kind === 'route'
      ? current.scenario
      : undefined;
  const inquiry = step.type === 'exercise' && step.scenarioTurn?.action === 'inquire';
  if (input.action === 'scenarioSpeaker') {
    if (step.type === 'exercise' && isRiskInquiry(step.riskTurn) && travel.risk) {
      const turn = riskInquiries.find((t) => t === input.personId);
      if (
        !turn ||
        turn === step.riskTurn ||
        current.result ||
        current.hint ||
        current.retry ||
        current.prerequisitePrepared ||
        learnedRisk(travel.risk, turn)
      )
        return;
      const destination = mission.steps.findIndex(
        (s) => s.type === 'exercise' && s.riskTurn === turn,
      );
      const drafts = { ...current.inquiryDrafts, [step.riskTurn]: current.answer };
      if (destination >= 0)
        travel.active = {
          ...checkpoint(chapter, mission.id, destination, id(), current),
          inquiryDrafts: drafts,
          answer: drafts[turn] ?? {},
        };
      return;
    }
    if (step.type === 'exercise' && isGalleryInquiry(step.galleryTurn) && travel.gallery) {
      const turn = galleryInquiries.find((t) => t === input.personId);
      if (
        !turn ||
        turn === step.galleryTurn ||
        current.result ||
        current.hint ||
        current.retry ||
        current.prerequisitePrepared ||
        known(travel.gallery, turn)
      )
        return;
      const destination = mission.steps.findIndex(
        (s) => s.type === 'exercise' && s.galleryTurn === turn,
      );
      const drafts = { ...current.inquiryDrafts, [step.galleryTurn]: current.answer };
      if (destination >= 0)
        travel.active = {
          ...checkpoint(chapter, mission.id, destination, id(), current),
          inquiryDrafts: drafts,
          answer: drafts[turn] ?? {},
        };
      return;
    }
    if (step.type === 'exercise' && followupInquiry(step.followupTurn) && travel.followup) {
      const turn = inquiryTurns.find((t) => t === input.personId);
      if (
        !turn ||
        turn === step.followupTurn ||
        current.result ||
        current.hint ||
        current.retry ||
        current.prerequisitePrepared ||
        learned(travel.followup, turn)
      )
        return;
      const destination = mission.steps.findIndex(
        (s) => s.type === 'exercise' && s.followupTurn === turn,
      );
      const drafts = { ...current.inquiryDrafts, [step.followupTurn]: current.answer };
      if (destination >= 0)
        travel.active = {
          ...checkpoint(chapter, mission.id, destination, id(), current),
          inquiryDrafts: drafts,
          answer: drafts[turn] ?? {},
        };
      return;
    }
    if (
      step.type === 'exercise' &&
      (step.briefingTurn === 'people' || step.briefingTurn === 'coordinator') &&
      travel.briefing &&
      !current.result &&
      !current.hint &&
      !current.retry &&
      !current.prerequisitePrepared &&
      input.personId !== step.briefingTurn &&
      (input.personId === 'people' || input.personId === 'coordinator') &&
      !travel.briefing.audiences[input.personId]
    ) {
      const destination = mission.steps.findIndex(
        (s) => s.type === 'exercise' && s.briefingTurn === input.personId,
      );
      if (destination >= 0)
        travel.active = {
          ...checkpoint(chapter, mission.id, destination, id(), current),
          scenarioDraft: { stepId: step.id, answer: current.answer },
        };
      return;
    }
    if (
      (inquiry ||
        teamTurn ||
        planTurn ||
        routeTurn?.intent === 'inquire' ||
        (preparationTurn && preparationCanSelect(preparationTurn))) &&
      !current.result &&
      ((team ?? timeline ?? plan ?? preparation)?.participants ?? route?.travelers)?.some(
        ({ id }) => id === input.personId,
      )
    )
      current.scenarioSpeaker = input.personId;
    return;
  }
  const skipKnown =
    input.action === 'skipKnown' &&
    step.type === 'exercise' &&
    !step.riskTurn &&
    !step.galleryTurn &&
    !step.followupTurn &&
    !step.scenarioTurn &&
    (!!mission.optional || (step.skipWhenMastered && !!step.exercise.learning?.guided)) &&
    !current.result &&
    prerequisites?.canSkipKnown?.(step);
  if (input.action === 'skipKnown' && !skipKnown) return;
  const introduce = (token: string, translation = false, word?: string) =>
    activity?.({
      kind: 'introduced',
      itemId: step.id,
      missionId: mission.id,
      token,
      translation,
      ...(word && { word }),
    });
  const orderedTeaching =
    step.type === 'teach' && !!prerequisites && (prerequisites.appliesToTeaching?.(step) ?? true);
  if (input.action === 'word') {
    const word = current.word ?? 0;
    if (step.type === 'teach') {
      const vocabulary = travelStepVocabulary(mission, step);
      if (input.position > vocabulary.length || (orderedTeaching && input.position > word + 1))
        return;
      if (input.position === word + 1)
        introduce(`${current.token}:word:${word}`, input.translationShown, vocabulary[word].term);
      current.word = input.position;
    }
    return;
  }
  if (step.type === 'exercise' && !skipKnown) {
    if (!current.result && input.action === 'prepare') {
      if (prerequisites?.prepare(step, current.token)) current.prerequisitePrepared = true;
      return;
    }
    if (!current.result && prerequisites && !prerequisites.allow(step)) return;
    if (input.action === 'draft' && !current.result) current.answer = input.answer;
    if (input.action === 'hint' && step.hint && !current.result) current.hint = true;
    if (input.action === 'transcript' && step.transcript && !current.result)
      current.transcript = true;
    if (input.action === 'listenWithHelp' && step.audio && !current.result)
      current.guidedListening = true;
    if (input.action === 'listened' && step.audio && !current.result) {
      if (!current.audioPlayed) introduce(`${current.token}:audio`);
      current.audioPlayed = true;
      current.listening = keepListeningPlayback(current.listening, input.playback);
    }
    if (input.action === 'answer' && !current.result) {
      if (
        (step.id === 'tokyo-progress-journal-free' ||
          step.id === 'wellington-exhibition-journal-free' ||
          step.id === 'nairobi-agreement-journal-free' ||
          step.id === 'cape-edition-journal-free' ||
          step.id === 'antarctica-report-final-journal-free') &&
        !/\S[\s\S]*\n\s*\n[\s\S]*\S/.test(input.answer.text ?? '')
      )
        return;
      if (
        (chapter.riskSources ||
          chapter.id === 'new-zealand' ||
          chapter.id === 'kenya' ||
          chapter.id === 'south-africa' ||
          chapter.id === 'antarctica') &&
        step.exercise.ungradable &&
        !input.answer.text?.trim()
      )
        return;
      if (step.audio && !current.audioPlayed && !current.transcript) return;
      const aids: LearningAid[] = [];
      // Expedition choices display complete answers even when the learner types a response.
      // Las opciones de la expedición muestran respuestas completas aunque se escriba a mano.
      if (current.expedition && step.storyReplies) aids.push('answer_shown');
      if (current.hint) aids.push('hint');
      if (current.transcript) aids.push('transcript');
      if (current.retry) aids.push('retry');
      if (
        current.prerequisitePrepared ||
        current.guidedListening ||
        current.listening?.mode === 'supported'
      )
        aids.push('guided');
      const evaluation =
        step.scenarioTurn && mission.scenario && current.scenario
          ? evaluateScenarioTurn(
              mission.scenario,
              current.scenario,
              step.scenarioTurn,
              input.answer.text,
              current.scenarioSpeaker ??
                (team ?? timeline ?? plan ?? preparation)?.participants[0].id ??
                route?.travelers.find(({ id }) => !routeState?.known.includes(id))?.id,
            )
          : undefined;
      const risk = step.riskTurn
        ? evaluateRisk(travel.risk, chapter.riskSources ?? [], step, input.answer, studySnapshot)
        : undefined;
      const gallery = step.galleryTurn
        ? evaluateGallery(travel.gallery, step, input.answer, studySnapshot)
        : undefined;
      const followup =
        step.followupTurn && chapter.followup
          ? evaluateFollowup(chapter.followup, travel.followup, step, input.answer, studySnapshot)
          : undefined;
      const briefing =
        step.briefingTurn && chapter.briefing
          ? evaluateBriefing(chapter.briefing, travel.briefing, step, input.answer, studySnapshot)
          : undefined;
      const lodging =
        step.lodgingTurn && chapter.lodging
          ? evaluateLodging(chapter.lodging, travel.lodging, step, input.answer, studySnapshot)
          : undefined;
      const museum =
        step.visitTurn && chapter.museum
          ? evaluateVisit(chapter.museum, travel.visit, step, input.answer, studySnapshot)
          : undefined;
      const transport =
        step.journeyTurn && chapter.transport
          ? evaluateJourney(
              chapter.transport,
              travel.journey ?? {},
              step,
              input.answer,
              studySnapshot,
            )
          : undefined;
      current.result = attempt(
        {
          lessonId: step.lessonId ?? travelLesson.id,
          exerciseId: step.exercise.id,
          clientAttemptId: current.token,
          answer: input.answer,
          hintUsed: aids.length > 0,
        },
        aids,
        {
          missingAudio: !!step.audio && !current.audioPlayed,
          listening: current.listening,
          assistedListening: current.guidedListening,
          listeningPrompt: step.audio,
          referenceAnswer: !!current.answerShown,
          retry: !!(current.retry || current.identityRetry),
          ...(chapter.id === 'antarctica' &&
            step.exercise.projectEnglish && {
              scenarioVerdict: assessExpedition(step, input.answer, current.expedition),
            }),
          ...(chapter.id === 'south-africa' &&
            step.exercise.projectEnglish && {
              scenarioVerdict: assessCapeTown(step, input.answer, current.notebook),
            }),
          ...(chapter.id === 'kenya' &&
            step.exercise.projectEnglish && {
              scenarioVerdict: assessNairobi(step, input.answer, deskCoverage(travel)),
            }),
          ...(chapter.id === 'new-zealand' &&
            step.exercise.projectEnglish && {
              scenarioVerdict: assessWellington(step, input.answer, exhibitionPlan(travel)),
            }),
          ...(risk && {
            scenarioVerdict: {
              ...risk.verdict,
              model:
                travel.risk && !step.exercise.options
                  ? (risk.verdict.model ??
                    step.exercise.acceptedAnswers[riskModelIndex(travel.risk, step.riskTurn)])
                  : undefined,
            },
          }),
          ...(gallery && { scenarioVerdict: gallery.verdict }),
          ...(followup && { scenarioVerdict: followup.verdict }),
          ...(briefing && { scenarioVerdict: briefing.verdict }),
          ...(lodging && { scenarioVerdict: lodging.verdict }),
          ...(museum && { scenarioVerdict: museum.verdict }),
          ...(transport && { scenarioVerdict: transport.verdict }),
          ...(step.scenarioTurn && {
            scenarioVerdict: evaluation?.verdict ?? {
              outcome: 'ungradable',
              feedbackEs:
                'Vuelve a abrir esta actividad para recuperar el contexto de la conversación.',
            },
          }),
        },
      );
      if (
        step.scenarioModel === 'plan-change' &&
        plan &&
        current.scenario &&
        'kind' in current.scenario &&
        current.scenario.kind === 'plan' &&
        current.result.outcome === 'ungradable'
      ) {
        const model = planChangeModel(plan, current.scenario);
        if (model) current.result.feedbackEs += ' ' + model;
      }
      current.answer = input.answer;
      if (
        (chapter.id === 'new-zealand' ||
          chapter.id === 'kenya' ||
          chapter.id === 'south-africa' ||
          chapter.id === 'antarctica') &&
        step.exercise.ungradable &&
        input.answer.text
      )
        (travel.fieldNotes ??= {})[step.id] = input.answer.text;
      if (risk?.state && current.result.correct) travel.risk = risk.state;
      if (chapter.riskSources && travel.risk && step.exercise.ungradable && input.answer.text)
        travel.risk.writing[step.id] = input.answer.text;
      if (gallery?.state && current.result.correct) travel.gallery = gallery.state;
      if (followup?.state && current.result.correct) travel.followup = followup.state;
      if (briefing?.state && current.result.correct) travel.briefing = briefing.state;
      if (lodging?.state && current.result.correct) travel.lodging = lodging.state;
      if (museum?.visit && current.result.correct) travel.visit = museum.visit;
      if (transport && current.result.correct) travel.journey = transport.journey;
      if (
        evaluation?.state &&
        (current.result.correct || current.result.communicationOnly || planTurn)
      )
        current.scenario = evaluation.state;
      if (evaluation?.reply) current.scenarioReply = evaluation.reply;
      if (current.expedition && input.answer.text) {
        if (current.result.correct) recordDecision(current.expedition, step, input.answer.text);
        if (step.id === 'antarctica-report-final-journal-free')
          current.expedition.report = input.answer.text;
        if (step.id === 'antarctica-audience-journal-free')
          current.expedition.handover = input.answer.text;
        if (!studySnapshot) travel.expedition = { ...current.expedition };
      }
      if (current.notebook && current.result.correct && input.answer.text) {
        const reply = travelStoryReply(step, current);
        const notes = (travel.fieldNotes ??= {});
        notes[step.id] = input.answer.text;
        if (reply) notes[step.id + '-reply'] = reply.line.en;
        if (reply?.speaker === 'Lebo' || reply?.speaker === 'Sofia')
          current.notebook[step.id === 'cape-ask' ? 'first' : 'second'] = reply.speaker;
        if (step.id === 'cape-decide' && reply)
          current.notebook.publication = {
            plan: reply.speaker === 'Sam' ? 'A' : 'B',
            message: input.answer.text,
            objection: reply.line.en,
          };
        if (step.id === 'cape-rebut' && current.notebook.publication)
          current.notebook.publication.response = input.answer.text;
      }
      if (current.result.correct && step.agreements && input.answer.text) {
        const text = input.answer.text;
        const matches = step.agreements.filter(({ answers }) =>
          answers.some((model) => equivalentExerciseAnswer(step.exercise, text, model)),
        );
        if (matches.length === 1) (travel.agreements ??= {})[mission.id] = matches[0].record;
      }
    }
    if (
      input.action === 'retry' &&
      current.result &&
      !current.result.correct &&
      !(step.scenarioTurn && current.result.communicationOnly)
    ) {
      travel.active = {
        ...checkpoint(chapter, mission.id, current.step, id(), current),
        ...((current.notebook || current.expedition) &&
          current.answer.text && { answer: current.answer }),
        hint: current.result.identityMismatch ? current.hint : true,
        retry: current.result.identityMismatch ? current.retry : true,
        ...(current.inquiryDrafts && { inquiryDrafts: current.inquiryDrafts }),
        transcript: current.transcript,
        ...(current.audioPlayed && { audioPlayed: current.audioPlayed }),
        ...(current.listening && { listening: current.listening }),
        ...(current.guidedListening && { guidedListening: current.guidedListening }),
        ...((current.answerShown || current.result.acceptedAnswer) && { answerShown: true }),
        ...(current.result.identityMismatch && { identityRetry: true }),
      };
      return;
    }
    if (
      !current.result ||
      current.result.identityMismatch ||
      ((step.lodgingTurn ||
        step.requiredReply ||
        step.scenarioTurn ||
        step.response === 'personal-introduction') &&
        !current.result.correct &&
        (!current.result.communicationOnly ||
          !!step.journeyTurn ||
          !!step.exercise.museumEnglish ||
          step.exercise.projectEnglish ||
          step.exercise.timelineEnglish ||
          step.exercise.briefingEnglish ||
          step.exercise.lodgingEnglish))
    )
      return;
  }
  if (input.action === 'speak') {
    if (step.type !== 'speak') return;
    if (step.learning) speaking(step.learning, input.practice);
  } else if (input.action === 'advance') {
    if (
      orderedTeaching &&
      step.type === 'teach' &&
      (current.word ?? 0) < travelStepVocabulary(mission, step).length
    )
      return;
    if (step.type === 'teach' || (step.type === 'dialogue' && step.line))
      introduce(current.token, input.translationShown);
  } else if (!skipKnown) return;
  if (
    step.type === 'exercise' &&
    step.briefingTurn === 'ask' &&
    travel.briefing?.asked.length !== 3
  ) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (step.type === 'exercise' && step.lodgingTurn === 'ask' && travel.lodging?.unknown.length) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (step.type === 'exercise' && step.visitTurn === 'ask' && travel.visit?.asked.length !== 4) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (
    step.type === 'exercise' &&
    step.journeyTurn === 'ask' &&
    (!travel.journey?.exit || !travel.journey?.lift)
  ) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (inquiry && timeline && !eventScenarioReady(timeline, eventState)) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (teamTurn && team && teamState) {
    if (!teamTurnReady(teamTurn, teamState)) {
      travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
      return;
    }
    const advanced = advanceTeamTurn(team, teamTurn, teamState);
    if (!advanced) return;
    current.scenario = advanced;
  }
  if (planTurn && plan && !planTurnReady(planTurn, plan, planState)) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (
    preparationTurn &&
    preparationState &&
    !preparationTurnReady(preparationTurn, preparationState)
  ) {
    travel.active = checkpoint(chapter, mission.id, current.step, id(), current);
    return;
  }
  if (route && routeTurn && !routeTurnReady(route, routeTurn, routeState)) {
    travel.active = {
      ...checkpoint(chapter, mission.id, current.step, id(), current),
      scenarioSpeaker: undefined,
    };
    return;
  }
  let next = current.step + 1;
  if (step.type === 'exercise' && isRiskInquiry(step.riskTurn) && travel.risk) {
    const state = travel.risk;
    const turn = riskInquiries.find((t) => !learnedRisk(state, t)) ?? 'propose';
    next = mission.steps.findIndex((s) => s.type === 'exercise' && s.riskTurn === turn);
    if (next < 0) return;
    if (isRiskInquiry(turn)) {
      travel.active = {
        ...checkpoint(chapter, mission.id, next, id(), current),
        ...(current.inquiryDrafts && {
          inquiryDrafts: current.inquiryDrafts,
          answer: current.inquiryDrafts[turn] ?? {},
        }),
      };
      return;
    }
  }
  if (step.type === 'exercise' && isGalleryInquiry(step.galleryTurn) && travel.gallery) {
    const state = travel.gallery;
    const turn = galleryInquiries.find((t) => !known(state, t)) ?? 'assign';
    next = mission.steps.findIndex((s) => s.type === 'exercise' && s.galleryTurn === turn);
    if (next < 0) return;
    if (isGalleryInquiry(turn)) {
      travel.active = {
        ...checkpoint(chapter, mission.id, next, id(), current),
        ...(current.inquiryDrafts && {
          inquiryDrafts: current.inquiryDrafts,
          answer: current.inquiryDrafts[turn] ?? {},
        }),
      };
      return;
    }
  }
  if (step.type === 'exercise' && followupInquiry(step.followupTurn) && travel.followup) {
    const state = travel.followup;
    const turn = inquiryTurns.find((t) => !learned(state, t)) ?? 'clarify';
    next = mission.steps.findIndex((s) => s.type === 'exercise' && s.followupTurn === turn);
    if (next < 0) return;
    if (followupInquiry(turn)) {
      travel.active = {
        ...checkpoint(chapter, mission.id, next, id(), current),
        ...(current.inquiryDrafts && {
          inquiryDrafts: current.inquiryDrafts,
          answer: current.inquiryDrafts[turn] ?? {},
        }),
      };
      return;
    }
  }
  if (
    step.type === 'exercise' &&
    (step.briefingTurn === 'people' || step.briefingTurn === 'coordinator') &&
    travel.briefing
  ) {
    const { people, coordinator } = travel.briefing.audiences;
    const pending = !people ? 'people' : !coordinator ? 'coordinator' : 'question';
    next = mission.steps.findIndex((s) => s.type === 'exercise' && s.briefingTurn === pending);
    if (next < 0) return;
  }
  if (chapter.id === 'home' && mission.id === 'bag') {
    while (next < mission.steps.length) {
      const candidate = mission.steps[next];
      if (candidate.type !== 'teach' || !prerequisites?.alreadyIntroduced?.(candidate)) break;
      next++;
    }
  }
  while (chapter.lodging && next < mission.steps.length) {
    const candidate = mission.steps[next];
    if (
      !('lodgingBranch' in candidate) ||
      !candidate.lodgingBranch ||
      candidate.lodgingBranch === travel.lodging?.proposal
    )
      break;
    next++;
  }
  if (next < mission.steps.length) {
    const nextStep = mission.steps[next];
    if (
      preparationState &&
      nextStep.type === 'exercise' &&
      nextStep.scenarioTurn?.action === 'preparation' &&
      nextStep.scenarioTurn.intent === 'complete'
    )
      current.scenario = advancePreparationTurn(preparationState, true);
    travel.active = checkpoint(chapter, mission.id, next, id(), current);
    if (
      nextStep.type === 'exercise' &&
      nextStep.exercise.ungradable &&
      travel.fieldNotes?.[nextStep.id]
    )
      travel.active.answer = { text: travel.fieldNotes[nextStep.id] };
    return;
  }
  const date = new Date(now).toISOString();
  travel.completed[mission.id] ??= date;
  if (
    !studySnapshot &&
    chapter.id !== 'antarctica' &&
    !(chapter.id === 'home' && chapter.studySnapshots) &&
    chapter.missions.every(
      (item) =>
        item.optional || travel.completed[item.id] || travel.cleared?.some((id) => id === item.id),
    )
  )
    travel.stamps[chapter.id] ??= date;
  if (
    team &&
    !team.snapshot &&
    current.scenario &&
    'kind' in current.scenario &&
    current.scenario.kind === 'team' &&
    current.scenario.phase === 'complete'
  )
    (travel.teamHistory ??= {})[team.id] ??= current.scenario;
  if (plan && planState) (travel.planHistory ??= {})[plan.id] ??= planState;
  if (preparation && preparationState)
    (travel.preparationHistory ??= {})[preparation.id] ??= preparationState;
  if (
    !studySnapshot &&
    route &&
    current.scenario &&
    'kind' in current.scenario &&
    current.scenario.kind === 'route'
  )
    (travel.routeHistory ??= {})[route.id] = current.scenario;
  current.finished = true;
}
