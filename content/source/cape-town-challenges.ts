import type { CourseExercise } from '../../packages/offline-engine/src';
import { objective, topics, requirements, unit, type Scene } from './cape-town-lessons';

type Item = [Scene, string, string, string, string, string, string, string];
const items: Item[] = [
  [
    'quay',
    'Marca una impresión pasada.',
    'I ___ I saw it leave.',
    'thought',
    'was',
    'I was far from the dock.',
    '¿Cuál es el límite?',
    'La distancia.',
  ],
  [
    'inquiry',
    'Completa la pasiva.',
    'The time has not been ___.',
    'confirmed',
    'confirm',
    'The log is missing.',
    '¿Qué falta?',
    'La bitácora.',
  ],
  [
    'accounts',
    'Contrasta dos versiones.',
    'Luz saw people board, ___ Sam reported a pause.',
    'while',
    'was',
    'Sofia left before departure.',
    '¿Qué no vio?',
    'La salida.',
  ],
  [
    'press',
    'Señala lo que sucede ahora.',
    'Staff are ___ checking the log.',
    'currently',
    'actually',
    'Staff are reviewing the log.',
    '¿Qué se sabe?',
    'Hay una revisión en curso.',
  ],
  [
    'desk',
    'Introduce una concesión.',
    '___ speed matters, we need evidence.',
    'Although',
    'Can',
    'Sofia saw boarding.',
    '¿Qué puede confirmar?',
    'El abordaje.',
  ],
];
const wrong = ['La hora real.', 'El muelle.', 'El abordaje.', 'La revisión terminó.', 'La causa.'];
export const dependencies: Record<string, ReturnType<typeof requirements>> = {};
function challenge(
  [scene, prompt, sentence, right, other, passage, question, answer]: Item,
  i: number,
  mode: 'rush' | 'cloze' | 'reading',
): CourseExercise {
  const id = 'cape-' + mode + '-' + i;
  const reading = mode === 'reading',
    cloze = mode === 'cloze';
  const options = reading ? [answer, wrong[i]] : [right, other];
  const skillId = objective(topics[scene]);
  dependencies[id] = requirements(scene, reading ? [passage] : [sentence, right, other]);
  return {
    id,
    skillId,
    type: cloze ? 'cloze' : 'single_choice',
    difficulty: 4,
    promptEs: reading ? question : prompt,
    feedbackEs: unit(topics[scene]).lesson.grammar!.explanationEs,
    acceptedAnswers: [options[0]],
    dimension: cloze ? 'grammar_production' : 'grammar_understanding',
    ...(reading ? { passage, optionsLanguage: 'es' } : { sentence }),
    ...(!cloze && {
      correctOptionId: String(i % 2),
      options: (i % 2 ? options.reverse() : options).map((text, n) => ({ id: String(n), text })),
    }),
    learning: {
      conceptId: reading ? skillId : 'pattern.cape.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
export const challenges = {
  grammar_rush: items.map((item, i) => challenge(item, i, 'rush')),
  cloze_battle: items.map((item, i) => challenge(item, i, 'cloze')),
  reading_quest: items.map((item, i) => challenge(item, i, 'reading')),
};
