import { exchange, make, message, series, sentence } from './cairo-activities';
import { briefing } from './cairo-case';
import { workshopNotice } from './cairo-sources';
import type { Scene, Topic } from './cairo-lessons';
import type { LearningError } from '@lingoquest/contracts';

const cues = (
  scene: Scene,
  topic: Topic,
  key: string,
  name: string,
  feedback: string,
  fact: LearningError = 'briefing_detail',
  form?: LearningError,
) => ({ scene, topic, key, name, feedback, fact, form });
const access = (key: string, name: string, tip: string, form?: LearningError) =>
  cues('exception', 'unless', key, name, tip, 'route_condition', form);
const report = (key: string, tip: string, form?: LearningError) =>
  cues(
    'relay',
    'relay',
    key,
    key,
    tip,
    key === 'sequence' ? 'relay_order' : 'relay_recipient',
    form,
  );
const adapt = (key: string, name: string, tip: string, scene: Scene = 'audiences') =>
  cues(scene, 'adapt', key, name, tip);
const rule = 'Use the north gate unless you need the ramp.';
const negative = "If you don't need the ramp, use the north gate.";
const alternate = [
  'If you need the ramp, use the main entrance.',
  'Use the main entrance if you need the ramp.',
  'Visitors who need the ramp should use the main entrance.',
  'If you need the ramp, go to the main entrance.',
];
const normal = [rule, 'Unless you need the ramp, use the north gate.'];
const other = [
  negative,
  'Use the north gate if you do not need the ramp.',
  'People who do not need the ramp should use the north gate.',
];
const reversed = [
  'Use the north gate if you need the ramp.',
  "Use the north gate unless you don't need the ramp.",
  "If you don't need the ramp, use the main entrance.",
];
const guide = [
  'A guide will meet you inside.',
  'The guide will meet you inside.',
  'Meet the guide inside.',
];
export const ask = exchange(
  series(
    access(
      'ask',
      'ask',
      'Escribe el nombre y la pregunta para cada persona. Consulta a la guía por el lugar donde los recibirá.',
    ),
    [
      message(
        'Pregunta en inglés, de a un dato y en cualquier orden. Consulta a Sam y Luz por separado sobre la rampa y a Salma sobre el lugar donde los recibirá la guía.',
        [
          [['Sam, do you need the ramp?', 'Do you need the ramp, Sam?']],
          [['Luz, do you need the ramp?', 'Do you need the ramp, Luz?']],
          [
            [
              'Where will the guide meet us?',
              'Salma, where will the guide meet us?',
              'Will a guide meet us inside?',
              'Will the guide meet us inside?',
            ],
          ],
        ],
      ),
      sentence('Pregunta a Ana si tiene boleto. Usa do you.', [
        'Ana, do you have a ticket?',
        'Do you have a ticket, Ana?',
      ]),
      sentence('Pregunta a Ben si necesita la rampa.', [
        'Ben, do you need the ramp?',
        'Do you need the ramp, Ben?',
      ]),
      sentence('Pregunta a Luz si tiene pase digital.', [
        'Luz, do you have a digital pass?',
        'Do you have a digital pass, Luz?',
      ]),
    ],
  ),
  'ask',
  ['Sam', "I don't need the ramp.", 'No necesito la rampa.'],
  ['Luz', 'I need the ramp.', 'Necesito la rampa.'],
  ['Salma', 'A guide will meet you inside.', 'Una guía los recibirá adentro.'],
);

export const unless = series(
  access(
    'unless',
    'unless',
    'Usa unless con el verbo en presente después de you. Mantén la regla general fuera de la excepción.',
    'condition_agreement',
  ),
  [
    sentence(
      'Escribe la regla general del acceso norte con unless. Dirígete al visitante con you. Aún no indiques la otra ruta.',
      normal,
      reversed,
      other,
    ),
    sentence(
      'Indica que hay que esperar afuera a menos que se tenga boleto. Usa unless.',
      ['Wait outside unless you have a ticket.', 'Unless you have a ticket, wait outside.'],
      ['Wait outside if you have a ticket.'],
      ["If you don't have a ticket, wait outside."],
    ),
    sentence(
      'Usa unless. Ir al mostrador a menos que se tenga pase digital.',
      [
        'Use the desk unless you have a digital pass.',
        'Unless you have a digital pass, use the desk.',
        'Go to the desk unless you have a digital pass.',
      ],
      ['Use the desk if you have a digital pass.'],
      ["If you don't have a digital pass, use the desk."],
    ),
    sentence(
      'Nuevo recorrido. Usar el acceso sur a menos que se necesite la rampa. Usa unless.',
      [
        'Use the south gate unless you need the ramp.',
        'Unless you need the ramp, use the south gate.',
      ],
      ['Use the south gate if you need the ramp.'],
      ["If you don't need the ramp, use the south gate."],
    ),
  ],
);
export const both = series(
  access(
    'negative',
    'both',
    'Explica las dos rutas con if. Para la general usa do not y el verbo base.',
    'condition_agreement',
  ),
  [
    message(
      'Redacta las dos instrucciones con if, una negativa y otra afirmativa. Incluye ambas entradas.',
      [
        [other.slice(0, 2), [...alternate.slice(0, 2), alternate[3]]],
        [[...alternate.slice(0, 2), alternate[3]], other.slice(0, 2)],
      ],
      reversed,
      [
        [normal, alternate],
        [alternate, normal],
        [other.slice(2), alternate],
        [alternate, other.slice(2)],
        [other.slice(0, 2), alternate.slice(2, 3)],
        [alternate.slice(2, 3), other.slice(0, 2)],
      ],
    ),
    sentence('Usa if en los dos casos. Sin boleto, esperar afuera. Con boleto, entrar.', [
      "If you don't have a ticket, wait outside. If you have a ticket, go inside.",
    ]),
    sentence('Usa if. Sin pase digital, usar el mostrador. Con pase digital, entrar.', [
      "If you don't have a digital pass, use the desk. If you have a digital pass, go inside.",
    ]),
    sentence('Usa if. Sin rampa, usar el acceso sur. Con rampa, usar la entrada principal.', [
      "If you don't need the ramp, use the south gate. If you need the ramp, use the main entrance.",
    ]),
  ],
);
export function route(person: 'Sam' | 'Luz') {
  const key = person === 'Sam' ? 'sam' : 'luz',
    sam = !briefing.profiles[key].ramp;
  const destination = (who: string, where: string) => [
    who + ', use the ' + where + '.',
    who + ', go to the ' + where + '.',
    who + ', please use the ' + where + '.',
  ];
  return exchange(
    series(
      access(
        'route',
        'route-' + key,
        'Revisa la respuesta individual en la libreta. Escribe el nombre y el acceso con use.',
      ),
      [
        sentence(
          'Indícale directamente a ' +
            person +
            ' qué entrada usar según su respuesta. Incluye su nombre.',
          destination(person, sam ? 'north gate' : 'main entrance'),
          destination(person, sam ? 'main entrance' : 'north gate'),
        ),
        sentence(
          'Ana ' +
            (sam ? 'necesita' : 'no necesita') +
            ' la rampa. Norte en general, principal con rampa. Indícale su entrada por nombre.',
          destination('Ana', sam ? 'main entrance' : 'north gate'),
          destination('Ana', sam ? 'north gate' : 'main entrance'),
        ),
        sentence(
          'Ben ' +
            (sam ? 'no tiene' : 'tiene') +
            ' pase digital. Sur en general, norte con pase digital. Usa su nombre.',
          destination('Ben', sam ? 'south gate' : 'north gate'),
          destination('Ben', sam ? 'north gate' : 'south gate'),
        ),
        sentence(
          'Jules ' +
            (sam ? 'tiene' : 'no tiene') +
            ' boleto. Principal en general, sur con boleto. Usa su nombre.',
          destination('Jules', sam ? 'south gate' : 'main entrance'),
          destination('Jules', sam ? 'main entrance' : 'south gate'),
        ),
      ],
    ),
    key,
    [
      person,
      sam ? 'Thanks! I’ll use the north gate.' : 'Thanks! I’ll use the main entrance.',
      sam ? '¡Gracias! Usaré el acceso norte.' : '¡Gracias! Usaré la entrada principal.',
    ],
  );
}
export const positive = exchange(
  series(
    report('relay', 'Después de tell escribe la persona, to y el verbo base.', 'reported_form'),
    [
      sentence(
        'Salma te pide que pases la primera indicación a través de Sam. Escribe con tell que le diga a Jules que traiga el pase del evento.',
        ['Tell Jules to bring the event pass.', 'Tell Jules to bring along the event pass.'],
        [
          'Tell Sam to bring the pass.',
          'Tell Luz to bring the pass.',
          'Tell Jules to leave the pass.',
        ],
        [
          'Bring your event pass.',
          'Jules, bring your pass.',
          'Ask Jules to bring the pass.',
          'Remind Jules to bring the pass.',
        ],
      ),
      sentence(
        'Usa tell para que le digan a Luz que traiga el equipo.',
        ['Tell Luz to bring the equipment.'],
        ['Tell Jules to bring the equipment.'],
        ['Luz, bring the equipment.'],
      ),
      sentence(
        'Usa tell para que le digan a Sam que muestre el boleto.',
        ['Tell Sam to show the ticket.'],
        ['Tell Luz to show the ticket.'],
        ['Sam, show the ticket.'],
      ),
      sentence(
        'Usa tell para que le digan a Ana que espere adentro.',
        ['Tell Ana to wait inside.'],
        ['Tell Ana to wait outside.'],
        ['Ana, wait inside.'],
      ),
    ],
  ),
  'bring',
  ['Sam', 'I’ll pass that on to Jules.', 'Se lo comunicaré a Jules.'],
);
export const request = series(
  report(
    'request',
    'Para pedir algo a otra persona usa ask, la persona y to con el verbo base.',
    'reported_form',
  ),
  [
    sentence(
      'Haz un pedido con ask. Pídele al grupo que no necesita rampa que espere en el acceso norte.',
      ['Ask the group to wait at the north gate.'],
      ['Ask the group to wait at the main entrance.'],
      ['Tell the group to wait at the north gate.', 'Remind the group to wait at the north gate.'],
    ),
    sentence(
      'Pídele a Jules que traiga el pase. Usa ask.',
      ['Ask Jules to bring the pass.'],
      ['Ask Sam to bring the pass.'],
      ['Tell Jules to bring the pass.'],
    ),
    sentence(
      'Pídele a Luz que espere afuera. Usa ask.',
      ['Ask Luz to wait outside.'],
      ['Ask Luz to wait inside.'],
      ['Tell Luz to wait outside.'],
    ),
    sentence(
      'Pídele a Ben que muestre el boleto. Usa ask.',
      ['Ask Ben to show the ticket.'],
      ['Ask Ana to show the ticket.'],
      ['Tell Ben to show the ticket.'],
    ),
  ],
);
export const sequence = exchange(
  series(
    report(
      'sequence',
      'Usa tell them to y conserva el orden. Puedes repetir to con la segunda acción.',
      'reported_form',
    ),
    [
      message(
        'Jules y su grupo esperan indicaciones. Usa tell them to. Primero registrarse y después unirse al grupo.',
        [
          [
            [
              'Tell them to check in first and then join the group.',
              'Tell them to check in first and to join the group afterward.',
              'Tell them to check in first and then to join the group.',
              'Tell them to check in before joining the group.',
              'Tell them to join the group after checking in.',
              'Tell them to check in and then join the group.',
            ],
          ],
        ],
        [
          'Tell them to join the group first and then check in.',
          'Tell them to join the group before checking in.',
        ],
        [[['Check in first and then join the group.']]],
      ),
      sentence('Tell them to. Primero mostrar el boleto, luego entrar.', [
        'Tell them to show the ticket first and then go inside.',
        'Tell them to show the ticket and then go inside.',
      ]),
      sentence('Tell them to. Primero registrarse, luego esperar afuera.', [
        'Tell them to check in first and then wait outside.',
        'Tell them to check in and then wait outside.',
      ]),
      sentence('Tell them to. Primero dejar el equipo, luego unirse al grupo.', [
        'Tell them to leave the equipment first and then join the group.',
        'Tell them to leave the equipment and then join the group.',
      ]),
    ],
  ),
  'sequence',
  ['Sam', 'I’ll tell them what to do first.', 'Les diré qué hacer primero.'],
);
export const prohibition = exchange(
  series(report('ban', 'Usa remind con la persona y not to antes de enter.', 'reported_negative'), [
    sentence(
      'Recuérdale a Jules que no entre a la exposición antes del registro. Usa remind y not to. Aquí enter se refiere a la exposición.',
      [
        'Remind Jules not to enter before check-in.',
        'Remind Jules not to enter the exhibition area before check-in.',
      ],
      ['Remind Jules to enter before check-in.', 'Remind Sam not to enter before check-in.'],
      [
        'Remind Jules to not enter before check-in.',
        'Tell Jules not to enter before check-in.',
        'Tell Jules to not enter before check-in.',
        'Ask Jules not to enter before check-in.',
        "Jules, don't enter before check-in.",
        "Don't enter before check-in.",
      ],
    ),
    sentence(
      'Recuerda a Sam que no empiece antes de la señal. Usa remind y not to.',
      ['Remind Sam not to start before the signal.'],
      ['Remind Sam to start before the signal.'],
      ['Remind Sam to not start before the signal.'],
    ),
    sentence(
      'Recuerda a Luz que no entre antes de la señal. Usa remind y not to.',
      ['Remind Luz not to enter before the signal.'],
      ['Remind Luz to enter before the signal.'],
      ['Remind Luz to not enter before the signal.'],
    ),
    sentence(
      'Recuerda al grupo que no empiece antes del registro. Usa remind y not to.',
      ['Remind the group not to start before check-in.'],
      ['Remind the group to start before check-in.'],
      ['Remind the group to not start before check-in.'],
    ),
  ]),
  'ban',
  [
    'Jules',
    'I’ll bring my pass and check in first. I won’t enter the exhibition area until then.',
    'Traeré mi pase y me registraré primero. Hasta entonces no entraré a la exposición.',
  ],
);
export const correction = exchange(
  series(
    report(
      'correction',
      'Responde a la duda de Jules con la condición y la entrada que corresponde.',
    ),
    [
      message(
        'Corrige la generalización de Jules. Indica quién debe usar la otra entrada.',
        [
          [alternate],
          [['No.', 'No, not everyone.'], alternate],
          [[...normal, ...other], alternate],
        ],
        ['Everyone should use the north gate.', ...reversed],
      ),
      sentence('Alguien cree que todos esperan afuera. Aclara que con boleto pueden entrar.', [
        'If you have a ticket, go inside.',
      ]),
      sentence(
        'Alguien cree que todos van al mostrador. Aclara que con pase digital pueden entrar.',
        ['If you have a digital pass, go inside.'],
      ),
      sentence(
        'Alguien cree que todos vienen en persona. Aclara que quienes se registraron en línea participan a distancia.',
        ['If you registered online, join us remotely.'],
      ),
    ],
  ),
  'correct',
  [
    'Jules',
    'Got it. The main entrance is for visitors who need the ramp.',
    'Entendido. La entrada principal es para quienes necesitan la rampa.',
  ],
);
const check = [
  'Is everything clear?',
  'Is that clear?',
  'Does that make sense?',
  "Could you tell me which entrance you'll use?",
];
const point = [
  'Meet at the north gate at two.',
  'Meet at two at the north gate.',
  "We'll meet at the north gate at two.",
  'We’ll meet at two at the north gate.',
  'The gathering point is the north gate at two.',
];
const meetRule = [
  'Meet at the north gate at two unless you need the ramp.',
  'Unless you need the ramp, meet at the north gate at two.',
  'Meet at two at the north gate unless you need the ramp.',
  "If you don't need the ramp, meet at the north gate at two.",
  'Meet at the north gate at two if you do not need the ramp.',
];
const shortRoutes = [
  [point, alternate, guide],
  [meetRule, alternate, guide],
  [["We'll meet at two.", 'Meet at two.'], [...normal, ...other], alternate, guide],
  [alternate, guide, point],
];
const changed = [
  'The meeting point has changed.',
  'The gathering point has changed because of the heat.',
  'Because of the heat, the meeting point has changed.',
  'The meeting point has changed from the main entrance to the north gate.',
];
const time = [
  'The meeting time is still two.',
  'The time is still two.',
  'We still meet at two.',
  "We'll still meet at two.",
];
const bring = ['First, bring your event pass.', 'Bring your pass.'];
const order = [
  'Then show it at check-in. After that, join the group.',
  'Next, show your pass at check-in. Then join the group.',
  'Then show it at check-in and join the group.',
  'Show it at check-in before joining the group.',
  'Then show it at check-in before joining the group.',
  'Show your pass at check-in. Then join the group.',
  'Join the group after showing your pass at check-in.',
  'Show your pass at check-in before joining the group.',
  'Show it at check-in. Then join the group.',
  'Next, show it at check-in. After that, join the group.',
  'Then show your pass at check-in. After that, join the group.',
  'Then show your pass at check-in. Once you check in, join the group.',
];
const ban = [
  "Don't enter the exhibition area before check-in.",
  'Do not enter the exhibition area before checking in.',
  "Don't enter the exhibition area until you check in.",
];
const actions = [bring, order, ban, check];
const evidence = [
  ...normal,
  ...other,
  'Meet at the north gate unless you need the ramp.',
  'Tell the group to meet at the north gate unless they need the ramp.',
];
const full = [
  [changed, time, evidence, alternate, guide, ...actions],
  [time, changed, evidence, alternate, guide, ...actions],
  [changed, time, ['Use the north gate.'], alternate, guide, ...actions],
];
const correctionModels = [
  sentence(
    'Otro grupo. Explica en dos frases que deben ir al mostrador a la una y que con boleto pueden entrar.',
    ['Meet at the desk at one. If you have a ticket, go inside.'],
  ),
  sentence(
    'Nuevo recorrido. Cita al grupo en el acceso sur a las tres. Si alguien necesita rampa, debe usar la entrada principal.',
    ['Meet at the south gate at three. If you need the ramp, use the main entrance.'],
  ),
  sentence(
    'Nuevo taller. Cita al grupo en el salón cuatro a las diez. Si se registraron en línea, deben conectarse a distancia.',
    ['Meet in Room Four at ten. If you registered online, join us remotely.'],
  ),
];
export const people = exchange(
  series(
    adapt(
      'audience',
      'people',
      'Usa meet, la hora, ambos accesos y el encuentro con la guía. Usa frases cortas.',
    ),
    [
      message(
        'Participantes · En inglés sencillo, diles a qué hora y dónde reunirse. Indica la excepción y dónde los recibirá la guía.',
        shortRoutes,
        [
          'Meet at the north gate at two.',
          'Meet at the main entrance at two.',
          'Everyone should use the north gate.',
        ],
      ),
      ...correctionModels,
    ],
  ),
  'people',
  [
    'Luz',
    'I’ll help the group find the right entrance.',
    'Ayudaré al grupo a encontrar la entrada correcta.',
  ],
);
export const coordinator = exchange(
  series(
    adapt(
      'coordinator',
      'coordinator',
      'Empieza con The meeting point has changed y confirma la hora con still. Indica ambas rutas, guía, pase, registro, orden, prohibición y pregunta final.',
    ),
    [
      message(
        'Coordinación · Señala el cambio de lugar y la hora que se mantiene. Incluye ambas rutas, la guía, los tres pasos con el pase y la prohibición. Comprueba si quedó claro.',
        full,
      ),
      ...[
        ['la hora sigue siendo la una y ahora es en el mostrador', 'one', 'desk'],
        ['la hora sigue siendo las tres y ahora es en el acceso sur', 'three', 'south gate'],
        [
          'la hora sigue siendo las cuatro y ahora es en la entrada principal',
          'four',
          'main entrance',
        ],
      ].map(([cue, h, p]) =>
        message(
          'Confirma a coordinación que cambió el punto, ' + cue + '. Pregunta si quedó claro.',
          [
            [
              changed.slice(0, 1),
              ['The time is still ' + h + '.'],
              ['Meet at the ' + p + '.'],
              check,
            ],
          ],
        ),
      ),
    ],
  ),
  'coordinator',
  [
    'Salma',
    'I have both routes and the check-in instructions.',
    'Tengo las dos rutas y las instrucciones de registro.',
  ],
);
export const answerGroup = exchange(
  series(
    adapt(
      'check',
      'clarify',
      'Indica la prohibición directa con don’t y termina con una pregunta breve.',
    ),
    [
      message(
        'Responde al grupo. Aclara que no puede entrar a la exposición antes del registro y comprueba si quedó claro.',
        [
          [ban, check],
          [['No.'], ban, check],
          [["Don't enter before check-in."], check],
        ],
        ['Enter before check-in. Is that clear?'],
      ),
      message('Prohíbe empezar antes de la señal y comprueba la comprensión.', [
        [["Don't start before the signal."], check],
      ]),
      message('Prohíbe entrar antes de la señal y comprueba la comprensión.', [
        [["Don't enter before the signal."], check],
      ]),
      message('Prohíbe empezar antes del registro y pregunta si quedó claro.', [
        [["Don't start before check-in."], check],
      ]),
    ],
  ),
  'clarify',
  ['Sam', 'Yes. We’ll check in first.', 'Sí. Primero nos registraremos.'],
);
export const chronology = series(
  adapt('audience', 'order', 'Usa before o after. Mostrar el pase ocurre primero.'),
  [
    sentence(
      'Simplifica en una sola frase con before o after. Muestra tu pase y solo después únete al grupo.',
      [
        'Show your pass before joining the group.',
        'Join the group after showing your pass.',
        'After showing your pass, join the group.',
        'Before joining the group, show your pass.',
      ],
      ['Join the group before showing your pass.', 'Show your pass after joining the group.'],
    ),
    sentence(
      'Indica que hay que registrarse antes de entrar.',
      ['Check in before entering.', 'Enter after checking in.'],
      ['Enter before checking in.', 'Check in after entering.'],
    ),
    sentence(
      'Indica que hay que mostrar el boleto antes de entrar.',
      ['Show your ticket before entering.', 'Enter after showing your ticket.'],
      ['Enter before showing your ticket.'],
    ),
    sentence(
      'Indica que hay que registrarse antes de unirse al grupo.',
      ['Check in before joining the group.', 'Join the group after checking in.'],
      ['Join the group before checking in.'],
    ),
  ],
);
export const final = exchange(
  series(
    adapt(
      'adapt',
      'write',
      'Indica hora y lugar, excepción y guía. Luego ordena bring, show y join. Añade don’t y una pregunta para verificar.',
      'briefing',
    ),
    [
      message(
        'Envía al grupo un solo mensaje. Incluye hora y punto actuales, excepción y entrada alternativa. Puedes añadir dónde estará la guía. Ordena tres acciones con el pase y el registro. Cierra con la prohibición y una pregunta de comprensión.',
        [
          ...shortRoutes.map((parts) => [...parts, ...actions]),
          [time, evidence, alternate, guide, ...actions],
          [bring, point, alternate, guide, order, ban, check],
          [point, alternate, ...actions],
          [meetRule, alternate, ...actions],
        ],
      ),
      ...[
        ['one', 'la una', 'south gate', 'sur', 'ticket', 'boleto'],
        ['three', 'las tres', 'north gate', 'norte', 'ticket', 'boleto'],
        ['four', 'las cuatro', 'south gate', 'sur', 'pass', 'pase'],
      ].map(([h, hour, g, gate, item, es]) =>
        message(
          'Nueva visita a ' +
            hour +
            ' en el acceso ' +
            gate +
            '. Indica la excepción de la rampa en la principal. Ordena traer el ' +
            es +
            ', mostrarlo al registrarse y unirse al grupo. Prohíbe entrar a la exposición antes del registro y pide confirmación.',
          [
            [
              ['Meet at the ' + g + ' at ' + h + '.'],
              alternate,
              ['First, bring your ' + item + '.', 'Bring your ' + item + '.'],
              order.slice(0, 1),
              ban,
              check,
            ],
          ],
        ),
      ),
    ],
  ),
  'write',
  [
    'Salma',
    'Thank you. The group has your final message.',
    'Gracias. El grupo tiene tu mensaje final.',
  ],
);
const transfer = [
  ['Room Seven', 'siete', 'nine thirty', 'las nueve y media', 'Ana'],
  ['Room Four', 'cuatro', 'one', 'la una', 'Sam'],
  ['Room Seven', 'siete', 'ten', 'las diez', 'Luz'],
  ['Room Four', 'cuatro', 'three', 'las tres', 'Ben'],
];
export const online = exchange(
  series(
    adapt(
      'transfer',
      'online',
      'Explica la regla con unless o if. Pasa la instrucción con tell y la prohibición con not to. Aclara en palabras simples qué hacer con el enlace.',
      'briefing',
    ),
    transfer.map(([room, n, h, hour, person], i) => {
      const item = message(
        'Escribe para quien ayuda a ' +
          person +
          '. Indica salón ' +
          n +
          ' a ' +
          hour +
          ' salvo inscripción en línea. Explica la alternativa a distancia. Pide con tell que ' +
          person +
          ' envíe el comprobante. En palabras simples, indica abrir el enlace y esperar. Recuérdale que no empiece sin permiso.',
        [
          [
            [
              'Meet in ' + room + ' at ' + h + ' unless you registered online.',
              'Unless you registered online, meet in ' + room + ' at ' + h + '.',
              'Meet in ' + room + ' at ' + h + '.',
            ],
            [
              'If you registered online, join us remotely.',
              'If you registered online, join us online.',
            ],
            [
              'Tell ' + person + ' to send the registration confirmation.',
              'Tell ' + person + ' to send the confirmation.',
            ],
            [
              'Then open the link and wait for permission.',
              'In other words, open the link and wait for permission.',
              'Then open the link and wait.',
            ],
            [
              'Remind ' + person + ' not to start before the coordinator gives permission.',
              'Tell ' + person + ' not to start before the coordinator gives permission.',
            ],
          ],
        ],
      );
      return i ? item : { ...item, passage: workshopNotice };
    }),
  ),
  'transfer',
);
export const free = make(
  adapt(
    'transfer',
    'journal',
    'Revisa tu texto. ¿Corregiste el salón y conservaste la hora? ¿Explicaste la excepción y el enlace? ¿Mencionaste el comprobante, el orden y quién autoriza el inicio? ¿Comprobaste la comprensión?',
    'briefing',
  ),
  {
    prompt:
      'Redacta de cinco a siete oraciones naturales para las personas del taller. Distingue la asistencia presencial de la participación en línea. Revisa tu mensaje con la lista. No se califica la escritura libre.',
    passage: workshopNotice,
    answers: [
      'The workshop starts at nine thirty in Room Seven. If you registered online, join us remotely. Send your registration confirmation. Then open the link and wait. Do not start before the coordinator gives permission. Is everything clear?',
    ],
  },
  'free',
);
