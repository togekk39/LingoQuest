import type { CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import { requirements, unit, type Topic } from './sydney-lessons';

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
  const id = 'sydney-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    t === 'certainty'
      ? 'notice'
      : t === 'concede'
        ? ['first', 'second', 'unless', 'precaution'].includes(k)
          ? 'change'
          : k === 'options'
            ? 'options'
            : 'views'
        : k === 'event'
          ? 'event'
          : 'decision',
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
      conceptId: reading ? skillId : 'pattern.sydney.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
type Prompt = [Topic, string, string, string, string, string, string];
const prompts: Prompt[] = [
  [
    'certainty',
    'gusts',
    'Expresa una posibilidad.',
    'Gusts ___ occur at ten.',
    'Gusts ___ occur at noon.',
    'could',
    'are',
  ],
  [
    'certainty',
    'closure',
    'Conserva el cierre confirmado.',
    'The bridge ___ closed.',
    'The exposed section ___ closed.',
    'is',
    'are',
  ],
  [
    'certainty',
    'unknown',
    'El servicio sigue sin confirmarse.',
    'The service has ___ been confirmed.',
    'The ferry has ___ been confirmed.',
    'not',
    'no',
  ],
  [
    'concede',
    'concede',
    'Reconoce un hecho contrario.',
    '___ the group is tired, the trail is open.',
    '___ the group is tired, the bridge is open.',
    'Although',
    'However',
  ],
  [
    'concede',
    'contrast',
    'Contrasta dos lugares.',
    'The trail is open, ___ the bridge is closed.',
    'The bridge is closed, ___ the trail is open.',
    'whereas',
    'unless',
  ],
  [
    'concede',
    'even',
    'Presenta una hipótesis que no cambia el cierre.',
    'Even ___ the sky clears, the closure still applies.',
    'Even ___ the rain stops, the closure still applies.',
    'if',
    'in',
  ],
  [
    'concede',
    'first',
    'Condición real.',
    'If the ferry ___ running, we will take it.',
    'If the train ___ running, we will take it.',
    'is',
    'will',
  ],
  [
    'concede',
    'second',
    'Usa el registro formal para imaginar.',
    'If I ___ organizing the trip, I would wait.',
    'If I ___ organizing the walk, I would wait.',
    'were',
    'am',
  ],
  [
    'concede',
    'unless',
    'Indica la excepción que impediría el viaje.',
    'We will take the ferry ___ the service is suspended.',
    'We will take the train ___ the service is suspended.',
    'unless',
    'if',
  ],
  [
    'concede',
    'precaution',
    'Marca la precaución.',
    'We will check the service in ___ it is suspended.',
    'We will check the train in ___ it is suspended.',
    'case',
    'if',
  ],
  [
    'recommend-risk',
    'revise',
    'Recomienda una acción.',
    'I suggest ___ the outing.',
    'I recommend ___ the walk.',
    'postponing',
    'postpone',
  ],
  [
    'recommend-risk',
    'trigger',
    'Después de should usa el verbo base.',
    'We should ___ the plan if the service changes.',
    'We should ___ the plan if access changes.',
    'reassess',
    'reassessing',
  ],
];
const readings: [Topic, string, string, string, string, string][] = [
  [
    'certainty',
    'certainty',
    'The radio expects light winds. Gusts may occur at ten.',
    '¿Qué es solo una posibilidad?',
    'Las ráfagas.',
    'Un cierre confirmado.',
  ],
  [
    'certainty',
    'certainty',
    'Morning forecast. Rain is likely. Latest advisory. The exposed section is closed.',
    '¿Qué se confirmó?',
    'El cierre de un tramo.',
    'Que ya llueve.',
  ],
  [
    'concede',
    'options',
    'The bridge is open. The group needs a ramp. The bridge has stairs.',
    '¿Qué inferencia carece de respaldo?',
    'El puente es accesible para todos por estar abierto.',
    'El grupo necesita comprobar el acceso.',
  ],
  [
    'recommend-risk',
    'recommend-risk',
    'Map. South entrance open. Notice. The south entrance is closed from nine.',
    '¿Qué cambia a las nueve?',
    'La entrada deja de estar disponible.',
    'El mapa se vuelve más reciente.',
  ],
  [
    'recommend-risk',
    'event',
    'The hall holds twelve. We expect twenty visitors. Only one session is available.',
    '¿Qué decisión respeta el cupo?',
    'Buscar otra sede.',
    'Invitar a todos juntos al salón.',
  ],
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, , r, w], i) => challenge(t, k, i, 'rush', p, s, [r], w)),
  cloze_battle: prompts.map(([t, k, p, , s, r, w], i) =>
    challenge(t, k, i, 'cloze', p, s, r === 'could' ? [r, 'may', 'might'] : [r], w),
  ),
  reading_quest: readings.map(([t, k, s, p, r, w], i) =>
    challenge(t, k, i, 'reading', p, s, [r], w),
  ),
};
