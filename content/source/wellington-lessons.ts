import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { phrases } from './wellington-language';

export const line = (en: string, es: string): Translation => ({ en, es });
export const topics = {
  arrival: 'prior-past',
  timeline: 'prior-past',
  accounts: 'attribute',
  field: 'long-input',
  exhibition: 'proposal',
  transfer: 'proposal',
} as const;
export type Scene = keyof typeof topics;
export type Topic = (typeof topics)[Scene];
const unitId = 'lq-wellington-reporting';
export const objective = (topic: Topic) => unitId + '.' + topic;
export const missionId = (scene: Scene) => 'wellington-' + scene;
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
const evidence: Word = [
  'evidence',
  'evidencia',
  'We need more evidence.',
  'Necesitamos más evidencia.',
];
const observed: Word = ['observed', 'observó', 'Sam observed a change.', 'Sam observó un cambio.'];
const reported: Word = [
  'reported that',
  'informó que',
  'Luz reported that the path was open.',
  'Luz informó que el sendero estaba abierto.',
];
const modules: Record<Topic, Lesson> = {
  'prior-past': {
    title: 'Reconstruye la entrega',
    prerequisites: [
      'lq-rome-problems.background:form',
      'lq-miami-experiences.ever:form',
      'lq-cusco-past.past-irreg:w',
    ],
    words: [
      ['lookout', 'mirador', 'We met at the lookout.', 'Nos reunimos en el mirador.'],
      [
        'wrapper',
        'envoltorio',
        'I found a wrapper by the rope.',
        'Encontré un envoltorio junto a la cuerda.',
      ],
      evidence,
      [
        'by the time',
        'para cuando',
        'By the time I got there, the walk had started.',
        'Para cuando llegué, la caminata ya había empezado.',
      ],
      ['beforehand', 'de antemano', 'Check the route beforehand.', 'Revisa la ruta de antemano.'],
    ],
    review: [
      ['first', 'primero', 'First, check the log.', 'Primero, revisa el registro.'],
      ['report', 'informe', 'Who wrote the report?', '¿Quién escribió el informe?'],
      ['notice', 'notar', 'Did you notice the sign?', '¿Notaste el letrero?'],
    ],
    explanation:
      'Con first y then basta el pasado simple si cuentas los hechos en orden. Para mirar atrás desde otro momento pasado, marca lo anterior con had + participio (send → sent, see → seen). Already indica que ya pasó. Had not yet indica que todavía faltaba. Puedes empezar con before o by the time.',
    form: 'had + past participle',
    examples: [
      ['First I called. Then the team arrived.', 'Primero llamé. Luego llegó el equipo.'],
      [
        'I had already sent the map before Luz arrived.',
        'Ya había enviado el mapa antes de que llegara Luz.',
      ],
      [
        'Before Luz arrived, I had sent the map.',
        'Antes de que llegara Luz, yo había enviado el mapa.',
      ],
      [
        "By the time I arrived, they hadn't read the note yet.",
        'Cuando llegué, todavía no habían leído la nota.',
      ],
      ['The team had left by the time I called.', 'El equipo ya se había ido cuando llamé.'],
    ],
    conversation: [
      ['What happened first?', '¿Qué pasó primero?'],
      ["I'd sent the report beforehand.", 'Ya había enviado el informe.'],
    ],
  },
  attribute: {
    title: 'Distingue un testimonio de una conjetura',
    prerequisites: [
      'lq-wellington-reporting.prior-past:form',
      'lq-cairo-instructions.relay:form',
      'lq-hobart-risk.certainty:l',
    ],
    words: [
      [
        'according to',
        'según',
        'According to Luz, the path was clear.',
        'Según Luz, el sendero estaba despejado.',
      ],
      observed,
      reported,
      [
        'claimed',
        'afirmó (sin comprobarlo)',
        'A visitor claimed the gate was open.',
        'Una visitante afirmó que la puerta estaba abierta.',
      ],
      ['noted', 'señaló', 'She noted the time.', 'Anotó la hora.'],
    ],
    review: [
      evidence,
      [
        'report',
        'informar',
        'Please report any change.',
        'Informa de cualquier cambio, por favor.',
      ],
      [
        'as far as I know',
        'hasta donde sé',
        'As far as I know, nobody called.',
        'Hasta donde sé, nadie llamó.',
      ],
    ],
    explanation:
      'Para contar lo que oíste, identifica a la persona y usa said that o reported that. Al mirar atrás, I pasa a he o she según quién habló, did not see pasa a had not seen y yesterday a the day before. Conserva might si solo era una posibilidad. Si el dato sigue vigente, puedes mantener el presente. En preguntas indirectas usa if u otra palabra interrogativa y orden de afirmación.',
    form: 'reported that',
    examples: [
      ['Luz said that she had not seen the sign.', 'Luz dijo que no había visto el letrero.'],
      ["Sam reported that he hadn't seen the map.", 'Sam informó que no había visto el mapa.'],
      ['He said that the group might be late.', 'Dijo que el grupo quizá llegaría tarde.'],
      ['She said that the gate is still locked.', 'Dijo que la puerta sigue cerrada con llave.'],
      [
        'I asked if she had called the day before.',
        'Le pregunté si había llamado el día anterior.',
      ],
      ['Sam asked when the team arrived.', 'Sam preguntó cuándo llegó el equipo.'],
    ],
    conversation: [
      ['Did she see it herself?', '¿Lo vio ella misma?'],
      ['She heard it from a visitor.', 'Se lo contó una visitante.'],
    ],
  },
  'long-input': {
    title: 'Contrasta el informe oral con el aviso',
    prerequisites: [
      'lq-wellington-reporting.attribute:l',
      'lq-tokyo-collaboration.summarize-project:r',
      'lq-hobart-risk.certainty:l',
    ],
    words: [
      [
        'baseline',
        'punto de referencia inicial',
        'The first count gives us a baseline.',
        'El primer conteo nos da un punto de referencia.',
      ],
      ['method', 'método', 'Use the same method each week.', 'Usa el mismo método cada semana.'],
      [
        'sample',
        'muestra',
        'Our sample includes two groups.',
        'Nuestra muestra incluye dos grupos.',
      ],
      [
        'preliminary',
        'preliminar',
        'The results are preliminary.',
        'Los resultados son preliminares.',
      ],
      [
        'trend',
        'tendencia',
        'A single day cannot show a trend.',
        'Un solo día no permite ver una tendencia.',
      ],
    ],
    review: [observed, evidence, reported],
    explanation:
      'Toma notas en tres columnas. Anota fuente y hora, afirmación y límite. For example introduce evidencia, by the way abre un paréntesis y back to retoma la idea. Separa el conteo observado de lo que supones. Al comparar fuentes usa la más reciente para los cambios de horario.',
    form: 'claim and qualification',
    examples: [
      ['For example, we counted two bags.', 'Por ejemplo, contamos dos bolsas.'],
      ['By the way, the route has changed.', 'Por cierto, la ruta cambió.'],
      [
        'Back to the sample. We need another count.',
        'Volvamos a la muestra. Hace falta otro conteo.',
      ],
      [
        'Sam counted two sets of marks. The store will open at six. The reason is unknown.',
        'Sam contó dos grupos de marcas. La tienda abrirá a las seis. Se desconoce la razón.',
      ],
      ['We do not know what caused the change.', 'Desconocemos qué causó el cambio.'],
    ],
    conversation: [
      ['Is one walk enough?', '¿Basta con una caminata?'],
      ['It only gives us a starting point.', 'Solo nos da un punto de partida.'],
    ],
  },
  proposal: {
    title: 'Propón un cambio y define cómo medirlo',
    prerequisites: [
      'lq-wellington-reporting.long-input:w',
      'lq-wellington-reporting.attribute:w',
      'lq-hobart-risk.recommend-risk:w',
      'lq-hobart-risk.concede:form',
    ],
    words: [
      [
        'signage',
        'señalización',
        'Clear signage might help.',
        'Una señalización clara podría ayudar.',
      ],
      ['trial', 'prueba piloto', 'Run a trial for a week.', 'Haz una prueba piloto de una semana.'],
      ['indicator', 'indicador', 'Use the count as an indicator.', 'Usa el conteo como indicador.'],
      [
        'outcome',
        'resultado',
        'What outcome would count as success?',
        '¿Qué resultado indicaría que funcionó?',
      ],
      ['measurable', 'medible', 'Set a measurable goal.', 'Fija una meta medible.'],
    ],
    review: [
      [
        'threshold',
        'umbral',
        'Set a threshold before the trial.',
        'Fija un umbral antes de la prueba.',
      ],
      evidence,
      observed,
    ],
    explanation:
      'Usa I recommend + sustantivo y because para justificar la decisión. Reconoce una objeción con although y responde con una medida concreta. Might help indica una posibilidad. Would enable us to explica qué permitiría una prueba. Elige un indicador, un plazo y una meta que puedas comparar con el punto de partida. Añade un plan alternativo con if.',
    form: 'recommend + reason',
    examples: [
      [
        'I recommend a walk because we can invite ten people.',
        'Recomiendo una caminata porque podemos invitar a diez personas.',
      ],
      [
        'Although space is limited, we can share photos.',
        'Aunque hay poco espacio, podemos compartir fotos.',
      ],
      [
        'A larger sign might help. A trial would enable us to compare counts.',
        'Un letrero más grande podría ayudar. Una prueba nos permitiría comparar conteos.',
      ],
      ["We'll hold a meeting tomorrow at six.", 'Haremos una reunión mañana a las seis.'],
      [
        'If the count stays above two next week, we will move the sign.',
        'Si el conteo sigue por encima de dos la próxima semana, moveremos el letrero.',
      ],
    ],
    conversation: [
      ['How will we know if it works?', '¿Cómo sabremos si funciona?'],
      ['Count the marks again next week.', 'Vuelve a contar las marcas la próxima semana.'],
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
  const rule = define('grammar.wellington.' + topic, 'grammar', m.explanation, examples);
  const pattern = define(id, 'pattern', m.title, examples, m.form);
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [
        define(
          'lex.wellington.' +
            (term === 'report' && topic === 'attribute' ? 'report-verb' : slug(term)),
          'lexical',
          meaning,
          [line(en, es)],
          term,
        ),
      ],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'wellington.' + (term === 'report' && topic === 'attribute' ? 'report-verb' : slug(term)),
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
    contextEs: 'Wellington · ' + m.title,
    cefr: 'B2',
    order: 66 + index,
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
