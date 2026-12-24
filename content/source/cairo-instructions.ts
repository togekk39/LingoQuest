import { conditions, ordered, prohibition } from './instruction-frames';

const checkIn = ['check in', 'checking in'] as const;
const join = ['join the group', 'joining the group'] as const;
const inside = ['go inside', 'going inside'] as const;
const leave = ['leave the equipment', 'leaving the equipment'] as const;
const north = ['use the north gate', 'go to the north gate'];
const south = ['use the south gate', 'go to the south gate'];
const main = ['use the main entrance', 'go to the main entrance'];

export const pairs = [
  conditions(
    'Redacta las dos instrucciones con if, una negativa y otra afirmativa. Incluye ambas entradas.',
    'need the ramp',
    north,
    main,
    [
      'Use the north gate if you need the ramp.',
      "Use the north gate unless you don't need the ramp.",
      "If you don't need the ramp, use the main entrance.",
    ],
  ),
  conditions(
    'Usa if en los dos casos. Sin boleto, esperar afuera. Con boleto, entrar.',
    'have a ticket',
    ['wait outside'],
    ['go inside'],
  ),
  conditions(
    'Usa if dos veces. Sin pase digital, usar el mostrador. Con pase digital, entrar.',
    'have a digital pass',
    ['use the desk', 'go to the desk'],
    ['go inside'],
  ),
  conditions(
    'Usa if dos veces. Si no se necesita la rampa, usar el acceso sur. Si se necesita, usar la entrada principal.',
    'need the ramp',
    south,
    main,
  ),
];
export const sequences = [
  ordered(
    'Jules y su grupo esperan indicaciones. Usa tell them to. Primero registrarse y después unirse al grupo. Puedes usar and then, before o after.',
    'them',
    checkIn,
    join,
  ),
  ordered(
    'Tell them to. Primero mostrar el boleto, luego entrar.',
    'them',
    ['show the ticket', 'showing the ticket'],
    inside,
  ),
  ordered('Tell them to. Primero registrarse, luego esperar afuera.', 'them', checkIn, [
    'wait outside',
    'waiting outside',
  ]),
  ordered('Tell them to. Primero dejar el equipo, luego unirse al grupo.', 'them', leave, join),
];
export const prohibitions = [
  prohibition(
    'Recuérdale a Jules que no entre a la exposición antes del registro. Usa remind y not to. Aquí enter se refiere a la exposición.',
    'Jules',
    'enter',
    'the exhibition area',
    'check-in',
  ),
  prohibition(
    'Recuerda a Sam que no empiece el taller antes de la señal. Usa remind y not to.',
    'Sam',
    'start',
    'the workshop',
    'the signal',
  ),
  prohibition(
    'Recuerda a Luz que no entre al salón antes de la señal. Usa remind y not to.',
    'Luz',
    'enter',
    'the room',
    'the signal',
  ),
  prohibition(
    'Recuerda al grupo que no empiece el taller antes del registro. Usa remind y not to.',
    'the group',
    'start',
    'the workshop',
    'check-in',
  ),
];

// These tasks isolate factual comprehension from the parallel form review.
// Estos casos separan la precisión de los datos del repaso paralelo de la forma.
export const factInstructions = {
  both: [
    conditions(
      'Con pase, entrar. Sin pase, esperar aquí. Explica las dos opciones con if.',
      'have a pass',
      ['wait here'],
      ['go inside'],
    ),
    conditions(
      'Sin boleto, esperar aquí. Con boleto, usar el acceso sur. Usa dos frases con if.',
      'have a ticket',
      ['wait here'],
      south,
    ),
    conditions(
      'Con pase digital, usar la entrada principal. Sin pase digital, esperar afuera. Usa dos frases con if.',
      'have a digital pass',
      ['wait outside'],
      main,
    ),
  ],
  sequence: [
    ordered(
      'Diles que primero se registren y luego esperen adentro. Usa tell them to.',
      'them',
      checkIn,
      ['wait inside', 'waiting inside'],
    ),
    ordered(
      'Diles que primero muestren el pase y luego entren. Usa tell them to.',
      'them',
      ['show the pass', 'showing the pass'],
      inside,
    ),
    ordered(
      'Diles que primero dejen el equipo y luego se registren. Usa tell them to.',
      'them',
      leave,
      checkIn,
    ),
  ],
  ban: [
    prohibition(
      'Recuérdale a Ana que no entre al salón antes de la señal. Usa remind y not to.',
      'Ana',
      'enter',
      'the room',
      'the signal',
    ),
    prohibition(
      'Recuérdale a Ben que no empiece el taller antes de la señal. Usa remind y not to.',
      'Ben',
      'start',
      'the workshop',
      'the signal',
    ),
    prohibition(
      'Recuérdale a Sam que no entre al salón antes del registro. Usa remind y not to.',
      'Sam',
      'enter',
      'the room',
      'check-in',
    ),
  ],
};
