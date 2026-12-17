import type { CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import { requirements, unit, type Topic, type Scene } from './cairo-lessons';

export const dependencies: Record<string, PrerequisiteReference[]> = {};
function challenge(
  t: Topic,
  k: string,
  i: number,
  mode: 'rush' | 'reading' | 'cloze',
  promptEs: string,
  source: string,
  answers: string[],
  other: string,
): CourseExercise {
  const id = 'cairo-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    t === 'unless' ? 'exception' : t === 'relay' ? 'relay' : 'audiences',
    t,
    k,
    reading ? [source] : [source, ...answers, other],
  );
  return {
    id,
    skillId,
    difficulty: 4,
    promptEs,
    acceptedAnswers: answers,
    feedbackEs: unit(t).lesson.grammar!.explanationEs,
    type: cloze ? 'cloze' : 'single_choice',
    dimension: cloze ? 'grammar_production' : 'grammar_understanding',
    ...(reading ? { passage: source, optionsLanguage: 'es' as const } : { sentence: source }),
    ...(!cloze && {
      correctOptionId,
      options: (i % 2 ? [other, answers[0]] : [answers[0], other]).map((text, n) => ({
        text,
        id: String(n),
      })),
    }),
    learning: {
      conceptId: reading ? skillId : 'pattern.cairo.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
const prompts: [Topic, string, string, string, string, string, string][] = [
  [
    'unless',
    'unless',
    'Introduce la excepción.',
    'Use the gate ___ you have a ticket.',
    'Wait here ___ you have a pass.',
    'unless',
    'then',
  ],
  [
    'unless',
    'negative',
    'Introduce la condición con si.',
    '___ you do not have a pass, wait outside.',
    '___ you do not need the ramp, use the north gate.',
    'if',
    'then',
  ],
  [
    'unless',
    'negative',
    'Completa la condición negativa.',
    'If you ___ need the ramp, use the gate.',
    'If you ___ have a ticket, wait here.',
    "don't",
    'not',
  ],
  [
    'unless',
    'unless',
    'Usa need con you.',
    'Wait here unless you ___ the ramp.',
    'Use the gate unless you ___ the ramp.',
    'need',
    'needs',
  ],
  [
    'relay',
    'relay',
    'Transmite una instrucción con tell.',
    '___ Jules to bring the pass.',
    '___ Sam to wait inside.',
    'tell',
    'say',
  ],
  [
    'relay',
    'request',
    'Haz una petición con ask.',
    '___ Luz to wait here.',
    '___ Sam to show the ticket.',
    'ask',
    'then',
  ],
  [
    'relay',
    'relay',
    'Completa el infinitivo.',
    'Tell Sam ___ bring the ticket.',
    'Tell Luz ___ wait at the gate.',
    'to',
    'for',
  ],
  [
    'relay',
    'ban',
    'Transmite una prohibición con not.',
    'Remind Luz ___ enter before check-in.',
    'Remind Sam ___ start before the signal.',
    'not to',
    "don't",
  ],
  [
    'relay',
    'sequence',
    'Introduce la segunda acción.',
    'Tell them to check in first and ___ wait.',
    'Tell them to wait first and ___ enter.',
    'then',
    'unless',
  ],
  [
    'adapt',
    'audience',
    'Indica que mostrar el pase ocurre primero.',
    'Show your pass ___ joining the group.',
    'Show your ticket ___ entering.',
    'before',
    'after',
  ],
  [
    'adapt',
    'audience',
    'Indica que el registro ocurre primero.',
    'Enter ___ checking in.',
    'Join the group ___ checking in.',
    'after',
    'before',
  ],
  [
    'adapt',
    'check',
    'Pide confirmación con be.',
    '___ everything clear?',
    '___ that clear?',
    'is',
    'do',
  ],
];
const readings: [Topic, string, string, string, string][] = [
  [
    'unless',
    'Use the gate unless you have a ticket. If you have a ticket, go inside.',
    '¿Quién entra directamente?',
    'Quien tiene boleto.',
    'Quien no tiene boleto.',
  ],
  [
    'unless',
    'If you need the ramp, wait at the main entrance. Luz needs the ramp.',
    '¿Dónde espera Luz?',
    'En la entrada principal.',
    'En el acceso norte.',
  ],
  [
    'relay',
    'Tell Sam to bring the pass. Ask Luz to wait at the desk.',
    '¿Quién debe traer el pase?',
    'Sam.',
    'Luz.',
  ],
  [
    'relay',
    'Remind Ana not to enter before check-in.',
    '¿Qué debe hacer primero Ana?',
    'Registrarse.',
    'Entrar.',
  ],
  [
    'adapt',
    'The meeting point has changed. The time is still two.',
    '¿Qué se mantiene?',
    'La hora.',
    'El lugar.',
  ],
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, , r, w], i) => challenge(t, k, i, 'rush', p, s, [r], w)),
  cloze_battle: prompts.map(([t, k, p, , s, r, w], i) => challenge(t, k, i, 'cloze', p, s, [r], w)),
  reading_quest: readings.map(([t, s, p, r, w], i) => challenge(t, t, i, 'reading', p, s, [r], w)),
};
