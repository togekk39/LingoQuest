import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { CourseExercise } from '../../packages/offline-engine/src';
import type { UnifiedLearningDimension } from '../../packages/offline-engine/src/learning-evidence';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { hkForms as f, hkLessonIds, hkReferences, hkWordsFor } from './hong-kong-lessons';

export type HongKongTopic = 'compare' | 'rank' | 'change' | 'interview';
export const hongKongTargets = {
  compare: f.compare,
  rank: f.superlative,
  change: f.update,
  interview: f.interest,
} satisfies Record<HongKongTopic, Ref>;

const topicIds = {
  compare: 'compare',
  rank: 'best-route',
  change: 'routes',
  interview: 'interview',
};

export const hongKongFactErrors = {
  compare: 'hong_kong_route_fact',
  rank: 'hong_kong_rank_fact',
  change: 'hong_kong_notice_fact',
  interview: 'hong_kong_interview_fact',
} as const satisfies Record<HongKongTopic, LearningError>;

type Exercise = Pick<CourseExercise, 'type' | 'promptEs' | 'feedbackEs' | 'acceptedAnswers'> &
  Partial<
    Pick<
      CourseExercise,
      | 'passage'
      | 'options'
      | 'correctOptionId'
      | 'optionsLanguage'
      | 'answerIntent'
      | 'contextMismatch'
      | 'ungradable'
    >
  >;
type Options = {
  audio?: string;
  primary?: Ref;
  targetForms?: Ref[];
  requires?: Ref[];
  guided?: true;
  writingOnly?: true;
  review?: true;
  hint?: string;
  transfer?: true;
  errorAnswers?: NonNullable<CourseExercise['learning']>['errorAnswers'];
  optionErrors?: NonNullable<CourseExercise['learning']>['optionErrors'];
  remediates?: LearningError[];
  demonstrated?: { answers: string[]; form: Ref; replacesPrimary?: true; writing?: true }[];
  errorTargets?: TravelExerciseStep['errorTargets'];
};

export const hongKongWritingTargets = (form: Ref) => [
  { targetId: form.id, dimension: 'grammar_production' as const },
  { targetId: form.id, dimension: 'writing' as const },
];

export function hongKongActivity(
  topic: HongKongTopic,
  name: string,
  exercise: Exercise,
  options: Options = {},
): TravelExerciseStep {
  const id = `hong-kong-${name}`;
  const {
    audio,
    primary = hongKongTargets[topic],
    targetForms = [],
    requires = [],
    guided,
    writingOnly,
    review,
    hint,
    transfer,
    errorAnswers,
    optionErrors,
    remediates,
    demonstrated,
    errorTargets,
  } = options;
  const skill = audio
    ? 'listening'
    : exercise.passage && exercise.options
      ? 'reading'
      : exercise.options
        ? 'grammar'
        : 'writing';
  const dimensions: UnifiedLearningDimension[] =
    skill === 'listening' || skill === 'reading'
      ? [skill]
      : skill === 'grammar'
        ? ['grammar_understanding']
        : exercise.ungradable || writingOnly
          ? ['writing']
          : ['grammar_production', 'writing'];
  const targets = [primary, ...targetForms].flatMap(({ id: targetId }) =>
    dimensions.map((dimension) => ({ targetId, dimension })),
  );
  const answerEvidence = demonstrated?.map(({ answers, form, replacesPrimary, writing }) => ({
    answers,
    targets: [
      ...(replacesPrimary ? [] : targets),
      ...(writing || replacesPrimary
        ? hongKongWritingTargets(form)
        : [{ targetId: form.id, dimension: 'grammar_production' as const }]),
    ],
  }));
  const evidenceTargets = [
    ...new Map(
      [...targets, ...(answerEvidence ?? []).flatMap((group) => group.targets)].map((target) => [
        `${target.targetId}:${target.dimension}`,
        target,
      ]),
    ).values(),
  ];
  const english = [
    ...(audio ? [audio] : []),
    ...(exercise.passage ? [exercise.passage] : []),
    ...(exercise.options ? [] : exercise.acceptedAnswers),
  ];
  const errors = [
    ...new Set([
      ...(Object.keys(errorAnswers ?? {}) as LearningError[]),
      ...Object.values(optionErrors ?? {}),
      ...(remediates ?? []),
    ]),
  ];
  return {
    id,
    type: 'exercise',
    situation: exercise.promptEs,
    lessonId: hkLessonIds[topic],
    requires: hkReferences(
      primary,
      ...targetForms,
      ...requires,
      ...(demonstrated ?? []).map(({ form }) => form),
      ...hkWordsFor(english).flatMap((word) => word.teaches ?? []),
    ),
    targets: evidenceTargets,
    ...(answerEvidence && { answerEvidence }),
    ...(errorTargets && { errorTargets }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && { recommendUnverified: true }),
    ...(hint && { hint }),
    exercise: {
      ...exercise,
      id,
      difficulty: 3,
      skillId: primary.id,
      learning: {
        conceptId: primary.id,
        contextId: `new-york.${name}`,
        skill,
        evidence: transfer ? 'transfer' : exercise.options ? 'understanding' : 'production',
        ...(guided && { guided }),
        ...(errors.length > 0 && { errors }),
        ...(errorAnswers && { errorAnswers }),
        ...(optionErrors && { optionErrors }),
        ...(remediates && { remediates }),
      },
    },
  };
}

export type HongKongChoice = {
  stimulus: string;
  prompt: string;
  choices: string[];
  correct: number;
};

export function hongKongChoice(
  topic: HongKongTopic,
  name: string,
  mode: 'listen' | 'read',
  { stimulus, prompt, choices, correct }: HongKongChoice,
  feedbackEs: string,
  options: Options = {},
) {
  const optionErrors = Object.fromEntries(
    choices.flatMap((_, index) =>
      index === correct ? [] : [[String(index), hongKongFactErrors[topic]]],
    ),
  );
  return hongKongActivity(
    topic,
    name,
    {
      type: 'meaning',
      promptEs: prompt,
      optionsLanguage: 'es',
      options: choices.map((text, index) => ({ id: String(index), text })),
      correctOptionId: String(correct),
      acceptedAnswers: [choices[correct]],
      ...(mode === 'read' && { passage: stimulus }),
      feedbackEs,
    },
    {
      ...options,
      optionErrors,
      ...(mode === 'listen' && { audio: stimulus }),
    },
  );
}

export function hongKongWrite(
  topic: HongKongTopic,
  name: string,
  promptEs: string,
  acceptedAnswers: string[],
  feedbackEs: string,
  options: Options = {},
  wrongFacts: string[] = [],
  passage?: string,
) {
  const factFeedback = 'Revisa los datos de la ficha antes de enviar la respuesta.';
  return hongKongActivity(
    topic,
    name,
    {
      type: 'short_text',
      promptEs,
      acceptedAnswers,
      answerIntent: 'statement',
      feedbackEs,
      ...(passage && { passage }),
      ...(wrongFacts.length && {
        contextMismatch: { answers: wrongFacts, feedbackEs: factFeedback },
      }),
    },
    {
      ...options,
      ...(wrongFacts.length && {
        errorAnswers: { ...options.errorAnswers, [hongKongFactErrors[topic]]: wrongFacts },
      }),
    },
  );
}

function speak(topic: HongKongTopic, text: string, phrase: string): TravelStep {
  return {
    id: `hong-kong-${topicIds[topic]}-speak`,
    type: 'speak',
    text,
    phrase,
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: hongKongTargets[topic].id,
      contextId: `new-york.${topicIds[topic]}.oral`,
      evidence: 'production',
      skill: 'speaking',
      guided: true,
    },
  };
}

const compared =
  'The ferry takes twenty minutes and costs six Hong Kong dollars. The taxi takes twelve minutes and costs fifty Hong Kong dollars. Both routes are step-free.';
const priceShort = ['The ferry is cheaper than the taxi.', "The ferry's cheaper than the taxi."];
const priceMore = [
  'The taxi is more expensive than the ferry.',
  "The taxi's more expensive than the ferry.",
];
const ranked =
  'The MTR arrives at 9:12 and costs fifteen Hong Kong dollars. The ferry arrives at 9:18 and costs eight Hong Kong dollars. The taxi arrives at 9:10 and costs sixty Hong Kong dollars. All three routes are step-free.';
const changed =
  'The elevator at the North Entrance is out of service. Use the South Entrance. To reach the ferry, go straight to the pier and turn left at the ramp. The ferry arrives at 11:25.';
const reasonAfter = [
  'We will use the South Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:25.',
  "We'll use the South Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:25.",
  'We will use the South Entrance because the North Entrance elevator is out of service. At 11:25, the ferry arrives.',
  'We will use the South Entrance because the North Entrance elevator is out of service. At 11:25 the ferry arrives.',
];
const reasonFirst = [
  'Because the North Entrance elevator is out of service, we will use the South Entrance. The ferry arrives at 11:25.',
];
const resultAfter = [
  'The North Entrance elevator is out of service, so we will use the South Entrance. The ferry arrives at 11:25.',
  "The North Entrance elevator is out of service, so we'll use the South Entrance. The ferry arrives at 11:25.",
];
const role =
  'Practice profile: Riley. Available at 2:00 p.m. Last week, Riley helped at a photo event. Volunteer information: greet visitors. Shifts start at 2:00 p.m. and 4:00 p.m.';

export const hongKongActivities = {
  compare: {
    listen: hongKongChoice(
      'compare',
      'compare-listen',
      'listen',
      {
        stimulus:
          'The MTR takes twelve minutes and costs fourteen Hong Kong dollars. The Star Ferry takes eighteen minutes and costs eight Hong Kong dollars. Both routes are step-free.',
        prompt: 'Escucha el aviso de otro grupo. ¿Qué opción tarda menos y cuál cuesta menos?',
        choices: [
          'El MTR tarda menos y el Star Ferry cuesta menos.',
          'El Star Ferry tarda menos y el MTR cuesta menos.',
          'El MTR tarda menos y también cuesta menos.',
        ],
        correct: 0,
      },
      'El MTR tarda doce minutos. El Star Ferry cuesta ocho dólares de Hong Kong.',
      { requires: [f.costTime] },
    ),
    read: hongKongChoice(
      'compare',
      'compare-read',
      'read',
      {
        stimulus: compared,
        prompt: 'Lee dos fichas de prácticas. ¿Qué diferencia de tiempo y precio tienen?',
        choices: [
          'El ferry es más rápido y cuesta más.',
          'El taxi es más rápido y cuesta más.',
          'El taxi es más rápido y cuesta menos.',
        ],
        correct: 1,
      },
      'El taxi tarda doce minutos, frente a veinte del ferry. El taxi cuesta más.',
      { requires: [f.costTime, f.comparativeEr] },
    ),
    writePrice: hongKongWrite(
      'compare',
      'compare-write-price',
      'Envía una frase al grupo sobre la diferencia de precio. Compara el ferry con el taxi usando cheaper than o more expensive than.',
      [...priceShort, ...priceMore],
      'El ferry cuesta menos. También puedes decir que el taxi cuesta más. Usa than antes de la segunda ruta.',
      {
        requires: [f.comparativeEr, f.comparativeMore, f.costTime],
        hint: 'Usa el nombre de la ruta antes de is. Coloca than antes de la otra ruta.',
        errorAnswers: {
          hong_kong_comparative_form: [
            'The ferry is more cheaper than the taxi.',
            'The taxi is expensiver than the ferry.',
          ],
          hong_kong_comparative_than: [
            'The ferry is cheaper that the taxi.',
            'The ferry is cheaper the taxi.',
          ],
        },
        demonstrated: [
          { answers: priceShort, form: f.comparativeEr },
          { answers: priceMore, form: f.comparativeMore },
        ],
      },
      [
        'The taxi is cheaper than the ferry.',
        'The ferry is more expensive than the taxi.',
        'The ferry is not cheaper than the taxi.',
      ],
      compared,
    ),
    writeTime: hongKongWrite(
      'compare',
      'compare-write-time',
      'Compara el tiempo de viaje en una frase para el grupo. Usa faster than para decir cuál tarda menos.',
      ['The taxi is faster than the ferry.', "The taxi's faster than the ferry."],
      'Doce minutos son menos que veinte. Faster se forma con fast + -er e introduce la otra ruta con than.',
      {
        requires: [f.comparativeEr, f.costTime],
        errorAnswers: {
          hong_kong_comparative_form: [
            'The taxi is more faster than the ferry.',
            'The taxi is fast than the ferry.',
          ],
          hong_kong_comparative_than: [
            'The taxi is faster the ferry.',
            'The taxi is faster that the ferry.',
          ],
        },
      },
      ['The ferry is faster than the taxi.', 'The taxi is not faster than the ferry.'],
      compared,
    ),
    speak: speak(
      'compare',
      'Explica a tu compañero qué ruta cuesta menos y qué ruta tarda menos. Si te grabas, comprueba si usaste than y si el orden coincide con las fichas.',
      'The ferry is cheaper than the taxi. The taxi is faster than the ferry.',
    ),
  },
  bestRoute: {
    listen: hongKongChoice(
      'rank',
      'best-route-listen',
      'listen',
      {
        stimulus:
          'The MTR is the fastest route. The Star Ferry is the cheapest route, but it is too slow for Omar. The taxi is fast enough for Omar, but it is too expensive.',
        prompt: 'Escucha las opciones para Omar. ¿Por qué no le convienen el Star Ferry y el taxi?',
        choices: [
          'El ferry es demasiado caro y el taxi es demasiado lento.',
          'El ferry es demasiado lento y el taxi es demasiado caro.',
          'El ferry y el taxi son demasiado lentos.',
        ],
        correct: 1,
      },
      'Too slow describe el ferry; too expensive describe el taxi.',
      { requires: [f.superlative, f.threshold] },
    ),
    read: hongKongChoice(
      'rank',
      'best-route-read',
      'read',
      {
        stimulus:
          ranked + ' Nina needs to arrive by 9:15. She can spend up to twenty Hong Kong dollars.',
        prompt:
          'Lee la ficha de Nina. ¿Qué opción cumple los dos límites, aunque otra sea más rápida?',
        choices: [
          'El ferry. Cumple el presupuesto y la hora.',
          'El taxi. Cumple el presupuesto y la hora.',
          'El MTR. Llega a tiempo y cuesta menos del máximo.',
        ],
        correct: 2,
      },
      'El MTR llega a las 9:12 y cuesta quince. El taxi excede el presupuesto y el ferry llega tarde.',
      { requires: [f.threshold, f.costTime] },
    ),
    write: hongKongWrite(
      'rank',
      'best-route-write',
      'Escribe qué opción es la más barata y por qué no le sirve a Nina. Usa cheapest y too slow.',
      [
        'The ferry is the cheapest option, but it is too slow for Nina.',
        "The ferry is the cheapest option, but it's too slow for Nina.",
        "The ferry's the cheapest option, but it's too slow for Nina.",
        'The ferry is the cheapest option. It is too slow for Nina.',
        "The ferry's the cheapest option. It's too slow for Nina.",
      ],
      'Cheapest expresa el menor costo. Too slow indica que el ferry llega después de la hora límite de Nina.',
      {
        requires: [f.superlative, f.threshold],
        targetForms: [f.threshold],
        errorTargets: {
          hong_kong_rank_form: hongKongWritingTargets(f.superlative),
          hong_kong_rank_fact: hongKongWritingTargets(f.superlative),
        },
        errorAnswers: {
          hong_kong_rank_form: [
            'The ferry is the most cheapest option, but it is too slow for Nina.',
            'The ferry is cheapest than the taxi, but it is too slow for Nina.',
          ],
        },
      },
      [
        'The taxi is the cheapest option, but it is too slow for Nina.',
        'The ferry is the fastest option, but it is too slow for Nina.',
        'The ferry is the cheapest option, but it is not too slow for Nina.',
      ],
      ranked + ' Nina needs to arrive by 9:15. She can spend up to twenty Hong Kong dollars.',
    ),
    speak: speak(
      'rank',
      'Recomienda el MTR a Nina y explica dos motivos. Repite la recomendación para escuchar si mencionas la hora y el precio.',
      'The MTR is fast enough for Nina. It arrives by 9:15 and costs fifteen Hong Kong dollars.',
    ),
  },
  routes: {
    listen: hongKongChoice(
      'change',
      'routes-listen',
      'listen',
      {
        stimulus:
          'The elevator at the West Entrance is out of service. Use the East Entrance to reach the pier. The ferry now arrives at eleven twenty.',
        prompt: 'Escucha el aviso. ¿Qué entrada debes usar y a qué hora llega el ferry?',
        choices: [
          'La entrada oeste, a las 11:20.',
          'La entrada este, a las 11:12.',
          'La entrada este, a las 11:20.',
        ],
        correct: 2,
      },
      'El elevador de la entrada oeste está fuera de servicio. Usa la entrada este. La llegada es a las 11:20.',
      { requires: [f.directions, f.purpose, f.update] },
    ),
    read: hongKongChoice(
      'change',
      'routes-read',
      'read',
      {
        stimulus: changed,
        prompt: 'Lee el aviso y sigue la ruta indicada. ¿Qué dos pasos llevan al ferry?',
        choices: [
          'Sigue derecho hasta el muelle y gira a la izquierda en la rampa.',
          'Gira a la derecha en el muelle y vuelve a la entrada norte.',
          'Gira a la izquierda antes de llegar al muelle y usa el elevador norte.',
        ],
        correct: 0,
      },
      'Go straight indica seguir derecho hasta el muelle. Turn left indica girar a la izquierda en la rampa.',
      { requires: [f.directions, f.purpose] },
    ),
    write: hongKongWrite(
      'change',
      'routes-write',
      'Avisa al grupo por qué usarás la entrada sur y a qué hora llega el ferry. Usa because o so.',
      [...reasonAfter, ...reasonFirst, ...resultAfter],
      'El elevador fuera de servicio es el motivo. Usar la entrada sur es el resultado. Escribe la hora actualizada: 11:25.',
      {
        requires: [f.because, f.frontReason, f.so, f.update],
        errorTargets: {
          hong_kong_reason_order: hongKongWritingTargets(f.because),
          hong_kong_notice_fact: hongKongWritingTargets(f.update),
        },
        demonstrated: [
          { answers: reasonAfter, form: f.because, writing: true },
          { answers: reasonFirst, form: f.frontReason, writing: true },
          { answers: resultAfter, form: f.so, writing: true },
        ],
        errorAnswers: {
          hong_kong_reason_order: [
            'The North Entrance elevator is out of service because we will use the South Entrance. The ferry arrives at 11:25.',
          ],
        },
      },
      [
        'We will use the North Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:25.',
        'We will use the South Entrance because the North Entrance elevator is out of service. The ferry arrives at 11:20.',
      ],
      changed,
    ),
    speak: speak(
      'change',
      'Da dos indicaciones a quien espera en la entrada sur. Comprueba si dices hacia dónde avanzar y en qué punto girar.',
      'Go straight to the pier. Turn left at the ramp.',
    ),
  },
  interview: {
    listen: hongKongChoice(
      'interview',
      'interview-listen',
      'listen',
      {
        stimulus:
          'I would like to volunteer. I can help at three thirty. Last month, I helped at a photo event. What time does the shift start?',
        prompt:
          'Escucha la postulación de práctica que grabó Luz. ¿Cuándo puede ayudar y qué hizo el mes pasado?',
        choices: [
          'Puede ayudar a las 3:30 y ayudó en un evento de fotografía.',
          'Puede ayudar a las 3:13 y atendió un evento ayer.',
          'El evento empieza a las 3:30 y la persona nunca ayudó.',
        ],
        correct: 0,
      },
      'I can help at three thirty expresa disponibilidad. Last month, I helped indica el ejemplo pasado.',
      { requires: [f.interest, f.availability, f.past] },
    ),
    read: hongKongChoice(
      'interview',
      'interview-read',
      'read',
      {
        stimulus: role,
        prompt:
          'Lee la ficha de práctica y el anuncio. ¿Qué opción coincide con la disponibilidad y el encargo?',
        choices: [
          'El turno de las 4:00 para vender boletos.',
          'El turno de las 2:00 para recibir a los visitantes.',
          'El turno de las 4:00 para recibir a los visitantes.',
        ],
        correct: 1,
      },
      'Riley puede a las 2:00 p. m. y el anuncio pide recibir a los visitantes.',
      { requires: [f.availability, f.shiftQuestion] },
    ),
    write: hongKongWrite(
      'interview',
      'interview-write',
      'Usa la ficha ficticia de Riley. Escribe al equipo que te gustaría ser voluntario y que ayudaste en un evento de fotografía la semana pasada. Menciona la hora de la ficha.',
      [
        'I would like to volunteer. I can help at 2:00 p.m. I helped at a photo event last week.',
        "I'd like to volunteer. I can help at 2:00 p.m. Last week, I helped at a photo event.",
        "I'd like to volunteer. I can help at 2 p.m. Last week, I helped at a photo event.",
        "I'd like to volunteer. At 2:00 p.m., I can help. Last week, I helped at a photo event.",
        "I'd like to volunteer. At 2:00 p.m. I can help. Last week, I helped at a photo event.",
      ],
      'Usa would like to + volunteer. Comprueba la hora de la ficha y usa helped para una acción terminada.',
      {
        transfer: true,
        requires: [f.interest, f.availability, f.past],
        targetForms: [f.past],
        errorTargets: {
          hong_kong_interview_form: hongKongWritingTargets(f.interest),
          hong_kong_interview_fact: hongKongWritingTargets(f.interest),
          tense: hongKongWritingTargets(f.past),
        },
        errorAnswers: {
          hong_kong_interview_form: [
            'I would like volunteer. I can help at 2:00 p.m. I helped at a photo event last week.',
          ],
          tense: [
            'I would like to volunteer. I can help at 2:00 p.m. I help at a photo event last week.',
          ],
        },
      },
      [
        'I would like to volunteer. I can help at 4:00 p.m. I helped at a photo event last week.',
        'I would like to volunteer. I can help at 2:00 p.m. I helped at a photo event last month.',
      ],
      role,
    ),
    speak: speak(
      'interview',
      'En una entrevista de práctica, expresa interés, di cuándo puedes ayudar, da un ejemplo de la ficha y pregunta a qué hora empieza el turno.',
      "I'd like to volunteer. I can help at two. Last week, I helped at a photo event. What time does the shift start?",
    ),
    personal: hongKongActivity(
      'interview',
      'interview-personal',
      {
        type: 'short_text',
        promptEs:
          'Envía una nota a Ana, quien organiza los turnos del intercambio comunitario. Explica por qué te interesa, indica cuándo puedes participar y pregunta a qué hora empieza el turno. Si quieres dar un ejemplo, usa una experiencia que puedas compartir.',
        acceptedAnswers: [],
        feedbackEs:
          'Lee tu nota y comprueba que la persona coordinadora pueda identificar tu interés, cuándo puedes participar y qué quieres preguntar.',
        ungradable: {
          feedbackEs:
            'Compara tu nota con los tres criterios de la consigna. La revisión se guarda como práctica.',
        },
      },
      { transfer: true, requires: [f.interest, f.availability, f.shiftQuestion, f.because] },
    ),
  },
};

hongKongActivities.interview.personal.storyReply = {
  speaker: 'Ana',
  line: {
    en: 'Thanks for your note. I’ll read it before I set the shifts.',
    es: 'Gracias por tu mensaje. Lo leeré antes de organizar los turnos.',
  },
};
