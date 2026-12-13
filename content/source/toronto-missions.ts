import {
  activity,
  series,
  oral,
  turn,
  en,
  directory,
  roomListen,
  rulesRead,
  rulesListen,
  bookingRead,
  bookingListen,
  calendarRead,
  calendarListen,
  inviteRead,
  inviteListen,
  returnRead,
  calls,
  practice,
} from './toronto-activities';
import { unit, missionId, line, type Topic } from './toronto-lessons';
import type {
  TravelChapter,
  TravelMission,
  TravelStep,
  TravelExerciseStep,
} from '../../packages/offline-engine/src/travel-content';
import { exitForms } from './toronto-transfer';
const talk = (key: string, speaker: string, text: string, en: string, es: string): TravelStep => ({
  type: 'dialogue',
  id: 'toronto-' + key,
  speaker,
  text,
  line: line(en, es),
});
function mission(
  topic: Topic,
  place: string,
  objective: string,
  success: string,
  intro: TravelStep,
  steps: TravelStep[],
  second: TravelStep[] = [],
): TravelMission {
  const a = unit(topic),
    b = unit('a2-check');
  const combined = second.length > 0;
  return {
    id: missionId(topic),
    title: combined ? 'Responde y resuelve' : a.lesson.title,
    place: 'Toronto · ' + place,
    objective,
    success,
    minutes: combined ? [12, 20] : [7, 14],
    objectiveId: a.lesson.id,
    ...(combined && { additionalObjectiveIds: [b.lesson.id] }),
    authoredAudio: true,
    vocabulary: [
      ...new Map(
        [...a.vocabulary, ...(combined ? b.vocabulary : [])].map((w) => [w.term, w]),
      ).values(),
    ],
    steps: [
      intro,
      ...a.teaching,
      ...steps,
      ...(combined ? [second[0], ...b.teaching, ...second.slice(1)] : []),
    ],
  };
}
const rooms = ['B', 'C', 'A', 'D'];
const facilities = series(
  'exist',
  'exist',
  'facilities',
  'Usa there are para las sillas y there is para el baño y el equipo. Incluye la sala.',
  rooms.map((room, i) => ({
    prompt: `Escribe a Luz en inglés. En la sala ${room} hay baño accesible, equipo y ${[6, 3, 4, 2][i]} sillas. Indica la sala y los tres datos con there is y there are.`,
    communication: en.describeRoom(room, [6, 3, 4, 2][i]),
    answers: en.facilities(room, [6, 3, 4, 2][i]),
    wrong: [`There are equipment in Room ${room}.`],
  })),
);
const askEquipment = series(
  'exist',
  'available',
  'ask-equipment',
  'Pregunta si hay equipo con Is there…? Equipment no lleva a.',
  rooms.map((room) => ({
    prompt: `Pregúntale a Taylor en inglés si hay equipo en la sala ${room}.`,
    answers: en.availability(room),
  })),
);
const askCount = series(
  'exist',
  'count',
  'ask-count',
  'Para contar, pregunta How many y usa el plural. Indica la sala.',
  rooms.map((room) => ({
    prompt: `Averigua en inglés cuántas sillas hay en la sala ${room}.`,
    answers: en.count(room, 'chairs'),
  })),
);
const recommend = series(
  'exist',
  'recommend',
  'choose-room',
  'Compara el número de sillas. Usa I recommend… because… y el número correcto.',
  rooms.map((room, i) => {
    const n = [6, 4, 3, 6][i],
      other = rooms[(i + 2) % 4];
    return {
      prompt: `Ambas salas son accesibles y tienen equipo. La sala ${other} tiene dos sillas y la ${room} tiene ${n}. Recomienda a Sam la que tiene más sillas. Di cuántas tiene y usa because.`,
      answers: [n, ['six', 'four', 'three', 'six'][i]].flatMap((k) => [
        `I recommend Room ${room} because it has ${k} chairs.`,
        `Because it has ${k} chairs, I recommend Room ${room}.`,
        `I recommend Room ${room} because there are ${k} chairs.`,
        `Room ${room} because it has ${k} chairs.`,
      ]),
    };
  }),
);
const spell: TravelExerciseStep = activity(
  'rules',
  'spell',
  'surname',
  {
    prompt:
      'Formulario · Clase de arte del sábado. Elige un apellido de práctica para tu inscripción. Usa el botón para cambiar el nombre si lo necesitas. Deletréalo letra por letra. Puedes escribir los signos o nombrarlos en inglés.',
    answers: [],
  },
  'Conserva las letras en orden. Usa space, hyphen, apostrophe, accent mark o N with a tilde.',
);
spell.response = 'personal-spelling';
spell.exercise.spelling = { surname: true, model: '[las letras de tu apellido]' };
const askId = series(
  'rules',
  'clarify',
  'ask-id',
  'Aclara el requisito con Do I have to bring…? o Is… required?',
  ['photo ID', 'a pen', 'a bag', 'a notebook'].map((noun, i) => ({
    prompt: `Pregunta si es obligatorio traer ${['una identificación con foto', 'un bolígrafo', 'una bolsa', 'un cuaderno'][i]}.`,
    answers: en.clarify(noun.replace(/^a /, '')),
  })),
);
const form = series(
  'rules',
  'rules',
  'form',
  'Para el requisito usa have to. Para lo opcional, don’t have to. Indica los dos objetos.',
  [
    ['photo ID', 'notebook', 'identificación con foto', 'cuaderno'],
    ['pen', 'bag', 'bolígrafo', 'bolsa'],
    ['notebook', 'pen', 'cuaderno', 'bolígrafo'],
    ['bag', 'notebook', 'bolsa', 'cuaderno'],
  ].map(([a, b, x, y]) => ({
    prompt: `Envía tu confirmación en primera persona. Tienes que traer ${x}. No tienes que traer ${y}. Usa have to en ambos casos.`,
    answers: en.rules(a, b),
    wrong: [`I have to bring a ${b}.`, `I cannot bring a ${b}.`],
  })),
);
const permission = series(
  'rules',
  'permission',
  'permission',
  'Can permite. Cannot o can’t prohíbe. Indica el objeto permitido y el prohibido.',
  [
    ['notebook', 'food', 'un cuaderno', 'comida'],
    ['bag', 'food', 'una bolsa', 'comida'],
    ['pen', 'a bag', 'un bolígrafo', 'una bolsa'],
    ['notebook', 'a pen', 'un cuaderno', 'un bolígrafo'],
  ].map(([a, b, x, y]) => ({
    prompt: `Indica en primera persona que puedes traer ${x}, pero que está prohibido traer ${y}. Usa can y can’t.`,
    answers: en.permissions(a, b),
  })),
);
const payment = series(
  'book',
  'cost',
  'fee',
  'Pregunta el importe con How much…? Verifica si buscas lo que pagas o lo que te devuelven.',
  ['este cambio de reserva', 'otra cita', 'cambiar de día', 'mover dos cupos'].map((context) => ({
    prompt: `Pregunta cuánto es el cargo por ${context}.`,
    answers: en.cost('fee'),
  })),
);
const pronoun = (many: boolean) =>
  series(
    'book',
    'pronoun',
    many ? 'them' : 'it',
    'Después del verbo usa it para una cita y them para varias. Pide el cambio con cortesía.',
    ['Taylor', 'Sam', 'Luz', 'Taylor'].map((name, i) => ({
      prompt: `${name} ya identificó ${many ? 'las dos citas' : 'la cita'} (${['arte', 'fotos', 'clase', 'inscripción'][i]}). Pide cambiar${many ? 'las' : 'la'} sin repetir el sustantivo. Usa un pronombre.`,
      answers: en.pronoun(many ? 'them' : 'it'),
      wrong: en.pronoun(many ? 'it' : 'them'),
    })),
  );
const request = series(
  'book',
  'book',
  'request',
  'Incluye la referencia completa, la hora y because I work. Usa Could I…? o I’d like to…',
  ['T42', 'T17', 'T25', 'T63'].map((ref, i) => ({
    prompt: `Pide cambiar la reserva ${ref} a las ${[10, 9, 11, 8][i]} de la mañana porque trabajas. Usa la referencia, la hora y el motivo en una sola oración con because.`,
    clockHours: [[10, 9, 11, 8][i]],
    answers: en.booking(ref, [10, 9, 11, 8][i]),
  })),
);
const confirm = series(
  'book',
  'slot',
  'confirm-booking',
  'Confirma con I confirm booking…, for…, y The fee is… Usa la referencia, una hora disponible y el importe en CAD.',
  ['T42', 'T17', 'T25', 'T63'].map((ref, i) => {
    const times = [[10, 11], [9], [11], [8]][i],
      fee = [5, 3, 4, 5][i];
    return {
      prompt: `Confirma la reserva ${ref} para las ${times.join(' o las ')} de la mañana. Acepta el cargo de CAD ${fee}. Empieza con I confirm e incluye la referencia, la hora y el cargo.`,
      clockHours: times,
      answers: times.flatMap((t) => en.confirmBooking(ref, t, fee)),
    };
  }),
);
confirm.requiredReply = true;
confirm.storyReplies = [10, 11].map((hour) => ({
  speaker: 'Taylor',
  answers: en.confirmBooking('T42', hour, 5),
  line: line(
    `Booking T42 is now at ${hour === 10 ? 'ten' : 'eleven'} on Saturday. The fee is five Canadian dollars.`,
    `La reserva T42 queda para el sábado a las ${hour} con un cargo de cinco dólares canadienses.`,
  ),
}));
confirm.agreements = confirm.storyReplies.map(({ answers }, i) => ({
  answers,
  record: {
    kind: 'booking',
    reference: 'T42',
    day: 'Saturday 12',
    original: '09:00',
    time: i ? '11:00' : '10:00',
    feeCAD: 5,
    refundCAD: 0,
  },
}));
const change = series(
  'arrangement',
  'move',
  'move',
  'Pide el cambio de la reunión flexible con Can we…? o Could we…? Nombra a la persona y la nueva hora.',
  [2, 3, 4, 5].map((t, i) => ({
    prompt: `Propón adelantar la reunión con ${i % 2 ? 'Luz' : 'Sam'} a las ${t} de la tarde. Incluye a la persona y la hora.`,
    clockHours: [t + 12],
    answers: en.move(i % 2 ? 'Luz' : 'Sam', t + 12),
  })),
);
const schedule = series(
  'arrangement',
  'arrangement',
  'schedule',
  'Usa we are meeting y las dos horas. Still deja claro qué reunión se mantiene.',
  [2, 3, 4, 5].map((t, i) => {
    const a = i % 2 ? 'Luz' : 'Sam',
      b = i % 2 ? 'Sam' : 'Luz';
    return {
      prompt: `Escribe al grupo con presente progresivo. Para esta tarde, confirma la nueva cita con ${a} a las ${t} y conserva la de ${b} a las ${t + 1}.`,
      clockHours: [t + 12, t + 13],
      answers: en.schedule(a, t + 12, b, t + 13),
      wrong: [`We are meeting ${b} at ${t}. We are still meeting ${a} at ${t + 1}.`],
    };
  }),
);
schedule.agreements = [
  {
    answers: schedule.exercise.acceptedAnswers,
    record: {
      kind: 'calendar',
      day: 'Saturday 12',
      person: 'Sam',
      time: '14:00',
      fixedPerson: 'Luz',
      fixedTime: '15:00',
    },
  },
];
const invite = series(
  'invite',
  'invite',
  'reply',
  'Saluda, indica la hora que no funciona y por qué, propone la otra con works for me y cierra con un agradecimiento.',
  [6, 2, 4, 3].map((t) => ({
    prompt: `Responde a Taylor. Ambos horarios son p. m. Saluda, di que no puedes ir a las ${t} porque trabajas, ofrece las ${t + 1} con works for me y da las gracias. Usa because o so.`,
    clockHours: [t + 12, t + 13],
    answers: en.reply(t + 12, t + 13),
  })),
);
invite.agreements = [
  {
    answers: invite.exercise.acceptedAnswers,
    record: { kind: 'invitation', day: 'Friday 18', person: 'Taylor', time: '19:00' },
  },
];
const items = [
  ['bag', 'bolsa', 'red', 'blue', 'Friday', 'viernes'],
  ['pen', 'bolígrafo', 'blue', 'red', 'Monday', 'lunes'],
  ['notebook', 'cuaderno', 'red', 'blue', 'Saturday', 'sábado'],
  ['bag', 'bolsa', 'blue', 'red', 'Tuesday', 'martes'],
];
const askReceipt = series(
  'a2-check',
  'receipt',
  'ask-receipt',
  'Usa Do I need…? o Do I have to bring…? para saber si debes mostrar el recibo.',
  items.map(([, item, , , , day]) => ({
    prompt: `Pregunta si necesitas el recibo para el cambio de ${item} del ${day}. Basta con preguntar por el recibo.`,
    answers: en.receipt(),
  })),
);
const exchange = series(
  'a2-check',
  'return',
  'exchange',
  'Usa Could I exchange it for…? Indica el color que corresponde al recibo y el día permitido.',
  items.map(([item, es, , color, day, d]) => ({
    prompt: `Pide cambiar el artículo (${es}) por uno de color ${color === 'blue' ? 'azul' : 'rojo'} el ${d}. Usa exchange.`,
    answers: en.exchange(item, color, day),
  })),
);
const recap = series(
  'a2-check',
  'a2-check',
  'outcome',
  'Di qué recibiste con I got y qué vas a cambiar con I’ll exchange it. Indica el día.',
  items.map(([item, es, wrong, right, day, d]) => ({
    prompt: `Escribe a Luz. Recibiste un artículo (${es}) de color ${wrong === 'red' ? 'rojo' : 'azul'}. Lo cambiarás por uno ${right === 'blue' ? 'azul' : 'rojo'} el ${d}. Cuenta el problema, la solución y el día.`,
    answers: en.outcome(item, wrong, right, day),
  })),
);
const model = (
  topic: Topic,
  key: string,
  prompt: string,
  answers: string[],
  feedback: string,
  clockHours?: number[],
) => activity(topic, key, topic + '-try', { prompt, answers, clockHours }, feedback, 'practice');
export const torontoChapter: TravelChapter = {
  id: 'toronto',
  revision: 8,
  studySnapshots: true,
  title: 'Un sábado en Toronto',
  stamp: 'Toronto',
  postcard: 'Invitación para Londres',
  collectible: 'Invitación para Londres',
  message:
    'Taylor compartió las fotos del taller con una asociación de Londres. Te invitan a presentar el proyecto del barrio.',
  exitForms,
  missions: [
    mission(
      'exist',
      'Centro comunitario del lago',
      'Elige una sala accesible para el taller de fotografía.',
      'Ya tienes un lugar para el grupo.',
      talk(
        'welcome',
        'Taylor',
        'Llegas con Sam y Luz al centro comunitario junto al lago Ontario. Taylor recibe al grupo en inglés. El centro, las tiendas, las fechas, los horarios y los precios son ficticios.',
        'Welcome to Toronto! Ask me about the rooms at the front desk.',
        '¡Bienvenidos a Toronto! Pregúntame en recepción por las salas.',
      ),
      [
        model(
          'exist',
          'available',
          'Ensaya con la sala A. Pregunta si hay equipo con Is there…?',
          en.availability('A'),
          'Is there any equipment in Room A?',
        ),
        directory,
        roomListen,
        talk(
          'needs',
          'Luz',
          'La sala A tiene dos sillas y equipo. Necesitamos tres sillas, un baño accesible y equipo. El directorio no dice qué hay en la sala B.',
          'Is there an accessible restroom in both rooms?',
          '¿Hay un baño accesible en ambas salas?',
        ),
        talk(
          'access',
          'Taylor',
          'Consulta en recepción los datos que faltan.',
          'Yes, both rooms have an accessible restroom.',
          'Sí, ambas salas tienen un baño accesible.',
        ),
        turn(
          askEquipment,
          'Taylor',
          'Yes, there is equipment in Room B.',
          'Sí, hay equipo en la sala B.',
        ),
        turn(
          askCount,
          'Taylor',
          'There are six chairs in Room B.',
          'Hay seis sillas en la sala B.',
        ),
        turn(
          recommend,
          'Sam',
          'Great! There is a chair for everyone.',
          '¡Qué bien! Hay una silla para cada persona.',
        ),
        facilities,
        oral(
          'exist',
          'Pregunta por el baño y recomienda una sala para tres personas. Comprueba si nombraste la sala y diste una razón.',
          'Is there a restroom? I recommend Room B because it has six chairs.',
        ),
      ],
    ),
    mission(
      'rules',
      'Mesa de inscripción',
      'Regístrate en arte, deletrea tu apellido y confirma las reglas.',
      'Tu apellido y la confirmación completan la inscripción al taller de fotografía.',
      talk(
        'signup',
        'Taylor',
        'La inscripción es para la clase de arte del sábado. Elige tu propio apellido de práctica.',
        'Would you like to sign up for the Saturday art class?',
        '¿Te gustaría inscribirte en la clase de arte del sábado?',
      ),
      [
        model(
          'rules',
          'rules',
          'Practica. Debes traer un bolígrafo y la bolsa es opcional. Usa I have to y I don’t have to.',
          en.rules('pen', 'bag'),
          'I have to bring a pen. I don’t have to bring a bag.',
        ),
        rulesRead,
        rulesListen,
        turn(
          askId,
          'Taylor',
          'Yes, please bring photo ID. You can bring your own equipment.',
          'Sí, trae identificación con foto. Puedes traer tu propio equipo.',
        ),
        turn(
          spell,
          'Taylor',
          'Thank you. I have your last name.',
          'Gracias. Ya tengo tu apellido.',
        ),
        permission,
        turn(
          form,
          'Taylor',
          'You have a spot in the Saturday art class.',
          'Tienes un cupo en la clase de arte del sábado.',
        ),
        oral(
          'rules',
          'Aclara si la identificación es obligatoria y deletrea tu apellido. Comprueba los signos, las letras y el orden.',
          'Do I have to bring photo ID? Let me spell my last name.',
        ),
      ],
    ),
    mission(
      'book',
      'Llamada a recepción',
      'Cambia el horario del taller y acuerda el cargo en CAD.',
      'Recepción registró la hora que elegiste.',
      talk(
        'clash',
        'Sam',
        'El turno de trabajo cambió. La reserva T42 del sábado 12 a las nueve de la mañana ya no te sirve. Las diez son tu primera opción y las once también te sirven.',
        'Can you call the front desk and change the booking?',
        '¿Puedes llamar a recepción y cambiar la reserva?',
      ),
      [
        model(
          'book',
          'pronoun',
          'Practica con una cita ya identificada. Pide cambiarla con Could I…? e it.',
          en.pronoun('it'),
          'Could I change it?',
        ),
        bookingListen,
        bookingRead,
        pronoun(false),
        pronoun(true),
        turn(
          request,
          'Taylor',
          'Ten is available. Eleven is also available. Which time works for you?',
          'Hay cupo a las diez y también a las once. ¿Qué hora te conviene?',
        ),
        turn(
          payment,
          'Taylor',
          'The fee is five Canadian dollars. There is no refund.',
          'El cargo es de cinco dólares canadienses. No hay reembolso.',
        ),
        confirm,
        oral(
          'book',
          'Pide un cambio de reserva, consulta el costo y confirma la hora que elegiste. Revisa si la otra persona puede identificar tu reserva.',
          'Could I change booking T42? How much is the fee? I confirm the new time.',
        ),
      ],
    ),
    mission(
      'arrangement',
      'Dos agendas',
      'Adelanta una reunión y conserva la cita fija.',
      'Sam y Luz recibieron el horario actualizado.',
      talk(
        'calendars',
        'Luz',
        'El sábado por la tarde coinciden la reunión de fotos con Sam y la entrega de materiales con Luz. Ambas duran una hora. La entrega no se puede mover.',
        'We are meeting at three. Can you meet Sam earlier?',
        'Nos vemos a las tres. ¿Puedes ver a Sam más temprano?',
      ),
      [
        model(
          'arrangement',
          'move',
          'Ensaya una negociación. Propón ver a Luz a la una de la tarde con Can we meet…?',
          en.move('Luz', 13),
          'Can we meet Luz at one?',
          [13],
        ),
        calendarListen,
        calendarRead,
        turn(
          change,
          'Sam',
          'Two works for me. Please keep your meeting with Luz at three.',
          'Las dos me vienen bien. Conserva la cita con Luz a las tres.',
        ),
        turn(schedule, 'Luz', 'Thanks. I will see you at three.', 'Gracias. Te veo a las tres.'),
        oral(
          'arrangement',
          'Negocia con Sam una hora anterior y explica a qué hora vas a ver a Luz. Verifica que no cambiaste la entrega.',
          'Can we meet at two? I am still meeting Luz at three.',
        ),
      ],
    ),
    mission(
      'invite',
      'Invitación y tienda de arte',
      'Contesta a Taylor y practica un cambio en una tienda.',
      'El grupo ya tiene tu respuesta y sabe cómo se resolvió el cambio.',
      talk(
        'event',
        'Taylor',
        'Te invitan a una cena el viernes 18. Sam y Luz están libres a las seis y las siete. Trabajas hasta las seis y media.',
        'Can you join us for dinner on Friday at six or seven? Please reply today.',
        '¿Pueden acompañarnos a cenar el viernes a las seis o a las siete? Respondan hoy, por favor.',
      ),
      [
        model(
          'invite',
          'invite',
          'Ensaya con Taylor. No puedes ir a las dos de la tarde por trabajo. Ofrece las tres, saluda y agradece.',
          en.reply(14, 15),
          'Hi Taylor, I can’t come at two because I work. Three works for me. Thanks!',
          [14, 15],
        ),
        inviteRead,
        inviteListen,
        talk(
          'invite-note',
          'Luz',
          'Lee la invitación de Taylor. El grupo puede ir a las siete.',
          'Dinner on Friday at six or seven. Please confirm.',
          'Cena el viernes a las seis o a las siete. Confirmen, por favor.',
        ),
        oral(
          'invite',
          'Explica que ya no pueden ir a las seis porque trabajas y ofrece las siete.',
          'I have to work, so we cannot come at six. Can we meet at seven?',
        ),
        turn(
          invite,
          'Taylor',
          'Seven works for us. See you on Friday!',
          'Las siete nos vienen bien. ¡Nos vemos el viernes!',
        ),
      ],
      [
        talk(
          'shop',
          'Sam',
          'Ensayo A2 en una tienda de arte independiente. Te entregaron una bolsa roja. El recibo indica una azul. Habla con el personal de la tienda.',
          'Let’s check the receipt before we go.',
          'Revisemos el recibo antes de irnos.',
        ),
        model(
          'a2-check',
          'return',
          'Ensayo con un bolígrafo. Pide cambiarlo por uno rojo el lunes.',
          en.exchange('pen', 'red', 'Monday'),
          'Could I exchange it for a red pen on Monday?',
        ),
        calls,
        returnRead,
        turn(
          askReceipt,
          'Personal de la tienda',
          'Yes, we need the receipt. Can you come back on Friday?',
          'Sí, necesitamos el recibo. ¿Puedes volver el viernes?',
        ),
        turn(
          exchange,
          'Personal de la tienda',
          'Yes, we will have a blue bag for you on Friday. Bring your receipt.',
          'Sí, tendremos una bolsa azul para ti el viernes. Trae el recibo.',
        ),
        oral(
          'a2-check',
          'Habla con la tienda. Explica el error, aclara el requisito y acuerda el cambio de color y la fecha.',
          'I got the wrong bag. Do I need my receipt? Could I exchange it for a blue one on Friday?',
        ),
        recap,
      ],
    ),
  ],
};
export const torontoPractice = practice;
