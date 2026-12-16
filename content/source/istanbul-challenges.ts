import type { CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import { requirements, unit, type Topic, type Scene } from './istanbul-lessons';

const prompts: [Topic, string, string, string, string[], string][] = [
  [
    'background',
    'background',
    'Conjuga be en pasado.',
    'I ___ reading when the phone rang.',
    ['was'],
    'were',
  ],
  [
    'background',
    'plural',
    'Conjuga be en pasado.',
    'We ___ waiting when the phone rang.',
    ['were'],
    'was',
  ],
  [
    'background',
    'background',
    'Usa unpack en pasado continuo.',
    'I was ___ when Maya called.',
    ['unpacking'],
    'unpack',
  ],
  [
    'background',
    'background',
    'Pon notice en pasado simple.',
    'I ___ water while I was waiting.',
    ['noticed'],
    'notice',
  ],
  [
    'background',
    'background',
    'Introduce el hecho puntual con when.',
    'I was reading ___ I heard a noise.',
    ['when'],
    'after',
  ],
  [
    'background',
    'background',
    'Introduce la acción en curso.',
    '___ I was waiting, Maya called.',
    ['while', 'when'],
    'after',
  ],
  [
    'negotiate',
    'modal',
    'Pide ayuda con arrange.',
    'Could you ___ a double room?',
    ['arrange'],
    'arranged',
  ],
  [
    'negotiate',
    'negotiate',
    'Pregunta por la posibilidad con move.',
    'Would it be possible to ___ here?',
    ['move'],
    'moving',
  ],
  [
    'negotiate',
    'condition',
    'Usa el presente de stay.',
    'If the price ___ the same, we could wait.',
    ['stays'],
    'stay',
  ],
  [
    'negotiate',
    'condition',
    'Expresa una posibilidad con could.',
    'If the room is ready, we ___ wait here.',
    ['could'],
    'is',
  ],
  [
    'followup',
    'reference',
    'Retoma la llave con un pronombre personal.',
    'I received the key. I checked ___.',
    ['it'],
    'them',
  ],
  [
    'followup',
    'reference',
    'Retoma el acuerdo con el demostrativo de cercanía.',
    'We agreed on a replacement. Could you confirm ___ in writing?',
    ['this'],
    'these',
  ],
];
const readings: [Topic, string, string, string, string][] = [
  [
    'background',
    'I was reading when I noticed water. I called reception.',
    '¿Qué estaba haciendo al notar el agua?',
    'Leía.',
    'Llamaba a recepción.',
  ],
  [
    'negotiate',
    'We need two nights. The hotel nearby can offer only one night.',
    '¿Qué falta?',
    'Una noche.',
    'Una habitación adicional.',
  ],
  [
    'followup',
    'I sent the address. The receipt is still pending.',
    '¿Qué queda pendiente?',
    'El recibo.',
    'La dirección.',
  ],
  [
    'followup',
    'Deniz agreed to send the key by four. The room will be ready at three.',
    '¿Cuál es el plazo de Deniz?',
    'Las cuatro.',
    'Las tres.',
  ],
  [
    'followup',
    'Maya received the address. Sam will send the receipt.',
    '¿Quién tiene un compromiso pendiente?',
    'Sam.',
    'Maya.',
  ],
];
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
  const id = 'istanbul-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    (
      {
        background: 'incident',
        negotiate: k === 'condition' ? 'agreement' : 'solution',
        followup: 'followup',
      } as Record<Topic, Scene>
    )[t],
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
      conceptId: reading ? skillId : 'pattern.istanbul.fragment.' + i,
      contextId: id,
      skill: reading ? 'reading' : 'grammar',
      evidence: cloze ? 'production' : 'understanding',
    },
  };
}
export const challenges = {
  grammar_rush: prompts.map(([t, k, p, s, r, w], i) => challenge(t, k, i, 'rush', p, s, r, w)),
  cloze_battle: prompts.map(([t, k, p, s, r, w], i) =>
    challenge(
      t,
      k,
      i,
      'cloze',
      p,
      s
        .replace('reading', 'waiting')
        .replace('phone rang', 'message arrived')
        .replace('Maya called', 'Sam called')
        .replace('a double room', 'another room')
        .replace('move here', 'move nearby')
        .replace('wait here', 'walk there')
        .replace('the key', 'the address')
        .replace('a replacement', 'a room change'),
      r,
      w,
    ),
  ),
  reading_quest: readings.map(([t, s, p, r, w], i) => challenge(t, t, i, 'reading', p, s, [r], w)),
};
