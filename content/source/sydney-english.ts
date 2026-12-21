import type { LearningError } from '@lingoquest/contracts';
import type { RiskTurn } from '@lingoquest/course-pack';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import { message, type Frame } from './instruction-frames';
import { series, type Task } from './sydney-activities';
import { topics, line, type Scene } from './sydney-lessons';

const notices = ['the advisory', 'the notice', 'the bulletin', 'the report'];
const places = ['the exposed section', 'the bridge', 'the beach', 'the park'];
const locations = ['el tramo expuesto', 'el puente', 'la playa', 'el parque'];
const routes = ['the sheltered trail', 'the garden', 'the library', 'the studio'];
const routesEs = ['el sendero resguardado', 'el jardín', 'la biblioteca', 'el estudio'];
const hours = ['eleven', 'ten', 'two', 'noon'];
const when = ['las once', 'las diez', 'las dos', 'el mediodía'];
const service = ['the ferry', 'the bus', 'the train', 'the lift'];
const serviceEs = ['el ferry', 'el autobús', 'el tren', 'el ascensor'];
const trips = ['the outing', 'the trip', 'the walk', 'the workshop'];
const tripsEs = ['la salida', 'el viaje', 'la caminata', 'el taller'];
const vehicle = (i: number) =>
  i ? [service[i]] : ['the ferry', 'the harbor ferry', 'the harbour ferry'];
const namedServices = (i: number) => vehicle(i).map((name) => name + ' service');
const serviceSubjects = (i: number) => [...vehicle(i), ...namedServices(i)];
// The other clause identifies the service. Keep the recorded model first.
// La otra cláusula identifica el servicio. El modelo grabado sigue en primer lugar.
const serviceStatus = (i: number, status: string, model: 'name' | 'it' | "it's" = 'name') => {
  const named = ['the service', ...serviceSubjects(i)].map((name) => name + ' ' + status);
  const pronouns = ['it ' + status];
  if (status.startsWith('is ')) pronouns.push("it's " + status.slice(3));
  if (model === "it's") pronouns.reverse();
  return model === 'name' ? [...named, ...pronouns] : [...pronouns, ...named];
};
const exposed = (i: number) =>
  i
    ? [places[i]]
    : [
        places[0],
        'the exposed part of the trail',
        'the exposed section of the trail',
        'the exposed part of the coastal trail',
        'the exposed section of the coastal trail',
      ];
const open = (i: number) =>
  i
    ? [routes[i]]
    : [routes[0], 'the sheltered route', 'the sheltered path', 'the sheltered part of the trail'];
const currentStatus = (subjects: string[], status: 'open' | 'closed') =>
  subjects.flatMap((p) => [
    p + ' is ' + status,
    p + ' is still ' + status,
    p + ' remains ' + status,
    ...(status === 'closed' ? [p + ' has been closed'] : []),
  ]);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const pair = (a: string[], b: string[]): Frame[] => [
  [a, b],
  [b, a],
];
const one = (prompt: string, answers: string[], other?: string[]) =>
  message(prompt, [[answers]], undefined, other ? [[other]] : undefined);
function write(
  scene: Scene,
  turn: RiskTurn,
  key: string,
  hint: string,
  facts: LearningError[],
  forms: LearningError[],
  task: (i: number) => Task,
) {
  return series(scene, topics[scene][0], key, turn, hint, facts, forms, [0, 1, 2, 3].map(task));
}
function replies(
  step: TravelExerciseStep,
  speaker: string,
  lines: [string, string][],
  groups?: number[][],
) {
  step.storyReplies = lines.map(([en, es], i) => ({
    speaker,
    line: line(en, es),
    answers: (groups?.[i] ?? [i]).map((n) => step.exercise.acceptedAnswers[n]),
  }));
}
const closed = (i: number) =>
  currentStatus(exposed(i), 'closed').flatMap((claim) =>
    (i ? [''] : ['', ' until further notice']).map((duration) => cap(claim) + duration + '.'),
  );
// The guide relays the park advisory. Only the main scene has that named source.
// La guía transmite el aviso del parque. Solo la escena principal tiene esa fuente.
const report = (i: number) => [
  ...['', 'latest ', 'current '].map((kind) => 'the ' + kind + notices[i].slice(4)),
  ...(i
    ? []
    : ['the guide', 'the park advisory', 'the latest park advisory', 'the current park advisory']),
];
const attribution = (sources: string[], confirmed = false) => [
  '',
  ...sources.flatMap((n) => [
    cap(n) + ' says',
    cap(n) + ' says that',
    ...(confirmed ? [cap(n) + ' confirms that'] : []),
  ]),
];
// Keep each location attached to its own fact, even when the report changes order.
// Cada lugar se vincula con su dato aunque se cambie el orden del informe.
const coastalPlaces = ['at Bondi', 'in Bondi', 'on the Bondi coast'];
const location = (i: number, ferry = false): Frame =>
  i
    ? []
    : [['', 'in Sydney', ...(ferry ? ['at Circular Quay', 'from Circular Quay'] : coastalPlaces)]];
// Attach each place to its own subject before clauses change order.
// Vincula el lugar con su sujeto antes de cambiar el orden de las cláusulas.
const coastalSubjects = (i: number, subjects: string[]) =>
  i
    ? subjects
    : subjects.flatMap((subject) => [
        subject,
        ...coastalPlaces.map((place) => subject + ' ' + place),
      ]);
const closureFact = (i: number): Frame => [attribution(report(i), true), closed(i), ...location(i)];
const forecasts = (i: number) =>
  ['could', 'may', 'might'].flatMap((m) =>
    ['There ' + m + ' be gusts', 'Gusts ' + m + ' occur', 'Gusts ' + m + ' hit the coast'].flatMap(
      (s) => [s + ' at ' + hours[i] + '.', 'At ' + hours[i] + ', ' + s.toLowerCase() + '.'],
    ),
  );
const forecastFact = (i: number): Frame => [attribution(report(i)), forecasts(i), ...location(i)];
const awaitingConfirmation = (i: number) =>
  [
    'the service',
    ...namedServices(i).filter((name) => !name.includes('harbour')),
    service[i].slice(4) + ' service',
  ].flatMap((subject) =>
    ['', ' by the operator'].map(
      (agent) => cap(subject) + ' is subject to confirmation' + agent + '.',
    ),
  );
const uncertain = (i: number) =>
  // The shared English key already normalizes harbour to harbor.
  // La clave compartida del inglés ya normaliza harbour como harbor.
  serviceSubjects(i)
    .filter((name) => !name.includes('harbour'))
    .flatMap((v) => [
      ...['might', 'may', 'could'].flatMap((modal) =>
        [' still be ', ' be '].flatMap((link) =>
          ['running', 'operating'].map((verb) => cap(v) + ' ' + modal + link + verb + '.'),
        ),
      ),
      cap(v) + ' has not been confirmed.',
      'We need to confirm whether ' + v + ' is running.',
      'We need to confirm whether ' + v + ' is operating.',
      'We should check ' + v + ' before deciding.',
    ])
    .concat(
      awaitingConfirmation(i),
      vehicle(i)
        .filter((v) => !v.includes('harbour'))
        .map((v) => 'We have not heard from ' + v + ' operator yet.'),
      i
        ? []
        : [
            'We should check the service before deciding.',
            'We need to confirm whether the service is running.',
            'We need to confirm whether the service is operating.',
          ],
    );
const pendingFact = (i: number): Frame => [
  attribution(report(i)),
  uncertain(i),
  ...location(i, true),
];
// The general forecast covers wind and showers. The advisory repeats only the showers.
// El pronóstico general cubre viento y chubascos. El aviso solo repite los chubascos.
const forecastSources = ['the radio', 'the forecast'];
const localDetails: Frame[] = [
  [
    [...attribution(report(0), true), 'but', 'whereas'],
    currentStatus(open(0), 'open').map((claim) => cap(claim) + '.'),
    ...location(0),
  ],
  [
    attribution([...forecastSources, ...report(0)]),
    ['Showers are likely after noon.', 'Showers are still likely after noon.'],
    ...location(0),
  ],
  [
    attribution(forecastSources),
    ['Light winds are expected along the coast.', 'Along the coast, winds should stay light.'],
    ...location(0),
  ],
];
// Supporting facts keep their own places and sources at any clause boundary.
// Cada dato de apoyo conserva su lugar y su fuente en cualquier límite de cláusula.
function withDetails(i: number, blocks: Frame[]) {
  if (i) return blocks.flat();
  const boundary = [['']];
  return [...boundary, ...blocks.flatMap((block) => [...block, ...boundary])];
}
function reportMessage(i: number, details: Frame[], ...args: Parameters<typeof message>) {
  return {
    ...message(...args),
    ...(!i && { details: [...localDetails, ...details] }),
  };
}
const facts: LearningError[] = [
  'risk_source',
  'risk_scope',
  'risk_probability',
  'risk_time',
  'risk_location',
  'risk_status',
  'risk_inference',
  'risk_evidence',
];
export const closure = write(
  'notice',
  'closure',
  'closure',
  'Precisa qué parte está cerrada. Puedes citar la fuente. El cierre ya está confirmado.',
  facts,
  [],
  (i) =>
    reportMessage(
      i,
      [pendingFact(i)],
      'Informa el cierre confirmado de ' + locations[i] + '. Fuente oficial: ' + notices[i] + '.',
      [
        withDetails(i, [closureFact(i)]),
        withDetails(i, [closureFact(i), forecastFact(i)]),
        withDetails(i, [forecastFact(i), closureFact(i)]),
      ],
    ),
);
export const gusts = write(
  'notice',
  'gusts',
  'gusts',
  'Mantén la hora y expresa posibilidad con may, might o could.',
  facts,
  [],
  (i) => {
    return reportMessage(
      i,
      [pendingFact(i)],
      'Según ' +
        notices[i] +
        ', podría haber ráfagas a ' +
        when[i] +
        '. Informa esa posibilidad con un modal.',
      [
        withDetails(i, [forecastFact(i)]),
        withDetails(i, [forecastFact(i), closureFact(i)]),
        withDetails(i, [closureFact(i), forecastFact(i)]),
      ],
      undefined,
      [[['Gusts are possible at ' + hours[i] + '.']]],
    );
  },
);
export const unknown = write(
  'notice',
  'unknown',
  'unknown',
  'Indica qué falta comprobar. Un estado desconocido no confirma una suspensión.',
  facts,
  [],
  (i) =>
    reportMessage(
      i,
      [closureFact(i), forecastFact(i)],
      'No hay respuesta sobre ' +
        serviceEs[i] +
        '. Di que aún podría funcionar o que hay que verificar el servicio.',
      [withDetails(i, [pendingFact(i)])],
    ),
);
export const update = write(
  'notice',
  'update',
  'update',
  'Reúne los tres datos en un mensaje. No presentes las ráfagas como seguras ni el servicio como cancelado.',
  facts,
  [],
  (i) =>
    reportMessage(
      i,
      [],
      'Envía un informe breve. Menciona en cualquier orden las posibles ráfagas a ' +
        when[i] +
        ', el cierre confirmado de ' +
        locations[i] +
        ' y la duda sobre ' +
        serviceEs[i] +
        '.',
      [
        withDetails(i, [closureFact(i), forecastFact(i), pendingFact(i)]),
        withDetails(i, [forecastFact(i), closureFact(i), pendingFact(i)]),
        withDetails(i, [pendingFact(i), closureFact(i), forecastFact(i)]),
        withDetails(i, [pendingFact(i), forecastFact(i), closureFact(i)]),
        withDetails(i, [forecastFact(i), pendingFact(i), closureFact(i)]),
        withDetails(i, [closureFact(i), pendingFact(i), forecastFact(i)]),
      ],
    ),
);
// Keep the whole question available as a model with or without a polite ending.
// Conserva la pregunta completa como modelo con o sin la fórmula de cortesía final.
const question = (forms: string[]): Frame => [forms, ['', 'please?']];
const confirmations = (claim: string, requests: string[]) =>
  requests.flatMap((request) =>
    ['whether', 'if'].map((link) => [request, link, claim].join(' ') + '?'),
  );
export const follow = write(
  'views',
  'follow',
  'follow',
  'Pregunta a la guía por el estado actual. Después de whether usa sujeto y verbo.',
  ['risk_scope', 'risk_status'],
  ['question_order'],
  (i) =>
    message(
      'Pregunta si ' +
        locations[i] +
        ' sigue cerrado. Puedes hacer una pregunta directa o pedir confirmación.',
      [
        question(
          exposed(i).flatMap((p) => [
            'Is ' + p + ' still closed?',
            ...confirmations(p + ' is still closed', [
              'Can you confirm',
              'Can you tell me',
              'Could you confirm',
              'Could you tell me',
            ]),
          ]),
        ),
      ],
    ),
);
follow.storyReply = {
  speaker: 'Guía',
  line: line(
    'Yes, the exposed section is still closed. The sheltered trail is open for now. I can’t promise it will stay open.',
    'Sí, el tramo expuesto sigue cerrado. El sendero resguardado está abierto por ahora. No puedo prometer que seguirá así.',
  ),
};
const concession: LearningError[] = [
  'risk_concession',
  'risk_scope',
  'risk_status',
  'risk_counter',
  'risk_contrast',
];
const people = ['the group', 'the team', 'the class', 'the crew'];
export const although = write(
  'views',
  'although',
  'concede',
  'Concede primero o al final que el lugar está abierto. El cansancio sigue siendo el argumento principal.',
  concession,
  ['risk_double'],
  (i) => {
    const a = currentStatus(coastalSubjects(i, open(i)), 'open');
    const b = [people[i] + ' is already tired', people[i] + ' is tired'];
    return message(
      'Usa although para reconocer que ' +
        routesEs[i] +
        ' está abierto. Señala que ' +
        people[i] +
        ' ya está cansado.',
      [
        [a.map((s) => 'Although ' + s + ','), b.map((s) => s + '.')],
        [b.map(cap), a.map((s) => 'although ' + s + '.')],
      ],
      undefined,
      [
        [a.map((s) => cap(s) + ','), b.map((s) => 'but ' + s + '.')],
        [a.map((s) => 'Even though ' + s + ','), b.map((s) => s + '.')],
      ],
    );
  },
);
export const whereas = write(
  'views',
  'whereas',
  'contrast',
  'Contrasta dos hechos con whereas. Cada estado debe conservar su lugar.',
  concession,
  [],
  (i) => {
    const a = currentStatus(coastalSubjects(i, open(i)), 'open'),
      b = currentStatus(coastalSubjects(i, exposed(i)), 'closed');
    const both = (word: string): Frame[] => [
      [a.map((s) => cap(s) + ','), b.map((s) => word + ' ' + s + '.')],
      [b.map((s) => cap(s) + ','), a.map((s) => word + ' ' + s + '.')],
    ];
    return message(
      'Contrasta con whereas dos hechos: ' +
        routesEs[i] +
        ' está abierto y ' +
        locations[i] +
        ' está cerrado.',
      [
        ...both('whereas'),
        ...[
          [a, b],
          [b, a],
        ].map(([left, right]) => [
          left.map((s) => 'Whereas ' + s + ','),
          right.map((s) => s + '.'),
        ]),
      ],
      undefined,
      [...both('but'), ...both('while')],
    );
  },
);
export const even = write(
  'views',
  'even',
  'even',
  'Presenta la mejora como una posibilidad. El cierre sigue vigente.',
  concession,
  [],
  (i) => {
    const condition = [
      'the sky clears',
      'the rain stops',
      'the wind changes',
      'the weather improves',
    ][i];
    const outcome = [
      ...coastalSubjects(i, exposed(i)).flatMap((p) => [
        p + ' is still closed',
        p + ' remains closed',
        p + ' will stay closed',
        p + ' will remain closed',
      ]),
      'the closure still applies',
    ];
    return message(
      'Usa even if con «' +
        condition +
        '». Aun en ese caso se mantiene el cierre de ' +
        locations[i] +
        '.',
      [
        [['Even if ' + condition + ','], outcome.map((s) => s + '.')],
        [outcome.map(cap), ['even if ' + condition + '.']],
      ],
    );
  },
);
const fatigue = [
  'the group is tired',
  'we are tired',
  'the group is already tired',
  'we are already tired',
];
const fatigueReasons = fatigue.map((fact) => 'because ' + fact + '.');
const amenities = ['seats', 'step-free access'];
const accessReasons = amenities.flatMap((feature, index) => [
  'because it has ' + feature + '.',
  'because it has ' + feature + ' and ' + amenities[1 - index] + '.',
]);
export const propose = write(
  'options',
  'propose',
  'propose',
  'Propón una opción con un motivo o una condición. Todavía falta confirmar el servicio.',
  ['risk_access', 'risk_alternative', 'risk_inference', 'risk_evidence'],
  [],
  (i) => {
    const a = i ? ['the park', 'the park', 'the library', 'the garden'][i] : 'the sheltered trail';
    return message(
      'Elige una propuesta. ' +
        (i
          ? 'El grupo está cansado. Hay asientos y acceso sin escalones en ' +
            a +
            ' y no se ha confirmado ' +
            serviceEs[i] +
            '. '
          : 'Usa el plano y el mensaje del grupo. ') +
        'Puedes sugerir el lugar con asientos, usar el servicio solo si funciona o aplazar por cansancio. Empieza con We could.',
      [
        [
          ['We could take', 'We could use'],
          serviceSubjects(i),
          ['if', 'only if'],
          ['is running', 'is operating', 'is confirmed'].flatMap((status) =>
            serviceStatus(i, status, "it's").map((clause) => clause + '.'),
          ),
        ],
        [['We could use', 'We could take'], i ? [a] : open(i), accessReasons],
        [['We could postpone', 'We could put off'], [trips[i]], fatigueReasons],
      ],
    );
  },
);
replies(propose, 'Luz', [
  [
    "That's an option if the operator confirms our sailing. Let's ask.",
    'Es una posibilidad si el operador confirma la salida. Preguntemos.',
  ],
  [
    "The south entrance looks promising. Let's check for changes.",
    'La entrada sur parece una buena opción. Revisemos si hay cambios.',
  ],
  [
    "A rest would help. Let's check our alternatives before we agree.",
    'Nos vendría bien descansar. Veamos las alternativas antes de decidir.',
  ],
]);
const stopped = (i: number) =>
  [...serviceSubjects(i), 'the service'].flatMap((v) => [
    v + ' is suspended',
    v + ' is not running',
    v + ' is not operating',
  ]);
const contingencies = (i: number) =>
  [
    ...['is suspended', 'stops running'].flatMap((status) =>
      serviceStatus(i, status).filter((s) => !s.includes('harbour')),
    ),
    ...stopped(i).filter((s) => s.includes(' is not ') && !s.includes('harbour')),
    'it is not running',
    'it is not operating',
  ].map((clause) => 'if ' + clause);
const delay = (i: number) => ['we will postpone ', 'we will put off '].map((p) => p + trips[i]);
function conditional(intro: string, conditions: string[], actions: string[]): Frame[] {
  return [
    [conditions.map((c) => cap(intro) + ' ' + c + ','), actions.map((a) => a + '.')],
    [actions.map(cap), conditions.map((c) => intro + ' ' + c + '.')],
  ];
}
export const first = write(
  'change',
  'first',
  'first',
  'Usa if con presente y will con el verbo base. Puedes empezar por la consecuencia. En este ejercicio una suspensión deja el servicio sin funcionar.',
  ['risk_reverse', 'risk_status', 'risk_scope'],
  ['risk_first', 'risk_would'],
  (i) =>
    message(
      'Acuerdo hipotético para una posibilidad real. Si suspenden ' +
        serviceEs[i] +
        ', aplazaremos ' +
        tripsEs[i] +
        '. Usa if y will. Puedes usar postpone o put off.',
      conditional('if', stopped(i), delay(i)),
      undefined,
      [
        ...conditional(
          'unless',
          serviceSubjects(i).map((v) => v + ' is running'),
          delay(i),
        ),
        ...conditional(
          'if',
          stopped(i),
          delay(i).map((action) => action.replace('will ', '')),
        ),
      ],
    ),
);
export const second = write(
  'change',
  'second',
  'second',
  'En la versión formal imagina que organizas la actividad con If I were. Usa would en la consecuencia.',
  ['risk_reverse', 'risk_scope'],
  ['risk_second', 'risk_would'],
  (i) => {
    const cond = ['i were organizing ' + trips[i]],
      actions = [
        'i would check ' + notices[i] + ' first',
        'i would check the latest ' + notices[i].slice(4) + ' first',
        'i would check the current ' + notices[i].slice(4) + ' first',
      ];
    const forms = (word: string) =>
      conditional(
        'if',
        cond.map((c) => c.replace('were', word)),
        actions,
      ).map((frame) => frame.map((slot) => slot.map((s) => s.replace(/\bi\b/g, 'I'))));
    return message(
      'Si organizaras ' +
        tripsEs[i] +
        ', primero consultarías ' +
        notices[i] +
        '. Usa el registro formal con If I were organizing y would.',
      forms('were'),
      undefined,
      forms('was'),
    );
  },
);
// Bind each action to its condition before changing order. If one clause uses
// “it”, the other must identify the vehicle, never another bare pronoun.
// Vincula cada acción a su condición antes de invertir el orden. Si una cláusula
// usa «it», la otra debe nombrar el vehículo, sin repetir el pronombre.
function serviceConditional(i: number, link: 'unless' | 'in case' | 'if'): Frame[] {
  const check = link === 'in case';
  const status = link === 'if' ? 'is not suspended' : 'is suspended';
  const subjects = serviceStatus(i, status, check ? 'it' : 'name');
  const objects = check ? serviceSubjects(i) : vehicle(i);
  const action = check ? 'we will check ' : 'we will take ';
  const clauses = subjects.flatMap((subject) => {
    const namesVehicle = vehicle(i).some((name) => subject.startsWith(name + ' '));
    const choices = namesVehicle ? [...objects, 'it'] : objects;
    return choices.map((object) => [link + ' ' + subject, action + object]);
  });
  return [
    [clauses.map(([c, a]) => cap(c) + ', ' + a + '.')],
    [clauses.map(([c, a]) => cap(a) + ' ' + c + '.')],
  ];
}
export const unless = write(
  'change',
  'unless',
  'unless',
  'Mantén la excepción. Sin servicio no se puede hacer el viaje.',
  ['risk_unless', 'risk_reverse', 'risk_scope'],
  ['risk_first'],
  (i) =>
    message(
      'Ya se confirmó ' +
        serviceEs[i] +
        ' en este ensayo. Di que lo tomarán a menos que suspendan el servicio. Usa unless y will.',
      serviceConditional(i, 'unless'),
      undefined,
      serviceConditional(i, 'if'),
    ),
);
export const precaution = write(
  'change',
  'precaution',
  'precaution',
  'Con in case la consulta se hace antes de saber si el servicio está suspendido.',
  ['risk_precaution', 'risk_reverse', 'risk_scope'],
  ['risk_first'],
  (i) =>
    message(
      'Verificarán el servicio de ' + serviceEs[i] + ' por si está suspendido. Usa in case y will.',
      serviceConditional(i, 'in case'),
    ),
);
export const request = write(
  'change',
  'request',
  'request',
  'Pide una comprobación. La pregunta sola no confirma el servicio.',
  ['risk_scope', 'risk_inference'],
  ['question_order'],
  (i) => {
    const starts = ['Could you check', 'Can you check'];
    return {
      writingOnly: [1, 2],
      ...message(
        'Pide a la guía que compruebe si funciona ' + serviceEs[i] + '. Usa Can you o Could you.',
        [
          ...['running', 'operating'].map((verb) => [
            starts,
            ['whether', 'if'],
            serviceSubjects(i),
            ['is ' + verb + '?', 'is ' + verb + ', please?'],
          ]),
          [starts, vehicle(i), ['service?', 'service, please?']],
        ],
      ),
    };
  },
);
request.storyReply = {
  speaker: 'Guía',
  line: line(
    "I'll check the ferry service. If it's suspended, let's postpone the outing. Which sailing should I ask about?",
    'Voy a consultar el ferry. Si se suspende, aplacemos la salida. ¿Qué horario te interesa?',
  ),
};
export const dispatch = write(
  'change',
  'dispatch',
  'request',
  'Elige una salida concreta. Espera la respuesta del operador.',
  ['risk_time', 'risk_scope'],
  ['question_order'],
  (i) => ({
    writingOnly: [0, 2, 4],
    ...message(
      'Pide consultar ' +
        serviceEs[i] +
        ' de las diez, las once o el mediodía. Usa Could you check the… o Is the… running?',
      ["ten o'clock", "eleven o'clock", 'noon'].flatMap((t) => [
        [
          ['Could you check the', 'Can you check the', 'Could you please check the'],
          [t],
          vehicle(i).flatMap((s) => [s.slice(4) + '?', s.slice(4) + ', please?']),
        ],
        [['Is the'], [t], ...question(vehicle(i).map((s) => s.slice(4) + ' running?'))],
      ]),
    ),
  }),
);
replies(
  dispatch,
  'Guía',
  [
    [
      "The operator confirms the ten o'clock ferry is running. There's a ramp and there are seats.",
      'El operador confirma el ferry de las diez. Hay rampa y asientos.',
    ],
    [
      "The operator says the eleven o'clock ferry is suspended. We can't take that sailing.",
      'El operador informa que el ferry de las once está suspendido. No podemos tomarlo.',
    ],
    [
      "The operator can't confirm the noon ferry yet. It may run, but we don't know.",
      'El operador aún no confirma la salida del mediodía. Podría funcionar, pero no lo sabemos.',
    ],
  ],
  [
    [0, 1],
    [2, 3],
    [4, 5],
  ],
);
const recommendations: LearningError[] = [
  'risk_reverse',
  'risk_alternative',
  'risk_evidence',
  'risk_inference',
  'risk_access',
  'risk_superseded',
  'risk_status',
];
const openings = ['I would recommend', 'I recommend', 'I would suggest', 'I suggest'];
const later = (i: number) => ['postponing ' + trips[i], 'putting off ' + trips[i]];
// Only the operator's confirmed sailing can be named in the final recommendation and handover.
// Solo se puede nombrar la salida confirmada por el operador en la recomendación y el informe final.
const confirmedServices = (i: number) => [
  ...serviceSubjects(i),
  ...(!i ? serviceSubjects(i).map((name) => name.replace(/^the /, "the ten o'clock ")) : []),
];
const alternatives = (i: number) =>
  confirmedServices(i).flatMap((v) => ['taking ' + v, 'using ' + v]);
export const revise = write(
  'decision',
  'revise',
  'revise',
  'Usa Now o Given the latest advisory para actualizar la propuesta. Recomienda una opción con -ing y justifícala con because.',
  recommendations,
  ['risk_recommend', 'risk_would'],
  (i) => {
    const intro = [
      'Now',
      'Given the latest advisory,',
      'Given the current advisory,',
      'Based on the available evidence,',
    ];
    const propose = [intro, openings];
    return message(
      (i
        ? 'Ya se confirmó ' +
          serviceEs[i] +
          (i === 3 ? ' con espacio para el grupo. ' : ' con asientos. ') +
          'El grupo está cansado. '
        : 'Revisa el mensaje de la guía. Solo puedes usar la salida consultada. ') +
        'Actualiza tu propuesta con Now I recommend o Given the latest advisory, I suggest. Recomienda ' +
        serviceEs[i] +
        (i === 3 ? ' por el espacio' : ' por los asientos') +
        ' solo si se confirmó o aplaza ' +
        tripsEs[i] +
        ' por el cansancio.',
      [
        [
          ...propose,
          alternatives(i),
          i === 3
            ? ['because it has room for the group.']
            : [
                'because it has seats.',
                'because we can rest on board.',
                ...(!i
                  ? ['step-free access', 'a ramp'].flatMap((feature) => [
                      'because it has seats and ' + feature + '.',
                      'because it has ' + feature + ' and seats.',
                    ])
                  : []),
              ],
        ],
        [...propose, later(i), fatigueReasons],
      ],
    );
  },
);
replies(revise, 'Sam', [
  [
    "But what if the ferry stops running? What's our backup?",
    '¿Y si el ferry deja de funcionar? ¿Qué otra opción tenemos?',
  ],
  [
    "But the sky is clear now. Why can't we take the shorter trail?",
    'Pero ya está despejado. ¿Por qué no podemos ir por el sendero más corto?',
  ],
]);
const objections = [
  'the sky is clear',
  'the rain has stopped',
  'the wind is light',
  'the weather has improved',
];
const reason = (i: number) => {
  const south = 'the south entrance is closed';
  const limits = [
    ...exposed(i).map((p) => p + ' is still closed'),
    ...currentStatus(exposed(i), 'closed').filter((s) => !s.endsWith(' is still closed')),
  ];
  return [
    ...limits,
    ...currentStatus(['the south entrance'], 'closed'),
    ...limits.map((s) => s + '. ' + cap(south)),
    ...limits.map((s) => s + ' until further notice'),
    ...currentStatus(coastalSubjects(i, exposed(i)), 'closed').filter((s) => !limits.includes(s)),
  ];
};
const fallbackPlans = (i: number) =>
  delay(i).flatMap((action) =>
    contingencies(i).flatMap((condition) => [action + ' ' + condition, condition + ', ' + action]),
  );
export const defend = write(
  'decision',
  'defend',
  'defend',
  'Contesta la objeción concreta. Reconoce una ventaja y presenta la restricción o la medida de respaldo.',
  [...recommendations, 'risk_counter', 'risk_concession'],
  ['risk_double', 'risk_first'],
  (i) =>
    message(
      (i
        ? 'Sam pregunta qué harán si el servicio se interrumpe. '
        : 'Responde a Sam según tu recomendación. ') +
        'Con although reconoce que el servicio funciona y añade que aplazarán ' +
        tripsEs[i] +
        ' si se suspende.' +
        (i
          ? ''
          : ' Si decidiste aplazar, reconoce el cielo despejado y recuerda el cierre del tramo expuesto o de la entrada sur.'),
      [
        [
          confirmedServices(i).flatMap((v) => [
            'Although ' + v + ' is running,',
            'Although ' + v + ' is operating,',
          ]),
          fallbackPlans(i).map((plan) => plan + '.'),
        ],
        [
          fallbackPlans(i).map(cap),
          confirmedServices(i).flatMap((v) => [
            'although ' + v + ' is running.',
            'although ' + v + ' is operating.',
          ]),
        ],
        ...(!i
          ? [
              [['Although ' + objections[i] + ','], reason(i).map((s) => s + '.')],
              [reason(i).map(cap), ['although ' + objections[i] + '.']],
            ]
          : []),
      ],
    ),
);
const change = [
  ['the service', ...namedServices(0)].map((name) => name + ' changes'),
  ['the lift stops working'],
  ['the ramp closes'],
  ['the weather changes'],
];
const checks = [
  'we should reassess the plan',
  'we should review the decision again',
  'we should reassess our decision',
  'we should review our decision',
  'we should review our decision again',
];
export const trigger = write(
  'decision',
  'trigger',
  'trigger',
  'Indica con if qué cambio obliga a volver a evaluar el acuerdo.',
  ['risk_trigger', 'risk_reverse', 'risk_time'],
  ['risk_first'],
  (i) =>
    message(
      'Propón volver a revisar el plan si ' +
        [
          'cambia el servicio',
          'el ascensor deja de funcionar',
          'cierran la rampa',
          'cambia el tiempo',
        ][i] +
        '. Usa we should y reassess o review the decision again.',
      conditional('if', change[i], checks),
    ),
);
trigger.storyReply = {
  speaker: 'Luz',
  line: line(
    "We agree. Let's review our decision if the service changes. Please send the update to the team.",
    'De acuerdo. Revisemos la decisión si cambia el servicio. Avisa al resto del equipo.',
  ),
};
export const notify = write(
  'decision',
  'notify',
  'notify',
  'Primer párrafo: da el motivo. Segundo: comunica el acuerdo y cuándo revisarlo. Separa los párrafos con una línea en blanco.',
  [...recommendations, 'risk_trigger', 'risk_grouping', 'risk_paragraph'],
  [],
  (i) => {
    const review = conditional('if', change[i], checks);
    const forms: Frame[] = [];
    for (const [why, what] of [
      [
        confirmedServices(i).flatMap((v) => [cap(v) + ' is running.', cap(v) + ' is operating.']),
        [...confirmedServices(i), 'it'].map((v) => 'We agreed to take ' + v + '.'),
      ],
      [
        fatigue.map((fact) => cap(fact) + '.'),
        ['We agreed to postpone ' + trips[i] + '.', 'We agreed to put off ' + trips[i] + '.'],
      ],
    ]) {
      for (const cond of review) forms.push([why, what, ...cond]);
    }
    const m = message(
      (i
        ? 'Ensayo: se acordó tomar ' + serviceEs[i] + ', que está en servicio. '
        : 'Informa a quien faltó. Respeta el acuerdo. ') +
        'Dos párrafos con una línea en blanco. Primero indica que ' +
        serviceEs[i] +
        ' funciona' +
        (i ? '' : ' o que el grupo está cansado si aplazaron') +
        '. Luego escribe We agreed to y la acción. Agrega que deben revisar el plan si ' +
        [
          'cambia el servicio',
          'el ascensor deja de funcionar',
          'cierran la rampa',
          'cambia el tiempo',
        ][i] +
        '.',
      i ? forms.slice(0, 2) : forms,
    );
    return { ...m, answers: m.answers.map((a) => a.replace('. ', '.\n\n')) };
  },
);
notify.storyReply = {
  speaker: 'Sam',
  line: line(
    'Thanks for the update. The team has the plan and knows when to check again.',
    'Gracias por avisar. El equipo tiene el plan y sabe cuándo volver a consultarlo.',
  ),
};
const rooms = ['hall', 'studio', 'library', 'school'];
const equipment = ['a ramp', 'a lift', 'seats', 'a ground floor entrance'];
const accessQuestions = (i: number) =>
  (i ? [''] : ['', ' for wheelchair users', ' for both sessions']).map(
    (scope) => equipment[i] + scope,
  );
export const askRoom = write(
  'event',
  'askRoom',
  'askRoom',
  'Usa Does con have o pide confirmar con whether y has.',
  ['risk_access', 'risk_location'],
  ['question_order'],
  (i) => ({
    writingOnly: [1],
    ...message(
      'Consulta a la administración si hay ' +
        [
          'rampa en el salón',
          'ascensor en el estudio',
          'asientos en la biblioteca',
          'entrada en planta baja en la escuela',
        ][i] +
        '.',
      [
        question(
          accessQuestions(i).map((feature) => 'Does the ' + rooms[i] + ' have ' + feature + '?'),
        ),
        question(
          accessQuestions(i).flatMap((feature) => [
            ...confirmations('the ' + rooms[i] + ' has ' + feature, [
              'Could you confirm',
              'Can you confirm',
            ]),
            (i === 2 ? 'Are there ' : 'Is there ') + feature + ' in the ' + rooms[i] + '?',
          ]),
        ),
      ],
    ),
  }),
);
askRoom.storyReply = {
  speaker: 'Guía',
  line: line(
    'I have the answer from the center. The hall has a ramp for both sessions. You can book it until noon.',
    'Tengo la respuesta del centro. El salón tiene rampa para ambos turnos. Puedes reservarlo hasta el mediodía.',
  ),
};
export const capacity = write(
  'event',
  'capacity',
  'capacity',
  'Di en cuántos grupos dividirías a las personas. Asegúrate de que todos puedan participar.',
  ['risk_access', 'risk_scope', 'risk_alternative'],
  [],
  (i) =>
    one(
      'Hay ' +
        ['veinte', 'doce', 'dieciséis', 'diez'][i] +
        ' visitantes y dos turnos de igual tamaño. Propón dividir el grupo en dos con We can split…',
      ['the group', 'the visitors', 'the class'].map(
        (g) =>
          'We can split ' + g + ' into two groups of ' + ['ten', 'six', 'eight', 'five'][i] + '.',
      ),
    ),
);
const together = [
  'so everyone can attend together.',
  'so the group can stay together.',
  'so the whole group can stay together.',
];
const bookingDeadlines = (i: number) => (i ? [''] : ['', ' by noon', ' before noon']);
export const move = write(
  'event',
  'move',
  'move',
  'Elige un espacio para ambos turnos o conserva al grupo unido en otra fecha.',
  ['risk_scope', 'risk_access', 'risk_alternative'],
  [],
  (i) =>
    message(
      'Propón reservar ' +
        ['el salón', 'el estudio', 'la biblioteca', 'la escuela'][i] +
        ' para dos turnos o aplazar el evento para que todos asistan juntos. Usa We could.',
      [
        [
          ['We could book', 'We could use'].flatMap((action) =>
            ['two', 'both'].flatMap((count) =>
              (action === 'We could book' ? bookingDeadlines(i) : ['']).map(
                (deadline) =>
                  action + ' the ' + rooms[i] + ' for ' + count + ' sessions' + deadline + '.',
              ),
            ),
          ),
        ],
        [['We could postpone the event', 'We could put off the event'], together],
      ],
    ),
);
replies(move, 'Guía', [
  [
    'Leo would like a single session. Why split the group instead of inviting everyone at once?',
    'Leo preferiría un solo turno. ¿Por qué dividir al grupo en vez de invitar a todos a la vez?',
  ],
  [
    'Mia can offer two sessions today. Why wait for another date?',
    'Mia puede ofrecer dos turnos hoy. ¿Por qué esperar otra fecha?',
  ],
]);
function concessionOrders(given: string[], main: string[]): Frame {
  return [
    given.flatMap((a) =>
      main.flatMap((b) => ['Although ' + a + ', ' + b + '.', cap(b) + ' although ' + a + '.']),
    ),
  ];
}
const preference = (i: number) => [
  ...['prefers', 'would prefer', 'would like'].flatMap((verb) =>
    ['one session', 'a single session'].map((choice) => 'Leo ' + verb + ' ' + choice),
  ),
  ...(!i ? ['Leo would prefer to keep the whole group together'] : []),
];
const limitsPerSession = (i: number) => {
  const capacity = ['twelve', 'ten', 'eight', 'six'][i];
  return ['only holds', 'holds only', 'holds', 'can take only', 'can only take'].flatMap((verb) =>
    (verb === 'holds' ? [' per session'] : ['', ' per session']).map(
      (scope) => 'the ' + rooms[i] + ' ' + verb + ' ' + capacity + ' people' + scope,
    ),
  );
};
export const objection = write(
  'event',
  'objection',
  'objection',
  'Concede el argumento contrario y explica el límite de cupo o la preferencia del grupo.',
  ['risk_counter', 'risk_source', 'risk_access', 'risk_concession', 'risk_alternative'],
  ['risk_double'],
  (i) =>
    message(
      (i ? 'Se propusieron dos turnos. ' : 'Responde a la objeción de la guía con although. ') +
        'Si dividiste al grupo, reconoce que Leo prefiere un turno y explica que el lugar solo admite a ' +
        ['doce', 'diez', 'ocho', 'seis'][i] +
        '.' +
        (i ? '' : ' Si aplazaste, reconoce que hay dos turnos pero Leo prefiere uno.'),
      [
        concessionOrders(preference(i), limitsPerSession(i)),
        ...(!i
          ? [
              concessionOrders(
                ['two sessions are available', 'we can book two sessions'],
                preference(i),
              ),
            ]
          : []),
      ],
    ),
);
objection.storyReply = {
  speaker: 'Guía',
  line: line(
    'New message from the center at ten. The hall is down to one session. The library can now take all twenty on the ground floor, with a ramp. Book before noon.',
    'Mensaje del centro a las diez. Solo queda un turno en el salón. La biblioteca ahora recibe a las veinte personas en planta baja y tiene rampa. Reserva antes del mediodía.',
  ),
};
const spaces = ['library', 'school', 'studio', 'hall'];
const numbers = ['twenty', 'twelve', 'sixteen', 'ten'];
export const amend = write(
  'event',
  'amend',
  'amend',
  'Actualiza la sede con suggest y -ing. Explica el cupo o el motivo para aplazar.',
  recommendations,
  ['risk_recommend'],
  (i) =>
    message(
      'Se perdió un turno. Sugiere reservar ' +
        ['la biblioteca', 'la escuela', 'el estudio', 'el salón'][i] +
        ' porque caben ' +
        ['veinte', 'doce', 'dieciséis', 'diez'][i] +
        ' personas o aplazar para conservar al grupo unido. Usa I suggest.',
      [
        [
          ['I suggest booking', 'I would suggest booking'],
          bookingDeadlines(i).map((deadline) => 'the ' + spaces[i] + deadline),
          ['holds', 'can take'].flatMap((verb) =>
            ['', 'all '].flatMap((quantity) =>
              [' people', ''].flatMap((noun) =>
                (i ? [''] : ['', ' on the ground floor', ' on the ground floor, with a ramp']).map(
                  (access) =>
                    'because it ' + verb + ' ' + quantity + numbers[i] + noun + access + '.',
                ),
              ),
            ),
          ),
        ],
        [
          [
            'I suggest postponing the event',
            'I would suggest putting off the event',
            'I would suggest postponing the event',
            'I suggest putting off the event',
          ],
          together,
        ],
      ],
    ),
);
replies(amend, 'Guía', [
  [
    'Mia booked the library before noon. Please tell the visitors where to meet.',
    'Mia reservó la biblioteca antes del mediodía. Avisa a los visitantes dónde se reunirán.',
  ],
  [
    'Mia agreed to wait for a new date. Please tell the visitors the event is postponed.',
    'Mia aceptó esperar otra fecha. Avisa a los visitantes que el evento se aplazó.',
  ],
]);
export const announce = write(
  'event',
  'announce',
  'announce',
  'Indica a los visitantes el lugar acordado o que se aplazó el evento. Evita anunciar una cancelación.',
  ['risk_alternative', 'risk_location', 'risk_status'],
  [],
  (i) =>
    message(
      (i ? 'Se reservó ' + spaces[i] + '. ' : 'Respeta el mensaje de Mia. ') +
        'Pide a los visitantes que se reúnan en la sede en planta baja con Please meet…' +
        (i ? '' : ' o informa que se aplazó el evento y pide esperar otra fecha.'),
      [
        [['Please meet us at', 'Please meet at'], ['the ' + spaces[i]], ['on the ground floor.']],
        ...(!i
          ? [
              [
                [
                  'The event is postponed.',
                  'We have postponed the event.',
                  'The event has been postponed.',
                  'We have put off the event.',
                  'The event has been put off.',
                ],
                ['Please wait for a new date.'],
              ],
            ]
          : []),
      ],
    ),
);
