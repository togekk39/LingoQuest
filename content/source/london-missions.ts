import type {
  TravelChapter,
  TravelExerciseStep,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  introductions,
  line,
  missionId,
  objective,
  topicsFor,
  vocabularyFor,
  type Scene,
} from './london-lessons';
import {
  activity,
  series,
  oral,
  talk,
  alertListen,
  routeRead,
  backupListen,
  backupRead,
  deskListen,
  deskRead,
  practice,
} from './london-activities';
import {
  ask,
  direct,
  passive,
  timetable,
  choose,
  plans,
  checkBack,
  transport,
  indirect,
} from './london-english';
import { clockLabel, spokenClock } from '@lingoquest/contracts';

function mission(
  scene: Scene,
  title: string,
  place: string,
  objectiveEs: string,
  success: string,
  intro: TravelStep,
  steps: TravelStep[],
): TravelMission {
  const [first, ...other] = topicsFor(scene);
  return {
    id: missionId(scene),
    title,
    place: 'Londres · ' + place,
    objective: objectiveEs,
    success,
    minutes: [10, 18],
    objectiveId: objective(first),
    ...(other.length > 0 && { additionalObjectiveIds: other.map(objective) }),
    authoredAudio: true,
    vocabulary: vocabularyFor(scene),
    steps: [intro, ...introductions[scene], ...steps],
  };
}
for (const [index, stage] of (['guided', 'confirm', 'later'] as const).entries()) {
  const platform = [3, 5, 2][index];
  const station = ['Bank', 'Oxford Circus', 'Holborn'][index];
  practice.push(
    activity(
      'alert',
      'notices',
      'notices',
      'platform',
      'transport_access',
      'Busca el número después de platform en la instrucción de salida. Responde solo con Platform y ese número.',
      {
        prompt:
          station + '. Lee el aviso. ¿De qué andén debes salir? Escribe Platform y el número.',
        passage:
          'Platform ' + (platform + 1) + ' is closed. Please leave platform ' + platform + '.',
        answers: ['Platform ' + platform + '.', 'Leave platform ' + platform + '.'],
        wrong: 'Platform ' + (platform + 1) + '.',
      },
      stage,
    ),
  );
}
const report = series(
  'alert',
  'notices',
  'notices',
  'report',
  'transport_access',
  'Usa The service is suspended between … and … y luego Leave platform con el número correcto.',
  [
    passive('Holborn', 'Bank', 1),
    passive('Bank', 'Liverpool Street', 3),
    passive('Oxford Circus', 'Bond Street', 5),
    passive('Holborn', 'Oxford Circus', 2),
  ],
);
const schedule = series(
  'routes',
  'notices',
  'timetable',
  'timetable',
  'transport_clock',
  'Usa The bus leaves at … o The train departs at … para un horario publicado.',
  [560, 505, 645, 860].map((time, i) => {
    const vehicle = i % 2 ? 'train' : 'bus';
    return {
      prompt: i
        ? 'Indica en presente simple que el ' +
          (i % 2 ? 'tren' : 'bus') +
          ' sale a las ' +
          clockLabel(time) +
          '.'
        : 'El aviso del bus de reemplazo indica 10 minutos de espera desde las 09:10. Dile a Sam a qué hora sale el bus con el presente simple.',
      answers: timetable(vehicle, time),
      times: [time],
      alternative: ['The ' + vehicle + ' will leave at ' + clockLabel(time) + '.'],
    };
  }),
);
const choice = series(
  'routes',
  'notices',
  'route',
  'choose',
  'transport_clock',
  'Modelo de otro viaje. We will walk at 08:10 and arrive at 08:35. Usa los datos del encargo.',
  choose(),
);
choice.journeyTurn = 'choose';
choice.requiredReply = true;
choice.storyReplies = transport.plans.map(({ primary: p }, i) => ({
  answers: [choice.exercise.acceptedAnswers[i]],
  speaker: 'Ellis',
  line: line(
    (i ? 'On foot' : 'By bus') +
      ', we should arrive at ' +
      spokenClock(i ? 580 : 575) +
      '. That gives us ' +
      (i ? 'five' : 'ten') +
      ' minutes before check-in closes.',
    'Llegaremos ' +
      (i ? 'a pie' : 'en bus') +
      ' a las ' +
      p.arrival +
      '. Nos quedan ' +
      (i ? 'cinco' : 'diez') +
      ' minutos de margen.',
  ),
}));
const revise = series(
  'backup',
  'conditions',
  'conditions',
  'revise',
  'transport_trigger',
  'Ejemplo. We will walk and arrive at 08:40. If the path is closed, we will take the bus and arrive at 08:45. When we arrive, we will call the office.',
  plans(false),
);
revise.journeyTurn = 'revise';
revise.requiredReply = true;
revise.storyReplies = [
  {
    speaker: 'Ellis',
    answers: [revise.exercise.acceptedAnswers[0]],
    line: line(
      'Right. If there is no room on the bus, we will walk. We can still make it by nine forty-five.',
      'De acuerdo. Si no hay lugar en el bus, iremos a pie. Aún podemos llegar a tiempo.',
    ),
  },
  {
    speaker: 'Ellis',
    answers: [revise.exercise.acceptedAnswers[1]],
    line: line(
      'Agreed. We will check the path first. If it is closed, the bus gives us ten minutes to spare.',
      'De acuerdo. Revisaremos el camino primero. Si está cerrado, el bus nos deja diez minutos de margen.',
    ),
  },
];
const timing = series(
  'backup',
  'conditions',
  'time',
  'when',
  'transport_link',
  'Usa when para el momento previsto, con presente y luego will. If expresaría una posibilidad.',
  ['arrive', 'leave', 'get there', 'take the bus'].map((event, i) => ({
    prompt:
      'Forma una oración con when. Al ' +
      ['llegar (arrive)', 'salir', 'llegar allí (get there)', 'tomar el bus'][i] +
      ' llamaremos a ' +
      (i % 2 ? 'Sam' : 'la oficina') +
      '.',
    answers: [
      'When we ' + event + ', we will call ' + (i % 2 ? 'Sam' : 'the office') + '.',
      'We will call ' + (i % 2 ? 'Sam' : 'the office') + ' when we ' + event + '.',
    ],
    wrong: 'If we ' + event + ', we will call ' + (i % 2 ? 'Sam' : 'the office') + '.',
  })),
);
const precaution = series(
  'backup',
  'conditions',
  'precaution',
  'precaution',
  'transport_link',
  'La acción se toma antes de saber qué ocurrirá. Coloca in case antes del riesgo en presente.',
  ['the path is closed', 'we miss the train', 'the bus is late', 'there is another delay'].map(
    (risk, i) => ({
      prompt:
        'Escribe con We will e in case. ' +
        (i % 2 ? 'Saldremos temprano' : 'Llevaremos un mapa') +
        ' por si ' +
        ['el camino está cerrado', 'perdemos el tren', 'el bus se retrasa', 'hay otra demora'][i] +
        '.',
      answers: [(i % 2 ? 'We will leave early' : 'We will take a map') + ' in case ' + risk + '.'],
    }),
  ),
);
const cause = series(
  'backup',
  'conditions',
  'reason',
  'reason',
  'transport_link',
  'Usa because seguido de un hecho conocido. Una precaución tendría otro sentido.',
  ['the station is closed', 'the train is delayed', 'the bus is full', 'the path is closed'].map(
    (fact, i) => ({
      prompt:
        'Explica con because y We will. ' +
        (i % 2 ? 'Tomaremos un taxi' : 'Iremos a pie') +
        ' porque ' +
        [
          'la estación está cerrada',
          'el tren está retrasado',
          'el bus está lleno',
          'el camino está cerrado',
        ][i] +
        '.',
      answers: [
        (i % 2 ? 'We will take a taxi' : 'We will walk') + ' because ' + fact + '.',
        'Because ' + fact + ', we will ' + (i % 2 ? 'take a taxi' : 'walk') + '.',
      ],
    }),
  ),
);
const questions = series(
  'desk',
  'confirm-info',
  'confirm-info',
  'ask',
  'indirect_order',
  'Vuelve a preguntar con Could you tell me o Do you know, luego la palabra interrogativa y sujeto + verbo conjugado. Para sí o no, usa if o whether.',
  [
    {
      prompt:
        'Pregúntale a Robin en inglés qué salida lleva a la parada del bus y si funciona el ascensor. Haz una pregunta indirecta por turno, en el orden que quieras. También puedes verificar a qué hora sale el próximo bus.',
      answers: ask.flat(),
      alternative: direct,
      wrong: 'Could you tell me when does the next bus leave?',
    },
    {
      prompt: 'Pregunta indirectamente cuándo sale el tren.',
      answers: indirect('when the train leaves', 'what time the train leaves'),
      alternative: ['When does the train leave?', 'What time does the train leave?'],
    },
    {
      prompt: 'Pregunta indirectamente si la entrada sur está abierta.',
      answers: indirect('whether the south entrance is open', 'if the south entrance is open'),
      alternative: ['Is the south entrance open?'],
    },
    {
      prompt: 'Pregunta indirectamente de qué andén sale el tren.',
      answers: indirect(
        'which platform the train leaves from',
        'what platform the train leaves from',
      ),
      alternative: [
        'Which platform does the train leave from?',
        'What platform does the train leave from?',
      ],
    },
  ],
);
questions.journeyTurn = 'ask';
questions.requiredReply = true;
questions.storyReplies = ask.map((answers, i) => ({
  answers,
  speaker: 'Robin',
  line: [
    line(
      'Use Exit Four. The bus stop is just outside.',
      'Usa la salida cuatro. La parada queda justo afuera.',
    ),
    line(
      'Yes, the lift is working. You can use it now.',
      'Sí, el ascensor funciona. Puedes usarlo ahora.',
    ),
    line('The next bus leaves at nine twenty.', 'El siguiente bus sale a las nueve y veinte.'),
  ][i],
}));
const readback = series(
  'desk',
  'confirm-info',
  'check',
  'check',
  'transport_access',
  'Empieza con So, if I understand correctly, we use … y agrega and the lift is …',
  [checkBack(4, true), checkBack(2, false), checkBack(3, true), checkBack(1, false)],
);
readback.requiredReply = true;
readback.journeyTurn = 'check';
readback.storyReply = {
  speaker: 'Robin',
  line: line(
    'Exactly. The train time is still only an estimate.',
    'Exacto. La hora del tren sigue siendo solo una estimación.',
  ),
};
const known = series(
  'desk',
  'confirm-info',
  'certainty',
  'open-question',
  'transport_certainty',
  'Afirma la salida confirmada. Pregunta por el otro transporte con Could you tell me when … leaves?',
  [560, 495, 625, 860].map((time, i) => {
    const a = i % 2 ? 'train' : 'bus',
      b = i % 2 ? 'bus' : 'train';
    return {
      prompt:
        'Escribe a Luz. Confirma que el ' +
        (i % 2 ? 'tren' : 'bus') +
        ' sale a las ' +
        clockLabel(time) +
        '. Luego pregunta indirectamente a qué hora sale el ' +
        (i % 2 ? 'bus' : 'tren') +
        '.',
      answers: indirect('when the ' + b + ' leaves', 'what time the ' + b + ' leaves').map(
        (q) => 'The ' + a + ' leaves at ' + clockLabel(time) + '. ' + q,
      ),
      times: [time],
      alternative: ['When', 'What time'].map(
        (word) =>
          'The ' +
          a +
          ' leaves at ' +
          clockLabel(time) +
          '. ' +
          word +
          ' does the ' +
          b +
          ' leave?',
      ),
    };
  }),
);
const send = series(
  'update',
  'confirm-info',
  'relay',
  'send',
  'transport_relay',
  'Ejemplo de otra cita. The Tube is suspended. We cannot take the train at 08:10. We will walk and expect to arrive at 08:35. If the path is closed, we will take the bus. The train time is only an estimate. When we arrive, we will call the office.',
  plans(true),
);
send.journeyTurn = 'send';
send.requiredReply = true;
send.storyReplies = [
  {
    speaker: 'Luz',
    answers: [send.exercise.acceptedAnswers[0]],
    line: line(
      'They have your message. They expect us at nine thirty-five if we can get on the bus.',
      'Recibieron tu mensaje. Nos esperan a las 9:35 si logramos subir al bus.',
    ),
  },
  {
    speaker: 'Luz',
    answers: [send.exercise.acceptedAnswers[1]],
    line: line(
      'They know we are walking. They expect us at nine forty if the path is open.',
      'Saben que iremos a pie. Nos esperan a las 9:40 si el camino está abierto.',
    ),
  },
];
const transfer = activity(
  'update',
  'confirm-info',
  'relay',
  'study-group',
  'transport_relay',
  'Compara tu texto con el ejemplo. Comprueba si explicaste la interrupción, el plan, la hora prevista, la duda y cuándo escribirás de nuevo.',
  {
    prompt:
      'Mensaje libre a tu grupo de estudio. La estación cerró. La clase comienza a las 15:00. Tu bus sale a las 14:20 y tarda 25 minutos. El aula aún no está confirmada. Propón otra opción si pierdes el bus y di cuándo escribirás. Incluye una pregunta indirecta. Revisa si tu grupo sabrá qué hacer.',
    answers: [
      'Hi everyone, the station is closed, so I will take the bus at 14:20. I expect to arrive at 14:45. If I miss it, I will join online. Could you tell me which room we are in? I will text when I arrive.',
    ],
  },
);
transfer.exercise.ungradable = {
  feedbackEs:
    transfer.exercise.feedbackEs + ' Autoevaluación sin puntaje. Puedes pedir una revisión humana.',
};
export const londonChapter: TravelChapter = {
  id: 'london',
  revision: 8,
  studySnapshots: true,
  transport,
  title: 'Un cambio de ruta en Londres',
  stamp: 'Londres',
  postcard: 'Invitación para París',
  collectible: 'Invitación para París',
  message:
    'Robin envió las fotos del intercambio a una amiga en París. Te invita a compartir tu mirada del viaje en un museo.',
  missions: [
    mission(
      'alert',
      'Un viaje interrumpido',
      'Estación de Holborn',
      'Interpreta el aviso y orienta a otro pasajero.',
      'Ellis ya sabe qué tramo evitar y qué andén dejar.',
      talk(
        'arrival',
        'Ellis',
        'Tú, Sam y Luz llegan a Londres para un intercambio comunitario de fotografía. Su amigo Ellis tiene una entrevista cerca de Bank. Este viaje es otro caso, distinto de la tarjeta. Interrupciones, horarios, obras, accesos, entrevista y restricciones son ficticios. No son información en vivo.',
        'My interview is at ten. Can you help me understand the announcement?',
        'Mi entrevista es a las diez. ¿Me ayudas a entender el anuncio?',
      ),
      [
        activity(
          'alert',
          'notices',
          'notices',
          'rehearse',
          'transport_fact',
          'The station is closed.',
          {
            prompt: 'Ensayo. El letrero dice Station closed. Escribe la oración completa.',
            answers: ['The station is closed.'],
          },
          'practice',
        ),
        alertListen,
        talk(
          'notice',
          'Sam',
          'Letrero a las 09:10 · Central line. No service between Holborn and Bank. Signal fault. Leave platform 1. Replacement buses.',
          'Does that mean we need to leave this platform?',
          '¿Eso significa que debemos salir de este andén?',
        ),
        report,
        oral(
          'notices',
          'alert',
          'Explica a un viajero el tramo, la causa y qué debe hacer. Revisa si dejaste clara la diferencia entre estimación y certeza.',
          'A signal fault has stopped trains between Holborn and Bank. Leave platform one and follow the signs for buses. The train may run at nine forty.',
        ),
      ],
    ),
    mission(
      'routes',
      'Camino a la entrevista',
      'Tablero de salidas',
      'Cruza el correo, los horarios y el aviso. Guarda un plan viable.',
      'Ellis anotó la salida y la llegada de tu plan.',
      talk(
        'board',
        'Ellis',
        'Son las 09:10. Revisa este viaje ficticio desde Holborn hasta la oficina cerca de Bank. El tren habitual de las 09:15 se canceló.',
        'My interview starts at ten, but I have to check in earlier.',
        'Mi entrevista empieza a las diez, pero debo registrarme antes.',
      ),
      [routeRead, schedule, choice],
    ),
    mission(
      'backup',
      'Plan A y plan B',
      'Cruce junto a la estación',
      'Acuerda con Ellis cómo responder a un cambio.',
      'El grupo sabe cuándo cambiar y cuándo llamar.',
      talk(
        'risk',
        'Luz',
        '09:12 · Nueva alerta ficticia. A las 09:15 sabremos si queda lugar en el bus y si el camino sigue abierto. Solo uno de esos dos problemas podría ocurrir. Conserva el plan inicial y negocia otro por si hace falta.',
        'What will we do if our first plan falls through?',
        '¿Qué haremos si falla nuestro primer plan?',
      ),
      [
        backupRead,
        backupListen,
        timing,
        precaution,
        cause,
        revise,
        oral(
          'conditions',
          'backup',
          'Negocia las dos opciones con Ellis. Di qué comprobarás a las 9:15, ambas llegadas y cuándo llamarás. Adapta el modelo a tu plan.',
          'If the bus is full, we will walk and arrive at nine forty. When we arrive, we will call the office.',
        ),
      ],
    ),
    mission(
      'desk',
      'Aclara antes de salir',
      'Punto de información',
      'Pregunta a Robin por dos datos y verifica lo entendido.',
      'Confirmaste el acceso y dejaste abierta la hora del tren.',
      talk(
        'call',
        'Robin',
        '09:13 · Dos avisos sobre el acceso a la estación parecen contradecirse. Primero compara las fuentes ficticias. Luego llama a Robin, que trabaja en la estación, para averiguar cómo salir hacia el bus.',
        'Travel desk. How can I help you?',
        'Oficina de transporte. ¿En qué te ayudo?',
      ),
      [
        deskRead,
        deskListen,
        questions,
        readback,
        known,
        oral(
          'confirm-info',
          'desk',
          'Formula dos preguntas indirectas y repite el acuerdo. Comprueba el orden de los verbos y la diferencia entre hechos y estimaciones.',
          'Could you tell me where the bus stop is? Do you know if the lift is working? So, we need to follow the signs. Is that right?',
        ),
      ],
    ),
    mission(
      'update',
      'Envía la actualización final',
      'Mensaje a la oficina',
      'Comunica el plan y adapta el mensaje a una reunión de estudio.',
      'La oficina recibió tu mensaje. Ellis llegó a tiempo y mostró las fotos del intercambio.',
      talk(
        'email',
        'Sam',
        '09:14 · Ya conoces las opciones y falta comprobar el servicio a las 09:15. Avisa a la oficina de la entrevista de Ellis. El registro cierra a las 09:45. La situación es ficticia.',
        'Can you let the office know what happened and when to expect us?',
        '¿Puedes explicar a la oficina qué pasó y cuándo llegaremos?',
      ),
      [send, transfer],
    ),
  ],
};
export const londonPractice = practice;
