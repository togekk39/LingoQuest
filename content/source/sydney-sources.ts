import type { LearningError } from '@lingoquest/contracts';
import type { RiskTurn } from '@lingoquest/course-pack';
import { series } from './sydney-activities';
import { topics, type Scene } from './sydney-lessons';
type Row = [string, string, string, string];
function input(
  scene: Scene,
  turn: RiskTurn,
  key: string,
  question: string,
  feedback: string,
  errors: LearningError[],
  rows: Row[],
  reading = false,
) {
  return series(
    scene,
    topics[scene][0],
    key,
    turn,
    feedback,
    errors,
    [],
    rows.map(([source, right, a, b], i) => ({
      prompt: (i ? 'Caso independiente. ' : '') + question,
      answers: [right],
      other: [a, b],
      ...(reading ? { passage: source } : { audio: source }),
    })),
  );
}
export const forecast = input(
  'morning',
  'forecast',
  'forecast',
  'Radio · 16 de mayo, 07:00. ¿Qué se espera y qué queda sin confirmar?',
  'Escucha la hora y distingue lo probable de lo observado. El pronóstico no decide si se puede pasar.',
  ['risk_probability', 'risk_time'],
  [
    [
      "Good morning, Sydney. Here's the forecast for Bondi. Along the coast, winds should stay light. Showers are likely after noon. We may see a few clouds before then, but we have no report of rain at the beach yet.",
      'Se espera viento leve y es probable que haya chubascos después del mediodía. No hay un reporte de lluvia todavía.',
      'Ya llueve en la playa y el viento seguirá leve con toda seguridad.',
      'Los chubascos se esperan antes del mediodía.',
    ],
    [
      'Near the park, rain is likely after two. We have no report of gusts yet.',
      'Probablemente llueva después de las dos. Las ráfagas no están confirmadas.',
      'Ya hay ráfagas.',
      'Lloverá antes de las dos.',
    ],
    [
      'In the bay, light winds are expected before noon. Strong gusts may occur later. The morning forecast does not confirm a closure.',
      'Se prevé viento leve por la mañana. Podría haber ráfagas después.',
      'Se confirmó un cierre por ráfagas.',
      'El viento leve se espera solo después del mediodía.',
    ],
    [
      'Near the bridge we may see clouds this morning. Rain is likely tonight, although no rain has been reported yet.',
      'Posibles nubes por la mañana y lluvia probable esta noche.',
      'Ya llueve en el puente.',
      'La lluvia se espera esta mañana.',
    ],
  ],
);
export const advisory = input(
  'notice',
  'advisory',
  'advisory',
  'Guía · 16 de mayo, 08:00. ¿Qué dos previsiones siguen vigentes y qué restricción se confirmó?',
  'Escucha el contraste entre could e is closed. No extiendas una restricción a toda la zona.',
  ['risk_scope', 'risk_probability'],
  [
    [
      "The latest advisory says gusts could hit the coast at eleven. The exposed part of the trail is closed, but the sheltered trail is still open. Showers are still likely after noon. We haven't heard from the ferry operator yet.",
      'Podría haber ráfagas a las once y es probable que llueva después del mediodía. Solo se cerró el tramo expuesto.',
      'Podría haber ráfagas a las once y chubascos más tarde. Se cerró toda la ruta.',
      'Las ráfagas son seguras y el cierre es una posibilidad.',
    ],
    [
      'Rain is likely tonight. Winds may change. Only the bridge is closed.',
      'Lluvia probable, viento variable y puente cerrado.',
      'Todo el parque cerró.',
      'El puente podría cerrar.',
    ],
    [
      'Gusts are expected near the bay. It might rain after lunch. The beach is closed, but the park is still open.',
      'Se esperan ráfagas y quizá llueva. La playa está cerrada.',
      'Se cerraron la playa y el parque.',
      'Se confirmó la lluvia, pero no el cierre.',
    ],
    [
      'Showers could hit the park at two. Strong winds are likely. The park has closed the exposed path, not the bridge.',
      'Posibles chubascos, viento fuerte probable y camino expuesto cerrado.',
      'Puente y camino cerrados.',
      'El cierre es posible y los chubascos son seguros.',
    ],
  ],
);
export const compare = input(
  'notice',
  'compare',
  'certainty',
  'Identifica el alcance de cada fuente y la duda pendiente.',
  'Busca el lugar y la hora de cada informe. Un aviso local puede añadir una restricción sin anular el pronóstico general.',
  ['risk_source', 'risk_status'],
  [
    [
      'May 16 · 07:00 · Radio, Bondi coast\nLight winds are expected along the coast. Showers are likely after noon.\n\nMay 16 · 08:00 · Park advisory, Bondi trail\nGusts may occur at eleven. The exposed section is closed until further notice. The sheltered route remains open. Ferry service is subject to confirmation by the operator.',
      'La radio prevé viento leve en la costa. El parque cierra un tramo y falta confirmar el ferry.',
      'La radio cerró el tramo. El parque anuló todo el pronóstico.',
      'El aviso de las ocho confirma la suspensión del ferry.',
    ],
    [
      'Radio, May 17. Rain is likely. Park, May 18. The bridge is closed. No report on the beach.',
      'La radio prevé lluvia. El parque cierra el puente. Falta el dato de la playa.',
      'La radio cerró el puente.',
      'La playa cerró.',
    ],
    [
      'Morning forecast for the bay. Gusts may occur. Later notice from the operator. The train is suspended. The bus is subject to confirmation.',
      'Posibles ráfagas, tren suspendido y autobús sin confirmar.',
      'El pronóstico suspende el tren.',
      'El autobús también está suspendido.',
    ],
    [
      'Weather report. Light winds are expected. Beach notice. The exposed section is closed. We have no information on the sheltered section yet.',
      'Viento leve previsto y tramo expuesto cerrado. Falta información del otro tramo.',
      'El pronóstico reabre la playa.',
      'Toda la playa está abierta.',
    ],
  ],
  true,
);
export const sam = input(
  'views',
  'sam',
  'concede',
  'Sam · ¿Qué admite y por qué mantiene su preocupación?',
  'La primera idea reconoce una ventaja. La segunda explica por qué esa ventaja no resuelve la dificultad.',
  ['risk_concession', 'risk_source'],
  [
    [
      "Although we may miss the rain, I'm worried about the wind. Even if the sky clears, part of the trail is still closed. I know the view is lovely, but a clear sky won't change that notice.",
      'Quizá eviten la lluvia, pero le preocupa el viento y sigue vigente el cierre parcial.',
      'El buen tiempo anula el cierre.',
      'La guía confirmó que ya no hay viento.',
    ],
    [
      "Although the bus is cheap, I'm worried about the stairs.",
      'Es barato, pero le preocupan las escaleras.',
      'El precio le preocupa más que las escaleras.',
      'El conductor prohibió subir.',
    ],
    [
      'The view is lovely. Even if the rain stops, I would prefer shelter because the group is tired.',
      'Aunque deje de llover, prefiere resguardo por el cansancio.',
      'Prefiere seguir si deja de llover.',
      'El parque ordenó descansar.',
    ],
    [
      'Although the train is faster, I think we should wait. The lift is still out of order.',
      'El tren es rápido, pero el ascensor sigue sin funcionar.',
      'La rapidez soluciona el problema de acceso.',
      'El operador suspendió el tren.',
    ],
  ],
);
export const luz = input(
  'views',
  'luz',
  'contrast',
  'Luz · ¿Qué prefiere y qué condición sigue pendiente?',
  'Una preferencia no confirma un servicio. Escucha el motivo y la condición.',
  ['risk_source', 'risk_status'],
  [
    [
      "I see your point. Given the advisory and how tired the group is, I'd recommend taking a harbor ferry from Circular Quay if it's running. We could rest on board, whereas another walk might be too much for us.",
      'Sugiere descansar en el ferry si funciona. Falta verificarlo.',
      'El operador confirmó el ferry y los asientos.',
      'El equipo no puede participar en ninguna actividad.',
    ],
    [
      'I prefer the bus if it has seats. The driver will check.',
      'Prefiere el autobús si hay asientos.',
      'El conductor ya confirmó los asientos.',
      'Ya descartó viajar.',
    ],
    [
      'I would take the train if the lift is working. We still need to ask.',
      'Prefiere el tren si funciona el ascensor.',
      'El operador confirmó el ascensor.',
      'El tren no funciona.',
    ],
    [
      'The bridge is shorter, whereas the park has shelter. I would choose the park if it is open.',
      'Prefiere el parque si está abierto.',
      'La guía abrió el parque.',
      'El parque está cerrado.',
    ],
  ],
);
export const map = input(
  'options',
  'map',
  'options',
  'Plano · ¿Qué alternativa cumple a la vez el límite de diez minutos, el acceso sin escaleras y la regla para fotos?',
  'Compara el tiempo, la entrada y el equipo permitido. Una ruta abierta puede no servir.',
  ['risk_access', 'risk_scope'],
  [
    [
      'Bondi · May 16 · 08:20\nExposed section → closed.\nSheltered trail → south entrance, ramp, seats, eight minutes. Photos are welcome without a tripod. North entrance → fifteen minutes.\nCircular Quay → seats and a ramp on the harbor ferry, five minutes on foot. Service is subject to confirmation.',
      'El sendero resguardado por el sur sin trípode.',
      'La entrada norte sin trípode.',
      'El tramo expuesto con trípode.',
    ],
    [
      'Bridge. Five minutes, stairs. Park. Eight minutes, ramp, no tripod.',
      'Parque sin trípode.',
      'Puente sin trípode.',
      'Parque con trípode.',
    ],
    [
      'Bay. Fifteen minutes, ramp. Beach. Ten minutes, no stairs. Photos without a tripod only.',
      'Playa sin trípode.',
      'Bahía sin trípode.',
      'Playa con trípode.',
    ],
    [
      'Library. South entrance closed. North entrance. Ramp, five minutes, photos without a tripod.',
      'Biblioteca por el norte sin trípode.',
      'Biblioteca por el sur.',
      'Biblioteca por el norte con trípode.',
    ],
  ],
  true,
);
export const needs = input(
  'options',
  'needs',
  'options',
  'Mensaje del grupo · ¿Qué es indispensable y qué se puede negociar?',
  'Separa un límite necesario de una preferencia personal.',
  ['risk_access', 'risk_inference'],
  [
    [
      "We're tired, but we can still take photos. We need seats and step-free access. We can walk for up to ten minutes. I'd love to see the coast, but the view isn't our priority.",
      'Asientos, máximo diez minutos y acceso sin escaleras. La vista es negociable.',
      'La vista es indispensable y pueden caminar quince minutos.',
      'El cansancio les impide participar.',
    ],
    [
      "We need a ramp. I'd like a view, but we can meet inside.",
      'Rampa obligatoria, vista opcional.',
      'Vista obligatoria.',
      'No pueden salir.',
    ],
    [
      'We must have seats. A short walk would be lovely, but the seats matter more.',
      'Asientos indispensables, paseo opcional.',
      'Paseo indispensable.',
      'No pueden caminar.',
    ],
    [
      "We need shelter. I'd prefer the park, but the library is an alternative.",
      'Resguardo indispensable, parque opcional.',
      'Solo sirve el parque.',
      'La biblioteca está cerrada.',
    ],
  ],
);
export const brief = input(
  'decision',
  'brief',
  'brief',
  'Guía · Informe de las 08:50. Resume la ventaja y la nueva limitación para después de las nueve.',
  'Distingue la impresión de una persona de una decisión del lugar. Revisa el acceso en el horario de la salida.',
  ['risk_time', 'risk_inference'],
  [
    [
      "Sam says the sky looks clear. The sheltered path is open and has seats. However, the park just sent a new notice. From nine, the south entrance will be closed for repairs. The only alternative is a fifteen-minute walk from the north. Given the group's ten-minute limit, even the sheltered route won't work for this outing. The exposed section is still closed. Check your sailing before you suggest the ferry. If we postpone, we could meet inside to compare photos.",
      'Hay asientos, pero desde las nueve el único acceso requiere quince minutos. El cielo despejado no levanta el cierre.',
      'A las nueve reabre la entrada sur y bastan ocho minutos.',
      'Sam confirmó la reapertura del tramo expuesto.',
    ],
    [
      'The bridge has seats, but the ramp closes at nine. The other entrance has stairs.',
      'Hay asientos, pero a partir de las nueve solo quedan escaleras.',
      'La rampa abre a las nueve.',
      'Los asientos garantizan el acceso.',
    ],
    [
      'The garden has shelter and a lovely view. The new notice says the lift will stop at noon. After that, the only way inside is up the stairs. Some people think we can use the ramp, but it is closed for repairs.',
      'Hay resguardo, pero después del mediodía solo hay escaleras.',
      'El ascensor empieza a funcionar al mediodía.',
      'La opinión de los visitantes confirma la rampa.',
    ],
    [
      'The crossing is short and the seats are available. The crew says the service will stop after lunch. We could leave early, but the team cannot meet before two.',
      'Hay asientos y el trayecto es corto, pero el equipo llega demasiado tarde.',
      'El servicio empieza después del almuerzo.',
      'La disponibilidad de asientos confirma una salida a las dos.',
    ],
  ],
);
export const weigh = input(
  'decision',
  'weigh',
  'recommend-risk',
  'Compara el plano, el aviso y el límite del grupo. ¿Qué cambia para la salida?',
  'Comprueba cuándo entra en vigor la restricción y cuánto tarda la alternativa.',
  ['risk_superseded', 'risk_access'],
  [
    [
      'Map · 08:20. South ramp, eight minutes. North access, fifteen.\nPark · 08:45. South access closed from nine. No change to the exposed section.\nGroup · No stairs, seats and ten minutes at most. The outing starts after nine. The ferry is an option only with a confirmed sailing.',
      'Descarta la caminata. Solo considera un ferry confirmado o aplaza.',
      'Usa la rampa sur porque aparece en el plano.',
      'Usa la entrada norte porque está abierta.',
    ],
    [
      'Map. Short path open. Notice. Path now closed. Team. No stairs. Only steps remain.',
      'Descartar la caminata.',
      'Conservar el atajo.',
      'Usar las escaleras.',
    ],
    [
      'Plan. Bus at noon. Update. Bus suspended. Group. The train has no seats. We need seats.',
      'Aplazar.',
      'Usar el autobús.',
      'Usar el tren.',
    ],
    [
      'Map. East gate open. New notice. East gate closed. West gate has a ramp. Team. Step-free access required.',
      'Usar el acceso oeste.',
      'Usar el este.',
      'Ignorar la rampa y usar escalones.',
    ],
  ],
  true,
);
export const outlook = input(
  'event',
  'outlook',
  'event',
  'Radio vecinal · 17 de mayo. Distingue la previsión, el requisito de Mia y la preferencia de Leo.',
  'Identifica quién habla en cada parte del informe y qué puede decidir.',
  ['risk_source', 'risk_probability'],
  [
    [
      "Here's the outlook for the outdoor photography workshop. Rain is possible during the afternoon. That doesn't mean the event has been canceled. Mia, the organizer, expects twenty visitors, including wheelchair users. She needs step-free access for everyone. Leo would prefer to keep the whole group together so that visitors can compare their photos. Mia likes that idea, although she says two smaller sessions could work. We still need the venue notice before we can decide where to meet.",
      'Posible lluvia. Mia necesita acceso sin escalones para veinte. Leo prefiere un solo turno.',
      'Leo exige dos turnos y Mia prefiere escaleras.',
      'La radio confirmó lluvia y canceló el taller.',
    ],
    [
      'Rain is likely. Mia needs a ramp. Leo prefers the library.',
      'Lluvia probable, rampa necesaria y biblioteca preferida.',
      'Leo exige la rampa.',
      'Lluvia confirmada.',
    ],
    [
      'Showers may start after lunch. Mia needs seats for twelve. Leo would prefer a morning session.',
      'Posibles chubascos, doce asientos y preferencia por la mañana.',
      'Mia exige un turno matutino.',
      'Chubascos confirmados.',
    ],
    [
      'Light winds are expected. Mia needs shelter for the class. Leo suggests the hall, although the booking is still open.',
      'Se prevé viento leve. Mia pide resguardo y Leo sugiere el salón.',
      'Mia exige el salón.',
      'La reserva está confirmada.',
    ],
  ],
);
export const venue = input(
  'event',
  'venue',
  'event',
  'Aviso de la sede · ¿Qué se sabe y qué debes consultar antes de reservar?',
  'Cruza el cupo por turno con el número de personas. Busca el dato que falta.',
  ['risk_scope', 'risk_inference'],
  [
    [
      'May 17 · 09:00 · Community center\nFrom one this afternoon the courtyard is closed for repairs, even if the weather improves. The hall holds twelve people per session. We can offer two sessions, at two and at three. Confirm before noon. The booking form has no information about the ramp.',
      'Patio cerrado por obras. Hay cupo en dos turnos. Falta comprobar la rampa antes del mediodía.',
      'El salón admite veinte personas por turno.',
      'Si no llueve pueden usar el patio.',
    ],
    [
      'Garden closed. Studio holds ten. Two sessions. No information on the lift.',
      'Dos turnos de diez. Preguntar por el ascensor.',
      'Un turno de veinte.',
      'El ascensor está fuera de servicio.',
    ],
    [
      'Hall closed. Library holds twenty. Confirm by two. No information about seats.',
      'Caben veinte. Preguntar por asientos antes de las dos.',
      'Caben doce.',
      'El salón está abierto.',
    ],
    [
      'The park is closed. The school can offer a room for twelve at noon. We still need to check access.',
      'Sala para doce al mediodía. Falta consultar el acceso.',
      'Sala para veinte.',
      'El acceso está confirmado.',
    ],
  ],
  true,
);
