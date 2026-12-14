import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const unitId = 'lq-paris-recommendations';
export type Topic = 'define' | 'recommend' | 'agree-view';
export type Scene = 'discover' | 'visitors' | 'experience' | 'decision' | 'share';
export const objective = (topic: Topic) => unitId + '.' + topic;
type Word = [string, string, string, string];
type Pair = [string, string];
interface Lesson {
  title: string;
  prerequisites: string[];
  words: Word[];
  review: Word[];
  explanation: string;
  examples: Pair[];
  forms: Record<string, [string, string, number]>;
  conversation: [Pair, Pair];
}
const exhibit: Word = [
  'exhibit',
  'exposición',
  'An exhibit can tell a story.',
  'Una exposición puede contar una historia.',
];
const suitable: Word = [
  'suitable',
  'adecuado',
  'Is this visit suitable for children?',
  '¿Es adecuada esta visita para niños?',
];
const audience: Word = [
  'audience',
  'público',
  'The audience can ask questions.',
  'El público puede hacer preguntas.',
];
const prefer: Word = ['prefer', 'preferir', 'I prefer making things.', 'Prefiero crear cosas.'];
const recommend: Word = [
  'recommend',
  'recomendar',
  'I recommend this book.',
  'Recomiendo este libro.',
];
export const modules: Record<Topic, Lesson> = {
  define: {
    title: 'Identifica personas y actividades',
    prerequisites: [
      'lq-home-plaza.origins:form',
      'lq-nyc-options.compare:form',
      'lq-london-disruptions.notices:r',
    ],
    words: [
      exhibit,
      [
        'workshop',
        'taller',
        'The workshop teaches new skills.',
        'El taller enseña habilidades nuevas.',
      ],
      audience,
      [
        'feature',
        'característica',
        'The main feature is the light.',
        'La característica principal es la luz.',
      ],
      suitable,
    ],
    review: [
      ['museum', 'museo', 'The museum opens at ten.', 'El museo abre a las diez.'],
      ['photo', 'foto', 'This photo shows a street.', 'Esta foto muestra una calle.'],
      ['accessible', 'accesible', 'There is an accessible entrance.', 'Hay una entrada accesible.'],
    ],
    explanation:
      'Una cláusula especificativa identifica de quién o de qué hablas. Se coloca junto al nombre, normalmente sin comas. Usa who para personas, which para cosas o that para ambos. Si el relativo hace la acción, no se omite. Si ya hay un sujeto como Sam, puedes omitir el relativo que funciona como objeto.',
    examples: [
      [
        'An exhibit that shows street life is downstairs.',
        'La exposición que muestra la vida en la calle está abajo.',
      ],
      ['The artists who paint portraits are here.', 'Los artistas que pintan retratos están aquí.'],
      [
        'The exhibit which Sam likes is open. The exhibit Sam likes is open.',
        'La exposición que le gusta a Sam está abierta. Las dos formas son válidas.',
      ],
      [
        'Luz, what are you interested in? Do we need an accessible entrance?',
        'Luz, ¿qué te interesa? ¿Necesitamos una entrada accesible?',
      ],
      [
        'A workshop which teaches traditional techniques is upstairs.',
        'En el piso de arriba hay un taller que enseña técnicas tradicionales.',
      ],
    ],
    forms: {
      define: ['a thing that / which + verb', 'Identificar una actividad', 0],
      people: ['people who / that + verb', 'Identificar personas', 1],
      object: ['the exhibit (that) Sam likes', 'Distinguir sujeto y objeto', 2],
      questions: ['What are you interested in?', 'Preguntar por un interés o requisito', 3],
    },
    conversation: [
      ['Which artists do you mean?', '¿A qué artistas te refieres?'],
      ['The ones that paint portraits.', 'A los que pintan retratos.'],
    ],
  },
  recommend: {
    title: 'Recomienda con dos motivos',
    prerequisites: [
      'lq-paris-recommendations.define:form',
      'lq-nyc-options.interview:s',
      'lq-nyc-options.routes:form',
    ],
    words: [
      recommend,
      ['worth', 'que vale la pena', 'It is worth reading.', 'Vale la pena leerlo.'],
      prefer,
      ['interactive', 'interactivo', 'The class is interactive.', 'La clase es interactiva.'],
      [
        'highlight',
        'lo más destacado',
        'The highlight is a live show.',
        'Lo más destacado es un espectáculo en vivo.',
      ],
    ],
    review: [
      exhibit,
      suitable,
      ['experience', 'experiencia', 'We shared an experience.', 'Compartimos una experiencia.'],
    ],
    explanation:
      'Recommend + sustantivo nombra tu opción. Recommend + verbo en -ing propone hacer algo. No uses recommend to visit. Should + verbo base aconseja y could ofrece una posibilidad. Be worth + -ing valora una experiencia. Explica la relación con la persona usando because y añade otro motivo con and o un ejemplo con for example.',
    examples: [
      [
        "I'd recommend visiting the market because it has local food and you can meet farmers.",
        'Recomendaría visitar el mercado porque hay comida local y puedes conocer a agricultores.',
      ],
      ['I recommend the market.', 'Recomiendo el mercado.'],
      [
        'You could try the workshop. You should visit the gallery.',
        'Podrías probar el taller. Deberías visitar la galería.',
      ],
      [
        'The gallery is worth visiting because you can see the artists at work.',
        'Vale la pena visitar la galería porque se puede ver a los artistas trabajando.',
      ],
      [
        'For example, you can ask how they make a sculpture.',
        'Por ejemplo, puedes preguntar cómo hacen una escultura.',
      ],
    ],
    forms: {
      recommend: ['recommend + verb-ing', 'Proponer una acción', 0],
      noun: ['recommend + noun', 'Recomendar un lugar', 1],
      advice: ['should / could + base verb', 'Dar una sugerencia', 2],
      worth: ['be worth + verb-ing', 'Explicar el valor', 3],
      follow: ['It ends at …', 'Aclarar un dato práctico', 4],
    },
    conversation: [
      ['Do you prefer watching or making things?', '¿Prefieres observar o crear cosas?'],
      [
        'I like making things. What would you recommend?',
        'Me gusta crear cosas. ¿Qué recomendarías?',
      ],
    ],
  },
  'agree-view': {
    title: 'Negocia una decisión para el grupo',
    prerequisites: [
      'lq-paris-recommendations.recommend:s',
      'lq-paris-recommendations.define:form',
      'lq-london-disruptions.conditions:s',
    ],
    words: [
      [
        'tradeoff',
        'lo que se gana y se cede',
        'The tradeoff is less time together.',
        'A cambio tendremos menos tiempo juntos.',
      ],
      ['point', 'argumento', 'That is a good point.', 'Es un buen argumento.'],
      ['agree', 'estar de acuerdo', 'I agree with you.', 'Estoy de acuerdo contigo.'],
      [
        'however',
        'sin embargo',
        'It is free. However, it is full.',
        'Es gratis. Sin embargo, está lleno.',
      ],
      ['priority', 'prioridad', 'Our priority is access.', 'Nuestra prioridad es el acceso.'],
    ],
    review: [prefer, recommend, audience],
    explanation:
      'Reconoce una opinión concreta antes de proponer otra opción. But une ideas en contraste. Para empezar una nueva oración usa However, con coma. Distingue una preferencia negociable de una condición obligatoria. Al confirmar, nombra la elección y lo que queda para después.',
    examples: [
      [
        'I see your point, but I prefer the park because we can walk.',
        'Entiendo tu punto, pero prefiero el parque porque podemos caminar.',
      ],
      [
        'We agreed on the park. We will skip the movie.',
        'Acordamos ir al parque. Dejaremos la película para otra ocasión.',
      ],
      ['The park, which is nearby, is accessible.', 'El parque, que queda cerca, es accesible.'],
      [
        'I agree that the movie sounds interesting. However, we have limited time.',
        'Estoy de acuerdo en que la película parece interesante. Sin embargo, tenemos poco tiempo.',
      ],
      [
        'You prefer music. I recommended a concert because we love singing. We chose a play instead.',
        'Prefieres la música. Recomendé un concierto porque nos encanta cantar. Elegimos una obra en su lugar.',
      ],
    ],
    forms: {
      'agree-view': ['I see your point, but …', 'Reconocer y contrastar', 0],
      confirm: ['We agreed on …', 'Confirmar lo acordado', 1],
      extra: [', which … ,', 'Agregar un dato con comas', 2],
      summary: ['I recommended … We chose …', 'Resumir la decisión', 4],
    },
    conversation: [
      ['The park is close. What do you think?', 'El parque está cerca. ¿Qué opinas?'],
      [
        "That's a good point. However, it may rain.",
        'Es un buen argumento. Sin embargo, puede llover.',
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
  const rule = define('grammar.paris.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(key === topic ? id : 'pattern.paris.' + key, 'pattern', label, [examples[n]], form),
    ]),
  );
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.paris.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'paris.' + slug(term),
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
    contextEs: 'París · ' + m.title,
    cefr: 'B1',
    order: 46 + index,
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
export const missionId = (scene: Scene) => 'paris-' + scene;
const primary: Record<Scene, Topic> = {
  discover: 'define',
  visitors: 'define',
  experience: 'recommend',
  decision: 'agree-view',
  share: 'agree-view',
};
export const topicsFor = (scene: Scene): Topic[] =>
  scene === 'share' ? ['define', 'recommend', 'agree-view'] : [primary[scene]];
export const vocabularyFor = (scene: Scene) =>
  scene === 'visitors' || scene === 'share' ? [] : unit(primary[scene]).vocabulary;

const workshops: Record<Scene, [string, string, Pair[]][]> = {
  discover: [
    [
      'Antes de escuchar',
      'Busca el material, la acción y el resultado. El público puede preguntar, observar o participar.',
      [
        [
          'This workshop teaches printing. You can take one print home.',
          'Este taller enseña grabado. Puedes llevarte un grabado a casa.',
        ],
        ['Ask questions about the maps.', 'Haz preguntas sobre los mapas.'],
      ],
    ],
    [
      'Una pista para cada sala',
      'Fíjate en la acción, el material y quién participa. Que dos actividades incluyan arte no significa que sean iguales. Para dar una pista basta un grupo nominal.',
      [
        [
          'Look at the old photos of everyday life in Paris. They show families at work and at home.',
          'Mira las fotos antiguas de la vida cotidiana en París. Muestran familias en el trabajo y en casa.',
        ],
        [
          'In the sculpture gallery, artists who work with wood answer questions.',
          'En la galería de esculturas, los artistas que trabajan con madera responden preguntas.',
        ],
        [
          'At an interactive workshop you make prints with ink and paper.',
          'En un taller interactivo haces grabados con tinta y papel.',
        ],
        [
          'A photo exhibit shows history. A guide tells stories about people in the streets.',
          'Una exposición de fotos muestra la historia. Un guía cuenta historias sobre la gente en las calles.',
        ],
      ],
    ],
    [
      'Sujeto u objeto',
      'En artists who work, who es el sujeto de work. En the workshop that Luz likes, Luz es el sujeto y that es el objeto. Si te piden mostrar el pronombre, escríbelo.',
      [
        [
          'A workshop that teaches painting. The workshop that Luz likes.',
          'Un taller que enseña pintura. El taller que le gusta a Luz.',
        ],
        [
          'I can see the past here. These pictures show how people lived.',
          'Aquí puedo ver el pasado. Estas imágenes muestran cómo vivía la gente.',
        ],
        [
          'You can watch them carve wood and talk to them about their art.',
          'Puedes verlos tallar madera y hablar con ellos de su arte.',
        ],
        [
          'Visitors who love music meet musicians who play jazz.',
          'Los visitantes a quienes les encanta la música conocen a músicos que tocan jazz.',
        ],
      ],
    ],
  ],
  visitors: [
    [
      'Actividades y materiales',
      'Mira qué hace cada visitante y qué materiales necesita.',
      [
        [
          'The pictures show the past. Sam wants to see them.',
          'Las imágenes muestran el pasado. Sam quiere verlas.',
        ],
        [
          'The workshop has ink and paper. Luz likes making things.',
          'El taller tiene tinta y papel. A Luz le gusta crear cosas.',
        ],
        ['The gallery visit starts at ten.', 'La visita a la galería comienza a las diez.'],
        ['This class only teaches painting.', 'Esta clase solo enseña pintura.'],
      ],
    ],
    [
      'Pregunta antes de elegir',
      'Para averiguar un interés, llama a la persona por su nombre. Una pregunta sobre tiempo o acceso pide un dato del grupo. Confirma cada dato por separado. Para identificar, usa who o that para personas y which o that para cosas, sin comas.',
      [
        [
          'Sam, what do you like? Luz, what do you prefer? Alex, what are you interested in?',
          'Sam, ¿qué te gusta? Luz, ¿qué prefieres? Alex, ¿qué te interesa?',
        ],
        [
          'Do we need step-free access? When do we have to be back?',
          '¿Necesitamos acceso sin escalones? ¿Cuándo tenemos que regresar?',
        ],
        [
          'What time does the workshop start? Could you tell me what you like?',
          '¿A qué hora empieza el taller? ¿Podrías decirme qué te gusta?',
        ],
        [
          'Sam likes the exhibit that shows old maps. Luz likes artists who make prints.',
          'A Sam le gusta la exposición que muestra mapas antiguos. A Luz le gustan los artistas que hacen grabados.',
        ],
      ],
    ],
    [
      'Lee dos fuentes',
      'Compara el folleto con lo que dice cada visitante. Un deseo individual no garantiza que haya espacio o acceso para el grupo. El tiempo de ida y el de vuelta se cuentan por separado.',
      [
        [
          'The photo exhibit shows everyday life. Visitors can meet artists who work with wood in the sculpture gallery.',
          'La exposición de fotos muestra la vida cotidiana. En la galería de esculturas los visitantes pueden conocer a artistas que trabajan con madera.',
        ],
        [
          'Make prints at the interactive workshop. The group needs a place without stairs.',
          'Haz grabados en el taller interactivo. El grupo necesita un lugar sin escaleras.',
        ],
        [
          'Walk five minutes each way. Check the available places before you leave.',
          'Camina cinco minutos por trayecto. Revisa el cupo antes de salir.',
        ],
        [
          'I love history and street photos. I want to talk to a guide about art.',
          'Me encanta la historia y la fotografía callejera. Quiero hablar de arte con un guía.',
        ],
      ],
    ],
  ],
  experience: [
    [
      'Un límite concreto',
      'Compara el cupo con la cantidad de visitantes.',
      [
        ['It tells stories about the city.', 'Cuenta historias de la ciudad.'],
        [
          'There are three places in the museum class about painting.',
          'Hay tres lugares en la clase de pintura del museo.',
        ],
      ],
    ],
    [
      'Una reseña útil',
      'Una hora y una actividad se pueden verificar en el folleto. Expresiones como I think señalan una opinión. Busca además a quién va dirigida la propuesta y qué límite tiene.',
      [
        [
          'I think the photo exhibit is wonderful. It shows old photos and brings everyday life to the audience.',
          'Creo que la exposición de fotos es maravillosa. Muestra fotos antiguas y acerca la vida cotidiana al público.',
        ],
        [
          'I recommend the sculpture gallery for visitors who like wood. You can meet the artists and ask questions.',
          'Recomiendo la galería de esculturas a quienes les gusta la madera. Pueden conocer a los artistas y hacer preguntas.',
        ],
        [
          'You can make prints and take one home. The workshop has six places.',
          'Puedes hacer grabados y llevarte uno a casa. El taller tiene seis lugares.',
        ],
        [
          'The best part is the music. It starts at ten and ends at ten thirty.',
          'Lo mejor es la música. Empieza a las diez y termina a las diez y media.',
        ],
      ],
    ],
    [
      'Un motivo para cada persona',
      'For + nombre identifica al destinatario. Empieza con For Sam, o coloca for Sam después de la actividad. Relaciona dos datos con sus intereses. Al responder una pregunta de horario, distingue el inicio del final.',
      [
        [
          'For Sam, I recommend visiting the gallery because it features wood sculptures and he can meet the artists.',
          'Para Sam recomiendo visitar la galería porque presenta esculturas de madera y él puede conocer a los artistas.',
        ],
        [
          'I recommend visiting the exhibit for Luz because it shows old photos and she likes history.',
          'Recomiendo visitar la exposición para Luz porque muestra fotos antiguas y a ella le gusta la historia.',
        ],
        [
          'It ends at ten twenty. We can be back by ten forty.',
          'Termina a las diez y veinte. Podemos regresar a más tardar a las diez y cuarenta.',
        ],
        [
          'You should try the class because it is interactive and you can learn to paint.',
          'Deberías probar la clase porque es interactiva y puedes aprender a pintar.',
        ],
      ],
    ],
  ],
  decision: [
    [
      'Escucha los límites',
      'Anota qué sigue disponible y qué prefiere cada persona.',
      [
        [
          'The class that teaches printing is full. The maps are in the gallery.',
          'La clase que enseña grabado está llena. Los mapas están en la galería.',
        ],
        [
          'Sam prefers to meet artists. That is a good point. The park is close.',
          'Sam prefiere conocer artistas. Es un buen argumento. El parque está cerca.',
        ],
      ],
    ],
    [
      'Identificación o detalle extra',
      'The exhibit that shows old photos identifica cuál. The photo exhibit, which shows old photos, ya está identificado. El dato extra lleva dos comas si está en medio. Entre comas usa which para cosas o who para personas, nunca that. En una propuesta puedes omitir ese detalle.',
      [
        [
          'The exhibit that shows old photos is upstairs.',
          'La exposición que muestra fotos antiguas está arriba.',
        ],
        [
          'The photo exhibit, which shows old photos, is upstairs.',
          'La exposición de fotos, que muestra fotos antiguas, está arriba.',
        ],
        [
          'Our guide, who works here, is ready. The workshop, which is on the ground floor, is accessible.',
          'Nuestro guía, que trabaja aquí, está listo. El taller, que queda en la planta baja, es accesible.',
        ],
      ],
    ],
    [
      'Antes de votar',
      'Escucha dos intervenciones de una reunión de práctica. Anota quién quiere observar y quién quiere participar. En tu propia reunión, responde por nombre a la persona que cede. Conserva el motivo y el regreso.',
      [
        [
          'I prefer the photo exhibit because I like history. You prefer the workshop because we can make prints.',
          'Prefiero la exposición de fotos porque me gusta la historia. Tú prefieres el taller porque podemos hacer grabados.',
        ],
        [
          'I understand why you prefer the gallery, but I recommend the workshop because it is interactive.',
          'Entiendo por qué prefieres la galería, pero recomiendo el taller porque es interactivo.',
        ],
        [
          'We chose the music class. We will skip the gallery and be back at ten forty.',
          'Elegimos la clase de música. Dejaremos la galería para después y regresaremos a las diez y cuarenta.',
        ],
        [
          'You want to see old photos. I want to work with wood. We agreed on the sculpture gallery.',
          'Quieres ver fotos antiguas. Yo quiero trabajar con madera. Acordamos ir a la galería de esculturas.',
        ],
        [
          'The group needs step-free access and five places. We must return by ten forty-five.',
          'El grupo necesita acceso sin escalones y cinco lugares. Debemos regresar a más tardar a las diez y cuarenta y cinco.',
        ],
      ],
    ],
  ],
  share: [
    [
      'Un cambio de plan',
      'Distingue los gustos de la decisión final.',
      [
        ['It tells stories about the city.', 'Cuenta historias de la ciudad.'],
        [
          'You prefer the park. He likes music. We have twenty minutes.',
          'Prefieres el parque. A él le gusta la música. Tenemos veinte minutos.',
        ],
      ],
    ],
    [
      'De la propuesta al acuerdo',
      'Escribe al grupo en orden. Da las dos preferencias. Identifica una actividad con that o which sin comas. Cuenta tu recomendación inicial con dos motivos y luego la elección real. Di a qué renuncian y cuándo se verán. Relee el mensaje como si no hubieras estado en la reunión.',
      [
        [
          'Sam prefers the gallery and Luz prefers the concert. The gallery is the place that shows maps.',
          'Sam prefiere la galería y Luz prefiere el concierto. La galería es el lugar que muestra mapas.',
        ],
        [
          'I recommended the photo exhibit for Sam because it shows old photos and everyday life.',
          'Recomendé la exposición de fotos para Sam porque muestra fotos antiguas y la vida cotidiana.',
        ],
        [
          'I recommended the sculpture gallery for Luz because it features wood sculptures and she can meet the artists.',
          'Recomendé la galería de esculturas para Luz porque presenta esculturas de madera y ella puede conocer a los artistas.',
        ],
        [
          'We chose the interactive workshop. We will skip the concert. We will meet at ten forty.',
          'Elegimos el taller interactivo. Dejaremos el concierto para después. Nos veremos a las diez y cuarenta.',
        ],
      ],
    ],
    [
      'Del museo al club escolar',
      'Al recomendar una actividad distinta, identifica al público y su interés. Usa recommend + -ing y justifica la propuesta con because. En un texto libre, separa la propuesta del acuerdo y explica la concesión con but o however.',
      [
        [
          'The workshop is the one that teaches printing. We can make prints.',
          'El taller es la actividad que enseña grabado. Podemos hacer grabados.',
        ],
        [
          'I recommend listening to the music podcast because the students like songs and it is short.',
          'Recomiendo escuchar el pódcast de música porque a los estudiantes les gustan las canciones y es corto.',
        ],
        [
          'Our school club has ten minutes. The history podcast tells stories. The art podcast is about painting.',
          'Nuestro club escolar tiene diez minutos. El pódcast de historia cuenta historias. El de arte trata de pintura.',
        ],
        [
          'We love sports, but we need a short episode. We will discuss it after class.',
          'Nos encantan los deportes, pero necesitamos un episodio corto. Lo comentaremos después de clase.',
        ],
      ],
    ],
  ],
};

const references = new Map<Scene, Ref[]>();
export function teaching(scene: Scene): TravelStep[] {
  const topic = primary[scene],
    u = unit(topic),
    cards = vocabularyFor(scene);
  const pages = workshops[scene].slice();
  if (cards.length)
    pages.unshift([u.lesson.title, modules[topic].explanation, modules[topic].examples]);
  const refs = cards.flatMap((w) => w.teaches ?? []);
  references.set(scene, refs);
  return pages.map(([title, text, lines], i) => {
    const examples = lines.map(([en, es]) => line(en, es));
    const id = missionId(scene) + '-teach-' + (i + 1);
    const visible = examples.map((example, n) =>
      define('lex.' + id + '.' + n, 'lexical', example.es, [example], example.en),
    );
    refs.push(...visible);
    return {
      type: 'teach',
      id,
      title,
      text,
      examples,
      vocabularyTerms: i === 0 ? cards.map((w) => w.term) : [],
      instruction: {
        lessonId: u.lesson.id,
        stage: i === 0 && cards.length ? 'both' : 'grammar',
        references: [
          ...visible,
          ...(i === 0
            ? topicsFor(scene).flatMap((t) => [unit(t).rule, ...Object.values(unit(t).forms)])
            : []),
        ],
      },
    };
  });
}
export const introductions = Object.fromEntries(
  (Object.keys(primary) as Scene[]).map((s) => [s, teaching(s)]),
);
export const parisDefinitions = [...definitions.values()];
export function requirements(scene: Scene, topic: Topic, key: string, texts: string[]) {
  const refs = [unit(topic).rule, unit(topic).forms[key]];
  const tokens = (s: string) => s.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const words = new Set(tokens(texts.join(' ')));
  for (const ref of references.get(scene)!) {
    const terms = tokens(ref.form!);
    if (!terms.some((t) => words.has(t))) continue;
    refs.push(ref);
    for (const t of terms) words.delete(t);
  }
  return refs;
}
