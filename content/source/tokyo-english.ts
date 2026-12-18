import type { LearningError } from '@lingoquest/contracts';
import type { GalleryTurn } from '@lingoquest/course-pack';
import { message, type Frame } from './instruction-frames';
import { series, type Task } from './tokyo-activities';
import { topics, line, type Scene } from './tokyo-lessons';

const facts: LearningError[] = [
  'gallery_person',
  'gallery_scope',
  'gallery_status',
  'gallery_owner',
  'gallery_limit',
  'gallery_order',
  'gallery_reason',
  'briefing_detail',
  'followup_update',
];
type Reply = [string, string, string];
function write(
  scene: Scene,
  turn: GalleryTurn,
  key: string,
  guide: string,
  errors: LearningError[],
  row: (i: number) => Task,
  reply?: Reply,
) {
  return series(
    scene,
    topics[scene][0],
    key,
    turn,
    guide,
    turn === 'offer' || turn === 'prefer'
      ? [...facts, 'gallery_preference']
      : turn === 'summary'
        ? [...facts, 'gallery_paragraph', 'gallery_grouping', 'gallery_date', 'gallery_milestone']
        : facts,
    errors,
    [0, 1, 2, 3].map(row),
    reply,
  );
}
const either = (a: string[], b: string[]): Frame[] => [
  [a, b],
  [b, a],
];
const one = (p: string, a: string[], b?: string[]) =>
  message(p, [[a]], undefined, b ? [[b]] : undefined);
function approvalClauses(condition: string, action: string, verbs: string[], prefix = '') {
  const sentence = (text: string) =>
    prefix ? prefix + text : text[0].toUpperCase() + text.slice(1);
  return verbs.map((verb) => {
    const clause = condition + ' ' + verb + ' approval';
    return [sentence(clause + ', ' + action + '.'), sentence(action + ' ' + clause + '.')];
  });
}
const names = ['Sam', 'Luz', 'Eva', 'Haru'];
const rotate = (i: number) => names[(i + 1) % 4];
const products = ['captions', 'labels', 'signs', 'photos'];
const items = ['pies de foto', 'etiquetas', 'letreros', 'fotos'];
const objects = ['the origami display', 'the poster', 'the model', 'the class'];
const uses = ['my private travel journal', 'my album', 'my report', 'my notes'];
const details = [
  'la exhibición de origami para tu diario de viaje privado',
  'el cartel para tu álbum',
  'la maqueta para tu informe',
  'la clase para tus apuntes',
];
export const ask = write(
  'arrival',
  'ask',
  'permission',
  'Con May I, nombra el objeto y el uso con for.',
  ['request_form'],
  (i) => {
    const action =
      i === 3
        ? ['record']
        : ['take a photo of', 'take a photograph of', 'take a picture of', 'photograph'];
    const target = [
      action,
      i ? [objects[i]] : [objects[0], 'the display'],
      i
        ? ['for ' + uses[i] + '?']
        : ['for my private travel journal?', 'for my private journal?', 'for my travel journal?'],
    ];
    return message(
      'Pide permiso formal a Haru para ' +
        (i === 3 ? 'grabar ' : 'fotografiar ') +
        details[i] +
        '. Usa May I.',
      [[['May I'], ...target]],
      undefined,
      [
        [['Could I', 'Can I'], ...target],
        [
          ['Would it be okay if I'],
          action.map((a) =>
            a
              .replace('take', 'took')
              .replace(/^photograph$/, 'photographed')
              .replace('record', 'recorded'),
          ),
          ...target.slice(1),
        ],
      ],
    );
  },
  ['Haru', 'Let me explain the limits first.', 'Primero te explico los límites.'],
);
export const confirm = write(
  'limits',
  'confirm',
  'scope',
  'Usa I’ll keep y without. Di qué vas a excluir.',
  [],
  (i) => {
    const noun = ['photo', 'picture', 'photograph', 'picture'][i];
    const keep = [
      'I will keep the ' + noun + ' private.',
      'I will keep it private.',
      'I will keep the picture private.',
      "I'll keep the photo private.",
      "I'll keep the photograph private.",
    ];
    const no = ['flash or visitors', 'flash or people', 'people or flash', 'visitors or flash'][i];
    return message(
      'Confirma en dos frases que mantendrás la foto en privado y que la tomarás sin ' +
        ['flash ni visitantes', 'flash ni personas', 'personas ni flash', 'visitantes ni flash'][
          i
        ] +
        '. Usa without.',
      either(keep, [
        ...['it', 'the photo', 'the photograph'].flatMap((object) =>
          [no, no.split(' or ').reverse().join(' or ')].map(
            (limit) => 'I will take ' + object + ' without ' + limit + '.',
          ),
        ),
        ...(i
          ? []
          : [
              'I will photograph the display without flash or visitors.',
              'I will take it without flash and without visitors.',
            ]),
      ]),
    );
  },
  [
    'Haru',
    'Yes, just for your journal. Thank you for checking.',
    'Sí, solo para tu diario. Gracias por confirmar.',
  ],
);
export const decline = write(
  'limits',
  'decline',
  'refusal',
  'Responde con Of course o I understand y conserva la negativa con won’t.',
  [],
  (i) => {
    const a = [
      ['take your picture', 'photograph you', 'take a photo of you', 'take a photograph of you'],
      ['share the picture', 'share the photo'],
      ['post it online', 'share it online'],
      ['record you'],
    ][i];
    return message(
      'Acepta la negativa sin insistir. Dile que entiendes y que no vas a ' +
        ['tomarle una foto', 'compartir la foto', 'publicarla en internet', 'grabar a esa persona'][
          i
        ] +
        '.',
      [
        [
          ['Of course.', 'I understand.', 'No problem.', 'Of course, I understand.'],
          ["I won't", "We won't"],
          a.map((x) => x + '.'),
        ],
      ],
    );
  },
  [
    'Eva',
    'Thank you for asking. You can use my drawing for now.',
    'Gracias por preguntar. Por ahora pueden usar mi dibujo.',
  ],
);
export const prefer = write(
  'choice',
  'prefer',
  'prefer',
  'Después de prefer usa una actividad con -ing. Con to y verbo también se entiende.',
  ['gallery_prefer'],
  (i) =>
    one(
      'Cuenta tu preferencia con I prefer y una actividad en -ing. Quieres ' +
        ['esperar', 'terminar temprano', 'volver después', 'tomar fotos después'][i] +
        '.',
      [
        'I prefer ' +
          ['waiting', 'finishing early', 'coming back later', 'taking photos later'][i] +
          '.',
      ],
      ['I prefer to ' + ['wait', 'finish early', 'come back later', 'take photos later'][i] + '.'],
    ),
);
export const offer = write(
  'choice',
  'offer',
  'preference',
  'Usa I’d rather con verbo base. Explica con because y propón la solución con We could.',
  ['gallery_rather'],
  (i) => {
    const action = [
      'wait',
      'come back later',
      'not appear in the photo',
      'wait until the room is empty',
    ][i];
    const reason = [
      'the room is crowded',
      'the studio is full',
      'I feel uncomfortable',
      'the room is busy',
    ][i];
    const choices =
      i === 0
        ? [
            ['come back after the workshop', 'return after the workshop'],
            ['use the approved drawing', 'use the drawing', 'use the approved drawing instead'],
          ]
        : [['use the drawing', 'prepare the board now', 'use the approved image'][i - 1]].map(
            (x) => [x],
          );
    const start = [
      action,
      ...(i === 0 ? ['wait until the room is empty'] : i === 2 ? ['not be in the photo'] : []),
    ];
    const frames = (intro: string[], actions: string[]) =>
      choices.map((c) => [
        intro,
        actions,
        ['because ' + reason + '.'],
        ['We could'],
        c.map((s) => s + '.'),
      ]);
    return message(
      [
        'Prefieres esperar porque la sala está llena. Propón volver después del taller o usar el dibujo aprobado. El diario sigue siendo privado.',
        'Prefieres volver después porque el estudio está lleno. Propón usar el dibujo.',
        'Prefieres no salir en la foto porque te incomoda. Propón preparar el tablero ahora.',
        'Prefieres esperar hasta que la sala esté vacía porque hay mucha gente. Propón usar la imagen aprobada.',
      ][i] + ' Usa I’d rather, because y We could.',
      frames(["I'd rather"], start),
      undefined,
      frames(['I prefer to', "I'd prefer to"], start),
    );
  },
);
offer.storyReplies = [
  {
    answers: [offer.exercise.acceptedAnswers[0]],
    speaker: 'Luz',
    line: line(
      "Let's come back after the workshop. The journal stays private.",
      'Volvamos después del taller. El diario sigue siendo privado.',
    ),
  },
  {
    answers: [offer.exercise.acceptedAnswers[1]],
    speaker: 'Sam',
    line: line(
      "Let's use the drawing and finish the board early.",
      'Usemos el dibujo y terminemos el tablero temprano.',
    ),
  },
];
export const summary = write(
  'progress',
  'summary',
  'summarize-project',
  'Escribe dos párrafos. En el primero contrasta el avance y el obstáculo con However. En el segundo conecta las dos fechas con and.',
  ['gallery_link'],
  (i) => {
    const done = ['photos', 'signs', 'notes', 'labels'][i],
      due = products[i],
      d1 = ['Friday', 'Monday', 'Wednesday', 'Saturday'][i],
      d2 = ['Saturday', 'Tuesday', 'Thursday', 'Sunday'][i];
    const intro = [
      'The ' + done + ' are ready.',
      'We have finished the ' + done + '.',
      'We finished the ' + done + '.',
      ...(i
        ? []
        : [
            'Luz finished the photos.',
            'The pictures are ready.',
            'The exhibition is on track. Luz finished the photos.',
            'The exhibition is on track. The photos are ready.',
          ]),
    ];
    const barrier = [
      'However, we still need approval.',
      'However, we need approval for the ' + due + '.',
      'However, we still need approval for the ' + due + '.',
      'However, approval is still pending.',
    ];
    const dates = [
      ['We will check', 'We will review', 'The team will check', 'Our next step is to check'],
      ['the ' + due + ' on ' + d1],
      ['and open', 'and open the exhibit', 'and open the gallery', 'and we will open'],
      ['on ' + d2 + '.'],
    ];
    const task = message(
      'Escribe a tu equipo dos párrafos en inglés. Primero, ' +
        ['fotos listas', 'letreros listos', 'apuntes listos', 'etiquetas listas'][i] +
        ', pero aún falta aprobación. Luego, revisión de ' +
        items[i] +
        ' el ' +
        ['viernes', 'lunes', 'miércoles', 'sábado'][i] +
        ' y apertura el ' +
        ['sábado', 'martes', 'jueves', 'domingo'][i] +
        '. Usa However y and. Separa los párrafos con una línea en blanco.',
      [[intro, barrier, ...dates]],
      undefined,
      [[intro, barrier.map((s) => s.replace('However, ', '')), ...dates]],
    );
    const separate = (a: string) => a.replace('. We will', '.\n\nWe will');
    return {
      ...task,
      answers: task.answers.map(separate),
      alternatives: task.alternatives?.map(separate),
    };
  },
  ['Luz', 'What is holding us up?', '¿Qué nos está retrasando?'],
);
export const approval = write(
  'investigate',
  'approval',
  'status',
  'Empieza con Is y pregunta si está lista la versión indicada.',
  ['question_order'],
  (i) =>
    one(
      'Pregunta si ya está lista ' +
        ['la versión final', 'la carpeta del proyecto', 'la foto', 'la versión aprobada'][i] +
        '. Usa Is.',
      [
        'Is ' +
          ['the final version', 'the project folder', 'the photo', 'the approved version'][i] +
          ' ready?',
        ...[[], ['Is the folder ready?'], ['Is the photograph ready?'], []][i],
      ],
    ),
  [
    'Haru',
    'No. The project folder only has a draft. Approval is still pending.',
    'No. La carpeta del proyecto solo tiene un borrador. La aprobación sigue pendiente.',
  ],
);
export const assign = write(
  'investigate',
  'assign',
  'owner',
  'Nombra al responsable y usa will más el verbo base.',
  ['gallery_base'],
  (i) =>
    one(
      'Propón el relevo solicitado. ' +
        names[i] +
        ' terminará ' +
        ['los pies de foto', 'las etiquetas', 'los letreros', 'las fotos'][i] +
        '. Usa will.',
      [
        names[i] + ' will finish the ' + products[i] + '.',
        names[i] + ' will finish the ' + products[i] + ' instead.',
      ],
    ),
  [
    'Sam',
    'Agreed. I will finish the captions. We can use the signs instead of the drawing.',
    'De acuerdo. Terminaré los pies de foto. Podemos usar los letreros en lugar del dibujo.',
  ],
);
export const report = write(
  'handover',
  'report',
  'report',
  'Mantén el sujeto y usa asked us not to. Con told se entiende, pero practica la petición con asked.',
  ['reported_form'],
  (i) => {
    const act = ['share the draft', 'use the flash', 'share the photos', 'use the folder'][i],
      who = ['Haru', 'Eva', 'Sam', 'Luz'][i];
    const a = [
      act + '.',
      ...(i === 2 ? ['share the photographs.'] : i === 3 ? ['use the project folder.'] : []),
    ];
    return message(
      'Informa con asked que ' +
        who +
        ' nos pidió no ' +
        ['compartir el borrador', 'usar el flash', 'compartir las fotos', 'usar la carpeta'][i] +
        '.',
      [[[who], ['asked us not to', 'asked us to not'], a]],
      undefined,
      [[[who], ['told us not to', 'told us to not'], a]],
    );
  },
);
export const delivery = write(
  'handover',
  'delivery',
  'handover',
  'Ordena con First, Next y Finally. Distingue finished y must finish. Vincula will print con if y conserva el diario privado.',
  ['gallery_base', 'gallery_link'],
  (i) => {
    const a = rotate(i),
      b = names[i],
      c = names[(i + 3) % 4],
      done = products[(i + 3) % 4],
      due = products[i],
      print = products[(i + 1) % 4];
    const actions = approvalClauses(
      'if we',
      c + ' will print the ' + print,
      ['receive', 'get', 'have'],
      'Finally, ',
    );
    return message(
      'Deja un traspaso conectado para el turno siguiente. Primero, ' +
        a +
        ' terminó ' +
        items[(i + 3) % 4] +
        '. Luego, ' +
        b +
        ' debe terminar ' +
        items[i] +
        '. Por último, ' +
        c +
        ' imprimirá ' +
        items[(i + 1) % 4] +
        ' si recibimos aprobación. Pide mantener el diario en privado. Usa First, Next, Finally e if.',
      [1, 0].map((order) => [
        [
          'First, ' + a + ' finished the ' + done + '.',
          'First, ' + a + ' has finished the ' + done + '.',
        ],
        [
          'Next, ' + b + ' must finish the ' + due + '.',
          'Next, ' + b + ' has to finish the ' + due + '.',
        ],
        actions.map((pair) => pair[order]),
        [
          'Keep the journal private.',
          'Please keep the journal private.',
          'Keep the travel journal private.',
          'Keep the journal and the drawing private.',
        ],
      ]),
    );
  },
  [
    'Haru',
    'You mentioned two people before me. Who will finish the captions?',
    'Mencionaste a dos personas antes que a mí. ¿Quién terminará los pies de foto?',
  ],
);
export const who = write(
  'handover',
  'who',
  'owner',
  'Usa el nombre o un pronombre claro y will finish.',
  [],
  (i) =>
    one('Responde a la primera duda. Confirma que ' + names[i] + ' terminará ' + items[i] + '.', [
      names[i] + ' will finish the ' + products[i] + '.',
      names[i] + ' will finish them.',
      ...(i === 0 ? ['He will finish the captions.', 'He will finish them.'] : []),
    ]),
  [
    'Haru',
    'And what will we use if we do not get approval?',
    '¿Y qué usaremos si no recibimos aprobación?',
  ],
);
export const conditional = write(
  'handover',
  'conditional',
  'condition',
  'Unless equivale a if we do not. Mantén el resultado vinculado a la falta de aprobación.',
  ['gallery_base'],
  (i) => {
    const a = 'we will use the ' + products[(i + 2) % 4];
    const clauses = (condition: string) => approvalClauses(condition, a, ['receive', 'get']).flat();
    return one(
      'Sin aprobación, usaremos ' + items[(i + 2) % 4] + '. Responde con Unless.',
      clauses('unless we'),
      clauses('if we do not'),
    );
  },
  [
    'Haru',
    'Good. No printing without approval. Keep the drawing private too.',
    'Bien. No se imprime sin aprobación. Mantén el dibujo en privado también.',
  ],
);
export const clarify = write(
  'change',
  'clarify',
  'indirect',
  'Usa Could you confirm whether y luego sujeto más is. Evita invertir ese orden.',
  ['gallery_indirect'],
  (i) => {
    const subject = ['the side door', 'the garden', 'the studio', 'the library'][i],
      adj = ['open', 'available', 'available', 'open'][i];
    return message(
      'Pregunta de manera indirecta si ' +
        [
          'la puerta lateral está abierta',
          'el jardín está disponible',
          'el estudio está disponible',
          'la biblioteca está abierta',
        ][i] +
        '. Usa whether.',
      [
        [
          ['Could you confirm whether', 'Could you tell me whether', 'Do you know whether'],
          [subject + ' is ' + adj + '?'],
        ],
      ],
      undefined,
      [
        [
          [
            'Is ' + subject + ' ' + adj + '?',
            ...['Could you confirm', 'Could you tell me', 'Do you know'].map(
              (start) => start + ' if ' + subject + ' is ' + adj + '?',
            ),
          ],
        ],
      ],
    );
  },
  [
    'Haru',
    'Yes, the side door is open. The studio is available on Saturday.',
    'Sí, la puerta lateral está abierta. El estudio está disponible el sábado.',
  ],
);
const old = ['gallery', 'studio', 'library', 'main hall'],
  fresh = ['studio', 'garden', 'main hall', 'library'],
  reasons = ['closed', 'full', 'closed', 'closed'];
const places = [
  'galería al estudio',
  'estudio al jardín',
  'biblioteca al salón principal',
  'salón principal a la biblioteca',
];
const because = (i: number) => 'because the ' + old[i] + ' is ' + reasons[i];
export const revise = write(
  'change',
  'revise',
  'negotiate',
  'Pregunta con Could we use, explica con because y mantén la causa correcta.',
  ['request_form'],
  (i) =>
    message(
      'Propón cambiar de ' +
        places[i] +
        ' porque el lugar anterior ' +
        (i === 1 ? 'está lleno' : 'está cerrado') +
        '. Pregunta con Could we use y because.',
      [
        [
          ['Could we use the ' + fresh[i], 'Could we use the ' + fresh[i] + ' instead'],
          [because(i) + '?', because(i) + ' for repairs?'].slice(0, i === 1 ? 1 : 2),
        ],
      ],
      undefined,
      [
        [
          ['Can we use the ' + fresh[i], 'Can we use the ' + fresh[i] + ' instead'],
          [because(i) + '?', because(i) + ' for repairs?'].slice(0, i === 1 ? 1 : 2),
        ],
      ],
    ),
  [
    'Haru',
    'Agreed. Please let Eva know and bring the signs.',
    'De acuerdo. Avísale a Eva y trae los letreros.',
  ],
);
export const notify = write(
  'change',
  'notify',
  'b1-check',
  'Describe la decisión con agreed. Cita el aviso, explica con because y termina con Please bring.',
  ['gallery_link'],
  (i) => {
    const place = fresh[i],
      reason = 'the ' + old[i] + ' is ' + reasons[i],
      file = products[(i + 2) % 4];
    const source = [
      'the notice says ' + reason + '.',
      'the latest notice says ' + reason + '.',
      'the notice says ' + reason + ' for repairs.',
    ].slice(0, i === 1 ? 2 : 3);
    const reminder = [
      'Please bring the ' + file + '.',
      'Please bring the ' + file + ' to the ' + place + '.',
      'Please bring the ' + file + ' and keep the photos private.',
    ];
    const name = ['Eva', 'Sam', 'Luz', 'Haru'][i];
    const decisions = [
      'we agreed to use the ' + place,
      'we agreed to use the ' + place + ' instead',
    ];
    return message(
      'Escribe a ' +
        ['Eva', 'Sam', 'Luz', 'Haru'][i] +
        ' en su ausencia. Acordamos usar ' +
        ['el estudio', 'el jardín', 'el salón principal', 'la biblioteca'][i] +
        ' porque el aviso dice que el lugar anterior ' +
        (i === 1 ? 'está lleno' : 'está cerrado') +
        '. Pide traer ' +
        items[(i + 2) % 4] +
        '. Usa agreed, because y Please bring.',
      [
        [
          decisions.flatMap((d) => [d[0].toUpperCase() + d.slice(1), name + ', ' + d]),
          ['because'],
          source,
          reminder,
        ],
        [
          ['Because', name + ', because'],
          source.map((s) => s.slice(0, -1) + ','),
          decisions.map((d) => d + '.'),
          reminder,
        ],
      ],
    );
  },
  [
    'Eva',
    'Thanks for the update. I will bring the signs and keep the drawing private.',
    'Gracias por avisarme. Llevaré los letreros y mantendré el dibujo en privado.',
  ],
);
