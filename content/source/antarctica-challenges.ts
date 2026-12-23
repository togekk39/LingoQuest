import type { CourseExercise } from '../../packages/offline-engine/src';
import { objective, requirements, unit, type Scene } from './antarctica-lessons';

type Item = [Scene, string, string, string, string, string, string, string];
const items: Item[] = [
  [
    'protocol',
    'Marca una obligación.',
    'Visitors ___ stay on the marked route.',
    'must',
    'may',
    'The gate is closed.',
    '¿Cómo está la puerta?',
    'Cerrada.',
  ],
  [
    'brief',
    'Completa la pasiva.',
    'The landing should ___ delayed.',
    'be',
    'can',
    'The visit is on hold.',
    '¿En qué estado está?',
    'En espera.',
  ],
  [
    'report-final',
    'Señala la concesión.',
    '___ the forecast is good, the route may change.',
    'Although',
    'First',
    'The field team reported snow.',
    '¿Qué informaron?',
    'Nieve.',
  ],
  [
    'counterfactual',
    'Completa la hipótesis pasada.',
    'If we ___ called, we might have heard earlier.',
    'had',
    'would',
    'We waited.',
    '¿Qué hicimos?',
    'Esperamos.',
  ],
  [
    'audience',
    'Vuelve a expresar el permiso.',
    'We ___ go ashore at noon.',
    'can',
    'says',
    'Please meet us here.',
    '¿Dónde nos reunimos?',
    'Aquí.',
  ],
];
const wrong = ['Abierta.', 'Confirmada.', 'Lluvia.', 'Llamamos.', 'En otro lugar.'];
export const dependencies: Record<string, ReturnType<typeof requirements>> = {};
function challenge(
  [scene, prompt, sentence, right, other, passage, question, answer]: Item,
  i: number,
  mode: 'rush' | 'cloze' | 'reading',
): CourseExercise {
  const id = 'antarctica-' + mode + '-' + i;
  const reading = mode === 'reading',
    cloze = mode === 'cloze';
  const options = reading ? [answer, wrong[i]] : [right, other];
  const skillId = objective(scene);
  dependencies[id] = requirements(scene, reading ? [passage] : [sentence, right, other]);
  return {
    id,
    skillId,
    type: cloze ? 'cloze' : 'single_choice',
    difficulty: 4,
    promptEs: reading ? question : prompt,
    feedbackEs: unit(scene).lesson.grammar!.explanationEs,
    acceptedAnswers: [options[0]],
    dimension: cloze ? 'grammar_production' : 'grammar_understanding',
    ...(reading ? { passage, optionsLanguage: 'es' } : { sentence }),
    ...(!cloze && {
      correctOptionId: String(i % 2),
      options: (i % 2 ? options.reverse() : options).map((text, n) => ({ id: String(n), text })),
    }),
    learning: {
      conceptId: reading ? skillId : 'pattern.ice.fragment.' + i,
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
