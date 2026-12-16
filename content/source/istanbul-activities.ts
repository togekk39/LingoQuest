import type { LearningError } from '@lingoquest/contracts';
import type { LodgingBranch, LodgingTurn } from '@lingoquest/course-pack';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  line,
  unit,
  objective,
  missionId,
  requirements,
  type Scene,
  type Topic,
} from './istanbul-lessons';

import { factPrompts } from './istanbul-facts';

export const forms: LearningError[] = [
  'past_be',
  'ongoing_form',
  'interruption_form',
  'time_clause',
  'indirect_order',
  'possible_request',
  'could_request',
  'room_condition',
  'cohesive_reference',
];
const assessedForms = new Set([
  'background',
  'plural',
  'sequence',
  'negotiate',
  'could',
  'complaint',
  'where',
  'modal',
  'condition',
  'reference',
  'delivery',
]);
export const practice: TravelExerciseStep[] = [];
type Item = {
  prompt: string;
  answers: string[];
  frames?: string[][][];
  alternatives?: string[];
  mismatch?: string[];
  passage?: string;
  audio?: string;
  other?: string[];
  wrong?: string;
};
export type Writing = [prompt: string, answer: string | string[][], alternatives?: string[]];
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice' | 'free';
type Link = {
  scene: Scene;
  topic: Topic;
  key: string;
  name: string;
  errors: LearningError[];
  feedback: string;
};
export function make(
  { scene, topic, key, name, errors, feedback }: Link,
  data: Item,
  stage: Stage,
): TravelExerciseStep {
  const id = 'istanbul-' + name + (stage === 'main' ? '' : '-' + stage);
  const { prompt, answers, frames, alternatives, mismatch, passage, audio, other } = data;
  const targetId = unit(topic).forms[key].id;
  const skill = audio ? 'listening' : other ? 'reading' : 'writing';
  const review = ['guided', 'confirm', 'later'].includes(stage),
    guided = stage === 'guided' || stage === 'practice';
  const mixed = skill === 'writing' && stage !== 'free';
  const task = { targetId, dimension: skill } as const,
    form = { targetId, dimension: 'grammar_production' } as const;
  const assessForm = mixed && assessedForms.has(key) && !name.endsWith('-facts');
  const receipt = name.startsWith('write-') ? unit('followup').forms.receipt : undefined;
  const targets = assessForm
    ? [task, form]
    : receipt
      ? [task, { ...task, targetId: receipt.id }]
      : [task];
  const separateCould = errors.includes('possible_request') && errors.includes('could_request');
  const could = unit('negotiate').forms.modal;
  const couldTarget = { ...form, targetId: could.id };
  const options = other?.slice();
  const position = (id.length + ['main', 'guided', 'confirm', 'later'].indexOf(stage)) % 3;
  options?.splice(position, 0, answers[0]);
  const cue = (review ? 'Otro caso · ' : '') + prompt;
  return {
    id,
    type: 'exercise',
    lessonId: objective(topic),
    situation: cue,
    hint: feedback,
    requires: [
      ...(separateCould ? [could] : []),
      ...(receipt ? [receipt] : []),
      ...requirements(scene, topic, key, [
        audio ?? '',
        passage ?? '',
        ...(!other ? [...answers, ...(alternatives ?? []), ...(frames?.flat(2) ?? [])] : []),
      ]),
    ],
    targets: separateCould ? [...targets, couldTarget] : targets,
    ...(mixed && {
      answerEvidence: [{ answers, targets }],
      errorTargets: Object.fromEntries(
        errors.map((e) => [
          e,
          [separateCould && e === 'could_request' ? couldTarget : forms.includes(e) ? form : task],
        ]),
      ),
      ...(stage === 'main' && { requiredReply: true as const }),
    }),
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
      ...(mixed && {
        lodgingEnglish: true as const,
        ...(receipt && { lodgingFollowUp: true as const }),
        clockMinutes: [900, 910, 915, 920, 930, 940, 945, 950, 960],
        ...(!answers.some((a) => a.includes('?')) &&
          !alternatives?.some((a) => a.includes('?')) && { answerIntent: 'statement' as const }),
      }),
      ...(frames && { messageFrames: frames }),
      ...(passage && { passage }),
      ...(mismatch && { contextMismatch: { answers: mismatch, feedbackEs: feedback } }),
      ...(alternatives && {
        communicationOnly: {
          answers: alternatives,
          writingOnly: true as const,
          feedbackEs: receipt
            ? 'Comunicaste el acuerdo y lo pendiente. Antes de agradecer, pregunta cuándo llegará el recibo o pide que te lo envíen.'
            : 'Comunicaste la idea. Prueba ahora la forma indicada. ' + feedback,
        },
      }),
      ...(stage === 'free' && {
        ungradable: { feedbackEs: 'Autoevaluación sin puntaje. ' + feedback },
      }),
      ...(options && {
        options: options.map((text, i) => ({ id: String(i), text })),
        correctOptionId: String(position),
        optionsLanguage: 'es' as const,
      }),
      learning: {
        conceptId: targetId,
        contextId: 'istanbul.' + id.slice(9),
        skill,
        evidence: stage === 'later' ? 'transfer' : options ? 'understanding' : 'production',
        errors,
        ...(guided && { guided: true as const }),
        ...(review && {
          remediates: errors.filter(
            (e) => (!separateCould || e !== 'could_request') && (!assessForm || forms.includes(e)),
          ),
        }),
        ...(options && {
          optionErrors: Object.fromEntries(
            options.flatMap((_, i) => (i === position ? [] : [[String(i), errors[0]]])),
          ),
        }),
      },
    },
  };
}
export const frameText = (frame: string[][]) => frame.map((s) => s[0]).join(' ');
export const framed = (prompt: string, frames: string[][][], alternatives?: string[]): Item => ({
  prompt,
  frames,
  answers: frames.map(frameText),
  alternatives,
});
export function contrast(prompt: string, full: string[][][], partial: string[][][]): Item {
  return {
    prompt,
    frames: [...full, ...partial],
    answers: full.map(frameText),
    alternatives: partial.map(frameText),
  };
}
export function series(link: Link, initial: Item, variants: Item[]) {
  if (variants.length !== 3) throw Error(link.name);
  for (const [i, stage] of (['guided', 'confirm', 'later'] as const).entries())
    practice.push(make(link, variants[i], stage));
  return make(link, initial, 'main');
}
export function writing(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  errors: LearningError[],
  feedback: string,
  initial: Item,
  variants: (Writing | Item)[],
) {
  const facts = errors.filter((e) => !forms.includes(e));
  if (
    facts.length &&
    facts.length < errors.length &&
    !practice.some((t) => t.id === 'istanbul-' + key + '-facts-guided')
  ) {
    for (const [i, stage] of (['guided', 'confirm', 'later'] as const).entries()) {
      const [prompt, answer] = factPrompts[key][i];
      practice.push(
        make(
          {
            scene,
            topic,
            key,
            name: key + '-facts',
            errors: facts,
            feedback:
              'Revisa quién hace qué, en qué orden y con qué condiciones. Anota solo los datos pedidos.',
          },
          { prompt, answers: [answer] },
          stage,
        ),
      );
    }
  }
  return series(
    { scene, topic, key, name, errors, feedback },
    initial,
    variants.map((row) => {
      if (!Array.isArray(row)) return row;
      const [prompt, answer, alternatives] = row;
      return typeof answer === 'string'
        ? { prompt, answers: [answer], alternatives }
        : framed(prompt, [answer], alternatives);
    }),
  );
}
export type Source = [string, string, string, string];
export function meaning(
  scene: Scene,
  topic: Topic,
  name: string,
  mode: 'read' | 'listen',
  error: LearningError,
  prompt: string,
  feedback: string,
  rows: Source[],
  key: string = topic,
) {
  const [first, ...rest] = rows.map(([text, right, a, b]) => ({
    prompt,
    answers: [right],
    other: [a, b],
    ...(mode === 'read' ? { passage: text } : { audio: text }),
  }));
  return series(
    { scene, topic, key, name: name + '-' + mode, errors: [error], feedback },
    first,
    rest,
  );
}
export function exchange(
  step: TravelExerciseStep,
  turn: LodgingTurn,
  replies: [string, string][] = [],
  branch?: LodgingBranch,
): TravelExerciseStep {
  step.lodgingTurn = turn;
  if (branch) step.lodgingBranch = branch;
  if (replies.length > 1)
    step.storyReplies = replies.map(([en, es], i) => ({
      answers: [step.exercise.acceptedAnswers[i]],
      speaker: 'Deniz',
      line: line(en, es),
    }));
  else if (replies.length) step.storyReply = { speaker: 'Deniz', line: line(...replies[0]) };
  return step;
}
export function oral(
  topic: Topic,
  id: string,
  text: string,
  phrase: string,
  branch?: LodgingBranch,
): TravelStep {
  return {
    id: 'istanbul-' + id + '-speak',
    type: 'speak',
    text,
    phrase,
    ...(branch && { lodgingBranch: branch }),
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: objective(topic),
      contextId: 'istanbul.' + id + '.oral',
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
): TravelStep => ({ id: 'istanbul-' + id, type: 'dialogue', speaker, text, line: line(en, es) });
