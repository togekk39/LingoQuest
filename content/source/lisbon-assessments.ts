import type { LearningError } from '@lingoquest/contracts';
import type { PlanScenarioTurn } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { CourseExercise } from '../../packages/offline-engine/src';
import type { UnifiedEvidenceTarget as Target } from '../../packages/offline-engine/src/learning-evidence';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import { forms as f, refs, wordsFor } from './lisbon-lessons';

type Topic = 'plans' | 'questions' | 'offer' | 'reschedule';
const lessonIds: Record<Topic, string> = {
  plans: 'u06_l01',
  questions: 'u06_l02',
  offer: 'u06_l03',
  reschedule: 'u06_l04',
};
type Fields = Pick<CourseExercise, 'type' | 'promptEs' | 'acceptedAnswers' | 'feedbackEs'> &
  Partial<
    Pick<
      CourseExercise,
      | 'options'
      | 'optionsLanguage'
      | 'correctOptionId'
      | 'passage'
      | 'sentence'
      | 'ungradable'
      | 'communicationOnly'
    >
  >;
type Options = {
  audio?: string;
  guided?: true;
  transfer?: true;
  review?: true;
  remediates?: LearningError[];
  errors?: NonNullable<CourseExercise['learning']>['errorAnswers'];
  optionErrors?: NonNullable<CourseExercise['learning']>['optionErrors'];
  hint?: string;
  extra?: Ref[];
  turn?: PlanScenarioTurn;
  scenarioModel?: TravelExerciseStep['scenarioModel'];
  errorTargets?: TravelExerciseStep['errorTargets'];
};

export const target = ({ id }: Ref, dimension: Target['dimension']): Target => ({
  targetId: id,
  dimension,
});
const native = (ref: Ref) => [target(ref, 'grammar_production'), target(ref, 'writing')];
export function activity(
  name: string,
  topic: Topic,
  fields: Fields,
  rules: Ref[],
  targets: Target[],
  options: Options = {},
): TravelExerciseStep {
  const id = `lisbon-${name}`;
  const { audio, guided, transfer, turn } = options;
  const conceptId = targets[0].targetId;
  const skill = audio
    ? 'listening'
    : fields.type === 'cloze' || fields.options
      ? fields.passage
        ? 'reading'
        : 'grammar'
      : 'writing';
  const errors = [
    ...new Set([
      ...(Object.keys(options.errors ?? {}) as LearningError[]),
      ...Object.values(options.optionErrors ?? {}),
      ...(options.remediates ?? []),
      ...(Object.keys(turn?.errorTargets ?? {}) as LearningError[]),
    ]),
  ];
  return {
    id,
    type: 'exercise',
    lessonId: lessonIds[topic],
    situation: fields.promptEs,
    targets,
    ...(options.scenarioModel && { scenarioModel: options.scenarioModel }),
    ...(options.errorTargets && { errorTargets: options.errorTargets }),
    requires: refs(
      ...rules,
      ...(options.extra ?? []),
      ...wordsFor([
        fields.passage ?? '',
        fields.sentence ?? '',
        audio ?? '',
        ...(fields.optionsLanguage === 'en' ? (fields.options?.map(({ text }) => text) ?? []) : []),
        ...(!fields.options ? fields.acceptedAnswers : []),
      ]).flatMap(({ teaches }) => teaches ?? []),
    ),
    ...(options.review && { recommendUnverified: true }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(turn && { scenarioTurn: turn, requiredReply: true }),
    ...(options.hint && { hint: options.hint }),
    exercise: {
      ...fields,
      id,
      skillId: conceptId,
      difficulty: 3,
      ...((fields.type === 'cloze' ||
        (fields.optionsLanguage === 'en' && fields.type === 'single_choice')) && {
        dimension:
          fields.type === 'cloze'
            ? ('grammar_production' as const)
            : ('grammar_understanding' as const),
      }),
      learning: {
        conceptId,
        skill,
        contextId: `lisbon.${name}`,
        evidence: transfer ? 'transfer' : fields.options ? 'understanding' : 'production',
        ...(errors.length && { errors }),
        ...(guided && { guided }),
        ...(options.errors && { errorAnswers: options.errors }),
        ...(options.optionErrors && { optionErrors: options.optionErrors }),
        ...(options.remediates && { remediates: options.remediates }),
      },
    },
  };
}

export function write(
  name: string,
  topic: Topic,
  ref: Ref,
  promptEs: string,
  acceptedAnswers: string[],
  feedbackEs: string,
  options: Options = {},
  secondary: Ref[] = [],
) {
  return activity(
    name,
    topic,
    { type: 'short_text', promptEs, acceptedAnswers, feedbackEs },
    [ref, ...secondary],
    [...native(ref), ...secondary.map((entry) => target(entry, 'grammar_production'))],
    {
      ...options,
      ...(options.errors && {
        errorTargets: Object.fromEntries(
          Object.keys(options.errors).map((error) => [error, native(ref)]),
        ),
      }),
    },
  );
}

export function read(
  name: string,
  topic: Topic,
  ref: Ref,
  promptEs: string,
  choices: string[],
  feedbackEs: string,
  options: Options = {},
  passage?: string,
  correct = 0,
) {
  return activity(
    name,
    topic,
    {
      type: 'single_choice',
      promptEs,
      feedbackEs,
      optionsLanguage: 'es',
      options: choices.map((text, index) => ({ id: String(index), text })),
      correctOptionId: String(correct),
      acceptedAnswers: [choices[correct]],
      ...(passage && { passage }),
    },
    [ref],
    [target(ref, options.audio ? 'listening' : passage ? 'reading' : 'grammar_understanding')],
    options,
  );
}

const scenarioForms = {
  positive: [f.positive, f.going, f.agreement, f.update],
  question: [f.wh, f.question],
  'yes-no': [f.yesNo, f.question],
  availability: [f.free],
  invite: [f.invite],
  'can-proposal': [f.can],
  lets: [f.lets],
  'how-about': [f.how],
  accept: [f.response],
  decline: [f.decline],
  instead: [f.instead],
  will: [f.offer, f.will],
  because: [f.because],
  prediction: [f.prediction],
} satisfies Record<string, Ref[]>;

export function planTurn(
  id: string,
  topic: Topic,
  intent: PlanScenarioTurn['intent'],
  prompt: string,
  models: string[],
  formKeys: (keyof typeof scenarioForms)[],
  config: Pick<PlanScenarioTurn, 'requiredPeople' | 'requiredOptions'> = {},
  kind: 'story' | 'transfer' = 'story',
) {
  const rules = refs(...formKeys.flatMap((key) => scenarioForms[key]));
  const declared = Object.fromEntries(
    formKeys.map((key) => [
      key,
      [
        ...native(scenarioForms[key][0]),
        ...scenarioForms[key].slice(1).map((ref) => target(ref, 'grammar_production')),
      ],
    ]),
  );
  if (intent === 'notify') {
    rules.push(f.notify);
    declared.because.push(target(f.notify, 'writing'));
  }
  if (intent === 'proposal' || intent === 'confirm' || intent === 'notify') {
    rules.push(f.time);
    declared.time = [target(f.time, 'writing')];
  }
  const contextual: Partial<Record<LearningError, Ref>> = {
    plan_time: f.time,
    ...(intent === 'agreement' && { plan_agreement: f.response }),
    ...(intent === 'proposal' && { plan_availability: f.time }),
    ...(['confirm', 'notify'].includes(intent) && { plan_history: f.update }),
    ...(intent === 'offer' && { future_intent: f.contrast, plan_event: f.notice }),
  };
  const grammatical: Partial<Record<LearningError, Ref>> = {
    ...(intent === 'ask-plan' && {
      word_order: f.wh,
      going_question_be: f.wh,
      going_question_agreement: f.wh,
      going_question_base: f.wh,
      going_yes_no_agreement: f.yesNo,
      going_yes_no_order: f.yesNo,
      going_yes_no_base: f.yesNo,
    }),
    ...(intent === 'offer' && { will_base: f.offer }),
    ...(intent === 'proposal' &&
      formKeys.includes('lets') && { lets_base: f.lets, plan_reason: f.because }),
    ...(intent === 'proposal' && formKeys.includes('how-about') && { how_about_form: f.how }),
    ...(intent === 'notify' && { plan_reason: f.because }),
    ...(['confirm', 'notify'].includes(intent) && {
      be_omission: f.positive,
      be_agreement: f.positive,
      going_base: f.positive,
    }),
  };
  const errorTargets = Object.fromEntries([
    ...Object.entries(contextual).map(([error, ref]) => {
      rules.push(ref);
      return [error, [target(ref, 'writing')]];
    }),
    ...Object.entries(grammatical).map(([error, ref]) => {
      rules.push(ref);
      return [error, native(ref)];
    }),
  ]);
  const targets = [
    ...new Map(
      [...Object.values(declared).flat(), ...Object.values(errorTargets).flat()].map((entry) => [
        `${entry.targetId}:${entry.dimension}`,
        entry,
      ]),
    ).values(),
  ];
  return activity(
    id,
    topic,
    {
      type: 'short_text',
      promptEs: prompt,
      acceptedAnswers: models,
      feedbackEs: 'Comprueba el turno de conversación y los detalles de la libreta.',
    },
    refs(...rules),
    targets,
    {
      transfer: kind === 'transfer' ? true : undefined,
      turn: {
        action: 'plan',
        intent,
        ...config,
        targets: declared as PlanScenarioTurn['targets'],
        errorTargets: errorTargets as PlanScenarioTurn['errorTargets'],
      },
    },
  );
}
