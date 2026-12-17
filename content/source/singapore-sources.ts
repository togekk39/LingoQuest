import type { LearningError } from '@lingoquest/contracts';
import type { FollowupTurn } from '@lingoquest/course-pack';
import { followup } from './singapore-case';
import { series } from './singapore-activities';
import { topics, type Scene } from './singapore-lessons';

type Source = [string, string, string, string];
const a = followup.accounts;
function source(
  scene: Scene,
  turn: FollowupTurn,
  key: string,
  error: LearningError,
  prompt: string,
  feedback: string,
  rows: Source[],
  read = false,
) {
  return series(
    scene,
    topics[scene][0],
    key,
    turn,
    feedback,
    [error],
    [],
    rows.map(([line, right, b, c]) => ({
      prompt,
      answers: [right],
      other: [b, c],
      ...(read ? { passage: line } : { audio: line }),
    })),
  );
}
const time = 'Distingue el inicio del tiempo que ha pasado. No unas datos de dos casos.';
export const throat = source(
  'start',
  'throat',
  'duration',
  'timeline_time',
  '¿Desde cuándo y por cuánto tiempo?',
  time,
  [
    [
      a.throat,
      'Desde el martes, dos días.',
      'Desde el miércoles, un día.',
      'Desde el lunes, tres días.',
    ],
    [
      "I've had a headache since Monday. It's been three days.",
      'Desde el lunes, tres días.',
      'Desde el martes, dos días.',
      'Desde el martes, tres días.',
    ],
    [
      'I have had a sore throat since Friday. It has been two days.',
      'Desde el viernes, dos días.',
      'Desde el sábado, dos días.',
      'Desde el viernes, un día.',
    ],
    [
      'I have had this problem since Wednesday. Four days now.',
      'Desde el miércoles, cuatro días.',
      'Desde el jueves, cuatro días.',
      'Desde el miércoles, tres días.',
    ],
  ],
);
export const head = source(
  'start',
  'head',
  'entry',
  'timeline_time',
  'Identifica el inicio y la duración de este relato.',
  time,
  [
    [a.head, 'Miércoles, un día.', 'Martes, dos días.', 'Miércoles, dos días.'],
    [
      'It started on Friday. I have had it for three days.',
      'Viernes, tres días.',
      'Martes, tres días.',
      'Viernes, un día.',
    ],
    [
      'The headache started on Tuesday. I have had it for four days.',
      'Martes, cuatro días.',
      'Martes, dos días.',
      'Jueves, cuatro días.',
    ],
    [
      'The problem started on Saturday. It has been one day.',
      'Sábado, un día.',
      'Domingo, un día.',
      'Sábado, dos días.',
    ],
  ],
);
export const timeline = source(
  'start',
  'timeline',
  'duration',
  'timeline_status',
  '¿Qué línea de tiempo coincide con la nota?',
  time,
  [
    [
      'Thursday. Sore throat since Tuesday. Headache since yesterday. I still have a headache.',
      'Martes, garganta → miércoles, cabeza → jueves, sigue el dolor de cabeza.',
      'Martes, ambos → jueves, ya pasaron.',
      'Miércoles, garganta → jueves, cabeza.',
    ],
    [
      'Wednesday. Headache since Monday. Still tired.',
      'Lunes, dolor de cabeza → miércoles, sigue el cansancio.',
      'Lunes, cansancio → martes, dolor de cabeza.',
      'Miércoles, empieza el dolor.',
    ],
    [
      'Friday. I was tired yesterday. Today I have a sore throat.',
      'Jueves, cansancio → viernes, dolor de garganta.',
      'Viernes, cansancio → sábado, dolor.',
      'Viernes, ya pasó el dolor.',
    ],
    [
      'Thursday. The problem started on Monday. It is still there.',
      'Lunes, inicio → jueves, continúa.',
      'Jueves, inicio → viernes, continúa.',
      'Lunes, inicio → jueves, terminó.',
    ],
  ],
  true,
);
export const log = source(
  'pattern',
  'log',
  'ongoing',
  'timeline_frequency',
  '¿Qué dice el registro provisional y qué falta comprobar?',
  'Una nota provisional puede contener un error. Separa los datos que faltan de los que niega.',
  [
    [
      a.log,
      'Dice que tosió todo el miércoles. No se sabe cómo durmió.',
      'Dice que solo tosió de noche y durmió bien.',
      'No hubo tos el miércoles.',
    ],
    [
      'Sleep log. Monday: slept poorly. Tuesday: unknown.',
      'El lunes durmió mal. Falta el martes.',
      'El martes durmió mal.',
      'Durmió bien ambos días.',
    ],
    [
      'Wednesday: coughed once. Thursday: unknown.',
      'Tosió una vez el miércoles. Falta el jueves.',
      'Tosió todo el miércoles.',
      'El jueves no tosió.',
    ],
    [
      'Sleep log. Friday: unknown. Saturday: better.',
      'Falta el viernes. Mejoró el sábado.',
      'Mejoró el viernes.',
      'Durmió mal el sábado.',
    ],
  ],
  true,
);
export const pattern = source(
  'pattern',
  'pattern',
  'report',
  'timeline_frequency',
  '¿Qué frecuencia, duración y cambio indica la voz?',
  'Distingue la frecuencia de la duración. Identifica si el último cambio fue favorable o desfavorable.',
  [
    [
      a.pattern,
      'Tos intermitente de noche por dos días. Duerme mejor.',
      'Tos continua todo el día por dos días. Duerme mejor.',
      'Tos de noche por tres días. Duerme peor.',
    ],
    [
      'I have been coughing every night for three days. My sleep has improved.',
      'Cada noche por tres días. Duerme mejor.',
      'Una vez hace tres días. Sin cambios.',
      'Cada noche por dos días. Duerme mejor.',
    ],
    [
      'I have been coughing on and off for four days. I am sleeping poorly now.',
      'A ratos por cuatro días. Ahora duerme mal.',
      'Todo el tiempo por cuatro días. Duerme bien.',
      'A ratos por dos días. Duerme mejor.',
    ],
    [
      'For two days, I have been sleeping poorly every night. I am feeling better today.',
      'Cada noche por dos días. Hoy se siente mejor.',
      'Una noche. Hoy se siente peor.',
      'Cada noche por cuatro días. Sin cambios.',
    ],
  ],
);
const desk = 'Identifica la fecha, qué se lleva y la acción que depende de una condición.';
export const booking = source(
  'desk',
  'booking',
  'checkback',
  'followup_material',
  'Escucha a recepción. ¿Qué plan y qué condición menciona?',
  desk,
  [
    [
      a.booking,
      'Viernes en la mañana con las notas. Si faltan, consultar en recepción.',
      'Viernes en la tarde con las notas. Si faltan, esperar.',
      'Viernes en la mañana con un pase. Si falta, llamar.',
    ],
    [
      'Bring the ticket on Monday afternoon. If it is missing, call the front desk.',
      'Lunes en la tarde con boleto. Si falta, llamar.',
      'Lunes en la mañana con boleto. Llamar.',
      'Lunes en la tarde con notas. Esperar.',
    ],
    [
      'Bring the pass on Tuesday morning. Check with reception if it is missing.',
      'Martes en la mañana con pase. Si falta, consultar.',
      'Martes en la tarde con pase. Consultar.',
      'Martes en la mañana con notas. Esperar.',
    ],
    [
      'Bring the notes on Saturday afternoon. If the notes are missing, call reception.',
      'Sábado en la tarde con notas. Si faltan, llamar.',
      'Sábado en la mañana con notas. Llamar.',
      'Viernes en la tarde con notas. Esperar.',
    ],
  ],
);
const update = 'Usa el aviso más reciente de la persona responsable y conserva lo que no cambió.';
export const notice = source(
  'desk',
  'notice',
  'checkback',
  'followup_update',
  '¿Qué queda vigente después del aviso?',
  update,
  [
    [
      a.notice,
      'Mostrador este. Se mantienen la mañana del viernes y las notas.',
      'Recepción original. Mismo horario y notas.',
      'Mostrador este. Cambian el día y los materiales.',
    ],
    [
      'Original: west desk on Tuesday. Update: front desk instead.',
      'Recepción el martes.',
      'Mostrador oeste el martes.',
      'Recepción el jueves.',
    ],
    [
      'Original: Friday morning. Update: Friday afternoon. Bring your ticket.',
      'Viernes en la tarde con boleto.',
      'Viernes en la mañana con boleto.',
      'Viernes en la tarde con pase.',
    ],
    [
      'Original: east desk on Thursday. Update: west desk instead.',
      'Oeste el jueves.',
      'Este el jueves.',
      'Oeste el miércoles.',
    ],
  ],
  true,
);
export const confusion = source(
  'confirm',
  'confusion',
  'location',
  'followup_update',
  '¿Qué dato está usando la persona? Contrástalo con el aviso vigente.',
  update,
  [
    [
      a.confusion,
      'Conserva recepción como lugar de registro. Ese dato cambió.',
      'Dice que debe llevar un pase.',
      'Confunde viernes con sábado.',
    ],
    [
      'Update: east desk. So I check in at the west desk, right?',
      'Usa el oeste aunque ahora es el este.',
      'Usa el este aunque ahora es el oeste.',
      'Confunde los días.',
    ],
    [
      'Update: Tuesday morning. So I check in on Tuesday afternoon, right?',
      'Piensa ir por la tarde en vez de la mañana.',
      'Cree que cambió el día.',
      'Piensa ir por la mañana.',
    ],
    [
      'Update: bring your pass. So I bring the ticket, right?',
      'Confunde el pase con el boleto.',
      'Confunde las fechas.',
      'Confunde el sitio de registro.',
    ],
  ],
);
export const incident = source(
  'camera',
  'incident',
  'ticket',
  'timeline_status',
  'Reconstruye el problema del equipo a partir del registro.',
  'Ordena los hechos. Separa lo que ocurrió una vez de lo que sigue pasando.',
  [
    [
      a.incident,
      'Lunes, inicio → apagones intermitentes por tres días → ayer dejó de grabar y hoy sigue apagándose.',
      'Lunes, dejó de grabar una sola vez → ahora funciona bien.',
      'Martes, inicio → ayer se resolvió.',
    ],
    [
      'Camera log: stopped recording yesterday. Still shutting down.',
      'Ayer dejó de grabar. Sigue apagándose.',
      'Ayer se resolvió todo.',
      'Se apagó una vez y ya no falla.',
    ],
    [
      'Equipment log: problem since Friday. Stopped recording on Sunday.',
      'Falla desde el viernes. Dejó de grabar el domingo.',
      'Falla desde el domingo.',
      'La falla terminó el viernes.',
    ],
    [
      'Workshop log: cameras stopped recording last night. Still shutting down today.',
      'Anoche dejaron de grabar y hoy siguen apagándose.',
      'Nunca dejaron de grabar.',
      'La falla terminó anoche.',
    ],
  ],
  true,
);
export const service = source(
  'camera',
  'service',
  'ticket',
  'followup_material',
  'Escucha a soporte. ¿Qué piden y qué acción depende de una condición?',
  desk,
  [
    [
      a.service,
      'Sábado en la tarde con una muestra. Subirla si el archivo es demasiado grande.',
      'Sábado en la mañana con la cámara. Subir todo.',
      'Sábado en la tarde sin muestra. Llamar si pesa mucho.',
    ],
    [
      'Bring the file on Thursday morning. If it is missing, call the support desk.',
      'Jueves en la mañana con el archivo. Si falta, llamar.',
      'Jueves en la tarde con el archivo.',
      'Jueves en la mañana con la cámara.',
    ],
    [
      'Bring the camera on Monday afternoon. Call if the recording is missing.',
      'Lunes en la tarde con cámara. Llamar si falta la grabación.',
      'Lunes en la mañana con la cámara.',
      'Lunes en la tarde con boleto.',
    ],
    [
      'Bring a recording sample on Friday morning. Upload it if it is too large.',
      'Viernes en la mañana con una muestra. Subirla si pesa demasiado.',
      'Viernes en la tarde sin muestra.',
      'Sábado en la mañana con una muestra.',
    ],
  ],
);
export const collection = source(
  'camera',
  'collection',
  'ticket',
  'followup_update',
  'Según el cambio, ¿dónde o cuándo se recoge el equipo?',
  update,
  [
    [
      a.collection,
      'Se recoge en el estudio a la misma hora. Ahí se lleva la muestra.',
      'Se recoge en el mostrador de soporte.',
      'Cambia el horario y ya no hace falta la muestra.',
    ],
    [
      'Collect the camera at the west desk instead of the studio.',
      'Pasa del estudio al oeste.',
      'Pasa del oeste al estudio.',
      'Cambia el día.',
    ],
    [
      'Collect the equipment on Thursday instead of Friday.',
      'Ahora el jueves.',
      'Ahora el viernes.',
      'Ahora el sábado.',
    ],
    [
      'Support update: collect the camera at the studio instead of the east desk.',
      'Ahora en el estudio.',
      'Ahora en el este.',
      'Cambia el horario.',
    ],
  ],
  true,
);
