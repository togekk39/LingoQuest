import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { cuscoDefinitions, p as cuscoPatterns } from './cusco-lessons';
import { grammar, studyPattern } from './mexico-prerequisites';

type Ref = PrerequisiteReference;
type Teach = Extract<TravelStep, { type: 'teach' }>;

export const miamiLessonIds = {
  ever: 'u07_l01',
  question: 'u07_l02',
  ready: 'u07_l03',
  whenPast: 'u07_l04',
} as const;

export const miamiObjectiveIds = {
  ever: 'lq-miami-experiences.ever',
  question: 'lq-miami-experiences.ever',
  ready: 'lq-miami-experiences.ready',
  whenPast: 'lq-miami-experiences.when-past',
} as const;

export const miamiFormalDefinitions: RpgFormalDefinition[] = [];
const line = ([en, es]: [string, string]) => ({ en, es });

miamiFormalDefinitions.push({
  id: 'grammar.mia_preparation_status',
  kind: 'grammar',
  labelEs: 'Preparativos listos, recién hechos y pendientes',
  forms: [],
  examples: [
    line(["I've already packed my suitcase.", 'Ya preparé mi maleta.']),
    line(["I've just bought the ticket.", 'Acabo de comprar el boleto.']),
    line(["I haven't brought my passport yet.", 'Todavía no he traído mi pasaporte.']),
  ],
});

function pattern(id: string, form: string, example: [string, string]): Ref {
  miamiFormalDefinitions.push({
    id,
    kind: 'pattern',
    labelEs: form,
    forms: [form],
    examples: [line(example)],
  });
  return { id, form };
}

const whenDid = cuscoPatterns.wh;
miamiFormalDefinitions.push(cuscoDefinitions.find(({ id }) => id === whenDid.id)!);

export const miamiForms = {
  ever: grammar('grammar.perfect_experiences'),
  experience: studyPattern('u07_l01', 'experience'),
  question: studyPattern('u07_l02', 'experience'),
  shortReply: studyPattern('u07_l02', 'reply'),
  perfectQuestion: grammar('grammar.perfect_questions'),
  whenPast: grammar('grammar.past_vs_perfect'),
  dated: studyPattern('u07_l04', 'dated'),
  did: grammar('grammar.did'),
  whenDid,
  ready: grammar('grammar.mia_preparation_status'),
  yet: grammar('grammar.perfect_yet'),
  readyUpdate: pattern(
    'pattern.miami.ready-update',
    'sujeto + have / has + already / just + participio',
    ["I've just bought the ticket.", 'Acabo de comprar el boleto.'],
  ),
  readyQuestion: pattern(
    'pattern.miami.ready-question',
    'Have / Has + sujeto + participio + yet?',
    ['Have you printed the tickets yet?', '¿Ya imprimiste los boletos?'],
  ),
  negative: studyPattern('u07_l03', 'negative'),
  will: grammar('grammar.will'),
  offer: studyPattern('u06_l03', 'offer'),
} satisfies Record<string, Ref>;

export function miamiReferences(...entries: (Ref | undefined)[]): Ref[] {
  return [
    ...new Map(
      entries.filter((ref): ref is Ref => !!ref).map((ref) => [`${ref.id}:${ref.form ?? ''}`, ref]),
    ).values(),
  ];
}

const vocabulary = new Map<string, TravelVocabulary>();
const key = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'");

function words(id: string, labelEs: string, forms: string[], existing = false) {
  if (!existing) {
    miamiFormalDefinitions.push({
      id,
      kind: 'lexical',
      labelEs,
      forms,
      examples: [{ en: forms[0], es: labelEs }],
    });
  }
  for (const en of forms) {
    vocabulary.set(key(en), {
      term: en,
      meaning: labelEs,
      kind: 'Inglés',
      explanation: labelEs,
      example: { en, es: labelEs },
      teaches: [{ id, form: en }],
    });
  }
}

const historicalWords: [id: string, meaning: string, forms: string[], labelEs: string][] = [
  ['published.miami.card-1.word-1', 'ya', ['already'], 'already'],
  ['published.miami.card-1.word-2', 'acabar de', ['just'], 'just'],
  ['published.miami.card-1.word-4', 'comprar', ['buy', 'bought'], 'buy → bought → bought'],
  ['published.miami.card-1.word-5', 'traer', ['bring', 'brought'], 'bring → brought → brought'],
  ['published.miami.card-1.word-6', 'manta', ['blanket'], 'blanket'],
];
for (const [id, meaning, forms, labelEs] of historicalWords) {
  words(id, meaning, forms, true);
  miamiFormalDefinitions.push({
    id,
    kind: 'lexical',
    labelEs,
    forms,
    examples: [{ en: forms[0], es: meaning }],
  });
}

const existing: [string, string, string][] = [
  ['I', 'yo', 'lex.u01_l01_v04'],
  ['you', 'tú; usted; ustedes', 'lex.u01_l01_v05'],
  ['he', 'él', 'form.u01_l02.1'],
  ['she', 'ella', 'form.u01_l02.2'],
  ['they', 'ellos; ellas', 'form.u01_l03.2'],
  ['we', 'nosotros; nosotras', 'form.u06_l01.2'],
  ['it', 'pronombre para una cosa ya identificada', 'form.u01_l03.1'],
  ['a', 'un; una', 'form.u01_l02.4'],
  ['the', 'el; la; los; las', 'form.u02_l03.1'],
  ['my', 'mi', 'lex.u01_l01_v06'],
  ['your', 'tu; tus', 'form.u01_l04.5'],
  ['and', 'y', 'form.u01_l03.3'],
  ['at', 'en (un lugar)', 'form.u08_l02.3'],
  ['on', 'en; sobre', 'lex.u08_l02_v08'],
  ['to', 'a; hacia un destino', 'form.u04_l03.5'],
  ['not', 'negación después de un auxiliar', 'form.u07_l03.10'],
  ['yes', 'sí', 'lex.u01_l04_v05'],
  ['no', 'no', 'lex.u01_l04_v06'],
  ['this', 'este; esta', 'form.u07_l01.6'],
  ['are', 'somos o estamos, según el contexto', 'form.u01_l03.6'],
  ['is', 'es o está, según el contexto', 'form.u01_l03.5'],
  ['was', 'era, estaba o estuvo', 'form.u04_l01.1'],
  ['be', 'ser; estar', 'form.u06_l04.3'],
  ['did', 'auxiliar de pregunta en pasado', 'form.u04_l04.1'],
  ['have', 'auxiliar con I, you, we o they', 'form.u07_l02.7'],
  ['has', 'auxiliar con he, she o it', 'form.u07_l02.8'],
  ["I've", 'I have, forma corta', 'form.u07_l01.7'],
  ["haven't", 'have not, forma corta', 'form.u07_l03.3'],
  ["hasn't", 'has not, forma corta', 'form.u07_l03.4'],
  ['been', 'participio de be: estado', 'form.u07_l01.3'],
  ['been to', 'haber estado en un lugar, con have o has', 'form.u07_l01.4'],
  ['try', 'probar (comida)', 'lex.u07_l01_v01'],
  ['tried', 'probado (participio de try)', 'form.u07_l01.5'],
  ['food', 'comida', 'lex.u07_l01_v02'],
  ['once', 'una vez', 'lex.u07_l01_v05'],
  ['never', 'nunca', 'lex.u02_l03_v04'],
  ['ever', 'alguna vez en preguntas', 'lex.u07_l02_v01'],
  ['abroad', 'en el extranjero', 'lex.u07_l02_v02'],
  ['beach', 'playa', 'lex.u07_l01_v04'],
  ['museum', 'museo', 'lex.u07_l02_v05'],
  ['market', 'mercado', 'lex.u04_l03_v03'],
  ['her', 'su, de ella', 'form.u07_l03.5'],
  ['here', 'aquí', 'form.u07_l03.14'],
  ['when', 'cuándo', 'lex.u06_l02_v01'],
  ['where', 'dónde', 'lex.u01_l04_v03'],
  ['go', 'ir', 'lex.u04_l03_v01'],
  ['went', 'fui; fue', 'form.u04_l03.1'],
  ['photo', 'foto', 'lex.u07_l04_v04'],
  ['took a photo', 'tomé una foto', 'form.u07_l04.4'],
  ['first time', 'primera vez', 'lex.u07_l04_v03'],
  ['last year', 'el año pasado', 'lex.u07_l04_v01'],
  ['yesterday', 'ayer', 'lex.u04_l01_v01'],
  ['pack', 'preparar el equipaje; empacar', 'lex.u07_l03_v02'],
  ['packed', 'empacado', 'form.u07_l03.1'],
  ['suitcase', 'maleta', 'lex.u07_l03_v04'],
  ['passport', 'pasaporte', 'lex.u07_l03_v06'],
  ['bag', 'bolso; bolsa', 'lex.u06_l03_v02'],
  ['phone', 'teléfono', 'lex.u01_l03_v02'],
  ['water', 'agua', 'lex.u02_l01_v06'],
  ['ticket', 'boleto', 'lex.u06_l01_v04'],
  ['will', 'auxiliar para un ofrecimiento o compromiso', 'form.u06_l03.1'],
  ["I'll", 'I will, forma corta', 'form.u06_l03.2'],
  ["we're", 'we are, forma corta', 'form.u06_l01.3'],
  ['meet', 'encontrarse', 'lex.u06_l02_v02'],
  ['tomorrow', 'mañana', 'lex.u06_l01_v01'],
];
for (const [en, es, id] of existing) words(id, es, [en], true);
const additional: [string, string, string[]][] = [
  ['lex.miami.take-picture', 'tomar una foto', ['take', 'took', 'taken']],
  ['lex.miami.photos', 'fotos (plural de photo)', ['photos']],
  ['lex.miami.kayaking', 'hacer kayak', ['kayaking']],
  ['lex.miami.try-activity', 'probar una actividad', ['try kayaking', 'tried kayaking']],
  ['lex.miami.yet-question', 'ya, en una pregunta de avance', ['yet']],
  ['lex.miami.tickets', 'boletos (plural de ticket)', ['tickets']],
  ['lex.miami.print', 'imprimir', ['print', 'printed']],
  ['lex.miami.download', 'descargar', ['download', 'downloaded']],
  ['lex.miami.valid', 'válido; se puede usar', ['valid']],
  ['lex.miami.digital', 'digital, como un boleto en el teléfono', ['digital']],
  ['lex.miami.mango', 'mango (fruta)', ['mango']],
  ['lex.miami.picnic', 'día de campo', ['picnic']],
  ['lex.miami.last-may', 'en mayo pasado', ['last May']],
  ['lex.miami.last-june', 'en junio pasado', ['last June']],
  ['lex.miami.last-july', 'en julio pasado', ['last July']],
  ['lex.miami.our', 'nuestro; nuestros', ['our']],
  ['lex.miami.them', 'los; las, como complemento', ['them']],
  ['lex.miami.but', 'pero', ['but']],
  ['lex.scheduling.instead', 'en su lugar', ['instead']],
  ['lex.miami.ready-to-go', 'listo para salir', ['ready to go']],
  ['lex.miami.passport-pronoun', 'su, de él', ['his']],
  ['lex.miami.we-have-contraction', 'we have, forma corta', ["we've"]],
  ['lex.miami.suggest', 'hagamos una acción juntos', ["let's"]],
];
for (const [id, meaning, forms] of additional) words(id, meaning, forms);
words('lex.u07_l03_v01', 'todavía, en una negativa', ['yet'], true);
const yetNegative = vocabulary.get('yet')!;
const yetQuestion = {
  ...yetNegative,
  term: 'yet?',
  meaning: 'ya, en una pregunta de avance',
  explanation: 'En una pregunta de avance, yet significa ya y suele ir al final.',
  example: line(['Have you printed the tickets yet?', '¿Ya imprimiste los boletos?']),
  teaches: [{ id: 'lex.miami.yet-question', form: 'yet' }],
};
vocabulary.set('yet?', yetQuestion);

const tokens = (text: string) =>
  key(text)
    .normalize('NFC')
    .match(/[\p{L}]+(?:'[\p{L}]+)*/gu) ?? [];

export function miamiWordsFor(texts: readonly string[]): TravelVocabulary[] {
  const normalized = texts.map((text) => ({
    tokens: ` ${tokens(text).join(' ')} `,
    question: /\?/.test(text) || /^\s*(have|has)\b/i.test(text),
  }));
  return [...vocabulary.values()].filter(({ term }) =>
    normalized.some((source) => {
      if (term === 'yet?') return source.question && source.tokens.includes(' yet ');
      if (term === 'yet' && source.question && !/\b(?:not|haven't|hasn't)\b/.test(source.tokens))
        return false;
      if (term === 'try' || term === 'tried') {
        const onlyActivity = source.tokens.replaceAll(` ${term} kayaking `, ' ');
        return onlyActivity.includes(` ${term} `);
      }
      return source.tokens.includes(` ${tokens(term).join(' ')} `);
    }),
  );
}

export function miamiVocabularyForSteps(steps: readonly TravelStep[]): TravelVocabulary[] {
  return [
    ...new Set(
      steps.flatMap((step) => (step.type === 'teach' ? (step.vocabularyTerms ?? []) : [])),
    ),
  ].map((term) => {
    const entry = vocabulary.get(key(term));
    if (!entry) throw new Error(`Missing Miami vocabulary: ${term}`);
    return entry;
  });
}

const f = miamiForms;
const formsEver = [f.ever, f.experience, f.question, f.shortReply, f.perfectQuestion];
const formsDate = [f.whenPast, f.dated, f.did, f.whenDid];
const formsReady = [
  f.ready,
  f.yet,
  f.negative,
  f.readyUpdate,
  f.readyQuestion,
  f.will,
  f.offer,
  f.ever,
  f.perfectQuestion,
];

const experienceWords = [
  'ever',
  'never',
  'once',
  'abroad',
  'be',
  'been',
  'been to',
  'try',
  'tried',
  'photo',
  'photos',
  'try kayaking',
  'tried kayaking',
  'museum',
  'food',
];
const dateWords = [
  'last year',
  'last May',
  'last June',
  'last July',
  'first time',
  'yesterday',
  'where',
  'when',
  'market',
  'go',
  'went',
];
const preparationWords = [
  'already',
  'just',
  'yet',
  'yet?',
  'pack',
  'packed',
  'passport',
  'ticket',
  'tickets',
  'bag',
  'phone',
  'printed',
  'downloaded',
  'digital',
  'valid',
  'buy',
  'bought',
  'bring',
  'brought',
  'water',
  'blanket',
];

function teach(
  id: string,
  topic: keyof typeof miamiLessonIds,
  title: string,
  text: string,
  terms: readonly string[],
  examples: [string, string][],
  rules: Ref[],
): Teach {
  return {
    id: `miami-teach-${id}`,
    type: 'teach',
    title,
    text,
    vocabularyTerms: terms,
    examples: examples.map(line),
    instruction: {
      lessonId: miamiLessonIds[topic],
      stage: 'both',
      references: miamiReferences(
        ...rules,
        ...miamiWordsFor(examples.map(([en]) => en)).flatMap(({ teaches }) => teaches ?? []),
      ),
    },
  };
}

const experienceExamples: [string, string][] = [
  ['They have never been abroad.', 'Nunca han estado en el extranjero.'],
  ["I've tried this food once.", 'He probado esta comida una vez.'],
  ['Have you ever been to the beach?', '¿Alguna vez has estado en la playa?'],
  ["Yes, I have. No, I haven't.", 'Sí. No.'],
  ['Has she ever taken a photo?', '¿Alguna vez ha tomado una foto?'],
  [
    'I have taken photos, but I have never tried kayaking.',
    'He tomado fotos, pero nunca he hecho kayak.',
  ],
  [
    "She has been to the museum. He has not been to the museum. He hasn't been to the museum.",
    'Ella ha estado en el museo. Él no ha estado en el museo. La última oración usa una contracción.',
  ],
];
const dateExamples: [string, string][] = [
  ['Have you ever taken a photo?', '¿Alguna vez has tomado una foto?'],
  [
    'When did you take the photo? I took it last year.',
    '¿Cuándo tomaste la foto? La tomé el año pasado.',
  ],
  ['Where did you go? I went to the museum yesterday.', '¿Adónde fuiste? Fui al museo ayer.'],
  ['I took a photo at the beach last May.', 'Tomé una foto en la playa en mayo pasado.'],
  ['I tried kayaking last June.', 'Hice kayak en junio pasado.'],
  [
    'I went to the market last July. It was my first time.',
    'Fui al mercado en julio pasado. Fue mi primera vez.',
  ],
  ['When did you buy the ticket?', '¿Cuándo compraste el boleto?'],
];
const readinessExamples: [string, string][] = [
  ["I've already packed my suitcase.", 'Ya preparé mi maleta.'],
  ['I have just bought the ticket.', 'Acabo de comprar el boleto.'],
  ['Have you printed the tickets yet?', '¿Ya imprimiste los boletos?'],
  [
    "She hasn't printed them yet, but the digital tickets on her phone are valid.",
    'Todavía no los ha impreso, pero los boletos digitales en su teléfono son válidos.',
  ],
  ['Have you downloaded the tickets yet?', '¿Ya descargaste los boletos?'],
  [
    'She has not packed the bag yet. Her passport is here.',
    'Todavía no ha preparado su bolso. Su pasaporte está aquí.',
  ],
  [
    "I'll bring the water instead, and you will pack the food.",
    'Yo llevaré el agua y tú empacarás la comida.',
  ],
  ["We're ready to go.", 'Ya estamos listos para salir.'],
  [
    "Did you bring your passport? We haven't brought his passport yet.",
    '¿Trajiste tu pasaporte? Todavía no hemos traído su pasaporte.',
  ],
];
const introText =
  'En Cusco usaste did para preguntar por un hecho pasado. En Lisboa propusiste un plan con Let’s y ofreciste ayuda con will. Una promesa indica lo que harás más adelante. Usa esos recuerdos para conocer al grupo.';
const experienceText =
  'Usa have con I, you, we y they; usa has con he, she, it o un nombre. Después va el participio. En preguntas, pon Have o Has delante del sujeto y ever antes del participio. Never indica ninguna vez y ya expresa negación. Once significa una vez. Responde brevemente con Yes, I have o No, I haven’t. Be → was/were → been. Have been to indica que has visitado un lugar. Go → went es otra forma.';
const pastText =
  'Have you ever taken…? abre el tema sin una fecha. When did you take…? pide un dato de un hecho terminado. Después de did usa take. En una afirmación usa took con el tiempo terminado. Take → took → taken. Buy → bought → bought. Try → tried → tried: cambia la y por i antes de -ed.';
const readyText =
  'Already indica que algo ya está hecho; just, que acaba de quedar listo. Los dos suelen ir entre have/has y el participio. Yet suele ir al final: en preguntas significa ya; en negativas significa todavía. Las preguntas, las negativas y los compromisos con will no marcan un preparativo como terminado. Bring → brought → brought. Pack → packed → packed. Print → printed → printed. Download → downloaded → downloaded.';

export const miamiTeaching = {
  intro: [
    teach(
      'recall',
      'ever',
      'Qué traes de Cusco y Lisboa',
      introText,
      ['went', 'market', 'meet', 'tomorrow', "let's", 'will'],
      [
        ['Did you go to the market?', '¿Fuiste al mercado?'],
        ["Let's meet tomorrow. I'll bring the photo.", 'Reunámonos mañana. Yo traeré la foto.'],
      ],
      [f.did, f.will, f.offer],
    ),
    teach(
      'introduce-experience',
      'ever',
      'Una experiencia para compartir',
      'Antes de contar cuándo pasó algo, pregunta si la persona lo ha hecho alguna vez. El participio es la forma que acompaña a have o has.',
      ['ever', 'once', 'photo', 'been', 'abroad'],
      [
        ['Have you ever been abroad?', '¿Alguna vez has estado en el extranjero?'],
        ['I have taken a photo.', 'He tomado una foto.'],
      ],
      formsEver,
    ),
  ],
  ever: [
    teach(
      'experience',
      'ever',
      'Experiencias sin fecha',
      experienceText,
      experienceWords,
      experienceExamples,
      formsEver,
    ),
    teach(
      'ask-experience',
      'question',
      'Pregunta y responde',
      'Cambia de interlocutor para comprobar quién ha hecho cada actividad. El orden es Have/Has + sujeto + ever + participio. El participio de take es taken y el de try es tried.',
      ['take', 'taken', 'yes', 'no'],
      [
        ['Have you ever tried this food?', '¿Alguna vez has probado esta comida?'],
        ['Has she taken a photo?', '¿Ella ha tomado una foto?'],
        ['I went to the beach yesterday.', 'Fui a la playa ayer.'],
      ],
      formsEver,
    ),
  ],
  whenPast: [
    teach(
      'finished-time',
      'whenPast',
      'La experiencia y su fecha',
      `${pastText} ${experienceText}`,
      [...experienceWords, ...dateWords],
      [...dateExamples, ...experienceExamples.slice(3)],
      [...formsEver, ...formsDate],
    ),
  ],
  ready: [
    teach(
      'preparation',
      'ready',
      'Lo que está listo y lo que falta',
      readyText,
      preparationWords,
      readinessExamples,
      formsReady,
    ),
  ],
  transfer: [
    teach(
      'picnic-toolkit',
      'ready',
      'Recursos para la salida del club',
      'Pregunta por experiencias sin fecha y usa did para pedir detalles pasados. Revisa qué tareas están listas, cuáles faltan y quién se compromete a hacerlas. Usa una pregunta completa para pedir el dato que falta.',
      [
        'mango',
        'picnic',
        'blanket',
        'last May',
        'bring',
        'brought',
        'yet',
        'yet?',
        'food',
        'water',
        'packed',
        'try',
        'tried',
      ],
      [
        ...experienceExamples.slice(0, 5),
        ...dateExamples.slice(1, 4),
        ...readinessExamples.slice(0, 3),
        [
          "She has not packed the bag yet. We've already bought the tickets.",
          'Todavía no ha preparado el bolso. Ya compramos los boletos.',
        ],
        [
          "We are ready to go. We'll pack the bag, and you will bring the water.",
          'Estamos listos para salir. Nosotros prepararemos el bolso y tú traerás el agua.',
        ],
        ["I'll buy the ticket.", 'Yo compraré el boleto.'],
        ["We're ready to go.", 'Ya estamos listos para salir.'],
      ],
      [...formsEver, ...formsDate, ...formsReady],
    ),
  ],
};
