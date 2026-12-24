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
} from './nairobi-lessons';
import {
  choice,
  dialogue,
  journal,
  oral,
  practice,
  series,
  task,
  type Task,
} from './nairobi-activities';
import { agreement, cleanup } from './nairobi-agreement';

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
    place: 'Nairobi · ' + place,
    objective: goal,
    success,
    minutes: [8, 16],
    objectiveId: objective(topic),
    authoredAudio: true,
    vocabulary: unit(topic).vocabulary,
    steps: [opening, ...introductions[scene], ...steps],
  };
}
const timing =
  'By permite llegar antes del límite. Until mantiene el turno hasta el relevo. At marca el momento del cambio.';
const owner = 'Comprueba quién envía la lista, a quién y para cuándo. El envío sigue pendiente.';
const consent =
  'Might deja la decisión abierta. Pregunta antes de contar con alguien. Respeta la hora límite.';
const original = easternChapterLessons.kenya.dialogue;
const roster =
  'Wednesday, June 10. Saturday roster. Amina will open the registration desk by eight thirty and cover it until ten. David will take over at ten.';
const email =
  'Email from Amina. I can cover the desk provided that David emails me the sign-in sheet by Friday afternoon. The sheet is still pending.';
const notes =
  'Draft minutes. The sign-in sheet will be emailed to Amina by Friday afternoon.\n\nStaffing chart. David will email the sheet to Amina. Amina will open the desk.';
const update =
  'Thursday, June 11. David can now take over at ten thirty. Amina has a workshop at eleven. Sam might be free from ten to ten thirty.';
const listening = (
  audio: string,
  prompt: string,
  options: [string, string, string],
  hint = timing,
) => choice(prompt, '', options, hint, audio);
const timePractice = (person: string, time: string): Task => ({
  prompt:
    'En otro turno, ' +
    person +
    ' cubrirá la mesa a más tardar a esta hora (' +
    time +
    '). Usa will cover the desk y by.',
  answers: [
    person + ' will cover the desk by ' + time + '.',
    'By ' + time + ', ' + person + ' will cover the desk.',
  ],
  feedback: timing,
  fact: 'plan_time',
  form: 'preposition',
});
const passivePractice = (noun: string, verb: string, participle: string, actor = 'Sam'): Task => ({
  prompt: 'Pasa al futuro pasivo sin agente. ' + actor + ' will ' + verb + ' the ' + noun + '.',
  answers: ['The ' + noun + ' will be ' + participle + '.'],
  partial: [actor + ' will ' + verb + ' the ' + noun + '.'],
  fact: 'promise_owner',
  form: 'transport_passive',
  feedback: 'Usa will be más el participio de ' + verb + '.',
});
const ask = (name: string, time: string): Task => ({
  prompt:
    'Pregunta a ' +
    name +
    ' si puede quedarse hasta esta hora (' +
    time +
    '). Incluye su nombre y usa could you stay o would you be available, until y signo de pregunta.',
  answers: ['Could you stay', 'Would you be available'].flatMap((q) => [
    name + ', ' + q.toLowerCase() + ' until ' + time + '?',
    q + ' until ' + time + ', ' + name + '?',
  ]),
  feedback: consent,
  fact: 'team_availability',
  form: 'request_form',
});
const welcome = [
  task(
    'welcome',
    'warmup',
    choice(
      'Ensayo · ¿Qué permite este plazo?',
      'Open the desk by nine.',
      ['Abrir a las 8:55.', 'Abrir solo a las 9:00.', 'Abrir a las 9:15.'],
      timing,
    ),
    'coach',
  ),
  series(
    'welcome',
    'meeting-listen',
    listening(original[0].en, '1/4 · Wanjiku · ¿Qué necesita la mesa?', [
      'Que alguien la atienda a más tardar a las 8:30.',
      'Que cierre a las 8:30.',
      'Que abra exactamente a las 8:30.',
    ]),
    [
      listening('Please open the desk by ten.', '¿Qué significa by ten?', [
        'A más tardar a las diez.',
        'Después de las diez.',
        'Hasta las diez.',
      ]),
      listening('I will cover the desk until nine.', '¿Qué marca el final del turno?', [
        'Las nueve.',
        'Las diez.',
        'El mediodía.',
      ]),
      listening('Can you take over at noon?', '¿Cuándo piden el relevo?', [
        'Al mediodía.',
        'Antes de las nueve.',
        'A las diez.',
      ]),
    ],
  ),
  task(
    'welcome',
    'david-listen',
    listening(original[1].en, '2/4 · David · ¿En qué condiciones acepta?', [
      'A las diez si alguien atiende antes.',
      'Solo si llega la lista al mediodía.',
      'A las ocho y media sin ayuda.',
    ]),
  ),
  task(
    'welcome',
    'amina-listen',
    listening(
      original[2].en,
      '3/4 · Amina · ¿De qué depende su turno?',
      [
        'Del correo de David con la lista a más tardar el viernes por la tarde.',
        'De una llamada de Luz.',
        'De que David llegue el viernes a una hora exacta.',
      ],
      owner,
    ),
  ),
  task(
    'welcome',
    'decision-listen',
    listening(
      original[3].en,
      '4/4 · Wanjiku · ¿Qué queda acordado?',
      [
        'Amina abre, David la releva a las diez y el envío queda acordado.',
        'Ya recibieron la lista.',
        'David abre y Amina llega a las diez.',
      ],
      owner,
    ),
  ),
  oral(
    'welcome',
    'Negocia dos turnos. ¿Nombraste a ambas personas y la condición de cada una?',
    'David can take over at ten if Amina handles the early arrivals. Amina can open provided that David emails her the sign-in sheet by Friday afternoon.',
  ),
];
const schedule = 'Amina will cover the desk until ten.';
const change = 'David will take over at ten.';
const scheduleSteps = [
  task(
    'roster',
    'conflict',
    choice(
      'Ensayo · Compara el turno con el correo. ¿Qué cambiarías?',
      roster +
        '\n\nEmail from David. I can take over at ten, provided someone else handles the early arrivals.',
      [
        'Nada si Amina cubre la apertura.',
        'Retrasar la apertura hasta las diez.',
        'Dejar la mesa vacía.',
      ],
      timing,
    ),
    'coach',
  ),
  series(
    'roster',
    'dependency',
    choice(
      'El borrador de envío dice “Friday evening”. ¿Qué problema hay?',
      roster + '\n\n' + email,
      [
        'La tarde es el límite. La noche sería demasiado tarde.',
        'La lista ya llegó.',
        'La entrega tiene que ser exactamente a las 15:00.',
      ],
      owner,
    ),
    [
      choice(
        '¿De quién depende el turno?',
        'I can help if Luz sends the list.',
        ['De Luz.', 'De Sam.', 'De nadie.'],
        owner,
      ),
      choice(
        '¿Qué falta?',
        'Approval is still pending.',
        ['La aprobación.', 'La lista.', 'El turno.'],
        owner,
      ),
      choice(
        '¿Qué exige la nota?',
        'Sam can open as long as Luz sends the sheet by noon.',
        [
          'Que Luz envíe la lista a más tardar al mediodía.',
          'Que Sam cierre al mediodía.',
          'Que Luz abra.',
        ],
        owner,
      ),
    ],
  ),
  series(
    'roster',
    'opening',
    {
      ...timePractice('Amina', 'eight thirty'),
      prompt:
        'Escribe el compromiso de apertura de Amina con will cover the desk y el límite con by. Usa palabras para la hora en todos los turnos salvo cuando se pidan cifras.',
      conflicts: [
        'Amina will cover the desk until eight thirty.',
        'David will cover the desk by eight thirty.',
      ],
    },
    [timePractice('Luz', 'noon'), timePractice('Sam', 'nine'), timePractice('David', 'ten')],
  ),
  task('roster', 'arrival-time', {
    prompt:
      'Hay cuatro horas disponibles para abrir. Elige una que cumpla el límite. Escribe Amina can open the desk at y una hora en cifras (08:10, 08:20, 08:30 o 08:40).',
    answers: ['08:10', '08:20', '08:30'].map((time) => 'Amina can open the desk at ' + time + '.'),
    conflicts: ['Amina can open the desk at 08:40.'],
    fact: 'plan_time',
    feedback: timing,
  }),
  task('roster', 'schedule', {
    prompt:
      'Reconstruye los dos turnos en dos oraciones. Usa los nombres, will cover the desk, will take over y las horas en palabras con until y at. Puedes invertir el orden.',
    answers: [schedule + ' ' + change, change + ' ' + schedule],
    fact: 'plan_time',
    form: 'preposition',
    feedback: timing,
  }),
  journal(
    'roster',
    'Propón un compromiso con responsable, plazo, condición y alternativa si falta la lista.',
    '¿Quién avisa si el envío se retrasa? ¿Distinguiste el plazo de la duración?',
    'Amina will open by eight thirty as long as David emails her the sheet by Friday afternoon. If the sheet is late, I will call Wanjiku.',
    email,
  ),
];
const minutesSteps = [
  task(
    'minutes',
    'focus',
    choice(
      'Ensayo · ¿Qué diferencia hay entre estos avisos?',
      'The sheet will be sent. The sheet has been sent.',
      [
        'El segundo afirma que ya se envió.',
        'Ambos indican una promesa.',
        'El primero confirma que ya se envió.',
      ],
      owner,
    ),
    'coach',
  ),
  series(
    'minutes',
    'minutes-listen',
    listening(
      'We agreed that David will send the sheet. We still need approval to circulate the minutes.',
      'Wanjiku · ¿Qué decisión falta?',
      ['Autorizar la distribución del acta.', 'Elegir al remitente.', 'Elegir quién abre.'],
      owner,
    ),
    [
      listening(
        'The list will be sent.',
        '¿Cuándo ocurre?',
        ['En el futuro.', 'Ya ocurrió.', 'Cada día.'],
        owner,
      ),
      listening(
        'The minutes were sent yesterday.',
        '¿Qué se sabe?',
        ['El acta salió ayer.', 'Saldrá mañana.', 'Está pendiente.'],
        owner,
      ),
      listening(
        'The draft has been sent. Approval is still pending.',
        '¿Qué falta?',
        ['La aprobación.', 'El envío.', 'El borrador.'],
        owner,
      ),
    ],
  ),
  series(
    'minutes',
    'omission',
    choice(
      'Compara el borrador con el cuadro de tareas. ¿Qué falta en el acta?',
      notes,
      [
        'El nombre de David como responsable del envío.',
        'El plazo.',
        'El nombre de la destinataria.',
      ],
      owner,
    ),
    [
      choice(
        '¿Se nombra al responsable?',
        'The draft will be submitted.',
        ['No.', 'Sí, a Sam.', 'Sí, a Luz.'],
        owner,
      ),
      choice(
        '¿Quién enviará la lista?',
        'The list will be sent by Sam.',
        ['Sam.', 'Luz.', 'Falta el nombre.'],
        owner,
      ),
      choice(
        '¿Qué sigue pendiente?',
        'The draft was submitted. We still need approval.',
        ['La aprobación.', 'El envío.', 'Ambas cosas.'],
        owner,
      ),
    ],
  ),
  series(
    'minutes',
    'notice',
    {
      ...passivePractice('sheet', 'send', 'sent', 'David'),
      prompt:
        'Convierte David will send the sheet en un aviso breve en pasiva futura. El agente es opcional.',
      answers: ['The sheet will be sent.', 'The sheet will be sent by David.'],
      conflicts: [
        'The sheet has been sent.',
        'The sheet was sent.',
        'The sheet will not be sent.',
        'The sheet will be sent by Amina.',
      ],
      feedback:
        'Para el compromiso usa will be + participio (send → sent). Has been sent afirmaría que ya se envió.',
    },
    [
      passivePractice('list', 'send', 'sent'),
      passivePractice('draft', 'submit', 'submitted'),
      passivePractice('minutes', 'circulate', 'circulated'),
    ],
  ),
  task('minutes', 'assignment', {
    prompt:
      'Ahora recupera al responsable. Usa the sign-in sheet, will be emailed, to Amina, by David y el plazo by Friday afternoon. Puedes abrir con el plazo.',
    answers: [
      'The sign-in sheet will be emailed to Amina by David',
      'The sign-in sheet will be emailed by David to Amina',
    ].flatMap((s) => [
      s + ' by Friday afternoon.',
      'By Friday afternoon, ' + s.replace(/^The /, 'the ') + '.',
    ]),
    partial: [
      'The sign-in sheet will be emailed to Amina by Friday afternoon.',
      'David will email the sign-in sheet to Amina by Friday afternoon.',
    ],
    feedback: owner,
    fact: 'promise_owner',
    form: 'transport_passive',
  }),
  oral(
    'minutes',
    'Resume la decisión y pregunta por una tarea sin responsable. ¿Qué sigue pendiente?',
    'David will email the sheet to Amina. Who will circulate the minutes?',
  ),
  journal(
    'minutes',
    'Escribe un acta breve con decisión, responsables, fechas y un asunto pendiente.',
    '¿Distinguiste las promesas del trabajo ya realizado? ¿Nombraste a David?',
    'David will email the sheet to Amina by Friday afternoon. Amina will open on Saturday. We still need approval to circulate the minutes.',
    notes,
  ),
];
const discussion = [
  task(
    'discussion',
    'cue',
    choice(
      'Ensayo · ¿Dónde conviene invitar a alguien a explicar una duda?',
      'Sam proposed a change. Amina said, “Well, I might need to leave.”',
      [
        'Después de la vacilación de Amina.',
        'Después de dar por aprobado el cambio.',
        'Mientras Sam está hablando.',
      ],
      consent,
    ),
    'coach',
  ),
  series(
    'discussion',
    'hesitation-listen',
    listening(
      'Well, I could stay a little longer, but I have a workshop at eleven.',
      'Amina · ¿Qué te indica la pausa y el énfasis después de but?',
      ['Le preocupa llegar al taller.', 'Acepta quedarse hasta las once.', 'Cancela el taller.'],
      consent,
    ),
    [
      listening(
        'I might be free.',
        '¿Hay certeza?',
        ['Todavía no.', 'Sí.', 'Es un rechazo.'],
        consent,
      ),
      listening(
        'I see your point, but I need to leave.',
        '¿Qué indica but?',
        ['Una objeción.', 'Un acuerdo.', 'Una hora exacta.'],
        consent,
      ),
      listening(
        'Well, could you clarify the time?',
        '¿Qué hace quien habla?',
        ['Pide precisión.', 'Confirma su turno.', 'Se retira.'],
        consent,
      ),
    ],
  ),
  series('discussion', 'invite', { ...ask('Amina', 'ten thirty'), passage: update }, [
    ask('Luz', 'noon'),
    ask('Sam', 'ten'),
    ask('David', 'eleven'),
  ]),
  task('discussion', 'respect', {
    prompt:
      'Amina no acepta quedarse hasta las once. Respeta su límite y ofrece ayuda. Une I understand y I can help con but o en dos oraciones.',
    answers: ['I understand, but I can help.', 'I understand. I can help.'],
    conflicts: ['Amina will stay until eleven.', 'Amina can stay until eleven.'],
    feedback: consent,
    fact: 'team_availability',
  }),
  task('discussion', 'backup', {
    prompt:
      'Dale la palabra a Sam. Pregunta por el tramo de diez a diez y media con could you cover the desk from … to … y su nombre. Escribe la hora con palabras.',
    answers: [
      'Sam, could you cover the desk from ten to ten thirty?',
      'Could you cover the desk from ten to ten thirty, Sam?',
    ],
    feedback: consent,
    form: 'request_form',
    fact: 'team_availability',
  }),
  series(
    'discussion',
    'status',
    choice(
      'Compara la propuesta y las respuestas. ¿Qué se aprobó?',
      'Sam might be free. Amina needs to leave by ten thirty. Neither change has been approved.',
      ['Ningún cambio todavía.', 'El turno de Sam.', 'La extensión de Amina.'],
      consent,
    ),
    [
      choice(
        '¿Es una aprobación?',
        'Luz might be free.',
        ['No, es una posibilidad.', 'Sí.', 'Es una negativa.'],
        consent,
      ),
      choice(
        '¿Quién dio el sí?',
        'Sam proposed a change. Luz agreed.',
        ['Luz.', 'Solo Sam.', 'Nadie.'],
        consent,
      ),
      choice(
        '¿Qué se acordó?',
        'No one has agreed to cover the desk.',
        ['Aún nada.', 'Un turno corto.', 'Un relevo.'],
        consent,
      ),
    ],
  ),
  task('discussion', 'gap', {
    prompt:
      '¿Qué sigue sin resolverse? Usa The desk is still uncovered o No one has agreed to cover the desk y agrega el tramo con from … to … en palabras. Puedes empezar con el tramo.',
    passage:
      'Sam might be available. Amina needs to leave by ten thirty. Neither change has been approved.',
    answers: ['The desk is still uncovered', 'No one has agreed to cover the desk'].flatMap((s) => [
      s + ' from ten to ten thirty.',
      'From ten to ten thirty, ' + s.toLowerCase() + '.',
    ]),
    conflicts: [
      'Sam has agreed to cover the desk.',
      'Amina has agreed to cover the desk.',
      'Sam will cover the desk from ten to ten thirty.',
    ],
    feedback: consent,
    fact: 'team_state',
  }),
  oral(
    'discussion',
    'Invita a Amina a hablar. Aclara su límite, discrepa con cortesía y confirma el cambio que propones.',
    'Amina, what would work for you? I see your point, but we still need help. Could Sam cover the desk instead?',
  ),
  journal(
    'discussion',
    'Redacta una pregunta neutral y un cambio de agenda después de la consulta.',
    '¿Dejaste espacio para decir que no? ¿Marcaste la propuesta como pendiente?',
    'When could you help? Let’s discuss a relief shift for Sam before we change the roster.',
    update,
  ),
];
function reply(id: string, speaker: string, en: string, es: string) {
  const step = discussion.find((s) => s.id === 'nairobi-' + id);
  if (step?.type !== 'exercise') throw Error(id);
  step.storyReply = { speaker, line: line(en, es) };
  step.agreements = [
    {
      answers: step.exercise.acceptedAnswers,
      record: {
        kind: 'consultation',
        update: 'June 11',
        asked: id === 'invite' ? 'Amina' : 'both',
      },
    },
  ];
}
reply(
  'invite',
  'Amina',
  'I could stay until ten thirty if someone takes my notes to the workshop. I cannot stay until eleven.',
  'Podría quedarme hasta las diez y media si alguien lleva mis apuntes al taller. No puedo quedarme hasta las once.',
);
reply(
  'backup',
  'Sam',
  'I might be able to help. Who would take my photos to the workshop?',
  'Tal vez pueda ayudar. ¿Quién llevaría mis fotos al taller?',
);
export const nairobiChapter: TravelChapter = {
  id: 'kenya',
  revision: 7,
  studySnapshots: true,
  title: 'El relevo de la jornada',
  stamp: 'Nairobi',
  postcard: 'Invitación para Ciudad del Cabo',
  collectible: 'Invitación para Ciudad del Cabo',
  message:
    'Wanjiku comparte tu forma de escuchar al equipo. Desde Ciudad del Cabo te invitan a comparar dos versiones de una salida con Sam y Luz.',
  missions: [
    mission(
      'welcome',
      'La jornada comunitaria',
      'Centro vecinal',
      'Reconstruye el acuerdo original de tres voces.',
      'Ya sabes qué se acordó. Hay que revisar el correo.',
      dialogue(
        'arrival',
        'Wanjiku',
        'Miércoles 10 de junio de 2043 · Simulación en Nairobi. Llegas de Wellington con Sam y Luz. Participa con tu propio nombre. Coordino la jornada del sábado. Escucha nuestras cuatro intervenciones y vuelve a reproducirlas si quieres.',
        'Welcome! Will you help us plan registration?',
        '¡Te damos la bienvenida! ¿Nos ayudas a organizar el registro?',
      ),
      welcome,
    ),
    mission(
      'roster',
      'Dos turnos y un correo',
      'Mesa de registro',
      'Contrasta la lista de turnos y el correo de Amina.',
      'Ya puedes explicar quién cubre cada tramo.',
      dialogue(
        'paper',
        'Luz',
        'Miércoles 10 · Primer acuerdo para el sábado. Amina abre y David llega a las diez. Revisa si la propuesta de enviar la lista el viernes por la noche sirve.',
        'Can you check the roster against the email?',
        '¿Puedes comparar los turnos con el correo?',
      ),
      scheduleSteps,
    ),
    mission(
      'minutes',
      'Una promesa por escrito',
      'Secretaría',
      'Prepara un aviso y devuelve el nombre que falta en el acta.',
      'El acta conserva la responsabilidad y el plazo.',
      dialogue(
        'draft',
        'David',
        'Miércoles 10 · Acordé enviarle la lista a Amina por correo a más tardar el viernes por la tarde. No hay constancia de envío.',
        'I will email the sheet to Amina.',
        'Le enviaré la lista a Amina por correo.',
      ),
      minutesSteps,
    ),
    mission(
      'discussion',
      'Media hora sin cubrir',
      'Patio del taller',
      'Consulta a Amina y a Sam antes de asignar el relevo.',
      'Conoces dos posibilidades. Falta el sí de quien cubra el turno.',
      dialogue(
        'delay',
        'David',
        'Jueves 11 de junio de 2043 · Actualización ficticia posterior al acuerdo del miércoles. El sábado ya no podré relevar a Amina a las diez. Ahora llegaré media hora después.',
        'I can take over at ten thirty now. Can we change the roster?',
        'Ahora puedo hacerme cargo a las diez y media. ¿Podemos cambiar los turnos?',
      ),
      discussion,
    ),
    mission(
      'agreement',
      '¿Quién lleva la carpeta?',
      'Sala de reuniones',
      'Negocia una solución sin huecos y escribe al equipo.',
      'El equipo tiene el relevo confirmado y tu mensaje.',
      dialogue(
        'folder',
        'Wanjiku',
        'Jueves 11 · Amina abre el sábado a más tardar a las 8:30 si David le envía la lista por correo a más tardar el viernes por la tarde. David confirma que ahora llegará a las 10:30. Amina solo puede extender su turno si le llevan sus apuntes. Sam podría cubrir media hora si le llevan sus fotos. Tú puedes hacer uno de esos encargos. Si algo falla, llámame.',
        'Can we keep the desk open and get the folder to the workshop?',
        '¿Podemos mantener abierta la mesa y llevar la carpeta al taller?',
      ),
      agreement,
    ),
    mission(
      'cleanup',
      'Después del taller',
      'Salón vecinal',
      'Transfiere el acuerdo a una tarea nueva.',
      'Wanjiku trae una invitación para Ciudad del Cabo.',
      dialogue(
        'hall',
        'Luz',
        'Sábado 13 · Nuevo caso de limpieza. Luz debe salir a las doce y Sam puede relevarla si alguien lleva las llaves. La tarea anterior ya terminó.',
        'Who can take over at noon?',
        '¿Quién puede hacerse cargo al mediodía?',
      ),
      cleanup,
    ),
  ],
};
export const nairobiPractice = practice;
