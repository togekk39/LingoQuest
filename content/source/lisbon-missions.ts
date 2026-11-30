import type { PlanScenarioDefinition } from '@lingoquest/course-pack';
import type {
  TravelChapter,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { belemArrival, belemPlan, belemChange, belemBackups, bookClub } from './lisbon-scenarios';
import {
  forms as f,
  instruction,
  line,
  teachPlans,
  teachQuestions,
  teachNegative,
  teachPrediction,
  teachInvite,
  teachAgreement,
  teachWont,
  teachNotice,
  teachMessages,
  teachReasons,
  teachInvitations,
  teachOffers,
  teachBackups,
  vocabularyFor,
} from './lisbon-lessons';
import { p as salvadorPatterns } from './salvador-lessons';
import { activity, planTurn, read, target, write } from './lisbon-assessments';

const listen = (
  name: string,
  topic: Parameters<typeof read>[1],
  ref: Parameters<typeof read>[2],
  prompt: string,
  audio: string,
  options: string[],
  feedback: string,
  correct = 0,
) => read(name, topic, ref, prompt, options, feedback, { audio }, undefined, correct);
const speak = (name: string, ref: { id: string }, prompt: string, phrase: string): TravelStep => ({
  id: `lisbon-speak-${name}`,
  type: 'speak',
  text: prompt,
  phrase,
  speech: { selfCheck: true, allowSystemRecognition: true },
  exampleLabel: 'Modelo para comparar con tu grabación',
  learning: {
    conceptId: ref.id,
    contextId: `lisbon.oral.${name}`,
    skill: 'speaking',
    evidence: 'production',
    guided: true,
  },
});
const hello: TravelStep = {
  id: 'lisbon-arrival-postcard',
  type: 'dialogue',
  speaker: 'Inês',
  text: 'La postal de Bia cruza el Atlántico contigo, Sam y Luz. Después de Salvador, llegan a Lisboa, su primera parada en Europa. Entre azulejos azules y un tranvía amarillo, Inês los saluda en portugués, lengua que comparte Portugal con Brasil. Para planear juntos, el grupo conversa en inglés.',
  line: line(
    "Hi! I'm Inês, Bia's friend. Would you like to join us tomorrow?",
    '¡Hola! Soy Inês, amiga de Bia. ¿Les gustaría acompañarnos mañana?',
  ),
};
const recap = instruction(
  'recap',
  'u06_l01',
  'Del horario de cada día al plan de mañana',
  'Recuerda México: Do y Does preguntan por hábitos. En Salvador usaste am, is y are con acciones en curso. Para planes usarás las mismas formas de be, pero con going to y un verbo base.',
  [],
  [
    ['What time do you work?', '¿A qué hora trabajas?'],
    ['What time does Sam work?', '¿A qué hora trabaja Sam?'],
    [
      'Sam is reading now. They are reading now.',
      'Sam está leyendo ahora. Ellos están leyendo ahora.',
    ],
  ],
  [f.priorRoutine, f.priorNow, f.agreement],
);
const day = 'tomorrow';
const exchange = 'for the cultural exchange';
const original = `We're going to meet by the river ${day} at four ${exchange}.`;
const atCenter = `We're going to meet at the cultural center ${day} at four ${exchange}.`;
const atReading = `We're going to meet at the reading room ${day} at five ${exchange}.`;
const notify = (plan: string, because: string) =>
  `Hi, everyone. ${plan.slice(0, -1)} because ${because}.`;
const comparePassage =
  'Sam: free from three to six. Luz: free at four and after four, until six. Inês: free from four to five thirty. The reading room is open from five to seven.';
const offerAudio = "I'll carry the bags. Sam will check the forecast. Luz won't text the group.";
const compareAudio =
  "We were going to meet by the river at four. We're going to meet at the reading room at five because it's going to rain.";
const finalAudio =
  "We're going to meet at the cultural center tomorrow at four for the cultural exchange. I'll text the group.";
const teachCompare = instruction(
  'compare',
  'u06_l04',
  'Antes y después en un aviso',
  'We were going to… recuerda el plan que existía antes. We’re going to… presenta el plan que vale ahora. Revisa si el aviso cambia la hora, el lugar o los dos. El intercambio cultural sigue en ambos lugares.',
  [],
  [
    [
      'We were going to meet by the river at four.',
      'Íbamos a encontrarnos junto al río a las cuatro.',
    ],
    [
      "We're going to meet at the reading room at five because it's going to rain.",
      'Nos encontraremos en la sala de lectura a las cinco porque va a llover.',
    ],
    [
      'My plan can change. The activity is still on.',
      'Mi plan puede cambiar. La actividad sigue en pie.',
    ],
  ],
  [f.notice, f.going, f.time, f.because],
);
const clubWords = instruction(
  'club',
  'u06_l04',
  'El club de lectura',
  'Usa on para un día de la semana: on Saturday. Noon significa mediodía. En el club dura cuarenta y cinco minutos. Revisa las horas en ambas tarjetas y pregunta por los dos horarios. Un lugar puede estar abierto aunque una persona no esté libre.',
  ['book club', 'garden', 'community hall', 'art studio', 'on Saturday', 'noon'],
  [
    [
      'The book club is in the garden on Saturday at ten.',
      'El club de lectura está previsto en el jardín el sábado a las diez.',
    ],
    [
      'The garden is closed on Saturday. The book club is still on. We need a new meeting point.',
      'El jardín está cerrado el sábado. El club de lectura sigue en pie. Necesitamos otro lugar de encuentro.',
    ],
    [
      "I'm free from eleven to one. I work before eleven.",
      'Estoy libre de once a una. Trabajo antes de las once.',
    ],
    [
      "I'm free from ten thirty until twelve forty-five. I have lunch after that.",
      'Estoy libre de diez y media a doce y cuarenta y cinco. Después almuerzo.',
    ],
    [
      'The art studio is open until noon. The community hall is open from noon to two.',
      'El taller de arte abre hasta el mediodía. La sala comunitaria abre de mediodía a las dos.',
    ],
    [
      'Saturday at eleven a.m. Saturday at twelve p.m.',
      'El sábado a las once de la mañana. El sábado al mediodía.',
    ],
    [
      'Open until noon. Open from noon to two.',
      'Abre hasta el mediodía. Abre de mediodía a las dos.',
    ],
    ['What are we going to do on Saturday?', '¿Qué vamos a hacer el sábado?'],
    ["I'll bring the books. I'll text the team.", 'Yo llevo los libros. Yo le escribo al equipo.'],
    ['The garden is closed.', 'El jardín está cerrado.'],
  ],
  [f.wh, f.time, f.notice, f.lets, f.how, f.notify, f.because, f.update, f.will, f.offer],
);

function mission(
  key: string,
  title: string,
  place: string,
  objective: string,
  success: string,
  steps: TravelStep[],
  objectiveId?: string,
  scenario?: PlanScenarioDefinition,
): TravelMission {
  return {
    id: `lisbon-${key}`,
    title,
    place,
    objective,
    success,
    minutes: [7, 15],
    authoredAudio: true,
    ...(objectiveId && { objectiveId: `lq-valparaiso-plans.${objectiveId}` }),
    ...(scenario && { scenario }),
    vocabulary: vocabularyFor([
      ...new Set(
        steps.flatMap((step) => (step.type === 'teach' ? (step.vocabularyTerms ?? []) : [])),
      ),
    ]),
    steps,
  };
}
const transfer = 'transfer';
const studio =
  "We're going to meet at the art studio on Saturday at eleven a.m. for the book club.";
const hall =
  "We're going to meet at the community hall on Saturday at twelve p.m. for the book club.";
const clubBecause = 'the garden is closed';
const transferModels = [notify(studio, clubBecause), notify(hall, clubBecause)];

export const lisbonChapter: TravelChapter = {
  id: 'chile',
  revision: 21,
  title: 'Un nuevo plan en Lisboa',
  stamp: 'Lisboa',
  postcard: 'Postal para Miami',
  message:
    'Salimos de Salvador, cruzamos el Atlántico y aprendimos a cambiar un plan en Lisboa. La próxima postal nos lleva a Miami.',
  collectible: 'Postal para Miami',
  studySnapshots: true,
  missions: [
    mission(
      'arrival',
      'Al otro lado del Atlántico',
      'Lisboa · Alfama',
      'Pregunta por los planes del grupo y escucha la invitación.',
      'Inês los invita al intercambio en Belém. Ahora falta acordar la hora con todos.',
      [
        hello,
        recap,
        write(
          'check-do',
          'plans',
          f.priorRoutine,
          'Antes de hablar del viaje, pregunta a Luz a qué hora trabaja regularmente.',
          ['What time do you work?'],
          'Usa do antes de you cuando preguntas por su horario habitual.',
        ),
        write(
          'check-be',
          'plans',
          f.priorNow,
          'Mira a Luz con su libro. Escribe que Luz está leyendo ahora.',
          ['Luz is reading now.'],
          'Luz es una persona. Usa is con reading.',
          {},
          [f.agreement],
        ),
        teachPlans,
        write(
          'intention',
          'plans',
          f.positive,
          'Cuenta que mañana vas a visitar Belém.',
          ["I'm going to visit Belém tomorrow.", 'I am going to visit Belém tomorrow.'],
          'I se combina con am. Visit va en forma base.',
          {
            errors: {
              be_omission: ['I going to visit Belém tomorrow.'],
              be_agreement: ['I is going to visit Belém tomorrow.'],
              going_base: ["I'm going to visiting Belém tomorrow."],
            },
          },
          [f.going, f.agreement, f.base],
        ),
        teachNegative,
        write(
          'negative',
          'plans',
          f.negative,
          'Sam sí tomará el tranvía. Escribe que Luz no va a tomar el tranvía.',
          ["Luz isn't going to take the tram.", 'Luz is not going to take the tram.'],
          'Pon not después de is.',
          {
            errors: {
              going_negative: ["Luz doesn't going to take the tram."],
              going_negative_agreement: ["Luz aren't going to take the tram."],
            },
          },
          [f.agreement],
        ),
        teachQuestions,
        listen(
          'hear-original',
          'plans',
          f.time,
          'Escucha e identifica la actividad, el lugar y la hora.',
          "We're going to meet by the river at four tomorrow for the cultural exchange.",
          [
            'Intercambio cultural, junto al río, mañana a las cuatro',
            'Visita al museo, junto al río, mañana a las cuatro',
            'Intercambio cultural, centro cultural, mañana a las seis',
          ],
          'El mensaje anuncia el intercambio cultural, junto al río, mañana a las cuatro.',
        ),
        write(
          'yes-no',
          'questions',
          f.yesNo,
          'Pregunta si Sam va a tomar el tranvía.',
          ['Is Sam going to take the tram?'],
          'Para practicar la pregunta de sí o no, pon Is antes de Sam. En conversación, repetir una afirmación con entonación de pregunta también puede servir para confirmar.',
          {
            errors: {
              going_yes_no_order: ['Sam is going to take the tram?'],
              going_yes_no_base: ['Is Sam going to taking the tram?'],
              going_yes_no_agreement: ['Are Sam going to take the tram?'],
            },
          },
          [f.question],
        ),
        teachPrediction,
        write(
          'predict-rain',
          'plans',
          f.prediction,
          'Ves nubes oscuras. Predice que va a llover con going to.',
          ["It's going to rain.", 'It is going to rain.'],
          'It is going to rain anticipa lo que las nubes anuncian.',
        ),
        speak(
          'prior-plans',
          f.wh,
          'Practica cómo pedir un dato y reformula la pregunta para consultar el plan de otro día. Compara tu grabación con el modelo.',
          'Where are we going to meet?',
        ),
        planTurn(
          'ask-plan',
          'questions',
          'ask-plan',
          'Pregúntale a Inês qué vamos a hacer mañana, dónde nos vamos a encontrar o a qué hora.',
          [
            'What are we going to do tomorrow?',
            'Where are we going to meet?',
            'When are we going to meet?',
          ],
          ['question', 'yes-no'],
        ),
      ],
      undefined,
      belemArrival,
    ),
    mission(
      'availability',
      '¿Cuándo nos vemos?',
      'Alfama · Parada del tranvía',
      'Consulta los horarios, invita a alguien y acuerda el encuentro de Belém.',
      'El grupo confirmó el intercambio de mañana. Guarden el plan antes de salir.',
      [
        teachInvitations,
        planTurn(
          'ask-availability',
          'questions',
          'availability',
          'Elige a las tres personas en tu libreta y pregúntales en inglés cuándo están libres. Después de cada respuesta puedes hablar con otra.',
          ['What time are you free?', 'Are you free tomorrow?', 'Are you free at four?'],
          ['availability'],
          { requiredPeople: 3 },
        ),
        read(
          'read-schedules',
          'questions',
          f.time,
          'El encuentro dura 30 minutos. ¿En cuál de estos horarios pueden asistir los tres y entrar a la sala de lectura?',
          ['A las cinco', 'A las cuatro', 'A las seis'],
          'A las cinco ya abrió la sala y aún les quedan treinta minutos juntos.',
          { optionErrors: { '1': 'plan_availability', '2': 'plan_time' } },
          comparePassage,
        ),
        teachInvite,
        planTurn(
          'invite',
          'questions',
          'invite',
          'Invita a una persona a participar en el encuentro original.',
          ['Would you like to join us?'],
          ['invite'],
        ),
        teachAgreement,
        planTurn(
          'original-proposal',
          'questions',
          'proposal',
          'Consulta si pueden reunirse junto al río a las cuatro. Falta acordarlo con el equipo.',
          ['Can we meet by the river at four?'],
          ['can-proposal'],
        ),
        planTurn(
          'original-agreement',
          'questions',
          'agreement',
          'Las tres personas pueden asistir. Responde si te sirve la hora propuesta.',
          ['Four works for me.', 'Sure, that sounds good.'],
          ['accept', 'decline'],
        ),
        planTurn(
          'original-confirm',
          'plans',
          'confirm',
          'Confirma en inglés el día, la hora, el lugar y la actividad de Belém.',
          [original],
          ['positive'],
        ),
      ],
      'plans',
      belemPlan,
    ),
    mission(
      'forecast',
      'Un cambio de planes',
      'Belém · Antes de salir',
      'Lee el nuevo aviso y decide cómo ayudar.',
      'El encuentro junto al río se canceló. Sigue el intercambio. Tu mensaje al grupo queda pendiente hasta acordar el lugar.',
      [
        teachNotice,
        teachOffers,
        teachWont,
        speak(
          'prior-offer',
          salvadorPatterns.request,
          'Antes de contestar, ensaya cómo pedir ayuda como en Cartagena y luego cómo ofrecerte a ayudar. Escucha y compara la segunda parte con tu grabación.',
          "Can you help me, please? I'll carry the bag.",
        ),
        listen(
          'hear-offers',
          'offer',
          f.offer,
          'Inês está hablando. Escucha su mensaje. ¿Qué dos personas ofrecen ayuda y con qué tarea?',
          offerAudio,
          [
            'Inês carga los bolsos y Sam revisa el pronóstico',
            'Luz avisa y Sam carga los bolsos',
            'Inês avisa y Luz carga los bolsos',
          ],
          'Inês dice I’ll carry y Sam revisará el pronóstico.',
        ),
        read(
          'hear-wont',
          'offer',
          f.wont,
          'Escucha el mensaje. ¿Qué dice Luz sobre esperar afuera?',
          ['No va a esperar afuera', 'Sí va a esperar afuera'],
          'Won’t significa will not.',
          {
            audio: "Luz won't wait outside. We'll meet inside.",
            optionErrors: { '1': 'will_polarity' },
          },
        ),
        listen(
          'hear-cancelled',
          'offer',
          f.notice,
          'Escucha el anuncio. ¿Qué se cancela y qué sigue?',
          belemChange.event.notice.en,
          [
            'Se cancela el encuentro al aire libre. Sigue el intercambio cultural.',
            'Se cancela todo el intercambio cultural.',
            'El encuentro al aire libre sigue confirmado.',
          ],
          'The outdoor meeting se cancela. The cultural exchange is still on.',
        ),
        read(
          'read-change',
          'offer',
          f.notice,
          'Lee el aviso y elige la tarea que todavía necesita el equipo.',
          [
            'Buscar un lugar bajo techo para el intercambio',
            'Cancelar todo y avisar que nadie debe venir',
            'Esperar en el río',
          ],
          'Cambia el lugar de encuentro. La actividad bajo techo sigue.',
          { optionErrors: { '1': 'plan_event', '2': 'plan_event' } },
          belemChange.event.notice.en,
        ),
        read(
          'read-offer',
          'offer',
          f.offer,
          '¿Qué ayuda ofrece quien escribe el mensaje?',
          ['Revisar el pronóstico', 'Avisarle al grupo', 'Llevar un bolso'],
          'La persona dice I’ll check the forecast.',
          {},
          "I'll check the forecast. Sam will carry the bag.",
        ),
        planTurn(
          'offer-text',
          'offer',
          'offer',
          'El grupo necesita que alguien avise a Noah y Mia cuando exista un plan confirmado. Ofrécete a enviar el mensaje.',
          ["I'll text the group.", 'I will text the group.'],
          ['will'],
        ),
      ],
      'offer',
      belemChange,
    ),
    mission(
      'backup',
      'Busquemos otro plan',
      'Belém · Lugares bajo techo',
      'Compara dos lugares, elige con el grupo y envía el aviso final.',
      'Todos recibieron el aviso. Ya pueden seguir con el intercambio cultural bajo techo.',
      [
        teachBackups,
        teachReasons,
        teachCompare,
        speak(
          'prior-coordination',
          salvadorPatterns.handover,
          'Ensaya el paso de Salvador: pregunta qué está haciendo alguien, aclara el problema y propón el siguiente paso. Luego compara tu pregunta sobre la hora con el modelo.',
          'How about meeting at five?',
        ),
        listen(
          'hear-compare',
          'reschedule',
          f.notice,
          'Escucha el plan anterior y el nuevo. ¿Qué cambió?',
          compareAudio,
          [
            'Del río a las cuatro a la sala de lectura a las cinco',
            'Del río a las cinco al centro a las cuatro',
            'La hora cambió y el lugar sigue junto al río',
          ],
          'El plan de las cuatro junto al río cambia a las cinco en la sala de lectura.',
        ),
        planTurn(
          'compare-options',
          'reschedule',
          'proposal',
          'Presenta dos opciones en inglés, una cada vez. Abre los horarios para comparar la sala de lectura y el centro cultural. Incluye un lugar concreto y una hora.',
          [
            "Let's meet inside the cultural center at four.",
            'How about meeting at the reading room at five?',
          ],
          ['lets', 'how-about', 'can-proposal', 'because', 'prediction', 'instead'],
          { requiredOptions: 2 },
        ),
        teachMessages,
        read(
          'read-final-location',
          'reschedule',
          f.notify,
          'Según este aviso de ejemplo, ¿dónde deben llegar quienes todavía están en camino?',
          ['A la sala de lectura', 'Al río', 'Al centro cultural'],
          'El aviso dice que el grupo se reunirá en la sala de lectura.',
          {},
          "We're going to meet at the reading room tomorrow at five because it's going to rain.",
        ),
        planTurn(
          'backup-agreement',
          'reschedule',
          'agreement',
          'Elige una de las propuestas viables. Menciona la hora o el lugar para que los demás sepan cuál aceptas.',
          ['Four works for me.', 'Five works for me.'],
          ['accept', 'decline'],
        ),
        planTurn(
          'backup-confirm',
          'reschedule',
          'confirm',
          'Confirma la actividad que sigue, el lugar que acabas de aceptar, la fecha y la hora.',
          [atCenter, atReading],
          ['positive'],
        ),
        planTurn(
          'backup-notify',
          'reschedule',
          'notify',
          'Envía tu mensaje de la historia para Noah y Mia. Indica la actividad, el nuevo lugar, el día, la hora y el motivo. Consulta el plan confirmado.',
          [notify(atCenter, "it's going to rain"), notify(atReading, "it's going to rain")],
          ['positive', 'because', 'prediction'],
        ),
        listen(
          'hear-final',
          'reschedule',
          f.update,
          'En este otro aviso, ¿cuándo y dónde es la reunión y quién se encarga de avisar?',
          finalAudio,
          [
            'Centro cultural, mañana a las cuatro, la persona que habla',
            'Sala de lectura, mañana a las cinco, Sam',
            'Río, mañana a las cuatro, Luz',
          ],
          'La voz confirma el centro cultural y dice I’ll text the group.',
        ),
      ],
      'reschedule',
      belemBackups,
    ),
    mission(
      'club',
      'Un encuentro diferente',
      'Lisboa · Barrio de Alfama',
      'Reorganiza un club de lectura con dos personas y avisa a quienes todavía están en camino.',
      'El club puede reunirse y el equipo recibió tu mensaje. Inês trajo una postal para la próxima parada.',
      [
        clubWords,
        planTurn(
          'club-ask',
          'questions',
          'ask-plan',
          'Pide el plan original del sábado.',
          ['What are we going to do on Saturday?'],
          ['question'],
          {},
          transfer,
        ),
        planTurn(
          'club-availability',
          'questions',
          'availability',
          'Pregunta cuándo están libres Rita y Joel, una persona a la vez.',
          ['What time are you free?', 'Are you free on Saturday?'],
          ['availability'],
          { requiredPeople: 2 },
          transfer,
        ),
        read(
          'club-read',
          'reschedule',
          f.time,
          '¿Cuáles son dos horas de inicio que dan al club 45 minutos en uno de los lugares abiertos?',
          [
            'Once de la mañana en el taller o mediodía en la sala',
            'Diez de la mañana en el taller o una en la sala',
            'Mediodía en el taller o las dos en la sala',
          ],
          'El taller cierra al mediodía. La sala abre al mediodía y Joel sale a las 12:45.',
          { transfer: true, optionErrors: { '1': 'plan_availability', '2': 'plan_time' } },
          'Rita: From eleven to one. Joel: From ten thirty until twelve forty-five. Art studio: open until noon. Community hall: open from noon to two.',
        ),
        planTurn(
          'club-options',
          'reschedule',
          'proposal',
          'Propón dos alternativas al jardín, una por turno. Da la hora de cada una con a.m. o p.m. y un lugar.',
          [
            "Let's meet at the art studio at eleven a.m.",
            'How about meeting at the community hall at twelve p.m.?',
          ],
          ['lets', 'how-about', 'because'],
          { requiredOptions: 2 },
          transfer,
        ),
        planTurn(
          'club-agreement',
          'reschedule',
          'agreement',
          'Acepta la alternativa que quieres usar. Nombra la hora con a.m. o p.m.',
          ['Eleven a.m. works for me.', 'Twelve p.m. works for me.'],
          ['accept', 'decline'],
          {},
          transfer,
        ),
        planTurn(
          'club-confirm',
          'plans',
          'confirm',
          'Confirma la reunión del club con la fecha, la hora y el lugar elegidos.',
          [studio, hall],
          ['positive'],
          {},
          transfer,
        ),
        planTurn(
          'club-offer',
          'offer',
          'offer',
          'Ofrécete a avisar a Eva y Leo.',
          ["I'll text the team.", "I'll text the group."],
          ['will'],
          {},
          transfer,
        ),
        planTurn(
          'club-notify',
          'reschedule',
          'notify',
          'Escribe el mensaje para Eva y Leo. Explica el lugar, la fecha, la hora, la actividad y por qué cambió.',
          transferModels,
          ['positive', 'because'],
          {},
          transfer,
        ),
        activity(
          'club-writing',
          'reschedule',
          {
            type: 'short_text',
            promptEs:
              'Escribe de dos a cuatro frases para la libreta. Cuenta el plan original, el nuevo, el motivo y tu ayuda. Después usa el modelo y compara cada dato con el plan que elegiste.',
            acceptedAnswers: [],
            feedbackEs: 'Compara el plan original, el nuevo, el motivo y tu ayuda con la libreta.',
            ungradable: {
              feedbackEs: 'Comprueba tus cuatro datos con el plan confirmado en la libreta.',
            },
          },
          [f.notify],
          [target(f.notify, 'writing')],
          { transfer: true, scenarioModel: 'plan-change' },
        ),
        speak(
          'club-self-check',
          f.notify,
          'Cuenta el cambio sin leer el modelo. Grábate y comprueba que se entienden el día, la hora, el lugar, el motivo y tu ayuda.',
          "The garden is closed. The book club is still on. I'll text the team.",
        ),
      ],
      undefined,
      bookClub,
    ),
  ],
};
