import type {
  TravelChapter,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { easternChapterLessons } from './chapter-lessons-east';
import {
  introductions,
  missionId,
  topics,
  objective,
  unit,
  line,
  type Scene,
} from './cape-town-lessons';
import {
  choice,
  dialogue,
  journal,
  oral,
  practice,
  series,
  task,
  type Task,
} from './cape-town-activities';
import { desk, edition } from './cape-town-report';

function mission(
  scene: Scene,
  title: string,
  place: string,
  goal: string,
  success: string,
  opening: TravelStep,
  steps: TravelStep[],
): TravelMission {
  const topic = topics[scene];
  return {
    id: missionId(scene),
    title,
    place: 'Ciudad del Cabo · ' + place,
    objective: goal,
    success,
    minutes: [8, 16],
    objectiveId: objective(topic),
    authoredAudio: true,
    vocabulary: unit(topic).vocabulary,
    steps: [opening, ...introductions[scene], ...steps],
  };
}
const original = easternChapterLessons['south-africa'].dialogue;
const limit =
  'El tablero da el horario. Lebo estaba lejos. Sofia vio el abordaje y se fue antes de que el ferry zarpara. Ninguna de esas fuentes confirma la hora real.';
const tag =
  'Conserva la fuente de cada versión. Thought expresa una impresión. Boarding indica que subían pasajeros. Para saber cuándo zarpó el ferry hace falta otra fuente.';
const stance =
  'Busca una palabra que atribuya intención o exagere el resultado. Una revisión en curso no demuestra que alguien se haya quedado en tierra.';
const heard = (
  audio: string,
  prompt: string,
  answers: [string, string, string],
  feedback = limit,
) => choice(prompt, '', answers, feedback, audio);
const quay = [
  task(
    'quay',
    'board',
    choice(
      'Ensayo · ¿Qué copiarías en la columna de horario?',
      'Departure board. Harbor ferry. Scheduled departure at three thirty in the afternoon.',
      ['3:30 p. m. programada.', '3:30 p. m. verificada como hora real.', 'Salida anticipada.'],
      'Scheduled aparece en el tablero. Busca otra fuente para la hora real.',
    ),
    'coach',
  ),
  series(
    'quay',
    'lebo-listen',
    heard(
      original[0].en,
      '1/4 · Lebo · ¿Qué leyó y qué solo creyó ver?',
      [
        'Leyó las 3:30 y desde lejos le pareció que el ferry salió antes.',
        'Vio una salida anticipada junto al muelle.',
        'Leyó que había un retraso.',
      ],
      'I thought y far from the dock reducen la certeza de la observación.',
    ),
    [
      heard('I thought I saw a ferry.', '¿Qué señala thought?', [
        'Una impresión.',
        'Una prueba.',
        'Un horario.',
      ]),
      heard(
        'I saw the board, but I was too far from the dock to see the ferry.',
        '¿Qué vio directamente?',
        ['El tablero.', 'La salida.', 'El ferry.'],
      ),
      heard(
        'The board listed the train at noon. I left before then.',
        'En la estación, ¿qué puedes confirmar?',
        ['El horario anunciado.', 'Una salida puntual.', 'Una salida anticipada.'],
      ),
    ],
  ),
  task(
    'quay',
    'sofia-listen',
    heard(original[1].en, '2/4 · Sofia · ¿Qué ocurrió a las tres y media según ella?', [
      'Vio subir a pasajeros.',
      'Vio zarpar el ferry.',
      'Comparó dos horarios.',
    ]),
  ),
  task(
    'quay',
    'log-listen',
    heard(original[2].en, '3/4 · Lebo · ¿Qué significa currently aquí?', [
      'La revisión sigue en curso.',
      'Se confirmó una salida anticipada.',
      'Ya se corrigió el tablero.',
    ]),
  ),
  task(
    'quay',
    'advice-listen',
    heard(original[3].en, '4/4 · Sofia · ¿Qué sugiere hacer con la discrepancia?', [
      'Atribuir las observaciones y dejar abierta la hora real.',
      'Ocultar una de las versiones.',
      'Decir que el barco salió a tiempo.',
    ]),
  ),
  oral(
    'quay',
    'Cuestiona con tacto la idea de que el tablero prueba la salida. Pregunta qué otra fuente podría corroborarla.',
    'Could that be the scheduled time? What could corroborate the actual departure?',
  ),
];
const questions = ['Lebo, how far were you from the dock?', 'Sofia, did you see the ferry leave?'];
function interview(second: boolean) {
  const step = task('inquiry', second ? 'again' : 'ask', {
    prompt:
      (second ? 'Consulta a la otra persona.' : 'Elige a quién consultar primero.') +
      ' A Lebo pregúntale a qué distancia estaba del muelle (how far were you from). A Sofia pregúntale si vio salir el ferry (did you see). Empieza por su nombre y termina con signo de pregunta.',
    answers: questions,
    feedback:
      'Con how far coloca were antes de you. Con did usa see. Consulta una vez a cada persona.',
    form: 'request_form',
  });
  step.storyReplies = [
    {
      speaker: 'Lebo',
      answers: [questions[0]],
      line: line(
        'I was across the road. I could not see the ropes.',
        'Estaba al otro lado de la calle. No alcanzaba a ver las cuerdas.',
      ),
    },
    {
      speaker: 'Sofia',
      answers: [questions[1]],
      line: line(
        'No. I saw people getting on. Then I had to go.',
        'No. Vi subir a la gente. Después tuve que irme.',
      ),
    },
  ];
  return step;
}
function evidence(noun: string, event: string): Task {
  return {
    prompt:
      'Distingue lo que prueba la fuente. Usa The ' +
      noun +
      ' confirms the schedule y but it cannot confirm con ' +
      event +
      '.',
    answers: ['The ' + noun + ' confirms the schedule, but it cannot confirm ' + event + '.'],
    feedback: 'Después de cannot usa confirm. Contrasta el horario con el hecho mediante but.',
    form: 'risk_contrast',
  };
}
const inquiry = [
  interview(false),
  interview(true),
  series(
    'inquiry',
    'notice',
    choice(
      'Aviso de la terminal · ¿En qué punto está la verificación?',
      'Staff are currently checking the log.',
      [
        'Ya están revisando la bitácora. Falta el resultado.',
        'El tablero es la bitácora.',
        'La revisión confirmó el horario.',
      ],
      limit,
    ),
    [
      choice(
        '¿Qué clase de dato tienes?',
        'Scheduled departure at noon.',
        ['Horario.', 'Hora real.', 'Una demora.'],
        limit,
      ),
      choice(
        '¿Qué falta?',
        'The actual time is still unknown.',
        ['Una hora verificada.', 'Un muelle.', 'Una distancia.'],
        limit,
      ),
      choice(
        'Otro viaje · ¿Qué puedes afirmar?',
        'A ticket shows the schedule. The log is missing.',
        ['Hay horario pero falta el registro.', 'Ya salió.', 'Fue puntual.'],
        limit,
      ),
    ],
  ),
  task('inquiry', 'status', {
    prompt:
      'Indica qué están haciendo en la terminal. Usa staff, currently, el presente continuo de check y the log.',
    answers: ['Staff are currently checking the log.', 'Currently, staff are checking the log.'],
    conflicts: ['Staff have confirmed the departure time.'],
    feedback:
      'Currently significa que la revisión está en curso. La terminal aún no comunica el resultado.',
    form: 'risk_status',
  }),
  series(
    'inquiry',
    'limit',
    {
      prompt:
        'Identifica una fuente y explica su límite. Elige horario (the board, confirms the schedule, it cannot confirm departure) o abordaje (Sofia, saw passengers boarding, she did not see the ferry leave). Une con but.',
      answers: [
        'The board confirms the schedule, but it cannot confirm departure.',
        'Sofia saw passengers boarding, but she did not see the ferry leave.',
      ],
      partial: ['The board confirms the schedule.', 'Sofia saw passengers boarding.'],
      conflicts: [
        'The board confirms the ferry left at three thirty.',
        'Lebo was far from the dock, so the ferry definitely left early.',
      ],
      form: 'risk_contrast',
      feedback: limit,
    },
    [
      evidence('ticket', 'departure'),
      evidence('notice', 'arrival'),
      evidence('schedule board', 'arrival'),
    ],
  ),
  journal(
    'inquiry',
    'Crea una tabla de evidencia. En cada renglón anota fuente, evento, hora, confianza y disponibilidad. Marca dos dudas y cómo las resolverías.',
    '¿Separaste la impresión a distancia y la hora real desconocida? ¿Qué aportaría una entrada de la bitácora para ese viaje?',
    'Board. Scheduled departure at three thirty. Available. Lebo. Possible early departure from a distance. Uncertain. Sofia. Boarding at three thirty. Direct observation. Terminal. Actual departure unknown. Check the log.',
  ),
];
const lebo = 'Lebo thought the ferry might have left early';
const sofia = 'Sofia reported boarding at three thirty';
const contrast = (a: string, b: string) => [
  a + ', while ' + b + '.',
  'While ' + b + ', ' + a + '.',
  b + ', while ' + a + '.',
  'While ' + a + ', ' + b + '.',
];
const outline = (a: string, b: string): Task => ({
  prompt: 'Contrasta con while, en cualquier orden. ' + a + ' / ' + b,
  answers: contrast(a, b),
  partial: [a + '. ' + b + '.'],
  feedback: tag,
  form: 'risk_contrast',
});
const accounts = [
  task(
    'accounts',
    'sort',
    choice(
      'Ensayo · Compara los dos textos con el horario. ¿Qué puede coincidir sin que sepamos si la salida fue puntual?',
      'Board. Scheduled departure at three thirty.\n\nSofia. I saw passengers boarding at three thirty.',
      [
        'La hora anunciada y la observación del abordaje.',
        'Las dos horas de salida reales.',
        'La salida anticipada y la puntualidad confirmadas.',
      ],
      tag,
    ),
    'coach',
  ),
  series(
    'accounts',
    'connected-listen',
    heard(
      'Both witnesses mention three thirty. Lebo thought the ferry might have left early. Sofia was still watching people board at three thirty. He was far from the dock. She was nearby but left before departure. Neither can give us the actual time.',
      'Sam · Identifica el punto en común, la diferencia de ubicación y cómo interpreta cada quien el movimiento.',
      [
        'Ambos mencionan las 3:30. De lejos pareció una salida anticipada. De cerca se veía el abordaje.',
        'Ambos vieron salir el ferry desde el muelle a las 3:30.',
        'Sofia estaba lejos y creyó ver una salida.',
      ],
      tag,
    ),
    [
      heard(
        'Lebo thought it was early.',
        '¿Qué grado de certeza hay?',
        ['Una impresión.', 'Una confirmación.', 'Una promesa.'],
        tag,
      ),
      heard(
        'Sofia saw people board but left before departure.',
        '¿Qué no presenció Sofia?',
        ['La salida.', 'El abordaje.', 'La gente que subía.'],
        tag,
      ),
      heard(
        'Sam reported open doors, while Luz thought the show was over.',
        '¿Qué fue una impresión?',
        [
          'Que la función había terminado.',
          'Que las puertas estaban abiertas.',
          'Que era mediodía.',
        ],
        tag,
      ),
    ],
  ),
  series(
    'accounts',
    'cross',
    choice(
      'Cruza el aviso con las notas de Sofia. ¿Qué dato nuevo indica dónde verificar?',
      'Terminal notice. Staff are checking the log. Ask at the information desk for the result.\n\nWitness note. I left before the ferry pulled away.',
      [
        'Consultar en el módulo de información.',
        'Pedirle la hora exacta a Sofia.',
        'Tomar el horario como resultado.',
      ],
      tag,
    ),
    [
      choice(
        '¿Quién vio el abordaje?',
        'Sofia saw passengers board.',
        ['Sofia.', 'Lebo.', 'Sam.'],
        tag,
      ),
      choice(
        '¿Quién expresa una impresión?',
        'Sofia reported boarding. Lebo thought the ferry had left.',
        ['Lebo.', 'Sofia.', 'Ambas personas.'],
        tag,
      ),
      choice(
        '¿En qué difieren?',
        'Sam reported a pause. Luz thought the show was over.',
        ['Pausa o fin de la función.', 'Lugar de la función.', 'Cantidad de asistentes.'],
        'Distingue una pausa de un final y conserva la duda de Luz.',
      ),
    ],
  ),
  series(
    'accounts',
    'combine',
    {
      prompt:
        'Une las dos versiones con while. Puedes abrir con cualquiera o con while. Usa thought, the ferry might have left early, reported y boarding at three thirty. Nombra a ambas personas.',
      answers: contrast(lebo, sofia),
      partial: [lebo + '.', sofia + '.', lebo + '. ' + sofia + '.', sofia + '. ' + lebo + '.'],
      conflicts: [
        'Sofia thought the ferry might have left early, while Lebo reported boarding at three thirty.',
        lebo + ', while Sofia reported departure at three thirty.',
        'The ferry left early, while ' + sofia + '.',
      ],
      feedback: tag,
      form: 'risk_contrast',
    },
    [
      outline('Sam reported open doors', 'Luz thought it was over'),
      outline('Luz saw people board', 'Sam thought the ferry had left'),
      outline('Sam reported a pause', 'Luz thought the show was over'),
    ],
  ),
  journal(
    'accounts',
    'Resume para alguien que acaba de llegar lo que comparten y lo que difiere. Atribuye el aviso, explica qué falta y justifica el siguiente paso.',
    'Comprueba las fuentes, la duda de Lebo, la acción que vio Sofia y el motivo para pedir el resultado.',
    'Both mention three thirty. Lebo thought the ferry might have left early, while Sofia reported boarding. According to the notice, staff are checking the log. Ask at the information desk because the actual time has not yet been confirmed.',
  ),
  oral(
    'accounts',
    'Resume las versiones en voz alta. Sam pregunta por qué no basta con preguntarle a Sofia. Responde sin desacreditar a nadie.',
    'Lebo was unsure. Sofia saw people boarding, but she left before departure. We still need the log.',
  ),
];
const media =
  'Editorial by Sam. Ferry leaves passengers behind. Apparently, staff ignored the crowd.\n\nExplainer by Luz. Terminal checks log. Staff are reviewing the log. The actual time remains unconfirmed.';
const present = (actor: string, verb: string, noun: string): Task => ({
  prompt:
    'Indica que la revisión está en curso. Usa ' +
    actor +
    ', el presente continuo de ' +
    verb +
    ', currently y the ' +
    noun +
    '.',
  answers: [
    actor + ' are currently ' + verb + 'ing the ' + noun + '.',
    'Currently, ' + actor + ' are ' + verb + 'ing the ' + noun + '.',
  ],
  feedback: 'Currently sitúa la acción en el presente. Actually sirve para corregir una idea.',
  form: 'risk_status',
});
const press = [
  task(
    'press',
    'cues',
    choice(
      'Ensayo · Subraya mentalmente un verbo cargado y uno descriptivo. ¿Qué supone el primero?',
      media,
      [
        'Ignored presupone que el personal decidió desatender a la gente. Reviewing describe una acción.',
        'Checks demuestra una salida anticipada.',
        'Apparently prueba que había una multitud.',
      ],
      stance,
    ),
    'coach',
  ),
  series(
    'press',
    'editor-listen',
    heard(
      'Just imagine the crowd! Apparently, staff ignored everyone. Surely travelers deserve an answer.',
      'Sam lee su columna · ¿Qué revela surely?',
      [
        'Presiona para que se den explicaciones.',
        'Cita una hora comprobada.',
        'Afirma que vio el abordaje.',
      ],
      stance,
    ),
    [
      heard(
        'Apparently, it was early.',
        '¿Qué matiza la afirmación?',
        ['Apparently.', 'Early.', 'Was.'],
        stance,
      ),
      heard(
        'The crowd was reportedly small.',
        '¿Qué señala reportedly?',
        ['Es información de terceros.', 'Es un conteo propio.', 'Es una orden.'],
        stance,
      ),
      heard(
        'Surely the doors should be open.',
        '¿Qué quiere quien habla?',
        ['Que abran las puertas.', 'Confirmar que ya abrieron.', 'Informar de una salida.'],
        stance,
      ),
    ],
  ),
  task(
    'press',
    'explainer-listen',
    heard(
      'The terminal is checking the log.',
      'Luz · ¿Cómo contrasta su elección de verbo con la de Sam?',
      [
        'Checking describe el proceso sin atribuir culpa.',
        'Checking denuncia abandono.',
        'Checking indica que ya hay resultado.',
      ],
      stance,
    ),
  ),
  series(
    'press',
    'compare',
    choice(
      '¿Qué inferencia exige evidencia que no tenemos, incluso si el titular se lee como una advertencia?',
      media,
      [
        'Que dejaron gente en tierra y que el personal la ignoró.',
        'Que se está revisando la bitácora.',
        'Que la hora real sigue sin confirmarse.',
      ],
      stance,
    ),
    [
      choice(
        '¿Qué verbo atribuye intención?',
        'Staff ignored the crowd.',
        ['Ignored.', 'Staff.', 'Crowd.'],
        stance,
      ),
      choice(
        '¿Qué palabra señala una versión de terceros?',
        'The crowd was reportedly small.',
        ['Reportedly.', 'Small.', 'Crowd.'],
        stance,
      ),
      choice(
        'Otro evento · ¿Qué postura expresa?',
        'Surely the doors should be open.',
        ['Desea que abran.', 'Confirma una apertura.', 'Atribuye una hora a una fuente.'],
        'Should expresa lo deseable.',
      ),
    ],
  ),
  series(
    'press',
    'adverb',
    { ...present('Staff', 'check', 'log'), conflicts: ['Staff are actually checking the log.'] },
    [
      present('Travelers', 'check', 'schedule'),
      present('Staff', 'review', 'notice'),
      present('Readers', 'check', 'report'),
    ],
  ),
  task('press', 'edit', {
    prompt:
      'Redacta un titular neutral o una oración cautelosa. Para el titular indica quién verifica la hora de salida (terminal, check en presente simple y departure time sin artículos). Para la oración usa the actual departure time y has not yet been confirmed, o the terminal y check the log en presente continuo.',
    answers: [
      'Terminal checks departure time',
      'The actual departure time has not yet been confirmed.',
      'The terminal is checking the log.',
    ],
    conflicts: ['Ferry leaves passengers behind', 'Staff caused the delay.'],
    feedback: stance,
    fact: 'risk_inference',
  }),
  journal(
    'press',
    'Reseña los dos textos. Cita dos expresiones, explica tu reescritura y valora si una lectura más benévola cambia tu juicio.',
    '¿Comparaste el propósito de ambos textos y explicaste por qué todavía no puedes atribuir culpa?',
    'Leaves passengers behind implies blame. Checks log describes a review. The editorial might be a warning, but the explainer is better supported.',
    media,
  ),
  oral(
    'press',
    'Explica cómo cambia la interpretación. Sam dice que su titular solo busca advertir. Respóndele con una pista de cada texto.',
    'Your warning may help, but ignored implies blame. Checking tells us what staff are doing.',
  ),
];

export const capeTownChapter: TravelChapter = {
  id: 'south-africa',
  revision: 9,
  studySnapshots: true,
  title: 'Dos versiones de una salida',
  stamp: 'Ciudad del Cabo',
  postcard: 'Invitación a la Antártida',
  collectible: 'Invitación a la Antártida',
  message:
    'Sam y Luz guardaron tu informe. Un equipo que se prepara en Ushuaia te invita a acompañarlo a la Antártida. Guarda la invitación para otro viaje.',
  missions: [
    mission(
      'quay',
      '¿Zarpó antes el ferry?',
      'Muelle',
      'Distingue una observación de una impresión.',
      'Dos perspectivas, una hora por comprobar.',
      dialogue(
        'arrival',
        'Luz',
        'Llegas desde Nairobi con Sam y Luz. En esta historia ficticia, otros viajeros necesitan un aviso. Habla en tu propio nombre. Escucha a Lebo y a Sofia. Puedes repetir el audio o consultar la transcripción.',
        'Did the ferry leave early?',
        '¿Zarpó antes el ferry?',
      ),
      quay,
    ),
    mission(
      'inquiry',
      'Una pregunta para cada testigo',
      'Terminal',
      'Elige a quién preguntar primero y registra los límites de sus fuentes.',
      'Ya puedes explicar hasta dónde llega cada versión.',
      dialogue(
        'investigate',
        'Sam',
        'Caso ficticio. El tablero marcaba las 3:30. Lebo creyó ver una salida anticipada. Sofia vio abordar a pasajeros a esa hora. Pide detalles y consulta el aviso.',
        'What could each person see?',
        '¿Qué pudo ver cada persona?',
      ),
      inquiry,
    ),
    mission(
      'accounts',
      'Un relato para el grupo',
      'Módulo de información',
      'Cruza un resumen oral con el aviso escrito.',
      'Tu relato conserva la duda y propone cómo resolverla.',
      dialogue(
        'compare-notes',
        'Sam',
        'Viaje ficticio de las 3:30. Compara las notas del muelle con un mensaje de voz y el aviso de la terminal.',
        'Can you put both accounts together?',
        '¿Puedes unir las dos versiones?',
      ),
      accounts,
    ),
    mission(
      'press',
      'El poder de un verbo',
      'Mesa de redacción',
      'Compara dos textos y prepara un titular neutral.',
      'Ahora el titular distingue evidencia y opinión.',
      dialogue(
        'editor',
        'Luz',
        'Sam y yo ensayamos dos formas de contar el caso ficticio. Aún no conocemos la hora real. Decide qué sería responsable decir.',
        'What does the headline imply?',
        '¿Qué da a entender el titular?',
      ),
      press,
    ),
    mission(
      'desk',
      '¿Avisar o esperar?',
      'Sala de prensa',
      'Elige una estrategia y responde a una objeción.',
      'Tu equipo conserva tu decisión y tu respuesta.',
      dialogue(
        'choice',
        'Sam',
        'El grupo pide noticias del viaje ficticio de las 3:30. Avisa con reservas o pide verificación por vía interna. Nada se envía fuera de la historia.',
        'Do we have enough evidence to publish?',
        '¿Tenemos suficiente evidencia para publicar?',
      ),
      desk,
    ),
    mission(
      'edition',
      'La bitácora llega',
      'Tablón de viajeros',
      'Revisa tu decisión y aplica el criterio en una función de cine.',
      'Tu informe está listo. Te espera una invitación.',
      dialogue(
        'record',
        'Luz',
        'Seguimiento ficticio del mismo viaje de las 3:30. La terminal verificó la bitácora. Compara el resultado con el mensaje de tu equipo en la libreta.',
        'The log entry is ready. What changes?',
        'Ya tenemos la anotación. ¿Qué cambia?',
      ),
      edition,
    ),
  ],
};
export const capeTownPractice = practice;
