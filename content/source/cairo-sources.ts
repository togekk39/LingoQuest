import { exchange, make, meaning, type Source } from './cairo-activities';
import type { Scene, Topic } from './cairo-lessons';

export const bulletin =
  'Photography exchange. Meet at the main entrance at two. Bring your event pass. Follow the instructions at check-in.';
export const change =
  'Because of the heat, our meeting point has changed. Meet at the shaded north gate. The time is still two. Visitors who need the ramp should use the main entrance.';
export const misunderstanding = 'So everyone should use the north gate, right?';
export const question = 'Can we enter the exhibition area before check-in?';
export const workshopNotice =
  'Community workshop. The room has changed from Room Four to Room Seven. The workshop starts at nine thirty. If you registered online, join us remotely. Send your registration confirmation. Then open the link and wait for permission. Do not start before the coordinator gives permission.';
export function guided(
  scene: Scene,
  topic: Topic,
  name: string,
  prompt: string,
  [passage, right, a, b]: Source,
  feedback: string,
) {
  return make(
    { scene, topic, name, key: topic, fact: 'briefing_detail', feedback },
    { prompt: 'Ensayo guiado · ' + prompt, passage, answers: [right], other: [a, b] },
    'practice',
  );
}
export const original = exchange(
  meaning(
    'change',
    'unless',
    'change',
    'original',
    'read',
    'briefing_detail',
    '¿Qué pide el primer aviso? Conserva la versión para compararla con el cambio.',
    'Compara la hora, el lugar y lo que debes llevar.',
    [
      [
        bulletin,
        'Principal a las dos con pase.',
        'Norte a las dos con pase.',
        'Principal a las tres sin pase.',
      ],
      [
        'Meet inside at three. Bring your pass.',
        'Adentro a las tres con pase.',
        'Afuera a las tres.',
        'Adentro a las dos.',
      ],
      [
        'Meet at the south gate at one. Bring your ticket.',
        'Sur a la una con boleto.',
        'Sur a las dos con pase.',
        'Norte a la una con boleto.',
      ],
      [
        'Meet outside the main entrance at four. Bring your equipment.',
        'Afuera a las cuatro con el equipo.',
        'Adentro a las cuatro con el equipo.',
        'Afuera a la una con el pase.',
      ],
    ],
  ),
  'original',
);
export const update = exchange(
  meaning(
    'change',
    'unless',
    'change',
    'notice',
    'listen',
    'briefing_detail',
    'Escucha a Salma. ¿Qué cambió, por qué y qué sigue igual?',
    'Separa el motivo del nuevo punto y comprueba la hora.',
    [
      [
        change,
        'Por el calor, del acceso principal al norte con sombra. Siguen las dos.',
        'Por el calor, del norte al principal. Siguen las dos.',
        'Por el calor, al norte con sombra. Ahora a las tres.',
      ],
      [
        'Because of the heat, meet inside. The time is still four.',
        'Por el calor, adentro. Siguen las cuatro.',
        'Por el calor, afuera. Siguen las cuatro.',
        'Adentro, a las tres.',
      ],
      [
        'Because of the forecast, meet at the south gate. The time is still one.',
        'Por el pronóstico, al sur. Sigue la una.',
        'Por el pronóstico, al norte. Sigue la una.',
        'Al sur a las cuatro.',
      ],
      [
        'The time has changed because of the heat. Meet at three. The meeting point is still the main entrance.',
        'Por el calor, ahora a las tres. Sigue la principal.',
        'Por el calor, al norte a las tres.',
        'Sigue la hora, cambió el lugar.',
      ],
    ],
  ),
  'notice',
);
export const policy = meaning(
  'exception',
  'unless',
  'unless',
  'policy',
  'read',
  'route_condition',
  '¿Qué opción respeta la regla y su excepción?',
  'Identifica el grupo antes de elegir el acceso.',
  [
    [
      'Use the shaded north gate unless you need the ramp. If you need the ramp, use the main entrance.',
      'Norte en general, principal con rampa.',
      'Principal en general, norte con rampa.',
      'Todos al norte.',
    ],
    [
      'Wait outside unless you have a ticket. If you have a ticket, go inside.',
      'Sin boleto afuera, con boleto adentro.',
      'Con boleto afuera, sin boleto adentro.',
      'Todos adentro.',
    ],
    [
      'Use the desk unless you registered online. If you registered online, join us remotely.',
      'Mostrador en general, a distancia con inscripción en línea.',
      'Todos al mostrador.',
      'A distancia solo sin registro.',
    ],
    [
      'Use the south gate unless you have a digital pass. If you have a digital pass, use the north gate.',
      'Sur en general, norte con pase digital.',
      'Norte en general, sur con pase digital.',
      'Todos al sur.',
    ],
  ],
);
export const pair = meaning(
  'exception',
  'unless',
  'route',
  'profiles',
  'listen',
  'route_condition',
  'Escucha dos perfiles de otro grupo. ¿Qué ruta le toca a cada persona?',
  'Asocia la necesidad con su nombre antes de aplicar la regla.',
  [
    [
      'Use the north gate unless you need the ramp. For the ramp, use the main entrance. Ana needs the ramp. Ben does not.',
      'Ana a la principal y Ben al norte.',
      'Ben a la principal y Ana al norte.',
      'Ambos al norte.',
    ],
    [
      'Use the desk unless you have a ticket. Go inside with a ticket. Luz has a ticket. Sam does not.',
      'Luz adentro y Sam al mostrador.',
      'Sam adentro y Luz al mostrador.',
      'Ambos adentro.',
    ],
    [
      'Use the south gate unless you need the ramp. For the ramp, use the north gate. Ben needs the ramp. Luz does not.',
      'Ben al norte y Luz al sur.',
      'Luz al norte y Ben al sur.',
      'Ambos al norte.',
    ],
    [
      'Use Room Four unless you registered online. Join remotely if you registered online. Sam registered online. Ana did not.',
      'Sam a distancia y Ana al salón cuatro.',
      'Sam al salón cuatro y Ana a distancia.',
      'Ambos a distancia.',
    ],
  ],
);
export const relayRead = meaning(
  'relay',
  'relay',
  'relay',
  'reference',
  'read',
  'relay_order',
  'Sigue la referencia en el aviso. ¿Qué debe hacer el grupo indicado?',
  'Busca la segunda instrucción a la que apunta la primera.',
  [
    [
      'Visitors who need the ramp, see the note below. Note: Use the main entrance and wait inside for the guide.',
      'Usar la principal y esperar adentro.',
      'Usar la principal y esperar afuera.',
      'Usar el norte y esperar adentro.',
    ],
    [
      'For the group at the desk, see the note. Note: Show your pass and then go inside.',
      'Mostrar el pase y entrar.',
      'Entrar antes de mostrar el pase.',
      'Esperar afuera.',
    ],
    [
      'For visitors at the south gate, see the instructions below. Show your ticket and wait outside.',
      'Mostrar el boleto y esperar afuera.',
      'Mostrar el pase y entrar.',
      'Esperar adentro con el boleto.',
    ],
    [
      'For the group with equipment, see the note. Note: Leave the equipment at the desk before entering.',
      'Dejar el equipo antes de entrar.',
      'Entrar con el equipo.',
      'Ir a la entrada principal.',
    ],
  ],
);
export const report = meaning(
  'relay',
  'relay',
  'relay',
  'relay',
  'listen',
  'relay_recipient',
  '¿A quién va dirigido el mensaje, qué debe hacer y qué está prohibido?',
  'Identifica a la persona después de tell y la acción que sigue a not to.',
  [
    [
      'Tell Jules to bring the event pass and show it at check-in. Remind Jules not to enter the exhibition area before check-in.',
      'Jules lleva y muestra el pase. No entra a la exposición antes del registro.',
      'Sam lleva el pase y espera.',
      'Jules entra antes de mostrar el pase.',
    ],
    [
      'Tell Sam to wait outside. Remind Sam not to enter before the signal.',
      'Sam espera afuera y no entra antes de la señal.',
      'Sam espera adentro.',
      'Luz no entra antes de la señal.',
    ],
    [
      'Ask Luz to bring the equipment. Tell Luz not to start before the signal.',
      'Luz trae el equipo y no empieza antes de la señal.',
      'Sam trae el equipo y espera.',
      'Luz empieza antes de la señal.',
    ],
    [
      'Tell Ana to show the ticket. Remind Ana not to enter before check-in.',
      'Ana muestra el boleto y no entra antes de registrarse.',
      'Ana entra antes del registro.',
      'Jules muestra el pase.',
    ],
  ],
);
export const jules = exchange(
  meaning(
    'relay',
    'relay',
    'relay',
    'jules',
    'listen',
    'route_condition',
    '¿Qué entendió mal la persona que responde?',
    'Escucha qué instrucción se generalizó por error.',
    [
      [
        misunderstanding,
        'Cree que el acceso norte es para todos.',
        'Piensa que cambió la hora.',
        'Quiere saber qué pase llevar.',
      ],
      [
        'So everyone should wait inside, right?',
        'Cree que todos esperan adentro.',
        'Piensa que todos entran por el norte.',
        'Pregunta por la hora.',
      ],
      [
        'So everyone should bring a ticket, right?',
        'Cree que todos deben traer boleto.',
        'Cree que todos necesitan rampa.',
        'Pregunta por el registro.',
      ],
      [
        'So everyone should leave the equipment at the desk, right?',
        'Cree que todos dejan su equipo.',
        'Cree que todos deben esperar afuera.',
        'Piensa que solo Sam deja su equipo.',
      ],
    ],
  ),
  'misunderstanding',
);
export const clarification = exchange(
  meaning(
    'audiences',
    'adapt',
    'check',
    'clarification',
    'listen',
    'briefing_detail',
    '¿Qué necesita aclarar el grupo?',
    'Una pregunta pide información. Todavía no implica un acuerdo.',
    [
      [
        question,
        'Si puede entrar a la exposición antes de registrarse.',
        'Si puede salir antes de la reunión.',
        'Si cambió la hora.',
      ],
      [
        'Should I use the main entrance?',
        'Si debe usar la entrada principal.',
        'Si tiene que mostrar el pase.',
        'Si puede entrar antes.',
      ],
      [
        'Is the meeting still at two?',
        'Si se mantiene la hora.',
        'Si cambia la entrada.',
        'Quién recibe al grupo.',
      ],
      [
        'Does that apply to everyone?',
        'A quiénes se aplica la regla.',
        'Si se necesita un pase.',
        'Dónde queda la rampa.',
      ],
    ],
  ),
  'question',
);
export const finalUpdate = exchange(
  meaning(
    'briefing',
    'adapt',
    'adapt',
    'final',
    'listen',
    'briefing_detail',
    'Escucha el aviso completo. Combina hora, punto general, excepción y primer requisito de acceso.',
    'Comprueba los cuatro datos, incluido el requisito previo.',
    [
      [
        'We still meet at two. Use the shaded north gate unless you need the ramp. For the ramp, use the main entrance. Show your event pass at check-in before joining the group. Do not enter the exhibition area before check-in.',
        'Dos · norte · principal con rampa · mostrar el pase primero.',
        'Dos · norte · principal con rampa · unirse antes de mostrarlo.',
        'Tres · principal · norte con rampa · mostrar el pase primero.',
      ],
      [
        'Meet at one at the south gate. Use the main entrance if you need the ramp. Show your ticket first.',
        'Una · sur · principal con rampa · boleto.',
        'Una · norte · principal con rampa · boleto.',
        'Dos · sur · principal con rampa · pase.',
      ],
      [
        'Meet at three at the main entrance. For the ramp, use the south gate. Show your pass first.',
        'Tres · principal · sur con rampa · pase.',
        'Tres · sur · principal con rampa · pase.',
        'Tres · principal · sur con rampa · boleto.',
      ],
      [
        'Meet at ten at the desk. If you registered online, join remotely. Show your registration confirmation first.',
        'Diez · mostrador · a distancia con inscripción en línea · comprobante.',
        'Diez · a distancia para todos · boleto.',
        'Dos · mostrador · a distancia con inscripción en línea · comprobante.',
      ],
    ],
  ),
  'finalUpdate',
);
export const compare = exchange(
  meaning(
    'briefing',
    'adapt',
    'adapt',
    'compare',
    'read',
    'briefing_detail',
    'Cruza los dos avisos. ¿Qué versión puedes enviar hoy?',
    'El aviso actual reemplaza solo los datos que modifica.',
    [
      [
        bulletin + ' Current notice: ' + change,
        'Pase y hora vigentes. La principal queda para quienes necesitan rampa.',
        'La principal sigue para todos.',
        'Cambian la hora y el pase.',
      ],
      [
        'Original: Meet at three at the desk. Now: Meet inside. The time is still three.',
        'Adentro a las tres.',
        'Mostrador a las tres.',
        'Adentro a las dos.',
      ],
      [
        'Original: Meet at one at the main entrance. Now: Meet at four at the same entrance.',
        'Principal a las cuatro.',
        'Principal a la una.',
        'Norte a las cuatro.',
      ],
      [
        'Original: Meet at ten in Room Four. Now: Use Room Seven. Join remotely if you registered online.',
        'Diez, salón siete o a distancia según la inscripción.',
        'Diez, salón cuatro para todos.',
        'Todos a distancia.',
      ],
    ],
  ),
  'compare',
);
export const workshop = exchange(
  meaning(
    'briefing',
    'adapt',
    'transfer',
    'workshop',
    'listen',
    'briefing_detail',
    'Taller comunitario. ¿Dónde empieza y qué hace quien se registró en línea?',
    'Distingue el salón anterior, el nuevo y el acceso a distancia.',
    [
      [
        workshopNotice,
        'Salón siete a las nueve y media. En línea, enviar el comprobante y esperar el permiso.',
        'Salón cuatro a las nueve y media para todos.',
        'Salón siete. En línea, empezar al abrir el enlace.',
      ],
      [
        'The workshop starts at ten in Room Four. Join remotely if you registered online.',
        'Salón cuatro a las diez o a distancia según la inscripción.',
        'Todos al salón cuatro.',
        'Salón siete a las diez.',
      ],
      [
        'The workshop starts at one in Room Seven. If you registered online, open the link at one.',
        'Salón siete o enlace a la una.',
        'Salón cuatro o enlace a la una.',
        'Enlace a las diez.',
      ],
      [
        'The workshop starts at three at the desk. If you registered online, send your confirmation and join the call.',
        'Mostrador a las tres o enviar comprobante y conectarse.',
        'Todos al mostrador.',
        'Registrados en línea, esperar en el salón siete.',
      ],
    ],
  ),
  'workshop',
);
