import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const unitId = 'lq-singapore-followup';
export type Topic = 'duration' | 'ongoing' | 'checkback';
export type Scene = 'start' | 'pattern' | 'desk' | 'confirm' | 'camera';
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
const symptom: Word = ['symptom', 'síntoma', 'This symptom is new.', 'Este síntoma es nuevo.'];
const since: Word = ['since', 'desde un punto de inicio', 'Since Tuesday.', 'Desde el martes.'];
const duration: Word = ['for', 'durante un período', 'For two days.', 'Durante dos días.'];
export const modules: Record<Topic, Lesson> = {
  duration: {
    title: 'Explica desde cuándo ocurre algo',
    prerequisites: [
      'lq-miami-experiences.ever:form',
      'lq-cusco-past.past-be:form',
      'lq-rome-problems.background:s',
    ],
    words: [
      ['headache', 'dolor de cabeza', 'She has a headache.', 'Le duele la cabeza.'],
      symptom,
      since,
      duration,
      ['get better', 'mejorar', 'Is it getting better?', '¿Está mejorando?'],
    ],
    review: [
      ['yesterday', 'ayer', 'It started yesterday.', 'Empezó ayer.'],
      ['tired', 'con cansancio', 'I was tired yesterday.', 'Ayer sentía cansancio.'],
      ['last night', 'anoche', 'I felt tired last night.', 'Anoche me sentí cansado.'],
    ],
    explanation:
      'Si algo empezó antes y sigue ahora, usa have con I, you, we o they y has con he, she o it. Agrega el participio had para decir «he tenido» o «llevo con». Evita «I have this problem since Tuesday». El presente simple no expresa cuánto tiempo lleva el problema. Usa have had. Since marca el inicio y for indica cuánto tiempo ha pasado. Puedes poner el dato de tiempo al principio. Para preguntar por la duración, empieza con How long, luego have o has, el sujeto y had.',
    examples: [
      ["I've had this problem since Tuesday.", 'Tengo este problema desde el martes.'],
      ['She has had a headache for two days.', 'Lleva dos días con dolor de cabeza.'],
      ['How long have you had this problem?', '¿Cuánto tiempo llevas con este problema?'],
      ['Since last night, he has had a sore throat.', 'Le duele la garganta desde anoche.'],
      ['It started two days ago. He still has it.', 'Empezó hace dos días. Todavía lo tiene.'],
      ['When did it start?', '¿Cuándo empezó?'],
    ],
    forms: {
      duration: [
        'have or has + had + since or for',
        'Estado que sigue con inicio o duración',
        [0, 1, 3],
      ],
      length: [
        'how long + have or has + subject + had',
        'Preguntar por la duración de un estado',
        2,
      ],
      entry: [
        'started + past time, still + present',
        'Relacionar inicio, duración y estado actual',
        4,
      ],
    },
    conversation: [
      ['When did it start?', '¿Cuándo empezó?'],
      ["I've had it since last night.", 'Lo tengo desde anoche.'],
    ],
  },
  ongoing: {
    title: 'Distingue un patrón de un hecho puntual',
    prerequisites: [
      'lq-singapore-followup.duration:form',
      'lq-rome-problems.background:form',
      'lq-salvador-actions.habit-now:form',
    ],
    words: [
      ['cough', 'toser', 'I coughed last night.', 'Tosí anoche.'],
      [
        'sleep poorly',
        'dormir mal',
        "He's been sleeping poorly recently.",
        'Últimamente ha estado durmiendo mal.',
      ],
      [
        'recently',
        'últimamente',
        'Has anything changed recently?',
        '¿Ha cambiado algo últimamente?',
      ],
      [
        'on and off',
        'de manera intermitente',
        'It happens on and off.',
        'Ocurre de vez en cuando.',
      ],
      ['improve', 'mejorar', 'My sleep has improved.', 'He dormido mejor.'],
    ],
    review: [symptom, since, duration],
    explanation:
      'Para una actividad que continúa o se repite, usa have o has + been + verbo en -ing. I’ve been equivale a I have been y he’s been a he has been. Un estado como tener algo se expresa con have had. Para un hecho terminado con last night o yesterday usa el pasado. Puedes contar resultados con el perfecto simple sin indicar que la actividad sigue. How often pregunta por la frecuencia y How long por la duración.',
    examples: [
      ["I've been coughing for a few hours.", 'Llevo unas horas tosiendo.'],
      ['For three days, he has been coughing at night.', 'Lleva tres días tosiendo de noche.'],
      ['How long have you been coughing?', '¿Cuánto tiempo llevas tosiendo?'],
      ['How often do you cough?', '¿Con qué frecuencia toses?'],
      ["I've coughed several times recently.", 'Últimamente he tosido varias veces.'],
      [
        'He has been coughing on and off. He coughed yesterday.',
        'Ha estado tosiendo de vez en cuando. Ayer tosió.',
      ],
      ['Did you cough all day?', '¿Tosiste todo el día?'],
      ['They have been sleeping poorly since Monday.', 'Han estado durmiendo mal desde el lunes.'],
    ],
    forms: {
      ongoing: [
        'have or has + been + activity-ing + interval',
        'Actividad repetida con duración o inicio',
        [0, 1, 7],
      ],
      span: [
        'how long + have + subject + been + activity-ing',
        'Preguntar por el tiempo transcurrido',
        2,
      ],
      frequency: ['how often + do + subject + verb', 'Preguntar por la frecuencia', 3],
      compare: ['did + subject + verb', 'Verificar una anotación', 6],
      report: ['perfect progressive and simple past', 'Distinguir el patrón de un evento', 5],
    },
    conversation: [
      ['Has anything changed recently?', '¿Ha cambiado algo últimamente?'],
      ["I've been sleeping better.", 'He estado durmiendo mejor.'],
    ],
  },
  checkback: {
    title: 'Confirma las indicaciones y aclara una condición',
    prerequisites: [
      'lq-singapore-followup.ongoing:s',
      'lq-cairo-instructions.relay:s',
      'lq-london-disruptions.confirm-info:s',
    ],
    words: [
      [
        'follow-up appointment',
        'cita de seguimiento',
        'My follow-up appointment is on Monday.',
        'Mi cita de seguimiento es el lunes.',
      ],
      ['check with', 'consultar con', 'Check with the front desk.', 'Consulta en recepción.'],
      [
        'monitor',
        'estar pendiente de',
        'Monitor the updates.',
        'Mantente al tanto de los cambios.',
      ],
      [
        'just to make sure',
        'solo para confirmar',
        'Just to make sure, should I wait?',
        'Solo para confirmar, ¿debo esperar?',
      ],
    ],
    review: [
      ['front desk', 'recepción', 'Ask at the front desk.', 'Pregunta en recepción.'],
      ['instructions', 'indicaciones', 'Read the instructions.', 'Lee las indicaciones.'],
      ['appointment', 'cita', 'I have an appointment.', 'Tengo una cita.'],
    ],
    explanation:
      'Para confirmar una acción, pregunta Should I + verbo base. Para otra persona, cambia I por su nombre. Con Could you confirm whether…? usa el orden de una afirmación. Para transmitir una indicación, usa told o asked + persona + to + verbo. Para la negativa usa not to. Une la condición con su acción mediante if. Puedes empezar o terminar con la condición.',
    examples: [
      ['Should I bring my notes?', '¿Debo llevar mis notas?'],
      [
        'Just to make sure, should I check with the front desk?',
        'Solo para confirmar, ¿debo consultar en recepción?',
      ],
      ['Should Noah bring his notes?', '¿Noah debe llevar sus notas?'],
      [
        'Could you confirm whether I need to bring the notes?',
        '¿Podría confirmar si debo llevar las notas?',
      ],
      [
        'Aisha asked me to bring the pass and to check in at the front desk.',
        'Aisha me pidió llevar el pase y registrarme en recepción.',
      ],
      [
        'If the pass is missing, should I call the front desk?',
        'Si falta el pase, ¿debo llamar a recepción?',
      ],
      [
        'Bring the pass on Tuesday. Should I call if it is missing?',
        'Lleva el pase el martes. ¿Debo llamar si falta?',
      ],
      ['Check in at the west desk instead.', 'Regístrate en el mostrador oeste en su lugar.'],
      ['She told me not to wait.', 'Me dijo que no esperara.'],
    ],
    forms: {
      checkback: ['should + subject + bring + material', 'Confirmar qué llevar con should', [0, 2]],
      location: ['check in at + place', 'Corregir el lugar de registro', 7],
      relay: ['told or asked + person + to + actions', 'Transmitir dos instrucciones', 4],
      condition: ['if + condition, should I + action', 'Consultar una condición precisa', 5],
      inform: ['action + if + condition', 'Comunicar la respuesta confirmada', 6],
      message: ['instruction + check-back', 'Confirmar datos y plantear una pregunta', 6],
      ticket: ['arrangement + conditional question', 'Confirmar la entrega de equipo', 6],
    },
    conversation: [
      ['Should I bring the pass?', '¿Debo llevar el pase?'],
      ['Yes. Show it at check-in.', 'Sí. Muéstralo al registrarte.'],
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
  const rule = define('grammar.singapore.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(
        key === topic ? id : 'pattern.singapore.' + key,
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
      teaches: [define('lex.singapore.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'singapore.' + slug(term),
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
    contextEs: 'Singapur · ' + m.title,
    cefr: 'B1',
    order: 55 + index,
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
export const missionId = (scene: Scene) => 'singapore-' + scene;
export const topics: Record<Scene, Topic[]> = {
  start: ['duration'],
  pattern: ['ongoing'],
  desk: ['checkback'],
  confirm: ['checkback'],
  camera: ['checkback', 'duration', 'ongoing'],
};
export const vocabularyFor = (scene: Scene) =>
  scene === 'confirm' || scene === 'camera' ? [] : unit(topics[scene][0]).vocabulary;
type Page = [string, string, Pair[]];
const days: Page = [
  'Un punto o un intervalo',
  'Monday morning es un momento. A few indica una cantidad aproximada. Cuenta el tiempo transcurrido, sin contar dos veces el día inicial. On señala el día de un evento y ago cuenta hacia atrás desde hoy.',
  [
    [
      'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.',
      'Lunes, martes, miércoles, jueves, viernes, sábado, domingo.',
    ],
    [
      'Since Monday morning. For three weeks. For a few hours.',
      'Desde el lunes por la mañana. Durante tres semanas. Durante unas horas.',
    ],
    ['One day, two days, three days, four days.', 'Un día, dos días, tres días, cuatro días.'],
    ['It started on Monday. Today is Thursday.', 'Empezó el lunes. Hoy es jueves.'],
    ['I have had it since yesterday.', 'Lo tengo desde ayer.'],
  ],
];
const state: Page = [
  '¿Sigue o terminó?',
  'Una cita en primera persona conserva la voz de quien habla. Si cuentas lo de Noah, usa Noah o he. Fíjate en still, que indica que algo sigue. Una duración en inglés con for no usa ago.',
  [
    ["It's been two days. That's two days now.", 'Han pasado dos días. Ya son dos días.'],
    ['She still has a sore throat.', 'Todavía le duele la garganta.'],
    [
      'The headache started last night. It is still there.',
      'El dolor de cabeza empezó anoche. Todavía sigue.',
    ],
    ['I have had a headache for one day.', 'Llevo un día con dolor de cabeza.'],
    ['He was tired, but he is better now.', 'Estaba cansado, pero ahora está mejor.'],
    ['How long have you had a headache?', '¿Desde cuándo te duele la cabeza?'],
    ['How long have you had the camera?', '¿Cuánto tiempo llevas con la cámara?'],
    ['I still have this camera.', 'Todavía tengo esta cámara.'],
    ['I have had this camera for two days.', 'Tengo esta cámara desde hace dos días.'],
  ],
];
const rhythm: Page = [
  'Qué se repite y qué cambió',
  'Un registro puede estar incompleto. Unknown significa que aún no se sabe. All day significa todo el día. On and off implica pausas y no equivale a all the time. Recently no indica una fecha exacta.',
  [
    [
      'I have been coughing on and off since Monday.',
      'He estado tosiendo de manera intermitente desde el lunes.',
    ],
    [
      'I coughed once last night. I do not cough all the time.',
      'Tosí una vez anoche. No toso todo el tiempo.',
    ],
    ['My sleep has improved. I sleep well now.', 'Mi sueño ha mejorado. Ya duermo bien.'],
    ['I have been sleeping poorly at night.', 'He estado durmiendo mal por la noche.'],
    [
      'I slept poorly yesterday, but I am sleeping better now.',
      'Ayer dormí mal, pero ahora duermo mejor.',
    ],
    [
      'Sleep log. Tuesday: unknown. Wednesday: better.',
      'Registro de sueño. Martes sin datos. Miércoles mejor.',
    ],
    [
      'Every night, all day, at night, during the day.',
      'Todas las noches, todo el día, de noche, durante el día.',
    ],
    [
      'They coughed yesterday. She has been feeling better recently.',
      'Ayer tosieron. Últimamente ella se ha sentido mejor.',
    ],
    [
      'How long have you been sleeping poorly? How often do you sleep poorly?',
      '¿Desde cuándo duermes mal? ¿Con qué frecuencia duermes mal?',
    ],
    ['Did you sleep poorly last night?', '¿Dormiste mal anoche?'],
  ],
];
const desk: Page = [
  'Aviso anterior y aviso vigente',
  'Original indica el primer acuerdo. Update introduce un cambio. Instead significa «en su lugar». Check in indica dónde registrarse y check with a quién consultar. Preguntar no equivale a confirmar.',
  [
    [
      "Let's book a follow-up for Monday morning.",
      'Programemos una cita de seguimiento para el lunes en la mañana.',
    ],
    [
      'Original: Bring your symptom notes to the west desk.',
      'Acuerdo original. Lleva tus notas sobre los síntomas al mostrador oeste.',
    ],
    [
      'Update from reception: Check in at the east desk instead.',
      'Cambio de recepción. Ahora regístrate en el mostrador este.',
    ],
    [
      'You need to check in at the support desk.',
      'Tienes que registrarte en el mostrador de soporte.',
    ],
    [
      'Could you confirm whether he needs to bring his pass?',
      '¿Podría confirmar si él debe traer su pase?',
    ],
    ['The place has changed.', 'El lugar cambió.'],
    [
      'The time and materials are the same. Ask for me when you arrive.',
      'El horario y los materiales son los mismos. Pregunta por mí al llegar.',
    ],
    [
      'If the notes are missing, check with the desk.',
      'Si faltan las notas, consulta en el mostrador.',
    ],
    ['So I still check in here, right?', 'Entonces, todavía me registro aquí, ¿verdad?'],
    [
      'Check-in is on Friday morning or Saturday afternoon.',
      'El registro es el viernes en la mañana o el sábado en la tarde.',
    ],
    [
      'Take your pass to the front desk. Bring the ticket.',
      'Lleva tu pase a recepción. Trae el boleto.',
    ],
  ],
];
const paraphrase: Page = [
  'Quién habla y a quién le habla',
  'My se refiere a lo mío, his a lo de él y your a lo de tu interlocutor. Al citar a Noah puedes usar I. Para explicarle algo a él, usa you. Just to check también introduce una verificación.',
  [
    [
      'Aisha told you to check in at the west desk and bring your notes.',
      'Aisha te indicó que te registres en el mostrador oeste y lleves tus notas.',
    ],
    [
      'Just to check, should I take my ticket to the front desk?',
      'Solo para confirmar, ¿debo llevar mi boleto a recepción?',
    ],
    [
      'You should call reception if the ticket is missing.',
      'Debes llamar a recepción si falta el boleto.',
    ],
    [
      'Please bring your pass on Wednesday morning.',
      'Por favor, trae tu pase el miércoles en la mañana.',
    ],
    ['If the notes are missing, call the front desk.', 'Si faltan las notas, llama a recepción.'],
    [
      'She asked you to bring the ticket and check in at reception.',
      'Te pidió llevar el boleto y registrarte en recepción.',
    ],
    [
      'Could you confirm whether I should call the desk?',
      '¿Podría confirmar si debo llamar al mostrador?',
    ],
  ],
];
const equipment: Page = [
  'Equipo del intercambio',
  'El registro del taller describe una falla. Separa el inicio, las interrupciones y el hecho de ayer. Stopped recording significa que dejó de grabar. Para contar resultados en una semana en curso puedes usar has stopped. Para describir el patrón usa has been + verbo en -ing.',
  [
    ['Equipment. Camera. Recording.', 'Equipo. Cámara. Grabación.'],
    ['The camera has had a problem since last night.', 'La cámara tiene una falla desde anoche.'],
    [
      'The camera has been shutting down on and off.',
      'La cámara se ha estado apagando de forma intermitente.',
    ],
    ['It stopped recording during the workshop.', 'Dejó de grabar durante el taller.'],
    [
      'The camera has stopped recording several times this week.',
      'La cámara ha dejado de grabar varias veces esta semana.',
    ],
    ['The camera has been stopping unexpectedly.', 'La cámara se ha estado deteniendo de repente.'],
    [
      'Camera log: two days of shutting down. Still shutting down today.',
      'Registro de la cámara. Lleva dos días apagándose y hoy sigue igual.',
    ],
    [
      'The cameras have been shutting down. They stopped recording last night.',
      'Las cámaras se han estado apagando. Dejaron de grabar anoche.',
    ],
  ],
];
const studio: Page = [
  'Entregar una muestra y recoger el equipo',
  'Sample es una muestra. Upload significa subir un archivo. Collect significa recoger algo. Comprueba si cambió la hora o el lugar. Relaciona la acción con la condición correcta.',
  [
    ['Bring a recording sample to the studio.', 'Lleva una muestra de grabación al estudio.'],
    [
      'Collect the equipment at the support desk on Monday afternoon.',
      'Recoge el equipo en el mostrador de soporte el lunes en la tarde.',
    ],
    [
      'Should I upload the recording if the sample is too large?',
      '¿Debo subir la grabación si la muestra es demasiado grande?',
    ],
    [
      'Support update: bring the file here instead of the studio.',
      'Novedad de soporte. Trae el archivo aquí en lugar de llevarlo al estudio.',
    ],
    ['I will bring the file.', 'Llevaré el archivo.'],
    ["I'll bring the sample on Friday afternoon.", 'Llevaré la muestra el viernes en la tarde.'],
    ['If the recording is too large, upload it.', 'Si la grabación es demasiado grande, súbela.'],
    [
      'The file is missing. Should I call the support desk?',
      'Falta el archivo. ¿Debo llamar al mostrador de soporte?',
    ],
  ],
];
const pages: Record<Scene, Page[]> = {
  start: [days, state],
  pattern: [days, rhythm],
  desk: [days, desk, paraphrase],
  confirm: [days, desk, paraphrase],
  camera: [days, equipment, studio, desk],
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
export const singaporeDefinitions = [...definitions.values()];
// Keep complete contextual examples, including multiword senses, in the offline review.
// Conserva ejemplos completos con las expresiones en contexto para el repaso sin conexión.
export function requirements(scene: Scene, topic: Topic, key: string, texts: string[]) {
  const u = unit(topic);
  const forms = [u.rule, u.forms[key]];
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
