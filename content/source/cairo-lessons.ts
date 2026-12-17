import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const unitId = 'lq-cairo-instructions';
export type Topic = 'unless' | 'relay' | 'adapt';
export type Scene = 'change' | 'exception' | 'relay' | 'audiences' | 'briefing';
export const objective = (t: Topic) => unitId + '.' + t;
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
const gate: Word = ['gate', 'portón o acceso', 'The gate is open.', 'El portón está abierto.'];
const shade: Word = ['shaded', 'con sombra', 'Is the path shaded?', '¿El camino tiene sombra?'];
const exception: Word = [
  'exception',
  'excepción',
  'There is one exception to this rule.',
  'Hay una excepción a esta regla.',
];
const instructions: Word = [
  'instructions',
  'indicaciones',
  'Read the instructions before you go.',
  'Lee las indicaciones antes de ir.',
];
export const modules: Record<Topic, Lesson> = {
  unless: {
    title: 'Distingue la regla de la excepción',
    prerequisites: [
      'lq-london-disruptions.conditions:form',
      'lq-toronto-signup.rules:form',
      'lq-nyc-options.routes:r',
    ],
    words: [
      [
        'unless',
        'a menos que',
        'Wait here unless you have a pass.',
        'Espera aquí a menos que tengas un pase.',
      ],
      exception,
      gate,
      shade,
      ['proceed', 'seguir adelante', 'Proceed to the desk.', 'Dirígete al mostrador.'],
    ],
    review: [
      [
        'entrance',
        'entrada',
        'The main entrance is on the left.',
        'La entrada principal está a la izquierda.',
      ],
      ['ramp', 'rampa', 'Do you need the ramp?', '¿Necesitas la rampa?'],
      [
        'forecast',
        'pronóstico',
        'The forecast says it will be hot.',
        'El pronóstico indica que hará calor.',
      ],
    ],
    explanation:
      'Empieza la instrucción con el verbo. Después de unless va la excepción en presente. Wait here unless you have a pass equivale a If you don’t have a pass, wait here. Con if afirmativo cambias quién espera. Aún falta decir qué hacer con pase. Puedes cambiar el orden de las dos frases o poner if al final de cada indicación. Conserva cada acción con su condición. Otherwise significa «de lo contrario». Si se piden dos frases con if, usa if en ambas.',
    examples: [
      ['Wait here unless you have a pass.', 'Espera aquí a menos que tengas un pase.'],
      ["If you don't have a pass, wait here.", 'Si no tienes pase, espera aquí.'],
      ['If you have a pass, use the gate.', 'Si tienes pase, usa el portón.'],
      ['Do you need to use the ramp?', '¿Necesitas usar la rampa?'],
      ['Use the main entrance.', 'Usa la entrada principal.'],
      [
        "Go inside if you have a ticket. Wait outside if you don't have a ticket.",
        'Entra si tienes boleto. Espera afuera si no tienes boleto.',
      ],
      [
        'If you have a ticket, go inside. Otherwise, wait outside.',
        'Si tienes boleto, entra. De lo contrario, espera afuera.',
      ],
    ],
    forms: {
      unless: ['imperative + unless + present', 'Instrucción con una excepción', 0],
      negative: ['if + subject + do not + verb', 'Condición negativa con if', 1],
      ask: ['do + subject + need', 'Consultar una necesidad', 3],
      route: ['use + entrance', 'Indicar un acceso', 4],
      change: ['if + present, imperative', 'Interpretar un cambio', 2],
    },
    conversation: [
      ['Is there an exception?', '¿Hay alguna excepción?'],
      ['Yes. Ask before you decide.', 'Sí. Pregunta antes de decidir.'],
    ],
  },
  relay: {
    title: 'Pasa el mensaje sin cambiar a quién va dirigido',
    prerequisites: ['lq-cairo-instructions.unless:form', 'lq-london-disruptions.confirm-info:s'],
    words: [
      ['tell', 'decirle a alguien que haga algo', 'Tell Sam to wait.', 'Dile a Sam que espere.'],
      [
        'remind',
        'recordarle algo a alguien',
        'Remind Luz to bring a pass.',
        'Recuérdale a Luz que traiga un pase.',
      ],
      ['meet up', 'reunirse', 'Where can we meet up?', '¿Dónde podemos reunirnos?'],
      instructions,
      ['bring along', 'traer consigo', 'Bring along your camera.', 'Trae tu cámara.'],
    ],
    review: [
      gate,
      exception,
      ['equipment', 'equipo', 'Leave the equipment here.', 'Deja el equipo aquí.'],
    ],
    explanation:
      'Tell transmite una instrucción, ask hace un pedido y remind recuerda algo conocido. Coloca a la persona justo después del verbo, luego to y el verbo base. No agregues una s. Para prohibir directamente usa don’t. Al transmitir la prohibición coloca not antes de to. También se oye to not, aquí practicamos not to. Para ordenar dos acciones usa and then con o sin repetir to, o usa before o after con -ing. Con after menciona primero la acción que ocurre después.',
    examples: [
      ['Bring your event pass.', 'Trae tu pase del evento.'],
      ['Tell Jules to bring the event pass.', 'Dile a Jules que traiga el pase del evento.'],
      [
        'Ask the group to wait at the north gate.',
        'Pídele al grupo que espere en el acceso norte.',
      ],
      ['Remind them to check in first.', 'Recuérdales que primero deben registrarse.'],
      ["Don't enter before check-in.", 'No entres antes del registro.'],
      [
        'Remind them not to enter before check-in.',
        'Recuérdales que no entren antes de registrarse.',
      ],
      [
        'Tell them to check in first and then join the group.',
        'Diles que primero se registren y luego se unan al grupo.',
      ],
      [
        'Tell them to check in first and to join the group afterward.',
        'Diles que se registren primero y que después se unan al grupo. Puedes repetir to.',
      ],
      [
        'If you need the ramp, use the main entrance.',
        'Si necesitas la rampa, usa la entrada principal.',
      ],
      [
        'Tell them to check in before joining the group. Tell them to join the group after checking in.',
        'Ambas expresan el mismo orden. Diles que se registren antes de unirse al grupo. Diles que se unan al grupo después de registrarse.',
      ],
    ],
    forms: {
      relay: ['tell + person + to + verb', 'Transmitir una instrucción', 1],
      ban: ['remind + person + not to + verb', 'Transmitir una prohibición', 5],
      sequence: [
        'tell + person + to + ordered actions (and then (to) / and (to) ... afterward / before + -ing / after + -ing)',
        'Transmitir dos acciones en orden con tell',
        [6, 7, 9],
      ],
      correction: ['if + present + imperative', 'Corregir una excepción', 8],
      request: ['ask + person + to + verb', 'Hacer una petición', 2],
    },
    conversation: [
      ['Should I tell everyone?', '¿Se lo digo a todos?'],
      ['Please remind Jules to check in.', 'Por favor, recuérdale a Jules que se registre.'],
    ],
  },
  adapt: {
    title: 'Explica el mismo plan de dos maneras',
    prerequisites: [
      'lq-cairo-instructions.relay:s',
      'lq-cairo-instructions.unless:r',
      'lq-rome-problems.followup:w',
    ],
    words: [
      [
        'in other words',
        'en otras palabras',
        'In other words, wait here.',
        'En otras palabras, espera aquí.',
      ],
      ['check in', 'registrarse al llegar', 'Check in at the desk.', 'Regístrate en el mostrador.'],
      ['applies to', 'se aplica a', 'This applies to everyone.', 'Esto se aplica a todos.'],
      [
        'gathering point',
        'punto de encuentro',
        'Where is the gathering point?',
        '¿Dónde es el punto de encuentro?',
      ],
    ],
    review: [
      instructions,
      shade,
      ['requirement', 'requisito', 'A pass is a requirement.', 'El pase es un requisito.'],
    ],
    explanation:
      'Para el grupo usa frases cortas. Para coordinación explica qué cambió y qué sigue igual. Conserva la hora, la condición y los dos lugares. First, then y after that marcan el orden. Before introduce lo posterior y after lo anterior. Cierra con una pregunta, sin poner en duda los hechos.',
    examples: [
      [
        'The meeting point has changed. The time is still two.',
        'Cambió el punto de encuentro. La hora sigue siendo las dos.',
      ],
      [
        'First, bring your pass. Then show it at check-in. After that, join the group.',
        'Primero trae tu pase. Luego muéstralo al registrarte. Después únete al grupo.',
      ],
      ['Show your pass before joining the group.', 'Muestra tu pase antes de unirte al grupo.'],
      ['Join the group after showing your pass.', 'Únete al grupo después de mostrar tu pase.'],
      ['Is everything clear?', '¿Quedó todo claro?'],
      ["Could you tell me which entrance you'll use?", '¿Podrías decirme qué entrada usarás?'],
      [
        'This rule applies to visitors who need a ramp. In other words, use the ramp if you need it.',
        'Esta regla se aplica a quienes necesitan una rampa. Es decir, usa la rampa si la necesitas.',
      ],
    ],
    forms: {
      adapt: ['first + then + after that', 'Tres pasos para el grupo', 1],
      check: ['is + subject + adjective', 'Comprobar la comprensión', 4],
      audience: ['imperative + before + verb-ing', 'Simplificar sin invertir el orden', 2],
      coordinator: ['has changed + is still', 'Informar de cambios y datos vigentes', 0],
      transfer: ['rule + in other words + imperative', 'Adaptar a un taller', 6],
    },
    conversation: [
      ['Does that apply to everyone?', '¿Eso se aplica a todos?'],
      ['Only to visitors who need the ramp.', 'Solo a quienes necesitan la rampa.'],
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
  const rule = define('grammar.cairo.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(
        key === topic ? id : 'pattern.cairo.' + key,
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
      teaches: [define('lex.cairo.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'cairo.' + slug(term),
    en: term,
    es: meaning,
    example,
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId,
    title: m.title,
    objectiveEs: m.title,
    contextEs: 'El Cairo · ' + m.title,
    cefr: 'B1',
    order: 52 + index,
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
export const missionId = (scene: Scene) => 'cairo-' + scene;
export const topics: Record<Scene, Topic[]> = {
  change: ['unless'],
  exception: ['unless'],
  relay: ['relay'],
  audiences: ['adapt'],
  briefing: ['adapt', 'relay'],
};
export const vocabularyFor = (scene: Scene) =>
  scene === 'exception' || scene === 'briefing' ? [] : unit(topics[scene][0]).vocabulary;
type Page = [string, string, Pair[]];
const notice: Page = [
  'Cómo leer dos avisos',
  'Original es el aviso inicial. Current o now identifica lo vigente. Compara lugar, hora y motivo, sin suponer que todo cambió.',
  [
    [
      'The original notice says to meet at the main entrance.',
      'El aviso original indica reunirse en la entrada principal.',
    ],
    [
      'The current meeting point is the shaded gate.',
      'El punto de encuentro actual es el acceso con sombra.',
    ],
    ['Because of the heat, we moved inside.', 'Nos trasladamos adentro por el calor.'],
    [
      'The time is still two. Bring your event pass.',
      'La hora sigue siendo las dos. Trae tu pase del evento.',
    ],
    ['Follow the instructions at check-in.', 'Sigue las indicaciones durante el registro.'],
  ],
];
const places: Page = [
  'Ubica a cada persona',
  'North es norte y south es sur. Identifica a quién se refiere cada condición. Una guía puede esperar adentro o afuera.',
  [
    ['A guide will meet you inside.', 'Una guía te recibirá adentro.'],
    [
      'Meet at the north gate or wait outside the south gate.',
      'Reúnete en el acceso norte o espera afuera del acceso sur.',
    ],
    [
      'Visitors who need the ramp use the main entrance.',
      'Los visitantes que necesitan la rampa usan la entrada principal.',
    ],
    ['Is the meeting still at two?', '¿La reunión sigue siendo a las dos?'],
    ['Does that apply to everyone?', '¿Eso se aplica a todos?'],
  ],
];
const cases: Page = [
  'Otros grupos, otras condiciones',
  'El mismo patrón sirve para leer un aviso sobre un pase digital o un registro en línea. Si falta un dato, pregunta antes de decidir.',
  [
    [
      'Use the desk unless you have a digital pass.',
      'Usa el mostrador a menos que tengas un pase digital.',
    ],
    ['If you have a digital pass, go inside.', 'Si tienes un pase digital, entra.'],
    ['Wait outside if you do not have a ticket.', 'Espera afuera si no tienes boleto.'],
    [
      'Use Room Four unless you registered online.',
      'Usa el salón cuatro a menos que te hayas inscrito en línea.',
    ],
    [
      'If you registered online, join us remotely.',
      'Si te inscribiste en línea, conéctate a distancia.',
    ],
    [
      'Do you have a ticket? I need a pass. I don’t need a ramp.',
      '¿Tienes boleto? Necesito un pase. No necesito rampa.',
    ],
  ],
];
const time: Page = [
  'Distingue las horas',
  'En el intercambio, two, two o’clock, 2 p.m. y 14:00 son la misma hora. Still presenta lo que no cambió. At marca la hora de la cita.',
  [
    ['Meet at one, two, three or four.', 'Reúnete a la una, dos, tres o cuatro.'],
    [
      'The time has changed. Now we meet at nine thirty.',
      'Cambió la hora. Ahora nos reunimos a las nueve y media.',
    ],
    [
      'We still meet at ten. The new meeting point is Room Seven.',
      'Seguimos reuniéndonos a las diez. El nuevo punto es el salón siete.',
    ],
  ],
];
const route: Page = [
  'Quién usa cada acceso',
  'Piensa en dos casos. Si no necesitas la rampa, sigues la regla general. Si la necesitas, se activa la excepción. Cambiar solo unless por if invierte el sentido.',
  [
    [
      'Use the north gate unless you need the ramp.',
      'Usa el acceso norte a menos que necesites la rampa.',
    ],
    [
      'If you do not need the ramp, use the north gate.',
      'Si no necesitas la rampa, usa el acceso norte.',
    ],
    [
      'If you need the ramp, use the main entrance.',
      'Si necesitas la rampa, usa la entrada principal.',
    ],
    ['Sam, do you need the ramp?', 'Sam, ¿necesitas la rampa?'],
    ['Should I use the main entrance?', '¿Debo usar la entrada principal?'],
    ['Where will the guide meet us?', '¿Dónde nos recibirá la guía?'],
    [
      'People who do not need the ramp should use the north gate.',
      'Quienes no necesitan la rampa deben usar el acceso norte.',
    ],
  ],
];
const steps: Page = [
  'Del pase al grupo',
  'Check in es el verbo. Check-in nombra el registro. After y once indican que la primera acción ya se cumplió. Before marca un límite. No confundas entrar al edificio con entrar a la exposición.',
  [
    [
      'Please show your event pass at check-in.',
      'Muestra tu pase del evento al registrarte, por favor.',
    ],
    [
      'Once you check in, join the group. Join the group after checking in.',
      'Cuando termines el registro, únete al grupo. Únete al grupo después de registrarte.',
    ],
    [
      'Do not enter the exhibition area before check-in.',
      'No entres al área de exposición antes de registrarte.',
    ],
    [
      'First, bring your ticket. Next, show it. Then go inside.',
      'Primero trae tu boleto, después muéstralo y luego entra.',
    ],
    ['Show your pass before joining the group.', 'Muestra tu pase antes de unirte al grupo.'],
    [
      'Wait for the guide. Check in before entering.',
      'Espera a la guía. Regístrate antes de entrar.',
    ],
  ],
];
const team: Page = [
  'De una persona a otra',
  'Si alguien no oyó el cambio, identifica primero su duda. Una pregunta no confirma un dato. Corrige la idea equivocada y pide que te repitan el plan.',
  [
    [
      'No, not everyone. The exception applies to visitors who need the ramp.',
      'No, no todos. La excepción se aplica a quienes necesitan la rampa.',
    ],
    [
      'So everyone should use the north gate, right?',
      'Entonces todos deben usar el acceso norte, ¿verdad?',
    ],
    ['Can we enter before check-in?', '¿Podemos entrar antes del registro?'],
    [
      'Please tell Sam to bring the ticket. Ask Luz to wait inside.',
      'Dile a Sam que traiga el boleto. Pídele a Luz que espere adentro.',
    ],
    [
      'Remind the group not to start before the signal.',
      'Recuérdale al grupo que no empiece antes de la señal.',
    ],
    [
      'Please check the note. See the instructions below.',
      'Revisa la nota. Consulta las instrucciones de abajo.',
    ],
  ],
];
const workshop: Page = [
  'Un taller comunitario',
  'Ensaya con un taller distinto. Registered online se refiere a la inscripción. Join remotely significa participar a distancia. Confirmation es el comprobante. El permiso para empezar lo da la coordinación.',
  [
    [
      'The community workshop starts at nine thirty.',
      'El taller comunitario empieza a las nueve y media.',
    ],
    [
      'Bring your registration confirmation. Show it to the coordinator.',
      'Trae tu comprobante de inscripción. Muéstraselo a la persona que coordina.',
    ],
    [
      'Tell Ana to send her confirmation. Then open the link.',
      'Dile a Ana que envíe su comprobante. Luego abre el enlace.',
    ],
    ['Join the call and wait for permission.', 'Entra a la llamada y espera el permiso.'],
    [
      'Do not start before the coordinator gives permission.',
      'No empieces antes de que lo autorice la coordinación.',
    ],
    [
      'The room has changed from Room Four to Room Seven.',
      'La reunión pasó del salón cuatro al siete.',
    ],
    [
      'In other words, join us online. Is that clear?',
      'En otras palabras, conéctate por internet. ¿Quedó claro?',
    ],
  ],
];
const arrivals: Page = [
  'Materiales para la visita',
  'Our indica que hablamos de nuestro grupo. Should da una recomendación. Ticket es un boleto. No lo confundas con el pase del evento.',
  [
    ['Our photography exchange starts today.', 'Nuestro intercambio de fotografía comienza hoy.'],
    ['You should bring your ticket and your equipment.', 'Deberías traer tu boleto y tu equipo.'],
  ],
];
const profiles: Page = [
  'Distingue quién habla',
  'En presente, una persona lleva needs o has. Con you usa need o have. En una respuesta breve, did retoma una acción pasada.',
  [
    ['Ana needs the ramp. Ben has a ticket.', 'Ana necesita la rampa. Ben tiene boleto.'],
    [
      'Please wait here with the group. Then proceed to the shaded gate.',
      'Espera aquí con el grupo. Luego sigue hacia el acceso con sombra.',
    ],
    [
      'Sam registered online. Luz did not. Wait for Luz.',
      'Sam se inscribió en línea. Luz no. Espera a Luz.',
    ],
  ],
];
const sequence: Page = [
  'Dos acciones, un mismo orden',
  'Before y after pueden ir con una acción terminada en -ing. Leave aquí significa dejar algo. Say introduce las palabras que dices y tell indica a quién se las transmites.',
  [
    ['Leave the equipment here with Sam.', 'Deja el equipo aquí con Sam.'],
    [
      'After checking in, wait at the south gate.',
      'Después de registrarte, espera en el acceso sur.',
    ],
    ['What should I say?', '¿Qué debo decir?'],
    [
      'Tell them to show the pass first and then to go inside.',
      'Diles que primero muestren el pase y después entren. Puedes repetir to.',
    ],
    [
      'Tell them to show the pass before going inside.',
      'Diles que muestren el pase antes de entrar.',
    ],
    [
      'Tell them to go inside after showing the pass.',
      'Diles que entren después de mostrar el pase.',
    ],
    [
      'Check in before waiting outside. Join the group after leaving the equipment.',
      'Regístrate antes de esperar afuera. Únete al grupo después de dejar el equipo.',
    ],
    [
      'Wait for the signal before you enter the room or start the workshop.',
      'Espera la señal antes de entrar al salón o empezar el taller.',
    ],
  ],
];
const check: Page = [
  'Explica y verifica',
  'We’ll equivale a we will. Until señala hasta cuándo esperar. Pregunta por la comprensión al final de tu mensaje.',
  [
    [
      "We'll wait until they check in. Does that make sense?",
      'Esperaremos hasta que se registren. ¿Se entiende?',
    ],
    [
      'The gathering point has changed from the south gate to the main entrance because of the heat.',
      'Por el calor pasamos del acceso sur a la entrada principal.',
    ],
    [
      'Does the same rule apply to you and your group?',
      '¿La misma regla se aplica a ti y a tu grupo?',
    ],
  ],
];
const pages: Record<Scene, Page[]> = {
  change: [arrivals, notice, time, places],
  exception: [route, places, profiles, cases],
  relay: [route, steps, team, sequence, cases],
  audiences: [route, steps, team, time, cases, check],
  briefing: [route, steps, notice, time, places, cases, arrivals, check, workshop],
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
export const cairoDefinitions = [...definitions.values()];
export function requirements(scene: Scene, topic: Topic, key: string, texts: string[]) {
  const u = unit(topic),
    result = [u.rule, u.forms[key]];
  const tokens = (s: string) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const remaining = new Set(tokens(texts.join(' ')));
  for (const ref of refs.get(scene)!) {
    const words = tokens(ref.form!);
    if (!words.some((w) => remaining.has(w))) continue;
    result.push(ref);
    words.forEach((w) => remaining.delete(w));
  }
  return result;
}
