import { choice, journal, oral, series, task, type Task } from './cape-town-activities';
import { line, requirements } from './cape-town-lessons';

const decision = [
  'Share an update now because boarding was observed. Departure is still unconfirmed.',
  'Hold the report because departure is unconfirmed. Request the log.',
];
const feedback =
  'Una observación del abordaje permite dar un aviso con reservas. También puedes esperar la bitácora y pedirla. Nadie conoce todavía la hora real.';
const decide = task('desk', 'decide', {
  prompt:
    'Comunica tu decisión y justifícala. Escribe dos oraciones en imperativo y presente. A · Para el grupo, comparte un aviso ahora (share an update) porque se observó el abordaje (was observed). Aclara que la salida sigue sin confirmarse (still unconfirmed). B · Para el equipo, retén el informe (hold the report) porque la salida no está confirmada (unconfirmed). Solicita la bitácora (request). Usa because y departure sin artículo.',
  answers: decision,
  feedback,
  form: 'risk_concession',
  fact: 'risk_evidence',
});
decide.storyReplies = [
  {
    speaker: 'Sam',
    answers: [decision[0]],
    line: line(
      'What if readers worry that we left people behind?',
      '¿Y si a los lectores les preocupa que hayamos dejado gente en tierra?',
    ),
  },
  {
    speaker: 'Luz',
    answers: [decision[1]],
    line: line(
      'Travelers need news now. Why keep them waiting?',
      'Los viajeros necesitan noticias ya. ¿Por qué hacerlos esperar?',
    ),
  },
];
decide.agreements = decision.map((answer, i) => ({
  answers: [answer],
  record: { kind: 'publication', plan: i ? 'B' : 'A' },
}));
const challenge = ['Readers might worry', 'Travelers need news'];
const reply = ['We can report boarding', 'We need the log'];
const support = ['Sofia saw it', 'The board only shows the schedule'];
function concede(a: string, b: string) {
  return [
    'Although ' + a.toLowerCase() + ', ' + b[0].toLowerCase() + b.slice(1) + '.',
    b + ' although ' + a.toLowerCase() + '.',
  ];
}
const rebuttals = challenge.map((objection, i) =>
  concede(
    objection,
    reply[i] + ' because ' + support[i][0].toLowerCase() + support[i].slice(1),
  ).map((t) => t.replace('sofia', 'Sofia')),
);
const replies = [rebuttals[0][0], rebuttals[1][0], rebuttals[0][1], rebuttals[1][1]];
const defend = (a: string, b: string): Task => ({
  prompt: 'Enlaza con although en cualquier orden. Concede la primera idea. ' + a + ' / ' + b,
  answers: concede(a, b),
  feedback: 'Coloca although antes de la objeción. Contesta con una razón concreta.',
  form: 'risk_concession',
  fact: 'risk_evidence',
});
const rebut = series(
  'desk',
  'rebut',
  {
    prompt:
      'Reconoce la objeción y respóndela con evidencia. Une con although al inicio o en medio. A · readers might worry / we can report boarding / because Sofia saw it. B · travelers need news / we need the log / because the board only shows the schedule.',
    answers: replies,
    partial: [
      'Although readers might worry, we should share an update.',
      'Although travelers need news, we should wait.',
    ],
    feedback:
      'A · Cita a Sofia para delimitar el aviso. B · Explica por qué el horario no basta. Concede primero o al final sin separar la razón de tu respuesta.',
    form: 'risk_concession',
    fact: 'risk_evidence',
  },
  [
    defend('Readers might worry', 'We need evidence'),
    defend('Travelers need news', 'We need the log'),
    defend('Speed matters', 'We need a record'),
  ],
);
const reasoning =
  'Una objeción no anula el argumento. Busca qué dato responde a la preocupación y qué queda sin comprobar.';
export const desk = [
  task(
    'desk',
    'outline',
    choice(
      'Ensayo · Asigna las tarjetas a dos afirmaciones. ¿Cuál sirve para el abordaje y cuál para el horario?',
      'Witness. Sofia saw passengers boarding at three thirty.\n\nBoard. Scheduled departure at three thirty.',
      [
        'Sofia para el abordaje y el tablero para el horario.',
        'El tablero para el abordaje y Sofia para el horario.',
        'Ambas para la hora real.',
      ],
      feedback,
    ),
    'coach',
  ),
  series(
    'desk',
    'argument-listen',
    choice(
      'Luz · Sigue la postura, la prueba y la respuesta al riesgo de confundir a la gente.',
      '',
      [
        'Quiere avisar sobre el abordaje que vio Sofia y dejar abierta la hora real.',
        'Quiere culpar a la terminal por una salida anticipada.',
        'Propone esperar porque nadie vio abordar a pasajeros.',
      ],
      reasoning,
      'I would share a short update. Sofia saw passengers boarding. You might say a quick message could confuse people. That is a real risk. But we can say exactly what she saw and leave the departure time open.',
    ),
    [
      choice(
        '¿Qué propone?',
        '',
        ['Dar un aviso.', 'Esperar.', 'Cerrar la terminal.'],
        reasoning,
        'I would share an update.',
      ),
      choice(
        '¿Qué apoya el aviso?',
        '',
        ['El abordaje observado.', 'La hora verificada.', 'Un retraso confirmado.'],
        reasoning,
        'We can report boarding because Sofia saw it.',
      ),
      choice(
        'En el cine, ¿qué limitación reconoce?',
        '',
        ['No se sabe si empezó la función.', 'La función terminó.', 'Las puertas siguen cerradas.'],
        reasoning,
        'The doors are open, but we cannot confirm the start of the show.',
      ),
    ],
  ),
  decide,
  rebut,
  oral(
    'desk',
    'Expón tu decisión y contesta la objeción guardada. ¿Qué hecho la respalda? ¿Qué dejaste en duda?',
    replies[0],
    replies[1],
  ),
];

const time = 'According to the log, the ferry left at three thirty-eight.';
const release = ['Update. ' + time, 'First report. ' + time];
const after =
  'La bitácora verificada registra la salida a las 3:38. El tablero anunciaba las 3:30. Ocho minutos de diferencia no explican la causa ni asignan responsabilidades.';
const reports = [
  'Update. We shared a cautious notice because Sofia saw people boarding at three thirty. Although readers might worry, we did not claim an early departure.\n\n' +
    time +
    ' This replaces our earlier uncertainty. Lebo thought it might have left early, but the record shows otherwise. We do not know why.',
  'First report. We waited because the board only showed the schedule. Although travelers needed news, Sofia saw boarding and could not confirm departure.\n\n' +
    time +
    ' We can now publish a time. Lebo thought it might have left early, but the record shows otherwise. The cause remains unknown.',
];
const report = journal(
  'edition',
  'Redacta tu informe para viajeros en dos párrafos separados por una línea vacía. Primero defiende tu decisión anterior con evidencia y contesta la objeción. Después cita la bitácora y explica qué cambió, qué creyó Lebo y qué sigue sin saberse.',
  'Revisa tu texto. ¿Es una actualización o tu primer informe? ¿Justificaste la decisión con lo que sabías entonces? ¿Respondiste a la objeción? Conserva la atribución original y evita inventar causas.',
  reports[0],
);
report.exercise.acceptedAnswers = reports;
report.requires = requirements('edition', reports);
export const edition = [
  series(
    'edition',
    'result',
    choice(
      'Seguimiento ficticio · ¿Qué dato permite revisar el informe sobre ese mismo viaje?',
      'Verified terminal log. Harbor ferry. Scheduled departure at three thirty. Actual departure at three thirty-eight.',
      [
        'Zarpó ocho minutos después de lo programado. Se desconoce el motivo.',
        'El abordaje terminó a las 3:38 por un error del personal.',
        'Lebo mintió acerca de lo que creyó ver.',
      ],
      after,
    ),
    [
      choice(
        'Otro viaje · ¿Qué evento se verificó?',
        'Verified departure at seven.',
        ['Salida.', 'Abordaje.', 'Apertura.'],
        'Departure indica la salida.',
      ),
      choice(
        'Otro viaje · ¿Qué indica la segunda hora?',
        'Scheduled departure at seven. Actual departure at seven thirty.',
        ['La salida real.', 'La hora programada.', 'El inicio del abordaje.'],
        'Actual describe el evento real.',
      ),
      choice(
        'En otro lugar, ¿qué falta verificar?',
        'The doors opened at seven. The start time remains unknown.',
        ['El inicio.', 'La apertura.', 'El horario de apertura real.'],
        'La apertura no basta para verificar la hora de inicio.',
      ),
    ],
  ),
  task('edition', 'release', {
    prompt:
      'Publica según tu decisión anterior y cita la bitácora. A · Encabeza con Update. B · Usa First report. Después escribe according to the log, the ferry left at y la hora en palabras.',
    answers: release,
    conflicts: [
      'Update. Departure is still unconfirmed.',
      'First report. Departure is still unconfirmed.',
      'Departure is still unconfirmed.',
    ],
    feedback: after,
    fact: 'risk_status',
  }),
  report,
  oral(
    'edition',
    'Presenta el informe. Responde a quien insista en culpar a alguien por la diferencia. Compara tu respuesta con el ejemplo.',
    release[0] + ' Our earlier update left the time open. We still cannot explain the difference.',
    release[1] + ' Waiting gave us a verified time. We still cannot explain the difference.',
  ),
  task(
    'edition',
    'screening',
    choice(
      'Transferencia · Cine comunitario. ¿Cómo contestarías a quien toma la apertura como prueba de puntualidad?',
      'Poster. Community screening at seven.\n\nVolunteer. I opened the doors at seven. I left before the film started.',
      [
        'El cartel da el horario y el voluntario confirma la apertura. Preguntaría a quien proyectó la película cuándo empezó.',
        'La película empezó puntualmente a las siete.',
        'La película empezó antes porque abrieron las puertas.',
      ],
      'Distingue el evento que presenció la fuente de la acción por verificar.',
    ),
  ),
  task('edition', 'doors', {
    prompt:
      'Informa de la apertura sin confirmar el inicio. Une con but. Usa the doors opened at seven y the start time has not been confirmed.',
    answers: ['The doors opened at seven, but the start time has not been confirmed.'],
    partial: ['The doors opened at seven. The start time has not been confirmed.'],
    feedback:
      'La apertura no demuestra el inicio de la película. Usa has not been más el participio confirmed.',
    form: 'risk_contrast',
  }),
];
