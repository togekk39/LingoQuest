import type { CourseExercise } from '../../packages/offline-engine/src';
import { requirements, unit, type Topic } from './toronto-lessons';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
const prompts: [Topic, string, string, string, string, string][] = [
  ['exist', 'exist', 'Indica que hay una sola mesa.', 'There ___ a table.', 'is', 'are'],
  ['exist', 'exist', 'Indica que hay varias sillas.', 'There ___ three chairs.', 'are', 'is'],
  [
    'exist',
    'count',
    'Pregunta por la cantidad de mesas.',
    'How ___ tables are there?',
    'many',
    'much',
  ],
  ['exist', 'available', 'Pregunta si hay equipo.', '___ there equipment?', 'Is', 'Are'],
  ['rules', 'rules', 'El bolígrafo es opcional.', 'You ___ have to bring a pen.', 'do not', 'can'],
  ['rules', 'permission', 'Está prohibido traer comida.', 'You ___ bring food.', 'cannot', 'can'],
  ['book', 'pronoun', 'Cambia una sola cita.', 'Could I reschedule ___?', 'it', 'them'],
  ['book', 'pronoun', 'Cambia dos citas.', 'I would like to change ___.', 'them', 'it'],
  [
    'arrangement',
    'arrangement',
    'Expresa una cita confirmada.',
    'We are ___ Sam at six.',
    'meeting',
    'meet',
  ],
  ['invite', 'invite', 'Introduce el motivo.', 'I cannot attend ___ I work.', 'because', 'so'],
];
const passages: [Topic, string, string, string, string][] = [
  [
    'exist',
    'East entrance closed. West entrance open at nine.',
    '¿Cuándo abre la entrada oeste por la mañana?',
    'A las nueve.',
    'A las ocho.',
  ],
  [
    'rules',
    'You must bring a bag. A pen is optional.',
    '¿Qué debes llevar?',
    'Una bolsa.',
    'Un bolígrafo.',
  ],
  [
    'book',
    'Monday full. Friday at eight available.',
    '¿Qué día tiene cupo?',
    'El viernes.',
    'El lunes.',
  ],
  [
    'arrangement',
    'Luz: free at five. Sam: free from four to six.',
    '¿A qué hora de la tarde pueden reunirse?',
    'A las cinco.',
    'A las seis.',
  ],
  [
    'invite',
    'Sam: I work at seven. Taylor: Seven works for me.',
    '¿Quién puede ir a las siete de la tarde?',
    'Taylor.',
    'Sam.',
  ],
];
export const dependencies: Record<string, PrerequisiteReference[]> = {};
function challenge(
  topic: Topic,
  key: string,
  mode: string,
  i: number,
  promptEs: string,
  right: string,
  other: string,
  sentence?: string,
  passage?: string,
  fragment?: string,
): CourseExercise {
  const id = 'toronto-' + mode + '-' + i,
    skillId = unit(topic).forms[key].id;
  const cloze = mode === 'cloze',
    correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    topic,
    [key],
    passage ? [passage] : [sentence!, right, ...(cloze ? [] : [other])],
  );
  return {
    id,
    skillId,
    type: cloze ? 'cloze' : 'single_choice',
    promptEs,
    difficulty: 3,
    acceptedAnswers: [right],
    feedbackEs: unit(topic).lesson.grammar!.explanationEs,
    dimension: cloze ? 'grammar_production' : 'grammar_understanding',
    ...(sentence && { sentence }),
    ...(passage && { passage, optionsLanguage: 'es' as const }),
    ...(!cloze && {
      options: (i % 2 ? [other, right] : [right, other]).map((text, index) => ({
        id: String(index),
        text,
      })),
      correctOptionId,
    }),
    learning: {
      conceptId: fragment ? 'pattern.toronto.' + fragment : skillId,
      contextId: id,
      skill: passage ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
const fragments = [
  'singular',
  'plural',
  'quantity',
  'availability',
  'optional',
  'ban',
  'it',
  'them',
  'progressive',
  'because',
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, r, a], i) =>
    challenge(t, k, 'rush', i, p, r, a, s, undefined, fragments[i]),
  ),
  cloze_battle: [0, 1, 4, 6, 8, 9].map((index, i) => {
    const [t, k, p, s, r, a] = prompts[index];
    return challenge(
      t,
      k,
      'cloze',
      i,
      p,
      r,
      a,
      s.replace('three', 'four').replace('Sam', 'Luz').replace('pen', 'notebook'),
      undefined,
      fragments[index],
    );
  }),
  reading_quest: passages.map(([t, s, p, r, a], i) =>
    challenge(t, t, 'reading', i, p, r, a, undefined, s),
  ),
};
