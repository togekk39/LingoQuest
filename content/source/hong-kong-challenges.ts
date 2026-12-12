import type { CourseData, CourseExercise } from '../../packages/offline-engine/src';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import { hongKongTargets, type HongKongTopic } from './hong-kong-assessments';
import { hkForms as f, hkLessonIds, hkReferences, hkWordsFor } from './hong-kong-lessons';
import reviewDigests from './hong-kong-challenge-review.json';

type Mode = keyof CourseData['challengePools'];
type Fill = {
  id: string;
  topic: HongKongTopic;
  pattern: Ref;
  primary?: Ref;
  grammar?: Ref;
  promptEs: string;
  sentence: string;
  answers: string[];
  feedbackEs: string;
};
type Choice = Fill & { distractors: [string, string]; position: 0 | 1 | 2 };
type Reading = Omit<Fill, 'sentence'> & { passage: string; distractor: string; position: 0 | 1 };

const grammarRefs = {
  compare: f.compare,
  rank: f.superlative,
  change: { id: 'grammar.imperatives' },
  interview: { id: 'grammar.would_like' },
} satisfies Record<HongKongTopic, Ref>;

const grammar: Choice[] = [
  {
    id: 'ferry-cost',
    topic: 'compare',
    pattern: f.comparativeEr,
    promptEs: 'El ferry cuesta menos. Completa la comparación con el taxi.',
    sentence: 'The ferry is ___ than the taxi.',
    answers: ['cheaper'],
    distractors: ['cheapest', 'cheap'],
    position: 1,
    feedbackEs: 'Para comparar dos rutas, usa cheaper seguido de than.',
  },
  {
    id: 'taxi-time',
    topic: 'compare',
    pattern: f.comparativeEr,
    promptEs: 'El taxi tarda menos. Completa la comparación de tiempo.',
    sentence: 'The taxi is ___ than the ferry.',
    answers: ['faster'],
    distractors: ['fast', 'fastest'],
    position: 2,
    feedbackEs: 'Faster compara la velocidad de las dos rutas.',
  },
  {
    id: 'taxi-fare',
    topic: 'compare',
    pattern: f.comparativeMore,
    promptEs: 'El taxi cuesta más. ¿Qué va antes de expensive?',
    sentence: 'The taxi is ___ expensive than the MTR.',
    answers: ['more'],
    distractors: ['too', 'enough'],
    position: 0,
    feedbackEs: 'More + expensive + than compara los precios.',
  },
  {
    id: 'ferry-shortest',
    topic: 'rank',
    pattern: f.costTime,
    promptEs: 'Di que el ferry recorre la menor distancia, aunque no sea el más rápido.',
    sentence: 'The ferry takes the ___ route.',
    answers: ['shortest'],
    distractors: ['fastest', 'cheapest'],
    position: 2,
    feedbackEs: 'Shortest habla de la distancia.',
  },
  {
    id: 'mtr-fastest',
    topic: 'rank',
    pattern: f.costTime,
    promptEs: 'Identifica el medio que tarda menos de todos.',
    sentence: 'The MTR is the ___ route.',
    answers: ['fastest'],
    distractors: ['cheapest', 'shortest'],
    position: 0,
    feedbackEs: 'Fastest significa el que tarda menos.',
  },
  {
    id: 'enough-time',
    topic: 'rank',
    pattern: f.costTime,
    primary: f.threshold,
    grammar: f.threshold,
    promptEs: 'El taxi llega antes de la hora límite. Indica que es suficientemente rápido.',
    sentence: 'The taxi is fast ___.',
    answers: ['enough'],
    distractors: ['too', 'than'],
    position: 1,
    feedbackEs: 'Enough va después de fast cuando alcanza el nivel necesario.',
  },
  {
    id: 'go-turn',
    topic: 'change',
    pattern: f.directions,
    primary: f.directions,
    promptEs: 'Da la instrucción para seguir derecho y después girar.',
    sentence: '___ straight. Then turn left at the corner.',
    answers: ['Go'],
    distractors: ['Turn', 'Take'],
    position: 0,
    feedbackEs: 'Go straight indica seguir derecho.',
  },
  {
    id: 'turn-ramp',
    topic: 'change',
    pattern: f.directions,
    primary: f.directions,
    promptEs: 'Da la instrucción de girar a la derecha en la rampa.',
    sentence: '___ right at the ramp.',
    answers: ['Turn'],
    distractors: ['Go', 'Take'],
    position: 2,
    feedbackEs: 'Turn right indica girar a la derecha.',
  },
  {
    id: 'volunteer-interest',
    topic: 'interview',
    pattern: f.interest,
    promptEs: 'Expresa que te gustaría participar como voluntario.',
    sentence: 'I would like ___ volunteer.',
    answers: ['to'],
    distractors: ['at', 'on'],
    position: 1,
    feedbackEs: 'Would like to va seguido del verbo base volunteer.',
  },
  {
    id: 'volunteer-past',
    topic: 'interview',
    pattern: f.past,
    primary: f.past,
    grammar: f.pastRegular,
    promptEs: 'La ficha de práctica indica que ayudaste la semana pasada.',
    sentence: 'Last week, I ___ visitors.',
    answers: ['helped'],
    distractors: ['help', 'volunteer'],
    position: 0,
    feedbackEs: 'Helped expresa el hecho terminado de la semana pasada.',
  },
];

const cloze: Fill[] = [
  {
    id: 'ferry-cheaper',
    topic: 'compare',
    pattern: f.comparativeEr,
    promptEs: 'Completa con el comparativo de cheap.',
    sentence: 'The ferry is ___ than the taxi.',
    answers: ['cheaper'],
    feedbackEs: 'Cheap forma cheaper al añadir -er.',
  },
  {
    id: 'mtr-speed',
    topic: 'compare',
    pattern: f.comparativeEr,
    promptEs: 'En este ejercicio el MTR tarda menos. Completa el mensaje con faster y than.',
    sentence: 'The MTR is ___ the ferry.',
    answers: ['faster than'],
    feedbackEs: 'Faster va seguido de than antes de la otra ruta.',
  },
  {
    id: 'taxi-fastest',
    topic: 'rank',
    pattern: f.costTime,
    promptEs: 'El taxi tarda menos de las tres opciones. Escribe el superlativo de fast con the.',
    sentence: 'The taxi is ___ option.',
    answers: ['the fastest'],
    feedbackEs: 'Usa the fastest al comparar con todas las otras opciones.',
  },
  {
    id: 'ramp-turn',
    topic: 'change',
    pattern: f.directions,
    primary: f.directions,
    promptEs: 'Indica que se debe girar a la izquierda en la rampa.',
    sentence: '___ at the ramp.',
    answers: ['Turn left'],
    feedbackEs: 'Empieza la instrucción con Turn left.',
  },
  {
    id: 'volunteer-request',
    topic: 'interview',
    pattern: f.interest,
    promptEs: 'Expresa tu interés con I would like to. Puedes usar la contracción.',
    sentence: '___ volunteer.',
    answers: ['I would like to', "I'd like to"],
    feedbackEs: 'I’d like to es la forma corta de I would like to.',
  },
];

const reading: Reading[] = [
  {
    id: 'trip-price-time',
    topic: 'compare',
    pattern: f.costTime,
    promptEs: '¿Qué diferencia hay entre las dos rutas?',
    passage:
      'The MTR takes ten minutes and costs twenty Hong Kong dollars. The ferry takes fifteen minutes and costs eight Hong Kong dollars.',
    answers: ['El MTR tarda menos y el ferry cuesta menos.'],
    distractor: 'El ferry tarda menos y el MTR cuesta menos.',
    position: 1,
    feedbackEs: 'El MTR tarda diez minutos. El ferry cuesta ocho dólares.',
  },
  {
    id: 'time-and-budget',
    topic: 'rank',
    pattern: f.costTime,
    promptEs: '¿Qué medio cumple con las dos condiciones del viaje?',
    passage:
      'Nina needs to arrive by 9:18 and can spend up to fifteen Hong Kong dollars. The ferry arrives at 9:20 and costs five dollars. The MTR arrives at 9:15 and costs twelve dollars.',
    answers: ['El MTR llega a tiempo y respeta el presupuesto.'],
    distractor: 'El ferry llega a tiempo y respeta el presupuesto.',
    position: 0,
    feedbackEs: 'El MTR cuesta doce y llega a las 9:15. El ferry llega después del plazo.',
  },
  {
    id: 'notice-ramp',
    topic: 'change',
    pattern: f.directions,
    promptEs: '¿Qué entrada indica el aviso y hacia dónde giras?',
    passage:
      'The elevator at the South Entrance is out of service. Use the North Entrance. Go straight to the pier and turn right at the ramp.',
    answers: ['Entrada norte. Gira a la derecha en la rampa.'],
    distractor: 'Entrada sur. Gira a la izquierda en la rampa.',
    position: 1,
    feedbackEs:
      'Use the North Entrance indica la entrada norte. Turn right indica el giro a la derecha.',
  },
  {
    id: 'volunteer-shift',
    topic: 'interview',
    pattern: f.availability,
    promptEs: '¿Qué turno puede cubrir Riley y qué experiencia aporta?',
    passage:
      'Volunteer shifts start at 2:00 p.m. or 5:00 p.m. Riley can help at 5:00 p.m. Last week, Riley helped at a community event.',
    answers: ['El de las 5:00 p. m. Ayudó en un evento comunitario la semana pasada.'],
    distractor: 'El de las 2:00 p. m. Ayudó en un evento de fotografía ayer.',
    position: 0,
    feedbackEs: 'La disponibilidad es a las cinco. Last week ubica el ejemplo en la semana pasada.',
  },
];

function item(mode: Mode, prompt: Fill | Choice | Reading) {
  const { topic, id: name, pattern, primary, grammar, promptEs, answers, feedbackEs } = prompt;
  const id = `hong-kong-challenge-${mode}-${name}`;
  const choices =
    'passage' in prompt
      ? [prompt.distractor]
      : 'distractors' in prompt
        ? [...prompt.distractors]
        : undefined;
  if (choices && 'position' in prompt) choices.splice(prompt.position, 0, answers[0]);
  const reading = 'passage' in prompt;
  const skillId = (primary ?? hongKongTargets[topic]).id;
  const exercise: CourseExercise = {
    id,
    type: reading ? 'meaning' : choices ? 'single_choice' : 'cloze',
    promptEs,
    difficulty: 7,
    skillId,
    requiredLessonIds: [hkLessonIds[topic]],
    feedbackEs,
    acceptedAnswers: answers,
    ...(reading ? { passage: prompt.passage } : { sentence: prompt.sentence }),
    ...(choices &&
      'position' in prompt && {
        optionsLanguage: reading ? 'es' : 'en',
        options: choices.map((text, index) => ({ id: String(index), text })),
        correctOptionId: String(prompt.position),
      }),
    ...(!reading && {
      dimension: choices ? ('grammar_understanding' as const) : ('grammar_production' as const),
    }),
    learning: {
      conceptId: skillId,
      skill: reading ? 'reading' : 'grammar',
      contextId: `new-york.challenge.${mode}.${name}`,
      evidence: choices ? 'understanding' : 'production',
    },
  };
  const english = reading
    ? [prompt.passage]
    : (choices ?? answers).map((fill) => prompt.sentence.replace('___', fill));
  const requires = hkReferences(
    grammar ?? grammarRefs[topic],
    pattern,
    ...hkWordsFor(english).flatMap(({ teaches }) => teaches ?? []),
  );
  return { exercise, requires };
}

export const hongKongChallengeItems = {
  grammar_rush: grammar.map((prompt) => item('grammar_rush', prompt)),
  cloze_battle: cloze.map((prompt) => item('cloze_battle', prompt)),
  reading_quest: reading.map((prompt) => item('reading_quest', prompt)),
};

export const hongKongChallengePools: CourseData['challengePools'] = {
  grammar_rush: hongKongChallengeItems.grammar_rush.map(({ exercise }) => exercise),
  cloze_battle: hongKongChallengeItems.cloze_battle.map(({ exercise }) => exercise),
  reading_quest: hongKongChallengeItems.reading_quest.map(({ exercise }) => exercise),
};

const digests: Record<string, string> = reviewDigests;
export const hongKongChallengeReviews: Record<string, { digest: string; requires: Ref[] }> =
  Object.fromEntries(
    Object.values(hongKongChallengeItems)
      .flat()
      .map(({ exercise, requires }) => [exercise.id, { digest: digests[exercise.id], requires }]),
  );
