import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import { activity, read, target, write } from './lisbon-assessments';
import { forms as f } from './lisbon-lessons';

type Topic = Parameters<typeof write>[1];
type Repair = {
  id: string;
  topic: Topic;
  ref: Ref;
  error: LearningError;
  explanation: string;
  guided: [string, string];
  independent: [string, string];
};
const repairs: Repair[] = [
  {
    id: 'be',
    topic: 'plans',
    ref: f.positive,
    error: 'be_omission',
    explanation: 'Pon am, is o are entre el sujeto y going to.',
    guided: [
      'Vas a visitar Belém mañana. Escribe la oración con I am.',
      "I'm going to visit Belém tomorrow.",
    ],
    independent: [
      'Cuenta que Sam va a tomar el tranvía mañana.',
      'Sam is going to take the tram tomorrow.',
    ],
  },
  {
    id: 'agree',
    topic: 'plans',
    ref: f.negative,
    error: 'going_negative_agreement',
    explanation: 'Con she usa is not. Con we o they usa are not.',
    guided: [
      'Completa la idea: Ella no va a tomar el tranvía. Usa isn’t.',
      "She isn't going to take the tram.",
    ],
    independent: [
      'En otra reunión, confirma que no nos vamos a reunir afuera.',
      "We aren't going to meet outside.",
    ],
  },
  {
    id: 'positive-agreement',
    topic: 'plans',
    ref: f.positive,
    error: 'be_agreement',
    explanation: 'Con I usa am. Con una persona usa is y con they usa are.',
    guided: ['Corrige: I is going to visit Belém tomorrow.', "I'm going to visit Belém tomorrow."],
    independent: [
      'Cuenta que van a encontrarse junto al río.',
      "They're going to meet by the river.",
    ],
  },
  {
    id: 'wh-be',
    topic: 'questions',
    ref: f.wh,
    error: 'going_question_be',
    explanation: 'Agrega are antes de we o they en una pregunta con going to.',
    guided: ['Agrega be: What we going to do tomorrow?', 'What are we going to do tomorrow?'],
    independent: [
      'Pregunta dónde van a reunirse el sábado ellos.',
      'Where are they going to meet on Saturday?',
    ],
  },
  {
    id: 'wh-agreement',
    topic: 'questions',
    ref: f.wh,
    error: 'going_question_agreement',
    explanation: 'En preguntas, combina is con un nombre y are con we o they.',
    guided: ['Corrige: Where is we going to meet?', 'Where are we going to meet?'],
    independent: ['Pregúntale a Sam cuándo va a llegar Luz.', 'When is Luz going to arrive?'],
  },
  {
    id: 'wh-base',
    topic: 'questions',
    ref: f.wh,
    error: 'going_question_base',
    explanation: 'Después de going to usa el verbo base también cuando haces una pregunta.',
    guided: ['Corrige: Where are we going to meeting?', 'Where are we going to meet?'],
    independent: ['Pregunta cuándo van a llegar ellos.', 'When are they going to arrive?'],
  },
  {
    id: 'yes-no-order',
    topic: 'questions',
    ref: f.yesNo,
    error: 'going_yes_no_order',
    explanation: 'Empieza con la forma de be. Coloca el nombre después.',
    guided: ['Ordena: Sam / is / going to / take the tram.', 'Is Sam going to take the tram?'],
    independent: [
      'Pregunta a tu acompañante si va a visitar Belém.',
      'Are you going to visit Belém?',
    ],
  },
  {
    id: 'yes-no-agreement',
    topic: 'questions',
    ref: f.yesNo,
    error: 'going_yes_no_agreement',
    explanation: 'Usa is antes de un nombre y are antes de you, we o they.',
    guided: ['Corrige: Are Sam going to take the tram?', 'Is Sam going to take the tram?'],
    independent: ['Pregunta si ella va a visitar el museo.', 'Is she going to visit the museum?'],
  },
  {
    id: 'yes-no-base',
    topic: 'questions',
    ref: f.yesNo,
    error: 'going_yes_no_base',
    explanation: 'Después de going to usa take o visit en su forma base.',
    guided: ['Corrige: Is Sam going to taking the tram?', 'Is Sam going to take the tram?'],
    independent: ['Pregunta si ella va a visitar el museo.', 'Is she going to visit the museum?'],
  },
  {
    id: 'base',
    topic: 'plans',
    ref: f.positive,
    error: 'going_base',
    explanation: 'Después de going to usa visit o meet en su forma base.',
    guided: [
      'Corrige: She is going to visiting Belém next week.',
      'She is going to visit Belém next week.',
    ],
    independent: [
      'En otra salida, escribe que van a encontrarse en la biblioteca mañana.',
      "They're going to meet at the library tomorrow.",
    ],
  },
  {
    id: 'order',
    topic: 'questions',
    ref: f.wh,
    error: 'word_order',
    explanation: 'Después de la palabra interrogativa, pon be antes del sujeto.',
    guided: ['Ordena: where / we / are / going to / meet.', 'Where are we going to meet?'],
    independent: [
      'En otra salida, pregunta cuándo van a llegar ellos.',
      'When are they going to arrive?',
    ],
  },
  {
    id: 'negative',
    topic: 'plans',
    ref: f.negative,
    error: 'going_negative',
    explanation: 'Pon not después de be. Incluye el sujeto y el verbo base.',
    guided: [
      'Di que no vas a visitar el museo. Usa I’m not.',
      "I'm not going to visit the museum.",
    ],
    independent: [
      'Escribe que no nos vamos a reunir junto al río.',
      "We aren't going to meet by the river.",
    ],
  },
  {
    id: 'will-base',
    topic: 'offer',
    ref: f.offer,
    error: 'will_base',
    explanation: 'Después de will va el verbo base, como text o carry.',
    guided: ['Corrige el ofrecimiento: I will texting the group.', 'I will text the group.'],
    independent: ['En otro encuentro, ofrécete a llevar el bolso.', "I'll carry the bag."],
  },
  {
    id: 'lets',
    topic: 'reschedule',
    ref: f.lets,
    error: 'lets_base',
    explanation: 'Let’s va seguido del verbo base.',
    guided: ['Corrige: Let’s meeting inside.', "Let's meet inside."],
    independent: [
      'Propón encontrarse en la biblioteca en su lugar.',
      "Let's meet at the library instead.",
    ],
  },
  {
    id: 'how',
    topic: 'reschedule',
    ref: f.how,
    error: 'how_about_form',
    explanation: 'Usa el verbo con -ing o un sustantivo después de How about.',
    guided: ['Corrige: How about meet at five?', 'How about meeting at five?'],
    independent: [
      'Propón visitar el museo mañana con una pregunta.',
      'How about visiting the museum tomorrow?',
    ],
  },
  {
    id: 'reason',
    topic: 'reschedule',
    ref: f.because,
    error: 'plan_reason',
    explanation: 'Because introduce un motivo con sujeto y verbo.',
    guided: [
      'Propón reunirse adentro porque va a llover. Empieza con Let’s meet indoors.',
      "Let's meet indoors because it's going to rain.",
    ],
    independent: [
      'Propón reunirse en la sala comunitaria porque el jardín está cerrado.',
      "Let's meet at the community hall because the garden is closed.",
    ],
  },
];
const equivalents: Record<string, string[]> = {
  be: ['I am going to visit Belém tomorrow.'],
  agree: ['She is not going to take the tram.'],
  negative: ['I am not going to visit the museum.'],
  'will-base': ["I'll text the group."],
};
const grammarRepairs = repairs.flatMap(
  ({ id, topic, ref, error, explanation, guided, independent }) => [
    write(
      `repair-${id}`,
      topic,
      ref,
      guided[0],
      [guided[1], ...(equivalents[id] ?? [])],
      explanation,
      { guided: true, remediates: [error], hint: explanation },
    ),
    write(`review-${id}`, topic, ref, independent[0], [independent[1]], explanation, {
      review: true,
      remediates: [error],
    }),
  ],
);
const contextRepairs: {
  id: string;
  ref: Ref;
  error: LearningError;
  prompt: string;
  feedback: string;
  guided: [string, string, string];
  independent: [string, string, string];
}[] = [
  {
    id: 'time',
    ref: f.time,
    error: 'plan_time',
    prompt: '¿Cuándo es la reunión?',
    feedback: 'Identifica el día, la hora y si es por la mañana o por la tarde.',
    guided: [
      'The cultural exchange is tomorrow at four p.m.',
      'Mañana a las cuatro de la tarde',
      'Mañana a las cuatro de la mañana',
    ],
    independent: [
      'The book club is on Saturday at eleven a.m.',
      'El sábado a las once de la mañana',
      'El sábado a las once de la noche',
    ],
  },
  {
    id: 'available',
    ref: f.time,
    error: 'plan_availability',
    prompt: 'La actividad tarda 30 minutos. ¿A qué hora pueden asistir los dos?',
    feedback: 'Compara cuándo se desocupa la última persona con la hora de salida de la primera.',
    guided: [
      'Sam: free from three to six. Luz: free at four and after four. The center is open until six.',
      'A las cuatro',
      'A las tres',
    ],
    independent: [
      'Rita: free from eleven to one. Joel: free from ten thirty until twelve forty-five. The art studio is open until noon.',
      'A las once',
      'A las doce',
    ],
  },
  {
    id: 'changed',
    ref: f.notice,
    error: 'plan_event',
    prompt: '¿Qué puede hacer todavía el grupo?',
    feedback:
      'Still on indica que la actividad sigue programada. Identifica cuál parte se cancela.',
    guided: [
      'The outdoor meeting is cancelled. The cultural exchange is still on.',
      'Buscar otro lugar para el intercambio',
      'Cancelar todo el intercambio',
    ],
    independent: [
      'The garden is closed on Saturday. The book club is still on.',
      'Buscar otro lugar para el club de lectura',
      'Cancelar todo el club de lectura',
    ],
  },
  {
    id: 'history',
    ref: f.update,
    error: 'plan_history',
    prompt: '¿Qué lugar deben usar los que todavía están en camino?',
    feedback: 'El plan vigente está en la segunda oración.',
    guided: [
      "We were going to meet by the river. We're going to meet at the cultural center.",
      'El centro cultural',
      'La orilla del río',
    ],
    independent: [
      "We were going to meet in the garden. We're going to meet at the art studio.",
      'El taller de arte',
      'El jardín',
    ],
  },
  {
    id: 'agreement',
    ref: f.response,
    error: 'plan_agreement',
    prompt: '¿Cuál respuesta acepta la hora que propone el grupo?',
    feedback: 'La hora seguida de works for me indica que sí puedes asistir.',
    guided: ['Can we meet at four?', 'A las cuatro me queda bien.', 'A las cuatro no puedo.'],
    independent: [
      'How about meeting at five?',
      'A las cinco me queda bien.',
      'A las cinco no estoy libre.',
    ],
  },
  {
    id: 'choice',
    ref: f.contrast,
    error: 'future_intent',
    prompt: '¿Qué frase es un ofrecimiento ante la situación?',
    feedback: 'Busca la frase en la que la persona se ofrece a ayudar en respuesta al problema.',
    guided: [
      "Sam needs help. I'll carry the bag. I'm going to visit Belém tomorrow.",
      'Me encargo del bolso.',
      'Voy a visitar Belém.',
    ],
    independent: [
      "We need a new meeting point. I'll text the group. We're going to meet inside.",
      'Yo le mando un mensaje al grupo.',
      'Nos vamos a reunir adentro.',
    ],
  },
];
const contextPractice = contextRepairs.flatMap(
  ({ id, ref, error, prompt, feedback, guided, independent }) => [
    read(
      `repair-${id}`,
      'reschedule',
      ref,
      prompt,
      guided.slice(1),
      feedback,
      { guided: true, remediates: [error], hint: feedback },
      guided[0],
    ),
    read(
      `review-${id}`,
      'reschedule',
      ref,
      prompt,
      independent.slice(1),
      feedback,
      { review: true, remediates: [error] },
      independent[0],
    ),
  ],
);
const scheduleMessages = [
  {
    id: 'time',
    ref: f.time,
    error: 'plan_time' as const,
    prompt: 'Escribe solo el día y la hora en inglés.',
    guided: ['The cultural exchange is tomorrow at four p.m.', 'Tomorrow at four p.m.'],
    independent: ['The book club is on Saturday at eleven a.m.', 'Saturday at eleven a.m.'],
  },
  {
    id: 'availability',
    ref: f.time,
    error: 'plan_availability' as const,
    prompt: 'Escribe en inglés una hora que funcione para los dos durante 30 minutos.',
    guided: [
      'Sam: free from three to six. Luz: free at four and after four. The center is open until six.',
      'At four.',
    ],
    independent: [
      'Rita: free from eleven to one. Joel: free from ten thirty until twelve forty-five. The art studio is open until noon.',
      'At eleven.',
    ],
  },
  {
    id: 'current-plan',
    ref: f.update,
    error: 'plan_history' as const,
    prompt: 'Escribe solo el lugar que indica el aviso nuevo.',
    guided: [
      "We were going to meet by the river. We're going to meet at the cultural center.",
      'The cultural center.',
    ],
    independent: [
      "We were going to meet in the garden. We're going to meet at the art studio.",
      'The art studio.',
    ],
  },
  {
    id: 'valid-plan',
    ref: f.response,
    error: 'plan_agreement' as const,
    prompt: 'Responde en inglés aceptando la hora propuesta.',
    guided: ['Can we meet at four?', 'Four works for me.'],
    independent: ['How about meeting at five?', 'Five works for me.'],
  },
  {
    id: 'help-function',
    ref: f.contrast,
    error: 'future_intent' as const,
    prompt: 'Escribe solo cuál es la ayuda que se ofrece. Usa el verbo base en inglés.',
    guided: [
      "Sam needs help. I'll carry the bag. I'm going to visit Belém tomorrow.",
      'Carry the bag.',
    ],
    independent: [
      "We need a new meeting point. I'll text the group. We're going to meet inside.",
      'Text the group.',
    ],
  },
  {
    id: 'what-changed',
    ref: f.notice,
    error: 'plan_event' as const,
    prompt: 'Escribe en inglés el nombre de lo que sigue programado.',
    guided: [
      'The outdoor meeting is cancelled. The cultural exchange is still on.',
      'The cultural exchange.',
    ],
    independent: ['The garden is closed on Saturday. The book club is still on.', 'The book club.'],
  },
].flatMap(({ id, ref, error, prompt, guided, independent }) =>
  [guided, independent].map(([passage, answer], index) =>
    activity(
      `${index === 0 ? 'repair' : 'review'}-message-${id}`,
      'reschedule',
      {
        type: 'short_text',
        promptEs: prompt,
        passage,
        acceptedAnswers: [answer],
        feedbackEs: 'Compara tu respuesta con los datos específicos del aviso.',
      },
      [ref],
      [target(ref, 'writing')],
      {
        ...(index === 0
          ? { guided: true as const, hint: 'Busca la información en el aviso antes de escribir.' }
          : { review: true as const }),
        remediates: [error],
      },
    ),
  ),
);

const polarity = [
  read(
    'repair-wont',
    'offer',
    f.wont,
    'Escucha si la persona dice que esperará afuera.',
    ['No esperará afuera.', 'Esperará afuera.'],
    'Won’t es la forma corta de will not.',
    {
      audio: "I'll text the group. I won't wait outside.",
      guided: true,
      remediates: ['will_polarity'],
      hint: 'Escucha si dice will o won’t antes de wait.',
    },
  ),
  read(
    'review-wont',
    'offer',
    f.wont,
    'Escucha el anuncio. ¿Luz avisará al grupo?',
    ['Luz no avisará.', 'Luz sí avisará.'],
    'Luz dice won’t antes de text.',
    {
      audio: "Sam will check the forecast. Luz won't text the group.",
      review: true,
      remediates: ['will_polarity'],
    },
  ),
];
const production = [
  write(
    'review-offer',
    'offer',
    f.offer,
    'Un amigo necesita ayuda con el pronóstico. Ofrécete a revisarlo.',
    ["I'll check the forecast.", 'I will check the forecast.'],
    'Usa I will + el verbo check.',
    { review: true },
    [f.will],
  ),
  write(
    'review-question',
    'questions',
    f.wh,
    'Pregunta dónde se reunirán ustedes en otro encuentro.',
    ['Where are we going to meet?'],
    'Where va antes de are.',
    { review: true },
    [f.question],
  ),
  write(
    'review-going-negative',
    'plans',
    f.negative,
    'Expresa que no vas a tomar el tranvía.',
    ["I'm not going to take the tram.", 'I am not going to take the tram.'],
    'Para negar con I usa am not.',
    { review: true },
  ),
  write(
    'review-will-negative',
    'offer',
    f.wont,
    'Escribe que el grupo no va a esperar afuera. Usa will.',
    ["We won't wait outside.", 'We will not wait outside.'],
    'Usa won’t o will not seguido de wait.',
    { review: true },
    [f.wontPattern],
  ),
  write(
    'review-prediction',
    'plans',
    f.prediction,
    'En otro viaje, mira esas nubes y predice qué pasará esta tarde. Usa going to.',
    ["It's going to rain this afternoon.", 'It is going to rain this afternoon.'],
    'It is going to rain anticipa lluvia a partir de las nubes.',
    { review: true },
  ),
  write(
    'review-invite',
    'questions',
    f.invite,
    'Invita al nuevo grupo a reunirse a las cinco con would you like.',
    ['Would you like to meet at five?'],
    'Would you like to invita a la otra persona.',
    { review: true },
  ),
  write(
    'review-decline',
    'questions',
    f.decline,
    'La reunión es a las cuatro. Rechaza con cortesía porque a esa hora no puedes asistir.',
    ["Sorry, I can't make it at four.", "Four doesn't work for me."],
    'Indica con respeto qué hora no te sirve.',
    { review: true },
  ),
  write(
    'review-instead',
    'reschedule',
    f.instead,
    'Antes iban a esperar afuera. Propón encontrarse adentro en su lugar. Usa instead of.',
    [
      "Let's meet indoors instead of waiting outside.",
      "Let's meet inside instead of waiting outside.",
    ],
    'Después de instead of puedes usar una acción en -ing.',
    { review: true },
  ),
  read(
    'review-who-helps',
    'offer',
    f.offer,
    '¿Quién se ofrece a avisar al equipo?',
    ['Luz', 'Sam'],
    'Luz usa I’ll para ofrecerse.',
    { review: true },
    "Luz: I'll text the group. Sam: I'll carry the bags.",
  ),
  read(
    'review-new-message',
    'reschedule',
    f.notify,
    '¿Por qué cambió la reunión?',
    ['Porque el jardín está cerrado.', 'Porque va a llover.'],
    'Because introduce el motivo: the garden is closed.',
    { review: true },
    "We're going to meet at the community hall because the garden is closed.",
  ),
];

const choices = (
  name: string,
  topic: Topic,
  ref: Ref,
  other: Ref,
  sentence: string,
  values: string[],
  feedbackEs: string,
) =>
  activity(
    name,
    topic,
    {
      type: 'single_choice',
      promptEs: 'Elige la opción que completa el mensaje.',
      sentence,
      feedbackEs,
      acceptedAnswers: [values[0]],
      optionsLanguage: 'en',
      correctOptionId: '0',
      options: values.map((text, index) => ({ text, id: String(index) })),
    },
    [ref, other],
    [target(ref, 'grammar_understanding')],
  );
const cloze = (
  name: string,
  topic: Topic,
  ref: Ref,
  other: Ref,
  sentence: string,
  word: string,
  feedbackEs: string,
) =>
  activity(
    name,
    topic,
    {
      type: 'cloze',
      promptEs: 'Escribe la forma que falta.',
      sentence,
      feedbackEs,
      acceptedAnswers: [word],
    },
    [ref, other],
    [target(ref, 'grammar_production')],
  );

const challengePools = {
  grammar_rush: [
    choices(
      'challenge-going',
      'plans',
      f.positive,
      f.going,
      'Sam ___ going to visit Belém tomorrow.',
      ['is', 'are', 'am'],
      'Sam es singular. Usa is.',
    ),
    choices(
      'challenge-will',
      'offer',
      f.offer,
      f.will,
      'I ___ carry the bag.',
      ['will', 'am', 'is'],
      'Will va antes del verbo base en este ofrecimiento.',
    ),
    choices(
      'challenge-how',
      'reschedule',
      f.how,
      f.time,
      'How about ___ at four?',
      ['meeting', 'meet', 'to meet'],
      'How about va con meeting.',
    ),
  ],
  cloze_battle: [
    cloze(
      'challenge-cloze-going',
      'plans',
      f.positive,
      f.going,
      'She is going to ___ the cultural center.',
      'visit',
      'Después de going to usa visit en forma base.',
    ),
    cloze(
      'challenge-cloze-will',
      'offer',
      f.offer,
      f.will,
      'I will ___ the forecast.',
      'check',
      'Usa check después de will.',
    ),
    cloze(
      'challenge-cloze-reschedule',
      'reschedule',
      f.lets,
      f.time,
      'Let’s ___ at the reading room at five.',
      'meet',
      'Let’s va seguido del verbo base meet.',
    ),
  ],
  reading_quest: [
    read(
      'challenge-read-schedule',
      'questions',
      f.time,
      'La actividad dura 30 minutos. ¿A qué hora pueden estar ambos?',
      ['A las cuatro', 'A las tres'],
      'Luz puede a partir de las cuatro y Sam todavía está libre.',
      { extra: [f.free] },
      'Sam: free from three to six. Luz: free at four and after four.',
    ),
    read(
      'challenge-read-help',
      'offer',
      f.offer,
      '¿Qué va a hacer Luz?',
      ['Revisar el pronóstico', 'Cargar el bolso'],
      'Luz ofrece revisar el pronóstico.',
      { extra: [f.will] },
      "Luz: I'll check the forecast. Sam: I'll carry the bag.",
    ),
    read(
      'challenge-read-notice',
      'reschedule',
      f.notify,
      '¿Cuál es el nuevo punto de encuentro?',
      ['El taller de arte', 'El jardín'],
      'El jardín está cerrado. La reunión será en el taller.',
      { extra: [f.time] },
      "We're going to meet at the art studio because the garden is closed.",
    ),
  ],
} satisfies Record<string, TravelExerciseStep[]>;
export const lisbonChallenges = challengePools;

export const lisbonPractice = [
  ...grammarRepairs,
  ...contextPractice,
  ...scheduleMessages,
  ...polarity,
  ...production,
];
