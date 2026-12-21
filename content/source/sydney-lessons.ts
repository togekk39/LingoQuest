import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export type Topic = 'certainty' | 'concede' | 'recommend-risk';
export const topics = {
  morning: ['certainty'],
  notice: ['certainty'],
  views: ['concede'],
  options: ['concede'],
  change: ['concede'],
  decision: ['recommend-risk'],
  event: ['recommend-risk'],
} as const;
export type Scene = keyof typeof topics;
const unitId = 'lq-hobart-risk';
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
const exposed: Word = [
  'exposed',
  'sin protección contra el viento',
  'This bridge is exposed to the wind.',
  'Este puente está expuesto al viento.',
];
const advisory: Word = [
  'advisory',
  'aviso oficial',
  'Check the current advisory.',
  'Consulta el aviso vigente.',
];
const closure: Word = [
  'closure',
  'cierre de un lugar o paso',
  'The park confirmed the closure.',
  'El parque confirmó el cierre.',
];
const shelter: Word = [
  'shelter',
  'refugio o protección',
  'We found shelter under the roof.',
  'Nos resguardamos bajo el techo.',
];
export const modules: Record<Topic, Lesson> = {
  certainty: {
    title: 'Distingue una previsión de un hecho',
    prerequisites: [
      'lq-london-disruptions.conditions:form',
      'lq-london-disruptions.confirm-info:l',
      'lq-london-disruptions.notices:r',
    ],
    words: [
      [
        'gust',
        'ráfaga de viento',
        'A gust could lift the tent.',
        'Una ráfaga podría levantar la carpa.',
      ],
      exposed,
      advisory,
      ['likely', 'probable', 'Rain is likely tonight.', 'Es probable que llueva esta noche.'],
      ['expected', 'previsto', 'Light winds are expected.', 'Se prevén vientos leves.'],
      closure,
    ],
    review: [
      [
        'forecast',
        'pronóstico',
        'The forecast covers the coast.',
        'El pronóstico abarca la costa.',
      ],
      ['delay', 'demora', 'A delay is possible.', 'Podría haber una demora.'],
      [
        'estimate',
        'estimación',
        'That time is only an estimate.',
        'Esa hora es solo una estimación.',
      ],
    ],
    explanation:
      'Primero identifica el hecho del que se habla. Luego escucha con qué seguridad se presenta. May, might y could expresan posibilidad sin una escala fija. Likely señala probabilidad y expected, una previsión. Al enfatizar could, la persona destaca que aún hay dudas. Confirmed indica que la fuente responsable lo confirmó.',
    examples: [
      ['It might rain after noon.', 'Podría llover después del mediodía.'],
      ['It could rain after noon.', 'Es posible que llueva después del mediodía.'],
      ['There may be gusts at night.', 'Quizá haya ráfagas por la noche.'],
      ['Showers are likely this evening.', 'Es probable que haya chubascos al anochecer.'],
      ['Showers are expected this afternoon.', 'Se esperan chubascos esta tarde.'],
      ['The park has confirmed a closure.', 'El parque confirmó un cierre.'],
      [
        'The bus service has not been confirmed.',
        'Aún no se ha confirmado el servicio de autobús.',
      ],
    ],
    forms: {
      certainty: ['might / likely / confirmed', 'Distinguir grados de certeza', [0, 3, 5]],
      forecast: ['likely / expected', 'Interpretar un pronóstico', [3, 4]],
      advisory: ['may / confirmed', 'Reconocer una restricción', [2, 5]],
      update: ['could / confirmed', 'Redactar un informe con reservas', [1, 5, 6]],
      closure: ['has confirmed', 'Informar un cierre confirmado', 5],
      gusts: ['may / might / could', 'Expresar una posibilidad', [0, 1, 2]],
      unknown: ['has not been confirmed', 'Reconocer lo que falta por confirmar', 6],
    },
    conversation: [
      ['Do we know if the park will close?', '¿Sabemos si cerrará el parque?'],
      ["Not yet. Let's check the notice.", 'Todavía no. Consultemos el aviso.'],
    ],
  },
  concede: {
    title: 'Reconoce una ventaja sin perder de vista el riesgo',
    prerequisites: [
      'lq-hobart-risk.certainty:form',
      'lq-paris-recommendations.agree-view:s',
      'lq-cairo-instructions.unless:form',
    ],
    words: [
      shelter,
      [
        'route closure',
        'cierre de una ruta',
        'A route closure may change our plans.',
        'El cierre de una ruta puede cambiar nuestros planes.',
      ],
      [
        'whereas',
        'mientras que, para contrastar',
        'I prefer walking, whereas Luz prefers the bus.',
        'Prefiero caminar, mientras que Luz prefiere el autobús.',
      ],
      [
        'even if',
        'incluso si',
        'Even if it rains, we can meet inside.',
        'Incluso si llueve, podemos reunirnos adentro.',
      ],
    ],
    review: [
      exposed,
      ['priority', 'prioridad', 'Access is our priority.', 'El acceso es nuestra prioridad.'],
      ['alternative', 'otra opción', 'Is there an alternative?', '¿Hay otra opción?'],
      [
        'tradeoff',
        'ventaja que implica una desventaja',
        'The tradeoff is a longer walk.',
        'A cambio hay que caminar más.',
      ],
    ],
    explanation:
      'Con although reconoces un hecho que limita tu argumento. Con even if imaginas una condición que no cambia la conclusión. Whereas contrapone dos hechos. Puedes invertir el orden de las cláusulas si respetas qué idea se concede. Evita añadir but después de although. Para preguntar por el estado, coloca is antes del sujeto o después del sujeto si la pregunta empieza con Can you confirm whether.',
    examples: [
      [
        'Although the group is tired, the route is still open.',
        'Aunque el grupo está cansado, la ruta sigue abierta.',
      ],
      [
        'The route is still open although the group is tired.',
        'La ruta sigue abierta aunque el grupo está cansado.',
      ],
      ['Even if the trail opens, we will wait.', 'Incluso si abren el sendero, esperaremos.'],
      [
        'The trail is open, whereas the other route is closed.',
        'El sendero está abierto, mientras que la otra ruta está cerrada.',
      ],
      [
        'Although the bus is cheap, the train is faster.',
        'Aunque el autobús es barato, el tren es más rápido.',
      ],
      ['If the train is running, we will take it.', 'Si el tren está en servicio, lo tomaremos.'],
      [
        'If I were organizing the trip, I would check first.',
        'Si organizara el viaje, primero verificaría la información.',
      ],
      [
        'We will wait unless the train is running.',
        'Esperaremos a menos que el tren esté en servicio.',
      ],
      ['We will bring water in case it gets hot.', 'Llevaremos agua por si hace calor.'],
    ],
    forms: {
      concede: ['although + fact', 'Conceder un punto válido', [0, 1, 4]],
      contrast: ['whereas', 'Contrastar dos hechos', 3],
      even: ['even if', 'Concesión hipotética', 2],
      follow: ['is + still + adjective', 'Preguntar por el estado actual', 0],
      options: ['although / whereas', 'Comparar opciones', [0, 3]],
      propose: ['although / because', 'Proponer una alternativa', 4],
      first: ['if + present, will', 'Condición futura real', 5],
      second: ['if I were, I would', 'Alternativa hipotética', 6],
      unless: ['unless', 'Expresar una excepción', 7],
      precaution: ['in case', 'Tomar una precaución', 8],
      request: ['is running', 'Averiguar el estado del servicio', 5],
    },
    conversation: [
      ['What if we miss the view?', '¿Y si nos perdemos la vista?'],
      [
        'Although the view is lovely, access comes first.',
        'Aunque la vista es preciosa, el acceso es lo primero.',
      ],
    ],
  },
  'recommend-risk': {
    title: 'Defiende una decisión y explica cuándo revisarla',
    prerequisites: [
      'lq-hobart-risk.certainty:r',
      'lq-hobart-risk.concede:s',
      'lq-cairo-instructions.adapt:w',
    ],
    words: [
      ['postpone', 'aplazar', 'We can postpone the outing.', 'Podemos aplazar la salida.'],
      [
        'contingency',
        'plan para un imprevisto',
        'Our contingency is a second meeting.',
        'Como plan alternativo, podemos hacer otra reunión.',
      ],
      [
        'reassess',
        'volver a evaluar',
        'We should reassess the plan.',
        'Conviene volver a evaluar el plan.',
      ],
      [
        'threshold',
        'límite que determina una decisión',
        'Ten minutes is our threshold.',
        'Nuestro límite es de diez minutos.',
      ],
    ],
    review: [
      closure,
      advisory,
      shelter,
      [
        'in case',
        'por si, como precaución',
        'Take a coat in case it rains.',
        'Lleva un abrigo por si llueve.',
      ],
    ],
    explanation:
      'Parte de un dato y explica qué permite concluir. Given introduce el motivo. Tras recommend o suggest usa la forma en -ing o una oración completa. Una sugerencia no es una obligación. Explica qué cambio concreto te haría revisar la decisión y qué harías entonces. Al consultar un requisito, usa Does con el sujeto y luego have, sin la s final.',
    examples: [
      [
        'Given the latest advisory, I think we should wait.',
        'Según el último aviso, creo que deberíamos esperar.',
      ],
      ['I would recommend taking the bus.', 'Recomendaría tomar el autobús.'],
      ["I'd suggest postponing the walk.", 'Sugeriría aplazar la caminata.'],
      [
        'Based on the available evidence, the shorter route may still be an option.',
        'Según la información disponible, la ruta más corta aún podría servir.',
      ],
      [
        'We should reassess the plan if the service changes.',
        'Deberíamos revisar el plan si cambia el servicio.',
      ],
      [
        'We can meet inside as long as the hall is open.',
        'Podemos reunirnos adentro siempre que el salón esté abierto.',
      ],
      [
        'Provided that everyone can attend, we can change the time.',
        'Siempre que todos puedan asistir, podemos cambiar la hora.',
      ],
      ['Although we lose the view, we gain time.', 'Aunque perdemos la vista, ganamos tiempo.'],
    ],
    forms: {
      'recommend-risk': ['given / should', 'Sopesar la información', [0, 3]],
      brief: ['may still', 'Seguir una argumentación', 3],
      revise: ['recommend / suggest + -ing', 'Revisar una recomendación', [1, 2]],
      defend: ['although', 'Contestar una objeción', 7],
      trigger: ['should + verb / if', 'Fijar un umbral para revisar', 4],
      notify: ['should / if', 'Resumir para otra persona', [0, 4]],
      event: ['provided that', 'Evaluar otra sede', [5, 6]],
      askRoom: ['does + subject + have', 'Preguntar si hay una adaptación', 5],
      capacity: ['can', 'Distribuir al grupo según el cupo', 5],
      move: ['could', 'Proponer una distribución', 6],
      objection: ['although', 'Responder a una preferencia', 7],
      amend: ['suggest + -ing', 'Ajustar la propuesta', 2],
      announce: ['if / should', 'Avisar de los cambios', 4],
    },
    conversation: [
      ['What would change your mind?', '¿Qué te haría cambiar de opinión?'],
      ["I'd change the plan if the room closed.", 'Cambiaría el plan si cerraran la sala.'],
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
  const rule = define('grammar.sydney.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(
        key === topic ? id : 'pattern.sydney.' + key,
        'pattern',
        label,
        key === 'askRoom'
          ? [
              line(
                'Does the room have a ramp for wheelchair users?',
                '¿El salón tiene una rampa para personas que usan silla de ruedas?',
              ),
            ]
          : (Array.isArray(n) ? n : [n]).map((i) => examples[i]),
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
      teaches: [define('lex.sydney.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'sydney.' + slug(term),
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
    contextEs: 'Sídney · ' + m.title,
    cefr: 'B2',
    order: 63 + index,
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
export const missionId = (scene: Scene) => 'sydney-' + scene;

export const vocabularyFor = (scene: Scene) => unit(topics[scene][0]).vocabulary;
type Page = [string, string, Pair[]];
const coastExample: Pair = [
  'The morning forecast says winds should stay strong along the coast.',
  'Según el pronóstico matutino, el viento debería seguir fuerte en la costa.',
];
const suspensionExample: Pair = [
  'The ferry service is suspended until further notice.',
  'El servicio de ferry está suspendido hasta nuevo aviso.',
];
const weather: Page = [
  'Del pronóstico al aviso',
  'Should también señala lo que se espera. Fíjate en la hora de emisión y en la zona. Una previsión general puede coexistir con una restricción local.',
  [
    coastExample,
    [
      'At ten there could be strong gusts near the bay.',
      'A las diez podría haber ráfagas fuertes cerca de la bahía.',
    ],
    [
      'Weather conditions may change before eleven.',
      'Las condiciones del tiempo podrían cambiar antes de las once.',
    ],
    ['The wind should stay light in the bay.', 'Se prevé viento leve en la bahía.'],
    [
      'The radio reports rain is likely after lunch.',
      'La radio anuncia que es probable que llueva después del almuerzo.',
    ],
    [
      'This is a prediction, not a report of what has already happened.',
      'Es una previsión de lo que puede pasar, no un informe de lo ocurrido.',
    ],
    [
      'The latest advisory confirms that the exposed part of the bridge is closed.',
      'El aviso más reciente confirma el cierre del tramo expuesto del puente.',
    ],
    ['The sheltered trail is still open.', 'El sendero resguardado sigue abierto.'],
    [
      'We need to confirm whether the ferry is operating.',
      'Hay que confirmar si el ferry está en servicio.',
    ],
    suspensionExample,
  ],
];
const guideExample: Pair = [
  'The guide suggests an alternative route because the bridge is closed.',
  'La guía sugiere otra ruta porque el puente está cerrado.',
];
const politeCheck: Pair = [
  'Could you check the ten o’clock ferry, please?',
  '¿Podrías consultar el ferry de las diez?',
];
const contrastClosure: Pair = [
  'The exposed section has been closed, whereas the sheltered path is open.',
  'Han cerrado el tramo expuesto, mientras que el camino resguardado está abierto.',
];
const continuingStatus: Pair = [
  'The current notice remains in effect on the coastal route.',
  'El aviso vigente sigue en efecto en la ruta costera.',
];
const remainingSeats: Pair = [
  'Some people are putting off the walk. The only seats that remain are too far away.',
  'Algunas personas están aplazando la caminata. Los únicos asientos que quedan están demasiado lejos.',
];
const travel: Page = [
  'Acceso y estado del servicio',
  'Step-free significa que no se necesitan escaleras. Un servicio sin confirmar todavía podría funcionar. Una suspensión sí expresa que no funciona. It retoma el último medio de transporte mencionado.',
  [
    [
      'The sheltered route has seats and step-free access.',
      'La ruta resguardada tiene asientos y acceso sin escaleras.',
    ],
    [
      'The group is already tired and needs a break.',
      'El grupo ya está cansado y necesita un descanso.',
    ],
    [
      'The exposed section of the coastal trail is closed.',
      'El tramo expuesto del sendero costero está cerrado.',
    ],
    [
      'Our access requirements include a short walk without stairs.',
      'Para que todos puedan llegar, el trayecto a pie debe ser corto y sin escaleras.',
    ],
    [
      'Is the harbor ferry running from Circular Quay?',
      '¿Está en servicio el ferry del puerto desde Circular Quay?',
    ],
    [
      'The bus is available, but the train is subject to confirmation.',
      'El autobús está disponible, pero falta confirmar el tren.',
    ],
    guideExample,
    [
      'The sky looks clear, but the closure still applies.',
      'El cielo parece despejado, pero el cierre sigue vigente.',
    ],
  ],
];
const decide: Page = [
  'De la propuesta al acuerdo',
  'Una posibilidad por sí sola no basta. Distingue la propuesta, la objeción y el acuerdo. Pregunta qué cambiaría la decisión. Organiza el texto por temas y deja una línea en blanco entre párrafos.',
  [
    [
      'We could take the ferry if the service is confirmed.',
      'Podríamos tomar el ferry si confirman el servicio.',
    ],
    [
      "We'll use the path only if it meets everyone's needs.",
      'Solo usaremos el camino si se adapta a las necesidades de todos.',
    ],
    ['What if the service stops running?', '¿Y si el servicio se interrumpe?'],
    [
      'I see your point. We can put off the outing instead.',
      'Entiendo tu punto. Podemos aplazar la salida.',
    ],
    [
      'The crew confirmed the crossing. We agreed to take it.',
      'La tripulación confirmó la travesía. Acordamos hacerla.',
    ],
    [
      'If access changes, we will review the decision again.',
      'Si cambia el acceso, volveremos a revisar la decisión.',
    ],
    [
      'We could walk for eight minutes, but fifteen would be too long.',
      'Podríamos caminar ocho minutos, pero quince sería demasiado.',
    ],
    [
      'The map shows a detour. The path is open, but the steps rule it out.',
      'El mapa señala un desvío. El camino está abierto, pero los escalones lo descartan.',
    ],
  ],
];
const meeting: Page = [
  'Un taller para todo el barrio',
  'Capacity indica el cupo. Comprueba el acceso para cada grupo y la hora límite para reservar. By indica la hora máxima, at el momento exacto. Un turno y un salón son cosas distintas.',
  [
    [
      'The weather outlook suggests rain is possible during the outdoor event.',
      'Según el pronóstico, podría llover durante la actividad al aire libre.',
    ],
    [
      'The venue notice says the courtyard is closed.',
      'El aviso de la sede dice que el patio está cerrado.',
    ],
    [
      'The organizer wants to move the workshop indoors.',
      'La persona que organiza el taller quiere hacerlo bajo techo.',
    ],
    [
      'The hall holds twelve people. We expect twenty visitors.',
      'En el salón caben doce personas. Esperamos veinte visitantes.',
    ],
    [
      'Can we book the studio for two sessions by noon?',
      '¿Podemos reservar el estudio para dos turnos a más tardar al mediodía?',
    ],
    [
      'Does the room have a ramp for wheelchair users?',
      '¿La sala tiene rampa para quienes usan silla de ruedas?',
    ],
    [
      'The lift is out of order. The library has a ground floor entrance.',
      'El ascensor no funciona. La biblioteca tiene una entrada en planta baja.',
    ],
    [
      'Split the class into two groups of ten. Everyone can attend.',
      'Divide la clase en dos grupos de diez. Todos pueden asistir.',
    ],
    [
      'The second session is no longer available. We need to change our booking.',
      'El segundo turno ya no está disponible. Debemos cambiar la reserva.',
    ],
    [
      'Please confirm the new time or postpone the event.',
      'Confirma la nueva hora o aplaza el evento, por favor.',
    ],
  ],
];
const real: Page = [
  '¿Qué pasará si…? ¿Qué harías si…?',
  'Segundo paso. Para una condición futura real usa if con presente y luego will con verbo base. No pongas will en la condición. Para imaginar otra situación usa pasado y would. Ese pasado marca distancia. Con If I were practicas el registro formal. If I was también se oye en conversación.',
  [
    ["If the ferry is running, we'll take it.", 'Si el ferry funciona, lo tomaremos.'],
    ["We'll take the ferry if it's running.", 'Tomaremos el ferry si está en servicio.'],
    [
      "If the bus is suspended, we'll put off the trip.",
      'Si suspenden el autobús, aplazaremos el viaje.',
    ],
    [
      "If I were organizing the trip, I'd check the advisory first.",
      'Si yo organizara el viaje, primero consultaría el aviso.',
    ],
    [
      'I would postpone the outing if the ferry were unavailable.',
      'Aplazaría la salida si el ferry no estuviera disponible.',
    ],
    [
      'If the sheltered route were closed, we would need another plan.',
      'Si la ruta resguardada estuviera cerrada, necesitaríamos otro plan.',
    ],
    [
      'We will take the train unless the service is suspended.',
      'Tomaremos el tren a menos que suspendan el servicio.',
    ],
    [
      "We'll check the ferry service in case it is suspended.",
      'Verificaremos el servicio de ferry por si está suspendido.',
    ],
  ],
];
const pages: Record<Scene, Page[]> = {
  morning: [weather],
  notice: [
    weather,
    [
      'Un informe breve',
      'Separa lo que prevé la radio de lo que confirma la guía. No afirmes una cancelación sin una fuente competente.',
      [
        [
          'There might be gusts at noon. Gusts may occur after two.',
          'Podría haber ráfagas al mediodía. Quizá se produzcan después de las dos.',
        ],
        contrastClosure,
        [
          'The morning bulletin covers the whole area. The new notice only covers the beach.',
          'El boletín de la mañana abarca toda la zona. El aviso nuevo solo abarca la playa.',
        ],
        [
          'We should check the service before deciding.',
          'Deberíamos consultar el estado del servicio antes de decidir.',
        ],
        [
          'The harbor ferry might still be running.',
          'Puede que el ferry del puerto siga en servicio.',
        ],
      ],
    ],
  ],
  views: [
    travel,
    [
      'Un desacuerdo cortés',
      'Antes de defender tu prioridad, reconoce el argumento contrario. La inquietud de una persona no confirma el estado de una ruta.',
      [
        [
          "I'm worried about the wind. What does the guide say?",
          'Me preocupa el viento. ¿Qué dice la guía?',
        ],
        [
          "Although we may miss the rain, I'm concerned about the gusts.",
          'Aunque quizás evitemos la lluvia, me preocupan las ráfagas.',
        ],
        [
          'Even if the sky clears, the bridge will stay closed.',
          'Incluso si se despeja, el puente seguirá cerrado.',
        ],
        [
          'Can you confirm whether the route is still open?',
          '¿Puedes confirmar si la ruta sigue abierta?',
        ],
        [
          "I see your point, but I'd prefer a seat.",
          'Entiendo tu punto, pero preferiría un asiento.',
        ],
        remainingSeats,
        coastExample,
      ],
    ],
  ],
  options: [travel, decide],
  change: [
    travel,
    real,
    [
      'Una excepción y una precaución',
      'Unless introduce la excepción que impediría actuar. In case explica por qué te preparas antes de saber qué pasará. Only if exige la confirmación previa.',
      [
        ['If the service stops, we will wait.', 'Si se interrumpe el servicio, esperaremos.'],
        ['We will call in case the service stops.', 'Llamaremos por si se interrumpe el servicio.'],
        [
          'We will leave unless the crossing is suspended.',
          'Saldremos a menos que se suspenda la travesía.',
        ],
        politeCheck,
        [
          'The eleven o’clock train is not running. The noon bus is unconfirmed.',
          'El tren de las once no funciona. El autobús del mediodía está sin confirmar.',
        ],
      ],
    ],
  ],
  decision: [travel, [decide[0], decide[1], [...decide[2], suspensionExample]]],
  event: [meeting, decide],
};

const noticeWords: Pair[] = [
  continuingStatus,
  [
    "We haven't heard from the operator yet. The lift is subject to confirmation.",
    'Aún no recibimos noticias del operador. Falta confirmar el ascensor.',
  ],
  [
    'The radio expects rain tonight. Strong winds could hit the bridge later.',
    'La radio prevé lluvia esta noche. Más tarde podría haber viento fuerte en el puente.',
  ],
  [
    'The train is delayed, but we have no information on the reason for it.',
    'El tren está demorado, pero no tenemos información sobre el motivo.',
  ],
  [
    'Delays are possible. Check with the operator before going by bus.',
    'Puede haber demoras. Consulta con el operador antes de ir en autobús.',
  ],
  [
    'A harbour ferry is a harbor ferry in American English.',
    'En inglés estadounidense se escribe harbor, sin u.',
  ],
];
const sites: Pair[] = [
  [
    'The team will meet inside the library. The class will use the studio.',
    'El equipo se reunirá en la biblioteca. La clase usará el estudio.',
  ],
  [
    'The crew will check the lift at the park. Is it working?',
    'El personal revisará el ascensor del parque. ¿Funciona?',
  ],
  [
    'We need to ask about the path from the beach to the garden.',
    'Hay que preguntar por el camino de la playa al jardín.',
  ],
  [
    'The view is lovely, but the shorter walk might be too much for us.',
    'La vista es preciosa, pero hasta la caminata más corta podría resultarnos pesada.',
  ],
  [
    'I would choose another way if the lift were out of order.',
    'Elegiría otro camino si el ascensor no funcionara.',
  ],
  [
    'If the weather improves, we could rest on board.',
    'Si mejora el tiempo, podríamos descansar a bordo.',
  ],
  [
    'We can postpone the trip and take pictures at the workshop.',
    'Podemos aplazar el viaje y tomar fotos en el taller.',
  ],
];
const instructions: Pair[] = [
  [
    'South entrance. Welcome to the bay! Photos are fine without a tripod.',
    'Entrada sur. ¡Te damos la bienvenida a la bahía! Puedes tomar fotos sin trípode.',
  ],
  [
    'North entrance. Ramp and seats. Five minutes on foot.',
    'Entrada norte. Rampa y asientos. Cinco minutos a pie.',
  ],
  [
    "We're tired. We can walk for up to ten minutes.",
    'Estamos cansados. Podemos caminar diez minutos como máximo.',
  ],
  [
    "I'd love to see the coast, but the view isn't a priority.",
    'Me encantaría ver la costa, pero la vista no es una prioridad.',
  ],
  [
    "It's not operating. There is no harbour ferry today.",
    'No funciona. Hoy no hay ferry en el puerto.',
  ],
  [
    'We must have seats. I like the view, but seats matter more.',
    'Necesitamos asientos. Me gusta la vista, pero los asientos importan más.',
  ],
  ['Which part of the park would you prefer?', '¿Qué parte del parque preferirías?'],
];
const refresh: Record<Scene, Pair[]> = {
  morning: [
    [
      "Good morning. Here's the outlook for tonight.",
      'Buenos días. Este es el pronóstico para esta noche.',
    ],
    [
      'We could see a few clouds then, but we have no report of rain yet.',
      'Podrían verse algunas nubes entonces, pero aún no hay reportes de lluvia.',
    ],
    [
      'Although a delay is possible, the radio does not expect rain in the bay.',
      'Aunque puede haber demoras, la radio no prevé lluvia en la bahía.',
    ],
    [
      'Rain has been reported near the beach. Gusts may occur at the bridge two hours later.',
      'Se reportó lluvia cerca de la playa. Podrían registrarse ráfagas en el puente dos horas después.',
    ],
  ],
  notice: [...noticeWords, guideExample],
  views: [
    ...sites,
    [
      'Even though the driver says the wind stops at noon, I think we should wait.',
      'Aunque el conductor dice que el viento cesa al mediodía, creo que deberíamos esperar.',
    ],
    [
      "Given the advisory, I recommend taking the bus if it's running.",
      'En vista del aviso, recomiendo tomar el autobús si funciona.',
    ],
    [
      "I know that the notice won't change. Can you tell me how to get there?",
      'Sé que el aviso no cambiará. ¿Puedes decirme cómo llegar?',
    ],
    [
      'However, part of the path changes while the crew works.',
      'Sin embargo, parte del camino cambia mientras trabaja el equipo.',
    ],
    [
      'Unless the guide calls, we will meet in the park.',
      'A menos que llame la guía, nos reuniremos en el parque.',
    ],
    politeCheck,
    continuingStatus,
    contrastClosure,
  ],
  options: [
    ...sites,
    ...instructions,
    ['The beach has no stairs.', 'La playa no tiene escaleras.'],
  ],
  change: [
    ...noticeWords,
    [
      "If I was organizing the workshop, I'd choose the better view.",
      'Si organizara el taller, elegiría la mejor vista. Es una forma coloquial.',
    ],
    ['Can you check whether the train is operating?', '¿Puedes verificar si funciona el tren?'],
    ['Although I am tired, I can walk.', 'Aunque estoy cansado, puedo caminar.'],
    [
      'Check the latest bulletin and the current report first.',
      'Consulta primero el último boletín y el informe vigente.',
    ],
  ],
  decision: [
    ...sites,
    ...instructions,
    ['The lift has room for the group.', 'En el ascensor hay espacio para el grupo.'],
    [
      "He says he'd like to know why we are waiting along the way.",
      'Dice que le gustaría saber por qué esperamos en el camino.',
    ],
    [
      'However, the park just sent a new notice. The other gate closes at nine for repairs.',
      'Sin embargo, el parque acaba de enviar otro aviso. El otro acceso cierra a las nueve por obras.',
    ],
    [
      "Our group's limit is ten minutes at most, even for this part of the walk.",
      'El límite de nuestro grupo es de diez minutos como máximo, incluso para este tramo.',
    ],
    [
      "Please check the reply for your sailing. The current update won't be enough.",
      'Consulta la respuesta para tu salida. La actualización actual no será suficiente.',
    ],
    [
      'The trip starts after lunch. We cannot leave before two.',
      'El viaje comienza después del almuerzo. No podemos salir antes de las dos.',
    ],
    [
      'Now I suggest using the east gate. A ramp is required at the west gate.',
      'Ahora sugiero usar el acceso este. Hace falta una rampa en el oeste.',
    ],
    remainingSeats,
    [
      'The lift will stop at noon. We are reassessing the plan.',
      'El ascensor dejará de funcionar al mediodía. Estamos volviendo a evaluar el plan.',
    ],
    [
      'The first minute is easy. There is a short walk to compare pictures with the team.',
      'El primer minuto es fácil. Hay un breve paseo para comparar fotos con el equipo.',
    ],
    ['The service is suspended.', 'El servicio está suspendido.'],
    ['Will this plan work if we leave early?', '¿Funcionará este plan si salimos temprano?'],
    [
      'Our recommendation must take accessibility into account.',
      'Nuestra recomendación debe tomar en cuenta la accesibilidad.',
    ],
    continuingStatus,
    contrastClosure,
    politeCheck,
  ],
  event: [
    [
      "Here's a report from the community center. Showers may start after lunch this afternoon.",
      'Este es un informe del centro vecinal. Puede haber chubascos esta tarde después del almuerzo.',
    ],
    [
      "Light winds are expected in the morning. That doesn't mean the event has been canceled.",
      'Se esperan vientos leves por la mañana. Eso no significa que se haya cancelado el evento.',
    ],
    [
      'She expects sixteen visitors, including five from the school and six from the park.',
      'Espera a dieciséis visitantes, entre ellos cinco de la escuela y seis del parque.',
    ],
    [
      'Step-free access and seats are required for the photography class.',
      'La clase de fotografía requiere acceso sin escalones y asientos.',
    ],
    [
      'I prefer to keep the whole group together so they can compare their photos.',
      'Prefiero que el grupo siga unido para que puedan comparar sus fotos.',
    ],
    [
      'Leo prefers one session. Mia likes the idea, but smaller groups could work.',
      'Leo prefiere un turno. A Mia le gusta la idea, pero podrían funcionar grupos más pequeños.',
    ],
    [
      'We can offer a single session at three. Confirm the number of visitors per session.',
      'Podemos ofrecer un solo turno a las tres. Confirma el número de visitantes por turno.',
    ],
    [
      'Even if the weather improves, the garden will stay closed for repairs.',
      'Incluso si mejora el tiempo, el jardín seguirá cerrado por obras.',
    ],
    [
      'Before you decide where to meet, check whether there is information about both rooms on the booking form.',
      'Antes de decidir dónde reunirse, revisa si el formulario de reserva informa sobre las dos salas.',
    ],
    [
      'We are putting off the workshop because we need a new date.',
      'Estamos aplazando el taller porque necesitamos otra fecha.',
    ],
    [
      'The event is postponed. Please check with us first. Rain is likely.',
      'Se aplaza el evento. Consúltanos primero. Es probable que llueva.',
    ],
    [
      'We would like to invite all twelve students to the workshop.',
      'Nos gustaría invitar a los doce estudiantes al taller.',
    ],
  ],
};

function refresher(scene: Scene) {
  const pairs = refresh[scene];
  const cards: Page[] = [];
  for (let i = 0; i < pairs.length; i += 5)
    cards.push([
      'Expresiones en contexto · ' + (1 + i / 5),
      'Escucha las frases. Fíjate en el lugar, la persona y las condiciones de cada ejemplo. Son casos de práctica.',
      pairs.slice(i, i + 5),
    ]);
  return cards;
}
const refs = new Map<Scene, Ref[]>();
function teach(scene: Scene): TravelStep[] {
  const cards = vocabularyFor(scene);
  const learned = cards.flatMap((v) => v.teaches ?? []);
  refs.set(scene, learned);
  const lessons = topics[scene].map((t) => {
    const m = modules[t];
    if (t !== 'concede') return m;
    return scene === 'change'
      ? {
          ...m,
          examples: m.examples.slice(5),
          explanation:
            'Ya sabes reconocer una ventaja. Ahora distingue una condición pendiente de una situación imaginaria.',
        }
      : { ...m, examples: m.examples.slice(0, 5) };
  });
  const all: Page[] = [
    ...lessons.map(({ title, explanation, examples }): Page => [title, explanation, examples]),
    ...pages[scene],
    ...refresher(scene),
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
          ...(i < lessons.length
            ? [
                u.rule,
                ...Object.entries(u.forms)
                  .filter(
                    ([key]) =>
                      u.lesson.id !== objective('concede') ||
                      ['first', 'second', 'unless', 'precaution', 'request'].includes(key) ===
                        (scene === 'change'),
                  )
                  .map(([, ref]) => ref),
              ]
            : []),
        ],
      },
    };
  });
}
export const introductions = Object.fromEntries(
  (Object.keys(topics) as Scene[]).map((s) => [s, teach(s)]),
);
export const sydneyDefinitions = [...definitions.values()];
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
