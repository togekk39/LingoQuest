import type { CourseExercise } from './index';
import type { TravelExerciseStep, TravelStep } from './travel-content';
import type { LearningTarget } from './travel-learning';

const startGreeting = {
  id: 'introduce-yourself',
  label: 'Saludar a Sam',
  effects: [
    { type: 'startQuest', id: 'meet-sam' },
    { type: 'encounter', id: 'greet-sam' },
  ],
} as const;

export const plazaRevision = 12;
export const plazaStoryRevision = 6;
export const plazaSuccess = 'Ya puedes saludar y presentarte con tu nombre en inglés.';
export const luzWelcome = 'Luz te da la bienvenida desde su mesa. Te dice «Hola, soy Luz».';
export const luzReply = 'Decirle «Mucho gusto» a Luz';
export const plazaOpening = [
  {
    id: 'sam-introduction',
    npcId: 'sam',
    text: 'Sam te saluda con la mano junto a la fuente. Luz te acompaña paso a paso.',
    choices: [startGreeting],
  },
  {
    id: 'sam-asks-name',
    npcId: 'sam',
    text: 'Sam te espera junto a la fuente. Luz te ayuda a saludarlo y a decir tu nombre.',
    choices: [startGreeting],
  },
];

export const informalGreetings = ['Hi', 'Hello', 'Hey', 'Hi there', 'Hello there', 'Hey there'];

export function personalIntroduction(
  greetingRequired = false,
): Pick<CourseExercise, 'introduction' | 'acceptedAnswers' | 'communicationOnly' | 'feedbackEs'> {
  const model = greetingRequired ? 'Hi! I am [tu nombre].' : 'I am [tu nombre].';
  return {
    introduction: { greetingRequired, model },
    acceptedAnswers: [],
    communicationOnly: {
      answers: [],
      feedbackEs: greetingRequired
        ? 'Se entiende tu nombre. También puedes saludar y usar I am antes de tu nombre.'
        : 'Se entiende tu nombre. Para practicar esta estructura, usa I am o My name is antes de tu nombre.',
    },
    feedbackEs: greetingRequired
      ? 'Saluda con Hi o Hello y di tu nombre. Puedes usar I am antes de tu nombre.'
      : 'Para decir tu nombre, usa I am, I’m, My name is o My name’s antes de tu nombre.',
  };
}

type Speaker = 'Sam' | 'Luz';
export function focus(
  id: string,
  title: string,
  text: string,
  speaker: Speaker | undefined,
  en: string,
  es: string,
  extra?: Partial<Pick<Extract<TravelStep, { type: 'teach' }>, 'examples' | 'withName'>>,
): TravelStep {
  return {
    id,
    type: 'teach',
    presentation: 'focus',
    title,
    text,
    ...(speaker && { speaker }),
    storyPrompt: { speaker: 'Luz', text },
    vocabularyTerms: [],
    examples: [{ en, es }],
    ...extra,
  };
}

export function practice(
  id: string,
  speaker: Speaker,
  situation: string,
  hint: string,
  learning: LearningTarget,
  exercise: Pick<CourseExercise, 'type' | 'promptEs' | 'feedbackEs' | 'acceptedAnswers'> &
    Partial<CourseExercise>,
  cues?: Partial<Pick<TravelExerciseStep, 'response' | 'audio' | 'transcript' | 'listeningButton'>>,
): TravelExerciseStep {
  return {
    id,
    type: 'exercise',
    situation,
    storyPrompt: { speaker, text: situation },
    hint,
    ...cues,
    exercise: {
      id,
      skillId: 'grammar.be_i_you',
      difficulty: 1,
      learning,
      dimension:
        learning.skill === 'vocabulary'
          ? learning.evidence === 'recall'
            ? 'vocabulary_recall'
            : 'vocabulary_recognition'
          : learning.skill === 'writing'
            ? 'grammar_production'
            : 'grammar_understanding',
      ...exercise,
    },
  };
}

function recognize(
  id: string,
  conceptId: string,
  situation: string,
  promptEs: string,
  options: [string, string],
  correct: 0 | 1,
  explanation: string,
): TravelExerciseStep {
  const terms = options.map((text, index) => ({ id: 'option-' + index, text }));
  return practice(
    id,
    'Luz',
    situation,
    explanation,
    {
      conceptId,
      contextId: id,
      skill: conceptId === 'home.i-am' || conceptId === 'home.name-is' ? 'grammar' : 'vocabulary',
      evidence: 'recognition',
    },
    {
      type: 'meaning',
      promptEs,
      ...(id === 'travel_hello_my' ? {} : { optionsLanguage: 'es' as const }),
      options: terms,
      correctOptionId: terms[correct].id,
      acceptedAnswers: [options[correct]],
      feedbackEs: explanation,
    },
  );
}

const firstPerson = 'I se refiere a la persona que está hablando.';
const firstFrame = 'Primero va I, luego am y al final tu nombre.';
const nameLink = 'Después de My name va is. Luego escribe tu nombre.';
const introductionErrors = [
  'subject_omission',
  'be_omission',
  'be_agreement',
  'word_order',
] as const;

// Focused reviews have fixed answers even when the original conversation allowed alternatives.
// Los repasos específicos piden una forma concreta aunque el diálogo admitiera alternativas.
export const plazaReviewSteps: TravelExerciseStep[] = [
  practice(
    'travel_review_i_am',
    'Luz',
    'Tu nombre ya está en una tarjeta para el grupo. Falta el comienzo de la presentación.',
    'Empieza con la palabra para «yo» y añade el verbo que la acompaña.',
    {
      conceptId: 'introduction',
      skill: 'writing',
      evidence: 'production',
      contextId: 'group-card',
    },
    {
      type: 'short_text',
      promptEs:
        'Escribe solo las dos palabras en inglés que significan «soy» antes de tu nombre. Usa la forma completa.',
      acceptedAnswers: ['I am'],
      feedbackEs: 'Antes de tu nombre, escribe I am. Las dos palabras juntas significan «soy».',
    },
  ),
  practice(
    'travel_review_hi_read',
    'Sam',
    'En la entrada del taller, Sam te deja una nota que dice «Hi!».',
    'Piensa en lo que dices al llegar.',
    {
      conceptId: 'greeting',
      skill: 'vocabulary',
      evidence: 'recognition',
      contextId: 'workshop-note',
    },
    {
      type: 'meaning',
      promptEs: '¿Qué significa «Hi» en la nota?',
      optionsLanguage: 'es',
      options: [
        { id: 'hello', text: 'Hola' },
        { id: 'bye', text: 'Adiós' },
      ],
      correctOptionId: 'hello',
      acceptedAnswers: ['Hola'],
      vocabularyIds: ['u01_l01_v02'],
      feedbackEs: 'Hi significa «hola». Sam te saluda.',
    },
  ),
  ...(
    [
      ['hi', 'Hi', 'dos', 'u01_l01_v02'],
      ['hello', 'Hello', 'cinco', 'u01_l01_v01'],
    ] as const
  ).map(([key, word, length, vocabularyId]) =>
    practice(
      'travel_review_' + key + '_recall',
      'Sam',
      'Vas a saludar a una persona del grupo por mensaje.',
      'El saludo comienza con h.',
      {
        conceptId: 'greeting',
        skill: 'vocabulary',
        evidence: 'recall',
        contextId: 'group-message',
      },
      {
        type: 'short_text',
        promptEs: 'Escribe «hola» en inglés con ' + length + ' letras.',
        acceptedAnswers: [word],
        vocabularyIds: [vocabularyId],
        feedbackEs: 'El saludo de ' + length + ' letras es ' + word + '.',
      },
    ),
  ),
];

// The original Sam recording remains available in Home voice packs 4 and 5.
// La grabación original de Sam sigue disponible en los paquetes de voz 4 y 5 de Casa.
export const previousPlazaMeeting = focus(
  'hello_meet',
  'Sam te presenta a Luz',
  'Al conocer a alguien por primera vez, Nice to meet you significa «mucho gusto». Sam te muestra otra forma de decirlo.',
  'Sam',
  "It's nice to meet you.",
  'Mucho gusto.',
);

export const plazaSteps: TravelStep[] = [
  {
    id: 'hello_welcome',
    type: 'dialogue',
    speaker: 'Luz',
    text: 'Estamos en la plaza. Sam nos saluda con la mano. Vamos a saludarlo paso a paso.',
  },
  focus(
    'hello_teach',
    'Un saludo',
    'Vamos a saludar a Sam. Hi significa «hola». Escucha y repite si quieres.',
    'Sam',
    'Hi',
    'Hola',
  ),
  practice(
    'travel_hello_recognize',
    'Sam',
    'Escucha mi saludo. Si no tienes audio, puedes leerlo.',
    'Al llegar, decimos hola.',
    {
      conceptId: 'greeting',
      skill: 'vocabulary',
      evidence: 'recognition',
      contextId: 'welcome-desk',
    },
    {
      type: 'meaning',
      promptEs: '¿Qué significa el saludo?',
      vocabularyIds: ['u01_l01_v02'],
      optionsLanguage: 'es',
      options: [
        { id: 'bye', text: 'Adiós' },
        { id: 'hello', text: 'Hola' },
      ],
      correctOptionId: 'hello',
      acceptedAnswers: ['Hola'],
      feedbackEs: 'Hi significa «hola». Es un saludo al llegar.',
    },
    { audio: 'Hi', transcript: 'Hi', listeningButton: 'Escuchar el saludo de Sam' },
  ),
  {
    id: 'hello_sam',
    type: 'dialogue',
    speaker: 'Sam',
    text: 'Sam te saluda. Toca «Hi!» para devolverle el saludo.',
    line: { en: 'Hi', es: '¡Hola!' },
    reply: 'Hi!',
  },
  focus(
    'hello_alternative',
    'Otra forma de saludar',
    'Hello también significa «hola». Puedes usar cualquiera de los dos saludos.',
    'Sam',
    'Hello',
    'Hola',
  ),
  practice(
    'travel_hello_recall',
    'Sam',
    'Nos encontramos otra vez junto a la fuente.',
    'Puedes decir Hi o Hello.',
    { conceptId: 'greeting', skill: 'vocabulary', evidence: 'recall', contextId: 'plaza-fountain' },
    {
      type: 'short_text',
      promptEs: 'Escribe «hola» en inglés.',
      acceptedAnswers: informalGreetings,
      feedbackEs: 'Hi y Hello son dos formas de saludar.',
    },
  ),
  focus(
    'hello_i',
    '¿Quién habla?',
    'Luz se señala a sí misma. I significa yo. Se refiere a la persona que habla.',
    'Luz',
    'I',
    'Yo',
  ),
  recognize(
    'travel_hello_i',
    'home.pronoun-i',
    'Ahora Sam se señala a sí mismo y dice «I».',
    '¿A quién se refiere?',
    ['A Luz', 'A Sam'],
    1,
    firstPerson + ' Ahora habla Sam.',
  ),
  focus(
    'hello_am',
    'Una palabra que acompaña a I',
    'Para decir quién eres, coloca am después de I. Aquí las dos palabras juntas expresan «soy».',
    'Luz',
    'am',
    'Se usa con I al presentarte',
  ),
  practice(
    'travel_hello_am',
    'Sam',
    'Voy a decir «Soy Sam». Sam es mi nombre.',
    'La palabra empieza con a y termina en m.',
    { conceptId: 'home.am', skill: 'vocabulary', evidence: 'recall', contextId: 'sam-card' },
    {
      type: 'short_text',
      sentence: 'I ___ Sam.',
      promptEs: 'Escribe solo la palabra que falta.',
      acceptedAnswers: ['am'],
      feedbackEs: 'Con I va am. Sam dice «I am Sam».',
    },
  ),
  focus(
    'hello_frame',
    'Tu presentación',
    'Para decir quién eres, usa I am y luego tu nombre. En español puedes decir «Soy Ana». En inglés incluye I. Elige tu nombre o un apodo.',
    'Sam',
    'I am',
    'Soy',
    { withName: true },
  ),
  practice(
    'travel_hello_build',
    'Luz',
    'Vamos a preparar tu presentación para Sam.',
    firstFrame,
    {
      conceptId: 'home.i-am',
      skill: 'grammar',
      evidence: 'understanding',
      contextId: 'welcome-desk',
      guided: true,
      errors: ['word_order', 'subject_omission'],
    },
    {
      type: 'reorder',
      promptEs: 'Ordena las fichas para presentarte.',
      tokens: ['am', '[tu nombre]', 'I'],
      acceptedAnswers: ['I am [tu nombre].'],
      feedbackEs: firstFrame,
    },
  ),
  practice(
    'travel_hello_write',
    'Sam',
    'Te toca. Salúdame y dime tu nombre.',
    'Escribe Hi! I am y después tu nombre o apodo.',
    {
      conceptId: 'introduction',
      skill: 'writing',
      evidence: 'production',
      contextId: 'welcome-desk',
      errors: [...introductionErrors],
    },
    {
      type: 'short_text',
      promptEs: 'Escribe en inglés tu saludo y tu presentación para Sam.',
      ...personalIntroduction(true),
    },
    { response: 'personal-introduction' },
  ),
  {
    id: 'hello_speak',
    type: 'speak',
    text: 'Practica tu saludo en voz alta si quieres. Puedes continuar sin micrófono.',
    phrase: 'Hi! I am',
    exampleLabel: 'Tu modelo para responder',
    response: 'personal-introduction',
    storyPrompt: {
      speaker: 'Sam',
      text: 'Ya nos conocemos. Puedes practicar en voz alta o seguir sin micrófono.',
    },
    learning: {
      conceptId: 'introduction',
      skill: 'speaking',
      evidence: 'production',
      contextId: 'welcome-desk',
      guided: true,
    },
  },
  focus(
    'hello_short',
    'Dos formas de decir lo mismo',
    'I’m es la forma corta de I am. Escucha las dos formas y agrega el mismo nombre.',
    'Sam',
    "I'm",
    'Soy',
    {
      withName: true,
      examples: [
        { en: 'I am', es: 'Soy' },
        { en: "I'm", es: 'Soy' },
      ],
    },
  ),
  recognize(
    'travel_hello_short',
    'home.i-am',
    'Sam dice «I am Sam» y luego «I’m Sam».',
    '¿Cambió lo que quiso decir?',
    ['No, se presentó las dos veces', 'Sí, cambió de nombre'],
    0,
    'I’m es la forma corta de I am. Puedes seguir usando la forma completa.',
  ),
  focus(
    'hello_my',
    'En el puesto de fotos',
    'Luz te da una tarjeta. My significa mi y va antes de algo tuyo. I significa yo.',
    'Luz',
    'my',
    'mi',
  ),
  recognize(
    'travel_hello_my',
    'home.ownership-word',
    'Quieres hablar de algo tuyo.',
    '¿Cuál palabra significa «mi»?',
    ['I', 'my'],
    1,
    'Usa my para decir «mi». I se refiere a quien habla.',
  ),
  focus(
    'hello_name',
    'Tu tarjeta',
    'Name significa nombre. Es el dato que va en la tarjeta.',
    'Sam',
    'name',
    'nombre',
  ),
  recognize(
    'travel_hello_name',
    'lex.u01_l01_v07',
    'En la tarjeta aparece «name».',
    '¿Qué dato te piden?',
    ['Tu nombre', 'Tu edad'],
    0,
    'Name es «nombre». Ahí puedes escribir tu apodo.',
  ),
  focus(
    'hello_label',
    'Dos palabras en la tarjeta',
    'My va antes de name. La expresión my name significa «mi nombre».',
    undefined,
    'my name',
    'mi nombre',
  ),
  practice(
    'travel_hello_label',
    'Luz',
    'Prepara el título de tu tarjeta.',
    'Comienza con la palabra que indica que es tuyo.',
    {
      conceptId: 'home.my-name',
      skill: 'grammar',
      evidence: 'understanding',
      guided: true,
      contextId: 'card-label',
    },
    {
      type: 'reorder',
      promptEs: 'Forma «mi nombre».',
      tokens: ['name', 'my'],
      acceptedAnswers: ['my name'],
      feedbackEs: 'Pon my antes de name.',
    },
  ),
  focus(
    'hello_is',
    'Une las dos partes',
    'Is une my name con el nombre que eliges. Aquí significa «es».',
    'Luz',
    'is',
    'es, después de my name',
  ),
  practice(
    'travel_hello_is',
    'Sam',
    'En mi tarjeta quiero decir «Mi nombre es Sam».',
    'Con my name usamos is.',
    { conceptId: 'home.is-name', skill: 'vocabulary', evidence: 'recall', contextId: 'photo-card' },
    {
      type: 'short_text',
      sentence: 'My name ___ Sam.',
      promptEs: 'Escribe la palabra que falta.',
      acceptedAnswers: ['is'],
      feedbackEs: 'Con my name va is. Con I va am.',
    },
  ),
  focus(
    'hello_card',
    'Otra forma de presentarte',
    'Con I va am y con my name va is. Di My name is y agrega tu nombre.',
    'Sam',
    'My name is',
    'Mi nombre es',
    { withName: true },
  ),
  practice(
    'travel_hello_card',
    'Luz',
    'Completa tu tarjeta sin mirar el ejemplo.',
    nameLink,
    {
      conceptId: 'home.name-is',
      skill: 'grammar',
      evidence: 'understanding',
      contextId: 'photo-card',
      guided: true,
    },
    {
      type: 'reorder',
      promptEs: 'Forma «Mi nombre es…» con las fichas.',
      tokens: ['is', '[tu nombre]', 'name', 'My'],
      acceptedAnswers: ['My name is [tu nombre].'],
      feedbackEs: nameLink,
    },
  ),
  practice(
    'travel_hello_card_recall',
    'Sam',
    'En la tarjeta ya aparece tu nombre. Escribe lo que va antes.',
    nameLink,
    {
      conceptId: 'home.name-is',
      skill: 'writing',
      evidence: 'production',
      contextId: 'photo-caption',
    },
    {
      type: 'short_text',
      promptEs: 'Escribe en inglés las tres palabras que significan «Mi nombre es».',
      acceptedAnswers: ['My name is'],
      feedbackEs: nameLink,
    },
  ),
  focus(
    'hello_card_short',
    'En una conversación',
    'My name’s es la forma corta de My name is. También puedes usar la forma completa.',
    'Sam',
    "My name's",
    'Mi nombre es',
    { withName: true },
  ),
  recognize(
    'travel_hello_card_short',
    'home.name-is',
    'Sam dice «My name’s Sam».',
    '¿Qué acaba de decir?',
    ['Me llamo Sam', 'Hola, Sam'],
    0,
    'My name’s y My name is sirven para decir tu nombre.',
  ),
  focus(
    'hello_your',
    'El nombre de otra persona',
    'Your significa tu. Se refiere a algo de la persona a quien le hablas.',
    'Luz',
    'your',
    'tu',
  ),
  recognize(
    'travel_hello_your',
    'home.your',
    'Sam te dice «your name».',
    '¿De quién es el nombre?',
    ['De Sam', 'Tuyo'],
    1,
    'Your se refiere a ti cuando Sam te habla.',
  ),
  focus(
    'hello_question',
    'Una pregunta para ti',
    'What’s your name? significa «¿Cómo te llamas?». Reconoce la pregunta completa. Solo tienes que responder.',
    'Sam',
    "What's your name?",
    '¿Cómo te llamas?',
  ),
  recognize(
    'travel_hello_question',
    'lex.home.what-s-your-name',
    'En el puesto te preguntan «What’s your name?».',
    '¿Qué quieren saber?',
    ['Cómo te llamas', 'Dónde vives'],
    0,
    'Te piden tu nombre. No necesitas repetir la pregunta.',
  ),
  focus(
    'hello_meet',
    'Sam te presenta a Luz',
    'Al conocer a alguien por primera vez, Nice to meet you significa «mucho gusto». Escucha a Sam.',
    'Sam',
    'Nice to meet you.',
    'Mucho gusto.',
  ),
  recognize(
    'travel_hello_meet',
    'home.meet',
    'Luz te dice «Nice to meet you».',
    '¿Qué expresa?',
    ['Que se despide', 'Que le da gusto conocerte'],
    1,
    'Usa Nice to meet you al conocer a alguien.',
  ),
  practice(
    'travel_hello_transfer',
    'Luz',
    'Ahora quiero conocerte. What’s your name?',
    'Puedes usar I am o My name is y luego tu nombre.',
    {
      conceptId: 'introduction',
      skill: 'writing',
      evidence: 'transfer',
      contextId: 'photo-signup',
      errors: [...introductionErrors],
    },
    {
      type: 'short_text',
      promptEs: 'Preséntate a Luz en inglés con tu nombre o apodo.',
      difficulty: 2,
      ...personalIntroduction(),
    },
    { response: 'personal-introduction' },
  ),
];

// The web fallback and older downloads share Sam's original recording.
// El contenido web de respaldo y las descargas anteriores comparten la grabación original de Sam.
export const previousPlazaSteps = plazaSteps.map((step) =>
  step.id === previousPlazaMeeting.id ? previousPlazaMeeting : step,
);

export const plazaGrammarReference: Extract<TravelStep, { type: 'teach' }> = {
  id: 'plaza-handbook',
  type: 'teach',
  title: 'Prepara tu respuesta para Sam',
  text: 'Hi y Hello significan «hola». Para responderle a Sam, empieza con uno de esos saludos. Luego usa I am, I’m, My name is o My name’s y completa con tu nombre. Con I va am y con My name va is.',
  examples: [
    { en: 'I am', es: 'Soy' },
    { en: 'My name is', es: 'Me llamo' },
  ],
  patterns: [
    {
      parts: [
        { text: 'I', role: 'Sujeto' },
        { text: 'am', role: 'Verbo' },
      ],
      es: 'Soy',
    },
    {
      parts: [
        { text: 'My name', role: 'Sujeto' },
        { text: 'is', role: 'Verbo' },
      ],
      es: 'Me llamo',
    },
  ],
};
