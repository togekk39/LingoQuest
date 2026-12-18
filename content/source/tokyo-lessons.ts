import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export type Topic = 'permission' | 'preference' | 'summarize-project' | 'handover' | 'b1-check';
export type Scene =
  'arrival' | 'limits' | 'choice' | 'progress' | 'investigate' | 'handover' | 'change';
const unitId = (t: Topic) =>
  'lq-tokyo-' + (['permission', 'preference'].includes(t) ? 'permission' : 'collaboration');
export const objective = (t: Topic) => unitId(t) + '.' + t;
type Pair = [string, string];
type Word = [string, string, string, string];
type Lesson = {
  title: string;
  prerequisites: string[];
  words: Word[];
  review: Word[];
  explanation: string;
  examples: Pair[];
  forms: Record<string, [string, string, number | number[]]>;
  conversation: [Pair, Pair];
};
const privacy: Word = [
  'private',
  'de uso privado',
  'Keep this photo private.',
  'Mantén esta foto en privado.',
];
const priority: Word = [
  'priority',
  'prioridad',
  'Safety is our priority.',
  'La seguridad es nuestra prioridad.',
];
const pending: Word = [
  'pending',
  'pendiente de una decisión',
  'The request is still pending.',
  'La solicitud sigue pendiente.',
];
const approval: Word = [
  'approval',
  'aprobación',
  'We need written approval.',
  'Necesitamos aprobación por escrito.',
];
export const modules: Record<Topic, Lesson> = {
  permission: {
    title: 'Pide permiso y respeta los límites',
    prerequisites: [
      'lq-toronto-signup.rules:form',
      'lq-rome-problems.negotiate:s',
      'lq-cairo-instructions.unless:form',
    ],
    words: [
      [
        'permission',
        'permiso para hacer algo',
        'Ask for permission first.',
        'Primero pide permiso.',
      ],
      [
        'consent',
        'consentimiento de la persona',
        'Do we have her consent?',
        '¿Tenemos su consentimiento?',
      ],
      [
        'flash',
        'flash de la cámara',
        'Please turn off the flash.',
        'Por favor, desactiva el flash.',
      ],
      [
        'post online',
        'publicar en internet',
        'Can I post this online?',
        '¿Puedo publicar esto en internet?',
      ],
      privacy,
    ],
    review: [
      ['photo', 'foto', 'May I take a photo?', '¿Puedo tomar una foto?'],
      ['workshop', 'taller', 'The workshop is open.', 'El taller está abierto.'],
      ['audience', 'público', 'Who is the audience?', '¿A quién está dirigido?'],
    ],
    explanation:
      'En el taller, Can I es cotidiano, Could I suaviza la petición y May I suena más formal. Después de I usa el verbo base sin to. Con Would it be okay if usa el pasado took para dar distancia. Explica para qué quieres la foto. Un permiso para tu diario no incluye a otras personas ni permite publicar. Si te dicen que no, reconoce el límite sin insistir.',
    examples: [
      ['Can I take a photo?', '¿Puedo tomar una foto?'],
      ['Could I take a photo?', '¿Podría tomar una foto?'],
      ['May I take a photo?', '¿Me permite tomar una foto?'],
      ['Would it be okay if I took a photo?', '¿Le parecería bien que tomara una foto?'],
      ["You can take a photo, but don't use the flash.", 'Puedes tomar una foto, pero sin flash.'],
      [
        'You may photograph the display as long as no visitors are in the picture.',
        'Puedes fotografiar la exhibición siempre que no aparezcan visitantes.',
      ],
      ['Please keep the photo private.', 'Por favor, mantén la foto en privado.'],
      [
        "You can take the photo, but you can't post it online.",
        'Puedes tomar la foto, pero no publicarla en internet.',
      ],
      [
        "We haven't received permission to share it yet.",
        'Todavía no recibimos permiso para compartirla.',
      ],
      ["Of course. I won't take your picture.", 'Claro. No te tomaré una foto.'],
    ],
    forms: {
      permission: ['modal + I + base verb', 'Pedir permiso con el registro indicado', [0, 1, 2, 3]],
      scope: ['can + action + but + limit', 'Reconocer los límites del permiso', [4, 5, 6, 7]],
      refusal: ['acknowledgment + will not', 'Aceptar una negativa', 9],
    },
    conversation: [
      ['Could I share this photo?', '¿Podría compartir esta foto?'],
      ['No, please keep it private.', 'No, por favor mantenla en privado.'],
    ],
  },
  preference: {
    title: 'Propón una alternativa que funcione para ambas partes',
    prerequisites: [
      'lq-tokyo-permission.permission:s',
      'lq-paris-recommendations.recommend:form',
      'lq-london-disruptions.conditions:s',
    ],
    words: [
      ['would rather', 'preferir hacer algo', 'I would rather stay.', 'Preferiría quedarme.'],
      ['by choice', 'por decisión propia', 'She came by choice.', 'Ella vino porque quiso.'],
      [
        'wait until',
        'esperar hasta que',
        'Wait until the room is empty.',
        'Espera hasta que la sala esté vacía.',
      ],
      ['avoid', 'evitar', 'Avoid taking photos of people.', 'Evita tomar fotos de personas.'],
      ['comfortable', 'a gusto', 'Are you comfortable with that?', '¿Te sientes a gusto con eso?'],
    ],
    review: [
      privacy,
      [
        'alternative',
        'otra opción',
        'We have a safe alternative.',
        'Tenemos una alternativa segura.',
      ],
      priority,
    ],
    explanation:
      'Con would rather o I’d rather va el verbo base. Di wait, sin to ni -ing. Para negar, pon not antes del verbo, sin don’t. Con prefer elige un sustantivo, un verbo con -ing o to más verbo. Evita prefer wait. Una preferencia admite negociación, una negativa sobre tu imagen se respeta. Explica el motivo con because y ofrece una solución con We could.',
    examples: [
      ["I'd rather wait.", 'Preferiría esperar.'],
      ['I would rather not be in the photo.', 'Preferiría no salir en la foto.'],
      ['I prefer waiting.', 'Prefiero esperar.'],
      ['I prefer the second option.', 'Prefiero la segunda opción.'],
      ["I'd prefer to come back later.", 'Preferiría volver después.'],
      [
        "I'd rather wait until the room is empty.",
        'Preferiría esperar hasta que se vacíe la sala.',
      ],
      [
        'I prefer to wait because the room is crowded.',
        'Prefiero esperar porque la sala está llena.',
      ],
      [
        'We could use an approved image instead.',
        'Podríamos usar una imagen aprobada en su lugar.',
      ],
    ],
    forms: {
      preference: ['would rather + base verb', 'Expresar una preferencia y su motivo', [0, 1, 5]],
      prefer: ['prefer + noun or verb-ing', 'Preferir una opción o actividad', [2, 3, 4]],
      offer: ['we could + alternative', 'Proponer una alternativa compatible', 7],
    },
    conversation: [
      ["I'd rather not appear in the photo.", 'Preferiría no salir en la foto.'],
      ['We could photograph the empty display.', 'Podríamos fotografiar la exhibición vacía.'],
    ],
  },
  'summarize-project': {
    title: 'Resume el avance y los próximos pasos',
    prerequisites: [
      'lq-cairo-instructions.adapt:l',
      'lq-paris-recommendations.recommend:r',
      'lq-rome-problems.followup:w',
    ],
    words: [
      ['overview', 'panorama general', 'Give us a quick overview.', 'Danos un resumen general.'],
      ['progress', 'avance', 'We made good progress.', 'Avanzamos bastante.'],
      [
        'milestone',
        'logro o etapa importante',
        'Opening day is our next milestone.',
        'La inauguración es nuestro próximo gran paso.',
      ],
      [
        'obstacle',
        'obstáculo',
        'Time is our main obstacle.',
        'El tiempo es nuestro mayor obstáculo.',
      ],
      [
        'outstanding',
        'que queda por resolver',
        'One task is still outstanding.',
        'Todavía queda una tarea por resolver.',
      ],
    ],
    review: [
      pending,
      ['report', 'informe', 'The report is ready.', 'El informe está listo.'],
      priority,
    ],
    explanation:
      'Abre cada párrafo con su tema. En el primero resume el avance y separa la decisión del antecedente. En el segundo conecta lo pendiente con el siguiente paso. Because da una causa. However introduce un contraste entre oraciones. Although anuncia una concesión dentro de la misma oración. No uses because si las dos ideas se contradicen.',
    examples: [
      [
        'The photos are ready. However, we still need approval.',
        'Las fotos están listas. Sin embargo, aún necesitamos aprobación.',
      ],
      [
        'We decided to wait because the room was crowded.',
        'Decidimos esperar porque la sala estaba llena.',
      ],
      [
        "Although the draft is ready, we can't publish it yet.",
        'Aunque el borrador está listo, aún no podemos publicarlo.',
      ],
      [
        'Our next step is to check the captions.',
        'Nuestro próximo paso es revisar los pies de foto.',
      ],
      [
        'The team will meet on Friday and open on Saturday.',
        'El equipo se reunirá el viernes y abrirá el sábado.',
      ],
    ],
    forms: {
      'summarize-project': [
        'progress + however + obstacle',
        'Conectar el avance con el obstáculo',
        [0, 2],
      ],
      milestone: ['will + action + date', 'Relacionar hechos y fechas', 4],
      reason: ['because + reason', 'Explicar por qué se tomó la decisión', 1],
    },
    conversation: [
      ['How is the exhibit coming along?', '¿Cómo va la exposición?'],
      [
        'The photos are ready, but the captions still need work.',
        'Las fotos están listas, pero falta ajustar los pies de foto.',
      ],
    ],
  },
  handover: {
    title: 'Entrega el proyecto con responsables y condiciones',
    prerequisites: [
      'lq-tokyo-collaboration.summarize-project:w',
      'lq-tokyo-permission.preference:s',
      'lq-rome-problems.followup:w',
      'lq-miami-experiences.ready:form',
    ],
    words: [
      ['handover', 'traspaso de tareas', 'The handover is tomorrow.', 'El traspaso es mañana.'],
      ['draft', 'borrador', 'This is only a draft.', 'Es solo un borrador.'],
      [
        'folder',
        'carpeta de archivos',
        'Check the project folder.',
        'Consulta la carpeta del proyecto.',
      ],
      approval,
      ['remains', 'queda por hacer', 'What remains to be done?', '¿Qué falta por hacer?'],
    ],
    review: [
      ['confirm', 'confirmar', 'Could you confirm the change?', '¿Podrías confirmar el cambio?'],
      privacy,
      pending,
    ],
    explanation:
      'Nombra a cada responsable antes de usar he o she. It retoma un objeto y them, varios. First, next y finally ordenan las tareas. Told y asked llevan persona y to con el verbo base. Para prohibir, coloca not antes de to. Con said that explica el mensaje con sujeto y verbo. If indica la condición para actuar. Unless equivale a if not.',
    examples: [
      ['Haru asked us not to use the flash.', 'Haru nos pidió que no usáramos el flash.'],
      [
        'Eva told me to keep the photos private.',
        'Eva me dijo que mantuviera las fotos en privado.',
      ],
      ['She said that we still needed approval.', 'Dijo que aún necesitábamos aprobación.'],
      [
        'The coordinator asked us to check the folder first.',
        'La coordinadora nos pidió revisar primero la carpeta.',
      ],
      [
        "If we receive approval, we'll include the photo.",
        'Si nos dan permiso, incluiremos la foto.',
      ],
      [
        "Unless we receive approval, we'll use the other image.",
        'A menos que nos den permiso, usaremos la otra imagen.',
      ],
      [
        'We can finish the exhibit without publishing the photo.',
        'Podemos terminar la exposición sin publicar la foto.',
      ],
      [
        "If the contributor can't come, Sam will take over.",
        'Si la persona que colabora no puede venir, Sam se hará cargo.',
      ],
      [
        'First, check the draft. Next, ask for approval. Finally, print it.',
        'Primero revisa el borrador. Luego pide aprobación. Por último, imprímelo.',
      ],
    ],
    forms: {
      handover: ['first + next + finally', 'Ordenar el traspaso de tareas', 8],
      report: ['asked + recipient + not to', 'Conservar destinatario y negación', [0, 1, 2, 3]],
      condition: ['if + present + will', 'Distinguir condiciones positivas y negativas', [4, 5, 7]],
      owner: ['subject + will + task', 'Asignar la tarea a la persona indicada', 7],
      status: ['still + need + approval', 'Distinguir lo pendiente de lo rechazado', 2],
    },
    conversation: [
      ['Is the final version in the folder?', '¿Está la versión final en la carpeta?'],
      [
        "No, it's a draft. We still need approval.",
        'No, es un borrador. Todavía necesitamos aprobación.',
      ],
    ],
  },
  'b1-check': {
    title: 'Aclara una contradicción y negocia un nuevo plan',
    prerequisites: [
      'lq-tokyo-collaboration.handover:s',
      'lq-singapore-followup.checkback:s',
      'lq-rome-problems.background:w',
      'lq-paris-recommendations.agree-view:s',
      'lq-london-disruptions.confirm-info:l',
    ],
    words: [
      [
        'constraint',
        'limitación que afecta al plan',
        'Space is our main constraint.',
        'El espacio es nuestra principal limitación.',
      ],
      [
        'revised plan',
        'plan actualizado',
        'Here is our revised plan.',
        'Aquí está nuestro plan actualizado.',
      ],
      [
        'misunderstanding',
        'malentendido',
        'There was a misunderstanding about the time.',
        'Hubo un malentendido sobre la hora.',
      ],
    ],
    review: [
      approval,
      priority,
      ['exception', 'excepción', 'Is there an exception?', '¿Hay alguna excepción?'],
    ],
    explanation:
      'Compara quién dio cada dato y cuándo. Pregunta por lo que falta. En una pregunta indirecta usa whether y sujeto antes del verbo. Después de which folder conserva we should, sin invertirlos. Si who es el sujeto, va seguido de is. Cuenta el plan anterior en pasado, explica el cambio con because y ofrece una opción con Could we. Al informar a alguien ausente, conserva los límites y el paso siguiente.',
    examples: [
      [
        'Could you tell me whether the final version is ready?',
        '¿Podrías decirme si está lista la versión final?',
      ],
      [
        'Do you know who is responsible for the captions?',
        '¿Sabes quién se encarga de los pies de foto?',
      ],
      [
        'Could you confirm which folder we should use?',
        '¿Podrías confirmar qué carpeta debemos usar?',
      ],
      ['Is the room available?', '¿Está disponible la sala?'],
      [
        'Could you confirm whether the room is available?',
        '¿Podrías confirmar si está disponible la sala?',
      ],
      ['Could we meet outside instead?', '¿Podríamos reunirnos afuera en su lugar?'],
      [
        'We moved because the hall was closed.',
        'Nos cambiamos de lugar porque el salón estaba cerrado.',
      ],
      ["If it rains, we'll use the studio.", 'Si llueve, usaremos el estudio.'],
    ],
    forms: {
      'b1-check': ['past change + because + next step', 'Explicar un cambio y lo que sigue', 6],
      indirect: [
        'could you confirm whether + subject + verb',
        'Pedir una aclaración indirecta',
        [0, 1, 2, 4],
      ],
      negotiate: ['could we + verb + instead', 'Negociar un nuevo acuerdo', 5],
    },
    conversation: [
      [
        'Could you tell me whether we can use the studio?',
        '¿Podrías decirme si podemos usar el estudio?',
      ],
      [
        'Yes, as long as the photos stay private.',
        'Sí, siempre que las fotos sigan siendo privadas.',
      ],
    ],
  },
};
const definitions = new Map<string, RpgFormalDefinition>();
function define(
  id: string,
  kind: RpgFormalDefinition['kind'],
  labelEs: string,
  examples: Translation[],
  form?: string,
): Ref {
  if (!definitions.has(id))
    definitions.set(id, { id, kind, labelEs, examples, forms: form ? [form] : [] });
  return form ? { id, form } : { id };
}
const slug = (term: string) => term.toLowerCase().replace(/ +/g, '-');
function prepare(topic: Topic, index: number) {
  const m = modules[topic],
    id = objective(topic),
    examples = m.examples.map(([en, es]) => line(en, es));
  const rule = define('grammar.tokyo.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(
        key === topic ? id : 'pattern.tokyo.' + key,
        'pattern',
        label,
        (Array.isArray(n) ? n : [n]).map((i) => examples[i]),
        form,
      ),
    ]),
  );
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.tokyo.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'tokyo.' + slug(term),
    en: term,
    es: meaning,
    example,
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId: unitId(topic),
    title: m.title,
    objectiveEs: m.title,
    contextEs: 'Tokio · ' + m.title,
    cefr: 'B1',
    order: 58 + index,
    introEs: m.explanation,
    examples,
    estimatedMinutes: 15,
    grammar: {
      skillId: rule.id,
      prerequisiteSkillIds: m.prerequisites,
      explanationEs: m.explanation,
      examples,
    },
    vocabulary: items,
    dialogue: m.conversation.map(([en, es], i) => ({
      speaker: i ? 'Luz' : 'Sam',
      en,
      es,
      glosses: [],
    })),
    speakingText: examples[0].en,
    exercises: [
      {
        id: exerciseId,
        type: 'meaning',
        skillId: id,
        dimension: 'vocabulary_recognition',
        vocabularyIds: [items[0].id],
        promptEs: '¿Qué significa «' + items[0].en + '»?',
        optionsLanguage: 'es',
        options: items.slice(0, 3).map((w, i) => ({ id: String(i), text: w.es })),
        correctOptionId: '0',
        acceptedAnswers: [items[0].es],
        feedbackEs: items[0].example.es,
        difficulty: 4,
      },
    ],
    stages: [
      { type: 'goal' },
      { type: 'vocabulary' },
      { type: 'grammar' },
      { type: 'dialogue' },
      { type: 'practice', exerciseIds: [exerciseId] },
      { type: 'speaking' },
      { type: 'recap' },
    ],
    review: { vocabularyIds: items.map((w) => w.id), skillIds: [rule.id] },
  };
  return { lesson, rule, forms, vocabulary };
}
export const units = (Object.keys(modules) as Topic[]).map(prepare);
export const unit = (topic: Topic) => units.find((u) => u.lesson.id === objective(topic))!;
export const missionId = (scene: Scene) => 'tokyo-' + scene;
export const topics: Record<Scene, Topic[]> = {
  arrival: ['permission'],
  limits: ['permission'],
  choice: ['preference'],
  progress: ['summarize-project'],
  investigate: ['handover'],
  handover: ['handover'],
  change: ['b1-check'],
};
export const vocabularyFor = (scene: Scene) => unit(topics[scene][0]).vocabulary;
type Page = [string, string, Pair[]];
const space: Page = [
  'Quién aparece y para qué',
  'Usa of para decir qué retratas y for para indicar el uso. A picture y a photograph también significan una foto. No confundas la cámara con la persona que toma la foto.',
  [
    ['A photograph of the origami display.', 'Una fotografía de la exhibición de origami.'],
    [
      'The photographer is here for the photography workshop.',
      'La fotógrafa está aquí para el taller de fotografía.',
    ],
    [
      'I took a picture for my private travel journal.',
      'Tomé una foto para mi diario de viaje privado.',
    ],
    ['Could I record the class for my notes?', '¿Podría grabar la clase para mis apuntes?'],
    ['Could I photograph the poster for my album?', '¿Podría fotografiar el cartel para mi álbum?'],
    [
      'May I take a picture of the model for my report?',
      '¿Me permite tomar una foto de la maqueta para mi informe?',
    ],
    [
      'Please ask before you take pictures here. No flash is allowed.',
      'Pregunta antes de tomar fotos aquí. Se prohíbe el flash.',
    ],
    ['Would you mind waiting outside?', '¿Te molestaría esperar afuera?'],
  ],
];
const limits: Page = [
  'Un permiso no cubre todos los usos',
  'Only limita el permiso. In public y online no equivalen a for my journal. La decisión de cada participante se respeta por separado.',
  [
    [
      "I'll keep it private. I won't share it online.",
      'La mantendré en privado. No la compartiré en internet.',
    ],
    ["No problem. I won't photograph you.", 'No hay problema. No te fotografiaré.'],
    [
      'You can photograph the exhibit without flash or visitors.',
      'Puedes fotografiar la exposición sin flash ni visitantes.',
    ],
    [
      'Only the display, with no flash and no people in the picture.',
      'Solo la exhibición, sin flash ni personas en la foto.',
    ],
    ['Please do not take a photo of me.', 'Por favor, no me tomes una foto.'],
    [
      'I understand. We can use the drawing instead.',
      'Entiendo. Podemos usar el dibujo en su lugar.',
    ],
    [
      'You may show the image at the exhibition, but not in public online.',
      'Puedes mostrar la imagen en la exposición, pero no publicarla en internet.',
    ],
  ],
];
const planning: Page = [
  'Dos prioridades',
  'Rather not se refiere a lo que quieres evitar. Para proponer otra opción usa instead. After marca el momento posterior a un evento.',
  [
    [
      "I'd rather not appear in the picture because I feel uncomfortable.",
      'Preferiría no salir en la foto porque me incomoda.',
    ],
    ['We could come back after the workshop.', 'Podríamos volver después del taller.'],
    [
      'We could use the approved drawing because it is ready.',
      'Podríamos usar el dibujo aprobado porque está listo.',
    ],
    [
      'I prefer finishing early. She prefers taking photos later.',
      'Prefiero terminar temprano. Ella prefiere tomar fotos después.',
    ],
    [
      'Only take pictures of the empty display. Keep them private.',
      'Solo toma fotos de la exhibición vacía. Mantenlas en privado.',
    ],
    [
      'We agreed to prepare the board now and return later.',
      'Acordamos preparar el tablero ahora y volver después.',
    ],
    [
      'The room is busy and the studio is full.',
      'Hay mucha gente en la sala y el estudio está lleno.',
    ],
  ],
];
const update: Page = [
  'Tu libreta de proyecto',
  'Separa tema, avance y obstáculo. We finished indica trabajo terminado. Will anuncia el siguiente paso. El día del ensayo puede ser distinto del de la apertura.',
  [
    [
      'The exhibition is on track. The team finished the labels.',
      'La exposición va según lo previsto. El equipo terminó las etiquetas.',
    ],
    [
      'We have finished the pictures. The notes are ready.',
      'Terminamos las imágenes. Los apuntes están listos.',
    ],
    [
      'We will check the signs on Monday and open on Tuesday.',
      'Revisaremos los letreros el lunes y abriremos el martes.',
    ],
    [
      'We will review the photos on Wednesday and open on Thursday.',
      'Revisaremos las fotos el miércoles y abriremos el jueves.',
    ],
    ['The gallery will open on Sunday.', 'La galería abrirá el domingo.'],
    [
      'Our plan is to check the captions first and then open the exhibit.',
      'El plan es revisar primero los pies de foto y luego abrir la exposición.',
    ],
    [
      'Last year we used the hall. This year the team chose the gallery instead.',
      'El año pasado usamos el salón. Este año el equipo eligió la galería.',
    ],
    [
      'One obstacle remains because the printer is broken.',
      'Queda un obstáculo porque la impresora está averiada.',
    ],
  ],
];
const board: Page = [
  'Lee las columnas del tablero',
  'Unavailable significa que alguien no está disponible. Rejected es rechazado. Un borrador pendiente no se ha rechazado. Distingue la tarea asignada de la terminada y el permiso del envío.',
  [
    [
      'The contributor is away and cannot come today.',
      'La persona que colabora está fuera y no puede venir hoy.',
    ],
    [
      'The first plan is out of date. Use the new board.',
      'El primer plan está desactualizado. Usa el tablero nuevo.',
    ],
    [
      'The final version is not ready. The draft is in the folder.',
      'La versión final no está lista. El borrador está en la carpeta.',
    ],
    ['Who will finish the captions?', '¿Quién terminará los pies de foto?'],
    [
      'Who will check the labels and print the signs?',
      '¿Quién revisará las etiquetas e imprimirá los letreros?',
    ],
    ['Can you confirm whether the report is ready?', '¿Puedes confirmar si está listo el informe?'],
    ['Is the photo approved or still pending?', '¿La foto está aprobada o todavía pendiente?'],
    [
      'We cannot print the poster until we receive approval.',
      'No podemos imprimir el cartel hasta recibir aprobación.',
    ],
    [
      'The photos are ready. The captions are incomplete. Printing is blocked.',
      'Las fotos están listas. Faltan pies de foto. La impresión está bloqueada.',
    ],
  ],
];
const delivery: Page = [
  'Del encargo a la entrega',
  'Con must indicas una obligación. No la sustituyas por may, que da permiso. Una tarea sigue bloqueada si depende de una aprobación pendiente.',
  [
    [
      'First, Luz finished the photos. Next, Sam must finish the captions.',
      'Primero Luz terminó las fotos. Luego Sam debe terminar los pies de foto.',
    ],
    [
      'Finally, Haru will print the labels if we receive approval.',
      'Por último, Haru imprimirá las etiquetas si recibimos aprobación.',
    ],
    [
      'Keep the journal private. Do not post the photos online.',
      'Mantén el diario en privado. No publiques las fotos en internet.',
    ],
    ['She asked me not to share the draft.', 'Me pidió que no compartiera el borrador.'],
    ['He told us not to use the flash.', 'Nos dijo que no usáramos el flash.'],
    [
      'The coordinator will check the folder before the handover.',
      'La coordinadora revisará la carpeta antes del traspaso.',
    ],
    [
      'If we do not get approval, we will use the drawing instead.',
      'Si no obtenemos aprobación, usaremos el dibujo en su lugar.',
    ],
  ],
];
const sources: Page = [
  'Correo anterior y aviso vigente',
  'Un mensaje reciente puede repetir un error. Separa lo que alguien recuerda de lo que confirma la fuente responsable. Si el aviso no habla del acceso, pregunta antes de anunciarlo.',
  [
    [
      'The email said to meet in the main hall.',
      'El correo decía que nos reuniéramos en el salón principal.',
    ],
    [
      'The latest notice says the gallery is closed for repairs.',
      'El último aviso dice que la galería está cerrada por reparaciones.',
    ],
    [
      'The meeting moved to the studio because the hall was closed.',
      'La reunión pasó al estudio porque el salón estaba cerrado.',
    ],
    [
      'We agreed to use the library instead of the gallery.',
      'Acordamos usar la biblioteca en vez de la galería.',
    ],
    [
      'Please bring the signs to the garden. Keep the photos private.',
      'Lleva los letreros al jardín. Conserva las fotos en privado.',
    ],
    [
      'Could you tell me whether the side door is open?',
      '¿Podrías decirme si está abierta la puerta lateral?',
    ],
    [
      'Could we use the small room because the studio is full?',
      '¿Podríamos usar la sala pequeña porque el estudio está lleno?',
    ],
    ['I thought we were meeting at the front desk.', 'Pensé que nos reuníamos en recepción.'],
  ],
];
const register: Page = [
  'Peticiones en otros contextos',
  'Después de if en una petición muy cortés, photographed y recorded expresan distancia y no una acción ya realizada.',
  [
    [
      'Would it be okay if I photographed the people outside?',
      '¿Le parecería bien si fotografiara a las personas afuera?',
    ],
    ['Would it be okay if I recorded the class?', '¿Le parecería bien que grabara la clase?'],
    ['No photos until the workshop is over.', 'Nada de fotos hasta que termine el taller.'],
    [
      'Yes, turn off the flash and make sure no visitors appear.',
      'Sí, apaga el flash y asegúrate de que no aparezcan visitantes.',
    ],
    ['I will keep the photo private.', 'Mantendré la foto en privado.'],
  ],
];
const solution: Page = [
  'La opción que ambas partes aceptan',
  'Her indica de quién es el objeto. Can expresa permiso en este contexto. Or presenta dos posibilidades.',
  [
    [
      'We can use her drawing or finish the exhibition without people in the pictures.',
      'Podemos usar su dibujo o terminar la exposición sin personas en las fotos.',
    ],
    [
      'I prefer coming back when the workshop is over.',
      'Prefiero volver cuando termine el taller.',
    ],
  ],
];
const context: Page = [
  'Elige el dato útil',
  'El panorama general incluye decisiones actuales. La historia de la galería puede quedarse en tus notas.',
  [
    [
      'Here is an overview of the plan for the team.',
      'Este es un resumen del plan para el equipo.',
    ],
    [
      'The signs were ready early, but the gallery was closed.',
      'Los letreros estuvieron listos temprano, pero la galería estaba cerrada.',
    ],
    [
      'We opened in May. We decided to use the studio.',
      'Abrimos en mayo. Decidimos usar el estudio.',
    ],
  ],
];
const transfer: Page = [
  'Confirma la versión',
  'Cuando el material tiene dueño, respeta quién puede cambiar el permiso. La espera de una decisión no equivale a una negativa.',
  [
    [
      "I'm away. Please do not use my drawing in the exhibition now.",
      'Estoy fuera. Por favor, ahora no usen mi dibujo en la exposición.',
    ],
    [
      'I finished the project. However, the team will use a photograph instead.',
      'Terminé el proyecto. Sin embargo, el equipo usará una fotografía en su lugar.',
    ],
    [
      'Although she has finished the photographs, we have to check them.',
      'Aunque terminó las fotografías, tenemos que revisarlas.',
    ],
    ['Please keep the travel journal private.', 'Por favor, mantén el diario de viaje en privado.'],
  ],
];
const atDoor: Page = [
  'Lo que sí sabemos',
  'There se refiere al lugar mencionado. Will indica una decisión futura y can puede preguntar por disponibilidad.',
  [
    [
      'We will meet there on Saturday and bring the labels.',
      'Nos reuniremos allí el sábado y llevaremos las etiquetas.',
    ],
    ['However, can we use the side door?', 'Sin embargo, ¿podemos usar la puerta lateral?'],
  ],
];
const publicEvent: Page = [
  'En otros encuentros',
  'Al coordinar una actividad fuera de la galería, comprueba el lugar, la capacidad y las instrucciones de acceso. Only puede limitar a personas, horarios o lugares.',
  [
    [
      'The organizer has been trying to reach the volunteers since noon.',
      'La organizadora lleva desde el mediodía intentando comunicarse con el voluntariado.',
    ],
    [
      'The train has no phone signal. Call again later.',
      'En el tren no hay señal de teléfono. Vuelve a llamar después.',
    ],
    [
      'There is room for three people at a time at the front entrance.',
      'Caben tres personas a la vez en la entrada principal.',
    ],
    [
      'The main gate is under repair. Use the side entrance instead.',
      'La puerta principal está en reparación. Usa la entrada lateral.',
    ],
    [
      'Leave the wet coats and empty boxes by the door.',
      'Deja los abrigos mojados y las cajas vacías junto a la puerta.',
    ],
    [
      'The group leader asked the teachers to set up a table at the market.',
      'La persona a cargo les pidió a los docentes poner una mesa en el mercado.',
    ],
  ],
];
const services: Page = [
  'Una gestión en otra ciudad',
  'Un trámite puede cambiar aunque ya hayas pagado. Distingue la cita, el comprobante y la entrega. At no extra cost significa sin cargo adicional.',
  [
    [
      'We received your payment for the travel pass.',
      'Recibimos tu pago por el pase de transporte.',
    ],
    [
      'The machine has been out of service since yesterday.',
      'La máquina está fuera de servicio desde ayer.',
    ],
    [
      'Ask the building manager for proof of address.',
      'Pídele a la administración del edificio un comprobante de domicilio.',
    ],
    [
      'You can apply at the office. They issue the card at no extra cost.',
      'Puedes hacer la solicitud en la oficina. Emiten la tarjeta sin costo adicional.',
    ],
    [
      'Even if the date has passed, bring the original letter.',
      'Aunque haya pasado la fecha, trae la carta original.',
    ],
    [
      'The morning appointment is available. The afternoon team only answers questions.',
      'Hay un turno disponible por la mañana. El equipo de la tarde solo responde preguntas.',
    ],
  ],
];
const production: Page = [
  'Del taller a una entrevista',
  'Una grabación tiene sus propias condiciones de uso. Un resumen con tus palabras puede informar al público sin reproducir la voz de otra persona.',
  [
    [
      'The editor checked the sound while the guest was speaking.',
      'La editora revisó el sonido mientras hablaba el invitado.',
    ],
    ['The interview about the river won a prize.', 'La entrevista sobre el río ganó un premio.'],
    [
      'Our school radio show starts with music so the audience can settle down.',
      'Nuestro programa de radio escolar comienza con música para que el público se acomode.',
    ],
    [
      'Could you check the spelling before we share the written summary?',
      '¿Podrías revisar la ortografía antes de compartir el resumen escrito?',
    ],
    ['Keep the full recording off the website.', 'No subas la grabación completa al sitio web.'],
  ],
];
const serviceTeam: Page = [
  'Colaborar fuera del taller',
  'Cuando cambia una condición, explica qué dejó de ser seguro, qué sigue disponible y qué grupo tiene prioridad.',
  [
    [
      'After the storm, a tree fell across the path.',
      'Tras la tormenta cayó un árbol en el sendero.',
    ],
    [
      'The paths are clear, but the water is not safe to use.',
      'Los senderos están despejados, pero no es seguro usar el agua.',
    ],
    [
      'Wash the vegetables in the kitchen across the street.',
      'Lava las verduras en la cocina de enfrente.',
    ],
    [
      'We usually carry everything through the back gate.',
      'Normalmente llevamos todo por la puerta de atrás.',
    ],
    [
      'Please put the boxes away before the community lunch.',
      'Guarda las cajas antes del almuerzo comunitario.',
    ],
    [
      'Walk around the building until the tree is removed.',
      'Rodea el edificio hasta que retiren el árbol.',
    ],
  ],
];
const equipment: Page = [
  'Recoger equipo prestado',
  'Distinge borrow, pedir prestado, de return, devolver. Para recoger algo por otra persona, averigua qué autorización se necesita.',
  [
    ['The keys on the keyboard are working again.', 'Las teclas del teclado funcionan de nuevo.'],
    [
      'We found a broken part while replacing the cover.',
      'Encontramos una pieza rota al cambiar la cubierta.',
    ],
    ['Can I borrow a stand free of charge?', '¿Puedo pedir prestado un soporte sin costo?'],
    [
      'Will the equipment fit on the stage at the concert hall?',
      '¿Cabrá el equipo en el escenario de la sala de conciertos?',
    ],
    [
      'The driver offered home delivery in our neighborhood.',
      'El conductor ofreció entrega a domicilio en nuestro barrio.',
    ],
    [
      'Bring a signed note to the collection desk to collect the instrument.',
      'Lleva una nota firmada al mostrador de retiro para recoger el instrumento.',
    ],
  ],
];
const research: Page = [
  'Informar con datos incompletos',
  'Un resultado puede orientar una decisión sin resolver todas las dudas. Al resumir, deja fuera los datos personales y distingue la propuesta del acuerdo.',
  [
    [
      'The student council asked for our main findings.',
      'El consejo estudiantil pidió los resultados principales.',
    ],
    [
      'We compared travel time and cost last term.',
      'Comparamos el tiempo y el costo del viaje el semestre pasado.',
    ],
    [
      'Most people left the question about the price blank.',
      'La mayoría dejó en blanco la pregunta del precio.',
    ],
    [
      'Check the numbers before you share the whole folder.',
      'Revisa las cifras antes de compartir toda la carpeta.',
    ],
    [
      'We realized that the report included personal details.',
      'Nos dimos cuenta de que el informe incluía datos personales.',
    ],
    [
      'Will we need a speaker at the meeting?',
      '¿Necesitaremos a alguien que presente en la reunión?',
    ],
  ],
];
const pages: Record<Scene, Page[]> = {
  arrival: [space, register, publicEvent],
  limits: [space, register, limits, production],
  choice: [planning, solution, services],
  progress: [update, context, research],
  investigate: [board, transfer, equipment],
  handover: [board, delivery, transfer, serviceTeam],
  change: [sources, atDoor],
};
const refs = new Map<Scene, Ref[]>();
function teach(scene: Scene): TravelStep[] {
  const cards = vocabularyFor(scene);
  const learned = cards.flatMap((v) => v.teaches ?? []);
  refs.set(scene, learned);
  const lessons = topics[scene].map((t) => modules[t]);
  const all: Page[] = [
    ...lessons.map(({ title, explanation, examples }): Page => [title, explanation, examples]),
    ...pages[scene],
  ];
  return all.map(([title, text, lines], i) => {
    const topic = topics[scene][i] ?? topics[scene][0],
      u = unit(topic);
    const id = missionId(scene) + '-teach-' + (i + 1);
    const examples = lines.map(([en, es]) => line(en, es));
    const visible = examples.map((e, n) =>
      define('lex.' + id + '.' + n, 'lexical', e.es, [e], e.en),
    );
    learned.push(...visible);
    return {
      id,
      type: 'teach',
      title,
      text,
      examples,
      vocabularyTerms: i === 0 ? cards.map((w) => w.term) : [],
      instruction: {
        lessonId: u.lesson.id,
        stage: i === 0 && cards.length ? 'both' : 'grammar',
        references: [
          ...visible,
          ...(i < lessons.length ? [u.rule, ...Object.values(u.forms)] : []),
        ],
      },
    };
  });
}
export const introductions = Object.fromEntries(
  (Object.keys(topics) as Scene[]).map((s) => [s, teach(s)]),
);
export const tokyoDefinitions = [...definitions.values()];
// Keep complete contextual examples, including multiword senses, in the offline review.
// Conserva ejemplos completos con las expresiones en contexto para el repaso sin conexión.
export function requirements(scene: Scene, topic: Topic, key: string, texts: string[]) {
  const u = unit(topic);
  const forms = [u.rule, u.forms[key]];
  if (!u.forms[key]) throw Error(topic + key);
  const words = (s: string) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const phrases = texts.map((t) => ' ' + words(t).join(' ') + ' ');
  const remaining = new Set(words(texts.join(' ')));
  const references = refs.get(scene)!;
  const used = new Set<Ref>();
  for (const r of references) {
    const tokens = words(r.form!);
    if (phrases.some((p) => p.includes(' ' + tokens.join(' ') + ' '))) {
      used.add(r);
      tokens.forEach((w) => remaining.delete(w));
    }
  }
  for (const r of references) {
    const tokens = words(r.form!);
    if (tokens.some((w) => remaining.has(w))) {
      used.add(r);
      tokens.forEach((w) => remaining.delete(w));
    }
  }
  return [...forms, ...used];
}
