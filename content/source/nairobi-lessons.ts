import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { phrases } from './nairobi-language';

export const line = (en: string, es: string): Translation => ({ en, es });
export const topics = {
  welcome: 'deadline',
  roster: 'deadline',
  minutes: 'passive',
  discussion: 'participation',
  agreement: 'mediate',
  cleanup: 'mediate',
} as const;
export type Scene = keyof typeof topics;
export type Topic = (typeof topics)[Scene];
const unitId = 'lq-nairobi-agreements';
export const objective = (topic: Topic) => unitId + '.' + topic;
export const missionId = (scene: Scene) => 'nairobi-' + scene;
type Pair = [string, string];
type Word = [string, string, string, string];
type Lesson = {
  title: string;
  prerequisites: string[];
  words: Word[];
  review: Word[];
  explanation: string;
  examples: Pair[];
  form: string;
  conversation: [Pair, Pair];
};
const provided: Word = [
  'provided that',
  'siempre que',
  'I can help provided that we share the work.',
  'Puedo ayudar siempre que compartamos el trabajo.',
];
const deadline: Word = [
  'deadline',
  'plazo',
  'Friday is the deadline.',
  'El plazo vence el viernes.',
];
const sheet: Word = [
  'sign-in sheet',
  'lista de registro',
  'Please email me the sign-in sheet.',
  'Por favor, mándame la lista de registro por correo.',
];
const take: Word = [
  'take over',
  'hacerse cargo',
  'Can you take over at noon?',
  '¿Puedes hacerte cargo al mediodía?',
];
const minutes: Word = [
  'minutes',
  'acta de la reunión',
  'The minutes list our decisions.',
  'El acta recoge nuestras decisiones.',
];
const action: Word = [
  'action item',
  'tarea acordada',
  'Each action item needs an owner.',
  'Cada tarea acordada necesita un responsable.',
];
const priority: Word = [
  'priority',
  'prioridad',
  'Access is our priority.',
  'El acceso es nuestra prioridad.',
];

const modules: Record<Topic, Lesson> = {
  deadline: {
    title: 'Acordar turnos y condiciones',
    prerequisites: [
      'lq-hobart-risk.concede:form',
      'lq-tokyo-collaboration.handover:s',
      'lq-toronto-signup.rules:form',
    ],
    words: [
      provided,
      deadline,
      take,
      sheet,
      [
        'accountable',
        'responsable de rendir cuentas',
        'Who is accountable for the schedule?',
        '¿Quién responde por el horario?',
      ],
    ],
    review: [
      [
        'constraint',
        'limitación',
        'Time is our main constraint.',
        'El tiempo es nuestra principal limitación.',
      ],
      [
        'pending',
        'pendiente',
        'Our request is still pending.',
        'Nuestra solicitud sigue pendiente.',
      ],
      ['approval', 'aprobación', 'We need your approval.', 'Necesitamos tu aprobación.'],
    ],
    explanation:
      'By marca el límite. Llegar antes también sirve. Until mantiene la actividad hasta ese momento y at sitúa el relevo. Cover significa cubrir un turno, take over es asumirlo y relieve a alguien es relevarlo. Para poner una condición usa provided (that), as long as o if y presente. Nombra a quien debe cumplirla.',
    form: 'provided that / as long as + present',
    examples: [
      [
        'Luz will cover the desk by nine.',
        'Luz estará a cargo de la mesa a más tardar a las nueve.',
      ],
      ['By nine, Luz will open the desk.', 'A más tardar a las nueve, Luz abrirá la mesa.'],
      [
        'Luz will cover the desk until noon. Sam will relieve her at noon.',
        'Luz atenderá hasta el mediodía. Sam la relevará a esa hora.',
      ],
      [
        'Sam can take over as long as Luz handles the early arrivals.',
        'Sam puede hacerse cargo siempre que Luz atienda a quienes lleguen temprano.',
      ],
      [
        'Provided that you email me the list, I can help.',
        'Siempre que me mandes la lista por correo, puedo ayudar.',
      ],
    ],
    conversation: [
      ['Can you cover the desk?', '¿Puedes cubrir la mesa?'],
      ['Yes, if you can relieve me at noon.', 'Sí, si puedes relevarme al mediodía.'],
    ],
  },
  passive: {
    title: 'Redactar el acta sin perder al responsable',
    prerequisites: [
      'lq-nairobi-agreements.deadline:w',
      'lq-london-disruptions.notices:form',
      'lq-wellington-reporting.attribute:w',
    ],
    words: [
      minutes,
      action,
      [
        'submit',
        'entregar para revisión',
        'Submit the draft by noon.',
        'Entrega el borrador a más tardar al mediodía.',
      ],
      ['approve', 'aprobar', 'Can we approve the plan?', '¿Podemos aprobar el plan?'],
      ['circulate', 'distribuir', 'I will circulate the minutes.', 'Voy a distribuir el acta.'],
    ],
    review: [deadline, sheet, take],
    explanation:
      'En activa, el responsable va primero. En pasiva, empieza con lo que recibe la acción y usa be + participio. Para una promesa usa will be sent o will be emailed. Has been sent afirmaría un envío ya realizado. By + persona identifica al agente y by + momento marca el plazo. Si el equipo necesita saber quién actúa, conserva su nombre.',
    form: 'will be + past participle',
    examples: [
      [
        'Luz will send the list. The list will be sent.',
        'Luz enviará la lista. La lista se enviará.',
      ],
      [
        'The list is sent every week. It was sent yesterday.',
        'La lista se envía cada semana. Se envió ayer.',
      ],
      ['The list has been sent.', 'La lista ya se envió.'],
      [
        'By Friday afternoon, the list will be emailed to Sam by Luz.',
        'A más tardar el viernes por la tarde, Luz le enviará la lista a Sam por correo.',
      ],
      [
        'The list will be emailed by Luz to Sam by Friday afternoon.',
        'Luz le enviará la lista a Sam por correo a más tardar el viernes por la tarde.',
      ],
    ],
    conversation: [
      ['Who will send the minutes?', '¿Quién enviará el acta?'],
      ['The minutes will be sent by Luz.', 'Luz enviará el acta.'],
    ],
  },
  participation: {
    title: 'Dar la palabra y aclarar límites',
    prerequisites: [
      'lq-nairobi-agreements.deadline:s',
      'lq-nairobi-agreements.passive:r',
      'lq-london-disruptions.confirm-info:s',
    ],
    words: [
      ['take the floor', 'tomar la palabra', 'May I take the floor?', '¿Puedo tomar la palabra?'],
      [
        'invite input',
        'pedir opiniones',
        'Let’s invite input from the team.',
        'Pidamos opiniones al equipo.',
      ],
      [
        'elaborate',
        'explicar con más detalle',
        'Could you elaborate on that?',
        '¿Podrías explicarlo con más detalle?',
      ],
      ['clarify', 'aclarar', 'Could you clarify the time?', '¿Podrías aclarar la hora?'],
      [
        'propose an amendment',
        'proponer un cambio',
        'I would like to propose an amendment.',
        'Me gustaría proponer un cambio.',
      ],
    ],
    review: [
      ['workshop', 'taller', 'The workshop starts at eleven.', 'El taller empieza a las once.'],
      priority,
      minutes,
    ],
    explanation:
      'Invita por nombre y deja espacio para responder. What y when abren la conversación. Could you y would you suavizan una petición. Para intervenir usa May I add something? Reconoce la objeción y ofrece una alternativa. Una pregunta breve al final confirma lo que crees haber entendido. Might expresa posibilidad y no basta para asignar un turno.',
    form: 'Would you be available …?',
    examples: [
      ['What would work for you?', '¿Qué te funcionaría?'],
      ['Luz, could you stay until noon?', 'Luz, ¿podrías quedarte hasta el mediodía?'],
      ['Would you be available until noon, Luz?', '¿Estarías disponible hasta el mediodía, Luz?'],
      [
        'May I add something? I see your point, but I can help.',
        '¿Puedo agregar algo? Entiendo lo que dices, pero puedo ayudar.',
      ],
      ['You need to leave at noon, don’t you?', 'Necesitas irte al mediodía, ¿verdad?'],
    ],
    conversation: [
      ['When are you available?', '¿Cuándo estás disponible?'],
      ['I might be free at ten.', 'Quizá esté libre a las diez.'],
    ],
  },
  mediate: {
    title: 'Mediar y confirmar un acuerdo',
    prerequisites: [
      'lq-nairobi-agreements.participation:s',
      'lq-paris-recommendations.agree-view:s',
      'lq-tokyo-permission.preference:s',
      'lq-wellington-reporting.proposal:s',
    ],
    words: [
      [
        'common ground',
        'punto en común',
        'Let’s find common ground.',
        'Busquemos un punto en común.',
      ],
      [
        'compromise',
        'solución de mutuo acuerdo',
        'Can we reach a compromise?',
        '¿Podemos llegar a un acuerdo?',
      ],
      [
        'workload',
        'carga de trabajo',
        'We can share the workload.',
        'Podemos compartir la carga de trabajo.',
      ],
      [
        'equitable',
        'equitativo',
        'Is that equitable for both of you?',
        '¿Es equitativo para ambos?',
      ],
      [
        'revised terms',
        'condiciones modificadas',
        'Do you agree to the revised terms?',
        '¿Aceptan las condiciones modificadas?',
      ],
    ],
    review: [priority, provided, action],
    explanation:
      'Resume las dos necesidades sin culpar a nadie. Although introduce una dificultad y if presenta una condición que hace viable una contrapropuesta. Pregunta si el cambio les sirve y espera un sí. From … to delimita un tramo. Al cerrar, indica quién hará qué, en qué momento y qué hacer si falla el plan.',
    form: 'although + clause / if + present',
    examples: [
      ['You both want the desk to stay open.', 'Ambos quieren que la mesa siga abierta.'],
      ['Although time is short, I can help.', 'Aunque hay poco tiempo, puedo ayudar.'],
      ['I can help although time is short.', 'Puedo ayudar aunque hay poco tiempo.'],
      [
        'If Sam is late, call Luz. Call Luz if Sam is late.',
        'Si Sam se retrasa, llama a Luz. Llama a Luz si Sam se retrasa.',
      ],
      ['Will that work for both of you?', '¿Eso les funcionará a los dos?'],
    ],
    conversation: [
      ['Could you cover the desk from ten to noon?', '¿Podrías cubrir la mesa de diez a doce?'],
      ['Yes, I agree to that shift.', 'Sí, acepto ese turno.'],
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
  const rule = define('grammar.nairobi.' + topic, 'grammar', m.explanation, examples);
  const pattern = define(id, 'pattern', m.title, examples, m.form);
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.nairobi.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'nairobi.' + slug(term),
    en: term,
    es: meaning,
    example,
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId: unitId,
    title: m.title,
    objectiveEs: m.title,
    contextEs: 'Nairobi · ' + m.title,
    cefr: 'B2',
    order: 70 + index,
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
  return { lesson, rule, pattern, vocabulary };
}
export const units = (Object.keys(modules) as Topic[]).map(prepare);
export const unit = (topic: Topic) => units.find((u) => u.lesson.id === objective(topic))!;
const visible = new Map<Scene, Ref[]>();
function teach(scene: Scene): TravelStep[] {
  const u = unit(topics[scene]);
  const cards = u.vocabulary;
  const refs = cards.flatMap((w) => w.teaches ?? []);
  visible.set(scene, refs);
  const pages: TravelStep[] = [];
  function page(title: string, text: string, examples: Translation[]) {
    const first = pages.length === 0;
    const id = missionId(scene) + '-teach-' + (pages.length + 1);
    const phrases = examples.map((e, i) =>
      define('lex.' + id + '.' + i, 'lexical', e.es, [e], e.en),
    );
    refs.push(...phrases);
    pages.push({
      id,
      type: 'teach',
      title,
      text,
      examples,
      vocabularyTerms: first ? cards.map((w) => w.term) : [],
      instruction: {
        lessonId: u.lesson.id,
        stage: first ? 'both' : 'grammar',
        references: first ? [u.rule, u.pattern, ...phrases] : phrases,
      },
    });
  }
  page(u.lesson.title, u.lesson.introEs, u.lesson.examples);
  const pairs = phrases[scene];
  for (let i = 0; i < pairs.length; i += 6)
    page(
      'En contexto · ' + (1 + i / 6),
      'Escucha y compara estas expresiones de práctica. Los datos del caso vienen después.',
      pairs.slice(i, i + 6).map(([en, es]) => line(en, es)),
    );
  return pages;
}
export const introductions = Object.fromEntries(
  (Object.keys(topics) as Scene[]).map((scene) => [scene, teach(scene)]),
);
export const definitionsForReview = [...definitions.values()];
export function requirements(scene: Scene, texts: string[]) {
  const { rule, pattern } = unit(topics[scene]);
  const words = (s: string) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const remaining = new Set(words(texts.join(' ')));
  const used = visible.get(scene)!.filter((r) => {
    const tokens = words(r.form!);
    if (!tokens.some((t) => remaining.has(t))) return false;
    tokens.forEach((t) => remaining.delete(t));
    return true;
  });
  return [rule, pattern, ...used];
}
