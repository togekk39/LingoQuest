import type { CourseExercise } from '../../packages/offline-engine/src';
import { requirements, unit, type Topic } from './paris-lessons';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';

const prompts: [Topic, string, string, string, string[], string][] = [
  [
    'define',
    'people',
    'Identifica a las personas.',
    'The artists ___ work with wood are here.',
    ['who', 'that'],
    'which',
  ],
  [
    'define',
    'define',
    'Identifica el objeto.',
    'The exhibit ___ shows old photos is upstairs.',
    ['which', 'that'],
    'who',
  ],
  [
    'agree-view',
    'extra',
    'Agrega un dato sobre un lugar conocido.',
    'The workshop, ___ is nearby, is full.',
    ['which'],
    'that',
  ],
  [
    'agree-view',
    'extra',
    'Agrega un dato sobre la persona.',
    'Our guide, ___ works here, is ready.',
    ['who'],
    'that',
  ],
  [
    'recommend',
    'recommend',
    'Completa la acción con visit.',
    'I recommend ___ the gallery.',
    ['visiting'],
    'to visit',
  ],
  [
    'recommend',
    'worth',
    'Completa la valoración con visit.',
    'The gallery is worth ___.',
    ['visiting'],
    'to visit',
  ],
  [
    'recommend',
    'advice',
    'Ofrece una posibilidad con could.',
    'You ___ try the workshop.',
    ['could'],
    'are',
  ],
  ['recommend', 'advice', 'Aconseja con should.', 'You ___ visit the exhibit.', ['should'], 'is'],
  [
    'agree-view',
    'agree-view',
    'Contrasta con una nueva oración.',
    'That is a good point. ___, we have limited time.',
    ['However'],
    'And',
  ],
  [
    'agree-view',
    'agree-view',
    'Reconoce y contrasta en la misma oración.',
    'I see your point, ___ I prefer the park.',
    ['but'],
    'however',
  ],
];
const readings: [Topic, string, string, string, string][] = [
  [
    'define',
    'Artists who work with wood are here. The guide shows old photos.',
    '¿A quién identifica who?',
    'A quienes trabajan con madera.',
    'A quien muestra fotos.',
  ],
  [
    'agree-view',
    'The park, which is nearby, is accessible.',
    '¿Qué dato se puede quitar?',
    'La cercanía.',
    'La accesibilidad.',
  ],
  [
    'recommend',
    'I think the gallery is wonderful. It has three places.',
    '¿Qué se comprueba en el folleto?',
    'El cupo.',
    'La valoración.',
  ],
  [
    'agree-view',
    'Sam prefers the park. Luz prefers the gallery. We chose the park.',
    '¿Quién cedió?',
    'Luz.',
    'Sam.',
  ],
  [
    'recommend',
    'The workshop has six places. I recommend visiting the gallery.',
    '¿Qué recomienda?',
    'La galería.',
    'El taller.',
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
  const id = 'paris-' + mode + '-' + i,
    reading = mode === 'reading',
    cloze = mode === 'cloze';
  const skillId = unit(t).forms[k].id;
  const correctOptionId = String(i % 2);
  dependencies[id] = requirements(
    t === 'define' ? 'discover' : t === 'recommend' ? 'experience' : 'decision',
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
      conceptId: reading ? skillId : 'pattern.paris.fragment.' + i,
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
        .replace('wood', 'ink')
        .replace('old photos', 'maps')
        .replace('workshop', 'gallery')
        .replace('the gallery', 'the workshop')
        .replace('park', 'workshop'),
      r,
      w,
    ),
  ),
  reading_quest: readings.map(([t, s, p, r, w], i) => challenge(t, t, i, 'reading', p, s, [r], w)),
};
