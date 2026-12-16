import type { LearningError } from '@lingoquest/contracts';
import type { BriefingTurn } from '@lingoquest/course-pack';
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
} from './cairo-lessons';

export const practice: TravelExerciseStep[] = [];
type Frame = string[][];
type Item = {
  prompt: string;
  answers: string[];
  frames?: Frame[];
  alternatives?: string[];
  mismatch?: string[];
  passage?: string;
  audio?: string;
  other?: string[];
};
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice' | 'free';
type Link = {
  scene: Scene;
  topic: Topic;
  key: string;
  name: string;
  fact: LearningError;
  form?: LearningError;
  feedback: string;
};
export function make(link: Link, data: Item, stage: Stage): TravelExerciseStep {
  const { scene, topic, key, name, fact, form, feedback } = link;
  const id = 'cairo-' + name + (stage === 'main' ? '' : '-' + stage);
  const { answers, frames, alternatives, mismatch, passage, audio, other } = data;
  const targetId = unit(topic).forms[key].id;
  const skill = audio ? 'listening' : other ? 'reading' : 'writing';
  const review = ['guided', 'confirm', 'later'].includes(stage),
    guided = stage === 'guided' || stage === 'practice';
  const written = skill === 'writing' && stage !== 'free';
  const task = { targetId, dimension: skill } as const,
    grammar = { targetId, dimension: 'grammar_production' } as const;
  const targets = form ? [task, grammar] : [task];
  const errors: LearningError[] = form ? [form, fact] : [fact];
  const options = other?.slice();
  const position = [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  options?.splice(position, 0, answers[0]);
  const cue = (review ? 'Otro caso · ' : '') + data.prompt;
  return {
    id,
    type: 'exercise',
    lessonId: objective(topic),
    situation: cue,
    hint: feedback,
    requires: requirements(scene, topic, key, [
      audio ?? '',
      passage ?? '',
      ...(!other ? [...answers, ...(alternatives ?? []), ...(frames?.flat(2) ?? [])] : []),
    ]),
    targets,
    ...(written && {
      answerEvidence: [{ answers, targets }],
      errorTargets: { [fact]: [task], ...(form && { [form]: [grammar] }) },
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
      ...(written && {
        briefingEnglish: true as const,
        ...(!answers.some((a) => a.includes('?')) && { answerIntent: 'statement' as const }),
      }),
      ...(frames && { messageFrames: frames }),
      ...(passage && { passage }),
      ...(mismatch && { contextMismatch: { answers: mismatch, feedbackEs: feedback } }),
      ...(alternatives && {
        communicationOnly: {
          answers: alternatives,
          writingOnly: true as const,
          feedbackEs: 'La idea se entiende. Falta mostrar la forma solicitada. ' + feedback,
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
        contextId: 'cairo.' + id.slice(6),
        skill,
        evidence:
          stage === 'later' || name === 'workshop'
            ? 'transfer'
            : options
              ? 'understanding'
              : 'production',
        errors,
        ...(guided && { guided: true as const }),
        ...(review && { remediates: [form ?? fact] }),
        ...(options && {
          optionErrors: Object.fromEntries(
            options.flatMap((_, i) => (i === position ? [] : [[String(i), fact]])),
          ),
        }),
      },
    },
  };
}
const factPractice: Record<string, [string, string][]> = {
  unless: [
    [
      'Condición nueva. Esperar aquí a menos que se tenga pase digital.',
      'Wait here unless you have a digital pass.',
    ],
    [
      'Acceso sur salvo para quienes tengan boleto.',
      'Use the south gate unless you have a ticket.',
    ],
    [
      'Acceso principal salvo con pase digital.',
      'Use the main entrance unless you have a digital pass.',
    ],
  ],
  both: [
    [
      'Con pase, entrar. Sin pase, esperar aquí.',
      'If you have a pass, go inside. If you do not have a pass, wait here.',
    ],
    [
      'Sin boleto, esperar aquí. Con boleto, usar el acceso sur.',
      'If you do not have a ticket, wait here. If you have a ticket, use the south gate.',
    ],
    [
      'Con pase digital, usar la entrada principal. Sin pase digital, esperar afuera.',
      'If you have a digital pass, use the main entrance. If you do not have a digital pass, wait outside.',
    ],
  ],
  relay: [
    ['Dile a Sam que espere adentro.', 'Tell Sam to wait inside.'],
    ['Dile a Ben que traiga el equipo.', 'Tell Ben to bring the equipment.'],
    ['Dile a Luz que muestre el boleto.', 'Tell Luz to show the ticket.'],
  ],
  request: [
    ['Pídele a Sam que traiga el equipo.', 'Ask Sam to bring the equipment.'],
    ['Pídele a Jules que espere adentro.', 'Ask Jules to wait inside.'],
    ['Pídele a Ana que muestre el pase.', 'Ask Ana to show the pass.'],
  ],
  sequence: [
    [
      'Diles que primero se registren y luego esperen adentro.',
      'Tell them to check in first and then wait inside.',
    ],
    [
      'Diles que primero muestren el pase y luego entren.',
      'Tell them to show the pass first and then go inside.',
    ],
    [
      'Diles que primero dejen el equipo y luego se registren.',
      'Tell them to leave the equipment first and then check in.',
    ],
  ],
  ban: [
    [
      'Recuérdale a Ana que no entre antes de la señal.',
      'Remind Ana not to enter before the signal.',
    ],
    [
      'Recuérdale a Ben que no empiece antes de la señal.',
      'Remind Ben not to start before the signal.',
    ],
    [
      'Recuérdale a Sam que no entre antes del registro.',
      'Remind Sam not to enter before check-in.',
    ],
  ],
};
export function series(link: Link, items: Item[]) {
  if (items.length !== 4) throw Error(link.name);
  const stages = ['guided', 'confirm', 'later'] as const;
  if (link.form) {
    for (const [i, stage] of stages.entries()) {
      const [prompt, text] = factPractice[link.name][i];
      practice.push(
        make(
          {
            ...link,
            form: undefined,
            name: link.name + '-facts',
            feedback: 'Comprueba las personas, las condiciones y el orden del mensaje.',
          },
          { prompt, answers: [text] },
          stage,
        ),
      );
    }
  }
  for (const [i, stage] of stages.entries()) practice.push(make(link, items[i + 1], stage));
  return make(link, items[0], 'main');
}
export type Source = [string, string, string, string];
export function meaning(
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  mode: 'read' | 'listen',
  fact: LearningError,
  prompt: string,
  feedback: string,
  rows: Source[],
) {
  return series(
    { scene, topic, key, name: name + '-' + mode, fact, feedback },
    rows.map(([source, right, a, b]) => ({
      prompt,
      answers: [right],
      other: [a, b],
      ...(mode === 'read' ? { passage: source } : { audio: source }),
    })),
  );
}
export function message(
  prompt: string,
  frames: Frame[],
  mismatch?: string[],
  partial?: Frame[],
): Item {
  const model = (f: Frame) => f.map((s) => s[0]).join(' ');
  return {
    prompt,
    frames: [...frames, ...(partial ?? [])],
    answers: frames.map(model),
    mismatch,
    ...(partial && { alternatives: partial.map(model) }),
  };
}
export const sentence = (
  prompt: string,
  models: string[],
  mismatch?: string[],
  alternatives?: string[],
): Item => ({ prompt, answers: models, mismatch, alternatives });
type Reply = [speaker: string, en: string, es: string];
export function exchange(step: TravelExerciseStep, turn: BriefingTurn, ...replies: Reply[]) {
  step.briefingTurn = turn;
  if (replies.length > 1)
    step.storyReplies = replies.map(([speaker, en, es], i) => ({
      speaker,
      line: line(en, es),
      answers: [step.exercise.acceptedAnswers[i]],
    }));
  else if (replies.length) {
    const [speaker, en, es] = replies[0];
    step.storyReply = { speaker, line: line(en, es) };
  }
  return step;
}
export function oral(topic: Topic, id: string, text: string, phrase: string): TravelStep {
  return {
    id: 'cairo-' + id + '-speak',
    type: 'speak',
    text,
    phrase,
    exampleLabel: 'Compara después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: objective(topic),
      contextId: 'cairo.' + id + '.oral',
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
): TravelStep => ({ id: 'cairo-' + id, type: 'dialogue', speaker, text, line: line(en, es) });
