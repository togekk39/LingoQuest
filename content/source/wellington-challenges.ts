import type { CourseExercise } from '../../packages/offline-engine/src';
import { objective, topics, requirements, unit, type Scene } from './wellington-lessons';

type Item = [Scene, string, string, string, string, string, string, string];
const items: Item[] = [
  [
    'timeline',
    'Marca el hecho anterior.',
    'Luz ___ sent the note before Sam arrived.',
    'had',
    'has',
    'Luz had sent the note before Sam arrived.',
    '¿Qué fue primero?',
    'El envío.',
  ],
  [
    'accounts',
    'Introduce el reporte sin objeto indirecto.',
    'Sam ___ that the driver was late.',
    'said',
    'told',
    'Sam said that the driver might be late.',
    '¿Qué expresa Sam?',
    'Una posibilidad.',
  ],
  [
    'field',
    'Retoma el argumento.',
    'Back ___ the sample.',
    'to',
    'at',
    'Our sample is small. We cannot establish a trend.',
    '¿Qué falta para establecer una tendencia?',
    'Más datos.',
  ],
  [
    'exhibition',
    'Justifica la propuesta.',
    'I recommend a walk ___ we can invite ten people.',
    'because',
    'before',
    'Although space is limited, we can share photos.',
    '¿Qué dificultad reconoce el equipo?',
    'Hay poco espacio.',
  ],
  [
    'transfer',
    'Indica un efecto posible.',
    'A bin near the lookout might ___.',
    'help',
    'helps',
    'A bin near the lookout might help.',
    '¿Qué es el bote cerca del mirador?',
    'Una propuesta por probar.',
  ],
];
const wrong = [
  'La llegada de Sam.',
  'Una certeza.',
  'Una hora de apertura.',
  'No hay fotos.',
  'Una solución comprobada.',
];
export const dependencies: Record<string, ReturnType<typeof requirements>> = {};
function challenge(
  [scene, prompt, sentence, right, other, passage, question, answer]: Item,
  i: number,
  mode: 'rush' | 'cloze' | 'reading',
): CourseExercise {
  const id = 'wellington-' + mode + '-' + i;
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
      conceptId: reading ? skillId : 'pattern.wellington.fragment.' + i,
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
