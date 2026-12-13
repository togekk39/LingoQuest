import type { LearningError } from '@lingoquest/contracts';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import type { UnifiedLearningDimension } from '../../packages/offline-engine/src/learning-evidence';
import { line, missionId, modules, requirements, unit, type Topic } from './toronto-lessons';
import * as en from './toronto-english';

type Entry = {
  prompt: string;
  answers: string[];
  passage?: string;
  audio?: string;
  options?: string[];
  wrong?: string[];
  clockHours?: number[];
  communication?: string[];
};
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'practice';
export const practice: TravelExerciseStep[] = [];
const errors: Record<Topic, LearningError> = {
  exist: 'toronto_facilities',
  rules: 'toronto_requirements',
  book: 'toronto_booking',
  arrangement: 'toronto_calendar',
  invite: 'toronto_reply',
  'a2-check': 'toronto_exchange',
};
export function activity(
  topic: Topic,
  key: string,
  slug: string,
  entry: Entry,
  feedback: string,
  stage: Stage = 'main',
  extra: string[] = [],
): TravelExerciseStep {
  const { passage, audio, options, wrong } = entry;
  const prompt =
    stage === 'guided' || stage === 'confirm' || stage === 'later'
      ? 'Otro caso. ' + entry.prompt
      : entry.prompt;
  const answers = options
    ? entry.answers
    : entry.answers.map((a) => a.replace(/(^|[.!?] )[a-z]/g, (fragment) => fragment.toUpperCase()));
  const id = 'toronto-' + slug + (stage === 'main' ? '' : '-' + stage);
  const { forms, lesson } = unit(topic);
  const primary = forms[key].id;
  const error = errors[topic];
  const guided = stage === 'guided' || stage === 'practice';
  const review = stage !== 'main' && stage !== 'practice';
  const skill = audio ? 'listening' : options ? 'reading' : 'writing';
  const dimensions: UnifiedLearningDimension[] = options
    ? [skill]
    : [
          'spell',
          'slot',
          'cost',
          'receipt',
          'recommend',
          'a2-check',
          'clarify',
          'count',
          'available',
        ].includes(key)
      ? ['writing']
      : ['grammar_production', 'writing'];
  const correct = options?.indexOf(answers[0]);
  const targets = dimensions.map((dimension) => ({ targetId: primary, dimension }));
  const pattern =
    key === 'move'
      ? /^Could we move /i
      : key === 'return'
        ? /^Could I (?:please )?exchange it for /i
        : undefined;
  const answerEvidence = pattern && [
    { answers: answers.filter((a) => pattern.test(a)), targets },
    {
      answers: answers.filter((a) => !pattern.test(a)),
      targets: targets.filter((t) => t.dimension === 'writing'),
    },
  ];
  return {
    id,
    type: 'exercise',
    lessonId: lesson.id,
    situation: prompt,
    hint: feedback,
    requires: requirements(
      topic,
      [key, ...extra],
      options ? [passage ?? audio!] : [passage ?? '', ...answers, ...(entry.communication ?? [])],
      key === 'spell',
    ),
    targets,
    ...(answerEvidence && { answerEvidence }),
    ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
    ...(review && {
      reviewMissionId: missionId(topic),
      ...(!guided && { recommendUnverified: true }),
    }),
    exercise: {
      id,
      type: options ? 'meaning' : 'short_text',
      skillId: primary,
      difficulty: 3,
      promptEs: prompt,
      acceptedAnswers: answers,
      ...(entry.clockHours && { clockHours: entry.clockHours }),
      ...(entry.communication && {
        communicationOnly: {
          writingOnly: true as const,
          answers: entry.communication,
          feedbackEs:
            'Comunicaste los tres datos. Para demostrar ambas formas, usa there is para el baño o el equipo y there are para las sillas.',
        },
      }),
      feedbackEs: feedback,
      ...(passage && { passage }),
      ...(options && {
        options: options.map((text, i) => ({ id: String(i), text })),
        correctOptionId: String(correct),
        optionsLanguage: 'es' as const,
      }),
      ...(!options &&
        ['exist', 'rules', 'permission', 'arrangement', 'slot', 'a2-check', 'recommend'].includes(
          key,
        ) && { answerIntent: 'statement' as const }),
      learning: {
        conceptId: primary,
        contextId: 'toronto.' + id.slice(8),
        skill,
        evidence: stage === 'later' ? 'transfer' : options ? 'understanding' : 'production',
        errors: [error],
        ...(guided && { guided: true }),
        ...(review && { remediates: [error] }),
        ...(wrong && { errorAnswers: { [error]: wrong } }),
        ...(options && {
          optionErrors: Object.fromEntries(
            options.flatMap((_, i) => (i === correct ? [] : [[i, error]])),
          ),
        }),
      },
    },
  };
}
export function series(
  topic: Topic,
  key: string,
  name: string,
  feedback: string,
  variants: Entry[],
  extra: string[] = [],
) {
  const [first, ...rest] = variants;
  for (const [i, entry] of rest.entries())
    practice.push(
      activity(
        topic,
        key,
        name,
        entry,
        feedback,
        (['guided', 'confirm', 'later'] as const)[i],
        extra,
      ),
    );
  return activity(topic, key, name, first, feedback, 'main', extra);
}
type Question = [string, string, string, string];
export function comprehension(
  topic: Topic,
  mode: 'listen' | 'read',
  prompt: string,
  feedback: string,
  data: Question[],
  extra: string[] = [],
) {
  return series(
    topic,
    topic,
    topic + '-' + mode,
    feedback,
    data.map(([stimulus, right, a, b], i) => {
      const options = [a, b];
      options.splice((i + modules[topic].words.length) % 3, 0, right);
      return {
        prompt,
        answers: [right],
        options,
        ...(mode === 'read' ? { passage: stimulus } : { audio: stimulus }),
      };
    }),
    extra,
  );
}
export function oral(topic: Topic, text: string, phrase: string): TravelStep {
  const { id } = modules[topic];
  return {
    id: 'toronto-' + topic + '-speak',
    type: 'speak',
    text,
    phrase,
    exampleLabel: 'Modelo para comparar después de hablar',
    speech: { selfCheck: true, allowSystemRecognition: true },
    learning: {
      conceptId: id,
      contextId: 'toronto.' + topic + '.oral',
      skill: 'speaking',
      evidence: 'production',
      guided: true,
    },
  };
}
export function turn(
  step: TravelExerciseStep,
  speaker: string,
  en: string,
  es: string,
): TravelExerciseStep {
  return { ...step, requiredReply: true, storyReply: { speaker, line: line(en, es) } };
}

export const directory = comprehension(
  'exist',
  'read',
  'Por la mañana, busca en el directorio la entrada accesible y su hora de apertura.',
  'Busca accessible y luego opens. Una entrada abierta puede tener escalones.',
  [
    [
      'Community Center · East entrance opens at nine. West entrance opens at eight. West entrance accessible. Both rooms open at nine.',
      'Oeste a las ocho.',
      'Este a las nueve.',
      'Oeste a las nueve.',
    ],
    [
      'North entrance accessible. Opens at eight. South entrance closed.',
      'Norte a las ocho.',
      'Sur a las ocho.',
      'Norte a las nueve.',
    ],
    [
      'Community Centre · North entrance opens at eight. South entrance accessible. Opens at nine.',
      'Sur a las nueve.',
      'Norte a las ocho.',
      'Sur a las ocho.',
    ],
    [
      'West entrance closed. East entrance accessible. Opens at eight.',
      'Este a las ocho.',
      'Oeste a las ocho.',
      'Este a las nueve.',
    ],
  ],
);
export const roomListen = comprehension(
  'exist',
  'listen',
  '¿Qué salas tienen tanto sillas como mesas en este aviso de otro centro?',
  'Escucha las dos cosas en cada sala. No tables descarta esa sala.',
  [
    [
      'Room A has chairs but no tables. Room B and Room C have chairs and tables.',
      'B y C.',
      'A y B.',
      'A y C.',
    ],
    [
      'Room B has chairs but no tables. Room A has chairs and tables.',
      'Solo A.',
      'Solo B.',
      'Las dos.',
    ],
    [
      'Room C has chairs but no tables. Room A and Room B have tables and chairs.',
      'A y B.',
      'A y C.',
      'B y C.',
    ],
    [
      'Room A and Room C have chairs and tables. Room B has no chairs.',
      'A y C.',
      'B y C.',
      'A y B.',
    ],
  ],
);
export const rulesRead = comprehension(
  'rules',
  'read',
  'Lee el formulario. ¿Qué dos cosas son obligatorias y cuál puedes elegir?',
  'Have to y must indican requisitos. Optional y don’t have to permiten elegir.',
  [
    [
      'Saturday art class. To sign up, you have to fill out a form and show photo ID. A notebook is optional.',
      'Formulario e identificación obligatorios. Cuaderno opcional.',
      'Formulario y cuaderno obligatorios. Identificación opcional.',
      'Solo se exige identificación.',
    ],
    [
      'You must bring a bag and a pen. A notebook is optional.',
      'Bolsa y bolígrafo obligatorios. Cuaderno opcional.',
      'Cuaderno y bolsa obligatorios. Bolígrafo opcional.',
      'Todo es obligatorio.',
    ],
    [
      'You have to bring a notebook and a pen. You do not have to bring a bag.',
      'Cuaderno y bolígrafo obligatorios. Bolsa opcional.',
      'Bolsa y cuaderno obligatorios. Bolígrafo opcional.',
      'Solo la bolsa es obligatoria.',
    ],
    [
      'You must show photo ID and bring a notebook. A pen is optional.',
      'Identificación y cuaderno obligatorios. Bolígrafo opcional.',
      'Identificación y bolígrafo obligatorios. Cuaderno opcional.',
      'Nada obligatorio.',
    ],
  ],
);
export const rulesListen = comprehension(
  'rules',
  'listen',
  'Clasifica en este orden lo obligatorio, lo opcional y lo prohibido.',
  'No confundas don’t have to con can’t.',
  [
    [
      'You have to bring a photo ID. You can bring a notebook. You cannot bring food.',
      'Identificación, cuaderno, comida.',
      'Cuaderno, identificación, comida.',
      'Identificación, comida, cuaderno.',
    ],
    [
      'You have to bring a notebook. You can bring a pen. You cannot bring a bag.',
      'Cuaderno, bolígrafo, bolsa.',
      'Bolsa, cuaderno, bolígrafo.',
      'Cuaderno, bolsa, bolígrafo.',
    ],
    [
      'You cannot bring food. You have to bring a pen. You can bring a bag.',
      'Bolígrafo, bolsa, comida.',
      'Comida, bolsa, bolígrafo.',
      'Bolsa, bolígrafo, comida.',
    ],
    [
      'You do not have to bring a notebook. You cannot bring a bag. You must bring a pen.',
      'Bolígrafo, cuaderno, bolsa.',
      'Bolsa, cuaderno, bolígrafo.',
      'Cuaderno, bolsa, bolígrafo.',
    ],
  ],
  ['permission'],
);
export const bookingRead = comprehension(
  'book',
  'read',
  'Los turnos van de la mañana al mediodía. Revisa las condiciones. Elige una opción permitida y la restricción correcta.',
  'Only limita el día. Full indica que no hay cupo. No refund se refiere al dinero que te devuelven.',
  [
    [
      'Booking T42 · Saturday 12 · 9:00. Change to 10:00 or 11:00. Saturday only. Fee CAD 5. No refund.',
      'Sábado a las diez. No hay reembolso.',
      'Domingo a las diez. Cargo de CAD 5.',
      'Sábado a las once. Reembolso de CAD 5.',
    ],
    [
      'Friday only. Ten available. Eleven full. No refund.',
      'Viernes a las diez sin reembolso.',
      'Viernes a las once sin reembolso.',
      'Sábado a las diez.',
    ],
    [
      'Monday at eight or nine. Fee CAD 3. Tuesday full.',
      'Lunes a las nueve con cargo de CAD 3.',
      'Martes a las nueve con cargo de CAD 3.',
      'Lunes a las ocho sin cargo.',
    ],
    [
      'Booking T17. Sunday full. Saturday at twelve. No refund.',
      'Sábado a las doce sin reembolso.',
      'Domingo a las doce sin reembolso.',
      'Sábado a las doce con reembolso.',
    ],
  ],
  ['cost'],
);
export const bookingListen = comprehension(
  'book',
  'listen',
  'Esta llamada es de otra reserva, entre la mañana y el mediodía. Recupera la hora anterior, la nueva y el cargo en dólares canadienses.',
  'Was señala la hora anterior y now la nueva. Escucha el importe después de fee.',
  [
    [
      'Your appointment was at eight. It is now at ten. The fee is three Canadian dollars.',
      '8 → 10 · CAD 3',
      '10 → 8 · CAD 3',
      '8 → 10 · CAD 5',
    ],
    [
      'Your booking was at nine. It is now at twelve. The fee is five Canadian dollars.',
      '9 → 12 · CAD 5',
      '12 → 9 · CAD 5',
      '9 → 12 · CAD 4',
    ],
    [
      'Your appointment was at eleven. It is now at eight. The fee is four Canadian dollars.',
      '11 → 8 · CAD 4',
      '8 → 11 · CAD 4',
      '11 → 8 · CAD 3',
    ],
    [
      'The fee is three Canadian dollars. Your appointment was at ten. It is now at nine.',
      '10 → 9 · CAD 3',
      '9 → 10 · CAD 3',
      '10 → 9 · CAD 5',
    ],
  ],
  ['cost'],
);
export const calendarRead = comprehension(
  'arrangement',
  'read',
  'Compara ambas agendas de la tarde. La reunión con Luz es fija. Necesitan una hora completa con Sam. ¿Qué encuentro puedes proponer?',
  'Cruza los dos intervalos. Conserva la hora con Luz aunque a Sam le venga bien.',
  [
    [
      'Saturday · Luz: meeting from 3:00 to 4:00. Fixed. You: free from 2:00 to 3:00 and from 4:00 to 5:00. Sam: meeting at 3:00. Free from 2:00 to 3:00.',
      'Adelantar a Sam a las dos.',
      'Mover a Luz a las dos.',
      'Ver a Sam a las cuatro.',
    ],
    [
      'You: meeting Luz from 1:00 to 2:00. Free from 2:00 to 4:00. Sam: free from 1:00 to 3:00.',
      'Sam a las dos.',
      'Sam a la una.',
      'Sam a las tres.',
    ],
    [
      'You: free from 4:00 to 5:00 and from 6:00 to 7:00. Meeting Luz from 5:00 to 6:00. Sam: free from 5:00 to 7:00.',
      'Sam a las seis.',
      'Sam a las cuatro.',
      'Sam a las cinco.',
    ],
    [
      'You: free from 1:00 to 2:00 and from 3:00 to 4:00. Meeting Luz from 2:00 to 3:00. Sam: free from 1:00 to 3:00.',
      'Sam a la una.',
      'Sam a las dos.',
      'Sam a las tres.',
    ],
  ],
  ['move'],
);
export const calendarListen = comprehension(
  'arrangement',
  'listen',
  'Para esta tarde, en otro grupo, ¿qué cita ya está confirmada y qué sigue siendo una intención?',
  'El horario publicado usa presente simple. Escucha are meeting para la cita acordada.',
  [
    [
      'The center opens at one. We are meeting Sam at two. I am going to call Luz later.',
      'Cita con Sam a las dos. Piensa llamar a Luz.',
      'Llamada a Luz a la una. Piensa ver a Sam.',
      'Cita con Sam a la una.',
    ],
    [
      'I am going to call Sam. We are meeting Luz at five.',
      'Luz a las cinco. Piensa llamar a Sam.',
      'Sam a las cinco. Piensa llamar a Luz.',
      'Luz a las seis.',
    ],
    [
      'The class starts at three. I am going to call Taylor. We are meeting Luz at four.',
      'Luz a las cuatro. Piensa llamar a Taylor.',
      'Taylor a las cuatro. Piensa llamar a Luz.',
      'Luz a las tres.',
    ],
    [
      'We are meeting Taylor at six. I am going to call Sam at seven.',
      'Taylor a las seis. Piensa llamar a Sam.',
      'Sam a las siete. Piensa llamar a Taylor.',
      'Taylor a las siete.',
    ],
  ],
  ['intent', 'timetable'],
);
export const inviteRead = comprehension(
  'invite',
  'read',
  'En estos otros eventos, relaciona cada respuesta con una invitación y su restricción.',
  'Usa el horario en cada respuesta para identificar el evento al que se refiere.',
  [
    [
      'Art at five. Dinner at seven. Sam: I work at five. Luz: I cannot come at seven because I have an appointment.',
      'Sam no puede ir a arte por trabajo. Luz tiene cita a la hora de la cena.',
      'Sam trabaja durante la cena. Luz tiene cita durante arte.',
      'Los dos pueden ir a arte.',
    ],
    [
      'Dinner at six. Art at eight. Luz: Six works for me. Sam: I work at eight.',
      'Luz acepta la cena. Sam trabaja durante arte.',
      'Luz acepta arte. Sam trabaja durante la cena.',
      'Sam acepta ambos.',
    ],
    [
      'Art at four. Dinner at nine. Sam: I have an appointment at nine. Luz: I can come at four.',
      'Sam tiene cita durante la cena. Luz acepta arte.',
      'Sam tiene cita durante arte. Luz acepta la cena.',
      'Los dos rechazan arte.',
    ],
    [
      'Dinner at three. Art at five. Sam: Five works for me. Luz: I work at three.',
      'Sam acepta arte. Luz trabaja durante la cena.',
      'Sam acepta la cena. Luz trabaja durante arte.',
      'Luz acepta la cena.',
    ],
  ],
);
export const inviteListen = comprehension(
  'invite',
  'listen',
  'Escucha el aviso de otro evento. ¿Quién puede asistir y qué falta por confirmar?',
  'Escucha can y cannot. Identifica qué dato sigue pendiente con not confirmed yet.',
  [
    [
      'Sam can attend. Luz cannot come. The venue is not confirmed yet.',
      'Sam. Falta el lugar.',
      'Luz. Falta el lugar.',
      'Sam. Falta la hora.',
    ],
    [
      'Luz can come. Sam cannot attend. The time is not confirmed yet.',
      'Luz. Falta la hora.',
      'Sam. Falta el lugar.',
      'Luz. Falta el lugar.',
    ],
    [
      'Taylor can attend. Sam cannot. The room is not confirmed yet.',
      'Taylor. Falta la sala.',
      'Sam. Falta la sala.',
      'Taylor. Falta la hora.',
    ],
    [
      'Luz cannot come. Taylor can. The venue is confirmed but the time is not.',
      'Taylor. Falta la hora.',
      'Luz. Falta el lugar.',
      'Taylor. Falta el lugar.',
    ],
  ],
  ['relay'],
);
export const returnRead = comprehension(
  'a2-check',
  'read',
  'Compara el recibo con lo que te dieron y aplica la política.',
  'Exchanges only permite recibir el producto correcto. El color que figura en el recibo es el que te deben dar.',
  [
    [
      'Receipt: blue bag. You got a red bag. Exchanges only with receipt on Friday. No refunds.',
      'Bolsa azul el viernes con recibo.',
      'Reembolso el viernes con recibo.',
      'Bolsa azul el lunes sin recibo.',
    ],
    [
      'Receipt: red pen. You got a blue pen. Exchange on Monday only.',
      'Bolígrafo rojo el lunes.',
      'Bolígrafo azul el lunes.',
      'Reembolso el martes.',
    ],
    [
      'Receipt: blue notebook. You got a red notebook. Exchange on Saturday with receipt. No refunds.',
      'Cuaderno azul el sábado con recibo.',
      'Cuaderno rojo el sábado.',
      'Reembolso el sábado.',
    ],
    [
      'Receipt: red bag. You got a blue bag. Exchanges only on Tuesday.',
      'Bolsa roja el martes.',
      'Bolsa roja el lunes.',
      'Reembolso el martes.',
    ],
  ],
  ['return', 'receipt'],
);
export const calls = comprehension(
  'a2-check',
  'listen',
  'Escucha dos llamadas breves. Identifica el problema y el siguiente paso de cada persona.',
  'Separa cada caso al oír el segundo saludo. Distingue call de come back.',
  [
    [
      'Hi, I got the wrong notebook. I will call the store. Hello, I got the wrong bag. I will come back on Tuesday.',
      'Cuaderno equivocado, llamar. Bolsa equivocada, volver el martes.',
      'Cuaderno equivocado, volver. Bolsa equivocada, llamar.',
      'Bolígrafo equivocado, llamar. Bolsa equivocada, volver el viernes.',
    ],
    [
      'Hi, I got the wrong pen. I will come back today. Hello, I got the wrong bag. I will call.',
      'Bolígrafo, volver hoy. Bolsa, llamar.',
      'Bolígrafo, llamar. Bolsa, volver.',
      'Cuaderno, volver. Bolsa, llamar.',
    ],
    [
      'Hi, I got the wrong bag. I will exchange it on Friday. Hello, I got the wrong pen. I will call on Monday.',
      'Bolsa, cambiar el viernes. Bolígrafo, llamar el lunes.',
      'Bolsa, llamar el lunes. Bolígrafo, cambiar el viernes.',
      'Bolsa, cambiar el lunes. Cuaderno, llamar el viernes.',
    ],
    [
      'Hello, I got the wrong pen. I will call today. Hi, I got the wrong notebook. I will come back on Saturday.',
      'Bolígrafo, llamar hoy. Cuaderno, volver el sábado.',
      'Bolígrafo, volver hoy. Cuaderno, llamar el sábado.',
      'Bolsa, llamar hoy. Cuaderno, volver el sábado.',
    ],
  ],
);
export { en };
