import type { LearningError } from '@lingoquest/contracts';
import type { RiskTurn } from '@lingoquest/course-pack';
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
} from './sydney-lessons';
import { type Frame } from './instruction-frames';
export const practice: TravelExerciseStep[] = [];
export type Task = {
  prompt: string;
  answers: string[];
  frames?: Frame[];
  details?: Frame[];
  writingOnly?: number[];
  alternatives?: string[];
  audio?: string;
  passage?: string;
  other?: string[];
};
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice' | 'free';
type Link = {
  scene: Scene;
  topic: Topic;
  key: string;
  name: string;
  facts: LearningError[];
  forms: LearningError[];
  feedback: string;
};
export function make(
  { scene, topic, key, name, facts, forms, feedback }: Link,
  data: Task,
  stage: Stage,
): TravelExerciseStep {
  const id = 'sydney-' + name + (stage === 'main' ? '' : '-' + stage);
  const { answers, frames, details, alternatives, passage, audio, other } = data;
  const targetId = unit(topic).forms[key].id;
  const skill = audio ? 'listening' : other ? 'reading' : 'writing';
  const review = ['guided', 'confirm', 'later'].includes(stage),
    guided = stage === 'guided' || stage === 'practice';
  const task = { targetId, dimension: skill } as const,
    grammar = { targetId, dimension: 'grammar_production' } as const;
  const recognition = stage === 'practice' && !!other;
  const targets = recognition
    ? [task, { targetId, dimension: 'grammar_understanding' as const }]
    : forms.length
      ? [task, grammar]
      : [task];
  const options = other?.slice();
  const position = [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  options?.splice(position, 0, answers[0]);
  const cue = (review ? 'Otro caso · ' : '') + data.prompt;
  const errors = [...forms, ...facts];
  return {
    id,
    type: 'exercise',
    lessonId: objective(topic),
    situation: cue,
    hint: feedback,
    requires: requirements(scene, topic, key, [
      audio ?? '',
      passage ?? '',
      ...(!other
        ? [
            ...answers,
            ...(alternatives ?? []),
            ...(frames?.flat(2) ?? []),
            ...(details?.flat(2) ?? []),
          ]
        : []),
    ]),
    targets,
    ...(!other &&
      stage !== 'free' && {
        answerEvidence: data.writingOnly
          ? [
              { answers: answers.filter((_, n) => !data.writingOnly!.includes(n)), targets },
              { answers: answers.filter((_, n) => data.writingOnly!.includes(n)), targets: [task] },
            ]
          : [{ answers, targets }],
        errorTargets: {
          ...Object.fromEntries(facts.map((e) => [e, [task]])),
          ...Object.fromEntries(forms.map((e) => [e, [grammar]])),
        },
      }),
    ...(stage === 'main' && { requiredReply: true as const }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && {
      reviewMissionId: missionId(scene),
      ...(!guided && { recommendUnverified: true as const }),
    }),
    exercise: {
      id,
      skillId: targetId,
      type: options ? 'meaning' : 'short_text',
      difficulty: 4,
      promptEs: cue,
      acceptedAnswers: answers,
      feedbackEs: feedback,
      ...(!other &&
        stage !== 'free' && {
          projectEnglish: true as const,
          ...(!answers.some((a) => a.includes('?')) && { answerIntent: 'statement' as const }),
        }),
      ...(stage === 'free' && {
        ungradable: { feedbackEs: 'Autoevaluación sin puntaje. ' + feedback },
      }),
      ...(frames && { messageFrames: frames }),
      ...(details && { messageDetails: details }),
      ...(passage && { passage }),
      ...(alternatives?.length && {
        communicationOnly: {
          answers: alternatives,
          writingOnly: true as const,
          feedbackEs: 'La idea se entiende. Prueba ahora con la estructura solicitada. ' + feedback,
        },
      }),
      ...(options && {
        options: options.map((text, i) => ({ id: String(i), text })),
        correctOptionId: String(position),
        optionsLanguage: 'es' as const,
      }),
      learning: {
        conceptId: targetId,
        contextId: id,
        skill,
        evidence:
          stage === 'later' || scene === 'event'
            ? 'transfer'
            : options
              ? 'understanding'
              : 'production',
        errors,
        ...(guided && { guided: true as const }),
        ...(review && { remediates: errors }),
        ...(options &&
          facts.length && {
            optionErrors: Object.fromEntries(
              options.flatMap((_, i) =>
                i === position ? [] : [[String(i), facts[i < position ? i : i - 1] ?? facts[0]]],
              ),
            ),
          }),
      },
    },
  };
}
type Reply = [string, string, string];
export function series(
  scene: Scene,
  topic: Topic,
  key: string,
  turn: RiskTurn,
  feedback: string | ((index: number) => string),
  facts: LearningError[],
  forms: LearningError[],
  rows: Task[],
  reply?: Reply,
) {
  const suffix = rows[0].audio ? '-listen' : rows[0].other ? '-read' : '';
  const name = turn + suffix;
  const link = (index: number) => ({
    scene,
    topic,
    key,
    name,
    feedback: typeof feedback === 'string' ? feedback : feedback(index),
    facts,
    forms,
  });
  if (rows.length !== 4) throw Error(name);
  for (const [i, stage] of (['guided', 'confirm', 'later'] as const).entries()) {
    practice.push(make(link(i + 1), rows[i + 1], stage));
  }
  const step = make(link(0), rows[0], 'main');
  step.riskTurn = turn;
  if (reply) step.storyReply = { speaker: reply[0], line: line(reply[1], reply[2]) };
  return step;
}
export function guided(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  feedback: string,
  prompt: string,
  source: string,
  answer: string | string[],
  wrong?: [string, string],
) {
  return make(
    { scene, topic, key, name, feedback, forms: [], facts: [] },
    {
      prompt,
      answers: typeof answer === 'string' ? [answer] : answer,
      ...(wrong ? { other: wrong, passage: source } : {}),
    },
    'practice',
  );
}
export function oral(topic: Topic, id: string, text: string, phrase: string): TravelStep {
  return {
    id: 'sydney-' + id + '-speak',
    type: 'speak',
    text,
    phrase,
    exampleLabel: 'Compara después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: objective(topic),
      contextId: 'sydney.' + id + '.oral',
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
): TravelStep => ({ id: 'sydney-' + id, type: 'dialogue', speaker, text, line: line(en, es) });
