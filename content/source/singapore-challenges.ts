import type { CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import { requirements, unit, type Topic } from './singapore-lessons';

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
  const id = 'singapore-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    k === 'ticket' ? 'camera' : t === 'duration' ? 'start' : t === 'ongoing' ? 'pattern' : 'desk',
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
      conceptId: reading ? skillId : 'pattern.singapore.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
type Prompt = [Topic, string, string, string, string, string, string];
const prompts: Prompt[] = [
  [
    'duration',
    'duration',
    'Marca el inicio.',
    'I have had a headache ___ Monday.',
    'She has had a sore throat ___ Tuesday.',
    'since',
    'for',
  ],
  [
    'duration',
    'duration',
    'Expresa la duración.',
    'She has had it ___ three days.',
    'I have had it ___ two days.',
    'for',
    'since',
  ],
  [
    'duration',
    'duration',
    'Completa el estado que sigue.',
    'I have ___ a headache since Friday.',
    'She has ___ a headache for two days.',
    'had',
    'have',
  ],
  [
    'duration',
    'length',
    'Pregunta por la duración.',
    'How long ___ you had the camera?',
    'How long ___ you had a headache?',
    'have',
    'has',
  ],
  [
    'ongoing',
    'ongoing',
    'Completa la actividad repetida.',
    'I have ___ coughing for two days.',
    'They have ___ sleeping poorly recently.',
    'been',
    'had',
  ],
  [
    'ongoing',
    'report',
    'Completa el evento que terminó.',
    'He ___ last night.',
    'She ___ yesterday.',
    'coughed',
    'coughing',
  ],
  [
    'ongoing',
    'ongoing',
    'Expresa la actividad en curso.',
    'I have been ___ at night.',
    'They have been ___ on and off.',
    'coughing',
    'coughed',
  ],
  [
    'ongoing',
    'report',
    'Concuerda con el sujeto.',
    'He ___ been coughing at night.',
    'She ___ been sleeping poorly.',
    'has',
    'have',
  ],
  [
    'checkback',
    'checkback',
    'Pregunta qué debes llevar.',
    '___ I bring the notes?',
    '___ I bring my pass?',
    'should',
    'has',
  ],
  [
    'checkback',
    'relay',
    'Transmite la indicación.',
    'Aisha told you ___ bring the notes.',
    'She asked you ___ check in.',
    'to',
    'for',
  ],
  [
    'checkback',
    'condition',
    'Introduce la condición.',
    '___ the notes are missing, should I call?',
    'Should I call ___ the pass is missing?',
    'if',
    'for',
  ],
  [
    'checkback',
    'ticket',
    'Confirma la acción con should.',
    'Should I ___ the file?',
    'Should I ___ the sample?',
    'upload',
    'shutting',
  ],
];
const readings: [Topic, string, string, string, string, string][] = [
  [
    'duration',
    'duration',
    'Thursday. I have had it since Tuesday.',
    '¿Cuánto tiempo lleva así?',
    'Dos días.',
    'Tres días.',
  ],
  [
    'ongoing',
    'ongoing',
    'I have been coughing on and off. I coughed once last night.',
    '¿Cuál es el patrón?',
    'Intermitente.',
    'Constante.',
  ],
  [
    'checkback',
    'checkback',
    'Update: check in at the west desk instead. The time is the same.',
    'Escucha el aviso o léelo. ¿Qué cambió?',
    'El lugar.',
    'El horario.',
  ],
  [
    'checkback',
    'ticket',
    'Collect the camera at the studio. Upload the sample if the file is too large.',
    '¿Cuándo se sube la muestra?',
    'Si el archivo es demasiado grande.',
    'Siempre.',
  ],
  [
    'checkback',
    'ticket',
    'The camera stopped recording yesterday. It has been shutting down on and off.',
    '¿Qué ocurrió ayer?',
    'Dejó de grabar.',
    'Dejó de fallar.',
  ],
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, , r, w], i) => challenge(t, k, i, 'rush', p, s, [r], w)),
  cloze_battle: prompts.map(([t, k, p, , s, r, w], i) => challenge(t, k, i, 'cloze', p, s, [r], w)),
  reading_quest: readings.map(([t, k, s, p, r, w], i) =>
    challenge(t, k, i, 'reading', p, s, [r], w),
  ),
};
