import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { homeFoundationLearningDefinitions } from './home-foundation';
import { cartagenaLearningDefinitions } from './cartagena-prerequisites';
import { cuscoDefinitions } from './cusco-lessons';
import { lisbonDefinitions } from './lisbon-lessons';
import { miamiFormalDefinitions } from './miami-lessons';
import { grammar, studyPattern } from './mexico-prerequisites';
import { numberLearningId, travelNumberWords } from './travel-number-words';

export const hkLessonIds = {
  arrival: 'u08_l03',
  compare: 'u08_l03',
  rank: 'u08_l03',
  change: 'u08_l02',
  interview: 'u08_l04',
} as const;

export const hongKongFormalDefinitions: RpgFormalDefinition[] =
  homeFoundationLearningDefinitions.filter(({ id }) => id === 'lex.home.entrance');
const line = (en: string, es: string) => ({ en, es });

type Example = [en: string, es: string];
type Teach = Extract<TravelStep, { type: 'teach' }>;

function rule(id: string, labelEs: string, example: Example): Ref {
  hongKongFormalDefinitions.push({
    id,
    kind: 'grammar',
    labelEs,
    forms: [],
    examples: [line(...example)],
  });
  return { id };
}

function pattern(key: string, labelEs: string, form: string, example: Example): Ref {
  const id = `pattern.hong-kong.${key}`;
  hongKongFormalDefinitions.push({
    id,
    kind: 'pattern',
    labelEs,
    forms: [form],
    examples: [line(...example)],
  });
  return { id, form };
}

export const hkForms = {
  needs: pattern(
    'needs',
    'Preguntar por las necesidades de viaje',
    'Do you need…? / What time do you need to arrive?',
    ['Do you need step-free access?', '¿Necesitas acceso sin escalones?'],
  ),
  costTime: pattern(
    'cost-time',
    'Leer precio, duración y hora límite',
    'costs + importe / takes + minutos / by + hora',
    [
      'The bus costs eight Hong Kong dollars. It takes fifteen minutes.',
      'El autobús cuesta ocho dólares de Hong Kong. Tarda quince minutos.',
    ],
  ),
  compare: grammar('grammar.comparatives'),
  comparativeEr: studyPattern('u08_l03', 'compare'),
  comparativeMore: pattern(
    'comparative-more',
    'Comparar con un adjetivo largo',
    'more + adjetivo + than',
    ['The subway is more expensive than the bus.', 'El metro es más caro que el autobús.'],
  ),
  better: pattern('comparative-better', 'Comparar con better', 'better + than', [
    'The lower entrance is better than the stairs for this group.',
    'La entrada de abajo le conviene más a este grupo que la escalera.',
  ]),
  superlative: rule('grammar.hong_kong_superlatives', 'Ordenar opciones con superlativos', [
    'The train is the fastest option, and the bus is the cheapest.',
    'El tren es la opción más rápida y el autobús es la más barata.',
  ]),
  threshold: rule('grammar.hong_kong_thresholds', 'Indicar límites con too y enough', [
    'The fare is too high. The bus has enough room for two bags.',
    'La tarifa es demasiado alta. En el autobús hay suficiente espacio para dos bolsos.',
  ]),
  routeRecommendation: pattern(
    'route-recommendation',
    'Recomendar una ruta con dos datos correctos',
    'recomendación de transporte + because + dos datos que cumplen las necesidades',
    [
      'I recommend the bus because it has room for both bags and it arrives on time.',
      'Recomiendo el autobús porque tiene espacio para los dos bolsos y llega a tiempo.',
    ],
  ),
  because: studyPattern('u08_l04', 'reason'),
  frontReason: studyPattern('u08_l04', 'front-reason'),
  so: pattern('result', 'Dar un resultado con so', 'causa + so + resultado', [
    'The elevator is out of service, so take the ramp.',
    'El elevador está fuera de servicio, así que toma la rampa.',
  ]),
  purpose: pattern('purpose', 'Indicar el objetivo de una acción', 'to + verbo base (propósito)', [
    'Use the ramp to reach the entrance.',
    'Usa la rampa para llegar a la entrada.',
  ]),
  directions: studyPattern('u08_l02', 'route'),
  update: pattern(
    'route-update',
    'Avisar el cambio y la nueva hora de llegada',
    'We’ll arrive at… / At…, we’ll arrive.',
    [
      'We’ll take the bus because the elevator is out of service. We’ll arrive at eleven twenty.',
      'Tomaremos el autobús porque el elevador no funciona. Llegaremos a las once y veinte.',
    ],
  ),
  imperatives: grammar('grammar.imperatives'),
  wouldLike: grammar('grammar.would_like'),
  politeRequest: studyPattern('u08_l01', 'request'),
  interest: pattern(
    'volunteer-interest',
    'Expresar interés en una acción',
    'I would like to / I’d like to + verbo base',
    [
      'I’d like to volunteer because I like to help people.',
      'Me gustaría colaborar como voluntario porque me gusta ayudar a la gente.',
    ],
  ),
  availability: pattern(
    'availability',
    'Indicar día y horario disponible',
    'I’m available on… from… to…',
    ['I’m available on Friday from two to four.', 'Estoy disponible el viernes de dos a cuatro.'],
  ),
  past: studyPattern('u07_l04', 'dated'),
  pastRegular: grammar('grammar.past_regular'),
  shiftQuestion: pattern(
    'shift-question',
    'Preguntar por el turno',
    'What time does the shift start / end?',
    ['What time does the shift start?', '¿A qué hora empieza el turno?'],
  ),
} satisfies Record<string, Ref>;

const vocabulary = new Map<string, TravelVocabulary>();
function word(en: string, es: string, example: Example, id?: string): Ref {
  const reference = {
    id:
      id ??
      `lex.hong-kong.${en
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/-$/, '')}`,
    form: en,
  };
  if (!id || id.startsWith('published.')) {
    hongKongFormalDefinitions.push({
      id: reference.id,
      kind: 'lexical',
      labelEs: id?.startsWith('published.new-york.card-1.word-') ? en : es,
      forms: [en],
      examples: [line(...example)],
    });
  }
  vocabulary.set(en, {
    term: en,
    meaning: es,
    kind: 'Inglés',
    explanation: es,
    example: line(...example),
    teaches: [reference],
  });
  return reference;
}

const w = {
  mtr: word('MTR', 'metro de Hong Kong', ['Take the MTR to Central.', 'Toma el metro a Central.']),
  ferry: word('ferry', 'ferry o transbordador', [
    'The Star Ferry crosses the harbor.',
    'El Star Ferry cruza el puerto.',
  ]),
  taxi: word(
    'taxi',
    'taxi',
    ['A taxi can carry two bags.', 'Un taxi puede llevar dos bolsos.'],
    'lex.u08_l03_v06',
  ),
  kowloon: word('Kowloon', 'zona de partida al norte del puerto Victoria', [
    'We’re in Kowloon.',
    'Estamos en Kowloon.',
  ]),
  central: word('Central', 'distrito de destino en la isla de Hong Kong', [
    'We’re going to Central.',
    'Vamos a Central.',
  ]),
  subway: word('subway', 'metro', ['The MTR is a subway.', 'El MTR es un metro.']),
  fare: word('fare', 'precio del viaje', ['How much is the fare?', '¿Cuánto cuesta el viaje?']),
  hkd: word('Hong Kong dollars', 'dólares de Hong Kong (HKD)', [
    'It costs eight Hong Kong dollars.',
    'Cuesta ocho dólares de Hong Kong.',
  ]),
  minutes: word('minutes', 'minutos', ['It takes fifteen minutes.', 'Tarda quince minutos.']),
  kilometers: word('kilometers', 'kilómetros', ['It’s three kilometers.', 'Son tres kilómetros.']),
  luggage: word('luggage', 'equipaje. Di one bag o two bags para contar las piezas.', [
    'How much luggage do you have?',
    '¿Cuánto equipaje tienes?',
  ]),
  bag: word('bag', 'bolso o bolsa', ['I have one bag.', 'Tengo un bolso.'], 'lex.u06_l03_v02'),
  stepFree: word('step-free access', 'acceso sin escalones durante todo el recorrido', [
    'I need step-free access the whole way.',
    'Necesito acceso sin escalones en todo el recorrido.',
  ]),
  accessible: word(
    'accessible',
    'accesible. Aquí, una ruta que satisface el requisito de acceso indicado.',
    ['Which entrance is accessible?', '¿Cuál entrada es accesible?'],
  ),
  elevator: word(
    'elevator',
    'elevador',
    ['Take the elevator to the exit.', 'Toma el elevador para llegar a la salida.'],
    'published.new-york.card-1.word-1',
  ),
  outOfService: word(
    'out of service',
    'fuera de servicio',
    ['The elevator is out of service.', 'El elevador está fuera de servicio.'],
    'published.new-york.card-1.word-2',
  ),
  ramp: word(
    'ramp',
    'rampa',
    ['Use the ramp to reach the entrance.', 'Usa la rampa para llegar a la entrada.'],
    'published.new-york.card-1.word-3',
  ),
  entrance: word(
    'entrance',
    'entrada',
    ['Meet me at the entrance.', 'Nos vemos en la entrada.'],
    'lex.home.entrance',
  ),
  northEntrance: word('North Entrance', 'entrada norte', [
    'The sign says North Entrance.',
    'El letrero indica «Entrada norte».',
  ]),
  southEntrance: word('South Entrance', 'entrada sur', [
    'The sign says South Entrance.',
    'El letrero indica «Entrada sur».',
  ]),
  transfer: word('transfer', 'hacer un transbordo', [
    'Transfer to the subway at the station.',
    'Haz transbordo al metro en la estación.',
  ]),
  take: word('take', 'usar un medio de transporte o seguir un camino', [
    'Take the marked path.',
    'Sigue el sendero marcado.',
  ]),
  fast: word('fast', 'rápido', ['The train is fast.', 'El tren es rápido.'], 'lex.u08_l03_v02'),
  cheap: word(
    'cheap',
    'barato o económico',
    ['This ticket is cheap.', 'Este boleto es barato.'],
    'lex.u08_l03_v01',
  ),
  short: word('short', 'corto (distancia)', ['It’s a short walk.', 'Es una caminata corta.']),
  slower: word(
    'slower',
    'más lento',
    ['The bus is slower than the train.', 'El autobús es más lento que el tren.'],
    'form.u08_l03.3',
  ),
  cheaper: word(
    'cheaper',
    'más barato',
    ['The bus is cheaper than the train.', 'El autobús es más barato que el tren.'],
    'form.u08_l03.1',
  ),
  faster: word(
    'faster',
    'más rápido',
    ['The train is faster than the bus.', 'El tren es más rápido que el autobús.'],
    'form.u08_l03.2',
  ),
  moreAccessible: word('more accessible', 'más accesible', [
    'The upper path is more accessible than the stairs.',
    'El sendero de arriba es más accesible que la escalera.',
  ]),
  moreExpensive: word('more expensive', 'más caro', [
    'The train is more expensive than the bus.',
    'El tren es más caro que el autobús.',
  ]),
  better: word('better', 'mejor', [
    'The bus is better for a small budget.',
    'El autobús conviene más si el presupuesto es bajo.',
  ]),
  than: word(
    'than',
    'que (al comparar)',
    ['This route is faster than that one.', 'Esta ruta es más rápida que aquella.'],
    'lex.u08_l03_v04',
  ),
  fastest: word('fastest', 'más rápido de todas las opciones', [
    'The train is the fastest route.',
    'El tren es la ruta más rápida.',
  ]),
  shortest: word('shortest', 'más corto de todas las opciones', [
    'The bus takes the shortest route.',
    'El autobús toma la ruta más corta.',
  ]),
  cheapest: word('cheapest', 'más barato de todas las opciones', [
    'The bus is the cheapest option.',
    'El autobús es la opción más barata.',
  ]),
  convenient: word('most convenient', 'más conveniente de todas las opciones', [
    'The shuttle is the most convenient option for Kim.',
    'El transporte directo es la opción más conveniente para Kim.',
  ]),
  too: word('too', 'demasiado, cuando se rebasa un límite', [
    'This route is too far.',
    'Esta ruta queda demasiado lejos.',
  ]),
  enough: word('enough', 'suficiente', ['We have enough time.', 'Tenemos suficiente tiempo.']),
  budget: word('budget', 'presupuesto', [
    'Our budget is twenty Hong Kong dollars.',
    'Nuestro presupuesto es de veinte dólares de Hong Kong.',
  ]),
  deadline: word('deadline', 'hora límite', [
    'The arrival deadline is noon.',
    'La hora límite de llegada es el mediodía.',
  ]),
  onTime: word('on time', 'a tiempo', [
    'We need to arrive on time.',
    'Tenemos que llegar a tiempo.',
  ]),
  restriction: word('restriction', 'restricción o límite', [
    'There is a luggage restriction.',
    'Hay una restricción de equipaje.',
  ]),
  left: word(
    'left',
    'a la izquierda',
    ['Turn left at the corner.', 'Gira a la izquierda en la esquina.'],
    'lex.u08_l02_v02',
  ),
  right: word(
    'right',
    'a la derecha',
    ['Turn right at the corner.', 'Gira a la derecha en la esquina.'],
    'lex.u08_l02_v03',
  ),
  turn: word(
    'turn',
    'girar o dar vuelta',
    ['Turn right.', 'Gira a la derecha.'],
    'lex.u08_l02_v01',
  ),
  straight: word(
    'go straight',
    'seguir derecho',
    ['Go straight.', 'Sigue derecho.'],
    'lex.u08_l02_v04',
  ),
  corner: word(
    'corner',
    'esquina',
    ['Turn at the corner.', 'Gira en la esquina.'],
    'lex.u08_l02_v06',
  ),
  then: word(
    'then',
    'luego',
    ['Go straight. Then turn right.', 'Sigue derecho. Luego gira a la derecha.'],
    'form.u08_l02.2',
  ),
  ticketBooth: word('ticket booth', 'taquilla', [
    'The ticket booth is next to the gate.',
    'La taquilla está junto al acceso.',
  ]),
  waterfrontPath: word('waterfront path', 'sendero junto al agua', [
    'Follow the waterfront path.',
    'Sigue el sendero junto al agua.',
  ]),
  crosswalk: word('crosswalk', 'paso peatonal', [
    'The crosswalk is next to the ramp.',
    'El paso peatonal está junto a la rampa.',
  ]),
  markedCrosswalk: word('marked crosswalk', 'paso peatonal señalizado', [
    'Cross at the marked crosswalk.',
    'Cruza por el paso peatonal señalizado.',
  ]),
  cross: word('cross', 'cruzar', ['Cross at the corner.', 'Cruza en la esquina.']),
  follow: word('follow', 'seguir', ['Follow the signs.', 'Sigue los letreros.']),
  because: word(
    'because',
    'porque',
    [
      'Take the ramp because the elevator is out of service.',
      'Toma la rampa porque el elevador está fuera de servicio.',
    ],
    'lex.u08_l04_v04',
  ),
  so: word('so', 'así que, para introducir un resultado', [
    'The stairs are closed, so use the ramp.',
    'La escalera está cerrada, así que usa la rampa.',
  ]),
  arrive: word(
    'arrive',
    'llegar',
    ['We’ll arrive at ten thirty.', 'Llegaremos a las diez y media.'],
    'lex.u06_l04_v03',
  ),
  shift: word('shift', 'turno de trabajo o de voluntariado', [
    'What time does the shift end?',
    '¿A qué hora termina el turno?',
  ]),
  volunteer: word('volunteer', 'colaborar de manera voluntaria', [
    'I’d like to volunteer.',
    'Me gustaría colaborar de manera voluntaria.',
  ]),
  experience: word(
    'experience',
    'experiencia',
    ['Tell us about your experience.', 'Cuéntanos sobre tu experiencia.'],
    'lex.u08_l04_v05',
  ),
  available: word(
    'available',
    'disponible',
    ['I’m available in the afternoon.', 'Estoy disponible por la tarde.'],
    'lex.u08_l04_v07',
  ),
  team: word(
    'team',
    'equipo',
    ['I helped the team last week.', 'Ayudé al equipo la semana pasada.'],
    'lex.u08_l04_v02',
  ),
  job: word(
    'job',
    'trabajo o empleo',
    ['I’d like this job.', 'Me gustaría este trabajo.'],
    'lex.u08_l04_v01',
  ),
  help: word(
    'help',
    'ayudar',
    ['I help visitors at the desk.', 'Ayudo a los visitantes en la mesa de recepción.'],
    'lex.u03_l03_v01',
  ),
  helped: word('helped', 'ayudé o ayudó', [
    'Yesterday I helped a visitor.',
    'Ayer ayudé a un visitante.',
  ]),
  visitor: word('visitor', 'visitante', [
    'A visitor asks a question.',
    'Un visitante hace una pregunta.',
  ]),
  visitors: word('visitors', 'visitantes', [
    'Welcome the visitors.',
    'Dales la bienvenida a los visitantes.',
  ]),
  books: word('books', 'libros', ['Sort the books by color.', 'Clasifica los libros por color.']),
  sort: word('sort', 'ordenar o clasificar', [
    'We sort books at the library.',
    'Ordenamos libros en la biblioteca.',
  ]),
  sorted: word('sorted', 'ordené u ordenó', [
    'I sorted books last week.',
    'Ordené libros la semana pasada.',
  ]),
  greetingDesk: word('greeting desk', 'mesa de recepción', [
    'Help visitors at the greeting desk.',
    'Ayuda a los visitantes en la mesa de recepción.',
  ]),
  bookTable: word('book table', 'mesa de libros', [
    'Sort books at the book table.',
    'Ordena los libros en la mesa de libros.',
  ]),
  library: word(
    'library',
    'biblioteca',
    ['I helped at the library.', 'Ayudé en la biblioteca.'],
    'published.chile.card-1.word-4',
  ),
  saturday: word('Saturday', 'sábado', ['The shift is on Saturday.', 'El turno es el sábado.']),
  sunday: word('Sunday', 'domingo', ['The shift is on Sunday.', 'El turno es el domingo.']),
  wouldLike: word(
    'would like',
    'quisiera o me gustaría',
    ['I would like a ticket.', 'Quisiera un boleto.'],
    'lex.u08_l01_v01',
  ),
  lastWeek: word('last week', 'la semana pasada', [
    'Last week I helped a visitor.',
    'La semana pasada ayudé a un visitante.',
  ]),
  yesterday: word(
    'yesterday',
    'ayer',
    ['Yesterday I sorted books.', 'Ayer ordené libros.'],
    'lex.u04_l01_v01',
  ),
};

const supportingForms: [form: string, sense: string, existingId?: string][] = [
  ['a', 'un o una', 'form.u01_l02.4'],
  ['and', 'y', 'form.u01_l03.3'],
  ['are', 'son o están', 'form.u01_l03.6'],
  ['at', 'a o en un punto u hora', 'form.u08_l02.3'],
  ['can', 'poder', 'form.u03_l03.1'],
  ['do', 'auxiliar de pregunta con I, you, we y they', 'form.u03_l01.1'],
  ['does', 'auxiliar de pregunta con he, she e it', 'form.u03_l01.2'],
  ["doesn't", 'does not en forma corta', 'form.u03_l02.4'],
  ['for', 'para alguien', 'form.u06_l03.8'],
  ['I', 'yo', 'lex.u01_l01_v04'],
  ["I'll", 'I will en forma corta', 'form.u06_l03.2'],
  ['in', 'en', 'form.u02_l01.1'],
  ['is', 'es o está', 'form.u01_l03.5'],
  ['it', 'pronombre para algo ya identificado', 'form.u01_l03.1'],
  ["it's", 'it is en forma corta', 'form.u01_l03.7'],
  ['now', 'ahora', 'lex.u05_l01_v01'],
  ['not', 'no', 'form.u01_l04.4'],
  ['on', 'en o sobre', 'lex.u08_l02_v08'],
  ['option', 'opción', 'lex.u08_l03_v07'],
  ['photo', 'foto', 'lex.u07_l04_v04'],
  ['she', 'ella', 'form.u01_l02.2'],
  ['slow', 'lento', 'lex.u08_l03_v03'],
  ['start', 'empezar', 'lex.u02_l04_v02'],
  ['the', 'el, la, los o las', 'form.u02_l03.1'],
  ['this', 'este o esta', 'form.u06_l04.4'],
  ['to', 'a o hacia', 'form.u04_l03.5'],
  ['trip', 'viaje', 'lex.u06_l04_v01'],
  ['we', 'nosotros o nosotras', 'form.u06_l01.2'],
  ['travel', 'viajar', 'lex.u06_l01_v02'],
  ['your', 'tu o su', 'form.u01_l04.5'],
  ['which', 'cuál o cuáles'],
  ['go', 'ir', 'lex.u04_l03_v01'],
  ['what', 'qué o cuál', 'lex.u01_l04_v02'],
  ['when', 'cuándo', 'lex.u06_l02_v01'],
  ['will', 'auxiliar para indicar un plan futuro', 'form.u06_l03.1'],
  ['you', 'tú o usted', 'lex.u01_l01_v05'],
  ['a.m.', 'antes del mediodía', 'lex.time.a-m'],
  ['p.m.', 'después del mediodía', 'lex.time.p-m'],
  ['noon', 'mediodía', 'lex.time.noon'],
  ['afternoon', 'tarde', 'lex.scheduling.afternoon'],
  ['free', 'libre de otros compromisos', 'lex.scheduling.free'],
  ['from', 'desde, en un intervalo de tiempo', 'lex.scheduling.from'],
  ['have', 'tener', 'lex.scheduling.have'],
  ['need', 'necesitar', 'lex.quantity.need'],
  ['needs', 'necesita', 'lex.quantity.need'],
  ['morning', 'mañana', 'lex.scheduling.morning'],
  ['all', 'todos o todas'],
  ['arrives', 'llega'],
  ['bags', 'bolsos o bolsas', 'lex.scheduling.bags'],
  ['best', 'mejor de todas las opciones'],
  ['both', 'ambos o ambas'],
  ['but', 'pero', 'lex.miami.but'],
  ['by', 'a más tardar, al indicar una hora límite'],
  ['community', 'comunidad; comunitario', 'lex.scheduling.community'],
  ['community exchange', 'intercambio comunitario'],
  ['cost', 'precio del viaje'],
  ['costs', 'cuesta en dinero'],
  ['east entrance', 'entrada este'],
  ['event', 'evento'],
  ['expensive', 'caro'],
  ["ferry's", 'ferry is en forma corta'],
  ['get to', 'llegar a'],
  ['greet', 'recibir o saludar'],
  ['greeted', 'recibí o saludé'],
  ['has', 'tiene'],
  ['HKD', 'dólares de Hong Kong'],
  ["I'd like", 'I would like en forma corta', 'form.u08_l01.2'],
  ['information', 'información'],
  ['last month', 'el mes pasado'],
  ["let's", 'hagamos una acción juntos', 'lex.miami.suggest'],
  ['matters most', 'importa más'],
  ['month', 'mes'],
  ["MTR's", 'MTR is en forma corta'],
  ['or', 'o', 'lex.scheduling.or'],
  ['pier', 'muelle'],
  ['practice profile', 'ficha del personaje de práctica'],
  ['reach', 'llegar a'],
  ['recommend', 'recomendar'],
  ['room', 'espacio disponible'],
  ['route', 'trayecto'],
  ['routes', 'trayectos'],
  ['shifts', 'turnos'],
  ['spend', 'gastar'],
  ['Star Ferry', 'servicio de ferry del puerto Victoria'],
  ['step-free', 'sin escalones'],
  ['suggest', 'sugerir'],
  ['takes', 'tarda, al indicar una duración'],
  ['taking', 'tomar o usando, según la construcción'],
  ["taxi's", 'taxi is en forma corta'],
  ['time', 'hora o tiempo', 'lex.scheduling.time'],
  ['up to', 'hasta un límite'],
  ['use', 'usar'],
  ['welcome', 'dar la bienvenida'],
  ["we'll", 'we will en forma corta', 'lex.scheduling.well'],
  ['west entrance', 'entrada oeste'],
];
for (const [en, es, id] of supportingForms) word(en, es, [en, es], id);
const supportingIds = new Set(supportingForms.flatMap(([, , id]) => (id ? [id] : [])));
for (const definition of [
  ...cartagenaLearningDefinitions,
  ...cuscoDefinitions,
  ...lisbonDefinitions,
  ...miamiFormalDefinitions,
]) {
  if (supportingIds.delete(definition.id)) hongKongFormalDefinitions.push(definition);
}
const supportingTerms = new Set(supportingForms.map(([en]) => en));

function supportingReference(term: string): Ref {
  const reference = vocabulary.get(term)?.teaches?.[0];
  if (!reference) throw new Error(`Missing Hong Kong form / Falta la forma de Hong Kong: ${term}`);
  return reference;
}

export function hkReferences(...entries: (Ref | undefined)[]): Ref[] {
  return [
    ...new Map(
      entries.flatMap((ref) => (ref ? [[`${ref.id}:${ref.form ?? ''}`, ref] as const] : [])),
    ).values(),
  ];
}

export function hkTerms(...keys: (keyof typeof w)[]): Ref[] {
  return keys.map((key) => w[key]);
}

export function hkWordsFor(texts: readonly string[]): TravelVocabulary[] {
  const tokenize = (text: string) =>
    ` ${
      text
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .match(/\b[ap]\.\s*m\.|[a-z]+(?:'[a-z]+)*/g)
        ?.map((token) => token.replace(/\s/g, ''))
        .join(' ') ?? ''
    } `;
  const lines = texts.map(tokenize);
  return [...vocabulary.values()].filter(({ term }) =>
    term === 'free'
      ? texts.some((entry) => /(?<!step-)\bfree\b/i.test(entry))
      : lines.some((entry) => entry.includes(tokenize(term))),
  );
}

const numericForms = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 30, 40, 50, 60,
];
const numberTerms = travelNumberWords
  .filter(([number]) => numericForms.includes(number))
  .map(([number, en, es]) => {
    const id = numberLearningId(number);
    hongKongFormalDefinitions.push({
      id,
      kind: 'lexical',
      labelEs: es,
      forms: [en],
      examples: [line(en, es)],
    });
    return word(en, es, [en, es], id);
  });

function instruction(
  id: string,
  topic: keyof typeof hkLessonIds,
  title: string,
  text: string,
  terms: Ref[],
  examples: Example[],
  ...rules: Ref[]
): Teach {
  const references = hkReferences(
    ...rules,
    ...hkWordsFor(examples.map(([en]) => en)).flatMap(({ term, teaches }) =>
      supportingTerms.has(term) ? (teaches ?? []) : [],
    ),
  );
  return {
    id: `hong-kong-teach-${id}`,
    type: 'teach',
    title,
    text,
    vocabularyTerms: terms.map(({ form }) => form!),
    examples: examples.map((example) => line(...example)),
    instruction: {
      lessonId: hkLessonIds[topic],
      stage: references.length ? 'both' : 'vocabulary',
      references,
    },
  };
}

export function hkVocabulary(steps: readonly TravelStep[]): TravelVocabulary[] {
  const terms = new Set(
    steps.flatMap((step) => (step.type === 'teach' ? (step.vocabularyTerms ?? []) : [])),
  );
  return [...terms].map((term) => {
    const entry = vocabulary.get(term);
    if (!entry) throw new Error(`Missing Hong Kong term / Falta el término de Hong Kong: ${term}`);
    return entry;
  });
}

function access(topic: 'arrival' | 'compare' | 'rank' | 'change') {
  return instruction(
    `${topic}-access`,
    topic,
    'El acceso durante todo el trayecto',
    'Step-free access significa que se puede completar todo el trayecto sin usar escalones. Una rampa en un lugar no asegura el acceso de principio a fin. Comprueba los accesos de partida y llegada en la tarjeta. El equipaje se cuenta en bolsos o maletas.',
    [
      ...hkTerms(
        'luggage',
        'bag',
        'stepFree',
        'accessible',
        'entrance',
        'elevator',
        'ramp',
        'northEntrance',
        'southEntrance',
      ),
      w.mtr,
      w.ferry,
      w.taxi,
      ...(topic === 'compare' ? hkTerms('kowloon', 'central') : []),
    ],
    [
      [
        'Does this route have step-free access the whole way?',
        '¿Este trayecto tiene acceso sin escalones de principio a fin?',
      ],
      [
        'This entrance is accessible. It has a ramp and there are no stairs on the route.',
        'Esta entrada es accesible. Tiene una rampa y no hay escalones en el trayecto.',
      ],
      [
        'I have two bags, and I need step-free access.',
        'Tengo dos bolsos y necesito acceso sin escalones.',
      ],
      [
        'Both routes to Central are step-free. Sam needs a route with no stairs.',
        'Ambas rutas a Central son sin escalones. Sam necesita un trayecto sin escaleras.',
      ],
      ['Which entrance is accessible?', '¿Cuál entrada es accesible?'],
    ],
    hkForms.needs,
  );
}

const numbersByTopic: Record<Exclude<keyof typeof hkLessonIds, 'interview'>, readonly string[]> = {
  arrival: ['one', 'two', 'ten', 'eighteen', 'twenty', 'sixty'],
  compare: [
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'eighteen',
    'nineteen',
    'twenty',
    'forty',
    'fifty',
  ],
  rank: ['one', 'two', 'three', 'five', 'eight', 'nine', 'ten', 'fifteen', 'twenty', 'sixty'],
  change: ['two', 'five', 'nine', 'ten', 'eleven', 'twenty', 'thirty'],
};

function cost(topic: 'arrival' | 'compare' | 'rank' | 'change') {
  return instruction(
    `${topic}-cost`,
    topic,
    'Precio, duración y hora de llegada',
    'En las tarjetas, HKD significa Hong Kong dollars. Costs indica un precio, takes indica la duración, y arrives at da la hora de llegada. By marca el plazo: se permite llegar a esa hora o antes. Los precios, tiempos y condiciones del ejercicio son ficticios.',
    [
      ...hkTerms('fare', 'hkd', 'minutes', 'kilometers', 'budget', 'deadline', 'onTime', 'arrive'),
      ...numberTerms.filter(({ form }) => numbersByTopic[topic].includes(form!)),
      ...(topic === 'change' ? [supportingReference('noon')] : []),
    ],
    [
      [
        'The bus costs eight Hong Kong dollars. It takes fifteen minutes.',
        'El autobús cuesta ocho dólares de Hong Kong. Tarda quince minutos.',
      ],
      [
        'A fare of sixty Hong Kong dollars. A ride of twenty minutes.',
        'Un precio de sesenta dólares de Hong Kong. Un viaje de veinte minutos.',
      ],
      [
        'It’s ten a.m. The ride takes twenty minutes. We’ll arrive at ten twenty.',
        'Son las diez de la mañana. El trayecto tarda veinte minutos. Llegaremos a las diez y veinte.',
      ],
      [
        'I need to arrive by ten twenty-five.',
        'Tengo que llegar a más tardar a las diez y veinticinco.',
      ],
      [
        'Ten twenty-two. Ten twenty-five. Ten thirty.',
        'Diez y veintidós. Diez y veinticinco. Diez y media.',
      ],
      [
        'Fare: HKD 8. Duration: fifteen minutes.',
        'Precio: ocho dólares de Hong Kong. Duración: quince minutos.',
      ],
      [
        'In the morning, all routes start at ten. The last bus arrives at eleven.',
        'Por la mañana, todas las rutas empiezan a las diez. El último autobús llega a las once.',
      ],
    ],
    hkForms.costTime,
  );
}

export const hkTeaching = {
  arrival: [
    instruction(
      'arrival-places',
      'arrival',
      'Del lado de Kowloon a Central',
      'El grupo parte de Kowloon, al norte del puerto Victoria, rumbo a Central en la isla de Hong Kong. El MTR es el metro. El Star Ferry cruza el puerto. También pueden ir en taxi. Escucha los nombres para reconocerlos en las tarjetas.',
      hkTerms('kowloon', 'central', 'mtr', 'subway', 'ferry', 'taxi'),
      [
        [
          'We’re in Kowloon. We can take the MTR, the Star Ferry, or a taxi to Central.',
          'Estamos en Kowloon. Podemos tomar el metro, el Star Ferry o un taxi a Central.',
        ],
      ],
    ),
    access('arrival'),
    cost('arrival'),
    instruction(
      'arrival-questions',
      'arrival',
      'Pregunta antes de recomendar',
      'Pregunta qué necesita cada persona. Cost es el precio del viaje. Do you need…? consulta un requisito. How much pregunta por el precio o una cantidad de equipaje. How many bags pregunta cuántos bolsos hay. What time do you need to arrive? consulta el plazo. Escucha la respuesta antes de elegir.',
      hkTerms('budget', 'deadline', 'luggage', 'bag', 'stepFree'),
      [
        [
          'What matters most to you: time, cost, or step-free access?',
          '¿Qué te importa más: el tiempo, el costo o el acceso sin escalones?',
        ],
        [
          'What’s your budget? Do you need to travel without using stairs?',
          '¿Cuál es tu presupuesto? ¿Necesitas viajar sin usar escaleras?',
        ],
        ['What time do you need to arrive?', '¿A qué hora tienes que llegar?'],
        [
          'How many bags do you have? Do you need step-free access?',
          '¿Cuántos bolsos llevas? ¿Necesitas acceso sin escalones?',
        ],
        ['What do you need for the trip?', '¿Qué necesitas para el viaje?'],
      ],
      hkForms.needs,
    ),
  ],
  compare: [
    cost('compare'),
    access('compare'),
    instruction(
      'compare-short',
      'compare',
      'Faster than y cheaper than',
      'Con muchos adjetivos cortos agrega -er: fast → faster, slow → slower, cheap → cheaper. Usa than antes de mencionar el otro medio de transporte. Escucha el énfasis en FASTer y CHEAPer. Is puede contraerse: The bus is… o The bus’s…',
      hkTerms('fast', 'cheap', 'faster', 'slower', 'cheaper', 'than'),
      [
        ['The train is faster than the bus.', 'El tren es más rápido que el autobús.'],
        ['The bus is cheaper than the train.', 'El autobús es más barato que el tren.'],
        ['The bus is slower than the train.', 'El autobús es más lento que el tren.'],
        ['Is the bus cheaper than the train?', '¿El autobús es más barato que el tren?'],
        [
          'The MTR’s open. The ferry’s near the pier. The taxi’s here.',
          'El metro está abierto. El ferry está cerca del muelle. El taxi está aquí.',
        ],
        ['The Star Ferry goes to Central.', 'El Star Ferry va a Central.'],
      ],
      hkForms.compare,
      hkForms.comparativeEr,
    ),
    instruction(
      'compare-long',
      'compare',
      'More accessible y better',
      'Con adjetivos largos como expensive y accessible, pon more antes del adjetivo. Con good, usa better. Than enlaza las dos opciones. Usa cheaper sin more. Al cambiar el orden de las opciones, cambia la dirección de la comparación.',
      hkTerms('moreAccessible', 'moreExpensive', 'better', 'than'),
      [
        [
          'The north path is more accessible than the stairs.',
          'El sendero del norte es más accesible que la escalera.',
        ],
        ['The train is more expensive than the bus.', 'El tren es más caro que el autobús.'],
        [
          'The bus is better than the train for a small budget.',
          'El autobús conviene más que el tren si el presupuesto es bajo.',
        ],
      ],
      hkForms.comparativeMore,
      hkForms.better,
    ),
  ],
  rank: [
    cost('rank'),
    access('rank'),
    instruction(
      'rank-order',
      'rank',
      'Fastest, shortest y cheapest',
      'Para destacar una opción entre varias, usa the + -est con adjetivos como fast, short y cheap. Con convenient usa the most convenient. Fastest habla de duración. Shortest habla de distancia. Cheapest habla de precio. La opción que cumple los requisitos puede ser otra.',
      hkTerms('fast', 'short', 'cheap', 'fastest', 'shortest', 'cheapest', 'convenient'),
      [
        [
          'The train is the fastest. The bus is the cheapest.',
          'El tren es el más rápido. El autobús es el más barato.',
        ],
        [
          'The path is the shortest, but it’s too steep for this group.',
          'El sendero es el más corto, pero tiene demasiada pendiente para este grupo.',
        ],
        [
          'The most convenient route meets the group’s needs.',
          'La ruta más conveniente satisface las necesidades del grupo.',
        ],
      ],
      hkForms.superlative,
    ),
    instruction(
      'rank-limits',
      'rank',
      'Too, enough y las necesidades',
      'Too antes de un adjetivo indica que se excede un límite. Enough va antes de un sustantivo (enough room) o después de un adjetivo (fast enough). Descarta las rutas que incumplen un requisito. Entre las restantes, compara la prioridad y explica dos razones.',
      hkTerms(
        'too',
        'enough',
        'budget',
        'deadline',
        'luggage',
        'restriction',
        'because',
        'help',
        'wouldLike',
      ),
      [
        [
          'The fare is too high. It costs more than we can pay.',
          'El precio es demasiado alto. Cuesta más de lo que podemos pagar.',
        ],
        [
          'The bus has enough room for two bags.',
          'Hay suficiente espacio para dos bolsos en el autobús.',
        ],
        [
          'The route is fast enough for her deadline.',
          'La ruta es lo suficientemente rápida para que ella llegue a tiempo.',
        ],
        [
          'I recommend the bus because it has room for both bags and it arrives on time.',
          'Recomiendo el autobús porque tiene espacio para los dos bolsos y llega a tiempo.',
        ],
      ],
      hkForms.threshold,
      hkForms.because,
      hkForms.routeRecommendation,
    ),
    instruction(
      'rank-explain',
      'rank',
      'Recomienda una opción',
      'I recommend presenta una recomendación. Empieza por aclarar a quién vas a ayudar. Usa dos datos para explicar por qué una opción le conviene y señala los límites que otra no cumple. The taxi’s equivale a The taxi is.',
      [],
      [
        [
          'I’ll help Kim. I would like to help her. Let’s check the options.',
          'Ayudaré a Kim. Me gustaría ayudarla. Revisemos las opciones.',
        ],
        [
          'She can spend up to twenty dollars. The train is too expensive, but the shuttle is fast enough.',
          'Puede gastar hasta veinte dólares. El tren es demasiado caro, pero el transporte directo es lo suficientemente rápido.',
        ],
        [
          'The train is slow and does not have enough room. The shuttle doesn’t need to stop again.',
          'El tren es lento y no tiene suficiente espacio. El transporte directo no necesita detenerse otra vez.',
        ],
        [
          'I recommend the shuttle. It’s the best option for her.',
          'Recomiendo el transporte directo. Es la mejor opción para ella.',
        ],
        [
          'The ferry’s an option, but these routes start at the same time. The Star Ferry leaves from the pier.',
          'El ferry es una opción, pero estos trayectos empiezan a la misma hora. El Star Ferry sale del muelle.',
        ],
      ],
      hkForms.because,
      supportingReference("taxi's"),
    ),
  ],
  change: [
    access('change'),
    cost('change'),
    instruction(
      'change-notice',
      'change',
      'Qué dice el aviso',
      'Out of service significa que algo quedó temporalmente fuera de servicio. Transfer significa hacer un transbordo. Busca el equipo, la entrada y el momento del aviso. Después verifica un trayecto completo con las condiciones nuevas.',
      hkTerms('elevator', 'outOfService', 'transfer', 'restriction'),
      [
        [
          'The elevator at the east entrance is out of service.',
          'El elevador de la entrada este está fuera de servicio.',
        ],
        [
          'The west entrance is still open. You can transfer to the bus there.',
          'La entrada oeste sigue abierta. Allí puedes hacer transbordo al autobús.',
        ],
      ],
    ),
    instruction(
      'change-directions',
      'change',
      'Dos pasos para llegar',
      'En una indicación, empieza con un verbo en su forma base. Usa left o right para la dirección y at para identificar el punto de referencia. Then indica el siguiente paso. Con to + verbo base dices el objetivo de una acción.',
      hkTerms(
        'left',
        'right',
        'turn',
        'straight',
        'corner',
        'then',
        'ticketBooth',
        'waterfrontPath',
        'crosswalk',
        'markedCrosswalk',
        'cross',
        'take',
        'follow',
        'ramp',
      ),
      [
        [
          'Go straight to reach the bus stop. Then turn right at the corner.',
          'Sigue derecho para llegar a la parada de autobús. Luego gira a la derecha en la esquina.',
        ],
        [
          'Cross at the marked crosswalk. Then follow the signs to the entrance.',
          'Cruza por el paso peatonal señalizado. Luego sigue los letreros hasta la entrada.',
        ],
        [
          'Turn left at the ticket booth to reach the train platform.',
          'Gira a la izquierda en la taquilla para llegar al andén.',
        ],
        ['Take the ramp to reach the entrance.', 'Usa la rampa para llegar a la entrada.'],
        [
          'I suggest taking the bus. Let’s take it to the pier.',
          'Sugiero tomar el autobús. Tomémoslo para ir al muelle.',
        ],
        [
          'To get to the pier, use the east path. We can see the Star Ferry from there.',
          'Para llegar al muelle, usa el camino del este. Desde allí podemos ver el Star Ferry.',
        ],
      ],
      hkForms.directions,
      hkForms.imperatives,
      hkForms.purpose,
    ),
    instruction(
      'change-update',
      'change',
      'Causa, resultado y nueva hora',
      'Because presenta la causa. So presenta lo que pasa por esa causa. En un aviso breve indica el cambio, el motivo y la nueva hora de llegada. Usa at con la hora anunciada. Puedes colocar la hora al principio o al final.',
      hkTerms('because', 'so', 'arrive', 'onTime', 'outOfService'),
      [
        [
          'Take the bus because the elevator is out of service.',
          'Toma el autobús porque el elevador está fuera de servicio.',
        ],
        [
          'The elevator is out of service, so take the bus.',
          'El elevador está fuera de servicio, así que toma el autobús.',
        ],
        [
          'We’ll take the bus because the elevator is out of service. We’ll arrive at eleven twenty.',
          'Tomaremos el autobús porque el elevador está fuera de servicio. Llegaremos a las once y veinte.',
        ],
        [
          'At eleven twenty, we’ll arrive at the entrance.',
          'A las once y veinte llegaremos a la entrada.',
        ],
        [
          'The bus now arrives at eleven twenty. We will use the other entrance.',
          'Ahora el autobús llega a las once y veinte. Usaremos la otra entrada.',
        ],
      ],
      hkForms.because,
      hkForms.frontReason,
      hkForms.so,
      hkForms.update,
    ),
  ],
  interview: [
    instruction(
      'interview-duties',
      'interview',
      'Qué pide el turno',
      'Un shift es un turno. Al leer una ficha, identifica la actividad, la tarea y el horario. On precede al día. From… to… indica las dos horas del turno y or separa dos horarios posibles. Pregunta por la hora antes de comprometerte con un turno.',
      hkTerms(
        'shift',
        'volunteer',
        'job',
        'team',
        'help',
        'visitor',
        'visitors',
        'sort',
        'books',
        'greetingDesk',
        'bookTable',
        'saturday',
        'sunday',
        'available',
      ),
      [
        [
          'Volunteers welcome visitors at the art table on Friday from two to four.',
          'Los voluntarios reciben a los visitantes en la mesa de arte el viernes de dos a cuatro.',
        ],
        [
          'I’m available on Friday from two to four.',
          'Estoy disponible el viernes de dos a cuatro.',
        ],
        [
          'What time does the shift start? What time does it end?',
          '¿A qué hora empieza el turno? ¿A qué hora termina?',
        ],
        [
          'Community exchange information: greet visitors and help with books. Shifts start at ten a.m., noon, and two p.m.',
          'Información del intercambio comunitario: recibe a los visitantes y ayuda con los libros. Los turnos empiezan a las diez de la mañana, al mediodía y a las dos de la tarde.',
        ],
        [
          'The practice profile is for a fictional volunteer. I’m free in the afternoon. I can help at four forty.',
          'La ficha de práctica es de un personaje ficticio. Estoy libre por la tarde. Puedo ayudar a las cuatro y cuarenta.',
        ],
        [
          'When does the shift start? I can help at three thirty.',
          '¿Cuándo empieza el turno? Puedo ayudar a las tres y media.',
        ],
      ],
      hkForms.availability,
      hkForms.shiftQuestion,
      supportingReference('or'),
    ),
    instruction(
      'interview-interest',
      'interview',
      'Quisiera hacer algo',
      'Ya puedes pedir algo con would like + sustantivo. Para expresar interés en hacer una tarea usa would like to + verbo base. I’d like to significa lo mismo que I would like to. Con because puedes dar tu motivo.',
      hkTerms('wouldLike', 'volunteer', 'because'),
      [
        ['I would like a name tag.', 'Quisiera una etiqueta con mi nombre.'],
        [
          'I’d like to help at the art table because I enjoy helping people.',
          'Me gustaría ayudar en la mesa de arte porque disfruto ayudar a la gente.',
        ],
        [
          'Because I like art, I would like to help the team.',
          'Como me gusta el arte, me gustaría ayudar al equipo.',
        ],
      ],
      hkForms.wouldLike,
      hkForms.politeRequest,
      hkForms.interest,
      hkForms.because,
      hkForms.frontReason,
    ),
    instruction(
      'interview-experience',
      'interview',
      'Un ejemplo de lo que hiciste',
      'Para apoyar tu motivo, cuenta una acción que ocurrió en un momento terminado. Agrega -ed a help y sort: helped y sorted. Puedes poner la expresión de tiempo al inicio o al final. Para la práctica objetiva usa la ficha del personaje. Si escribes sobre ti, describe solo experiencias reales.',
      [
        ...hkTerms('experience', 'helped', 'sorted', 'library', 'yesterday', 'lastWeek'),
        ...numberTerms.filter(({ form }) =>
          ['two', 'three', 'four', 'five', 'thirty', 'forty'].includes(form!),
        ),
      ],
      [
        ['I helped at the art table yesterday.', 'Ayer ayudé en la mesa de arte.'],
        ['Last week, I sorted books at school.', 'La semana pasada ordené libros en la escuela.'],
        [
          'I’d like to help at the art table. I’m available on Friday from two to four. Last week, I helped a visitor. What time does the shift start?',
          'Me gustaría ayudar en la mesa de arte. Estoy disponible el viernes de dos a cuatro. La semana pasada ayudé a un visitante. ¿A qué hora empieza el turno?',
        ],
        [
          'Last month, I greeted visitors at a school event. I helped with the photo table.',
          'El mes pasado recibí a los visitantes en un evento escolar. Ayudé con la mesa de fotos.',
        ],
      ],
      hkForms.past,
      hkForms.pastRegular,
      hkForms.interest,
      hkForms.availability,
      hkForms.shiftQuestion,
    ),
  ],
} satisfies Record<keyof typeof hkLessonIds, Teach[]>;
