import type { LearningError } from '@lingoquest/contracts';
import type { RouteScenarioDefinition, RouteScenarioTurn } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelChapter,
  TravelExerciseStep,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { hongKongActivities, hongKongActivity, hongKongChoice } from './hong-kong-assessments';
import {
  hkForms as f,
  hkLessonIds,
  hkReferences,
  hkTeaching,
  hkTerms,
  hkVocabulary,
  hkWordsFor,
} from './hong-kong-lessons';
import {
  hongKongDisruption,
  hongKongLine as line,
  hongKongNeeds,
  hongKongRanking,
  routeAnswers,
} from './hong-kong-scenarios';

const clarify = 'Vuelve a mirar los datos de la libreta y responde en inglés.';
const targets = (ref: Ref) => [
  { targetId: ref.id, dimension: 'grammar_production' as const },
  { targetId: ref.id, dimension: 'writing' as const },
];

function routeTurn(
  name: string,
  topic: 'arrival' | 'rank' | 'change',
  intent: RouteScenarioTurn['intent'],
  situation: string,
  hint: string,
  refs: Ref[],
  targetRefs: Ref[],
  speaker = 'Mei',
): TravelExerciseStep {
  const id = `hong-kong-${name}`;
  const main = targetRefs[0]?.id ?? refs[0].id;
  const error: LearningError =
    topic === 'change'
      ? 'hong_kong_notice_fact'
      : topic === 'rank'
        ? 'hong_kong_rank_fact'
        : 'hong_kong_route_fact';
  const formError: LearningError | undefined =
    intent === 'recommend'
      ? 'hong_kong_rank_form'
      : intent === 'notify'
        ? 'hong_kong_reason_order'
        : undefined;
  const answers = routeAnswers[intent].flatMap((answer) => {
    const credited = {
      ...answer,
      targets: 'targets' in answer ? answer.targets : targetRefs.flatMap(targets),
    };
    if (intent !== 'notify') return [credited];
    const fronted = answer.expected.filter((text) => text.startsWith('Because '));
    return [
      {
        ...credited,
        expected: answer.expected.filter((text) => !fronted.includes(text)),
        targets: [f.because, f.update].flatMap(targets),
      },
      { ...credited, expected: fronted, targets: [f.frontReason, f.update].flatMap(targets) },
    ];
  });
  const recommendationFact = { targetId: f.routeRecommendation.id, dimension: 'writing' as const };
  const errorTargets = {
    [error]:
      intent === 'recommend'
        ? [recommendationFact]
        : (intent === 'notify' ? [f.update] : targetRefs.slice(0, 1)).flatMap(targets),
    ...(formError && { [formError]: targetRefs.slice(0, 1).flatMap(targets) }),
  };
  return {
    id,
    type: 'exercise',
    lessonId: hkLessonIds[topic],
    activityTitle: 'Tu turno',
    situation,
    storyPrompt: { speaker, text: situation },
    requiredReply: true,
    hint,
    requires: hkReferences(
      ...refs,
      ...hkWordsFor(answers.flatMap(({ expected }) => expected)).flatMap(
        ({ teaches }) => teaches ?? [],
      ),
    ),
    targets: [
      ...(targetRefs.length ? targetRefs : refs.slice(0, 1)).flatMap(targets),
      ...(intent === 'recommend' ? [recommendationFact] : []),
    ],
    ...(targetRefs.length && { errorTargets }),
    scenarioTurn: {
      action: 'route',
      intent,
      answers,
      ...(targetRefs.length && { error, errorTargets }),
      ...(formError && { formError }),
    },
    exercise: {
      id,
      type: 'short_text',
      promptEs: situation,
      acceptedAnswers: answers.flatMap(({ expected }) => expected),
      feedbackEs: clarify,
      skillId: main,
      difficulty: 3,
      learning: {
        conceptId: main,
        contextId: `new-york.${name}`,
        skill: 'writing',
        evidence: 'production',
        errors: [error, ...(formError ? [formError] : [])],
        ...(!targetRefs.length && { guided: true }),
      },
    },
  };
}

const askNeeds = routeTurn(
  'ask-needs',
  'arrival',
  'inquire',
  'Habla con Sam y Luz, en el orden que prefieras. Pregúntale en inglés a la persona seleccionada qué necesita para el viaje.',
  'Usa What do you need? o What matters most to you? Después cambia de persona.',
  [f.needs, ...hkTerms('luggage', 'bag', 'stepFree', 'fare')],
  [f.needs],
);
const chooseTraveler = routeTurn(
  'choose-traveler',
  'rank',
  'choose-traveler',
  'Tú decides a quién ayudarás con esta ruta. Dile a Mei en inglés si vas a ayudar a Sam o a Luz.',
  'Para elegir, escribe I’ll help seguido del nombre de la persona.',
  [f.threshold],
  [],
);
const recommend = routeTurn(
  'recommend',
  'rank',
  'recommend',
  'Revisa la libreta. Recomienda una ruta a la persona que elegiste. Di en inglés qué ruta recomiendas y da dos razones relacionadas con sus necesidades.',
  'Usa I recommend… because… y une tus dos razones con and. Fíjate si la persona necesita la ruta más rápida o espacio para dos maletas.',
  [
    f.superlative,
    f.because,
    f.routeRecommendation,
    ...hkTerms('fastest', 'stepFree', 'bag', 'mtr', 'taxi'),
  ],
  [f.superlative, f.because],
);
const propose = routeTurn(
  'propose',
  'change',
  'propose',
  'Lee el aviso y revisa la libreta. Propón una ruta que cumpla con los requisitos de la persona y llegue por la entrada sur.',
  'Empieza con Let’s take… Incluye el medio de transporte y South Entrance.',
  [f.directions, ...hkTerms('ferry', 'taxi', 'southEntrance', 'outOfService')],
  [],
);
const directions = routeTurn(
  'give-directions',
  'change',
  'directions',
  'Usa el mapa de la ruta propuesta. Escribe dos indicaciones en inglés, en orden, hasta la entrada sur.',
  'Comienza cada paso con un verbo: turn, follow, cross o take. Añade then para el segundo paso.',
  [
    f.directions,
    f.purpose,
    ...hkTerms(
      'left',
      'then',
      'ticketBooth',
      'waterfrontPath',
      'crosswalk',
      'cross',
      'take',
      'follow',
      'southEntrance',
    ),
  ],
  [f.directions],
);
const confirm = routeTurn(
  'confirm-route',
  'change',
  'confirm',
  'Confirma la ruta propuesta. Escribe el transporte, la entrada y la nueva hora de llegada.',
  'Usa We’ll take… to the South Entrance and arrive at… Comprueba la hora de esa ruta en la libreta.',
  [f.update, ...hkTerms('southEntrance', 'arrive', 'ferry', 'taxi')],
  [f.update],
);
const notify = routeTurn(
  'send-update',
  'change',
  'notify',
  'Envía a Mei el aviso final en inglés. Incluye la ruta confirmada, la razón por la que cambió y la nueva hora de llegada.',
  'Une el cambio y la causa con because. Después, indica la nueva llegada con We’ll arrive at…',
  [f.because, f.frontReason, f.update, ...hkTerms('because', 'elevator', 'outOfService', 'arrive')],
  [f.because, f.update, f.frontReason],
);

const twoCards =
  'Kowloon → Central, 10:00 a. m.\nMTR: HKD 12 · 10 minutes · North Entrance elevator.\nStar Ferry: HKD 5 · 20 minutes · South Entrance ramp.\nBoth routes have step-free access.';
const guidedCompare = hongKongActivity(
  'compare',
  'guided-compare',
  {
    type: 'short_text',
    promptEs: 'Con estas dos fichas, di cuál ruta tarda menos. Usa faster than.',
    passage: twoCards,
    acceptedAnswers: [
      'The MTR is faster than the Star Ferry.',
      'The MTR is faster than the ferry.',
    ],
    feedbackEs:
      'El MTR tarda diez minutos; el ferry, veinte. Usa faster than para comparar las dos rutas.',
    answerIntent: 'statement',
  },
  { guided: true, requires: [f.comparativeEr, f.costTime], hint: 'The MTR is faster than…' },
);

const routeQuestion = hongKongActivity(
  'compare',
  'ask-route-fare',
  {
    type: 'short_text',
    promptEs: 'En la mesa de información, pregúntale a Mei si el ferry cuesta menos que un taxi.',
    acceptedAnswers: [
      'Is the ferry cheaper than the taxi?',
      'Is the Star Ferry cheaper than a taxi?',
    ],
    feedbackEs:
      'Pon Is antes de the ferry para formular la pregunta. Usa cheaper than antes de the taxi.',
  },
  { guided: true, requires: [f.comparativeEr] },
);
routeQuestion.storyReply = {
  speaker: 'Mei',
  line: line(
    'Yes. The Star Ferry costs five Hong Kong dollars, and a taxi costs sixty.',
    'Sí. El Star Ferry cuesta cinco dólares de Hong Kong y el taxi cuesta sesenta.',
  ),
};

const rankPassage =
  'All routes start at 10:00. MTR: 10 minutes, HKD 12, 5 kilometers, room for one bag. Star Ferry: 20 minutes, HKD 5, 3 kilometers, room for one bag. Taxi: 15 minutes, HKD 60, 6 kilometers, room for two bags.';
const rankThree = hongKongChoice(
  'rank',
  'rank-three',
  'read',
  {
    stimulus: rankPassage,
    prompt:
      'Ordena las tres rutas de menor a mayor duración. Luego distingue la más corta en distancia.',
    choices: [
      'MTR → taxi → Star Ferry. La más corta es el Star Ferry.',
      'Star Ferry → MTR → taxi. La más corta es el MTR.',
      'Taxi → MTR → Star Ferry. La más corta es el taxi.',
    ],
    correct: 0,
  },
  'Diez minutos es el menor tiempo. El Star Ferry recorre solo tres kilómetros, aunque tarda veinte minutos.',
  {
    guided: true,
    requires: [f.superlative, ...hkTerms('minutes', 'kilometers', 'fastest', 'shortest')],
  },
);
const limitCheck = hongKongActivity(
  'rank',
  'rank-bag-limit',
  {
    type: 'short_text',
    promptEs: 'Ensaya para Luz. Escribe que el ferry no tiene espacio suficiente para dos maletas.',
    passage: rankPassage,
    acceptedAnswers: [
      "The ferry doesn't have enough room for two bags.",
      'The ferry does not have enough room for two bags.',
    ],
    feedbackEs: 'El ferry solo admite una maleta. Enough room significa espacio suficiente.',
    answerIntent: 'statement',
  },
  { guided: true, primary: f.threshold, requires: hkTerms('ferry', 'enough', 'bag') },
);

const accessibleEntrance = hongKongActivity(
  'change',
  'ask-accessible-entrance',
  {
    type: 'short_text',
    promptEs: 'Mei tiene el aviso. Pregúntale en inglés cuál entrada es accesible.',
    acceptedAnswers: ['Which entrance is accessible?', 'Which entrance has step-free access?'],
    feedbackEs: 'Usa Which entrance para preguntar cuál de las entradas cumple la condición.',
  },
  { guided: true, requires: [f.needs, ...hkTerms('accessible', 'entrance', 'stepFree')] },
);
accessibleEntrance.storyReply = {
  speaker: 'Mei',
  line: line(
    'The South Entrance has step-free access. Use the ramp.',
    'La entrada sur tiene acceso sin escalones. Usa la rampa.',
  ),
};

const volunteerNotice =
  'Community exchange. Greeting desk: welcome visitors, Saturday from 1:00 to 3:00 p.m. Book table: sort books, Sunday from 10:00 a.m. to noon. Practice profile: Alex is free on Saturday afternoon. Alex helped visitors at a library last month.';
const volunteerPractice = hongKongActivity(
  'interview',
  'volunteer-role-practice',
  {
    type: 'short_text',
    promptEs:
      'Ensaya con la ficha ficticia de Alex. Di que te gustaría ayudar en la mesa de bienvenida porque ayudaste a visitantes en una biblioteca.',
    passage: volunteerNotice,
    acceptedAnswers: [
      'I would like to help at the greeting desk because I helped visitors at a library.',
      "I'd like to help at the greeting desk because I helped visitors at the library.",
    ],
    feedbackEs: 'Usa would like to help para el interés y helped para el ejemplo anterior.',
    answerIntent: 'statement',
  },
  { guided: true, requires: [f.interest, f.past, f.because] },
);
const volunteerQuestion = hongKongActivity(
  'interview',
  'volunteer-shift-question',
  {
    type: 'short_text',
    promptEs: 'Pregunta en inglés a Ana a qué hora empieza el turno de la mesa de bienvenida.',
    acceptedAnswers: [
      'What time does the shift start?',
      'What time does the greeting desk shift start?',
      'When does the shift start?',
    ],
    feedbackEs:
      'Después de does, usa start sin -s. Puedes indicar greeting desk para identificar el turno.',
  },
  { primary: f.shiftQuestion },
);
volunteerQuestion.requiredReply = true;
volunteerQuestion.storyReply = {
  speaker: 'Ana',
  line: line(
    'The greeting desk shift starts at one on Saturday. We welcome visitors until three.',
    'El turno de bienvenida empieza a la una el sábado. Recibimos a los visitantes hasta las tres.',
  ),
};

function dialogue(id: string, speaker: string, text: string, en: string, es: string): TravelStep {
  return { id: `hong-kong-${id}`, type: 'dialogue', speaker, text, line: line(en, es) };
}

function mission(
  name: string,
  title: string,
  place: string,
  objective: string,
  success: string,
  objectiveId: string | undefined,
  steps: TravelStep[],
  scenario?: RouteScenarioDefinition,
): TravelMission {
  return {
    id: `hong-kong-${name}`,
    title,
    place,
    objective,
    success,
    ...(objectiveId && { objectiveId: `lq-nyc-options.${objectiveId}` }),
    minutes: [6, 14],
    authoredAudio: true,
    vocabulary: hkVocabulary(steps),
    steps,
    ...(scenario && { scenario }),
  };
}

export const hongKongChapter: TravelChapter = {
  id: 'new-york',
  revision: 23,
  title: 'Rutas por Hong Kong',
  stamp: 'Hong Kong',
  postcard: 'Invitación para Toronto',
  collectible: 'Invitación para Toronto',
  message:
    'Ayudaste a cruzar el puerto Victoria y practicaste una entrevista de voluntariado. Ana te invita al intercambio comunitario de Toronto.',
  studySnapshots: true,
  missions: [
    mission(
      'arrival',
      '¿Qué necesita cada viajero?',
      'Hong Kong · Kowloon',
      'Conoce a Mei y pregunta qué necesita cada viajero para llegar a Central.',
      'Ya tienes las necesidades de Sam y Luz. Úsalas para comparar opciones.',
      undefined,
      [
        dialogue(
          'arrival-welcome',
          'Mei',
          'La invitación del intercambio de Miami los trae a Kowloon. Mei los recibe junto al puerto Victoria. En Hong Kong se oye cantonés y otras lenguas. Hoy, el grupo usa inglés para preparar el cruce a Central.',
          'Welcome to Hong Kong! We can take the MTR, the Star Ferry, or a taxi to Central. What do Sam and Luz need for the trip?',
          '¡Bienvenidos a Hong Kong! Podemos tomar el MTR, el Star Ferry o un taxi a Central. ¿Qué necesitan Sam y Luz para el viaje?',
        ),
        ...hkTeaching.arrival,
        askNeeds,
      ],
      hongKongNeeds,
    ),
    mission(
      'compare',
      'Compara las rutas',
      'Hong Kong · Mesa de información',
      'Compara duración, precio y acceso en las fichas de dos rutas.',
      'Puedes explicar qué ruta tarda menos y cuál cuesta menos.',
      'compare',
      [
        dialogue(
          'compare-welcome',
          'Mei',
          'Mei abre dos fichas de práctica. Las tarifas, horarios y condiciones de acceso del capítulo son ficticios.',
          'The MTR and the Star Ferry both go to Central. Let’s compare the fares, travel times, and entrances.',
          'El MTR y el Star Ferry van a Central. Comparemos las tarifas, los tiempos de viaje y las entradas.',
        ),
        ...hkTeaching.compare,
        guidedCompare,
        routeQuestion,
        hongKongActivities.compare.listen,
        hongKongActivities.compare.read,
        hongKongActivities.compare.writePrice,
        hongKongActivities.compare.writeTime,
        hongKongActivities.compare.speak,
      ],
    ),
    mission(
      'best-route',
      '¿Cuál ruta le conviene?',
      'Hong Kong · Mesa de información',
      'Ordena las tres opciones y explica tu recomendación para Sam o Luz.',
      'Mei registró la ruta que recomendaste. Ahora el grupo puede salir.',
      'best-route',
      [
        dialogue(
          'rank-welcome',
          'Mei',
          'Mei añade un taxi a las dos fichas. La opción con el recorrido más corto no siempre es la que tarda menos. Compara las tres y revisa qué necesita la persona que vas a ayudar.',
          'Here is the taxi option. Choose a route for Sam or Luz, and tell me why.',
          'Aquí está la opción del taxi. Elige una ruta para Sam o Luz y dime por qué.',
        ),
        ...hkTeaching.rank,
        rankThree,
        limitCheck,
        hongKongActivities.bestRoute.listen,
        hongKongActivities.bestRoute.read,
        hongKongActivities.bestRoute.write,
        hongKongActivities.bestRoute.speak,
        chooseTraveler,
        recommend,
      ],
      hongKongRanking,
    ),
    mission(
      'route-change',
      'El elevador no funciona',
      'Hong Kong · Centro del intercambio',
      'Responde al aviso, indica dos pasos y envía la hora de llegada actualizada.',
      'La nueva ruta está confirmada y Mei recibió la hora de llegada.',
      'routes',
      [
        dialogue(
          'notice',
          'Mei',
          'Justo antes de salir, el centro del intercambio publica un aviso de práctica. Tu ruta original queda en la libreta.',
          hongKongDisruption.announcement!.message.en,
          hongKongDisruption.announcement!.message.es,
        ),
        ...hkTeaching.change,
        hongKongActivities.routes.listen,
        hongKongActivities.routes.read,
        hongKongActivities.routes.write,
        hongKongActivities.routes.speak,
        accessibleEntrance,
        propose,
        directions,
        confirm,
        notify,
      ],
      hongKongDisruption,
    ),
    mission(
      'volunteer',
      'Una entrevista para el intercambio',
      'Hong Kong · Mesa de bienvenida',
      'Lee los turnos, explica tu interés y prepara un mensaje para el equipo.',
      'Ana ya tiene tu mensaje. Guarda su invitación para el intercambio de Toronto.',
      'interview',
      [
        dialogue(
          'volunteer-welcome',
          'Ana',
          'Al llegar al centro de Central, Ana recibe al grupo. La mesa de bienvenida y la mesa de libros necesitan voluntarios para el intercambio comunitario.',
          'Would you like to volunteer at our community exchange? Here are the jobs and shifts.',
          '¿Te gustaría participar como voluntario en el intercambio comunitario? Aquí están las tareas y los turnos.',
        ),
        ...hkTeaching.interview,
        volunteerPractice,
        hongKongActivities.interview.listen,
        hongKongActivities.interview.read,
        hongKongActivities.interview.write,
        volunteerQuestion,
        hongKongActivities.interview.speak,
        hongKongActivities.interview.personal,
      ],
    ),
  ],
};
