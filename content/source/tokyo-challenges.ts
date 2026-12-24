import type { CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import { requirements, unit, type Topic } from './tokyo-lessons';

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
  const id = 'tokyo-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    t === 'permission'
      ? 'limits'
      : t === 'preference'
        ? 'choice'
        : t === 'summarize-project'
          ? 'progress'
          : t === 'handover'
            ? 'handover'
            : 'change',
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
      conceptId: reading ? skillId : 'pattern.tokyo.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
type Prompt = [Topic, string, string, string, string, string, string];
const prompts: Prompt[] = [
  [
    'permission',
    'permission',
    'Completa una petición formal.',
    'May ___ take a photo?',
    'May ___ take a picture?',
    'I',
    'me',
  ],
  [
    'permission',
    'permission',
    'Pide permiso.',
    'Could I ___ a photo?',
    'Can I ___ a picture?',
    'take',
    'took',
  ],
  [
    'permission',
    'refusal',
    'Respeta la negativa.',
    'I will ___ photograph you.',
    'I will ___ take your picture.',
    'not',
    'no',
  ],
  [
    'preference',
    'preference',
    'Elige el verbo base.',
    'I would rather ___ now.',
    "I'd rather ___ until the room is empty.",
    'wait',
    'waiting',
  ],
  [
    'preference',
    'prefer',
    'Usa prefer con una actividad.',
    'I prefer ___ early.',
    'I prefer ___ now.',
    'finishing',
    'finish',
  ],
  [
    'preference',
    'preference',
    'Ofrece una alternativa.',
    'We could ___ back later.',
    'We could ___ back after the workshop.',
    'come',
    'coming',
  ],
  [
    'summarize-project',
    'summarize-project',
    'Introduce un contraste.',
    'The photos are ready. ___, we still need approval.',
    'The notes are ready. ___, the printer is broken.',
    'However',
    'Because',
  ],
  [
    'handover',
    'report',
    'Conserva el destinatario.',
    'Haru asked ___ not to use the flash.',
    'Eva told ___ to keep the photos private.',
    'us',
    'we',
  ],
  [
    'handover',
    'owner',
    'Asigna el trabajo futuro.',
    'Sam will ___ the captions.',
    'Luz will ___ the report.',
    'finish',
    'finished',
  ],
  [
    'handover',
    'condition',
    'Expresa la excepción.',
    '___ we receive approval, we will use the other image.',
    '___ we get approval, we will use the signs instead.',
    'Unless',
    'Although',
  ],
  [
    'b1-check',
    'indirect',
    'Pregunta por la disponibilidad.',
    'Could you confirm ___ the studio is available?',
    'Could you tell me ___ the library is open?',
    'whether',
    'who',
  ],
  [
    'b1-check',
    'b1-check',
    'Conecta una causa.',
    'We moved ___ the hall was closed.',
    'We moved ___ the studio was full.',
    'because',
    'however',
  ],
];
const readings: [Topic, string, string, string, string, string][] = [
  [
    'permission',
    'permission',
    'No flash. Please ask before you take a picture.',
    '¿Qué está prohibido?',
    'Usar el flash.',
    'Preguntar.',
  ],
  [
    'preference',
    'offer',
    'I prefer finishing early. We could prepare the board now.',
    '¿Qué propone?',
    'Adelantar el tablero.',
    'Esperar.',
  ],
  [
    'summarize-project',
    'milestone',
    'The photos are ready. We will check the captions on Monday.',
    '¿Qué falta?',
    'Revisar los pies de foto.',
    'Tomar las fotos.',
  ],
  [
    'handover',
    'handover',
    'First plan. Eva will finish the captions. New board. Sam will finish them.',
    '¿Quién termina los pies de foto?',
    'Sam',
    'Eva',
  ],
  [
    'b1-check',
    'indirect',
    'Email. Use the hall. Latest notice. The hall is closed.',
    '¿Qué falta saber?',
    'La nueva sede.',
    'Si cerró el salón.',
  ],
];
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, , r, w], i) => challenge(t, k, i, 'rush', p, s, [r], w)),
  cloze_battle: prompts.map(([t, k, p, , s, r, w], i) => challenge(t, k, i, 'cloze', p, s, [r], w)),
  reading_quest: readings.map(([t, k, s, p, r, w], i) =>
    challenge(t, k, i, 'reading', p, s, [r], w),
  ),
};
