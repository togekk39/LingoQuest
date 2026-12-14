import type { LearningError, MuseumReasonPair } from '@lingoquest/contracts';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  line,
  missionId,
  objective,
  requirements,
  unit,
  type Scene,
  type Topic,
} from './paris-lessons';

export type Frame = string[][];
export type Item = {
  prompt: string;
  answers: string[];
  passage?: string;
  audio?: string;
  distractors?: [string, string];
  alternative?: string[];
  frames?: Frame[];
  reasons?: MuseumReasonPair[];
  alternativeFeedback?: string;
  times?: number[];
  wrong?: string;
  mismatch?: string[];
};

const grammarErrors: LearningError[] = [
  'advice_base',
  'relative_pronoun',
  'relative_order',
  'relative_extra',
  'recommend_gerund',
  'worth_gerund',
  'visit_concession',
];
const errorsByTask: Record<string, LearningError[]> = {
  advice: ['visitor_match', 'advice_base'],
  guess: ['relative_reference', 'relative_pronoun', 'relative_order'],
  artists: ['relative_reference', 'relative_pronoun', 'relative_order'],
  object: ['relative_reference', 'relative_pronoun', 'relative_order'],
  ask: ['visitor_match', 'visit_constraint'],
  match: ['visitor_match', 'relative_pronoun', 'relative_order'],
  recommend: ['visitor_match', 'visitor_reason', 'recommend_gerund'],
  worth: ['visitor_match', 'worth_gerund'],
  follow: ['visit_constraint'],
  extra: ['relative_reference', 'relative_extra'],
  propose: ['visit_constraint', 'visit_view', 'visit_concession'],
  confirm: ['visit_constraint', 'visit_view'],
  send: [
    'visit_summary',
    'visit_view',
    'visitor_match',
    'visitor_reason',
    'visit_constraint',
    'relative_pronoun',
    'relative_order',
  ],
  podcast: ['visitor_match', 'visitor_reason', 'recommend_gerund'],
};
export const practice: TravelExerciseStep[] = [];
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice';
export function activity(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  error: LearningError,
  feedback: string,
  data: Item,
  stage: Stage = 'main',
): TravelExerciseStep {
  const { answers, audio, passage, distractors, alternative, frames, times } = data;
  const id = 'paris-' + name + (stage === 'main' ? '' : '-' + stage);
  const skillId = unit(topic).forms[key].id;
  const review = stage !== 'main' && stage !== 'practice',
    guided = stage === 'guided' || stage === 'practice';
  const prompt = (review ? 'Otro caso · ' : '') + data.prompt;
  const skill = audio
    ? ('listening' as const)
    : distractors
      ? ('reading' as const)
      : ('writing' as const);
  const errors = errorsByTask[name] ?? [error];
  const remediates = errors;
  const policy = !!errorsByTask[name] && !distractors;
  const position = (name.length + ['main', 'guided', 'confirm', 'later'].indexOf(stage)) % 3;
  const options = distractors?.slice();
  options?.splice(position, 0, answers[0]);
  const grammar = policy && errors.some((e) => grammarErrors.includes(e));
  const task = { targetId: skillId, dimension: skill };
  const form = { targetId: skillId, dimension: 'grammar_production' as const };
  return {
    id,
    type: 'exercise',
    lessonId: objective(topic),
    situation: prompt,
    hint: feedback,
    requires: requirements(scene, topic, key, [
      audio ?? '',
      passage ?? '',
      ...(!options ? [...answers, ...(alternative ?? []), ...(frames?.flat(2) ?? [])] : []),
    ]),
    targets: grammar ? [task, form] : [task],
    ...(policy && {
      answerEvidence: [{ answers, targets: grammar ? [task, form] : [task] }],
      errorTargets: Object.fromEntries(
        errors.map((e) => [e, [grammarErrors.includes(e) ? form : task]]),
      ),
    }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && {
      reviewMissionId: missionId(scene),
      ...(!guided && { recommendUnverified: true as const }),
    }),
    exercise: {
      id,
      skillId,
      type: options ? 'meaning' : 'short_text',
      difficulty: 4,
      promptEs: prompt,
      feedbackEs: feedback,
      acceptedAnswers: answers,
      ...(policy && {
        museumEnglish: true as const,
        ...(name !== 'ask' && { answerIntent: 'statement' as const }),
      }),
      ...(data.mismatch && { contextMismatch: { answers: data.mismatch, feedbackEs: feedback } }),
      ...(times && { clockMinutes: times }),
      ...(frames && { messageFrames: frames }),
      ...(data.reasons && { museumReasons: data.reasons }),
      ...(alternative && {
        communicationOnly: {
          answers: alternative,
          feedbackEs:
            data.alternativeFeedback ??
            'Comunicaste la idea. Para practicar la estructura indicada, vuelve a intentarlo. ' +
              feedback,
          writingOnly: true as const,
        },
      }),
      ...(passage && { passage }),
      ...(options && {
        options: options.map((text, i) => ({ id: String(i), text })),
        correctOptionId: String(position),
        optionsLanguage: 'es' as const,
      }),
      learning: {
        conceptId: skillId,
        contextId: 'paris.' + id.slice(6),
        skill,
        evidence: stage === 'later' ? 'transfer' : options ? 'understanding' : 'production',
        errors,
        ...(review && { remediates }),
        ...(guided && { guided: true as const }),
        ...(data.wrong && { errorAnswers: { [error]: [data.wrong] } }),
        ...(options && {
          optionErrors: Object.fromEntries(
            options.flatMap((_, i) => (i === position ? [] : [[String(i), error]])),
          ),
        }),
      },
    },
  };
}
export function series(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  error: LearningError,
  feedback: string,
  items: Item[],
) {
  if (items.length !== 4) throw Error(name);
  const make = (data: Item, i: number) =>
    activity(
      scene,
      topic,
      key,
      name,
      error,
      feedback,
      data,
      (['main', 'guided', 'confirm', 'later'] as const)[i],
    );
  const [first, ...variants] = items.map(make);
  practice.push(...variants);
  if (first.exercise.museumEnglish) first.requiredReply = true;
  return first;
}
type Reading = [string, string, string, string];
export function meaning(
  scene: Scene,
  topic: Topic,
  name: string,
  mode: 'read' | 'listen',
  error: LearningError,
  prompt: string,
  feedback: string,
  rows: Reading[],
) {
  return series(
    scene,
    topic,
    topic,
    name + '-' + mode,
    error,
    feedback,
    rows.map(([source, right, a, b]) => ({
      prompt,
      answers: [right],
      distractors: [a, b],
      ...(mode === 'read' ? { passage: source } : { audio: source }),
    })),
  );
}
export function oral(topic: Topic, name: string, text: string, phrase: string): TravelStep {
  return {
    type: 'speak',
    id: 'paris-' + name + '-speak',
    text,
    phrase,
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: objective(topic),
      contextId: 'paris.' + name + '.oral',
      skill: 'speaking',
      evidence: 'production',
      guided: true,
    },
  };
}
export const talk = (
  id: string,
  speaker: string,
  text: string,
  en: string,
  es: string,
): TravelStep => ({ id: 'paris-' + id, type: 'dialogue', speaker, text, line: line(en, es) });
