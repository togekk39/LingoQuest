import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const unitId = 'lq-london-disruptions';
export type Topic = 'notices' | 'conditions' | 'confirm-info';
export type Scene = 'alert' | 'routes' | 'backup' | 'desk' | 'update';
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
const delay: Word = [
  'delay',
  'demora',
  'A delay can affect your transfer.',
  'Una demora puede afectar tu conexión.',
];
const platform: Word = [
  'platform',
  'andén',
  'Check the platform before you board.',
  'Revisa el andén antes de subir.',
];
const replacement: Word = [
  'replacement service',
  'servicio de reemplazo',
  'A replacement service runs from the station.',
  'Un servicio de reemplazo sale de la estación.',
];
const allow: Word = [
  'allow time',
  'reservar tiempo',
  'Allow time for the transfer.',
  'Reserva tiempo para el transbordo.',
];
export const modules: Record<Topic, Lesson> = {
  notices: {
    title: 'Interpreta y transmite un aviso',
    prerequisites: ['lq-nyc-options.routes:r', 'lq-toronto-messages.a2-check:l'],
    words: [
      [
        'service suspended',
        'servicio suspendido',
        'Service suspended. Please use the buses.',
        'Servicio suspendido. Usa los buses.',
      ],
      delay,
      replacement,
      platform,
      [
        'update',
        'actualización',
        'Listen for the next update.',
        'Escucha la próxima actualización.',
      ],
    ],
    review: [
      ['transfer', 'transbordo', 'There is one transfer.', 'Hay un transbordo.'],
      ['on time', 'a tiempo', 'Can we get there on time?', '¿Podemos llegar a tiempo?'],
      [
        'backup',
        'plan de respaldo',
        'Walking is our backup.',
        'Ir a pie es nuestro plan de respaldo.',
      ],
    ],
    explanation:
      'En un aviso, is o are + participio indica qué servicio se suspende. Al contarlo, repón el verbo que omite el letrero. Para horarios fijos usa presente simple, por ejemplo leaves. Separa la causa, el tramo afectado y la acción. Un horario habitual deja de ser válido si hay un aviso posterior.',
    forms: {
      notices: ['be + suspended / closed', 'Comunicar la suspensión en voz pasiva', 0],
      timetable: ['The bus leaves at …', 'Dar un horario en presente simple', 1],
      route: ['We will … at … and arrive at …', 'Relacionar salida y llegada', 2],
    },
    examples: [
      [
        'No service between these stations. The service is suspended between Bank and Liverpool Street.',
        'Sin servicio entre estas estaciones. El servicio está suspendido entre Bank y Liverpool Street.',
      ],
      [
        'Replacement buses from the east exit. The next bus leaves at nine thirty.',
        'Buses de reemplazo en la salida este. El próximo bus sale a las nueve y media.',
      ],
      [
        'We will walk at nine twenty-five and arrive at nine forty-five.',
        'Saldremos a pie a las 9:25 y llegaremos a las 9:45.',
      ],
      [
        'The station is closed because of a signal fault. Please use the west entrance.',
        'La estación está cerrada por una falla de señal. Usa la entrada oeste.',
      ],
    ],
    conversation: [
      ['Is our train still running?', '¿Nuestro tren sigue en servicio?'],
      ['No. A bus leaves in ten minutes.', 'No. Sale un bus en diez minutos.'],
    ],
  },
  conditions: {
    title: 'Acuerda cuándo cambiar de plan',
    prerequisites: [
      'lq-london-disruptions.notices:r',
      'lq-valparaiso-plans.offer:form',
      'lq-nyc-options.routes:w',
    ],
    words: [
      [
        'in case',
        'por si acaso',
        'Take a map in case the path is closed.',
        'Lleva un mapa por si el camino está cerrado.',
      ],
      ['alternative', 'alternativa', 'The bus is an alternative.', 'El bus es una alternativa.'],
      ['miss', 'perder un transporte', 'We might miss the train.', 'Podríamos perder el tren.'],
      [
        'make it',
        'lograr llegar',
        'Can we make it by ten?',
        '¿Lograremos llegar a más tardar a las diez?',
      ],
      allow,
    ],
    review: [
      delay,
      platform,
      ['appointment', 'cita', 'We have an appointment at noon.', 'Tenemos una cita al mediodía.'],
    ],
    explanation:
      'If plantea una posibilidad que activa un cambio. When sitúa algo que esperas que ocurra. Usa presente en esas dos cláusulas y will + verbo en el resultado, sin will después de if o when. Con in case tomas una precaución antes de saber si habrá un problema. Because explica una causa conocida.',
    forms: {
      conditions: ['If + present, we will …', 'Condición y resultado futuro', 0],
      time: ['When + present, we will …', 'Momento previsto y acción', 1],
      precaution: ['… in case + present', 'Prepararse ante un riesgo', 2],
      reason: ['… because + clause', 'Explicar una causa conocida', 3],
    },
    examples: [
      [
        'If the train is delayed, we will take the bus.',
        'Si el tren se retrasa, tomaremos el bus.',
      ],
      ['When we arrive, we will call the office.', 'Cuando lleguemos, llamaremos a la oficina.'],
      [
        'We will leave early in case there is another delay.',
        'Saldremos temprano por si hay otra demora.',
      ],
      ['We will walk because the bus is full.', 'Iremos a pie porque el bus está lleno.'],
    ],
    conversation: [
      ['What if we miss the train?', '¿Y si perdemos el tren?'],
      ['We will take the next bus.', 'Tomaremos el siguiente bus.'],
    ],
  },
  'confirm-info': {
    title: 'Aclara lo que falta por confirmar',
    prerequisites: [
      'lq-london-disruptions.conditions:form',
      'lq-home-start.repair:s',
      'lq-london-disruptions.notices:l',
    ],
    words: [
      [
        'could you tell me',
        '¿me podría decir…?',
        'Could you tell me where the station is?',
        '¿Me podría decir dónde está la estación?',
      ],
      ['connection', 'conexión', 'We have a connection at Bank.', 'Tenemos una conexión en Bank.'],
      ['estimate', 'estimación', 'That is an estimate.', 'Es una estimación.'],
      [
        'as far as I know',
        'hasta donde sé',
        'As far as I know, the train is still delayed.',
        'Hasta donde sé, el tren sigue con demora.',
      ],
    ],
    review: [replacement, platform, allow],
    explanation:
      'La pregunta directa es “When does the next bus leave?”. En la indirecta, conserva el orden sujeto + verbo y quita does. Di “Could you tell me when the next bus leaves?”. Evita “Could you tell me when does the next bus leave?”. Para respuestas de sí o no usa whether o if. Repite lo acordado con tus palabras y señala qué falta confirmar.',
    forms: {
      'confirm-info': [
        'Could you tell me + question word + subject + verb?',
        'Pedir información sin invertir el orden interno',
        0,
      ],
      check: ['So, if I understand correctly, …', 'Verificar una instrucción', 2],
      certainty: ['… is only an estimate', 'Diferenciar una estimación de una garantía', 3],
      relay: ['problem + plan + uncertainty + contact', 'Comunicar el plan con su contexto', 3],
    },
    examples: [
      [
        'Could you tell me when the next bus leaves?',
        '¿Me podría decir cuándo sale el próximo bus?',
      ],
      [
        'Do you know which platform the train leaves from? Could you confirm whether the entrance is open?',
        '¿Sabe de qué andén sale el tren? ¿Me confirma si la entrada está abierta?',
      ],
      [
        'So, if I understand correctly, we need to use the west exit.',
        'Entonces, si entendí bien, tenemos que usar la salida oeste.',
      ],
      [
        'The departure is confirmed. The arrival time is only an estimate.',
        'La salida está confirmada. La hora de llegada es solo una estimación.',
      ],
    ],
    conversation: [
      ['Is the connection certain?', '¿Es segura la conexión?'],
      ['No, the time may change.', 'No, la hora puede cambiar.'],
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
  const rule = define('grammar.london.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(key === topic ? id : 'pattern.london.' + key, 'pattern', label, [examples[n]], form),
    ]),
  );
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.london.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'london.' + slug(term),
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
    contextEs: 'Londres · ' + m.title,
    cefr: 'B1',
    order: 43 + index,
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
export const missionId = (scene: Scene) => 'london-' + scene;
const primary: Record<Scene, Topic> = {
  alert: 'notices',
  routes: 'notices',
  backup: 'conditions',
  desk: 'confirm-info',
  update: 'confirm-info',
};
export const topicsFor = (scene: Scene): Topic[] =>
  scene === 'update' ? ['notices', 'conditions', 'confirm-info'] : [primary[scene]];
export const vocabularyFor = (scene: Scene) =>
  scene === 'routes' || scene === 'update' ? [] : unit(primary[scene]).vocabulary;

const workshops: Record<Scene, [string, string, Pair[]][]> = {
  alert: [
    [
      'Dos maneras de decirlo',
      'El curso usa inglés estadounidense. En Londres estos pares suelen servir en este contexto. No siempre significan lo mismo. Por ejemplo, coach suele ser un bus interurbano.',
      [
        [
          'In London the Underground is the Tube. In New York we take the subway.',
          'En Londres se dice Underground o Tube. En Nueva York se usa subway para el metro.',
        ],
        [
          'Join the queue for the lift. In the US, stand in line for the elevator.',
          'Haz fila para el ascensor. En EE. UU. se suele decir line y elevator.',
        ],
        [
          'Check the timetable for a coach to the city centre.',
          'Revisa el horario de un bus interurbano al centro.',
        ],
        [
          'Check the schedule for an intercity bus downtown. A return ticket is often called a round-trip ticket in the US.',
          'Revisa el horario de un bus interurbano al centro. En EE. UU. suelen llamar round-trip ticket al boleto de ida y vuelta.',
        ],
      ],
    ],
    [
      'Del altavoz a tu mensaje',
      'Primero identifica el tramo. Luego distingue una instrucción vigente de una hora tentativa. En los ejercicios se usan datos ficticios.',
      [
        [
          'This is a service update for passengers on the Central line. A signal fault has stopped trains.',
          'Actualización para pasajeros de la línea Central. Una falla de señal detuvo los trenes.',
        ],
        [
          'The first train may run at nine fifty. This is an estimate, not a promise.',
          'El primer tren podría circular a las 9:50. Es una estimación, no una promesa.',
        ],
        [
          'Platforms one and ten are closed until noon. For now, please leave platform six and follow the signs to the replacement bus.',
          'Los andenes uno y diez están cerrados hasta el mediodía. Por ahora, sal del andén seis y sigue los letreros al bus de reemplazo.',
        ],
        [
          'The Tube is suspended. We cannot take the train. Use the bus from the north exit.',
          'El metro está suspendido. No podemos tomar el tren. Usa el bus de la salida norte.',
        ],
      ],
    ],
  ],
  routes: [
    [
      'Tiempo total',
      'Cuenta la espera, el viaje y el tramo final. A las 08:10, una espera de cinco minutos, diez en bus y cinco a pie dan las 08:30. Compara la llegada con el registro, no solo con el inicio de la cita.',
      [
        [
          'From Holborn to Bank, leave early. Normal timetable. The train leaves at 08:15 and arrives at 08:20.',
          'De Holborn a Bank, sal temprano. Horario habitual. El tren sale a las 8:15 y llega a las 8:20.',
        ],
        [
          'Update. No service until at least 09:00. The first train may run later.',
          'Actualización. No hay servicio al menos hasta las nueve. El primer tren podría salir más tarde.',
        ],
        [
          'Replacement service. Wait five minutes, ride for ten minutes and walk for five minutes.',
          'Servicio de reemplazo. Espera cinco minutos, viaja diez y camina cinco.',
        ],
        [
          'Office email. Please check in by 08:40 for your interview at 09:00.',
          'Correo de la oficina. Regístrate a más tardar a las 8:40 para tu entrevista de las nueve.',
        ],
      ],
    ],
    [
      'Hora, duración y límite',
      '09:25 se lee nine twenty-five. Half past nine equivale a 09:30 y quarter to ten a 09:45. Quarter past ten sería 10:15. Para la tarde, 14:20 es two twenty p.m. Usa at para un momento y by para un límite. Fifteen minutes expresa duración y fifteen kilometres, distancia.',
      [
        [
          'We will take the replacement bus at 08:15 and arrive at 08:30.',
          'Tomaremos el bus de reemplazo a las 8:15 y llegaremos a las 8:30.',
        ],
        [
          'We will walk at 08:10 and get there at 08:35.',
          'Saldremos a pie a las 8:10 y llegaremos a las 8:35.',
        ],
        [
          'The path opens at 08:10. Allow twenty or thirty minutes on foot.',
          'El camino abre a las 8:10. Calcula veinte o treinta minutos a pie.',
        ],
        [
          'The next bus leaves at half past nine. The train departs at a quarter past ten.',
          'El próximo bus sale a las 9:30. El tren sale a las 10:15.',
        ],
      ],
    ],
  ],
  backup: [
    [
      'Plan principal y alternativa',
      'Conserva el plan original. En la segunda frase indica qué hecho lo cambiaría y cuándo llegarías con la alternativa. Confirma cuándo vas a llamar.',
      [
        [
          'We will take the bus and arrive at 08:20. If the bus is full, we will walk and arrive at 08:30.',
          'Tomaremos el bus y llegaremos a las 8:20. Si está lleno, iremos a pie y llegaremos a las 8:30.',
        ],
        [
          'We will walk and arrive at 08:40. If the path is closed, we will take the replacement bus and arrive at 08:45.',
          'Iremos a pie y llegaremos a las 8:40. Si el camino está cerrado, tomaremos el bus de reemplazo y llegaremos a las 8:45.',
        ],
        [
          'We will call the office when we get there. We will take a map in case we miss the train.',
          'Llamaremos a la oficina al llegar. Llevaremos un mapa por si perdemos el tren.',
        ],
        [
          'The bus leaves at ten. We can check the path at nine. The train is late.',
          'El bus sale a las diez. Podemos revisar el camino a las nueve. El tren lleva demora.',
        ],
      ],
    ],
    [
      'Qué cambia y qué sigue igual',
      'Escucha cada posibilidad junto con su consecuencia. Una hora de salida publicada no asegura que habrá cupo.',
      [
        [
          'Here is the plan for today. We are here until noon. The office opens at eight. Check the signs before you leave.',
          'Este es el plan de hoy. Estamos aquí hasta el mediodía. La oficina abre a las ocho. Mira los letreros antes de salir.',
        ],
        [
          'If the train is full, take the bus. If the bus is late, walk. Either way, call me when you arrive.',
          'Si el tren está lleno, toma el bus. Si el bus se retrasa, camina. En ambos casos llámame al llegar.',
        ],
        [
          'The path may be closed. Keep the map in case you need it.',
          'El camino podría estar cerrado. Guarda el mapa por si lo necesitas.',
        ],
        [
          'We will take a taxi because the station is closed.',
          'Tomaremos un taxi porque la estación está cerrada.',
        ],
      ],
    ],
  ],
  desk: [
    [
      'Preguntas para el personal',
      'Puedes empezar con Could you tell me, Do you know o Could you confirm. Usa which para escoger entre salidas y whether o if para comprobar algo. Lift y elevator se refieren al ascensor en este contexto.',
      [
        [
          'Which exit leads to the station? Could you tell me which exit leads to the station?',
          '¿Qué salida lleva a la estación? ¿Me podría decir qué salida lleva a la estación?',
        ],
        [
          'Does the lift work? Do you know if the lift works? Is the lift working?',
          '¿Funciona el ascensor? ¿Sabe si funciona? ¿Está funcionando?',
        ],
        [
          'Could you confirm whether the elevator is open? Can you tell me where the bus stop is?',
          '¿Me confirma si el ascensor está abierto? ¿Me puede decir dónde está la parada?',
        ],
        [
          'What time should we leave? So, if I understand correctly, we use Exit Six and the lift is closed.',
          '¿A qué hora deberíamos salir? Entonces, si entendí bien, usamos la salida seis y el ascensor está cerrado.',
        ],
      ],
    ],
    [
      'La hora prevista podría cambiar',
      'Contrasta los avisos según la hora de publicación. Aclara lo que la segunda fuente sí confirma y anota lo incierto aparte.',
      [
        [
          'Station notice. The replacement bus leaves at 08:20. Use the north entrance for access.',
          'Aviso de la estación. El bus de reemplazo sale a las 8:20. Entra por el norte.',
        ],
        [
          'New update. The south entrance is closed. The train time is still uncertain.',
          'Nuevo aviso. La entrada sur está cerrada. La hora del tren aún es incierta.',
        ],
        [
          'Hello, this is the travel desk. I can confirm the connection at noon. The sign says nine thirty, but that is only an estimate.',
          'Hola, habla la oficina de transporte. Puedo confirmar la conexión al mediodía. El letrero dice nueve y media, pero es solo una estimación.',
        ],
        [
          'As far as I know, the bus leaves at nine twenty and the train at ten forty. Could you tell me when the train leaves?',
          'Hasta donde sé, el bus sale a las 9:20 y el tren a las 10:40. ¿Me puede decir cuándo sale el tren?',
        ],
      ],
    ],
  ],
  update: [
    [
      'Un mensaje que permita actuar',
      'Modelo de otro día. Identifica el problema y su efecto. Indica qué harás y cuándo esperas llegar. Añade una condición con if y la consecuencia con will. Separa las estimaciones de los hechos y cierra con when y tu próxima acción.',
      [
        [
          'Hello, the Tube is suspended, so we cannot take the train.',
          'Hola, el metro está suspendido y por eso no podemos tomar el tren.',
        ],
        [
          'We will take the bus. We expect to arrive at 08:25.',
          'Tomaremos el bus. Esperamos llegar a las 8:25.',
        ],
        [
          'If the bus is full, we will walk. If the path is closed, we will take a taxi.',
          'Si el bus está lleno, iremos a pie. Si el camino está cerrado, tomaremos un taxi.',
        ],
        [
          'The train time is only an estimate. We will call the office when we arrive.',
          'La hora del tren es solo una estimación. Llamaremos a la oficina al llegar.',
        ],
      ],
    ],
    [
      'Otra situación',
      'Si el mensaje es para un grupo de trabajo o estudio, ofrece una forma de participar y deja una pregunta concreta.',
      [
        [
          'Hi everyone, the station is closed. I will text when I arrive.',
          'Hola a todos, la estación está cerrada. Escribiré cuando llegue.',
        ],
        ['Could you tell me which room we are in?', '¿Me podrían decir en qué sala estamos?'],
        [
          'I will take a taxi. If I miss it, I will join online.',
          'Tomaré un taxi. Si lo pierdo, me conectaré en línea.',
        ],
      ],
    ],
    [
      'Revisión antes de enviar',
      'Lee en voz alta. Comprueba destinatario, causa, salida afectada, hora prevista, condición de cambio, duda pendiente y próximo contacto. Emplea la hora de tu plan, no el límite de registro.',
      [
        [
          'The Underground is suspended. We cannot take the train at 08:10.',
          'El metro está suspendido. No podemos tomar el tren de las 8:10.',
        ],
        [
          'We will walk and expect to arrive at 08:35. We should get there at 08:35.',
          'Iremos a pie y esperamos llegar a las 8:35. Deberíamos llegar a las 8:35.',
        ],
        [
          'We will take the replacement bus and expect to arrive at 08:25.',
          'Tomaremos el bus de reemplazo y esperamos llegar a las 8:25.',
        ],
        [
          'The train may run at 08:30. That time is not confirmed. When we arrive, we will call you.',
          'El tren podría circular a las 8:30. La hora no está confirmada. Al llegar, les llamaremos.',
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
export const londonDefinitions = [...definitions.values()];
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
