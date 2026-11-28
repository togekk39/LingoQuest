import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { grammar, studyPattern } from './mexico-prerequisites';
import { numberLearningId, travelNumberWords } from './travel-number-words';
import { g as salvadorGrammar, w as salvadorWords } from './salvador-lessons';

export const lisbonDefinitions: RpgFormalDefinition[] = [];
export const line = (en: string, es: string) => ({ en, es });
const rule = (id: string, labelEs: string, en: string, es: string): Ref => {
  lisbonDefinitions.push({ id, kind: 'grammar', labelEs, forms: [], examples: [line(en, es)] });
  return { id };
};
const pattern = (name: string, labelEs: string, form: string, example: [string, string]): Ref => {
  const id = `pattern.${name}`;
  lisbonDefinitions.push({
    id,
    kind: 'pattern',
    labelEs,
    forms: [form],
    examples: [line(...example)],
  });
  return { id, form };
};

export const forms = {
  going: grammar('grammar.going_to'),
  positive: studyPattern('u06_l01', 'plan'),
  agreement: salvadorGrammar.agreement,
  priorRoutine: grammar('grammar.do_questions'),
  priorNow: salvadorGrammar.now,
  base: rule(
    'grammar.future_base',
    'Verbo base con auxiliares de futuro',
    'I will check the forecast.',
    'Voy a revisar el pronóstico.',
  ),
  negative: rule(
    'grammar.going_to_negative',
    'Be + not + going to',
    "She isn't going to take the tram.",
    'Ella no va a tomar el tranvía.',
  ),
  question: grammar('grammar.going_to_questions'),
  wh: pattern(
    'going_to.information',
    'Pedir un dato de un plan',
    'What / Where / When + be + sujeto + going to + verbo base?',
    ['Where are we going to meet?', '¿Dónde nos vamos a encontrar?'],
  ),
  yesNo: studyPattern('u06_l02', 'yes-no'),
  prediction: rule(
    'grammar.going_to_evidence_prediction',
    'Predicción basada en indicios presentes',
    "It's going to rain.",
    'Va a llover.',
  ),
  will: grammar('grammar.will'),
  offer: studyPattern('u06_l03', 'offer'),
  wont: grammar('grammar.will_negative'),
  wontPattern: studyPattern('u06_l04', 'negative'),
  contrast: rule(
    'grammar.future_choice',
    'Elegir una expresión de futuro según la situación',
    "I'm going to visit Belém. I'll text the group.",
    'Voy a visitar Belém. Le escribiré al grupo.',
  ),
  invite: pattern('invitation.join', 'Invitar a participar', 'Would you like to join us?', [
    'Would you like to join us?',
    '¿Te gustaría acompañarnos?',
  ]),
  free: pattern('scheduling.availability', 'Consultar disponibilidad', 'Are you free…?', [
    'Are you free at four?',
    '¿Estás libre a las cuatro?',
  ]),
  response: pattern(
    'scheduling.response',
    'Aceptar o rechazar una propuesta concreta',
    'Five works for me.',
    ['Five works for me.', 'A las cinco me queda bien.'],
  ),
  can: pattern('scheduling.can_we', 'Proponer una hora entre todos', 'Can we meet…?', [
    'Can we meet at four?',
    '¿Podemos reunirnos a las cuatro?',
  ]),
  lets: pattern('scheduling.lets', 'Proponer una acción', "Let's + verbo base", [
    "Let's meet inside.",
    'Encontrémonos adentro.',
  ]),
  how: pattern(
    'scheduling.how_about',
    'Consultar una alternativa',
    'How about + sustantivo o verbo en -ing?',
    ['How about meeting at five?', '¿Qué tal si nos reunimos a las cinco?'],
  ),
  because: pattern('reason.because', 'Dar un motivo', 'because + oración', [
    "Let's meet indoors because it's going to rain.",
    'Reunámonos adentro porque va a llover.',
  ]),
  time: rule(
    'grammar.schedule_time',
    'Interpretar la hora, el día y los intervalos',
    'The center is open until six.',
    'El centro abre hasta las seis.',
  ),
  notice: pattern(
    'scheduling.notice',
    'Distinguir lo que se cancela de lo que sigue',
    'cancelled / still on',
    [
      'The outdoor meeting is cancelled. The club is still on.',
      'Se cancela el encuentro al aire libre. El club sigue en pie.',
    ],
  ),
  update: pattern(
    'scheduling.confirmation',
    'Confirmar fecha, hora, lugar y actividad',
    'We’re going to meet…',
    [
      "We're going to meet inside tomorrow at four for the cultural exchange.",
      'Mañana nos vamos a encontrar adentro a las cuatro para el intercambio cultural.',
    ],
  ),
  notify: pattern(
    'scheduling.notification',
    'Avisar al grupo sobre el nuevo plan y su motivo',
    'We’re going to meet… because…',
    [
      "We're going to meet inside because it's going to rain.",
      'Nos vamos a encontrar adentro porque va a llover.',
    ],
  ),
};

const vocabulary = new Map<string, TravelVocabulary>(
  Object.values(salvadorWords).map((entry) => [entry.term.toLowerCase(), entry]),
);
function word(en: string, es: string, registeredId?: string, example = line(en, es)) {
  const id =
    registeredId ??
    `lex.scheduling.${en
      .toLowerCase()
      .replace(/'/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-$/, '')}`;
  if (!registeredId)
    lisbonDefinitions.push({ id, kind: 'lexical', labelEs: es, forms: [en], examples: [example] });
  const entry: TravelVocabulary = {
    term: en,
    meaning: es,
    kind: 'Inglés',
    explanation: es,
    example,
    teaches: [{ id, form: en }],
  };
  vocabulary.set(en.toLowerCase(), entry);
  return entry;
}

const reused: [string, string, string][] = [
  ['tomorrow', 'mañana', 'lex.u06_l01_v01'],
  ['next week', 'la próxima semana', 'lex.u06_l01_v03'],
  ['plan', 'plan', 'lex.u06_l01_v06'],
  ['meet', 'encontrarse', 'lex.u06_l02_v02'],
  ['when', 'cuándo', 'lex.u06_l02_v01'],
  ['visit', 'visitar', 'lex.u04_l02_v01'],
  ['carry', 'llevar algo cargado', 'lex.u06_l03_v01'],
  ['bag', 'bolso', 'lex.u06_l03_v02'],
  ['later', 'más tarde', 'lex.u06_l03_v05'],
  ['cancel', 'cancelar', 'lex.u06_l04_v02'],
  ['arrive', 'llegar', 'lex.u06_l04_v03'],
  ['going to', 'ir a + acción', 'form.u06_l01.1'],
  ["we're", 'we are en forma corta', 'form.u06_l01.3'],
  ['will', 'auxiliar para hablar del futuro', 'form.u06_l03.1'],
  ["I'll", 'I will en forma corta', 'form.u06_l03.2'],
  ["won't", 'will not en forma corta', 'form.u06_l04.2'],
  ['will not', 'negación de will', 'form.u06_l04.1'],
  ['by the waterfront', 'junto a la orilla del río', 'published.chile.card-1.word-1'],
  ['forecast', 'pronóstico', 'published.chile.card-1.word-2'],
  ['until six', 'hasta las seis', 'published.chile.card-1.word-3'],
  ['inside', 'dentro', 'published.chile.card-1.word-4'],
  ['text the group', 'mandar un mensaje al grupo', 'published.chile.card-1.word-5'],
  ['library', 'biblioteca', 'published.chile.card-1.word-6'],
  ['tram', 'tranvía', 'published.chile.card-1.word-7'],
];
for (const entry of reused) {
  const [en, es, id] = entry;
  word(en, es, id);
  if (id.startsWith('published.'))
    lisbonDefinitions.push({
      id,
      kind: 'lexical',
      labelEs: es,
      forms: [en],
      examples: [line(en, es)],
    });
}

const newWords = {
  venue: 'lugar donde se realiza la actividad',
  forecast: 'pronóstico',
  text: 'mandar un mensaje',
  rain: 'llover',
  indoors: 'en un interior',
  backup: 'alternativa de reserva',
  'be free': 'estar libre',
  'instead of': 'en lugar de',
  'meeting point': 'punto de encuentro',
  available: 'disponible',
  change: 'cambiar o cambio',
  afternoon: 'tarde',
  tomorrow: 'mañana',
  'this afternoon': 'esta tarde',
  'in the morning': 'por la mañana',
  'cultural exchange': 'intercambio cultural',
  'by the river': 'junto al río',
  'cultural center': 'centro cultural',
  'reading room': 'sala de lectura',
  'book club': 'club de lectura',
  garden: 'jardín',
  'art studio': 'taller de arte',
  'community hall': 'sala comunitaria',
  'outdoor meeting': 'encuentro al aire libre',
  'still on': 'sigue programado',
  'make it': 'poder asistir',
  'works for me': 'me queda bien',
  'take the tram': 'tomar el tranvía',
  'on Saturday': 'el sábado',
};
for (const [en, es] of Object.entries(newWords))
  if (!vocabulary.has(en.toLowerCase())) word(en, es);

const helperWords: [string, string][] = [
  ['am', 'forma de be con I'],
  ['are', 'forma de be con you, we y they'],
  ['at', 'a (para la hora)'],
  ['after', 'después de'],
  ['before', 'antes de'],
  ['until', 'hasta'],
  ['from', 'desde'],
  ['to', 'a, hasta'],
  ['four', 'cuatro'],
  ['five', 'cinco'],
  ['six', 'seis'],
  ['three', 'tres'],
  ['seven', 'siete'],
  ['two', 'dos'],
  ['one', 'uno'],
  ['ten', 'diez'],
  ['eleven', 'once'],
  ['twelve', 'doce'],
  ['thirty', 'treinta'],
  ['forty-five', 'cuarenta y cinco'],
  ['forty', 'cuarenta'],
  ['noon', 'mediodía'],
  ['saturday', 'sábado'],
  ['morning', 'mañana'],
  ['week', 'semana'],
  ['where', 'dónde'],
  ['time', 'hora'],
  ['take', 'tomar'],
  ['river', 'río'],
  ['by', 'junto a, cerca de'],
  ['group', 'grupo'],
  ['team', 'equipo'],
  ['for', 'para'],
  ['and', 'y'],
  ['of', 'de'],
  ['or', 'o'],
  ['our', 'nuestro'],
  ['that', 'eso'],
  ['another', 'otro'],
  ['have', 'tener'],
  ['call', 'llamada o llamar'],
  ['work', 'trabajar'],
  ['free', 'libre'],
  ['open', 'abierto'],
  ['closed', 'cerrado'],
  ['exchange', 'intercambio'],
  ['cultural', 'cultural'],
  ['center', 'centro'],
  ['room', 'sala'],
  ['club', 'club'],
  ['art', 'arte'],
  ['studio', 'taller'],
  ['community', 'comunitario'],
  ['hall', 'salón'],
  ['outdoor', 'al aire libre'],
  ['meeting', 'encuentro o reuniéndose'],
  ['point', 'punto'],
  ['help', 'ayudar'],
  ['check', 'revisar'],
  ['bring', 'traer'],
  ['wait', 'esperar'],
  ['outside', 'afuera'],
  ['everyone', 'todos'],
  ['books', 'libros'],
  ['needs', 'necesita'],
  ['need', 'necesitar'],
  ['bags', 'bolsos'],
  ['museum', 'museo'],
  ['clouds', 'nubes'],
  ['look', 'mirar'],
  ['those', 'esas'],
  ['going', 'yendo'],
  ["it's", 'it is en forma corta'],
  ["you'll", 'you will en forma corta'],
  ["he'll", 'he will en forma corta'],
  ["she'll", 'she will en forma corta'],
  ["we'll", 'we will en forma corta'],
  ["they'll", 'they will en forma corta'],
  ["let's", 'contracción que propone hacer algo juntos'],
  ['how', 'cómo, en How about'],
  ['about', 'sobre, en How about'],
  ['would', 'auxiliar de invitación cortés'],
  ['like', 'gustar'],
  ['join', 'acompañar'],
  ['us', 'nos'],
  ['sounds', 'suena'],
  ['good', 'bien'],
  ['can', 'poder'],
  ["can't", 'no poder'],
  ['make', 'hacer'],
  ['sorry', 'lo siento'],
  ['sure', 'claro'],
  ['works', 'funciona o queda bien'],
  ["doesn't", 'no (con it)'],
  ['because', 'porque'],
  ['instead', 'en su lugar'],
  ['cancelled', 'cancelado'],
  ['still', 'aún'],
  ['on', 'programado, en still on'],
  ['was', 'era'],
  ['original', 'original'],
  ['new', 'nuevo'],
  ['were', 'forma pasada de be con we'],
  ['my', 'mi'],
  ['waiting', 'esperando'],
  ['hi', 'hola'],
  ['hello', 'hola'],
  ['be', 'ser o estar'],
  ['not', 'no'],
  ['other', 'otro'],
  ['p.m.', 'de la tarde'],
  ['a.m.', 'de la mañana'],
  ['go', 'ir'],
  ['visiting', 'visitando'],
];
const reuseHelpers: Record<string, string> = {
  where: 'lex.u01_l04_v03',
  from: 'lex.u01_l04_v04',
  call: 'lex.u04_l02_v04',
  open: 'lex.u06_l03_v03',
  for: 'form.u06_l03.8',
  be: 'form.u06_l04.3',
  library: 'published.chile.card-1.word-6',
};
for (const [number, en] of travelNumberWords) reuseHelpers[en] = numberLearningId(number);
for (const [en, es] of helperWords) if (!vocabulary.has(en)) word(en, es, reuseHelpers[en]);

const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .split(/(\b[ap]\.\s*m\.)(?!\p{L})/gu)
    .flatMap((part, index) =>
      index % 2 ? [part.replace(/\s+/g, '')] : (part.match(/[a-z]+(?:'[a-z]+)*/g) ?? []),
    );

export function refs(...entries: (Ref | undefined)[]) {
  return [
    ...new Map(
      entries.filter((ref): ref is Ref => !!ref).map((ref) => [`${ref.id}:${ref.form ?? ''}`, ref]),
    ).values(),
  ];
}

export function wordsFor(texts: readonly string[]) {
  const lines = texts.map((text) => ` ${tokens(text).join(' ')} `);
  return [...vocabulary.values()].filter(({ term }) =>
    lines.some((value) => value.includes(` ${tokens(term).join(' ')} `)),
  );
}

export function vocabularyFor(terms: readonly string[]) {
  return terms.map((term) => {
    const entry = vocabulary.get(term.toLowerCase());
    if (!entry) throw new Error(`Missing Lisbon teaching term: ${term}`);
    return entry;
  });
}

export function instruction(
  id: string,
  lessonId: string,
  title: string,
  text: string,
  terms: string[],
  examples: [string, string][],
  rules: Ref[],
): TravelStep {
  return {
    id: `lisbon-teach-${id}`,
    type: 'teach',
    title,
    text,
    vocabularyTerms: vocabularyFor(terms).map(({ term }) => term),
    examples: examples.map(([en, es]) => line(en, es)),
    instruction: {
      lessonId,
      stage: 'both',
      references: refs(
        ...rules,
        ...wordsFor(examples.map(([en]) => en)).flatMap(({ teaches }) => teaches ?? []),
      ),
    },
  };
}

const f = forms;
export const teachPlans = instruction(
  'intentions',
  'u06_l01',
  'Intenciones y predicciones',
  'Para una intención usa sujeto + am, is o are + going to + verbo base. Con I usa am, con una persona o it usa is, y con you, we o they usa are. Para negar, pon not después de be. Going to también predice algo a partir de indicios. Una intención puede cambiar. Una propuesta del grupo queda acordada cuando todos la aceptan.',
  ['tomorrow', 'next week', 'venue', 'forecast', 'plan', 'meet', 'afternoon', 'now'],
  [
    [
      "I am going to visit Belém tomorrow. I'm going to visit Belém tomorrow.",
      'Mañana voy a visitar Belém.',
    ],
    ["You're going to meet Inês.", 'Vas a encontrarte con Inês.'],
    ["He's going to take the tram.", 'Él va a tomar el tranvía.'],
    [
      "She's going to visit the cultural center next week.",
      'Ella va a visitar el centro cultural la próxima semana.',
    ],
    ["We're going to meet at four.", 'Vamos a encontrarnos a las cuatro.'],
    ["They're going to meet by the river.", 'Van a encontrarse junto al río.'],
    ["I'm not going to visit the museum.", 'No voy a visitar el museo.'],
    [
      "She isn't going to take the tram. We aren't going to meet outside.",
      'Ella no va a tomar el tranvía. No nos vamos a encontrar afuera.',
    ],
    ["Look at those clouds. It's going to rain.", 'Mira esas nubes. Va a llover.'],
  ],
  [f.going, f.positive, f.agreement, f.base, f.negative, f.prediction],
);

export const teachQuestions = instruction(
  'questions',
  'u06_l02',
  'Preguntas sobre planes',
  'Empieza con am, is o are antes del sujeto en preguntas de sí o no. Para preguntar qué, cuándo o dónde, pon What, When o Where primero y conserva ese orden. Escucha cómo going to puede sonar más corto en conversación, a veces como gonna. En la confirmación escrita usa going to.',
  ['take the tram', 'by the river', 'cultural exchange'],
  [
    ['Are you going to visit Belém?', '¿Vas a visitar Belém?'],
    ['Is Sam going to take the tram?', '¿Va a tomar el tranvía Sam?'],
    ['What are you going to do tomorrow?', '¿Qué vas a hacer mañana?'],
    ['What are we going to do tomorrow?', '¿Qué vamos a hacer mañana?'],
    ['Where are we going to meet?', '¿Dónde nos vamos a encontrar?'],
    ['When are they going to arrive?', '¿Cuándo van a llegar?'],
    ['When are we going to meet?', '¿Cuándo nos vamos a encontrar?'],
    ['The meeting is for the cultural exchange.', 'Nos reunimos para el intercambio cultural.'],
    ['The cultural exchange is tomorrow.', 'El intercambio cultural es mañana.'],
    ['The meeting is by the river.', 'El encuentro es junto al río.'],
  ],
  [f.question, f.wh, f.yesNo, f.agreement, f.time],
);

export const teachInvitations = instruction(
  'hours',
  'u06_l02',
  'Invitar y comparar horarios',
  'Are you free? pregunta por disponibilidad. Would you like to join us? invita a participar. Can we meet at four? propone una hora. Can you take the tram? pregunta si es posible para esa persona. Before indica antes, after indica después y until indica hasta cuándo. From… to… abre y cierra el intervalo. Revisa cuánto dura la actividad y cuándo pueden asistir todos.',
  [
    'be free',
    'this afternoon',
    'in the morning',
    'cultural center',
    'reading room',
    'tram',
    'make it',
    'works for me',
    'until six',
  ],
  [
    [
      'Are you free tomorrow? Are you free in the afternoon?',
      '¿Estás libre mañana? ¿Estás libre por la tarde?',
    ],
    [
      'Would you like to join us? Can we meet at four?',
      '¿Quieres acompañarnos? ¿Nos reunimos a las cuatro?',
    ],
    [
      'Can you take the tram? What time are you free?',
      '¿Puedes tomar el tranvía? ¿A qué hora estás libre?',
    ],
    ["Yes, I'm free. Sure, that sounds good.", 'Sí, estoy libre. Claro, me parece bien.'],
    [
      "Sorry, I can't make it at four. I'm free after five.",
      'Lo siento, a las cuatro no puedo. Estoy libre después de las cinco.',
    ],
    [
      "Four doesn't work for me. Five works for me.",
      'A las cuatro no me queda bien. A las cinco sí.',
    ],
    [
      "I have a call before four. I'm free at four and after four, until six.",
      'Tengo una llamada antes de las cuatro. Estoy libre desde las cuatro hasta las seis.',
    ],
    [
      "I'm free from three to six. I'm free from four to five thirty.",
      'Estoy libre de tres a seis. Estoy libre de cuatro a cinco y media.',
    ],
    [
      'The cultural center is open until six. The reading room is open from five to seven.',
      'El centro cultural abre hasta las seis. La sala de lectura abre de cinco a siete.',
    ],
    [
      'This afternoon. In the morning. Tomorrow at four p.m. Tomorrow at four a.m.',
      'Esta tarde. Por la mañana. Mañana a las cuatro de la tarde. Mañana a las cuatro de la mañana.',
    ],
    [
      "We're going to meet by the river in Belém tomorrow at four for the cultural exchange.",
      'Mañana nos vamos a encontrar junto al río en Belém a las cuatro para el intercambio cultural.',
    ],
  ],
  [f.free, f.invite, f.can, f.response, f.time, f.update, f.going, f.positive],
);

export const teachOffers = instruction(
  'offers',
  'u06_l03',
  'Decidir y ofrecer ayuda',
  'Will va después del sujeto y antes del verbo base. Sirve para decidir, ofrecer, prometer y también predecir. Escucha las formas cortas. Won’t significa will not. Can’t indica que algo no es posible ahora. Won’t puede indicar una decisión, falta de voluntad o que algo no pasará. Going to suele expresar una intención que ya tienes; will puede ofrecer ayuda al enterarte de un cambio. Los dos pueden expresar predicciones.',
  ['cancel', 'text', 'carry', 'rain', 'indoors', 'help', 'change', 'available', 'text the group'],
  [
    ['Sam needs help. I’ll carry the bag.', 'Sam necesita ayuda. Yo llevo el bolso.'],
    ['I’ll text the group. I will text the group.', 'Yo le escribiré al grupo.'],
    [
      'You’ll check the forecast. He’ll carry the bag. She’ll call Inês.',
      'Revisarás el pronóstico. Él llevará el bolso. Ella llamará a Inês.',
    ],
    ['We’ll meet inside. They’ll help.', 'Nos encontraremos adentro. Ellos ayudarán.'],
    ['I’ll check the forecast. I’ll carry one.', 'Revisaré el pronóstico. Llevaré uno.'],
    [
      "I can't carry the bag right now. I won't wait outside.",
      'Ahora no puedo cargar el bolso. No voy a esperar afuera.',
    ],
    ["They won't wait outside. They will not wait outside.", 'No esperarán afuera.'],
    [
      "I'll carry the bags. Luz will text the group.",
      'Yo llevo los bolsos. Luz le escribirá al grupo.',
    ],
    [
      "Sam will check the forecast. Luz won't text the group.",
      'Sam revisará el pronóstico. Luz no le escribirá al grupo.',
    ],
    [
      'The outdoor meeting is cancelled. The cultural exchange is still on.',
      'El encuentro al aire libre se cancela. El intercambio cultural sigue en pie.',
    ],
  ],
  [f.will, f.offer, f.wont, f.wontPattern, f.base, f.notice, f.contrast],
);

export const teachBackups = instruction(
  'backups',
  'u06_l04',
  'Comparar alternativas y confirmar',
  'Let’s lleva un verbo base. How about acepta un sustantivo o un verbo en -ing. Because va antes de una oración con el motivo. Instead of va antes de un sustantivo o una acción en -ing. Instead puede ir al final para tomar otra opción. Going to suele expresar una intención previa o una predicción con indicios. Will suele expresar una decisión, una promesa o una oferta y también puede predecir. La elección depende de qué quieres comunicar.',
  [
    'backup',
    'instead of',
    'later',
    'meeting point',
    'forecast',
    'indoors',
    'venue',
    'still on',
    'outdoor meeting',
  ],
  [
    ['Hi, everyone.', 'Hola a todas y todos.'],
    ['How about visiting the museum tomorrow?', '¿Qué tal si visitamos el museo mañana?'],
    [
      "Let's meet inside. Let's meet at the library instead.",
      'Reunámonos adentro. Mejor reunámonos en la biblioteca.',
    ],
    [
      'How about meeting at five? How about five? How about the cultural center?',
      '¿Qué tal si nos encontramos a las cinco? ¿Qué tal a las cinco? ¿Qué tal el centro cultural?',
    ],
    [
      'We can meet at the library. We can meet later.',
      'Podemos encontrarnos en la biblioteca. Podemos reunirnos más tarde.',
    ],
    ["Let's meet indoors because it's going to rain.", 'Reunámonos adentro porque va a llover.'],
    [
      "Let's meet indoors instead of waiting outside.",
      'Encontrémonos adentro en lugar de esperar afuera.',
    ],
    [
      "I'm going to visit Belém tomorrow. I'll text the group.",
      'Mañana voy a visitar Belém. Yo le escribo al grupo.',
    ],
    [
      "Let's meet at the cultural center at four. How about meeting at the reading room at five?",
      'Encontrémonos en el centro cultural a las cuatro. ¿Y si nos reunimos en la sala de lectura a las cinco?',
    ],
    [
      "We're going to meet inside the cultural center tomorrow at four for the cultural exchange because it's going to rain.",
      'Nos reuniremos dentro del centro cultural mañana a las cuatro para el intercambio cultural porque va a llover.',
    ],
    [
      'We’re going to meet at the reading room tomorrow at five for the cultural exchange because it’s going to rain.',
      'Mañana nos reuniremos en la sala de lectura a las cinco para el intercambio cultural porque va a llover.',
    ],
    [
      'The outdoor meeting is cancelled. The cultural exchange is still on.',
      'El encuentro al aire libre se cancela. El intercambio cultural sigue.',
    ],
  ],
  [
    f.lets,
    f.how,
    f.can,
    f.because,
    f.contrast,
    f.notify,
    f.prediction,
    f.notice,
    f.update,
    f.response,
  ],
);
