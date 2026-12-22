import type { CourseExercise } from '../../packages/offline-engine/src';
import { objective, topics, requirements, unit, type Scene } from './nairobi-lessons';

type Item = [Scene, string, string, string, string, string, string, string];
const items: Item[] = [
  [
    'roster',
    'Indica un límite de entrega.',
    'Send the list ___ noon.',
    'by',
    'until',
    'The sheet is still pending.',
    '¿Qué falta?',
    'La lista.',
  ],
  [
    'roster',
    'Expresa la duración.',
    'I can cover the desk ___ ten.',
    'until',
    'at',
    'Amina will relieve Sam at ten.',
    '¿Quién se hace cargo a las diez?',
    'Amina.',
  ],
  [
    'minutes',
    'Completa la promesa en pasiva.',
    'The list will be ___.',
    'sent',
    'send',
    'The list has been sent.',
    '¿Qué afirma el aviso?',
    'Que ya enviaron la lista.',
  ],
  [
    'discussion',
    'Invita a alguien a intervenir.',
    'Could you ___ the time?',
    'clarify',
    'clarified',
    'Sam might be free.',
    '¿Qué falta?',
    'Su confirmación.',
  ],
  [
    'agreement',
    'Ofrece una alternativa condicional.',
    'Call Luz ___ Sam is late.',
    'if',
    'until',
    'Neither can stay until noon.',
    '¿Quién puede quedarse hasta las doce?',
    'Ninguno de los dos.',
  ],
];
const wrong = [
  'La aprobación.',
  'Sam.',
  'Que queda pendiente.',
  'Su negativa definitiva.',
  'Ambos.',
];
export const dependencies: Record<string, ReturnType<typeof requirements>> = {};
function challenge(
  [scene, prompt, sentence, right, other, passage, question, answer]: Item,
  i: number,
  mode: 'rush' | 'cloze' | 'reading',
): CourseExercise {
  const id = 'nairobi-' + mode + '-' + i;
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
      conceptId: reading ? skillId : 'pattern.nairobi.fragment.' + i,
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
