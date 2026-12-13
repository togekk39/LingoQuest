import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import {
  hongKongChoice,
  hongKongFactErrors,
  hongKongWrite,
  type HongKongChoice,
  type HongKongTopic,
} from './hong-kong-assessments';
import { hkForms as f } from './hong-kong-lessons';

type ListeningPractice = {
  topic: HongKongTopic;
  name: string;
  feedback: string;
  requires: Ref[];
  guided: HongKongChoice;
  confirm: HongKongChoice;
  later: HongKongChoice;
};

const listening: ListeningPractice[] = [
  {
    topic: 'compare',
    name: 'compare',
    feedback: 'Escucha cuántos minutos tarda cada opción y cuánto cuesta. Son dos datos distintos.',
    requires: [f.costTime],
    guided: {
      stimulus:
        'The ferry takes twenty minutes and costs seven Hong Kong dollars. The taxi takes fifteen minutes and costs fifty Hong Kong dollars.',
      prompt: 'Escucha el costo y el tiempo de viaje. ¿Qué dato corresponde a cada opción?',
      choices: [
        'El ferry tarda menos y el taxi cuesta menos.',
        'El taxi tarda menos y el ferry cuesta menos.',
      ],
      correct: 1,
    },
    confirm: {
      stimulus:
        'The MTR takes eleven minutes and costs sixteen Hong Kong dollars. The ferry takes nineteen minutes and costs nine Hong Kong dollars.',
      prompt: 'Escucha las dos opciones para Kai. ¿Cuál tarda menos y cuál cuesta menos?',
      choices: [
        'El MTR tarda menos y cuesta menos.',
        'El ferry tarda menos y el MTR cuesta menos.',
        'El MTR tarda menos y el ferry cuesta menos.',
      ],
      correct: 2,
    },
    later: {
      stimulus:
        'The taxi costs fifty-five Hong Kong dollars and takes fourteen minutes. The MTR costs fourteen Hong Kong dollars and takes nine minutes.',
      prompt:
        'Tu compañero envía una grabación nueva. ¿Qué ruta cuesta menos y qué ruta tarda menos?',
      choices: [
        'El MTR cuesta menos y tarda menos.',
        'El taxi cuesta menos y tarda menos.',
        'El MTR cuesta menos y el taxi tarda menos.',
      ],
      correct: 0,
    },
  },
  {
    topic: 'rank',
    name: 'best-route',
    feedback: 'Too marca un límite que no se cumple. Enough indica que una condición sí se cumple.',
    requires: [f.superlative, f.threshold],
    guided: {
      stimulus:
        'The ferry is the cheapest option, but it is too slow for Noah. The MTR is fast enough.',
      prompt: '¿Qué opción cumple con la hora que necesita Noah?',
      choices: [
        'El ferry, porque cuesta menos.',
        'El metro, porque tarda lo suficientemente poco.',
      ],
      correct: 1,
    },
    confirm: {
      stimulus:
        'The taxi is the fastest option, but it is too expensive for Vera. The MTR is cheap enough, but it is too slow. The ferry is fast enough and cheap enough.',
      prompt: 'Escucha las opciones de Vera. ¿Qué funciona para su presupuesto y su hora límite?',
      choices: ['El taxi.', 'El MTR.', 'El ferry.'],
      correct: 2,
    },
    later: {
      stimulus:
        'The MTR is the cheapest option, but it is too slow for Ari. The ferry is fast enough, but it is too expensive. The taxi is fast enough and cheap enough.',
      prompt: '¿Qué transporte satisface las dos condiciones en el caso de Ari?',
      choices: ['El taxi.', 'El MTR.', 'El ferry.'],
      correct: 0,
    },
  },
  {
    topic: 'change',
    name: 'routes',
    feedback:
      'Fíjate cuál entrada se menciona después de use y a qué hora dice que llega el transporte.',
    requires: [f.directions, f.purpose, f.update],
    guided: {
      stimulus:
        'The elevator at the South Entrance is out of service. To reach the ferry, use the North Entrance. The ferry arrives at noon.',
      prompt: 'La grabación cambia el punto de entrada. ¿Dónde entras y cuándo llegas?',
      choices: ['Entrada sur. A mediodía.', 'Entrada norte. A mediodía.'],
      correct: 1,
    },
    confirm: {
      stimulus:
        'The elevator at the East Entrance is out of service. Use the West Entrance to reach the MTR. The MTR now arrives at nine twenty-five.',
      prompt: 'Escucha el aviso nuevo para Omar. ¿Qué entrada usa y a qué hora llega el MTR?',
      choices: [
        'Entrada oeste, a las 9:25.',
        'Entrada este, a las 9:25.',
        'Entrada oeste, a las 9:15.',
      ],
      correct: 0,
    },
    later: {
      stimulus:
        'The elevator at the North Entrance is out of service. Use the South Entrance to reach the ferry. The ferry now arrives at ten thirty.',
      prompt:
        'Escucha la actualización del club. ¿Qué entrada queda disponible y cuál es la nueva hora?',
      choices: [
        'Entrada norte, a las 10:13.',
        'Entrada sur, a las 10:30.',
        'Entrada sur, a las 10:13.',
      ],
      correct: 1,
    },
  },
  {
    topic: 'interview',
    name: 'interview',
    feedback:
      'I can help introduce la disponibilidad. Las expresiones con last ubican un ejemplo del pasado.',
    requires: [f.interest, f.availability, f.past],
    guided: {
      stimulus: "I'd like to volunteer. I can help at two. Last week, I helped at a photo event.",
      prompt: '¿Cuándo puede ayudar esta persona y qué hizo la semana pasada?',
      choices: [
        'A las dos. Ayudó en un evento de fotografía.',
        'A las dos. La semana pasada no ayudó.',
      ],
      correct: 0,
    },
    confirm: {
      stimulus:
        "I'd like to volunteer. I can help at five. Last month, I greeted visitors at a photo event.",
      prompt: 'Escucha la postulación nueva. ¿Cuándo puede ayudar y qué experiencia tiene?',
      choices: [
        'Puede ayudar a las dos y nunca ha recibido visitantes.',
        'Puede ayudar a las cinco y recibió a visitantes en un evento de fotografía.',
        'Puede ayudar a las cinco y vendió boletos ayer.',
      ],
      correct: 1,
    },
    later: {
      stimulus:
        'I would like to volunteer. I can help at four thirty. Last week, I helped at a community event.',
      prompt: 'Escucha la nota para otro equipo. ¿Qué disponibilidad y experiencia comunica?',
      choices: [
        'A las 4:13. Ayudó el mes pasado en un evento comunitario.',
        'A las 4:30. Todavía no ha ayudado en un evento.',
        'A las 4:30. Ayudó la semana pasada en un evento comunitario.',
      ],
      correct: 2,
    },
  },
];

const listeningPractice = listening.flatMap(({ topic, name, feedback, requires, ...clips }) =>
  (['guided', 'confirm', 'later'] as const).map((stage) =>
    hongKongChoice(topic, `${name}-listen-${stage}`, 'listen', clips[stage], feedback, {
      requires,
      remediates: [hongKongFactErrors[topic]],
      ...(stage === 'guided' ? { guided: true, hint: feedback } : { review: true }),
    }),
  ),
);

type ReadingPractice = Pick<
  ListeningPractice,
  'topic' | 'name' | 'feedback' | 'requires' | 'guided' | 'confirm'
>;
const reading: ReadingPractice[] = [
  {
    topic: 'compare',
    name: 'compare',
    feedback: 'Compara los números de la misma columna: minutos con minutos y precio con precio.',
    requires: [f.costTime],
    guided: {
      stimulus:
        'The ferry takes nine minutes and costs seven Hong Kong dollars. The taxi takes eight minutes and costs forty Hong Kong dollars.',
      prompt: 'El ferry cuesta siete. ¿Cuál cuesta menos?',
      choices: ['El ferry.', 'El taxi.'],
      correct: 0,
    },
    confirm: {
      stimulus:
        'The MTR takes thirteen minutes and costs eighteen Hong Kong dollars. The ferry takes ten minutes and costs eleven Hong Kong dollars.',
      prompt: '¿Qué opción cuesta menos y cuál tarda menos?',
      choices: [
        'El metro cuesta menos y el ferry tarda menos.',
        'El ferry cuesta menos y tarda menos.',
      ],
      correct: 1,
    },
  },
  {
    topic: 'rank',
    name: 'best-route',
    feedback: 'Una alternativa debe cumplir ambos límites de la ficha.',
    requires: [f.costTime, f.threshold],
    guided: {
      stimulus:
        'Sam needs to arrive by 10:15. The ferry arrives at 10:20. The MTR arrives at 10:10.',
      prompt: 'Comprueba la hora límite. ¿Cuál llega a tiempo?',
      choices: ['El ferry.', 'El MTR.'],
      correct: 1,
    },
    confirm: {
      stimulus:
        'Ali needs to arrive by 9:45 and can spend up to twenty Hong Kong dollars. The MTR arrives at 9:40 and costs twenty-five dollars. The ferry arrives at 9:43 and costs nine dollars.',
      prompt: '¿Cuál le conviene a Ali según las dos condiciones?',
      choices: ['El ferry. Cumple ambos límites.', 'El MTR. Cumple ambos límites.'],
      correct: 0,
    },
  },
  {
    topic: 'change',
    name: 'routes',
    feedback:
      'Lee el aviso antes de usar el mapa. Identifica la entrada vigente y la hora de llegada.',
    requires: [f.directions, f.update],
    guided: {
      stimulus:
        'The North Entrance elevator is out of service. Use the South Entrance. To reach the pier, turn left at the ramp.',
      prompt: '¿Dónde giras a la izquierda antes de llegar al muelle?',
      choices: ['En el elevador.', 'En la rampa.'],
      correct: 1,
    },
    confirm: {
      stimulus:
        'Use the East Entrance. To reach the taxi, go straight to the ramp and turn right. The taxi now arrives at 11:40.',
      prompt: '¿Qué ruta y hora corresponden al aviso nuevo?',
      choices: [
        'Sigue derecho y gira a la derecha en la rampa. Llegas a las 11:40.',
        'Gira a la izquierda antes de la rampa. Llegas a las 11:20.',
      ],
      correct: 0,
    },
  },
  {
    topic: 'interview',
    name: 'interview',
    feedback: 'Relaciona cada turno con su tarea y con la disponibilidad de la persona.',
    requires: [f.availability, f.shiftQuestion],
    guided: {
      stimulus:
        'Volunteer shift: greet visitors at 2:00 p.m. or 4:00 p.m. Kai can help at 4:00 p.m.',
      prompt: '¿Qué turno coincide con la disponibilidad de Kai?',
      choices: [
        'Recibir a los visitantes a las 2:00 p. m.',
        'Recibir a los visitantes a las 4:00 p. m.',
      ],
      correct: 1,
    },
    confirm: {
      stimulus:
        'Volunteer shifts: greet visitors at 10:00 a.m. or 3:00 p.m. Jo can help at 10:00 a.m. Last week, Jo helped at a community event.',
      prompt: '¿Qué turno puede aceptar Jo y qué experiencia aporta?',
      choices: [
        'El de las 10:00 a. m. Ayudó en un evento comunitario la semana pasada.',
        'El de las 3:00 p. m. Recibió a visitantes ayer.',
      ],
      correct: 0,
    },
  },
];

const readingPractice = reading.flatMap(({ topic, name, feedback, requires, guided, confirm }) => [
  hongKongChoice(topic, `${name}-read-guided`, 'read', guided, feedback, {
    requires,
    guided: true,
    hint: feedback,
    remediates: [hongKongFactErrors[topic]],
  }),
  hongKongChoice(topic, `${name}-read-confirm`, 'read', confirm, feedback, {
    requires,
    review: true,
    remediates: [hongKongFactErrors[topic]],
  }),
]);

type WritingPrompt = [prompt: string, model: string, ...alternatives: string[]];
type WritingRepair = {
  topic: HongKongTopic;
  primary: Ref;
  id: string;
  error: LearningError;
  feedback: string;
  requires: Ref[];
  writingOnly?: true;
  targetForms?: Ref[];
  confirmationForms?: Ref[];
  confirmationAlternatives?: { answers: string[]; form: Ref }[];
  guided: WritingPrompt;
  confirm: WritingPrompt;
};

const writing: WritingRepair[] = [
  {
    topic: 'compare',
    primary: f.compare,
    id: 'comparative-form',
    error: 'hong_kong_comparative_form',
    feedback: 'Cheaper ya lleva -er. Usa more solo con la forma base expensive.',
    requires: [f.comparativeEr, f.comparativeMore],
    guided: [
      'Corrige la frase para que use una sola marca comparativa: «The ferry is more cheaper than the taxi».',
      'The ferry is cheaper than the taxi.',
      "The ferry's cheaper than the taxi.",
    ],
    confirm: [
      'En la ficha de Avery, el MTR tarda nueve minutos y el taxi tarda doce. Escribe cuál tarda menos con faster than.',
      'The MTR is faster than the taxi.',
      "The MTR's faster than the taxi.",
    ],
  },
  {
    topic: 'compare',
    primary: f.compare,
    id: 'comparative-than',
    error: 'hong_kong_comparative_than',
    feedback: 'Than conecta cheaper o faster con la segunda ruta.',
    requires: [f.comparativeEr],
    guided: [
      'Completa la comparación en una frase: «The taxi is faster ___ the ferry».',
      'The taxi is faster than the ferry.',
      "The taxi's faster than the ferry.",
    ],
    confirm: [
      'En la ficha de Kai, el MTR cuesta quince dólares y el ferry cuesta ocho. Escribe cuál cuesta menos con cheaper than.',
      'The ferry is cheaper than the MTR.',
      "The ferry's cheaper than the MTR.",
    ],
  },
  {
    topic: 'compare',
    primary: f.compare,
    id: 'compare-fact',
    error: 'hong_kong_route_fact',
    feedback: 'Comprueba qué opción cuesta menos o tarda menos antes de ordenar los nombres.',
    requires: [f.comparativeEr, f.costTime],
    guided: [
      'El ferry cuesta cinco y el taxi cuesta cincuenta. Escribe que el ferry cuesta menos.',
      'The ferry is cheaper than the taxi.',
      "The ferry's cheaper than the taxi.",
    ],
    confirm: [
      'El taxi de Ari tarda diez minutos y su MTR tarda trece. Escribe cuál tarda menos con faster than.',
      'The taxi is faster than the MTR.',
      "The taxi's faster than the MTR.",
    ],
  },
  {
    topic: 'rank',
    primary: f.superlative,
    id: 'rank-form',
    error: 'hong_kong_rank_form',
    feedback: 'Usa the cheapest para el precio mínimo. Cheapest ya tiene la forma superlativa.',
    requires: [],
    guided: [
      'Usa una sola marca superlativa en «The ferry is the most cheapest option».',
      'The ferry is the cheapest option.',
      "The ferry's the cheapest option.",
    ],
    confirm: [
      'En las fichas de Kai, el taxi tarda siete minutos, el ferry tarda once y el MTR tarda nueve. Nombra la opción más rápida con fastest.',
      'The taxi is the fastest option.',
      "The taxi's the fastest option.",
    ],
  },
  {
    topic: 'rank',
    primary: f.superlative,
    id: 'rank-fact',
    error: 'hong_kong_rank_fact',
    feedback:
      'Usa the + superlativo para decir cuál se destaca. Usa too para explicar qué límite supera.',
    requires: [f.costTime],
    targetForms: [f.threshold],
    guided: [
      'El ferry cuesta 5 dólares, el MTR cuesta 12 y el taxi cuesta 60. El ferry llega a las 10:20 y Nina necesita llegar a las 10:15. Di que el ferry es la opción más barata y que tarda demasiado para Nina.',
      'The ferry is the cheapest option, but it is too slow for Nina.',
      "The ferry's the cheapest option, but it's too slow for Nina.",
      "The ferry's the cheapest option. It's too slow for Nina.",
    ],
    confirm: [
      'Vera puede gastar hasta 30 dólares. El taxi tarda 8 minutos y cuesta 40. El MTR tarda 12 minutos y cuesta 15. El ferry tarda 20 minutos y cuesta 5. Di que el taxi es la opción más rápida y que es demasiado caro para Vera.',
      'The taxi is the fastest option, but it is too expensive for Vera.',
      "The taxi's the fastest option, but it's too expensive for Vera.",
      'The taxi is the fastest option. It is too expensive for Vera.',
      "The taxi's the fastest option. It's too expensive for Vera.",
    ],
  },
  {
    topic: 'change',
    primary: f.directions,
    id: 'directions',
    error: 'hong_kong_notice_fact',
    feedback:
      'Sigue el orden indicado. Lee dónde girar, hacia qué lado y a dónde lleva el segundo paso.',
    requires: [],
    guided: [
      'Guía a Mei por el mapa de práctica. Primero gira a la derecha en la esquina. Luego toma la rampa hacia la entrada sur. Escribe ambos pasos en orden.',
      'Turn right at the corner. Then take the ramp to the South Entrance.',
      'Turn right at the corner, then take the ramp to the South Entrance.',
    ],
    confirm: [
      'Para otra visita, guía a Omar hacia la entrada oeste. El mapa indica girar a la izquierda en el cruce peatonal y seguir derecho hasta esa entrada. Escribe ambos pasos en inglés y en ese orden.',
      'Turn left at the crosswalk. Then go straight to the West Entrance.',
      'Turn left at the crosswalk, then go straight to the West Entrance.',
    ],
  },
  {
    topic: 'rank',
    primary: f.routeRecommendation,
    id: 'recommendation-fact',
    error: 'hong_kong_rank_fact',
    feedback:
      'Comprueba las dos condiciones antes de recomendar. Menciona tanto el espacio para las maletas como el acceso sin escalones.',
    requires: [f.because],
    writingOnly: true,
    guided: [
      'Riley lleva dos maletas y necesita acceso sin escalones. En este viaje de práctica, el ferry admite una maleta y el taxi admite dos. Ambos tienen acceso sin escalones. Recomienda al equipo la opción que cumple las dos condiciones y explica por qué.',
      'I recommend a taxi because it has room for two bags and step-free access.',
      'I recommend the taxi because it has room for two bags and has step-free access.',
      'I recommend the taxi because it has step-free access and room for two bags.',
    ],
    confirm: [
      'Vera prepara otra excursión de práctica. Lleva dos maletas y necesita acceso sin escalones. El ferry de esta excursión admite dos maletas y tiene acceso sin escalones. El taxi solo admite una maleta y tiene acceso sin escalones. Recomienda la opción que cumple las dos condiciones y da tus dos razones.',
      'I recommend the ferry because it has room for two bags and step-free access.',
      'I recommend the ferry because it has room for two bags and has step-free access.',
      'I recommend the ferry because it has step-free access and room for two bags.',
    ],
  },
  {
    topic: 'change',
    primary: f.because,
    id: 'reason-order',
    error: 'hong_kong_reason_order',
    feedback:
      'Pon el motivo después de because. Si usas so, empieza con el motivo y sigue con la decisión.',
    requires: [],
    guided: [
      'Corrige el orden de la causa. Escribe que usarán la entrada sur y añade because con el motivo: el elevador de la entrada norte está fuera de servicio.',
      'We will use the South Entrance because the North Entrance elevator is out of service.',
      "We'll use the South Entrance because the North Entrance elevator is out of service.",
    ],
    confirm: [
      'El elevador de la entrada este está fuera de servicio. Avisa a Omar que usarán la entrada norte por ese motivo. Para confirmar el uso de because, escribe primero la decisión.',
      'We will use the North Entrance because the East Entrance elevator is out of service.',
      "We'll use the North Entrance because the East Entrance elevator is out of service.",
    ],
    confirmationAlternatives: [
      {
        form: f.frontReason,
        answers: [
          'Because the East Entrance elevator is out of service, we will use the North Entrance.',
        ],
      },
      {
        form: f.so,
        answers: [
          'The East Entrance elevator is out of service, so we will use the North Entrance.',
        ],
      },
    ],
  },
  {
    topic: 'change',
    primary: f.update,
    id: 'notice-fact',
    error: 'hong_kong_notice_fact',
    feedback: 'Copia la hora vigente del aviso, no la hora anterior.',
    requires: [],
    guided: [
      'El aviso del ferry cambió de las 11:20 a las 11:25. Confirma a qué hora llegarán con We will arrive.',
      'We will arrive at 11:25.',
      "We'll arrive at 11:25.",
      'At 11:25, we will arrive.',
      "At 11:25 we'll arrive.",
    ],
    confirm: [
      'El aviso del MTR cambia su hora de llegada de las 9:15 a las 9:25. Dile a Luz cuándo llegará tu grupo.',
      'We will arrive at 9:25.',
      "We'll arrive at 9:25.",
      'At 9:25, we will arrive.',
      "At 9:25 we'll arrive.",
    ],
  },
  {
    topic: 'change',
    primary: f.update,
    id: 'update-cause',
    error: 'hong_kong_reason_order',
    feedback: 'Explica primero qué van a cambiar y por qué. Añade la hora nueva.',
    requires: [f.because],
    guided: [
      'El elevador norte está fuera de servicio. Usarán la entrada sur y llegarán a las 11:25. Corrige el aviso: explica por qué usarán la entrada sur y cuándo llegarán.',
      'We will use the South Entrance because the North Entrance elevator is out of service. We will arrive at 11:25.',
      "We'll use the South Entrance because the North Entrance elevator is out of service. We'll arrive at 11:25.",
    ],
    confirm: [
      'El elevador oeste está fuera de servicio. Para su visita, Kai y tu grupo usarán la entrada este y llegarán a las 9:25. Envía un aviso que indique el cambio, su causa y la hora.',
      'We will use the East Entrance because the West Entrance elevator is out of service. We will arrive at 9:25.',
      "We'll use the East Entrance because the West Entrance elevator is out of service. At 9:25, we'll arrive.",
    ],
  },
  {
    topic: 'interview',
    primary: f.interest,
    id: 'interview-form',
    error: 'hong_kong_interview_form',
    feedback:
      'Después de would like to usa el verbo base. Para una experiencia terminada, usa el pasado simple.',
    requires: [],
    confirmationForms: [f.past],
    guided: [
      'Corrige la frase «I would like volunteer».',
      'I would like to volunteer.',
      "I'd like to volunteer.",
    ],
    confirm: [
      'La ficha ficticia de Jo dice que ayudó en un evento comunitario la semana pasada. Escribe como Jo: di que te gustaría ayudar y cuenta lo que hiciste la semana pasada.',
      'I would like to help. I helped at a community event last week.',
      "I'd like to help. Last week, I helped at a community event.",
    ],
  },
  {
    topic: 'interview',
    primary: f.interest,
    id: 'interview-fact',
    error: 'hong_kong_interview_fact',
    feedback: 'Expresa tu interés con would like to y comprueba el evento y la fecha de la ficha.',
    requires: [],
    targetForms: [f.past],
    guided: [
      'La ficha ficticia de Riley dice que ayudó en un evento de fotografía la semana pasada. Escribe como Riley: di que te gustaría ser voluntario y cuenta esa experiencia en primera persona.',
      'I would like to volunteer. I helped at a photo event last week.',
      "I'd like to volunteer. Last week, I helped at a photo event.",
    ],
    confirm: [
      'La ficha ficticia de Jo dice que ayudó en un evento comunitario el mes pasado. Escribe como Jo: di que te gustaría ser voluntario y cuenta esa experiencia en primera persona.',
      'I would like to volunteer. I helped at a community event last month.',
      "I'd like to volunteer. Last month, I helped at a community event.",
      "I'd like to volunteer. Last month I helped at a community event.",
    ],
  },
  {
    topic: 'interview',
    primary: f.past,
    id: 'interview-tense',
    error: 'tense',
    feedback:
      'Usa el pasado simple para un momento terminado. Help cambia a helped y sort a sorted.',
    requires: [f.pastRegular],
    guided: [
      'En la ficha ficticia de Riley, la actividad de fotografía ocurrió la semana pasada. Corrige el verbo en «I help at a photo event last week».',
      'I helped at a photo event last week.',
      'Last week, I helped at a photo event.',
    ],
    confirm: [
      'En su ficha ficticia, Vera organizó libros ayer. Escribe lo que hizo en primera persona, con el verbo sort en pasado.',
      'I sorted books yesterday.',
      'Yesterday, I sorted books.',
    ],
  },
];

const writingPractice = writing.flatMap(
  ({
    topic,
    primary,
    id,
    error,
    feedback,
    requires,
    writingOnly,
    targetForms,
    confirmationForms,
    confirmationAlternatives,
    guided,
    confirm,
  }) => {
    const answers = confirm.slice(1);
    const alternates = confirmationAlternatives?.map((alternative) => ({
      ...alternative,
      replacesPrimary: true as const,
    }));
    return [
      hongKongWrite(topic, `repair-${id}`, guided[0], guided.slice(1), feedback, {
        primary,
        writingOnly,
        targetForms,
        requires,
        guided: true,
        hint: feedback,
        remediates: [error],
      }),
      hongKongWrite(
        topic,
        `confirm-${id}`,
        confirm[0],
        [...answers, ...(alternates ?? []).flatMap(({ answers }) => answers)],
        feedback,
        {
          primary,
          writingOnly,
          targetForms: confirmationForms ?? targetForms,
          requires,
          ...(alternates && {
            demonstrated: [{ answers, form: primary, replacesPrimary: true }, ...alternates],
          }),
          review: true,
          remediates: [error],
        },
      ),
    ];
  },
);

const reasonFollowup = hongKongWrite(
  'change',
  'confirm-reason-order-north',
  'En otra visita, el elevador de la entrada sur está fuera de servicio. Explica a Kai que usarán la entrada norte por ese motivo. Usa because después de la decisión.',
  [
    'We will use the North Entrance because the South Entrance elevator is out of service.',
    "We'll use the North Entrance because the South Entrance elevator is out of service.",
  ],
  'Usar la entrada norte es la decisión. El elevador sur fuera de servicio es el motivo que va después de because.',
  { primary: f.because, review: true, remediates: ['hong_kong_reason_order'] },
);

export const hongKongPractice = [
  ...writingPractice,
  reasonFollowup,
  ...listeningPractice,
  ...readingPractice,
];
