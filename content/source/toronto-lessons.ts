import { travelCards } from './prerequisites/published-travel';
import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';

export type Topic = 'exist' | 'rules' | 'book' | 'arrangement' | 'invite' | 'a2-check';
type Example = [string, string];
type Term = [string, string, string, string];
interface Module {
  id: string;
  title: string;
  prerequisites: string[];
  words: Term[];
  review: Term[];
  explanation: string;
  forms: Record<string, Example>;
  examples: Example[];
  conversation: [Example, Example];
}
export const line = (en: string, es: string): Translation => ({ en, es });
const equipment: Term = [
  'equipment',
  'equipo o materiales',
  'The equipment is here.',
  'El equipo está aquí.',
];
const spot: Term = ['spot', 'cupo', 'Is there a spot for me?', '¿Hay un cupo para mí?'];
const signUp: Term = ['sign up', 'inscribirse', 'Can I sign up today?', '¿Me puedo inscribir hoy?'];
const requirement: Term = [
  'requirement',
  'requisito',
  'Is that a requirement?',
  '¿Es un requisito?',
];
const appointment: Term = [
  'appointment',
  'cita',
  'I have an appointment at ten.',
  'Tengo una cita a las diez.',
];
const later: Term = ['later', 'más tarde', 'Can we meet later?', '¿Podemos vernos más tarde?'];
const confirm: Term = ['confirm', 'confirmar', 'Can you confirm it?', '¿Puedes confirmarlo?'];
const refund: Term = [
  'refund',
  'reembolso',
  'Can I get a refund?',
  '¿Me pueden devolver el dinero?',
];

export const modules: Record<Topic, Module> = {
  exist: {
    id: 'lq-toronto-signup.exist',
    title: 'Encuentra el lugar adecuado',
    prerequisites: [
      'lq-home-plaza.place:form',
      'lq-cartagena-food.quantity:form',
      'lq-nyc-options.compare:r',
    ],
    words: [
      [
        'community center',
        'centro comunitario',
        'The community center is open.',
        'El centro comunitario está abierto.',
      ],
      spot,
      equipment,
      ['restroom', 'baño', 'Is there an accessible restroom?', '¿Hay un baño accesible?'],
      ['front desk', 'recepción', 'Ask at the front desk.', 'Pregunta en recepción.'],
    ],
    review: [
      ['accessible', 'accesible', 'Both rooms are accessible.', 'Las dos salas son accesibles.'],
      ['entrance', 'entrada', 'Use the west entrance.', 'Usa la entrada oeste.'],
      [
        'open',
        'abierto',
        'The east entrance is open at nine.',
        'La entrada este está abierta a las nueve.',
      ],
    ],
    explanation:
      'Con una cosa usa there is o there’s. Para varias, there are. Puedes contar chairs y tables. Equipment se usa en singular sin a, incluso si hay varios objetos. Para preguntar, invierte el orden. Con how many usa el plural. Elige una sala y da el motivo con because. En Canadá también verás centre.',
    forms: {
      exist: ['there is / there are', 'Describir recursos'],
      available: ['Is there + recurso?', 'Preguntar por un servicio'],
      count: ['How many + plural + are there?', 'Contar recursos'],
      recommend: ['I recommend + sala + because', 'Recomendar con un motivo'],
    },
    examples: [
      [
        'Please tell me if both rooms have an accessible entrance.',
        'Por favor, dime si las dos salas tienen una entrada accesible.',
      ],
      [
        'How much equipment does the center have? Take the west entrance. The east entrance opens at nine.',
        '¿Cuánto equipo tiene el centro? Usa la entrada oeste. La entrada este abre a las nueve.',
      ],
      [
        'There is a table in Room A. There are four chairs.',
        'Hay una mesa en la sala A. Hay cuatro sillas.',
      ],
      [
        'Is there any equipment in Room B? Is there a restroom?',
        '¿Hay equipo en la sala B? ¿Hay un baño?',
      ],
      ['How many chairs are there in Room C?', '¿Cuántas sillas hay en la sala C?'],
      [
        'I recommend Room A because it has more tables.',
        'Recomiendo la sala A porque tiene más mesas.',
      ],
      ['There is equipment and there are two tables.', 'Hay equipo y dos mesas.'],
      [
        'The north entrance opens at eight. The south entrance is closed.',
        'La entrada norte abre a las ocho. La entrada sur está cerrada.',
      ],
      [
        'Room A has six chairs but no tables. Room B has three chairs and one table.',
        'La sala A tiene seis sillas, pero ninguna mesa. La B tiene tres sillas y una mesa.',
      ],
      ['Could you tell me how many spots there are?', '¿Me podrías decir cuántos cupos hay?'],
      [
        'Are there any chairs available at the community centre?',
        '¿Hay sillas disponibles en el centro comunitario?',
      ],
    ],
    conversation: [
      ['Which room do we need?', '¿Qué sala necesitamos?'],
      ['We need a table and three chairs.', 'Necesitamos una mesa y tres sillas.'],
    ],
  },
  rules: {
    id: 'lq-toronto-signup.rules',
    title: 'Inscripción y requisitos',
    prerequisites: [
      'lq-toronto-signup.exist:s',
      'lq-home-start.repair:s',
      'lq-cartagena-food.order:form',
    ],
    words: [
      ['have to', 'tener que', 'You have to fill out a form.', 'Tienes que llenar un formulario.'],
      [
        'photo ID',
        'identificación con foto',
        'Bring a photo ID.',
        'Trae una identificación con foto.',
      ],
      signUp,
      [
        'attend',
        'asistir a un evento',
        'I want to attend the art class.',
        'Quiero asistir a la clase de arte.',
      ],
      requirement,
    ],
    review: [
      ['spell', 'deletrear', 'How do you spell your last name?', '¿Cómo se deletrea tu apellido?'],
      ['available', 'disponible', 'A spot is available.', 'Hay un cupo disponible.'],
      equipment,
    ],
    explanation:
      'Have to indica obligación. Don’t have to quita la obligación y permite elegir. Can da permiso y can’t prohíbe. Para aclarar, usa Do I have to…? Attend es asistir a un evento y assist significa ayudar. Indica tu apellido de práctica, con sus espacios y signos. Di zed en Canadá o zee en EE. UU. Usa space para un espacio, hyphen para un guion, apostrophe para un apóstrofo, accent mark para un acento y N with a tilde para ñ.',
    forms: {
      rules: ['have to / don’t have to / can / can’t', 'Distinguir las reglas'],
      clarify: ['Do I have to + verbo?', 'Aclarar una obligación'],
      permission: ['can / can’t + verbo', 'Permitir o prohibir'],
      spell: ['letters + space / hyphen / apostrophe', 'Deletrear un apellido'],
    },
    examples: [
      [
        'We need a form but not a bag. Please bring your form.',
        'Necesitamos un formulario pero no una bolsa. Por favor, trae tu formulario.',
      ],
      ['Do I have to bring my photo ID?', '¿Tengo que traer mi identificación con foto?'],
      [
        'You have to bring a pen. You do not have to bring a bag.',
        'Tienes que traer un bolígrafo. Traer una bolsa es opcional.',
      ],
      [
        'You can bring a notebook. You cannot bring food.',
        'Puedes traer un cuaderno. Está prohibido traer comida.',
      ],
      [
        'You must show your form. Bags are optional. No food.',
        'Debes mostrar tu formulario. Las bolsas son opcionales. Se prohíbe la comida.',
      ],
      [
        'I will bring my notebook and fill out the form.',
        'Traeré mi cuaderno y llenaré el formulario.',
      ],
      [
        'Is a pen required for the Saturday art class?',
        '¿Es obligatorio llevar bolígrafo para la clase de arte del sábado?',
      ],
      [
        'Can I bring my own equipment? I can assist you.',
        '¿Puedo traer mi propio equipo? Puedo ayudarte.',
      ],
      ['A, B, C, D, E, F, G.', 'Letras de la A a la G.'],
      ['H, I, J, K, L, M, N.', 'Letras de la H a la N.'],
      ['O, P, Q, R, S, T, U.', 'Letras de la O a la U.'],
      ['V, W, X, Y, Z.', 'Letras de la V a la Z.'],
      ['Zed in Canada, zee in the United States.', 'La misma letra Z se dice de dos maneras.'],
      [
        'Space, hyphen, apostrophe, accent mark, N with a tilde.',
        'Espacio, guion, apóstrofo, acento y eñe.',
      ],
    ],
    conversation: [
      ['Do we have to bring food?', '¿Tenemos que traer comida?'],
      ['No. We can bring water.', 'No. Podemos traer agua.'],
    ],
  },
  book: {
    id: 'lq-toronto-messages.book',
    title: 'Cambia una reserva',
    prerequisites: [
      'lq-toronto-signup.rules:form',
      'lq-valparaiso-plans.reschedule:s',
      'lq-mexico-routines.time:l',
    ],
    words: [
      ['booking', 'reserva', 'I have a booking.', 'Tengo una reserva.'],
      appointment,
      ['fee', 'cargo', 'Is there a fee?', '¿Hay algún cargo?'],
      refund,
      [
        'reschedule',
        'cambiar de fecha u hora',
        'Could I reschedule it?',
        '¿Podría cambiar la fecha?',
      ],
    ],
    review: [
      signUp,
      spot,
      ['on time', 'a tiempo', 'Please arrive on time.', 'Por favor, llega a tiempo.'],
    ],
    explanation:
      'Usa Could I…? o I’d like to… con el verbo base para pedir un cambio. Menciona primero la referencia de la reserva y luego usa it para una cosa o them para varias. Con to introduces la nueva hora y con because das el motivo. CAD indica dólares canadienses. Lee CAD 5 como five Canadian dollars y CAD 0 como zero dollars. A fee es un cargo. A refund es dinero que te devuelven.',
    forms: {
      book: ['Could I / I’d like to + verbo', 'Solicitar un cambio'],
      cost: ['How much is the fee?', 'Preguntar el costo'],
      pronoun: ['change it / change them', 'Retomar uno o varios objetos'],
      slot: ['I confirm + reserva + hora + cargo', 'Aceptar un horario y su costo'],
    },
    examples: [
      [
        'What does it cost? Can you tell me the fee or the refund?',
        '¿Cuánto cuesta? ¿Me puedes decir el cargo o el reembolso?',
      ],
      [
        'Could I change my booking to ten because I work at nine?',
        '¿Podría cambiar mi reserva a las diez porque trabajo a las nueve?',
      ],
      [
        'I would like to move booking T12 to eleven.',
        'Me gustaría pasar la reserva T12 a las once.',
      ],
      [
        'Could you please reschedule it? I need to change them.',
        '¿Podrías cambiarla de horario? Necesito cambiarlas.',
      ],
      [
        'How much is the fee? It costs five Canadian dollars.',
        '¿De cuánto es el cargo? Cuesta cinco dólares canadienses.',
      ],
      [
        'The fee is three Canadian dollars. No refund means zero dollars back.',
        'El cargo es de tres dólares canadienses. Sin reembolso significa que te devuelven cero dólares.',
      ],
      [
        'Your appointment was at eight. It is now at twelve.',
        'Tu cita era a las ocho. Ahora es a las doce.',
      ],
      [
        'I confirm booking T12 for Friday at ten with a fee of CAD 3.',
        'Confirmo la reserva T12 para el viernes a las diez con un cargo de tres dólares canadienses.',
      ],
      [
        'Saturday only. Two spots available. Sunday is full.',
        'Solo el sábado. Hay dos cupos. El domingo está lleno.',
      ],
      ['I can pay four dollars for the change.', 'Puedo pagar cuatro dólares por el cambio.'],
      ['Can I move it from Monday to Tuesday?', '¿Puedo pasarla del lunes al martes?'],
    ],
    conversation: [
      ['What is the booking number?', '¿Cuál es el número de reserva?'],
      ['It is on the form.', 'Está en el formulario.'],
    ],
  },
  arrangement: {
    id: 'lq-toronto-messages.arrangement',
    title: 'Mantén el compromiso',
    prerequisites: [
      'lq-toronto-messages.book:s',
      'lq-salvador-actions.now:form',
      'lq-valparaiso-plans.plans:form',
    ],
    words: [
      [
        'schedule clash',
        'conflicto de horarios',
        'We have a schedule clash.',
        'Se nos cruzan los horarios.',
      ],
      ['move up', 'adelantar', 'Can we move up the meeting?', '¿Podemos adelantar la reunión?'],
      [
        'due',
        'con plazo fijado',
        'The form is due at six.',
        'Hay que entregar el formulario a las seis.',
      ],
      [
        'be booked',
        'estar reservado',
        'The room may be booked.',
        'Puede que la sala esté reservada.',
      ],
    ],
    review: [
      appointment,
      [
        'meeting point',
        'punto de encuentro',
        'The meeting point is here.',
        'El punto de encuentro está aquí.',
      ],
      later,
    ],
    explanation:
      'Usa am, is o are + verbo con -ing y una hora futura para un acuerdo confirmado. Con going to + verbo expresas intención sin asegurar que haya reserva. El presente simple indica un horario publicado. Si se cruzan dos citas, mueve solo la flexible. Still señala qué mantienes.',
    forms: {
      arrangement: ['we are meeting + hora / still', 'Confirmar dos compromisos'],
      move: ['Could we move + actividad + to…?', 'Negociar otra hora'],
      intent: ['going to + verbo', 'Reconocer intenciones'],
      timetable: ['starts / opens at', 'Leer un horario'],
    },
    examples: [
      ['Can you please meet on Saturday?', '¿Podemos vernos el sábado, por favor?'],
      [
        'We are meeting Sam at five. We are still meeting Luz at six.',
        'Quedamos con Sam a las cinco y mantenemos la cita con Luz a las seis.',
      ],
      ['I am going to call Taylor later.', 'Pienso llamar a Taylor más tarde.'],
      [
        'The class starts at three. The center opens at one.',
        'La clase empieza a las tres. El centro abre a la una.',
      ],
      [
        'Could we move the meeting with Sam to two?',
        '¿Podríamos pasar la reunión con Sam a las dos?',
      ],
      [
        'Friday. Art class from two to three. Fixed. Photos from two to four.',
        'Viernes. Clase de arte de dos a tres, fija. Fotos de dos a cuatro.',
      ],
      [
        'We are taking photos at four and attending the class at five.',
        'Tomaremos fotos a las cuatro e iremos a la clase a las cinco.',
      ],
      [
        'Can we meet earlier? The room is free until seven.',
        '¿Podemos vernos más temprano? La sala está libre hasta las siete.',
      ],
      [
        'At noon we are having lunch. The tour is booked.',
        'Al mediodía vamos a almorzar. El recorrido está reservado.',
      ],
    ],
    conversation: [
      ['Are you free at four?', '¿Tienes tiempo a las cuatro?'],
      ['No, I am meeting Sam then.', 'No, a esa hora tengo una cita con Sam.'],
    ],
  },
  invite: {
    id: 'lq-toronto-messages.invite',
    title: 'Responde a la invitación',
    prerequisites: [
      'lq-toronto-messages.book:w',
      'lq-toronto-messages.arrangement:s',
      'lq-nyc-options.routes:form',
    ],
    words: [
      ['invite', 'invitar', 'Can we invite them?', '¿Podemos invitarlos?'],
      ['reply', 'responder', 'Please reply today.', 'Responde hoy, por favor.'],
      confirm,
      [
        'unfortunately',
        'lamentablemente',
        'Unfortunately, I have to work.',
        'Lamentablemente, tengo que trabajar.',
      ],
      ['works for me', 'me viene bien', 'Six works for me.', 'Las seis me vienen bien.'],
    ],
    review: [
      appointment,
      ['venue', 'lugar del evento', 'Is the venue open?', '¿Está abierto el lugar del evento?'],
      later,
    ],
    explanation:
      'Abre con Hi o Hello y cierra con Thanks o Thank you. Because introduce la causa. So introduce el resultado. Usa it para el evento y them para las personas. Si no puedes asistir, explica por qué y ofrece otra hora que sí funcione.',
    forms: {
      invite: [
        'Hi + motivo con because o so + alternativa + Thanks',
        'Responder con cortesía y una opción posible',
      ],
      relay: ['can / cannot attend', 'Comunicar disponibilidad'],
    },
    examples: [
      [
        'Hi Taylor, I cannot come at two because I work. Four works for me. Thanks!',
        'Hola, Taylor. No puedo ir a las dos porque trabajo. Las cuatro me vienen bien. ¡Gracias!',
      ],
      [
        'Hello, I have an appointment, so I can’t attend at three. Could we meet at five? Thank you.',
        'Hola, tengo una cita, así que no puedo ir a las tres. ¿Podríamos vernos a las cinco? Gracias.',
      ],
      [
        'Because I work at six, I cannot make it. Can we move it to seven?',
        'Como trabajo a las seis, no puedo ir. ¿Podemos pasar el evento a las siete?',
      ],
      [
        'Luz can come on Friday. Sam is free on Saturday. Please ask them.',
        'Luz puede ir el viernes. Sam está libre el sábado. Pregúntales.',
      ],
      [
        'Dinner at eight or art at nine? The room is not confirmed yet.',
        '¿Cena a las ocho o arte a las nueve? Falta confirmar la sala.',
      ],
      [
        'The time is confirmed but the venue is not.',
        'La hora está confirmada, pero el lugar aún no.',
      ],
    ],
    conversation: [
      ['Can you come at six?', '¿Puedes venir a las seis?'],
      ['Yes, that works for me.', 'Sí, me viene bien.'],
    ],
  },
  'a2-check': {
    id: 'lq-toronto-messages.a2-check',
    title: 'Resuelve un error en la tienda',
    prerequisites: [
      'lq-toronto-messages.invite:w',
      'lq-toronto-signup.rules:r',
      'lq-toronto-messages.book:s',
      'lq-nyc-options.compare:r',
      'lq-miami-experiences.ready:l',
    ],
    words: [
      [
        'wrong item',
        'artículo equivocado',
        'I got the wrong item.',
        'Me dieron el artículo equivocado.',
      ],
      ['receipt', 'recibo de compra', 'Do I need my receipt?', '¿Necesito mi recibo?'],
      [
        'exchange',
        'cambiar un producto',
        'Could I exchange this bag?',
        '¿Podría cambiar esta bolsa?',
      ],
    ],
    review: [
      refund,
      confirm,
      requirement,
      [
        'out of service',
        'fuera de servicio',
        'The phone is out of service.',
        'El teléfono está fuera de servicio.',
      ],
    ],
    explanation:
      'Repasa lo que ya sabes. Pregunta por el recibo con Do I need…? Explica con got qué recibiste y con says qué figura en el recibo. Usa Could I exchange it for…? para proponer un cambio permitido. Cuenta qué pasó y cuándo lo resolverán.',
    forms: {
      'a2-check': ['wrong item + exchange + fecha', 'Comunicar el resultado'],
      return: ['Could I exchange it for…?', 'Pedir el cambio correcto'],
      receipt: ['Do I need…?', 'Aclarar un requisito'],
    },
    examples: [
      [
        'Hi, I would like to exchange this pen. Hello, can you help me?',
        'Hola, me gustaría cambiar este bolígrafo. Hola, ¿me puedes ayudar?',
      ],
      [
        'Do I need to show my receipt? I have it and the bag, so I can go today.',
        '¿Necesito mostrar mi recibo? Lo tengo y también la bolsa, así que puedo ir hoy.',
      ],
      [
        'The receipt says blue but I got a red bag.',
        'El recibo dice azul, pero me dieron una bolsa roja.',
      ],
      ['Could I exchange it for a blue one on Monday?', '¿Podría cambiarla por una azul el lunes?'],
      [
        'I got a blue notebook. I will exchange it on Friday.',
        'Me dieron un cuaderno azul. Lo cambiaré el viernes.',
      ],
      [
        'Do I have to bring the receipt? No refunds. Exchanges only.',
        '¿Tengo que traer el recibo? No hay reembolsos. Solo se hacen cambios.',
      ],
      [
        'Please come back with your receipt on Tuesday.',
        'Regresa con tu recibo el martes, por favor.',
      ],
      [
        'I got the wrong pen. Call the store today.',
        'Me dieron el bolígrafo equivocado. Llama hoy a la tienda.',
      ],
      [
        'Can I return the red one for the blue bag?',
        '¿Puedo devolver la roja a cambio de la bolsa azul?',
      ],
      [
        'The library card is free. The quiet room has two seats.',
        'La tarjeta de biblioteca es gratis. La sala silenciosa tiene dos asientos.',
      ],
      [
        'The garden and the music room are closed for repairs.',
        'El jardín y la sala de música están cerrados por reparaciones.',
      ],
      [
        'Call before noon on Wednesday or send a message by one.',
        'Llama antes del mediodía del miércoles o envía un mensaje a más tardar a la una.',
      ],
      [
        'Bike rental. Adult and child sizes. No changes at pickup.',
        'Alquiler de bicicletas. Tamaños para adultos y menores. No se permiten cambios al recogerlas.',
      ],
      [
        'The shop opens late on Sunday. Meet us at the park.',
        'La tienda abre tarde el domingo. Nos vemos en el parque.',
      ],
      [
        'The confirmation is for two people. We can offer one hour at the shop.',
        'La confirmación es para dos personas. Podemos ofrecer una hora en la tienda.',
      ],
      ['I am exchanging it for a red one on Saturday.', 'La cambiaré por una roja el sábado.'],
    ],
    conversation: [
      ['What did you get?', '¿Qué te dieron?'],
      ['I got a red pen.', 'Me dieron un bolígrafo rojo.'],
    ],
  },
};

export const topics = Object.keys(modules) as Topic[];
export const missionId = (topic: Topic) => 'toronto-' + (topic === 'a2-check' ? 'invite' : topic);
const definitions = new Map<string, RpgFormalDefinition>();
function define(
  id: string,
  kind: RpgFormalDefinition['kind'],
  labelEs: string,
  examples: Translation[],
  form?: string,
): Ref {
  const definition = { id, kind, labelEs, forms: form ? [form] : [], examples };
  const existing = definitions.get(id);
  if (
    existing &&
    (existing.kind !== kind || existing.labelEs !== labelEs || existing.forms[0] !== form)
  )
    throw Error(id);
  if (!existing) definitions.set(id, definition);
  return form ? { id, form } : { id };
}
const slug = (word: string) =>
  word
    .toLowerCase()
    .replace(/[^a-z]+/g, '-')
    .replace(/-$/, '');
const retained = travelCards.toronto[0].vocabulary;
function lexical(form: string, meaning: string, example: Translation, id: string) {
  const i = retained.indexOf(form);
  return i < 0
    ? define(id, 'lexical', meaning, [example], form)
    : define('published.toronto.card-1.word-' + (i + 1), 'lexical', form, [example], form);
}
const patternModels: Record<Topic, number[]> = {
  exist: [2, 3, 4, 5],
  rules: [2, 1, 3, 13],
  book: [1, 4, 3, 7],
  arrangement: [1, 4, 2, 3],
  invite: [0, 3],
  'a2-check': [4, 3, 1],
};
function prepare(topic: Topic, order: number) {
  const m = modules[topic],
    { id, title, explanation } = m;
  const terms = [...m.words, ...m.review];
  const vocabulary: TravelVocabulary[] = terms.map(([term, meaning, en, es]) => {
    const example = line(en, es);
    return {
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example,
      teaches: [
        lexical(term, meaning, example, 'lex.toronto.' + slug(term)),
        ...(term === 'spot' ? [lexical('a spot', 'un cupo', example, '')] : []),
      ],
    };
  });
  const examples = m.examples.map(([en, es]) => line(en, es));
  const rule =
    topic === 'a2-check'
      ? { id: 'grammar.toronto.book' }
      : define('grammar.toronto.' + topic, 'grammar', explanation, examples.slice(0, 3));
  const forms = Object.fromEntries(
    Object.entries(m.forms).map(([key, [form, label]], index) => [
      key,
      define(
        key === topic ? id : 'pattern.toronto.' + key,
        'pattern',
        label,
        [examples[patternModels[topic][index]]],
        form,
      ),
    ]),
  );
  const phrases = examples.map((example, i) => [
    lexical(example.en, example.es, example, 'lex.toronto.' + topic + '.phrase-' + (i + 1)),
    ...(example.en.startsWith('Space,')
      ? retained.slice(6).map((form) => lexical(form, form, example, ''))
      : []),
  ]);
  const teaching: TravelStep[] = [];
  for (let i = 0; i < examples.length; i += 4) {
    const first = i === 0;
    const end = i + 4;
    const part = examples.slice(i, end);
    teaching.push({
      type: 'teach',
      id: `toronto-${topic}-teach-${i / 4 + 1}`,
      title: first ? title : i === 4 ? 'Pistas para leer y escuchar' : 'Practica en voz alta',
      text: first
        ? explanation +
          ' Los ejemplos son situaciones de práctica. Usa los datos del encargo al responder.'
        : i === 4
          ? 'Relaciona cada frase con su significado. Fíjate en las palabras que cambian los datos.'
          : 'Escucha y repite. Después responde con tus propios datos.',
      examples: part,
      vocabularyTerms: first ? vocabulary.map((w) => w.term) : [],
      instruction: {
        lessonId: id,
        stage: first ? 'both' : 'grammar',
        references: [
          ...(first ? [rule, ...Object.values(forms)] : []),
          ...phrases.slice(i, end).flat(),
        ],
      },
    });
  }
  const wordItems = terms.map(([en, es, x, y], i) => ({
    id: 'toronto.' + slug(en),
    en,
    es,
    example: line(x, y),
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId: id.split('.')[0],
    title,
    objectiveEs: title,
    contextEs: 'Toronto · ' + title,
    cefr: 'A2',
    order: order + 1,
    introEs: explanation,
    examples: examples.slice(0, 3),
    estimatedMinutes: 12,
    grammar: {
      skillId: rule.id,
      prerequisiteSkillIds: m.prerequisites,
      explanationEs: explanation,
      examples: examples.slice(0, 4),
    },
    vocabulary: wordItems,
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
        vocabularyIds: [wordItems[0].id],
        promptEs: '¿Qué significa «' + wordItems[0].en + '»?',
        optionsLanguage: 'es',
        options: [0, 1, 2].map((i) => ({ id: String(i), text: wordItems[i].es })),
        correctOptionId: '0',
        acceptedAnswers: [wordItems[0].es],
        feedbackEs: wordItems[0].example.es,
        difficulty: 3,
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
    review: { vocabularyIds: wordItems.map((w) => w.id), skillIds: [rule.id] },
  };
  return { topic, lesson, teaching, vocabulary, rule, forms, phrases: phrases.flat() };
}
export const units = topics.map(prepare);
export const torontoDefinitions = [...definitions.values()];
export function unit(topic: Topic) {
  return units.find((entry) => entry.topic === topic)!;
}
export function requirements(topic: Topic, keys: string[], english: string[], spelling = false) {
  const { rule, forms, vocabulary, phrases } = unit(topic);
  const text = ' ' + english.join(' ').toLowerCase().replace(/[’‘]/g, "'") + ' ';
  const words = new Set(text.match(/[a-z]+(?:'[a-z]+)*/g));
  const refs = [
    rule,
    ...keys.map((key) => {
      if (!forms[key]) throw Error(topic + '/' + key);
      return forms[key];
    }),
  ];
  for (const word of vocabulary)
    if (text.includes(word.term.toLowerCase()) || (spelling && word.term === 'spell'))
      refs.push(...word.teaches!);
  if (spelling)
    refs.push(
      ...phrases.filter(
        ({ form }) =>
          retained.includes(form!) || form?.startsWith('Zed') || form?.startsWith('Space,'),
      ),
    );
  const tokens = (ref: Ref) =>
    ref.form
      ?.replace(/[’‘]/g, "'")
      .toLowerCase()
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  for (const ref of refs)
    if (definitions.get(ref.id)?.kind === 'lexical') for (const t of tokens(ref)) words.delete(t);
  for (const ref of phrases) {
    if (!tokens(ref).some((t) => words.has(t))) continue;
    refs.push(ref);
    for (const t of tokens(ref)) words.delete(t);
  }
  return [...new Map(refs.map((ref) => [ref.id, ref])).values()];
}
