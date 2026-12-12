import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { CourseExercise } from '../../packages/offline-engine/src';
import type { UnifiedLearningDimension } from '../../packages/offline-engine/src/learning-evidence';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { miamiForms as f, miamiLessonIds, miamiReferences, miamiWordsFor } from './miami-lessons';

export type MiamiTopic = keyof typeof miamiLessonIds;
type Assessment = Pick<CourseExercise, 'type' | 'promptEs' | 'acceptedAnswers' | 'feedbackEs'> &
  Partial<
    Pick<
      CourseExercise,
      | 'options'
      | 'optionsLanguage'
      | 'correctOptionId'
      | 'passage'
      | 'sentence'
      | 'ungradable'
      | 'communicationOnly'
      | 'contextMismatch'
    >
  >;
type ActivityOptions = {
  audio?: string;
  guided?: true;
  transfer?: true;
  review?: true;
  hint?: string;
  remediates?: LearningError[];
  errors?: NonNullable<CourseExercise['learning']>['errorAnswers'];
  optionErrors?: NonNullable<CourseExercise['learning']>['optionErrors'];
  requires?: Ref[];
};

export function miamiTarget(ref: Ref, dimension: UnifiedLearningDimension) {
  return { targetId: ref.id, dimension };
}

export function miamiActivity(
  name: string,
  topic: MiamiTopic,
  ref: Ref,
  exercise: Assessment,
  options: ActivityOptions = {},
): TravelExerciseStep {
  const id = `miami-${name}`;
  const { audio, guided, errors, optionErrors, remediates, transfer, hint, review } = options;
  const dimensions: UnifiedLearningDimension[] = audio
    ? ['listening']
    : exercise.passage && exercise.options
      ? ['reading']
      : exercise.options
        ? ['grammar_understanding']
        : exercise.ungradable
          ? ['writing']
          : ['grammar_production', 'writing'];
  const skill = audio
    ? 'listening'
    : exercise.passage && exercise.options
      ? 'reading'
      : exercise.options
        ? 'grammar'
        : 'writing';
  const targets = dimensions.map((dimension) => miamiTarget(ref, dimension));
  const errorTags = [
    ...new Set([
      ...(Object.keys(errors ?? {}) as LearningError[]),
      ...Object.values(optionErrors ?? {}),
      ...(remediates ?? []),
    ]),
  ];
  const displayedEnglish = [
    audio ?? '',
    exercise.passage ?? '',
    exercise.sentence ?? '',
    ...(exercise.optionsLanguage === 'en' ? (exercise.options ?? []).map(({ text }) => text) : []),
    ...(!exercise.options ? exercise.acceptedAnswers : []),
  ];
  return {
    type: 'exercise',
    id,
    situation: exercise.promptEs,
    lessonId: miamiLessonIds[topic],
    targets,
    requires: miamiReferences(
      ref,
      ...(options.requires ?? []),
      ...miamiWordsFor(displayedEnglish).flatMap(({ teaches }) => teaches ?? []),
    ),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && { recommendUnverified: true }),
    ...(hint && { hint }),
    exercise: {
      ...exercise,
      id,
      skillId: ref.id,
      difficulty: 3,
      learning: {
        conceptId: ref.id,
        contextId: `miami.${name}`,
        skill,
        evidence: transfer ? 'transfer' : exercise.options ? 'understanding' : 'production',
        ...(guided && { guided }),
        ...(errorTags.length && { errors: errorTags }),
        ...(errors && { errorAnswers: errors }),
        ...(optionErrors && { optionErrors }),
        ...(remediates && { remediates }),
      },
    },
  };
}

export function miamiRead(
  name: string,
  topic: MiamiTopic,
  ref: Ref,
  promptEs: string,
  choices: readonly string[],
  correct: number,
  feedbackEs: string,
  options: ActivityOptions = {},
  passage?: string,
) {
  return miamiActivity(
    name,
    topic,
    ref,
    {
      type: 'single_choice',
      promptEs,
      feedbackEs,
      optionsLanguage: 'es',
      acceptedAnswers: [choices[correct]],
      options: choices.map((text, index) => ({ id: String(index), text })),
      correctOptionId: String(correct),
      ...(passage && { passage }),
    },
    options,
  );
}

export function miamiWrite(
  name: string,
  topic: MiamiTopic,
  ref: Ref,
  promptEs: string,
  acceptedAnswers: string[],
  feedbackEs: string,
  options: ActivityOptions = {},
  alternatives: Partial<Pick<CourseExercise, 'communicationOnly' | 'contextMismatch'>> = {},
) {
  return miamiActivity(
    name,
    topic,
    ref,
    {
      type: 'short_text',
      promptEs,
      acceptedAnswers,
      feedbackEs,
      ...alternatives,
    },
    options,
  );
}

function freeWrite(
  name: string,
  topic: MiamiTopic,
  ref: Ref,
  promptEs: string,
  feedbackEs: string,
  transfer = false,
) {
  return miamiActivity(
    name,
    topic,
    ref,
    {
      type: 'short_text',
      promptEs,
      acceptedAnswers: [],
      feedbackEs,
      ungradable: { feedbackEs },
    },
    { ...(transfer && { transfer: true }) },
  );
}

function speak(name: string, ref: Ref, text: string, phrase: string): TravelStep {
  return {
    id: `miami-speak-${name}`,
    type: 'speak',
    text,
    phrase,
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      skill: 'speaking',
      conceptId: ref.id,
      contextId: `miami.oral.${name}`,
      evidence: 'production',
      guided: true,
    },
  };
}

const profile =
  'Kim has taken photos. Kim has never tried kayaking. Nico has tried kayaking. Nico has never been abroad.';
const timeline =
  'Kim took a photo at Pérez Art Museum Miami last June. Nico tried kayaking at Oleta River State Park last July.';

export const miamiActivities = {
  intro: {
    recap: miamiRead(
      'recall-promise',
      'ever',
      f.will,
      'En Lisboa, alguien dice que llevará la foto mañana. ¿Ya la entregó?',
      ['Sí, ya la entregó.', 'Solo se comprometió a llevarla.'],
      1,
      'Will presenta aquí un compromiso. Puedes repasar el ejemplo y continuar.',
      { guided: true, hint: 'Compara el compromiso con un hecho pasado.' },
      "I'll bring the photo tomorrow.",
    ),
  },
  ever: {
    listen: miamiRead(
      'ever-listen',
      'ever',
      f.ever,
      'Escucha el reporte de otro grupo. ¿Quién ha hecho cada actividad?',
      [
        'Leo ha tomado fotos y Eva ha hecho kayak.',
        'Eva ha tomado fotos y Leo ha hecho kayak.',
        'Eva ha hecho las dos actividades.',
      ],
      1,
      'Eva has taken photos. Leo has tried kayaking. Never marca lo que Eva nunca ha hecho.',
      {
        audio: 'Eva has taken photos, but Eva has never tried kayaking. Leo has tried kayaking.',
        optionErrors: { '0': 'miami_experience_fact', '2': 'perfect_adverb' },
      },
    ),
    read: miamiRead(
      'ever-read',
      'ever',
      f.ever,
      'Lee las fichas. ¿Qué tres datos puedes anotar?',
      [
        'Kim: fotos, sí; kayak, no. Nico: viaje al extranjero, no.',
        'Kim: fotos, no; kayak, sí. Nico: viaje al extranjero, no.',
        'Kim: fotos, sí; kayak, no. Nico: viaje al extranjero, sí.',
      ],
      0,
      'Has taken indica una experiencia; has never tried y has never been indican que no ha ocurrido.',
      { optionErrors: { '1': 'miami_experience_fact', '2': 'perfect_adverb' } },
      profile,
    ),
    question: miamiWrite(
      'ever-question',
      'question',
      f.ever,
      'En otra mesa hay una muestra de comida. Pregunta en inglés si la persona ha probado esta comida alguna vez.',
      ['Have you ever tried this food?'],
      'Antes de you usa Have; después de ever usa el participio tried.',
      {
        requires: [f.question],
        errors: {
          perfect_auxiliary: ['You ever tried this food?'],
          perfect_agreement: ['Has you ever tried this food?'],
          perfect_participle: ['Have you ever try this food?'],
          perfect_word_order: ['You have ever tried this food?'],
        },
      },
      {
        communicationOnly: {
          answers: [
            'Have you tried this food?',
            'Did you ever try this food?',
            'Did you try this food?',
          ],
          feedbackEs:
            'La pregunta se entiende. En esta práctica, añade ever a Have you + participio para preguntar por una experiencia.',
        },
      },
    ),
    writePositive: miamiWrite(
      'ever-write-positive',
      'ever',
      f.ever,
      'Anota para el grupo que Kim ha tomado fotos. Usa una oración de experiencia sin fecha.',
      ['Kim has taken photos.', "Kim's taken photos."],
      'Kim es una persona: usa has y el participio taken.',
      {
        errors: {
          perfect_auxiliary: ['Kim taken photos.'],
          perfect_agreement: ['Kim have taken photos.'],
          perfect_participle: ['Kim has took photos.'],
        },
      },
      {
        communicationOnly: {
          answers: ['Kim took photos.'],
          feedbackEs:
            'Se entiende quién tomó fotos. Usa has taken para presentarlo como una experiencia sin fecha.',
        },
      },
    ),
    writeNegative: miamiWrite(
      'ever-write-negative',
      'ever',
      f.ever,
      'Anota para el grupo que Nico nunca ha estado en el extranjero. No des una fecha.',
      [
        'Nico has never been abroad.',
        "Nico's never been abroad.",
        'Nico has not been abroad.',
        "Nico hasn't been abroad.",
      ],
      'Never ya expresa la negación. También puedes usar has not o hasn’t con been.',
      {
        errors: {
          perfect_auxiliary: ['Nico never been abroad.'],
          perfect_agreement: ['Nico have never been abroad.'],
          perfect_participle: ['Nico has never be abroad.'],
          perfect_adverb: ['Nico has not never been abroad.'],
        },
      },
    ),
    personalWriting: freeWrite(
      'ever-personal-writing',
      'ever',
      f.ever,
      'Escribe dos frases para presentarte al grupo. Cuenta algo que sí has hecho y algo que nunca has hecho. Elige experiencias que quieras compartir y evita fechas terminadas.',
      'Revisa que ambas frases tengan have + participio, que una exprese una negación y que no incluyan un momento terminado. Tú verificas el contenido de tus experiencias.',
    ),
    speak: speak(
      'ever',
      f.ever,
      'Haz dos preguntas de experiencia y responde una sobre ti. Puedes grabarte y comparar si se oyen el auxiliar y el participio.',
      'Have you ever been to the beach? Yes, I have.',
    ),
  },
  whenPast: {
    listen: miamiRead(
      'when-past-listen',
      'whenPast',
      f.whenPast,
      'Escucha dos detalles de otro álbum. ¿Qué datos corresponden a cada persona?',
      [
        'Eva: foto en mayo. Leo: visita al museo el año pasado.',
        'Eva: foto el año pasado. Leo: visita al museo en mayo.',
        'Eva: visita al museo en mayo. Leo: foto el año pasado.',
      ],
      0,
      'Took a photo last May corresponde a Eva. Went to the museum last year corresponde a Leo.',
      {
        audio: 'Eva took a photo last May. Leo went to the museum last year.',
        optionErrors: { '1': 'miami_timeline_fact', '2': 'miami_timeline_fact' },
      },
    ),
    read: miamiRead(
      'when-past-read',
      'whenPast',
      f.whenPast,
      'Compara las dos fichas. ¿Qué registro coincide con los lugares?',
      [
        'El kayak fue en el museo y la foto se tomó en el parque.',
        'Kim tomó la foto en el museo y Nico hizo kayak en el parque.',
      ],
      1,
      'At Pérez Art Museum Miami ubica la foto; at Oleta River State Park ubica la experiencia de kayak.',
      { optionErrors: { '0': 'miami_timeline_fact' } },
      timeline,
    ),
    writeExperience: miamiWrite(
      'when-past-write-experience',
      'whenPast',
      f.whenPast,
      'Redacta el inicio de una ficha para la exposición. Di que Kim ha tomado una foto, sin incluir un lugar o una fecha.',
      ['Kim has taken a photo.', "Kim's taken a photo."],
      'En la primera línea importa si ocurrió. Usa has taken.',
      {
        requires: [f.ever],
        errors: {
          perfect_participle: ['Kim has took a photo.'],
          perfect_finished_time: ['Kim has taken a photo last June.'],
        },
      },
      {
        communicationOnly: {
          answers: ['Kim took a photo.'],
          feedbackEs:
            'La idea se entiende. Usa has taken en la primera línea si quieres destacar la experiencia.',
        },
      },
    ),
    writeDate: miamiWrite(
      'when-past-write-date',
      'whenPast',
      f.whenPast,
      'Añade quién tomó una foto y cuándo, según la ficha: escríbelo en una sola oración en pasado simple.',
      [
        'Kim took a photo last June.',
        'Last June, Kim took a photo.',
        'Kim took the photo last June.',
        'Last June, Kim took the photo.',
      ],
      'Kim tomó la foto en junio pasado. Usa took con ese tiempo terminado.',
      {
        requires: [f.dated],
        errors: {
          perfect_finished_time: [
            'Kim has taken a photo last June.',
            'Kim has taken the photo last June.',
          ],
          miami_timeline_fact: [
            'Nico took a photo last June.',
            'Kim took a photo last July.',
            'Kim took a photo last May.',
          ],
        },
      },
      {
        contextMismatch: {
          answers: [
            'Nico took a photo last June.',
            'Kim took a photo last July.',
            'Kim took a photo last May.',
          ],
          feedbackEs:
            'La forma de pasado se entiende. Verifica la persona y el mes en la ficha de la foto.',
        },
      },
    ),
    speak: speak(
      'when-past',
      f.whenPast,
      'Abre el tema con una pregunta de experiencia. Pide cuándo ocurrió y compara el auxiliar y el verbo base al reproducir tu grabación.',
      'Have you ever been to the beach? When did you go?',
    ),
  },
  ready: {
    listen: miamiRead(
      'ready-listen',
      'ready',
      f.ready,
      'Escucha el mensaje de otro grupo. ¿Qué dicen sobre los cuatro preparativos?',
      [
        'Bolso listo y boletos recién impresos. Pasaporte y agua pendientes.',
        'Pasaporte y agua listos. Todavía faltan el bolso y las copias.',
        'Solo los boletos están listos. El bolso sigue pendiente.',
      ],
      0,
      'Already packed: bolso listo. Just printed: recién impresos. Hasn’t brought y haven’t brought: pendientes.',
      {
        audio:
          "Eva has already packed the bag. Leo has just printed the tickets. Leo hasn't brought his passport yet. We haven't brought the water yet.",
        optionErrors: { '1': 'miami_preparation_state', '2': 'perfect_adverb' },
      },
    ),
    read: miamiRead(
      'ready-read',
      'ready',
      f.ready,
      'Lee el mensaje antes de asignar el trabajo. ¿Qué sabemos de los boletos y el bolso?',
      [
        'No hay boletos válidos hasta que se impriman. Sam ya preparó el bolso.',
        'Los boletos digitales son válidos. La impresión sigue pendiente y Sam ofrece preparar el bolso.',
      ],
      1,
      'Los boletos en el teléfono son válidos para esta salida. Will pack expresa un compromiso y no confirma que el bolso esté preparado.',
      { optionErrors: { '0': 'miami_preparation_state' } },
      "The digital tickets are valid. Kim hasn't printed them yet. Sam will pack the bag.",
    ),
    writeAlready: miamiWrite(
      'ready-write-already',
      'ready',
      f.ready,
      'Para la lista de la visita, escribe que Kim ya compró los boletos. Usa already.',
      [
        'Kim has already bought the tickets.',
        "Kim's already bought the tickets.",
        'Kim has bought the tickets already.',
      ],
      'Already con has bought indica que la compra ya está hecha.',
      {
        errors: {
          perfect_agreement: ['Kim have already bought the tickets.'],
          perfect_adverb: ['Kim has just bought the tickets.', 'Kim has bought the tickets yet.'],
        },
      },
      {
        communicationOnly: {
          answers: ['Kim already bought the tickets.', 'Kim bought the tickets already.'],
          feedbackEs:
            'Comunicas que la compra ya está hecha. Con has already bought también practicas el presente perfecto.',
        },
      },
    ),
    writeJust: miamiWrite(
      'ready-write-just',
      'ready',
      f.ready,
      'Añade que Nico acaba de traer su pasaporte. Usa just.',
      [
        'Nico has just brought his passport.',
        "Nico's just brought his passport.",
        'Nico has just brought the passport.',
      ],
      'Just se coloca aquí entre has y brought para una acción reciente.',
      {
        errors: {
          perfect_participle: ['Nico has just bring his passport.'],
          perfect_adverb: [
            'Nico has already brought his passport.',
            'Nico has brought his passport yet.',
          ],
        },
      },
      {
        communicationOnly: {
          answers: ['Nico just brought his passport.'],
          feedbackEs:
            'La actualización es clara. Usa has just brought para practicar el presente perfecto.',
        },
      },
    ),
    writeYet: miamiWrite(
      'ready-write-yet',
      'ready',
      f.ready,
      'Aclara que Kim todavía no ha impreso los boletos. Usa yet.',
      [
        "Kim hasn't printed the tickets yet.",
        'Kim has not printed the tickets yet.',
        "Kim hasn't printed them yet.",
        'Kim has not printed them yet.',
        "Kim hasn't yet printed the tickets.",
        'Kim has not yet printed the tickets.',
      ],
      'Has not printed junto con yet deja claro que no hay copias impresas todavía.',
      {
        requires: [f.negative],
        errors: {
          perfect_auxiliary: ['Kim not printed the tickets yet.'],
          perfect_adverb: ['Kim has printed the tickets yet.'],
          miami_preparation_state: ['Kim has printed the tickets.', 'Kim will print the tickets.'],
        },
      },
    ),
    speak: speak(
      'ready',
      f.ready,
      'Comprueba un preparativo y anuncia qué falta o qué harás. Si te grabas, distingue en tu comparación una pregunta, un pendiente y un compromiso.',
      "Have you packed your suitcase yet? I haven't packed it yet. I'll pack it.",
    ),
  },
  transfer: {
    listen: miamiRead(
      'transfer-listen',
      'ready',
      f.ready,
      'Escucha el mensaje de Ana y elige qué sigue pendiente para el día de campo.',
      [
        'Preparar la comida y comprar los boletos.',
        'Traer la manta y traer el agua.',
        'Solo falta traer el agua.',
      ],
      1,
      'Already packed da por lista la comida. Las dos frases con haven’t y yet indican las tareas pendientes.',
      {
        transfer: true,
        audio:
          "We've already packed the food. We haven't brought the blanket yet, and we haven't brought the water yet.",
        optionErrors: { '0': 'miami_preparation_state', '2': 'perfect_adverb' },
      },
    ),
    write: freeWrite(
      'transfer-update',
      'ready',
      f.ready,
      'Deja un mensaje escrito para el club. Incluye una experiencia que confirmaste, su fecha y dos novedades de preparación. Distingue lo terminado de lo que alguien se comprometió a hacer.',
      'Compara los nombres, la fecha y los preparativos con tu libreta. Revisa el participio con have/has, el pasado simple con la fecha y el verbo base con will. Tu comparación se guarda como práctica.',
      true,
    ),
    speak: speak(
      'transfer',
      f.ready,
      'Cuenta el resultado al club y comprueba tu grabación con la libreta. Puedes abrir el modelo al terminar.',
      "I've already bought the ticket. I haven't packed my suitcase yet.",
    ),
  },
};
