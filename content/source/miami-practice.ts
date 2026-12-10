import type { LearningError } from '@lingoquest/contracts';
import { miamiChoice, miamiTargets, miamiWrite, type MiamiTopic } from './miami-assessments';
import { miamiForms } from './miami-lessons';

type ListeningRepair = {
  topic: 'ever' | 'dated' | 'ready';
  error: LearningError;
  support: [audio: string, prompt: string, key: string, distractor: string];
  confirm: [audio: string, prompt: string, key: string, distractor: string][];
  feedback: string;
};

const listening: ListeningRepair[] = [
  {
    topic: 'ever',
    error: 'miami_fact',
    support: [
      'Rosa has never tried the food. Dan has tried it once.',
      'Escucha never y once. ¿Quién ha probado la comida?',
      'Dan.',
      'Rosa.',
    ],
    confirm: [
      [
        'Rosa has been to the library. Dan has traveled by train. Rosa has never traveled by train.',
        '¿Quién ha visitado la biblioteca y quién ha viajado en tren?',
        'Rosa ha ido a la biblioteca y Dan ha viajado en tren.',
        'Dan ha ido a la biblioteca y Rosa ha viajado en tren.',
      ],
      [
        'Leo has never been to the beach. Maya has been to the beach once. Leo has tried Cuban coffee.',
        '¿A quién le corresponde cada experiencia?',
        'Maya ha visitado la playa y Leo ha probado el café cubano.',
        'Leo ha visitado la playa y Maya ha probado el café cubano.',
      ],
    ],
    feedback:
      'Busca el nombre junto a la experiencia. Never indica que esa persona nunca la ha hecho.',
  },
  {
    topic: 'dated',
    error: 'miami_fact',
    support: [
      'Rosa has been to the park. She went there last Sunday.',
      'Escucha went y fíjate en el día. ¿Cuándo fue Rosa al parque?',
      'El domingo pasado.',
      'El sábado pasado.',
    ],
    confirm: [
      [
        'Rosa took a photo at the park last April. Dan took the bus to the museum last Saturday.',
        '¿Qué dos hechos y fechas se escuchan?',
        'La foto de Rosa, en abril pasado. El viaje en autobús de Dan, el sábado pasado.',
        'La foto de Dan, el sábado pasado. El viaje en autobús de Rosa, en abril pasado.',
      ],
      [
        'Maya took a photo at the library last month. Leo went to the beach last July.',
        '¿Dónde y cuándo ocurrieron las experiencias?',
        'Maya tomó una foto en la biblioteca el mes pasado. Leo fue a la playa en julio pasado.',
        'Maya tomó una foto en la playa en julio pasado. Leo fue a la biblioteca el mes pasado.',
      ],
    ],
    feedback:
      'El pasado simple ubica cada acción en su fecha. Relaciona la persona, el lugar y el tiempo.',
  },
  {
    topic: 'ready',
    error: 'miami_preparation',
    support: [
      "Rosa has already bought the food. Dan hasn't brought the blanket yet. He will bring it.",
      'Escucha already, yet y will. ¿Qué falta?',
      'La manta.',
      'La comida.',
    ],
    confirm: [
      [
        "Rosa has already bought the sandwiches. Dan has just packed the water. Rosa hasn't printed the tickets yet. Dan will bring the map.",
        'Para esta actividad revisan cuatro pendientes. ¿Cuáles ya se resolvieron?',
        'La comida y el agua. La impresión y el mapa siguen pendientes.',
        'La comida y el mapa. El agua y la impresión siguen pendientes.',
      ],
      [
        "Maya has just checked the bags. Leo has already saved the map. Maya hasn't packed her suitcase yet. Leo will bring the blanket.",
        'En el segundo grupo, ¿qué está listo y qué falta?',
        'Bolsos revisados y mapa guardado. Maleta y manta pendientes.',
        'Mapa y manta listos. Bolsos y maleta pendientes.',
      ],
    ],
    feedback:
      'Already y just marcan acciones terminadas. La negativa con yet y una promesa con will dejan un paso pendiente.',
  },
];

const listeningPractice = listening.flatMap(({ topic, error, support, confirm, feedback }) => [
  miamiChoice(`repair-${topic}-listen`, topic, support[1], [support[2], support[3]], 0, feedback, {
    audio: support[0],
    guided: true,
    hint: feedback,
    remediates: [error],
  }),
  ...confirm.map(([audio, prompt, key, distractor], index) =>
    miamiChoice(
      `confirm-${topic}-listen${index ? '-2' : ''}`,
      topic,
      prompt,
      [distractor, key],
      1,
      feedback,
      { audio, review: true, remediates: [error], optionErrors: { '0': error } },
    ),
  ),
]);

type WriteRepair = {
  id: string;
  topic: MiamiTopic;
  error: LearningError;
  feedback: string;
  support: [prompt: string, answer: string];
  confirm: [prompt: string, answer: string, ...alternatives: string[]];
};
const writeRepairs: WriteRepair[] = [
  {
    id: 'experience-agreement',
    topic: 'experiences',
    error: 'perfect_agreement',
    feedback: 'Con she y he, escribe has. Con I, you, we y they, escribe have.',
    support: [
      'Corrige Have en esta experiencia de ella: She have tried the food.',
      'She has tried the food.',
    ],
    confirm: [
      'Cuenta que tu compañero ha probado esa comida. Habla de él, sin fecha.',
      'He has tried that food.',
    ],
  },
  {
    id: 'experience-auxiliary',
    topic: 'experiences',
    error: 'perfect_auxiliary',
    feedback: 'Para una experiencia sin fecha, incluye have o has y un participio.',
    support: [
      'Agrega el auxiliar a la experiencia de ella: She tried this food.',
      'She has tried this food.',
    ],
    confirm: [
      'En una reunión, cuenta que has probado café cubano, sin decir cuándo.',
      'I have tried Cuban coffee.',
    ],
  },
  {
    id: 'experience-participle',
    topic: 'experiences',
    error: 'perfect_participle',
    feedback: 'Después de have o has usa tried para probar o been para haber estado.',
    support: ['Corrige try: I have try the food.', 'I have tried the food.'],
    confirm: ['Di que ella ha estado en la playa.', 'She has been to the beach.'],
  },
  {
    id: 'question-agreement',
    topic: 'ever',
    error: 'perfect_agreement',
    feedback: 'Have you pregunta sobre la otra persona. Has she pregunta sobre ella.',
    support: ['Corrige el auxiliar: Has you ever been abroad?', 'Have you ever been abroad?'],
    confirm: [
      'En un encuentro de viajeros, pregunta si ella ha estado alguna vez en el extranjero.',
      'Has she ever been abroad?',
    ],
  },
  {
    id: 'question-auxiliary',
    topic: 'ever',
    error: 'perfect_auxiliary',
    feedback: 'Para usar la estructura, empieza con Have o Has y luego indica la persona.',
    support: ['Completa la pregunta: You ever tried the food?', 'Have you ever tried the food?'],
    confirm: [
      'En otra salida, pregunta a tu acompañante si alguna vez ha viajado en tren.',
      'Have you ever traveled by train?',
    ],
  },
  {
    id: 'question-participle',
    topic: 'ever',
    error: 'perfect_participle',
    feedback: 'Después de Have you ever usa el participio, como taken o tried.',
    support: [
      'Corrige took en la pregunta: Have you ever took the train?',
      'Have you ever taken the train?',
    ],
    confirm: [
      'Pregunta a tu acompañante si alguna vez ha tomado una foto en el museo.',
      'Have you ever taken a photo at the museum?',
    ],
  },
  {
    id: 'question-order',
    topic: 'ever',
    error: 'perfect_order',
    feedback: 'Pon Have antes de you. Ever suele quedar antes del participio.',
    support: ['Ordena la pregunta: You / have / ever / been abroad?', 'Have you ever been abroad?'],
    confirm: [
      'En una visita, pregunta a tu acompañante si ha estado alguna vez en el museo.',
      'Have you ever been to the museum?',
    ],
  },
  {
    id: 'question-fact',
    topic: 'ever',
    error: 'miami_fact',
    feedback:
      'La pregunta debe nombrar la actividad que quieres averiguar. Comprueba si además dice a quién se la haces.',
    support: [
      'Quieres saber si tu acompañante ha probado la comida. Completa Have you ever …?',
      'Have you ever tried the food?',
    ],
    confirm: [
      'Averigua si tu acompañante ha estado alguna vez en la biblioteca.',
      'Have you ever been to the library?',
    ],
  },
  {
    id: 'dated-contrast',
    topic: 'dated',
    error: 'perfect_finished_time',
    feedback: 'Sin fecha, have taken expresa experiencia. Con un día pasado, usa took.',
    support: ['Corrige el verbo: I have taken a photo yesterday.', 'I took a photo yesterday.'],
    confirm: [
      'Para una ficha de viaje, escribe que tomaste una foto el mes pasado.',
      'I took a photo last month.',
      'Last month I took a photo.',
    ],
  },
  {
    id: 'dated-did',
    topic: 'dated',
    error: 'did_base',
    feedback:
      'El auxiliar did ya lleva el pasado. Después del sujeto usa take o go, en forma base.',
    support: ['Corrige took: When did you took a photo?', 'When did you take a photo?'],
    confirm: ['Pregunta cuándo fue tu acompañante al parque.', 'When did you go to the park?'],
  },
  {
    id: 'dated-fact',
    topic: 'dated',
    error: 'miami_fact',
    feedback: 'Comprueba quién hizo la actividad y en qué momento ocurrió.',
    support: [
      'La ficha de Rosa dice que tomó una foto en abril pasado. Escribe el dato con Rosa y took.',
      'Rosa took a photo last April.',
    ],
    confirm: [
      'La nota de Leo dice que tomó el tren el mes pasado. Escribe el dato con su nombre.',
      'Leo took the train last month.',
      'Last month Leo took the train.',
    ],
  },
  {
    id: 'dated-participle',
    topic: 'dated',
    error: 'perfect_participle',
    feedback: 'Usa taken con have para una experiencia. Usa took para el dato con fecha.',
    support: [
      'Corrige la primera forma: I have took a photo. I took it yesterday.',
      'I have taken a photo. I took it yesterday.',
    ],
    confirm: [
      'En una entrevista, di que has tomado el tren y que lo tomaste el sábado pasado.',
      "I've taken the train. I took it last Saturday.",
      "I've taken the train. I took the train last Saturday.",
    ],
  },
  {
    id: 'dated-auxiliary',
    topic: 'dated',
    error: 'perfect_auxiliary',
    feedback:
      'La primera oración requiere have o has. La segunda lleva pasado simple con el momento terminado.',
    support: [
      'Agrega el auxiliar que falta: I taken a photo. I took it last Sunday.',
      'I have taken a photo. I took it last Sunday.',
    ],
    confirm: [
      'En otro perfil, cuenta que has tomado una foto y que la tomaste el mes pasado.',
      "I've taken a photo. I took it last month.",
    ],
  },
  {
    id: 'dated-agreement',
    topic: 'dated',
    error: 'perfect_agreement',
    feedback:
      'Usa has para hablar de la experiencia de una sola persona. Conserva el pasado simple con la fecha.',
    support: [
      'Corrige el auxiliar de la primera oración: Rosa have taken a photo. She took it last April.',
      'Rosa has taken a photo. She took it last April.',
    ],
    confirm: [
      'Escribe para otra libreta: Leo ha tomado el tren. Lo tomó el mes pasado.',
      'Leo has taken the train. He took it last month.',
    ],
  },
  {
    id: 'ready-agreement',
    topic: 'ready',
    error: 'perfect_agreement',
    feedback: 'Para una persona en tercera persona, usa has o has not.',
    support: ['Corrige: Maya have already bought the food.', 'Maya has already bought the food.'],
    confirm: [
      'En otro grupo, cuenta que Leo acaba de guardar el mapa.',
      'Leo has just saved the map.',
    ],
  },
  {
    id: 'ready-auxiliary',
    topic: 'ready',
    error: 'perfect_auxiliary',
    feedback: 'Agrega have o has para comprobar si algo está hecho.',
    support: ['Agrega el auxiliar: You packed the water yet?', 'Have you packed the water yet?'],
    confirm: [
      'Pregunta si tu acompañante ya guardó el mapa. Usa yet.',
      'Have you saved the map yet?',
    ],
  },
  {
    id: 'ready-participle',
    topic: 'ready',
    error: 'perfect_participle',
    feedback: 'Usa el participio después de have o has, como brought, bought o packed.',
    support: ['Corrige: Have you bring the blanket yet?', 'Have you brought the blanket yet?'],
    confirm: ['Pregunta si ella ya compró la comida. Usa yet.', 'Has she bought the food yet?'],
  },
  {
    id: 'ready-order',
    topic: 'ready',
    error: 'perfect_order',
    feedback:
      'Para una pregunta neutra, pon Have o Has antes de la persona. Yet suele ir al final.',
    support: [
      'Ordena: You / have / checked the passports / yet?',
      'Have you checked the passports yet?',
    ],
    confirm: [
      'Pregunta si tu acompañante ya trajo la manta. Usa yet.',
      'Have you brought the blanket yet?',
    ],
  },
  {
    id: 'ready-adverb',
    topic: 'ready',
    error: 'perfect_adverb',
    feedback: 'Pon just antes del participio para hablar de una acción que acaban de hacer.',
    support: [
      'Cambia yet por el adverbio de una acción reciente: She has yet packed the water.',
      'She has just packed the water.',
    ],
    confirm: ['Di que acabas de imprimir los boletos.', "I've just printed the tickets."],
  },
  {
    id: 'ready-state',
    topic: 'ready',
    error: 'miami_preparation',
    feedback:
      'Una promesa indica que lo harán. Para informar que sigue pendiente, usa have not o has not con yet.',
    support: [
      'Sam prometió guardar el mapa, pero sigue pendiente. Escribe el estado con Sam y yet.',
      "Sam hasn't saved the map yet.",
    ],
    confirm: [
      'En una salida distinta, se ofreció a revisar los bolsos. Escribe que ella todavía no los ha revisado, con yet.',
      "She hasn't checked the bags yet.",
      "She hasn't checked them yet.",
      "She hasn't yet checked the bags.",
    ],
  },
  {
    id: 'ready-will',
    topic: 'ready',
    error: 'will_base',
    feedback: 'Will lleva el verbo base y expresa lo que alguien se compromete a hacer.',
    support: ['Corrige: I will brought the blanket.', 'I will bring the blanket.'],
    confirm: ['Ofrécete a comprar la comida para el grupo nuevo.', 'I will buy the food.'],
  },
];

const writePractice = writeRepairs.flatMap(({ id, topic, error, feedback, support, confirm }) => {
  const will = error === 'will_base';
  const focus = will
    ? {
        requires: [miamiForms.will, miamiForms.willGrammar],
        targets: [
          ...miamiTargets(topic, 'grammar_production', 'writing'),
          { targetId: miamiForms.will.id, dimension: 'writing' as const },
        ],
      }
    : {};
  return [
    miamiWrite(`repair-${id}`, topic, support[0], [support[1]], feedback, {
      ...focus,
      guided: true,
      hint: feedback,
      remediates: [error],
    }),
    miamiWrite(`confirm-${id}`, topic, confirm[0], confirm.slice(1), feedback, {
      ...focus,
      review: true,
      remediates: [error],
    }),
  ];
});

const reading: [MiamiTopic, LearningError, [string, string, string], [string, string, string]][] = [
  [
    'experiences',
    'miami_fact',
    ['Dan has tried the food. Rosa has never tried it.', 'Dan.', 'Rosa.'],
    ['Leo has tried Cuban coffee. Maya has never tried it.', 'Leo.', 'Maya.'],
  ],
  [
    'ever',
    'miami_fact',
    ['Dan has never been abroad. Rosa has been abroad once.', 'Rosa.', 'Dan.'],
    ['Leo has traveled by train. Maya has never taken the train.', 'Leo.', 'Maya.'],
  ],
  [
    'dated',
    'miami_fact',
    ['Dan went to the park last Saturday. Rosa went to the park last Sunday.', 'Dan.', 'Rosa.'],
    ['Maya went to the museum last month. Leo went to the park last Saturday.', 'Leo.', 'Maya.'],
  ],
  [
    'ready',
    'miami_preparation',
    ['Dan has already bought the food. Rosa will buy the water.', 'La comida.', 'El agua.'],
    ['Maya has just printed the tickets. Leo will bring the water.', 'Los boletos.', 'El agua.'],
  ],
];
const readingQuestions: Record<MiamiTopic, [string, string, string]> = {
  experiences: [
    '¿Quién ha probado la comida?',
    '¿Quién ha probado el café?',
    'Never indica quién no tuvo la experiencia.',
  ],
  ever: [
    '¿Quién ha estado en el extranjero?',
    '¿Quién ha viajado en tren?',
    'Comprueba qué experiencia sí aparece junto a cada nombre.',
  ],
  dated: [
    '¿Quién fue al parque el sábado?',
    '¿Quién fue al parque el sábado?',
    'Compara el nombre, la actividad y su fecha.',
  ],
  ready: ['¿Qué compraron ya?', '¿Qué quedó listo?', 'Comprueba qué pasó y qué está prometido.'],
};

const readingPractice = reading.flatMap(([topic, error, support, confirm]) => {
  const [supportPrompt, confirmPrompt, feedback] = readingQuestions[topic];
  return [
    miamiChoice(
      `repair-${topic}-read`,
      topic,
      supportPrompt,
      [support[1], support[2]],
      0,
      feedback,
      { guided: true, hint: feedback, remediates: [error] },
      support[0],
    ),
    miamiChoice(
      `confirm-${topic}-read`,
      topic,
      confirmPrompt,
      [confirm[2], confirm[1]],
      1,
      feedback,
      { review: true, remediates: [error], optionErrors: { '0': error } },
      confirm[0],
    ),
  ];
});

export const miamiPractice = [...listeningPractice, ...writePractice, ...readingPractice];
