import type {
  TravelChapter,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  introductions,
  missionId,
  objective,
  topics,
  vocabularyFor,
  type Scene,
} from './istanbul-lessons';
import { oral, practice, talk, make } from './istanbul-activities';
import { branches, lodging } from './istanbul-case';
import {
  maya,
  timeline,
  rules,
  offers,
  compare,
  counter,
  message,
  reply,
} from './istanbul-sources';
import {
  background,
  plural,
  account,
  ask,
  request,
  could,
  complaint,
  select,
  details,
  conditional,
  accept,
  reference,
  write,
  delivery,
  free,
} from './istanbul-english';

function mission(
  scene: Scene,
  title: string,
  place: string,
  goal: string,
  success: string,
  intro: TravelStep,
  steps: TravelStep[],
): TravelMission {
  const [topic, ...rest] = topics[scene];
  return {
    id: missionId(scene),
    title,
    place: 'Estambul · ' + place,
    objective: goal,
    success,
    minutes: [12, 22],
    objectiveId: objective(topic),
    ...(rest.length && { additionalObjectiveIds: rest.map(objective) }),
    authoredAudio: true,
    vocabulary: vocabularyFor(scene),
    steps: [intro, ...introductions[scene], ...steps],
  };
}
const rehearsal = make(
  {
    scene: 'incident',
    topic: 'background',
    key: 'background',
    name: 'rehearse',
    errors: ['incident_order'],
    feedback: 'El teléfono sonó durante la lectura.',
  },
  {
    prompt: 'Ensayo guiado. ¿Qué estaba ocurriendo cuando sonó el teléfono?',
    passage: 'I was reading when the phone rang.',
    answers: ['La lectura.'],
    other: ['Una llamada.', 'La llegada.'],
  },
  'practice',
);
export const istanbulChapter: TravelChapter = {
  id: 'rome',
  revision: 20,
  studySnapshots: true,
  lodging,
  title: 'Un cambio de habitación',
  stamp: 'Estambul',
  postcard: 'Invitación para El Cairo',
  collectible: 'Invitación para El Cairo',
  message: 'Maya te invita a llevar las fotos del Bósforo a un intercambio en El Cairo, Egipto.',
  missions: [
    mission(
      'incident',
      '¿Qué pasó?',
      'Muelle del Bósforo',
      'Ordena tres hechos y entrega tu relato a recepción.',
      'Recepción recibió tu relato. La reparación sigue pendiente.',
      talk(
        'arrival',
        'Maya',
        'Sam, Luz y tú cruzan el Bósforo en ferry, del lado europeo al asiático de Estambul, Türkiye. Conocen a Maya en el intercambio de fotografía. Maya y tú comparten una reserva para dos. Sam y Luz se alojan aparte. El alojamiento, los horarios, el incidente, las tarifas y las reglas son ficticios.',
        'Welcome to Istanbul! We need to report a problem with our accommodation.',
        '¡Te damos la bienvenida a Estambul! Tenemos que reportar un problema con nuestro alojamiento.',
      ),
      [
        rehearsal,
        maya,
        timeline,
        background,
        plural,
        account,
        oral(
          'background',
          'retell',
          'Cuéntale a Luz qué hacías, qué notaste y cuándo lo reportaste. Compara el orden y los tiempos verbales.',
          'I was unpacking when I noticed a leak. I reported it to reception at three fifteen.',
        ),
      ],
    ),
    mission(
      'booking',
      'Revisa la reserva',
      'Habitación',
      'Cruza tres fuentes y consulta cuatro datos a Deniz.',
      'Las respuestas de Deniz ya están en tu libreta. No has cambiado la reserva.',
      talk(
        'booking-intro',
        'Deniz',
        'El personal de recepción revisa tu reserva ficticia. El grupo necesita una solución antes de las 16:00 de hoy.',
        'What would you like to check?',
        '¿Qué te gustaría verificar?',
      ),
      [
        rules,
        ask,
        oral(
          'negotiate',
          'inquiry',
          'Pregunta en voz alta si hoy pueden reparar la habitación y si hay otra doble. Haz una pausa entre preguntas.',
          'Can you repair our room today? Is another double room available here?',
        ),
      ],
    ),
    mission(
      'solution',
      'Pide una solución',
      'Recepción',
      'Explica el impacto, pide una solución y compara tres ofertas.',
      'Hay dos opciones que respetan la reserva. Aún falta negociar.',
      talk(
        'solution-intro',
        'Sam',
        'Ensaya dos maneras de pedir un cambio. Después envía tu reclamo real a Deniz.',
        'How does the leak affect your stay?',
        '¿Cómo afecta la gotera a su estadía?',
      ),
      [
        request,
        could,
        complaint,
        oral(
          'negotiate',
          'complain',
          'Habla con Deniz. Explica el daño, su efecto y la solución concreta que necesitas.',
          'There is a leak. We cannot stay in the room. Would it be possible to move to another double room?',
        ),
        offers,
        compare,
      ],
    ),
    mission(
      'agreement',
      'Negocia el acuerdo',
      'Vestíbulo',
      'Elige, escucha una contrapropuesta y aclara las condiciones antes de aceptar.',
      'Aceptaste una solución. El personal aún tiene que cumplir lo prometido.',
      talk(
        'agreement-intro',
        'Luz',
        'En tu libreta figuran la reserva y las opciones. Hay una condición adicional para cada doble.',
        'Which offer works for both of you?',
        '¿Qué oferta les sirve a los dos?',
      ),
      [
        select,
        ...branches.flatMap((b) => [
          counter(b),
          details(b),
          conditional(b),
          oral(
            'negotiate',
            'counter-' + b,
            'Responde a Deniz. Acepta la condición solo si el precio no cambia y confirma el detalle práctico.',
            b === 'here'
              ? 'If the price stays the same, we could wait in the lobby. Could you store our bags?'
              : 'If the price stays the same, we could walk there. Could you send the address?',
            b,
          ),
          accept(b),
        ]),
      ],
    ),
    mission(
      'followup',
      'Confirma por escrito',
      'Mesa de intercambio',
      'Verifica la respuesta y deja constancia. Practica también con una entrega.',
      'El acuerdo quedó por escrito. El recibo sigue pendiente. Maya tiene una invitación para el grupo.',
      talk(
        'followup-intro',
        'Maya',
        'Deniz dejó un mensaje de voz y respondió por escrito. Confirma lo prometido sin dar por terminada la gestión.',
        'Could you check the message and write back?',
        '¿Podrías revisar el mensaje y responder?',
      ),
      [
        reference,
        ...branches.flatMap((b) => [
          message(b),
          reply(b),
          oral(
            'followup',
            'summary-' + b,
            'Resume tu acuerdo, identifica a la persona responsable y pregunta por el recibo. Comprueba el plazo.',
            b === 'here'
              ? 'We agreed on the double room here. Deniz will store our bags by a quarter to four. Could you confirm when we will get the receipt?'
              : 'We agreed on the double room nearby. Deniz will send directions by half past three. Could you confirm when we will get the receipt?',
            b,
          ),
          write(b),
        ]),
        delivery,
        free,
      ],
    ),
  ],
};
export const istanbulPractice = practice;
