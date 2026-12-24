import { spokenClock, type LearningError } from '@lingoquest/contracts';
import type { LodgingBranch } from '@lingoquest/course-pack';
import { exchange, contrast, framed, make, writing, type Writing } from './istanbul-activities';
import { lodging } from './istanbul-case';

const incidentErrors: LearningError[] = [
  'past_be',
  'ongoing_form',
  'interruption_form',
  'time_clause',
  'incident_order',
  'incident_person',
];
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const embedded = (s: string) => s.replace(/^(We|The|When|While) /, (word) => word.toLowerCase());
const relation = (background: string, event: string) => [
  background + ' when ' + event + '.',
  'While ' + embedded(background) + ', ' + event + '.',
  capital(event) + ' while ' + embedded(background) + '.',
  'When ' + event + ', ' + embedded(background) + '.',
  'When ' + embedded(background) + ', ' + event + '.',
  capital(event) + ' when ' + embedded(background) + '.',
];
const leak = ['a leak', 'the leak'].flatMap((noun) =>
  relation('I was unpacking', 'I noticed ' + noun),
);
function shared(action: string, event: string, plural = false) {
  const subject = plural ? 'We' : 'I';
  const clause = subject + ' ' + event;
  return [
    'While ' + action + ', ' + embedded(clause) + '.',
    clause + ' while ' + action + '.',
    subject + (plural ? ' were ' : ' was ') + action + ' and ' + event + '.',
  ];
}
const shorterLeak = ['a leak', 'the leak'].flatMap((noun) =>
  shared('unpacking', 'noticed ' + noun),
);
const reconstruct: Writing[] = [
  [
    'Yo leía cuando oí un ruido. Combina las acciones con when o while.',
    [relation('I was reading', 'I heard a noise')],
    ['I read and heard a noise.', ...shared('reading', 'heard a noise')],
  ],
  [
    'Yo revisaba mi equipaje cuando vi el agua. Usa el pasado continuo y el simple.',
    [relation('I was checking my luggage', 'I saw the water')],
    ['I checked my luggage and saw the water.', ...shared('checking my luggage', 'saw the water')],
  ],
  [
    'Yo esperaba cuando sonó el teléfono. Muestra el fondo y el hecho.',
    [relation('I was waiting', 'the phone rang')],
    ['I waited and the phone rang.'],
  ],
];
export const background = writing(
  'incident',
  'background',
  'background',
  'background',
  incidentErrors,
  'Usa I was + verbo en -ing para el fondo y noticed para el hecho. Conserva el sujeto en ambas partes.',
  framed(
    'Escribe en primera persona que estabas deshaciendo el equipaje cuando notaste la gotera. Usa unpack, notice y when o while.',
    [[leak]],
    [
      'I unpacked my luggage and noticed a leak.',
      'I unpacked and noticed the leak.',
      ...shorterLeak,
    ],
  ),
  reconstruct,
);
export const plural = writing(
  'incident',
  'background',
  'plural',
  'plural',
  incidentErrors,
  'Con we usa were + -ing. Pon el hecho puntual en pasado simple.',
  framed(
    'Ensayo de viaje. Cruzábamos el puente cuando vimos un barco. Usa we y ambos pasados.',
    [[relation('We were crossing the bridge', 'we saw a boat')]],
    ['We crossed the bridge and saw a boat.', ...shared('crossing the bridge', 'saw a boat', true)],
  ),
  [
    [
      'Estábamos esperando cuando llegó Maya. Usa we.',
      [relation('We were waiting', 'Maya arrived')],
    ],
    [
      'Estábamos leyendo cuando sonó el teléfono. Usa we.',
      [relation('We were reading', 'the phone rang')],
    ],
    [
      'Estábamos cruzando el Bósforo cuando recibimos un mensaje. Usa we.',
      [relation('We were crossing the Bosphorus', 'we received a message')],
      shared('crossing the Bosphorus', 'received a message', true),
    ],
  ],
);
function report(
  prompt: string,
  start: string[],
  time: string,
  full: string[],
  result: string[],
  partial: string[] = [],
) {
  const timeline = (texts: string[]) => [
    start,
    [
      ...texts.map((s) => 'At ' + time + ', ' + embedded(s)),
      ...texts.filter((_, i) => i % 6 < 4).map((s) => s.slice(0, -1) + ' at ' + time + '.'),
    ],
    result,
  ];
  return partial.length
    ? contrast(prompt, [timeline(full)], [timeline(partial)])
    : framed(prompt, [timeline(full)]);
}
export const account = exchange(
  writing(
    'incident',
    'background',
    'sequence',
    'account',
    [...incidentErrors, 'incident_time'],
    'Empieza con We arrived at… Luego combina fondo y hecho con when o while y termina con la acción posterior. Incluye las tres horas.',
    report(
      'Escribe a recepción en tres frases. Llegamos a las 15:00. A las 15:10 estabas desempacando cuando notaste la gotera. La reportaste a las 15:15. Usa we y luego I, con pasado continuo y simple unidos por when o while.',
      ['We arrived at three.', 'We arrived at the hotel at three.'],
      'three ten',
      leak,
      [
        'I reported it at three fifteen.',
        'I reported the leak at three fifteen.',
        'I reported the problem to reception at three fifteen.',
        'I reported it to reception at three fifteen.',
      ],
      shorterLeak,
    ),
    [
      report(
        'Llegamos a las 15:10. A las 15:15 leía cuando oí un ruido. Llamé a las 15:20. Usa when o while y ambos pasados.',
        ['We arrived at three ten.'],
        'three fifteen',
        relation('I was reading', 'I heard a noise'),
        ['I called at three twenty.'],
        shared('reading', 'heard a noise'),
      ),
      report(
        'Llegamos a las 15:15. A las 15:20 yo esperaba cuando vi agua. Lo reporté a las 15:30. Usa when o while y ambos pasados.',
        ['We arrived at three fifteen.'],
        'three twenty',
        relation('I was waiting', 'I saw water'),
        ['I reported it at three thirty.'],
        shared('waiting', 'saw water'),
      ),
      report(
        'Llegamos a las 15:30. A las 15:40 yo leía cuando sonó el teléfono. Llamé a Maya a las 15:50. Usa when o while y ambos pasados.',
        ['We arrived at three thirty.'],
        'three forty',
        relation('I was reading', 'the phone rang'),
        ['I called Maya at three fifty.'],
      ),
    ],
  ),
  'account',
);
const q = lodging.inquiries;
export const ask = exchange(
  writing(
    'booking',
    'negotiate',
    'inquiry',
    'ask',
    ['room_type', 'room_nights', 'room_fee', 'room_offer'],
    'Para preguntar usa Can you repair…?, Is another… available?, Can the hotel nearby offer…? o Is there…? Una pregunta por turno.',
    framed(
      'Pregunta a Deniz por separado y en cualquier orden. ¿Pueden reparar hoy? ¿Hay otra doble aquí? ¿El hotel cercano ofrece dos noches? ¿Hay recargo?',
      [
        [
          [
            'Can you repair the room today?',
            'Can you repair our room today?',
            'Can the room be repaired today?',
            'Will the room be repaired today?',
            'Could you repair the room today?',
            'Can you repair it today?',
          ],
        ],
        [
          [
            'Is another double room available here?',
            'Is there another double room available?',
            'Is there another double room?',
            'Is there another double room here?',
            'Is another double room available?',
            'Do you have another double room?',
            'Could you check whether another double room is available?',
            'Could you check whether a double room is available here?',
          ],
        ],
        [
          [
            'Can the hotel nearby offer two nights?',
            'Can the nearby hotel offer two nights?',
            'Can we stay at the hotel nearby for two nights?',
            'Is the double room nearby available for both nights?',
            'Can the hotel nearby offer both nights?',
          ],
        ],
        [
          [
            'Is there an extra fee?',
            'Will there be an extra fee?',
            'Will the price change?',
            'Is there an additional fee?',
            'Will it cost extra?',
            'Is there an extra charge?',
            'Will the price stay the same?',
          ],
        ],
      ],
    ),
    [
      [
        'Pregunta con Could you check whether si hay una individual disponible.',
        'Could you check whether a single room is available?',
      ],
      [
        'Pregunta con Could you check whether si el hotel tiene una doble por una noche.',
        'Could you check whether the hotel has a double room for one night?',
      ],
      [
        'Pregunta con Could you check whether si hay recargo.',
        'Could you check whether there is an extra fee?',
      ],
    ],
  ),
  'ask',
  [
    [q.repair, 'No podemos reparar su habitación hoy.'],
    [q.double, 'Tenemos otra habitación doble aquí.'],
    [q.nights, 'El hotel cercano ofrece ambas noches.'],
    [q.fee, 'Ninguno de los dos hoteles cobrará un cargo extra.'],
  ],
);
const requests = [
  'Would it be possible to move to another double room?',
  'Would it be possible to arrange another room?',
  'Would it be possible to arrange another double room?',
  'Would it be possible to move to another room?',
  'Would it be possible to get another double room?',
];
const alternatives = [
  'Could you arrange another room?',
  'Could you arrange another double room?',
  'Could we move to another double room?',
  'Is there another double room available?',
  "I'd like to request another double room.",
  'Could you check whether another room is available?',
];
export const request = writing(
  'solution',
  'negotiate',
  'negotiate',
  'request',
  ['possible_request', 'could_request', 'room_type'],
  'Usa Would it be possible to y el verbo base move o arrange. Pide otra habitación para la misma reserva.',
  {
    prompt:
      'Ensaya con Deniz. Pregunta si sería posible cambiarnos a otra habitación doble con Would it be possible to. Se sobreentiende el tipo si pides solo otra habitación.',
    answers: requests,
    alternatives,
  },
  [
    [
      'Pregunta si sería posible conseguir una habitación seca. Usa arrange.',
      'Would it be possible to arrange a dry room?',
      ['Could you arrange a dry room?'],
    ],
    [
      'Pregunta si sería posible cambiarnos a una habitación tranquila. Usa move.',
      'Would it be possible to move to a quiet room?',
      ['Could we move to a quiet room?'],
    ],
    [
      'Pregunta si sería posible enviar otra llave. Usa send.',
      'Would it be possible to send another key?',
      ['Could you send another key?'],
    ],
  ],
);
function reason(prompt: string, verb: string, objects: string[], cause: string) {
  const withReason = (prefix: string) =>
    objects.flatMap((object) => {
      const clause = prefix + ' ' + verb + ' ' + object;
      return [
        capital(clause) + ' because ' + cause + '?',
        'Because ' + cause + ', ' + clause + '?',
      ];
    });
  return contrast(
    prompt,
    [[withReason('could you')]],
    [
      [
        [
          ...withReason('would it be possible to'),
          ...objects.map((object) => 'Could you ' + verb + ' ' + object + '?'),
        ],
      ],
    ],
  );
}
export const could = writing(
  'solution',
  'negotiate',
  'could',
  'reason',
  ['could_request', 'room_type', 'room_nights'],
  'Usa Could you y un verbo base. Expresa la razón completa con because al principio o al final.',
  reason(
    'Pide con Could you que consigan una habitación de reemplazo porque reservamos dos noches. Usa because.',
    'arrange',
    ['a replacement room', 'another room'],
    'we booked two nights',
  ),
  [
    reason(
      'Pide con Could you otra habitación porque necesitamos dos camas. Usa arrange y because.',
      'arrange',
      ['another room', 'a replacement room'],
      'we need two beds',
    ),
    reason(
      'Pide con Could you una habitación seca porque no podemos usar esta. Usa arrange y because.',
      'arrange',
      ['a dry room', 'another dry room'],
      'we cannot use this room',
    ),
    reason(
      'Pide con Could you otra llave porque no podemos entrar. Usa send y because.',
      'send',
      ['another key', 'a replacement key'],
      'we cannot get in',
    ),
  ],
);
const problem = [
  'There is a leak in the room.',
  'There is a leak.',
  'There is a leak in our room.',
  'There is a leak in the ceiling.',
  'We reported a leak.',
];
const reservation = 'We booked a double room for two nights.';
const impact = [
  'We cannot use the room.',
  'We cannot stay in the room.',
  'We cannot use it.',
  'We cannot stay in our room.',
  'We cannot use our room.',
];
const complaintIntro = problem.flatMap((p) => [reservation + ' ' + p, p + ' ' + reservation]);
const claim = framed('Reclamo', [
  [complaintIntro, impact, requests],
  [complaintIntro, impact, alternatives],
]);
export const complaint = exchange(
  writing(
    'solution',
    'negotiate',
    'complaint',
    'complaint',
    ['possible_request', 'could_request', 'room_type', 'room_nights', 'room_fee', 'room_promise'],
    'Indica la reserva y la gotera en cualquier orden. Luego explica el impacto con cannot y pide el cambio con Would it be possible to.',
    {
      ...claim,
      answers: [claim.answers[0]],
      prompt:
        'Envía tu reclamo a Deniz. En cuatro frases indica la reserva (doble, dos noches), la gotera, que no podemos usar la habitación y si sería posible cambiarnos a otra doble.',
      alternatives: [claim.answers[1]],
    },
    [
      [
        'Una noche, techo mojado. No podemos usar la habitación. Pide otra habitación con arrange.',
        'We booked one night. The ceiling is wet. We cannot use the room. Would it be possible to arrange another room?',
      ],
      [
        'Dos noches, gotera. No podemos quedarnos. Pide una habitación seca con arrange.',
        'We booked two nights. There is a leak. We cannot stay. Would it be possible to arrange a dry room?',
      ],
      [
        'Una noche, falta la llave. No podemos entrar. Pide otra llave con send.',
        'We booked one night. The key is missing. We cannot get in. Would it be possible to send another key?',
      ],
    ],
  ),
  'complain',
  [
    [
      'I am sorry for the inconvenience. Let me check the available rooms.',
      'Lamento la molestia. Voy a revisar las habitaciones disponibles.',
    ],
  ],
);

export const select = exchange(
  writing(
    'agreement',
    'negotiate',
    'terms',
    'select',
    ['room_type', 'room_nights', 'room_offer', 'room_fee'],
    'Usa We prefer the double room y termina con here o nearby. Una single no sirve para dos personas durante dos noches.',
    framed(
      'Elige una opción viable de la libreta. Di que preferimos la doble aquí o cerca. Es una propuesta, todavía sin aceptar.',
      [
        [
          [
            'We prefer the double room here.',
            'We prefer the room here.',
            'We would like the double room here.',
            'We prefer the double room at this hotel.',
          ],
        ],
        [
          [
            'We prefer the double room nearby.',
            'We prefer the room nearby.',
            'We would like the double room nearby.',
            'We prefer the double room at the hotel nearby.',
          ],
        ],
      ],
    ),
    [
      [
        'Preferimos la individual cercana por una noche.',
        'We prefer the single room nearby for one night.',
      ],
      [
        'Preferimos la doble aquí por dos noches al precio original.',
        'We prefer the double room here for two nights at the original price.',
      ],
      [
        'Preferimos la doble cercana por una noche al precio original.',
        'We prefer the double room nearby for one night at the original price.',
      ],
    ],
  ),
  'select',
  [
    [
      'There is one condition for staying here. Please listen.',
      'Hay una condición para quedarse aquí. Escucha.',
    ],
    [
      'There is one condition for moving to the other hotel. Please listen.',
      'Hay una condición para ir al otro hotel. Escucha.',
    ],
  ],
);
const place = (b: LodgingBranch) => (b === 'here' ? 'aquí' : 'cerca');
const askWhere = (...actions: string[]) =>
  ['confirm', 'tell us'].flatMap((verb) =>
    actions.map((action) => 'Could you ' + verb + ' where we can ' + action + '?'),
  );
const bags = ['bags', 'luggage'];
export function details(b: LodgingBranch) {
  const here = b === 'here';
  return exchange(
    writing(
      'agreement',
      'negotiate',
      here ? 'where' : 'modal',
      'details-' + b,
      here
        ? ['could_request', 'indirect_order', 'room_offer', 'room_promise']
        : ['could_request', 'room_offer', 'room_promise'],
      here
        ? 'Usa Could you confirm where we can…? Después de where conserva el orden we can.'
        : 'Usa Could you send us…? Pide los dos datos.',
      {
        prompt: here
          ? 'Pregunta con Could you dónde podemos esperar y dejar las maletas.'
          : 'Pide con Could you que nos envíen la dirección y las indicaciones.',
        answers: here
          ? askWhere(
              ...bags.flatMap((item) => [
                'wait and leave our ' + item,
                'wait and where we can leave our ' + item,
              ]),
            )
          : ['send us', 'send'].flatMap((verb) =>
              [
                'the address and directions',
                'directions and the address',
                'the address and walking directions',
              ].map((data) => 'Could you ' + verb + ' ' + data + '?'),
            ),
        alternatives: here
          ? bags.flatMap((item) => [
              'Where can we wait and leave our ' + item + '?',
              'Can you tell us where we can wait and leave our ' + item + '?',
            ])
          : [
              'Can you send us the address and directions?',
              'Can you send the address and directions?',
            ],
      },
      here
        ? [
            [
              'Pide que confirmen dónde podemos esperar. Usa Could you.',
              [askWhere('wait')],
              ['Where can we wait?'],
            ],
            [
              'Pide que confirmen dónde podemos dejar el equipaje. Usa Could you.',
              [askWhere('leave our luggage', 'leave our bags')],
              ['Where can we leave our luggage?', 'Where can we leave our bags?'],
            ],
            [
              'Pide que confirmen dónde podemos recibir la llave. Usa Could you.',
              [askWhere('get the key')],
              ['Where can we get the key?'],
            ],
          ]
        : [
            [
              'Pide que nos envíen la dirección. Usa Could you.',
              'Could you send us the address?',
              ['Can you send us the address?'],
            ],
            [
              'Pide que nos envíen las indicaciones. Usa Could you.',
              'Could you send us the directions?',
              ['Can you send us the directions?'],
            ],
            [
              'Pide que envíen la llave a la habitación. Usa Could you.',
              'Could you send the key to the room?',
              ['Can you send the key to the room?'],
            ],
          ],
    ),
    'details',
    [
      here
        ? [
            'You can wait in the lobby. I will store your bags by a quarter to four.',
            'Pueden esperar en el vestíbulo. Guardaré sus maletas a más tardar a las 15:45.',
          ]
        : [
            'I will send you the address and directions by half past three. It is a ten-minute walk.',
            'Les enviaré la dirección y las indicaciones a más tardar a las 15:30. Son diez minutos a pie.',
          ],
    ],
    b,
  );
}
const ifPair = (condition: string, result: string) => [
  'If ' + condition + ', ' + result + '.',
  result.replace(/^we /, 'We ') + ' if ' + condition + '.',
];
export function conditional(b: LodgingBranch) {
  const result = b === 'here' ? 'we could wait in the lobby' : 'we could walk there';
  return exchange(
    writing(
      'agreement',
      'negotiate',
      'condition',
      'condition-' + b,
      ['room_condition', 'room_fee', 'room_offer'],
      'Usa If the price stays the same y we could más la acción propuesta.',
      {
        prompt:
          'Responde a la condición con if y could. Si el precio se mantiene, podríamos ' +
          (b === 'here' ? 'esperar en el vestíbulo.' : 'ir a pie hasta allá.'),
        answers: [
          ...ifPair('the price stays the same', result),
          ...ifPair('there is no extra fee', result),
        ],
        alternatives: [capital(result) + '.'],
      },
      [
        [
          'Si la habitación está lista, podríamos esperar aquí.',
          [ifPair('the room is ready', 'we could wait here')],
        ],
        [
          'Si envían la dirección, podríamos ir a pie juntos.',
          [ifPair('you send the address', 'we could walk together')],
        ],
        [
          'Si no hay recargo, podríamos aceptar la oferta.',
          [ifPair('there is no extra fee', 'we could accept the offer')],
        ],
      ],
    ),
    'condition',
    [
      [
        b === 'here'
          ? 'The price stays the same. Can you wait and take the room here?'
          : 'The price stays the same. Can you walk to the hotel nearby?',
        b === 'here'
          ? 'El precio se mantiene. ¿Pueden esperar y aceptar la habitación aquí?'
          : 'El precio se mantiene. ¿Pueden ir a pie al hotel cercano?',
      ],
    ],
    b,
  );
}
const termsErrors: LearningError[] = [
  'room_type',
  'room_nights',
  'room_fee',
  'room_offer',
  'room_promise',
];
function terms(b: LodgingBranch, start: string) {
  return [
    start + ' the double room ' + b + ' for two nights at the original price.',
    start + ' a double room ' + b + ' for two nights at the original price.',
    start + ' the double room ' + b + ' for both nights at the original price.',
  ];
}
const ready = (time: string) => [
  'It will be ready at ' + time + '.',
  'The room will be ready at ' + time + '.',
  'It will be available at ' + time + '.',
];
export function accept(b: LodgingBranch) {
  const time = spokenClock(lodging.offers[b].available);
  return exchange(
    writing(
      'agreement',
      'negotiate',
      'accept',
      'accept-' + b,
      termsErrors,
      'Escribe We accept the double room… for… at… Luego indica la hora prevista con It will be ready at…',
      framed(
        'Acepta explícitamente la doble ' +
          place(b) +
          ' con We accept. Repite las noches y el precio original. En otra frase indica cuándo estará lista.',
        [[terms(b, 'We accept'), ready(time)]],
      ),
      [
        [
          'Aceptamos la individual aquí por una noche al precio original. Estará lista a las 15:30.',
          [
            ['We accept the single room here for one night at the original price.'],
            ready('three thirty'),
          ],
        ],
        [
          'Aceptamos la doble cercana por dos noches al precio original. Estará lista a las 16:00.',
          [terms('nearby', 'We accept'), ready('four')],
        ],
        [
          'Aceptamos la doble aquí por dos noches al precio original. Estará lista a las 15:20.',
          [terms('here', 'We accept'), ready('three twenty')],
        ],
      ],
    ),
    'accept',
    [
      [
        b === 'here'
          ? 'We have an agreement. Please wait in the lobby. The room is not ready yet.'
          : 'We have an agreement. Please wait for my directions before you leave.',
        b === 'here'
          ? 'Tenemos un acuerdo. Esperen en el vestíbulo. La habitación aún no está lista.'
          : 'Tenemos un acuerdo. Esperen mis indicaciones antes de salir.',
      ],
    ],
    b,
  );
}

export const reference = writing(
  'followup',
  'followup',
  'reference',
  'reference',
  ['cohesive_reference', 'promise_status'],
  'Usa it para la llave y this para el acuerdo completo. No des por recibida la llave.',
  {
    prompt:
      'Ensayo. Necesitamos la llave. Pide que la envíen con it. Acordamos un reemplazo. Pide que confirmen esto por escrito con this. Usa Could you en ambas preguntas.',
    answers: [
      'We need the key. Could you send it? We agreed on a replacement. Could you confirm this in writing?',
    ],
    alternatives: [
      'We need the key. Could you send the key? We agreed on a replacement. Could you confirm the agreement in writing?',
    ],
  },
  [
    [
      'Necesitamos el recibo. Pide que lo envíen con Could you e it.',
      'We need the receipt. Could you send it?',
    ],
    [
      'Recibí la dirección. Pide que la revisen con Could you e it.',
      'I received the address. Could you check it?',
    ],
    [
      'Acordamos un cambio de habitación. Pide confirmación escrita con Could you y this.',
      'We agreed on a room change. Could you confirm this in writing?',
    ],
  ],
);
const closing = [
  'I appreciate your help.',
  'Thank you for your help.',
  'Thank you.',
  'Thanks for your help.',
];
const pending = [
  'The receipt is still pending.',
  'The receipt is pending.',
  'We are still waiting for the receipt.',
];
const followErrors: LearningError[] = [
  ...termsErrors,
  'promise_owner',
  'promise_deadline',
  'promise_status',
];
const questions = [
  'Could you confirm when we will get the receipt?',
  'Could you confirm when we will receive the receipt?',
  'Could you let us know when we will receive the receipt?',
  'Could you let us know when we will get the receipt?',
  'Could you send us the receipt?',
  'Could you send the receipt to us?',
  'When will we receive the receipt?',
  'When will we get the receipt?',
  'Could you send it to us?',
];
function confirmation(
  prompt: string,
  issues: string[],
  agreement: string[],
  time: string,
  promise: string[],
) {
  const intro = issues.flatMap((s) => [s, 'I am writing to confirm our agreement. ' + s]);
  const order = [
    [intro, agreement, ready(time), promise, pending],
    [
      intro,
      agreement,
      promise,
      ['The room will be ready at ' + time + '.', 'The room will be available at ' + time + '.'],
      pending,
    ],
  ];
  return contrast(
    prompt +
      ' Menciona que el recibo sigue pendiente. Pregunta cuándo llegará o pide que lo envíen. Termina agradeciendo.',
    order.map((slots) => [...slots, questions, closing]),
    order.map((slots) => [...slots, closing]),
  );
}
export function write(b: LodgingBranch) {
  const time = spokenClock(lodging.offers[b].available);
  const c = lodging.counters[b].commitment;
  const actions =
    b === 'here'
      ? ['store our bags', 'keep our bags', 'store our luggage']
      : [
          'send the address and directions',
          'send us the address and directions',
          'send us directions and the address',
        ];
  const promise = actions.flatMap((a) =>
    ['You agreed to ', 'Deniz agreed to ', 'You promised to ', 'You will '].map(
      (prefix) => prefix + a + ' by ' + spokenClock(c.by) + '.',
    ),
  );
  return exchange(
    writing(
      'followup',
      'followup',
      'followup',
      'write-' + b,
      followErrors,
      'Escribe el problema y el acuerdo con We agreed on… Distingue at para la habitación y by para la promesa. Tras The receipt is still pending, pregunta con When will…? o Could you send…? y agradece.',
      confirmation(
        'Escribe a Deniz. Resume la gotera reportada y el acuerdo con We agreed on (tipo, lugar, noches y tarifa). Indica cuándo estará lista la habitación. Nombra quién se comprometió a qué y para cuándo. Puedes abrir con una frase de confirmación.',
        [
          'We reported a leak.',
          'We reported a leak in the room.',
          'There was a leak in the room.',
          'I reported a leak.',
        ],
        terms(b, 'We agreed on'),
        time,
        promise,
      ),
      [
        confirmation(
          'Reportamos una gotera. Acordamos la doble aquí por dos noches al precio original. Estará lista a las 16:00. Prometiste enviar la llave a las 15:50 como máximo.',
          ['We reported a leak.'],
          terms('here', 'We agreed on'),
          'four',
          ['You agreed to send the key by three fifty.'],
        ),
        confirmation(
          'Reportamos una gotera. Acordamos la doble cercana, dos noches al precio original. Lista a las 15:50. Maya acordó enviar la dirección a más tardar a las 15:40.',
          ['We reported a leak.'],
          terms('nearby', 'We agreed on'),
          'three fifty',
          ['Maya agreed to send the address by three forty.'],
        ),
        confirmation(
          'Falta la llave. Acordamos una individual aquí por una noche al precio original. Lista a las 15:30. Sam acordó enviar la dirección a más tardar a las 15:20.',
          ['The key is missing.'],
          ['We agreed on a single room here for one night at the original price.'],
          'three thirty',
          ['Sam agreed to send the address by three twenty.'],
        ),
      ],
    ),
    'write',
    [
      [
        b === 'here'
          ? 'Thank you. The room here is confirmed. I still need to store your bags.'
          : 'Thank you. The room nearby is confirmed. I still need to send the address and directions.',
        b === 'here'
          ? 'Gracias. La habitación aquí está confirmada. Todavía debo guardar sus maletas.'
          : 'Gracias. La habitación cercana está confirmada. Todavía debo enviar la dirección y las indicaciones.',
      ],
    ],
    b,
  );
}
const parcel = (item: string, time: string) => [
  relation('I was waiting', 'I received a delivery message'),
  ['The ' + item + ' was missing.'],
  ['Could you check the ' + item + '?'],
  ifPair('there is no extra fee', 'we could accept a replacement'),
  ['You agreed to resend the ' + item + ' by ' + time + '.'],
];
export const delivery = writing(
  'followup',
  'followup',
  'delivery',
  'delivery',
  [
    'promise_owner',
    'promise_deadline',
    'room_fee',
    'room_promise',
    'promise_status',
    'room_condition',
    'could_request',
    'past_be',
    'interruption_form',
    'ongoing_form',
  ],
  'Usa I was waiting when… The order was missing. Could you check…? If… we could… You agreed to resend… by…',
  framed(
    'Otro caso. La app indica que entregaron el pedido, pero falta. Escribe al proveedor en cinco frases. Esperabas cuando recibiste un mensaje de entrega. Faltaba el pedido. Pide que revisen el pedido. Si no hay recargo, aceptaríamos un reemplazo. Acordaron reenviarlo a más tardar a las 16:00. Usa order, could, if y by.',
    [[...parcel('order', 'four')]],
  ),
  [
    [
      'Esperabas cuando recibiste un mensaje de entrega. Faltaba el paquete. Pide revisar el paquete, acepta un reemplazo si no hay recargo y confirma que lo reenviarán a más tardar a las 15:10.',
      parcel('package', 'three ten'),
    ],
    [
      'Esperabas cuando recibiste un mensaje de entrega. Faltaba la llave. Pide revisar la llave, acepta un reemplazo si no hay recargo y confirma que la reenviarán a más tardar a las 15:30.',
      parcel('key', 'three thirty'),
    ],
    [
      'Esperabas cuando recibiste un mensaje de entrega. Faltaba el recibo. Pide revisar el recibo, acepta un reemplazo si no hay recargo y confirma que lo reenviarán a más tardar a las 15:50.',
      parcel('receipt', 'three fifty'),
    ],
  ],
);
export const free = make(
  {
    scene: 'followup',
    topic: 'followup',
    key: 'delivery',
    name: 'parcel',
    errors: [],
    feedback:
      'Revisa si explicaste qué hacías y qué ocurrió, pediste investigar sin acusar, condicionaste el reenvío al mismo precio, nombraste a la persona y el plazo, y preguntaste por el recibo pendiente. Una persona puede revisar el texto libre.',
  },
  {
    prompt:
      'Escritura libre al servicio de entregas. Esperabas un paquete cuando llegó un aviso de entrega, pero no llegó el paquete. El servicio ofreció reenviarlo sin recargo antes de las cuatro. Falta el recibo. Escribe de cinco a siete frases con while, una petición cortés, if, el responsable y el plazo. Cierra con un agradecimiento.',
    answers: [
      'While I was waiting, I received a delivery message. The package was missing. Could you check the order? If there is no extra fee, we could accept a replacement. You agreed to resend the package by four. Could you send the receipt? I appreciate your help.',
    ],
  },
  'free',
);
