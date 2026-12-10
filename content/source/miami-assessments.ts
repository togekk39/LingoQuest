import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { CourseExercise } from '../../packages/offline-engine/src';
import type { UnifiedEvidenceTarget as Target } from '../../packages/offline-engine/src/learning-evidence';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import {
  miamiForms as f,
  miamiObjectives as o,
  miamiReferencesFor,
  miamiRefs,
} from './miami-lessons';

export const miamiTopics = {
  experiences: {
    lessonId: 'u07_l01',
    objective: o.ever,
    form: f.experiences,
    grammar: f.experienceGrammar,
  },
  ever: { lessonId: 'u07_l02', objective: o.ever, form: f.ever, grammar: f.questionGrammar },
  dated: { lessonId: 'u07_l04', objective: o.dated, form: f.dated, grammar: f.dateContrast },
  ready: { lessonId: 'u07_l03', objective: o.ready, form: f.ready, grammar: f.readyGrammar },
} as const;
export type MiamiTopic = keyof typeof miamiTopics;
type Fields = Pick<CourseExercise, 'type' | 'promptEs' | 'acceptedAnswers' | 'feedbackEs'> &
  Partial<CourseExercise>;
type ErrorAnswers = NonNullable<CourseExercise['learning']>['errorAnswers'];
type Options = {
  audio?: string;
  guided?: true;
  transfer?: true;
  review?: true;
  targets?: Target[];
  requires?: Ref[];
  remediates?: LearningError[];
  errors?: ErrorAnswers;
  optionErrors?: Record<string, LearningError>;
  hint?: string;
};

export function miamiTargets(topic: MiamiTopic, ...dimensions: Target['dimension'][]): Target[] {
  const { objective, form, grammar } = miamiTopics[topic];
  return dimensions.flatMap((dimension) =>
    [objective, form, grammar].map(({ id }) => ({
      targetId: id,
      dimension,
    })),
  );
}

export function miamiActivity(
  name: string,
  topic: MiamiTopic,
  fields: Fields,
  options: Options = {},
): TravelExerciseStep {
  const id = `miami-${name}`;
  const { lessonId, objective, form, grammar } = miamiTopics[topic];
  const { audio, guided, transfer } = options;
  const dimensions: Target['dimension'][] = audio
    ? ['listening']
    : fields.passage
      ? ['reading']
      : fields.options
        ? ['grammar_understanding']
        : fields.type === 'cloze'
          ? ['grammar_production']
          : ['grammar_production', 'writing'];
  const errors = [
    ...new Set([
      ...(Object.keys(options.errors ?? {}) as LearningError[]),
      ...Object.values(options.optionErrors ?? {}),
      ...(options.remediates ?? []),
    ]),
  ];
  return {
    id,
    type: 'exercise',
    lessonId,
    situation: fields.promptEs,
    targets: options.targets ?? miamiTargets(topic, ...dimensions),
    requires: miamiRefs(
      objective,
      form,
      grammar,
      ...(options.requires ?? []),
      ...miamiReferencesFor([
        fields.passage ?? '',
        fields.sentence ?? '',
        audio ?? '',
        ...(fields.optionsLanguage === 'en' ? (fields.options?.map(({ text }) => text) ?? []) : []),
        ...(!fields.options ? fields.acceptedAnswers : []),
      ]),
    ),
    ...(options.review && { recommendUnverified: true }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(options.hint && { hint: options.hint }),
    exercise: {
      ...fields,
      id,
      skillId: objective.id,
      difficulty: 3,
      ...(!audio &&
        !fields.passage && {
          dimension: fields.options ? 'grammar_understanding' : 'grammar_production',
        }),
      learning: {
        conceptId: objective.id,
        skill: audio
          ? 'listening'
          : fields.passage
            ? 'reading'
            : fields.options || fields.type === 'cloze'
              ? 'grammar'
              : 'writing',
        contextId: `miami.${name}`,
        evidence: transfer ? 'transfer' : fields.options ? 'understanding' : 'production',
        ...(guided && { guided }),
        ...(errors.length > 0 && { errors }),
        ...(options.errors && { errorAnswers: options.errors }),
        ...(options.optionErrors && { optionErrors: options.optionErrors }),
        ...(options.remediates && { remediates: options.remediates }),
      },
    },
  };
}

export function miamiChoice(
  id: string,
  topic: MiamiTopic,
  promptEs: string,
  choices: string[],
  correct: number,
  feedbackEs: string,
  options: Options = {},
  passage?: string,
) {
  return miamiActivity(
    id,
    topic,
    {
      type: 'single_choice',
      promptEs,
      optionsLanguage: 'es',
      options: choices.map((text, index) => ({ text, id: String(index) })),
      correctOptionId: String(correct),
      acceptedAnswers: [choices[correct]],
      feedbackEs,
      ...(passage && { passage }),
    },
    options,
  );
}

export function miamiWrite(
  id: string,
  topic: MiamiTopic,
  promptEs: string,
  acceptedAnswers: string[],
  feedbackEs: string,
  options: Options = {},
  overrides: Pick<Fields, 'communicationOnly' | 'contextMismatch' | 'ungradable'> = {},
) {
  return miamiActivity(
    id,
    topic,
    {
      type: 'short_text',
      promptEs,
      acceptedAnswers,
      feedbackEs,
      ...overrides,
    },
    options,
  );
}

export const miamiExperienceReading = miamiChoice(
  'experiences-read',
  'experiences',
  'Lee el mensaje. ¿Qué experiencia sí tiene la persona?',
  ['Ha probado el café cubano.', 'Ha visitado el museo.', 'Ha hecho las dos cosas.'],
  0,
  'I’ve tried indica que la persona lo ha probado. Never been to indica que no ha visitado ese lugar.',
  { optionErrors: { '1': 'miami_fact', '2': 'miami_fact' } },
  "I've tried Cuban coffee once. I've never been to this museum.",
);

export const miamiExperienceControlled = miamiWrite(
  'experiences-write',
  'experiences',
  'Para la nota de otra viajera, escribe que ella ha probado la comida. La nota no incluye una fecha.',
  ['She has tried the food.', "She's tried the food."],
  'Con she usa has y el participio tried. Aquí no hay una fecha terminada.',
  {
    errors: {
      perfect_agreement: ['She have tried the food.'],
      perfect_participle: ['She has try the food.'],
    },
  },
  {
    communicationOnly: {
      answers: ['She tried the food.'],
      feedbackEs:
        'Tu nota comunica la experiencia. Para mostrar el presente perfecto, usa She has tried.',
    },
  },
);

export const miamiEverListening = miamiChoice(
  'ever-listen',
  'ever',
  'Escucha las notas del grupo. ¿Quién ha ido al museo y quién ha tomado el tren al aeropuerto?',
  [
    'Kim ha ido al museo y Nico ha tomado el tren.',
    'Nico ha ido al museo y Kim ha tomado el tren.',
    'Kim ha hecho las dos cosas.',
  ],
  0,
  'Kim ha visitado el museo. Nico ha tomado el tren. Escucha never para detectar lo que Kim nunca ha hecho.',
  {
    audio:
      'Kim has been to the museum. She has never taken the train to the airport. Nico has taken the train to the airport.',
    optionErrors: { '1': 'miami_fact', '2': 'miami_fact' },
  },
);

export const miamiEverReading = miamiChoice(
  'ever-read',
  'ever',
  'Compara los perfiles. ¿Qué tres resultados anotas en la libreta?',
  [
    'Kim ha visitado el museo. Nico no lo ha visitado. Nico ha probado café cubano.',
    'Los dos han visitado el museo. Nico no ha probado café cubano.',
    'Nico ha visitado el museo. Kim no lo ha visitado. Nico ha probado café cubano.',
  ],
  0,
  'Kim ha visitado el museo. Never señala la experiencia pendiente de Nico. Has tried indica lo que sí ha probado.',
  { requires: [f.experiences], optionErrors: { '1': 'miami_fact', '2': 'miami_fact' } },
  'Kim has been to the museum. Nico has never been to the museum. Nico has tried Cuban coffee.',
);

export const miamiEverWriting = miamiWrite(
  'ever-write',
  'ever',
  'Para preparar otra entrevista, escribe una pregunta con ever para averiguar si tu acompañante ha probado café cubano.',
  ['Have you ever tried Cuban coffee?', 'Have you ever tried Cuban coffee before?'],
  'Pon Have antes de you y ever delante de tried. La pregunta es sobre café cubano.',
  {
    errors: {
      perfect_agreement: ['Has you ever tried Cuban coffee?'],
      perfect_auxiliary: ['Ever you tried Cuban coffee?'],
      perfect_participle: ['Have you ever try Cuban coffee?'],
      perfect_order: ['You have ever tried Cuban coffee?'],
    },
  },
  {
    communicationOnly: {
      answers: [
        'Have you tried Cuban coffee?',
        'Have you tried Cuban coffee before?',
        'Did you ever try Cuban coffee?',
        'You ever tried Cuban coffee?',
      ],
      feedbackEs:
        'Tu pregunta se entiende. Para mostrar el patrón de la lección, pon ever entre you y tried después de Have.',
    },
  },
);

export const miamiEverShortReply = miamiWrite(
  'ever-short-reply',
  'ever',
  'En un ensayo, Kim pregunta si en esta situación de práctica has visitado el museo. Ya lo visitaste. Contesta de forma breve.',
  ['Yes, I have.'],
  'Yes, I have responde de forma breve a Have you ever…? La respuesta solo confirma el dato de la pregunta.',
  {
    requires: [f.experienceAnswer],
    targets: [
      { targetId: f.experienceAnswer.id, dimension: 'grammar_production' },
      { targetId: f.experienceAnswer.id, dimension: 'writing' },
    ],
  },
  {
    communicationOnly: {
      answers: ['Yes.', 'Yes, I did.'],
      feedbackEs:
        'Confirmas la visita. Para identificar la respuesta breve del presente perfecto, usa Yes, I have.',
    },
  },
);

export const miamiExperienceWriting = miamiWrite(
  'personal-experiences',
  'ever',
  'Escribe para Kim dos experiencias tuyas sin fechas, una afirmativa y una negativa. Puedes usar lugares, comidas o transportes. Al revisar, comprueba el sujeto, have o has, el participio y que una oración lleve never o have not.',
  [],
  'Revisa si se entiende qué has hecho y qué no has hecho. Comprueba ambos participios y que ninguna frase dé una fecha.',
  { guided: true, requires: [f.experiences, f.experienceAnswer] },
  {
    ungradable: {
      feedbackEs:
        'Autorrevisión de escritura. Comprueba que tu mensaje tenga dos experiencias sin fecha, una afirmativa y una negativa. Tus experiencias personales quedan como práctica.',
    },
  },
);

export const miamiDatedListening = miamiChoice(
  'dated-listen',
  'dated',
  'Escucha la entrevista. ¿Qué dos detalles con fecha van en la línea de tiempo?',
  [
    'Kim tomó una foto en mayo pasado. Nico tomó el tren en junio pasado.',
    'Kim tomó una foto en junio pasado. Nico tomó el tren en mayo pasado.',
    'Nico tomó una foto en mayo pasado. Kim tomó el tren en junio pasado.',
  ],
  0,
  'Kim took a photo last May y Nico took the train last June. El pasado took acompaña cada fecha terminada.',
  {
    audio:
      'Kim took a photo of Biscayne Bay last May. Nico took the train to the airport last June.',
    optionErrors: { '1': 'miami_fact', '2': 'miami_fact' },
  },
);

export const miamiDatedReading = miamiChoice(
  'dated-read',
  'dated',
  'Lee ambas notas. ¿Qué lugar y fecha corresponden a cada experiencia?',
  [
    'Kim tomó la foto cerca del museo en mayo pasado. Nico tomó el tren al aeropuerto en junio pasado.',
    'Kim tomó la foto en el aeropuerto en junio pasado. Nico tomó el tren al museo en mayo pasado.',
    'Kim y Nico dieron el mismo lugar y la misma fecha.',
  ],
  0,
  'Near the museum indica dónde tomó la foto Kim. To the airport es el destino del tren de Nico.',
  { requires: [f.experiences], optionErrors: { '1': 'miami_fact', '2': 'miami_fact' } },
  'Kim has taken a photo of Biscayne Bay. She took it near the museum last May. Nico has taken the train. He took it to the airport last June.',
);

export const miamiDatedWriting = miamiWrite(
  'dated-write',
  'dated',
  'Escribe dos oraciones para la libreta sobre Nico. Primero cuenta que ha tomado el tren, sin decir cuándo. Después indica que lo tomó en junio pasado.',
  [
    'Nico has taken the train. He took it last June.',
    'Nico has taken the train. He took the train last June.',
    'Nico has taken the train before. He took it last June.',
    'Nico has taken the train before. Nico took the train last June.',
    'Nico has taken the train. Last June he took it.',
  ],
  'Usa has taken para la experiencia de Nico y took con last June para agregar el momento concreto.',
  {
    requires: [f.experiences, f.experienceGrammar],
    errors: {
      perfect_finished_time: [
        'Nico has taken the train. He has taken it last June.',
        'Nico has taken the train last June.',
        'I have taken it last June.',
      ],
      perfect_participle: ['Nico has took the train. He took it last June.'],
      perfect_auxiliary: ['Nico taken the train. He took it last June.'],
      perfect_agreement: ['Nico have taken the train. He took it last June.'],
      miami_fact: [
        'Nico has taken the train. He took it last May.',
        'Nico has taken the train. He took a photo last June.',
        'Kim has taken the train. She took it last June.',
      ],
    },
  },
);

export const miamiReadyListening = miamiChoice(
  'ready-listen',
  'ready',
  'Escucha los cuatro preparativos. ¿Qué está listo y qué queda pendiente?',
  [
    'Boletos y bolso listos. Pasaportes sin revisar y carpeta pendiente.',
    'Boletos y pasaportes listos. Bolso y carpeta pendientes.',
    'Bolso y carpeta listos. Boletos y pasaportes pendientes.',
    'Las cuatro cosas están listas.',
  ],
  0,
  'Already bought y just packed son acciones terminadas. Las negativas con yet mantienen pendientes los otros pasos.',
  {
    audio:
      "Nico has already bought the tickets. Kim has just packed her bag. They haven't checked the passports yet. Nico hasn't brought the travel folder yet.",
    requires: [f.readyNegative],
    optionErrors: { '1': 'miami_preparation', '2': 'miami_preparation', '3': 'miami_preparation' },
  },
);

export const miamiReadyReading = miamiChoice(
  'ready-read',
  'ready',
  'Esta salida acepta boletos válidos en el teléfono. Lee la nota junto a la lista de boletos, impresiones y pasaportes. ¿Qué hace falta revisar antes de salir?',
  [
    'Los pasaportes. Los boletos sirven y la impresión es opcional.',
    'Los boletos. Sin impresión no hay un boleto válido.',
    'Nada. Todo está listo.',
  ],
  0,
  'Los boletos están comprados y guardados en el teléfono. La pregunta sobre los pasaportes queda abierta.',
  {
    requires: [f.readyNegative],
    optionErrors: { '1': 'miami_preparation', '2': 'miami_preparation' },
  },
  "Nico has already bought the tickets. He hasn't printed them yet, but he has saved them on his phone. Kim: Have you checked the passports yet?",
);

export const miamiReadyWriting = miamiWrite(
  'ready-write',
  'ready',
  'Manda a Luz tres renglones del registro inicial. Nico ya compró los boletos, Kim acaba de empacar su bolso y Nico todavía no trae la carpeta de viaje. Usa already, just y yet.',
  [
    "Nico has already bought the tickets. Kim has just packed her bag. Nico hasn't brought the travel folder yet.",
    'Nico has already bought the tickets. Kim has just packed her bag. Nico has not yet brought the travel folder.',
    "Nico has already bought the tickets. Kim has just packed her bag. He hasn't brought the travel folder yet.",
  ],
  'Usa already para los boletos, just para lo que acaba de hacer Kim y la negativa con yet para la carpeta pendiente.',
  {
    requires: [f.readyNegative],
    errors: {
      perfect_agreement: [
        "Nico have already bought the tickets. Kim has just packed her bag. Nico hasn't brought the travel folder yet.",
      ],
      perfect_adverb: [
        "Nico has yet bought the tickets. Kim has just packed her bag. Nico hasn't brought the travel folder yet.",
      ],
      miami_preparation: [
        'Nico has already bought the tickets. Kim has just packed her bag. Nico has already brought the travel folder.',
      ],
    },
  },
);
