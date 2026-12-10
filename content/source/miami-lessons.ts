import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { cartagenaLearningDefinitions } from './cartagena-prerequisites';
import { cuscoDefinitions } from './cusco-lessons';
import { forms as lisbonForms, lisbonDefinitions } from './lisbon-lessons';
import { grammar, studyPattern } from './mexico-prerequisites';
import { salvadorDefinitions } from './salvador-lessons';

export const miamiDefinitions: RpgFormalDefinition[] = [];

function rule(id: string, labelEs: string, en: string, es: string): Ref {
  miamiDefinitions.push({ id, kind: 'grammar', labelEs, forms: [], examples: [{ en, es }] });
  return { id };
}
function pattern(id: string, labelEs: string, form: string, en: string, es: string): Ref {
  miamiDefinitions.push({ id, kind: 'pattern', labelEs, forms: [form], examples: [{ en, es }] });
  return { id, form };
}

export const miamiObjectives = {
  ever: rule(
    'lq-miami-experiences.ever',
    'Preguntar y responder sobre experiencias',
    'Have you ever been abroad?',
    '¿Alguna vez has estado en el extranjero?',
  ),
  dated: rule(
    'lq-miami-experiences.when-past',
    'Preguntar y contar un detalle pasado',
    'When did you take that photo?',
    '¿Cuándo tomaste esa foto?',
  ),
  ready: rule(
    'lq-miami-experiences.ready',
    'Comprobar qué está listo para una salida',
    'Have you packed the bag yet?',
    '¿Ya preparaste el bolso?',
  ),
};
export const miamiForms = {
  experiences: studyPattern('u07_l01', 'experience'),
  experienceGrammar: grammar('grammar.perfect_experiences'),
  ever: studyPattern('u07_l02', 'experience'),
  questionGrammar: grammar('grammar.perfect_questions'),
  experienceAnswer: studyPattern('u07_l02', 'reply'),
  dated: studyPattern('u07_l04', 'dated'),
  dateContrast: grammar('grammar.past_vs_perfect'),
  pastQuestion: grammar('grammar.did'),
  pastVerbs: grammar('grammar.past_irregular'),
  ready: pattern(
    'pattern.miami.checklist-status',
    'Consultar y distinguir estados de preparación',
    'have / has + participio con already, just o yet',
    "She's just packed the water. She hasn't bought the food yet.",
    'Acaba de guardar el agua. Todavía no ha comprado la comida.',
  ),
  readyNegative: studyPattern('u07_l03', 'negative'),
  readyGrammar: grammar('grammar.perfect_yet'),
  will: studyPattern('u06_l03', 'offer'),
  willGrammar: grammar('grammar.will'),
  lets: lisbonForms.lets,
  proposal: studyPattern('u06_l01', 'plan'),
};

export const miamiWords = new Map<string, TravelVocabulary>();
function word(en: string, es: string, id?: string, example: [string, string] = [en, es]) {
  const target =
    id ??
    `lex.miami.${en
      .toLowerCase()
      .replaceAll("'", '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-$/, '')}`;
  const entry: TravelVocabulary = {
    term: en,
    meaning: es,
    kind: id ? 'Referencia del curso' : 'Inglés',
    explanation: es,
    example: { en: example[0], es: example[1] },
    teaches: [{ id: target, form: en }],
  };
  miamiWords.set(en.toLowerCase(), entry);
  if (!id)
    miamiDefinitions.push({
      id: target,
      kind: 'lexical',
      labelEs: es,
      forms: [en],
      examples: [entry.example],
    });
}

const reused: [string, string, string][] = [
  ['try', 'probar comida o bebida', 'lex.u07_l01_v01'],
  ['tried', 'probado, participio de try', 'form.u07_l01.5'],
  ['food', 'comida', 'lex.u07_l01_v02'],
  ['beach', 'playa', 'lex.u07_l01_v04'],
  ['once', 'una vez', 'lex.u07_l01_v05'],
  ['ever', 'alguna vez, en preguntas', 'lex.u07_l02_v01'],
  ['never', 'nunca', 'lex.u02_l03_v04'],
  ['abroad', 'en el extranjero', 'lex.u07_l02_v02'],
  ['train', 'tren', 'lex.u07_l02_v03'],
  ['by train', 'en tren', 'lex.u06_l02_v06'],
  ['museum', 'museo', 'lex.u07_l02_v05'],
  ['before', 'antes', 'lex.u07_l02_v06'],
  ['travel', 'viajar', 'lex.u06_l01_v02'],
  ['traveled', 'viajado, participio de travel', 'form.u07_l02.1'],
  ['yet', 'ya en preguntas y todavía en negativas', 'published.miami.card-1.word-3'],
  ['pack', 'preparar, empacar', 'lex.u07_l03_v02'],
  ['packed', 'preparado, participio de pack', 'form.u07_l03.1'],
  ['bag', 'bolso, bolsa', 'lex.u06_l03_v02'],
  ['suitcase', 'maleta', 'lex.u07_l03_v04'],
  ['ticket', 'boleto', 'lex.u06_l01_v04'],
  ['tickets', 'boletos', 'form.u06_l01.4'],
  ['passport', 'pasaporte', 'lex.u07_l03_v06'],
  ['airport', 'aeropuerto', 'lex.u07_l03_v07'],
  ['last year', 'el año pasado', 'lex.u07_l04_v01'],
  ['trip', 'viaje', 'lex.u06_l04_v01'],
  ['first time', 'primera vez', 'lex.u07_l04_v03'],
  ['photo', 'foto', 'lex.u07_l04_v04'],
  ['restaurant', 'restaurante', 'lex.u07_l04_v06'],
  ['take', 'tomar un medio de transporte', 'lex.u04_l03_v06'],
  ['took', 'tomó, pasado de take', 'form.u04_l03.4'],
  ['took a photo', 'tomó una foto', 'form.u07_l04.4'],
  ['buy', 'comprar', 'lex.u04_l03_v02'],
  ['bought', 'comprado, participio de buy', 'form.u07_l03.2'],
  ['bring', 'traer', 'published.miami.card-1.word-5'],
  ['brought', 'trajo o traído, de bring', 'published.miami.card-1.word-5'],
  ['already', 'ya, antes de ahora', 'published.miami.card-1.word-1'],
  ['just', 'acabar de, hace muy poco', 'published.miami.card-1.word-2'],
  ['blanket', 'manta', 'published.miami.card-1.word-6'],
  ['go', 'ir', 'lex.u04_l03_v01'],
  ['went', 'fui, fue; pasado de go', 'form.u04_l03.1'],
  ['market', 'mercado', 'lex.u04_l03_v03'],
  ['last weekend', 'el fin de semana pasado', 'lex.u04_l04_v02'],
  ['yesterday', 'ayer', 'lex.u04_l01_v01'],
  ['ready', 'listo, lista', 'lex.u04_l01_v06'],
  ['have', 'auxiliar con I, you, we y they', 'form.u07_l01.1'],
  ['has', 'auxiliar con he, she e it', 'form.u07_l01.2'],
  ['been', 'estado, participio de be', 'form.u07_l01.3'],
  ['been to', 'haber visitado un lugar, con have o has', 'form.u07_l01.4'],
  ['be', 'ser o estar, en forma base', 'form.u06_l04.3'],
  ['was', 'era, estaba, estuvo', 'form.u04_l01.1'],
  ['were', 'eras, estaban, estuvieron', 'form.u04_l01.2'],
  ["I've", 'I have en forma corta', 'form.u07_l01.7'],
  ["haven't", 'have not en forma corta', 'form.u07_l02.3'],
  ["hasn't", 'has not en forma corta', 'form.u07_l03.4'],
  ['did', 'auxiliar de pregunta en pasado', 'form.u04_l04.1'],
  ['when', 'cuándo', 'lex.u06_l02_v01'],
  ['where', 'dónde', 'lex.u01_l04_v03'],
  ['will', 'auxiliar de futuro, promesa u ofrecimiento', 'form.u06_l03.1'],
  ["I'll", 'I will en forma corta', 'form.u06_l03.2'],
  ['going to', 'ir a hacer algo', 'form.u06_l01.1'],
  ['plan', 'plan', 'lex.u06_l01_v06'],
  ['meet', 'encontrarse o conocer a alguien', 'lex.u06_l02_v02'],
  ['water', 'agua', 'lex.u02_l01_v06'],
  ['coffee', 'café', 'lex.u03_l01_v02'],
  ['park', 'parque', 'home.park'],
  ['phone', 'teléfono', 'lex.u01_l03_v02'],
  ['near', 'cerca de', 'lex.u03_l04_v05'],
  ['later', 'más tarde', 'lex.u06_l03_v05'],
  ['bus', 'autobús', 'lex.u04_l03_v05'],
  ['here', 'aquí', 'lex.u03_l04_v06'],
  ['still', 'todavía', 'form.u07_l03.6'],
  ['are', 'forma de be con you, we y they', 'form.u06_l02.4'],
  ['is', 'forma de be con una persona o cosa', 'form.u06_l01.9'],
  ['your', 'tu, de la persona con la que hablas', 'form.u06_l02.7'],
  ['now', 'ahora', 'lex.u05_l01_v01'],
  ['from', 'de, para indicar el origen', 'lex.u01_l04_v04'],
  ['I', 'yo', 'lex.u01_l01_v04'],
  ['you', 'tú, usted o ustedes', 'lex.u01_l01_v05'],
  ['my', 'mi', 'lex.u01_l01_v06'],
  ['she', 'ella', 'form.u02_l02.12'],
  ['he', 'él', 'form.u02_l02.13'],
  ['we', 'nosotros o nosotras', 'form.u06_l01.2'],
  ['they', 'ellos o ellas', 'form.u01_l03.2'],
  ['it', 'pronombre para algo ya identificado', 'form.u01_l03.1'],
  ['her', 'su, de ella', 'form.u07_l03.5'],
  ['this', 'este, esta', 'form.u07_l01.6'],
  ['a', 'un o una', 'form.u04_l04.11'],
  ['the', 'el, la, los o las', 'form.u02_l03.1'],
  ['and', 'y', 'form.u01_l03.3'],
  ['to', 'a, hacia', 'form.u04_l03.5'],
  ['by', 'en, para indicar un medio de transporte', 'form.u07_l02.2'],
  ['on', 'en, sobre', 'form.u05_l02.5'],
  ['at', 'en un punto o momento', 'form.u07_l04.10'],
  ['in', 'en, dentro de', 'form.u02_l01.1'],
  ['not', 'no, para negar con un auxiliar', 'form.u07_l03.10'],
  ['no', 'no, como respuesta breve', 'form.u07_l02.10'],
  ['yes', 'sí, como respuesta breve', 'form.u07_l02.12'],
];
for (const [en, es, id] of reused) word(en, es, id);
miamiDefinitions.push(
  {
    id: 'published.miami.card-1.word-1',
    kind: 'lexical',
    labelEs: 'already',
    forms: ['already'],
    examples: [{ en: 'I have already bought the food.', es: 'Ya compré la comida.' }],
  },
  {
    id: 'published.miami.card-1.word-2',
    kind: 'lexical',
    labelEs: 'just',
    forms: ['just'],
    examples: [{ en: 'I have just packed the water.', es: 'Acabo de guardar el agua.' }],
  },
  {
    id: 'published.miami.card-1.word-3',
    kind: 'lexical',
    labelEs: 'yet',
    forms: ['yet'],
    examples: [{ en: "I haven't packed the bag yet.", es: 'Todavía no he preparado el bolso.' }],
  },
  {
    id: 'published.miami.card-1.word-5',
    kind: 'lexical',
    labelEs: 'bring → brought → brought',
    forms: ['bring', 'brought'],
    examples: [{ en: 'Have you brought the blanket?', es: '¿Trajiste la manta?' }],
  },
  {
    id: 'published.miami.card-1.word-6',
    kind: 'lexical',
    labelEs: 'blanket',
    forms: ['blanket'],
    examples: [{ en: 'I will bring the blanket.', es: 'Yo traigo la manta.' }],
  },
);
const previous = [
  ...cartagenaLearningDefinitions,
  ...lisbonDefinitions,
  ...salvadorDefinitions,
  ...cuscoDefinitions,
];
const priorWords: [string, string, string][] = [
  ["let's", 'propone hacer algo juntos', 'lex.scheduling.lets'],
  ['instead', 'en su lugar', 'lex.scheduling.instead'],
  ["we're", 'we are en forma corta', 'lex.salvador.we-are'],
  ['leave', 'salir de un lugar', 'lex.cusco.leave'],
  ['check', 'revisar, comprobar', 'lex.scheduling.check'],
  ['library', 'biblioteca', 'published.chile.card-1.word-4'],
  ['need', 'necesitar', 'lex.quantity.need'],
  ['but', 'pero', 'lex.salvador.but'],
  ['of', 'de, para indicar relación', 'lex.scheduling.of'],
];
for (const [en, es, id] of priorWords) {
  word(en, es, id);
  miamiDefinitions.push(previous.find((definition) => definition.id === id)!);
}
miamiDefinitions.push(previous.find(({ id }) => id === miamiForms.lets.id)!);

const chapterWords: [string, string, string?, string?][] = [
  ['taken', 'tomado, participio de take', 'She has taken the train.', 'Ella ha tomado el tren.'],
  ['visited', 'visitado, participio de visit', "I've visited the museum.", 'He visitado el museo.'],
  ['take a photo', 'tomar una foto', 'Did you take a photo?', '¿Tomaste una foto?'],
  [
    'taken a photo',
    'tomado una foto',
    'Have you ever taken a photo?',
    '¿Alguna vez has tomado una foto?',
  ],
  ['last April', 'en abril pasado'],
  ['last May', 'en mayo pasado'],
  ['last June', 'en junio pasado'],
  ['last July', 'en julio pasado'],
  ['last month', 'el mes pasado'],
  ['last Saturday', 'el sábado pasado'],
  ['last Sunday', 'el domingo pasado'],
  ['Cuban coffee', 'café cubano'],
  ['postcard', 'tarjeta postal'],
  ['group', 'grupo'],
  ['outings', 'salidas en grupo'],
  ['outing', 'salida en grupo'],
  ['club', 'club'],
  ['picnic', 'día de campo'],
  ['picnic blanket', 'manta para el día de campo'],
  ['list', 'lista'],
  ['checklist', 'lista de verificación'],
  ['folder', 'carpeta'],
  ['travel folder', 'carpeta de viaje'],
  ['passports', 'pasaportes'],
  ['bags', 'bolsos'],
  ['print', 'imprimir'],
  ['printed', 'impreso, participio de print'],
  ['check', 'revisar, comprobar'],
  ['checked', 'revisado, participio de check'],
  ['save', 'guardar'],
  ['saved', 'guardado, participio de save'],
  ['valid', 'válido'],
  ['mobile', 'en el teléfono, digital'],
  ['optional', 'opcional'],
  ['here', 'aquí'],
  ['there', 'allí'],
  ['done', 'hecho, terminado'],
  ['still', 'todavía'],
  ['but', 'pero'],
  ['of', 'de, para indicar relación'],
  ['with', 'con'],
  ['his', 'su, de él'],
  ['their', 'su, de ellos'],
  ['our', 'nuestro'],
  ['that', 'ese, esa'],
  ['them', 'los, las; cosas ya mencionadas'],
  ['which', 'cuál o cuáles'],
  ['yet to come', 'todavía faltante'],
  ["we've", 'we have en forma corta'],
  ["she's", 'she has en forma corta antes de un participio'],
  ["he's", 'he has en forma corta antes de un participio'],
  ["it's", 'it is, forma corta'],
  ['have got', 'tener, en conversación'],
  ['have packed', 'he preparado'],
  ['was there', 'estuve allí'],
  ['when did', 'cuándo, para una pregunta en pasado'],
  ['brought a blanket', 'trajo o ha traído una manta'],
  ['warm', 'cálido'],
  ['by the station', 'junto a la estación'],
  ['checked in', 'se registró'],
  ['station', 'estación'],
  ['library', 'biblioteca'],
  ['sandwiches', 'sándwiches'],
  ['snacks', 'refrigerios'],
  ['map', 'mapa'],
  ['guide', 'guía'],
  ['bus', 'autobús'],
  ['music', 'música'],
  ['visited the museum', 'visitó el museo'],
  ['taken the train', 'tomado el tren'],
  ['took the train', 'tomó el tren'],
  ['ask', 'preguntar o pedir'],
  ['show', 'mostrar'],
  ['share', 'compartir'],
  ['story', 'relato'],
  ['start', 'empezar'],
  ['everything', 'todo'],
  ['bay', 'bahía'],
  ['June', 'junio'],
  ['May', 'mayo'],
  ['last', 'pasado, con una expresión de tiempo'],
  ['for', 'para indicar el propósito'],
];
for (const [en, es, example, translation] of chapterWords)
  if (!miamiWords.has(en.toLowerCase()))
    word(en, es, undefined, example && translation ? [example, translation] : undefined);

const tokenize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .match(/[\p{L}]+(?:'[\p{L}]+)*/gu) ?? [];

export function miamiRefs(...entries: (Ref | undefined)[]) {
  return [
    ...new Map(
      entries
        .filter((ref): ref is Ref => !!ref)
        .map((ref) => [`${ref.id}:${ref.form?.toLowerCase().replace(/[’‘]/g, "'") ?? ''}`, ref]),
    ).values(),
  ];
}
export function miamiReferencesFor(phrases: readonly string[]) {
  const lines = phrases.map((text) => ` ${tokenize(text).join(' ')} `);
  return miamiRefs(
    ...[...miamiWords.values()].flatMap(({ term, teaches }) =>
      lines.some((line) => line.includes(` ${tokenize(term).join(' ')} `)) ? (teaches ?? []) : [],
    ),
  );
}

export function miamiTeaching(
  id: string,
  lessonId: string,
  title: string,
  text: string,
  terms: readonly string[],
  examples: [string, string][],
  rules: readonly Ref[],
  focus = terms,
): Extract<TravelStep, { type: 'teach' }> {
  const vocabulary = [...new Set([...terms, ...focus])].map((term) => {
    const entry = miamiWords.get(term.toLowerCase());
    if (!entry) throw new Error(`Unknown Miami teaching term: ${term}`);
    return entry;
  });
  const focused = new Set(focus.map((term) => term.toLowerCase()));
  const support = vocabulary.filter(({ term }) => !focused.has(term.toLowerCase()));
  const supportText = support.map(({ term, meaning }) => `${term} (${meaning})`).join(' · ');
  return {
    id: `miami-teach-${id}`,
    type: 'teach',
    title,
    text: supportText ? `${text}\n\nPalabras y formas de apoyo\n${supportText}` : text,
    vocabularyTerms: vocabulary
      .filter(({ term }) => focused.has(term.toLowerCase()))
      .map(({ term }) => term),
    examples: examples.map(([en, es]) => ({ en, es })),
    instruction: {
      lessonId,
      stage: 'both',
      references: miamiRefs(
        ...rules,
        ...support.flatMap(({ teaches }) => teaches ?? []),
        ...miamiReferencesFor(examples.map(([en]) => en)),
      ),
    },
  };
}

export function miamiVocabularyForSteps(steps: readonly TravelStep[]) {
  const terms = new Set(
    steps.flatMap((step) =>
      step.type === 'teach'
        ? [
            ...(step.vocabularyTerms ?? []),
            ...(step.instruction?.references?.flatMap(({ form }) => (form ? [form] : [])) ?? []),
          ].map((term) => term.toLowerCase())
        : [],
    ),
  );
  return [...miamiWords.values()].filter(({ term }) => terms.has(term.toLowerCase()));
}

const f = miamiForms;
const o = miamiObjectives;
const basics = ['I', 'you', 'she', 'he', 'we', 'it', 'a', 'the', 'to', 'at'];
const auxiliaries = ['have', 'has', "I've", "haven't", "hasn't", 'not'];
const experienceWords = [
  'try',
  'tried',
  'food',
  'once',
  'never',
  'be',
  'was',
  'were',
  'been',
  'been to',
  'abroad',
  'beach',
  'photo',
  'take',
  'took',
  'taken',
  'Cuban coffee',
  'coffee',
  'museum',
  'train',
  'taken the train',
  'this',
  'that',
  "she's",
];
const inquiryWords = [
  'ever',
  'before',
  'airport',
  'by train',
  'by',
  'traveled',
  'yes',
  'no',
  'taken a photo',
  'did',
  'library',
  'her',
  'his',
  "let's",
  'ask',
  'show',
  'share',
  'story',
];
const datedWords = [
  'when',
  'where',
  'did',
  'when did',
  'last year',
  'last April',
  'last May',
  'last June',
  'last July',
  'last month',
  'last weekend',
  'last Saturday',
  'last Sunday',
  'yesterday',
  'first time',
  'near',
  'park',
  'library',
  'there',
  'bus',
  'bay',
  'May',
  'June',
  'last',
  'airport',
  'before',
  'of',
  'went',
  'go',
  'take a photo',
  'taken a photo',
  'took a photo',
  'took the train',
];
const prepWords = [
  'already',
  'just',
  'yet',
  'pack',
  'packed',
  'bag',
  'bags',
  'buy',
  'bought',
  'bring',
  'brought',
  'passport',
  'passports',
  'ticket',
  'tickets',
  'mobile',
  'valid',
  'suitcase',
  'print',
  'printed',
  'phone',
  'check',
  'checked',
  'save',
  'saved',
  'ready',
  'folder',
  'travel folder',
  'will',
  "I'll",
  'water',
  'blanket',
  'sandwiches',
  'map',
  'optional',
  'here',
  'still',
  'are',
  'is',
  'everything',
  'need',
  'leave',
  'instead',
  'now',
  'go',
  'travel',
  'my',
  'your',
  'they',
  'her',
  'his',
  'them',
  'on',
  'but',
  'and',
  'ever',
  'never',
  "we've",
];

export const teachMiamiRecall = miamiTeaching(
  'recall',
  'u07_l01',
  'De Lisboa a Miami',
  'Recuerda el pasado de Cusco y el compromiso de Lisboa. Cambia go por went para decir cuándo ocurrió. Con did en una pregunta, vuelve a go. Para un plan acordado usa be going to. Para ofrecerte, usa will y el verbo base. Puedes practicar con el modelo de voz o seguir al encuentro.',
  [
    'postcard',
    'group',
    'outing',
    'meet',
    'plan',
    'go',
    'went',
    'market',
    'last weekend',
    'did',
    'going to',
    'will',
    "I'll",
  ],
  [
    ['I went to the market last weekend.', 'Fui al mercado el fin de semana pasado.'],
    ['Did you go to the market?', '¿Fuiste al mercado?'],
    [
      "We're going to meet at the museum. I'll bring the postcard.",
      'Nos vamos a reunir en el museo. Yo traigo la postal.',
    ],
  ],
  [f.pastQuestion, f.pastVerbs, f.proposal, f.will, f.willGrammar],
  ['postcard', 'group', 'outing'],
);

export const teachMiamiExperiences = miamiTeaching(
  'experiences',
  'u07_l01',
  'Contar una experiencia',
  'Sin dar una fecha, usa have con I, you, we y they. Con he, she, it o una persona, usa has. Después pon el participio: try–tried–tried, take–took–taken. Be tiene pasado was o were y participio been. Have been to se usa para decir que visitaste un lugar. Once significa una vez. Never va antes del participio y ya expresa negación.',
  [...basics, ...auxiliaries, ...experienceWords],
  [
    [
      "I've been to a museum once. She has been abroad.",
      'He visitado un museo una vez. Ella ha estado en el extranjero.',
    ],
    [
      'Kim has taken a photo. Nico has tried Cuban coffee.',
      'Kim ha tomado una foto. Nico ha probado café cubano.',
    ],
    [
      'I have never been to that beach. I have not tried the food.',
      'Nunca he visitado esa playa. No he probado la comida.',
    ],
    [
      'I was at the beach yesterday. We were there once before.',
      'Estuve en la playa ayer. Estuvimos allí una vez antes.',
    ],
  ],
  [o.ever, f.experiences, f.experienceGrammar],
  ['try', 'tried', 'once', 'never', 'been to', 'taken'],
);

function teachInquiry(id: string) {
  return miamiTeaching(
    id,
    'u07_l02',
    'Preguntar por la experiencia',
    'Empieza con Have o Has, sigue con el sujeto y pon ever antes del participio. Have you ever pregunta si ocurrió alguna vez. Responde Yes, I have o No, I haven’t. También puedes dar el dato completo. Una respuesta corta por sí sola no indica cuál fue la experiencia.',
    [...basics, ...auxiliaries, ...experienceWords, ...inquiryWords],
    [
      ['Have you ever been abroad? Yes, I have.', '¿Alguna vez has estado en el extranjero? Sí.'],
      ["Has she ever taken the train? No, she hasn't.", '¿Alguna vez ha tomado el tren? No.'],
      ['Have you ever traveled by train?', '¿Alguna vez has viajado en tren?'],
      [
        "Have you ever been to this museum? I haven't been here before.",
        '¿Alguna vez has visitado este museo? No he estado aquí antes.',
      ],
      ["Let's ask her to share a story.", 'Pidámosle que comparta un relato.'],
    ],
    [
      o.ever,
      f.experiences,
      f.experienceGrammar,
      f.ever,
      f.questionGrammar,
      f.experienceAnswer,
      f.lets,
    ],
    ['ever', 'abroad', 'museum', 'train', 'airport', 'before'],
  );
}
export const teachMiamiEver = teachInquiry('ever');

export const teachMiamiDated = miamiTeaching(
  'dated',
  'u07_l04',
  'De la experiencia a un momento concreto',
  'Para abrir el tema usa Have you ever + participio. Si preguntas cuándo o dónde ocurrió, usa When o Where + did + sujeto + verbo base. En la respuesta usa pasado simple si el momento terminó: last year, last May o yesterday. No mezcles have taken con last May. Taken es participio. Took es el pasado de take.',
  [...basics, ...auxiliaries, ...experienceWords, ...datedWords],
  [
    [
      'Have you ever taken a photo at the museum? When did you take that photo?',
      '¿Alguna vez has tomado una foto en el museo? ¿Cuándo tomaste esa foto?',
    ],
    [
      'I took it at the library last year. It was my first time there.',
      'La tomé en la biblioteca el año pasado. Fue mi primera vez allí.',
    ],
    [
      'She took the train last July. I took a photo at the park last April.',
      'Ella tomó el tren en julio pasado. Tomé una foto en el parque en abril pasado.',
    ],
    [
      'I have been to the park. I went there last weekend.',
      'He visitado el parque. Fui allí el fin de semana pasado.',
    ],
  ],
  [
    o.ever,
    o.dated,
    f.experiences,
    f.experienceGrammar,
    f.ever,
    f.questionGrammar,
    f.dated,
    f.dateContrast,
    f.pastQuestion,
    f.pastVerbs,
  ],
  ['photo', 'first time', 'last year', 'took', 'last May', 'last June'],
);

export const teachMiamiReady = miamiTeaching(
  'ready',
  'u07_l03',
  'Antes de salir, revisa el estado',
  'Already dice que ya ocurrió. Just indica que acaba de ocurrir. Ambos suelen ir antes del participio. Yet suele ir al final de preguntas y negativas. Have you checked? solo pregunta. Haven’t checked yet indica pendiente. I’ll check promete hacerlo. La promesa no confirma una acción que ya ocurrió. En esta salida los boletos válidos en el teléfono sirven y no es obligatorio imprimirlos.',
  [...basics, ...auxiliaries, ...prepWords, 'food'],
  [
    [
      "He's already bought the food. She's just packed the water.",
      'Él ya compró la comida. Ella acaba de guardar el agua.',
    ],
    ['Have you checked the passports yet?', '¿Ya revisaste los pasaportes?'],
    [
      "I haven't printed the tickets yet, but I've saved them on my phone.",
      'Todavía no he impreso los boletos, pero ya los guardé en mi teléfono.',
    ],
    [
      "I'll bring the travel folder. I have not brought it yet.",
      'Yo traigo la carpeta de viaje. Todavía no la he traído.',
    ],
    [
      'Buy, bought, bought. Bring, brought, brought. Pack, packed, packed.',
      'Comprar, compró, comprado. Traer, trajo, traído. Empacar, empacó, empacado.',
    ],
    [
      "Kim hasn't saved the map yet. It is still on her phone.",
      'Kim todavía no ha guardado el mapa. Sigue en su teléfono.',
    ],
  ],
  [o.ready, f.ready, f.readyGrammar, f.readyNegative, f.will, f.willGrammar],
  ['already', 'just', 'yet', 'pack', 'passport', 'ticket', 'travel folder', 'brought'],
);

export const teachMiamiTransfer = miamiTeaching(
  'transfer',
  'u07_l03',
  'Un club prepara un día de campo',
  'Una manta y un bolso son cosas distintas. Reutiliza lo aprendido para averiguar una experiencia, preguntar cuándo pasó y aclarar quién hará la tarea pendiente. El club tiene su propia lista y sus propios datos. Puedes pedir ayuda desde la escena.',
  [
    ...basics,
    ...auxiliaries,
    'ever',
    'bring',
    'brought',
    'blanket',
    'brought a blanket',
    'picnic',
    'club',
    'did',
    'when',
    'when did',
    'last April',
    'food',
    'yet',
    'packed',
    'bought',
    'water',
    'will',
    'ready',
    'are',
    'for',
    'already',
    'just',
  ],
  [
    ['Have you ever traveled by train?', '¿Alguna vez has viajado en tren?'],
    ['When did you go to the beach?', '¿Cuándo fuiste a la playa?'],
    ['Have you checked the map yet?', '¿Ya revisaste el mapa?'],
  ],
  [
    o.ever,
    o.dated,
    o.ready,
    f.experiences,
    f.experienceGrammar,
    f.ever,
    f.questionGrammar,
    f.experienceAnswer,
    f.dated,
    f.dateContrast,
    f.pastQuestion,
    f.ready,
    f.readyGrammar,
    f.readyNegative,
    f.will,
    f.willGrammar,
  ],
  ['club', 'picnic', 'blanket', 'water', 'food'],
);
