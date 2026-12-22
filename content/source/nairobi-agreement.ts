import { choice, journal, oral, series, task, type Task } from './nairobi-activities';
import { line, requirements } from './nairobi-lessons';

const resolve =
  'Reconoce la necesidad de ambas personas. La propuesta solo se vuelve acuerdo cuando la persona acepta.';
const continuity =
  'Comprueba los tramos sin dejar huecos, conserva el turno aceptado y llama a Wanjiku si David se retrasa.';
const options =
  'Thursday update. David will take over at ten thirty. Amina needs her notes at the workshop. Sam needs his photos there. You can take one folder.\n\nPlan A. Amina could stay until ten thirty. Plan B. Sam could cover the desk from ten to ten thirty.';
const listen = (audio: string, prompt: string, answers: [string, string, string]) =>
  choice(prompt, '', answers, resolve, audio);
const prepare = series(
  'agreement',
  'needs-listen',
  listen(
    'Amina wants to help, but her notes need to get to the workshop. Sam can help if his photos get there. Neither wants to leave the desk empty.',
    'Luz · ¿Qué preocupa a ambas personas y qué quieren evitar?',
    [
      'Que sus materiales lleguen al taller sin dejar sola la mesa.',
      'Que David abra la mesa.',
      'Que Wanjiku se lleve la lista.',
    ],
  ),
  [
    listen('Sam needs his photos.', '¿Qué necesita Sam?', [
      'Sus fotos.',
      'Sus apuntes.',
      'Una lista.',
    ]),
    listen('Amina can stay if her notes get to the workshop.', '¿Qué condición pone?', [
      'Que sus apuntes lleguen al taller.',
      'Que lleven sus fotos.',
      'Que el taller se cancele.',
    ]),
    listen('Both want to help, but neither can stay until noon.', '¿En qué coinciden?', [
      'Quieren ayudar pero no hasta el mediodía.',
      'No quieren ayudar.',
      'Ambos aceptan quedarse hasta las doce.',
    ]),
  ],
);
type Pair = [string, string];
function negotiate(
  name: string,
  prompt: string,
  answers: Pair,
  replies: [Pair, Pair],
  status: 'proposed' | 'offered' | 'confirmed',
  passage?: string,
) {
  const step = task('agreement', name, {
    prompt,
    answers,
    feedback: resolve,
    passage,
    fact: 'plan_agreement',
  });
  step.storyReplies = replies.map(([en, es], i) => ({
    speaker: i ? 'Sam' : 'Amina',
    answers: [answers[i]],
    line: line(en, es),
  }));
  step.agreements = step.storyReplies.map(({ answers }, i) => ({
    answers,
    record: { kind: 'coverage', plan: i ? 'B' : 'A', status, update: 'June 11' },
  }));
  return step;
}
const proposal = negotiate(
  'choose',
  'Propón un plan. Usa I suggest asking Amina to stay o I suggest asking Sam to help. Escucha la objeción.',
  ['I suggest asking Amina to stay.', 'I suggest asking Sam to help.'],
  [
    [
      'I need my notes at the workshop before eleven. How could I stay?',
      'Necesito mis apuntes en el taller antes de las once. ¿Cómo podría quedarme?',
    ],
    [
      'My photos have to get to the workshop. How would I get them there?',
      'Mis fotos tienen que llegar al taller. ¿Cómo las haría llegar?',
    ],
  ],
  'proposed',
  options,
);
const offer = negotiate(
  'offer',
  'Responde a la objeción o cambia de plan. Reconoce la preocupación con I understand. Ofrece llevar los apuntes de Amina o las fotos de Sam con I will take your notes / your photos to the workshop.',
  [
    'I understand. I will take your notes to the workshop.',
    'I understand. I will take your photos to the workshop.',
  ],
  [
    [
      'That would help. What time would David take over?',
      'Eso ayudaría. ¿A qué hora llegaría David?',
    ],
    [
      'That could work. What time would you need me?',
      'Eso podría funcionar. ¿A qué hora me necesitarían?',
    ],
  ],
  'offered',
  options,
);
const confirm = negotiate(
  'confirm',
  'Pide el sí de la persona a quien ofreciste ayuda. Para A usa Amina, can you stay until …? Para B usa Sam, can you cover the desk from … to …? Escribe las horas en palabras.',
  ['Amina, can you stay until ten thirty?', 'Sam, can you cover the desk from ten to ten thirty?'],
  [
    [
      'Yes, I agree. I will stay until ten thirty. Please take my notes.',
      'Sí, de acuerdo. Me quedo hasta las diez y media. Por favor, lleva mis apuntes.',
    ],
    [
      'Yes, I agree. I will cover the desk from ten to ten thirty. Please take my photos.',
      'Sí, de acuerdo. Cubriré la mesa de diez a diez y media. Por favor, lleva mis fotos.',
    ],
  ],
  'confirmed',
);
const coverage = [
  'Amina will cover the desk until ten thirty. David will take over at ten thirty.',
  'Amina will cover the desk until ten. Sam will cover the desk from ten to ten thirty. David will take over at ten thirty.',
];
const fallback = ['If David is late, call Wanjiku.', 'Call Wanjiku if David is late.'];
const handovers = fallback.flatMap((f) => coverage.map((c) => c + ' ' + f));
const contingency = (person: string, contact: string): Task => ({
  prompt:
    'Otro evento · Si ' +
    person +
    ' llega tarde, llama a ' +
    contact +
    '. Usa if, is late y call. Puedes empezar con la instrucción.',
  answers: [
    'If ' + person + ' is late, call ' + contact + '.',
    'Call ' + contact + ' if ' + person + ' is late.',
  ],
  feedback: 'Con if usa presente para la condición y call para la instrucción.',
  form: 'time_clause',
  fact: 'plan_agreement',
});
const handover = series(
  'agreement',
  'handover',
  {
    prompt:
      'Cierra el turno confirmado en inglés. Escribe por orden quién cubre la mesa (will cover the desk until, y para Sam from … to …), quién releva (will take over at) y qué hacer si David llega tarde (if … is late, call Wanjiku). Escribe las horas en palabras. Puedes invertir la última condición.',
    answers: handovers,
    partial: coverage,
    form: 'time_clause',
    fact: 'plan_agreement',
    feedback: continuity,
  },
  [contingency('Sam', 'Luz'), contingency('Amina', 'Sam'), contingency('Luz', 'David')],
);
handover.agreements = coverage.map((_, i) => ({
  answers: handovers.filter((_, j) => j % 2 === i),
  record: { kind: 'coverage', plan: i ? 'B' : 'A', status: 'final', update: 'June 11' },
}));
const messages = coverage.map(
  (turns, i) =>
    'Amina will open the desk by eight thirty. ' +
    turns +
    ' I will take ' +
    (i ? 'Sam’s photos' : 'Amina’s notes') +
    ' to the workshop.\n\nAmina can open provided that David emails her the sign-in sheet by Friday afternoon. If the sheet is missing or David is late, call Wanjiku.',
);
const message = journal(
  'agreement',
  'Escribe al equipo en dos párrafos separados con una línea vacía. Primero resume apertura, turnos y ayuda confirmada. Luego indica responsable, destinataria, lista, plazo, condición y alternativa.',
  '¿Explicaste el compromiso sin afirmar que ya llegó la lista? Revisa los nombres, la continuidad, la carpeta y a quién llamar si hay retrasos.',
  messages[0],
);
message.exercise.acceptedAnswers = messages;
message.requires = requirements('agreement', messages);
export const agreement = [
  task(
    'agreement',
    'common',
    choice(
      'Ensayo · Parafrasea sin culpar a nadie.',
      'Amina needs to leave. Sam needs help with his photos.',
      [
        'Amina necesita irse y Sam necesita ayuda con las fotos.',
        'Sam se negó a trabajar.',
        'Amina ya aceptó quedarse.',
      ],
      resolve,
    ),
    'coach',
  ),
  prepare,
  series(
    'agreement',
    'check',
    choice(
      'Contrasta las dos propuestas. ¿Qué condición es común?',
      options,
      [
        'Alguien debe llevar una carpeta al taller y confirmar el turno.',
        'Ambos deben quedarse hasta las once.',
        'David toma el turno a las diez.',
      ],
      resolve,
    ),
    [
      choice(
        '¿Qué hace falta?',
        'Amina needs help with her notes.',
        ['Ayuda con los apuntes.', 'Un relevo.', 'Fotos.'],
        resolve,
      ),
      choice(
        '¿Qué pide Sam?',
        'Sam can help if you take his photos.',
        ['Llevar sus fotos.', 'Traer sus apuntes.', 'Cambiar el plazo.'],
        resolve,
      ),
      choice(
        '¿Qué tienen en común?',
        'Neither can stay until noon.',
        [
          'Ambos tienen que salir antes de las doce.',
          'Ambos aceptaron.',
          'Ambos pueden quedarse hasta las doce.',
        ],
        resolve,
      ),
    ],
  ),
  proposal,
  offer,
  confirm,
  handover,
  message,
  oral(
    'agreement',
    'Cuenta las dos necesidades y el acuerdo en voz alta. ¿Dejaste algún hueco? Compara tu versión con el relevo guardado.',
    handovers[0],
    handovers[1],
  ),
];
export const cleanup = [
  task(
    'cleanup',
    'transfer',
    choice(
      'Compara los dos mensajes. ¿Qué falta para el relevo?',
      'Luz needs to leave at noon. Sam will take over if someone brings the keys.',
      ['Una persona que lleve las llaves.', 'Que Luz se quede.', 'Que Sam salga al mediodía.'],
      resolve,
    ),
  ),
  task('cleanup', 'keys', {
    prompt:
      'Ofrece llevar las llaves si Sam se hace cargo al mediodía. Usa I will bring the keys, if, Sam takes over y at noon. Puedes empezar por la condición.',
    answers: [
      'I will bring the keys if Sam takes over at noon.',
      'If Sam takes over at noon, I will bring the keys.',
    ],
    feedback: 'Después de if usa presente. Marca el relevo con at.',
    form: 'time_clause',
    fact: 'plan_agreement',
  }),
  oral(
    'cleanup',
    'Confirma con Sam el intercambio y menciona qué sigue pendiente.',
    'Sam, can you take over at noon if I bring the keys? We still need your approval.',
  ),
];
