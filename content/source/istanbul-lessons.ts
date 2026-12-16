import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export const line = (en: string, es: string): Translation => ({ en, es });
export const unitId = 'lq-rome-problems';
export type Topic = 'background' | 'negotiate' | 'followup';
export type Scene = 'incident' | 'booking' | 'solution' | 'agreement' | 'followup';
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
  forms: Record<string, [string, string, number]>;
  conversation: [Pair, Pair];
};
const report: Word = [
  'report',
  'reportar',
  'Please report the problem to reception.',
  'Informa del problema a recepción, por favor.',
];
const replacement: Word = [
  'replacement',
  'reemplazo',
  'The replacement is ready.',
  'El reemplazo está listo.',
];
export const modules: Record<Topic, Lesson> = {
  background: {
    title: 'Reconstruye el incidente',
    prerequisites: [
      'lq-cusco-past.past-ask:form',
      'lq-salvador-actions.habit-now:form',
      'lq-toronto-messages.a2-check:s',
    ],
    words: [
      [
        'unpack',
        'deshacer el equipaje',
        'We can unpack our bags here.',
        'Aquí podemos sacar las cosas de las maletas.',
      ],
      ['leak', 'gotera o fuga', 'There is a leak in the ceiling.', 'Hay una gotera en el techo.'],
      ['notice', 'notar', 'Did you notice the water?', '¿Notaste el agua?'],
      report,
      [
        'while',
        'mientras',
        'While I was reading, the phone rang.',
        'Mientras leía, sonó el teléfono.',
      ],
    ],
    review: [
      ['happen', 'ocurrir', 'What happened?', '¿Qué pasó?'],
      ['arrive', 'llegar', 'When did you arrive?', '¿Cuándo llegaste?'],
      ['yesterday', 'ayer', 'We arrived yesterday.', 'Llegamos ayer.'],
    ],
    explanation:
      'El pasado continuo describe una acción en curso. Usa was con I, he, she o it y were con you, we o they, más el verbo en -ing. El pasado simple sitúa el hecho puntual o la acción terminada. While suele presentar el marco de tiempo. When puede señalar el instante de la interrupción o introducir el marco. Puedes mover la cláusula completa sin cambiar quién hizo qué. After y before sí cambian la secuencia. Para un informe en tres frases, sitúa la llegada, combina la acción en curso con el hecho y termina con la acción posterior. Puedes decir unpacking, unpacking my bags o unpacking my luggage. While unpacking expresa el fondo sin mostrar was o were. Para practicar la forma completa, escribe el sujeto y el auxiliar.',
    examples: [
      [
        'While I was unpacking, I noticed a leak.',
        'Mientras deshacía el equipaje, noté una gotera.',
      ],
      [
        'We were crossing the Bosphorus when we received a message.',
        'Estábamos cruzando el Bósforo cuando recibimos un mensaje.',
      ],
      [
        'When I noticed the water, I was reading. I reported it after I called Maya.',
        'Cuando noté el agua, estaba leyendo. Lo reporté después de llamar a Maya.',
      ],
      [
        'I noticed a leak while I was reading. I was reading when I noticed it.',
        'Noté una gotera mientras leía. Estaba leyendo cuando la noté.',
      ],
      [
        'We arrived at three. At three ten, I was unpacking my bags when I saw water. I called Maya at three fifteen.',
        'Llegamos a las tres. A las tres y diez, estaba desempacando cuando vi agua. Llamé a Maya a las tres y cuarto.',
      ],
      [
        'While unpacking, I noticed a leak. I noticed a leak while unpacking.',
        'Al desempacar, noté una gotera. Noté una gotera al desempacar.',
      ],
    ],
    forms: {
      sequence: [
        'arrival + was + verb-ing with when or while + simple past event + result',
        'Informe con tres horas, fondo y resultado',
        4,
      ],
      background: ['was + verb-ing / when / while + simple past', 'Fondo e interrupción', 0],
      plural: ['we were + verb-ing', 'Concordancia en plural', 1],
      account: ['after + simple past', 'Relato con resultado', 2],
    },
    conversation: [
      ['What were you doing?', '¿Qué estabas haciendo?'],
      ['I was unpacking my luggage.', 'Estaba deshaciendo el equipaje.'],
    ],
  },
  negotiate: {
    title: 'Pide una solución viable',
    prerequisites: [
      'lq-rome-problems.background:s',
      'lq-toronto-messages.book:form',
      'lq-london-disruptions.confirm-info:s',
    ],
    words: [
      [
        'available room',
        'habitación disponible',
        'Is there an available room?',
        '¿Hay una habitación disponible?',
      ],
      replacement,
      ['resolve', 'resolver', 'Can we resolve this today?', '¿Podemos resolver esto hoy?'],
      ['inconvenience', 'molestia', 'I am sorry for the inconvenience.', 'Lamento la molestia.'],
      [
        'alternative arrangement',
        'solución alternativa',
        'Could we make an alternative arrangement?',
        '¿Podríamos buscar otra solución?',
      ],
    ],
    review: [
      ['refund', 'reembolso', 'We did not ask for a refund.', 'No pedimos un reembolso.'],
      report,
      [
        'unfortunately',
        'lamentablemente',
        'Unfortunately, the hotel is full.',
        'Lamentablemente, el hotel está lleno.',
      ],
    ],
    explanation:
      'Could you + verbo base pide una acción. Would it be possible to + verbo base pregunta si es posible. Explica el efecto y suaviza el pedido con because. Una oferta aún se puede negociar. Reconoce la condición, usa if + presente para poner un límite y could + verbo base para proponer. Solo al aceptar las condiciones hay acuerdo. Could you send pide una acción. Could you confirm where we can wait pregunta por un lugar sin invertir we can. Check whether introduce una pregunta indirecta de sí o no. Para justificar un pedido añade because y una razón completa, al principio o al final.',
    examples: [
      [
        'Would it be possible to move to a quiet room?',
        '¿Sería posible cambiarnos a una habitación tranquila?',
      ],
      [
        'Could you arrange a replacement because we need two beds?',
        '¿Podrías conseguir un reemplazo porque necesitamos dos camas?',
      ],
      [
        'If the price stays the same, we could take the room nearby.',
        'Si se mantiene el precio, podríamos aceptar la habitación cercana.',
      ],
      [
        'Could you check whether a double room is available here?',
        '¿Podrías verificar si hay una habitación doble disponible aquí?',
      ],
      [
        'We booked a double room for two nights at the original price.',
        'Reservamos una habitación doble por dos noches al precio original.',
      ],
      [
        'We appreciate the offer, but we cannot use the room.',
        'Agradecemos la oferta, pero no podemos usar la habitación.',
      ],
      [
        'We accept your offer. Please confirm the time.',
        'Aceptamos tu oferta. Confirma la hora, por favor.',
      ],
      [
        'Could you send us the address and directions?',
        '¿Podrías enviarnos la dirección y las indicaciones?',
      ],
      [
        'Could you confirm where we can wait? Could you tell us where we can get the key?',
        '¿Podrías confirmar dónde podemos esperar? ¿Podrías decirnos dónde podemos conseguir la llave?',
      ],
      [
        'Because we booked two nights, could you arrange another room?',
        'Como reservamos dos noches, ¿podrías conseguir otra habitación?',
      ],
    ],
    forms: {
      modal: ['Could you + base verb + practical detail', 'Pedir una acción concreta', 7],
      where: [
        'Could you + confirm or tell us + where + subject + verb',
        'Consultar un lugar con una pregunta indirecta',
        8,
      ],
      inquiry: ['question about one booking condition', 'Averiguar un dato de la reserva', 3],
      negotiate: ['Would it be possible to + verb', 'Consultar una posibilidad', 0],
      could: ['Could you + verb + because', 'Pedir y justificar', 1],
      condition: ['If + present, we could + verb', 'Responder a una contrapropuesta', 2],
      ask: ['Could you check whether', 'Consultar datos pendientes', 3],
      terms: ['for two nights at the original price', 'Comparar condiciones', 4],
      complaint: ['problem + impact + polite request', 'Presentar un reclamo', 5],
      accept: ['We accept your offer', 'Aceptar condiciones', 6],
    },
    conversation: [
      ['Could we move to another double room?', '¿Podríamos cambiarnos a otra habitación doble?'],
      ['I can check with the hotel.', 'Puedo consultar con el hotel.'],
    ],
  },
  followup: {
    title: 'Confirma el acuerdo por escrito',
    prerequisites: ['lq-rome-problems.negotiate:s', 'lq-toronto-messages.invite:w'],
    words: [
      [
        'follow-up',
        'seguimiento',
        'This is a follow-up to my call.',
        'Es un seguimiento de mi llamada.',
      ],
      [
        'reference',
        'código de reserva',
        'What is your booking reference?',
        '¿Cuál es tu código de reserva?',
      ],
      ['pending', 'pendiente', 'The receipt is still pending.', 'El recibo sigue pendiente.'],
      ['resolved', 'resuelto', 'Has the problem been resolved?', '¿Se ha resuelto el problema?'],
      ['appreciate', 'agradecer', 'I appreciate your help.', 'Agradezco tu ayuda.'],
    ],
    review: [
      replacement,
      [
        'confirm',
        'confirmar',
        'Please confirm this in writing.',
        'Confirma esto por escrito, por favor.',
      ],
      ['fee', 'cargo', 'There is no extra fee.', 'No hay cargo extra.'],
    ],
    explanation:
      'Escribe para dejar constancia. Indica el problema, la solución aceptada, quién hará qué y el plazo con by (a más tardar). At indica una hora concreta. Agreed o promised indica un compromiso. Sent indica un envío realizado y still pending señala lo que falta. This puede retomar todo el acuerdo y it un único documento ya mencionado. Si hay dos posibles referentes, repite el nombre. Después de indicar qué sigue pendiente, pregunta por la fecha con Could you confirm when we will get…? o When will we receive…? Para pedir el documento en sí usa Could you send us…? Usa it solo si acabas de mencionar el recibo. Termina agradeciendo.',
    examples: [
      [
        "I'm writing to confirm our agreement. You agreed to send the receipt by half past three.",
        'Escribo para confirmar nuestro acuerdo. Te comprometiste a enviar el recibo a más tardar a las tres y media.',
      ],
      [
        'We agreed on a replacement. Could you confirm this in writing?',
        'Acordamos un reemplazo. ¿Podrías confirmar esto por escrito?',
      ],
      [
        'I received the address. I checked it. The receipt is still pending.',
        'Recibí la dirección y la revisé. El recibo sigue pendiente.',
      ],
      [
        'The package is missing. Could you resend it?',
        'Falta el paquete. ¿Podrías volver a enviarlo?',
      ],
      [
        'The receipt is still pending. Could you confirm when we will get the receipt?',
        'El recibo todavía está pendiente. ¿Podrías confirmar cuándo lo recibiremos?',
      ],
      [
        'Could you let us know when we will receive the receipt?',
        '¿Podrías avisarnos cuándo recibiremos el recibo?',
      ],
      [
        'The receipt is pending. Could you send it to us?',
        'El recibo está pendiente. ¿Podrías enviárnoslo?',
      ],
      [
        'When will we receive the receipt? Could you send us the receipt?',
        '¿Cuándo recibiremos el recibo? ¿Podrías enviarnos el recibo?',
      ],
    ],
    forms: {
      receipt: [
        'pending receipt + question about timing or delivery',
        'Preguntar por la fecha o solicitar el recibo',
        4,
      ],
      followup: ['agreement + owner + by + deadline + pending item', 'Hacer seguimiento', 0],
      reference: ['this / it', 'Identificar el referente', 1],
      delivery: ['problem + request + if + commitment', 'Resolver una entrega', 3],
    },
    conversation: [
      ['Have you sent the receipt?', '¿Has enviado el recibo?'],
      ['No, I will send it by four.', 'No, lo enviaré a más tardar a las cuatro.'],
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
  const rule = define('grammar.istanbul.' + topic, 'grammar', m.explanation, examples);
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label, n]]) => [
      key,
      define(key === topic ? id : 'pattern.istanbul.' + key, 'pattern', label, [examples[n]], form),
    ]),
  );
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.istanbul.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'istanbul.' + slug(term),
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
    contextEs: 'Estambul · ' + m.title,
    cefr: 'B1',
    order: 49 + index,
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
export const missionId = (scene: Scene) => 'istanbul-' + scene;
export const topics: Record<Scene, Topic[]> = {
  incident: ['background'],
  booking: ['negotiate', 'background'],
  solution: ['negotiate'],
  agreement: ['negotiate'],
  followup: ['followup', 'background', 'negotiate'],
};
export const vocabularyFor = (scene: Scene) =>
  scene === 'solution' || scene === 'agreement' ? [] : unit(topics[scene][0]).vocabulary;
type Page = [string, string, Pair[]];
const clocks: Page = [
  'La hora local',
  'Todas las horas del caso son de esta tarde. Distingue at, que señala la hora, de by, que marca el límite. Dos noches son una duración.',
  [
    ['Three, three ten, three fifteen, three twenty.', '15:00, 15:10, 15:15, 15:20.'],
    [
      'Three thirty, three forty, three forty-five, three fifty and four.',
      '15:30, 15:40, 15:45, 15:50 y 16:00.',
    ],
    ['Half past three. A quarter to four.', 'Las tres y media. Las cuatro menos cuarto.'],
  ],
];
const conditions: Page = [
  'Lee las condiciones',
  'Here indica el mismo alojamiento y nearby indica otro cercano. Compara cupo, noches, tarifa y hora. Double se refiere a una habitación para dos y single a una individual.',
  [
    [
      'One single room for one night is available now.',
      'Hay una habitación individual por una noche disponible ahora.',
    ],
    [
      'We need another double room for both nights at the same price.',
      'Necesitamos otra habitación doble para ambas noches al mismo precio.',
    ],
    [
      'The hotel nearby can offer two nights at no extra cost.',
      'El hotel cercano puede ofrecer dos noches sin costo adicional.',
    ],
    [
      'There is a leak. We cannot stay in our room.',
      'Hay una gotera. No podemos quedarnos en nuestra habitación.',
    ],
    [
      'Can we move here or to the hotel nearby before four?',
      '¿Podemos cambiarnos aquí o al hotel cercano antes de las cuatro?',
    ],
  ],
];
const logistics: Page = [
  'Una condición nueva',
  'Responde a la condición que cambia. Distingue la espera, el resguardo del equipaje y el traslado. La hora prometida para recibir los datos puede ser anterior a la entrega de la habitación.',
  [
    [
      'We can wait in the lobby. I will store your bags by three.',
      'Podemos esperar en el vestíbulo. Guardaré sus maletas a más tardar a las tres.',
    ],
    [
      'Please send us the address and directions. The walk takes ten minutes.',
      'Envíanos la dirección y las indicaciones. La caminata dura diez minutos.',
    ],
    [
      'Could you confirm where we can wait and leave our bags?',
      '¿Podrías confirmar dónde podemos esperar y dejar las maletas?',
    ],
    [
      'We can walk there together. Can you keep our luggage here?',
      'Podemos ir a pie juntos. ¿Puedes guardar nuestro equipaje aquí?',
    ],
    [
      'The room will be ready at four. You promised to send the key by three.',
      'La habitación estará lista a las cuatro. Prometiste enviar la llave a más tardar a las tres.',
    ],
  ],
];
const pages: Record<Scene, Page[]> = {
  incident: [
    clocks,
    [
      'Ordena las notas',
      'Primero ubica la llegada. Luego distingue lo que ya estaba en curso y lo que cambió. Por último identifica el aviso. En el mensaje de Maya, you eres tú.',
      [
        [
          'Call reception if you notice a leak in the ceiling.',
          'Llama a recepción si notas una gotera en el techo.',
        ],
        [
          'We arrived at the hotel. You were unpacking your bags when you noticed water dripping from the ceiling.',
          'Llegamos al hotel. Estabas deshaciendo las maletas cuando notaste que goteaba agua del techo.',
        ],
        [
          'I was checking my luggage when I heard a noise. We called reception and reported the problem.',
          'Estaba revisando mi equipaje cuando oí un ruido. Llamamos a recepción y reportamos el problema.',
        ],
        [
          'We were waiting when the phone rang. We received a message from the hotel.',
          'Estábamos esperando cuando sonó el teléfono. Recibimos un mensaje del hotel.',
        ],
        [
          'I was reading when I saw the water. The room is still wet. We need another room.',
          'Estaba leyendo cuando vi el agua. La habitación sigue mojada. Necesitamos otra.',
        ],
        [
          'While we were crossing the bridge, we saw a boat.',
          'Mientras cruzábamos el puente, vimos un barco.',
        ],
      ],
    ],
  ],
  booking: [
    conditions,
    [
      'Reglas del alojamiento',
      'En la reserva, confirmed indica que la reserva original sigue vigente. Una reparación pendiente no garantiza que la habitación esté disponible. Usa whether o una pregunta directa y consulta un solo dato por turno.',
      [
        [
          'One guest has a missing key. Please send a key. The ceiling is wet.',
          'A un huésped le falta la llave. Envía una llave, por favor. El techo está mojado.',
        ],
        [
          'Booking confirmed for two guests. A leak was reported. We cannot use the room today.',
          'Reserva confirmada para dos huéspedes. Se reportó una gotera. No podemos usar la habitación hoy.',
        ],
        [
          'Policy for a wet room. We offer a replacement for all nights before four.',
          'Política para una habitación mojada. Ofrecemos un reemplazo para todas las noches antes de las cuatro.',
        ],
        [
          'Can you repair the room today? Is another room available?',
          '¿Pueden reparar la habitación hoy? ¿Hay otra disponible?',
        ],
        [
          'Could you check whether the hotel has a double room for two nights?',
          '¿Podrías verificar si el hotel tiene una habitación doble por dos noches?',
        ],
        [
          'Is there an extra fee? Will the price change?',
          '¿Hay un cargo extra? ¿Va a cambiar el precio?',
        ],
        [
          'We noticed water in the room and reported it to reception. A refund is possible after a day.',
          'Notamos agua en la habitación y lo reportamos a recepción. El reembolso es posible después de un día.',
        ],
      ],
    ],
  ],
  solution: [
    conditions,
    clocks,
    [
      'Del problema a la petición',
      'Menciona el daño, su impacto y tu solicitud. Puedes intercambiar dos datos independientes de la reserva y el problema. Mantén la causa junto a su consecuencia. Compara las dos ofertas y el límite real antes de elegir.',
      [
        [
          'Both doubles are available. We have a single for one guest.',
          'Las dos dobles están disponibles. Tenemos una individual para un huésped.',
        ],
        [
          'We arranged a room. We are moving today.',
          'Conseguimos una habitación. Hoy nos cambiamos.',
        ],
        [
          'We booked two nights. The ceiling is wet. We cannot use this room.',
          'Reservamos dos noches. El techo está mojado. No podemos usar esta habitación.',
        ],
        [
          'Could you arrange a replacement room because we need a dry room?',
          '¿Podrías conseguir una habitación de reemplazo porque necesitamos una seca?',
        ],
        [
          'Would it be possible to arrange another room?',
          '¿Sería posible conseguir otra habitación?',
        ],
        [
          'I can offer a double here or a single nearby. Only the double is available for both nights.',
          'Puedo ofrecer una doble aquí o una individual cerca. Solo la doble está disponible ambas noches.',
        ],
        [
          'The room will be ready after three. You can move at four.',
          'La habitación estará lista después de las tres. Pueden cambiarse a las cuatro.',
        ],
        [
          'The key is missing. We cannot get in. Could you send a replacement key?',
          'Falta la llave. No podemos entrar. ¿Podrías enviar otra llave?',
        ],
      ],
    ],
  ],
  agreement: [
    conditions,
    clocks,
    logistics,
    [
      'Ensaya antes de decidir',
      'Ensayo con un horario distinto. Si te ofrecen otra hora, aclara el detalle práctico antes de responder. If introduce la condición. Invierte las cláusulas completas si lo deseas. Después acepta de forma explícita.',
      [
        [
          'Can you do that after four? Tell us if there is a fee for walking directions.',
          '¿Puedes hacerlo después de las cuatro? Dinos si hay un cargo por las indicaciones para llegar a pie.',
        ],
        [
          'I can offer the room here, but you need to wait until four.',
          'Puedo ofrecer la habitación aquí, pero tienen que esperar hasta las cuatro.',
        ],
        [
          'If the price stays the same, we could wait here.',
          'Si el precio se mantiene, podríamos esperar aquí.',
        ],
        [
          'We could take the room nearby if you send the address.',
          'Podríamos aceptar la habitación cercana si envías la dirección.',
        ],
        [
          'We prefer the room here. We accept the double room for two nights at the original price.',
          'Preferimos la habitación aquí. Aceptamos la doble por dos noches al precio original.',
        ],
        [
          'We agree to wait. We accept your offer for one night.',
          'Aceptamos esperar. Aceptamos tu oferta por una noche.',
        ],
      ],
    ],
  ],
  followup: [
    conditions,
    clocks,
    logistics,
    [
      'Del buzón al correo',
      'Anota responsable, acción y plazo. Corrige un borrador incompleto como The address is pending añadiendo quién lo enviará y cuándo. Distingue un acuerdo confirmado de un servicio pendiente. En el último ejemplo, de otro viaje, identifica la promesa y la pregunta sobre el recibo antes del agradecimiento.',
      [
        [
          'These bags are wet. Please check them.',
          'Estas maletas están mojadas. Revísalas, por favor.',
        ],
        [
          'This is Deniz. I agreed to store your bags. The room change is confirmed.',
          'Habla Deniz. Acordé guardar sus maletas. El cambio de habitación está confirmado.',
        ],
        [
          'You agreed to send us the address and directions. The receipt is pending.',
          'Acordaste enviarnos la dirección y las indicaciones. El recibo está pendiente.',
        ],
        [
          'We agreed on the double room here for two nights at the original price. Thank you for your help.',
          'Acordamos la habitación doble aquí por dos noches al precio original. Gracias por tu ayuda.',
        ],
        [
          'We reported a leak. The repair is still pending. We need the key.',
          'Reportamos una gotera. La reparación sigue pendiente. Necesitamos la llave.',
        ],
        [
          'I will send the receipt by four. I have not sent it.',
          'Enviaré el recibo a más tardar a las cuatro. No lo he enviado.',
        ],
        [
          'I received the key. Please check it. Could you confirm this?',
          'Recibí la llave. Revísala, por favor. ¿Podrías confirmar esto?',
        ],
        [
          'We reported a leak. We agreed on a single room nearby for one night at the original price. It will be ready at four. You agreed to send the address by three. The receipt is pending. When will we receive the receipt? Thank you.',
          'Reportamos una gotera. Acordamos una habitación individual cerca por una noche al precio original. Estará lista a las cuatro. Acordaste enviar la dirección a más tardar a las tres. Falta el recibo. ¿Cuándo lo recibiremos? Gracias.',
        ],
      ],
    ],
    [
      'Ahora falta un envío',
      'Al pasar a una entrega, compara el estado del pedido con lo sucedido. Usa el pasado continuo para el contexto, el pasado simple para el hecho, una petición cortés y una condición para aceptar el reemplazo.',
      [
        [
          'While I was waiting, I received a delivery message. I noticed the package was missing.',
          'Mientras esperaba, recibí un mensaje de entrega. Noté que faltaba el paquete.',
        ],
        [
          'The order was marked as delivered. We did not receive it. Could you check the order?',
          'La orden figuraba como entregada. No la recibimos. ¿Podrías revisarla?',
        ],
        [
          'If there is no extra fee, we could accept a replacement.',
          'Si no hay cargo extra, podríamos aceptar un reemplazo.',
        ],
        [
          'You agreed to resend the package by four. I appreciate your help.',
          'Acordaste reenviar el paquete a más tardar a las cuatro. Agradezco tu ayuda.',
        ],
      ],
    ],
  ],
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
export const istanbulDefinitions = [...definitions.values()];
export function requirements(scene: Scene, topic: Topic, key: string, texts: string[]) {
  const u = unit(topic),
    result = [u.rule, u.forms[key]];
  const tokens = (s: string) => s.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const remaining = new Set(tokens(texts.join(' ')));
  for (const ref of refs.get(scene)!) {
    const words = tokens(ref.form!);
    if (!words.some((w) => remaining.has(w))) continue;
    result.push(ref);
    words.forEach((w) => remaining.delete(w));
  }
  return result;
}
