import type { CourseExercise } from '../../packages/offline-engine/src';
import { requirements, unit, type Topic } from './london-lessons';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
const prompts: [Topic, string, string, string, string, string][] = [
  ['notices', 'notices', 'Completa el aviso en pasiva.', 'The service ___ suspended.', 'is', 'are'],
  [
    'notices',
    'timetable',
    'Indica la salida habitual.',
    'The bus ___ at 08:25.',
    'leaves',
    'leave',
  ],
  [
    'conditions',
    'conditions',
    'La demora es una posibilidad.',
    '___ the train is delayed, we will walk.',
    'If',
    'Because',
  ],
  [
    'conditions',
    'time',
    'El momento previsto es la llegada.',
    '___ we arrive, we will call Sam.',
    'When',
    'In case',
  ],
  [
    'conditions',
    'precaution',
    'Es una precaución.',
    'Take a map ___ the path is closed.',
    'in case',
    'when',
  ],
  [
    'conditions',
    'reason',
    'Explica una causa conocida.',
    'We will walk ___ the bus is full.',
    'because',
    'in case',
  ],
  [
    'conditions',
    'conditions',
    'Completa el resultado futuro.',
    'If the path is closed, we ___ take the bus.',
    'will',
    'are',
  ],
  [
    'confirm-info',
    'confirm-info',
    'Pregunta cuándo sale el tren. Incluye el sujeto y el verbo en presente.',
    'Could you tell me when ___?',
    'the train leaves',
    'does the train leave',
  ],
  [
    'confirm-info',
    'confirm-info',
    'Confirma si funciona.',
    'Do you know ___ the lift is working?',
    'whether',
    'what',
  ],
  [
    'confirm-info',
    'confirm-info',
    'Pregunta por la entrada. Usa the entrance e is en el orden de una afirmación.',
    'Can you tell me where ___?',
    'the entrance is',
    'is the entrance',
  ],
];
const passages: [Topic, string, string, string, string][] = [
  [
    'notices',
    'Normal timetable. Bus at 08:15. Update. No service until 09:00.',
    '¿Se puede tomar el bus de las 8:15?',
    'No, el aviso lo descarta.',
    'Sí, figura en el horario.',
  ],
  [
    'notices',
    'Wait five minutes and walk for ten minutes. Check in by 08:30.',
    'Si son las 8:20, ¿se llega a tiempo?',
    'No, se llega a las 8:35.',
    'Sí, se llega a las 8:30.',
  ],
  [
    'conditions',
    'The train is late. If the bus is full, walk.',
    '¿Qué se sabe ya?',
    'El tren lleva demora.',
    'El bus está lleno.',
  ],
  [
    'conditions',
    'Take a map in case the path is closed. The office opens at noon.',
    '¿Qué es preventivo?',
    'Llevar el mapa.',
    'Abrir la oficina.',
  ],
  [
    'confirm-info',
    'The north entrance is open. The connection is still uncertain.',
    '¿Qué está confirmado?',
    'Se puede entrar por el norte.',
    'La conexión está garantizada.',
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
  const id = 'london-' + mode + '-' + i,
    skillId = unit(topic).forms[key].id;
  const cloze = mode === 'cloze',
    correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    topic === 'notices'
      ? key === 'timetable' || passage
        ? 'routes'
        : 'alert'
      : topic === 'conditions'
        ? 'backup'
        : 'desk',
    topic,
    key,
    passage
      ? [passage]
      : [sentence!, right, ...(cloze ? (right === 'leaves' ? ['departs'] : []) : [other])],
  );
  return {
    id,
    skillId,
    type: cloze ? 'cloze' : 'single_choice',
    promptEs,
    difficulty: 4,
    transportEnglish: true,
    ...(cloze && right === 'the train leaves' && { transportForms: { train: true as const } }),
    acceptedAnswers:
      cloze && right === 'whether'
        ? [right, 'if']
        : cloze && right === 'leaves'
          ? [right, 'departs']
          : [right],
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
      conceptId: fragment ? 'pattern.london.' + fragment : skillId,
      contextId: id,
      skill: passage ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
const fragments = [
  'passive',
  'timetable',
  'if',
  'when',
  'precaution',
  'cause',
  'will',
  'order',
  'whether',
  'question',
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, r, a], i) =>
    challenge(t, k, 'rush', i, p, r, a, s, undefined, fragments[i]),
  ),
  cloze_battle: [0, 1, 3, 4, 6, 7, 8, 9].map((index, i) => {
    const [t, k, p, s, r, a] = prompts[index];
    return challenge(
      t,
      k,
      'cloze',
      i,
      p,
      r,
      a,
      s
        .replace('service', 'station')
        .replace('suspended', 'closed')
        .replace('08:25', '14:20')
        .replace('Sam', 'Luz')
        .replace('path', 'station')
        .replace('the train', 'the bus')
        .replace('the lift', 'the elevator')
        .replace('the entrance', 'the bus stop'),
      undefined,
      fragments[index],
    );
  }),
  reading_quest: passages.map(([t, s, p, r, a], i) =>
    challenge(t, t, 'reading', i, p, r, a, undefined, s),
  ),
};
