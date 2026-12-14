import type {
  TravelChapter,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  introductions,
  line,
  missionId,
  objective,
  topicsFor,
  vocabularyFor,
  type Scene,
} from './paris-lessons';
import { activity, practice, talk, oral } from './paris-activities';
import {
  museum,
  brochure,
  photos,
  wood,
  profiles,
  facts,
  review,
  sam,
  luz,
  extraRead,
} from './paris-sources';
import {
  guess,
  artists,
  object,
  ask,
  match,
  recommendVisit,
  follow,
  advice,
  worth,
  extra,
  propose,
  confirm,
  send,
  podcast,
} from './paris-english';
function mission(
  scene: Scene,
  title: string,
  place: string,
  objectiveEs: string,
  success: string,
  intro: TravelStep,
  steps: TravelStep[],
): TravelMission {
  const [first, ...other] = topicsFor(scene);
  return {
    id: missionId(scene),
    title,
    place: 'París · ' + place,
    objective: objectiveEs,
    success,
    minutes: [10, 18],
    objectiveId: objective(first),
    ...(other.length > 0 && { additionalObjectiveIds: other.map(objective) }),
    authoredAudio: true,
    vocabulary: vocabularyFor(scene),
    steps: [intro, ...introductions[scene], ...steps],
  };
}
const transfer = activity(
  'share',
  'agree-view',
  'summary',
  'club-message',
  'visit_summary',
  'Comprueba si reconociste las dos posturas, explicaste el motivo y la renuncia, y acordaste un siguiente paso.',
  {
    prompt:
      'Mensaje libre al club escolar. Una persona quiere música y otra prefiere deportes. Tienen diez minutos. Hay un episodio de canciones de ocho minutos y uno de deportes de veinte. Escribe un párrafo de cuatro a seis frases. Describe la opción, reconoce la otra opinión, explica la decisión y cuándo la comentarán.',
    answers: [
      'You prefer sports, but we have ten minutes. I recommend the podcast that features songs because it is short and we love music. We chose music. We will discuss it after class.',
    ],
  },
);
transfer.exercise.ungradable = {
  feedbackEs:
    transfer.exercise.feedbackEs +
    ' Autoevaluación sin puntaje. Una persona puede revisar tu texto libre.',
};
const rehearsal = activity(
  'discover',
  'define',
  'define',
  'rehearse',
  'relative_reference',
  'Une la pista con el objeto. Los mapas identifican la exposición.',
  {
    prompt: 'Ensayo guiado. ¿Qué lugar muestra mapas?',
    passage: 'The workshop teaches printing. The exhibit shows maps.',
    answers: ['La exposición.'],
    distractors: ['El taller.', 'Los dos.'],
  },
  'practice',
);
export const parisChapter: TravelChapter = {
  id: 'paris',
  revision: 7,
  studySnapshots: true,
  museum,
  title: 'Una exposición para el grupo',
  stamp: 'París',
  postcard: 'Invitación para Estambul',
  collectible: 'Invitación para Estambul',
  message:
    'Alex te invita a compartir en Estambul, Türkiye, la serie de fotos que el grupo presentó en París.',
  missions: [
    mission(
      'discover',
      'Descubre las exposiciones',
      'Recepción',
      'Da dos pistas para que tus compañeros identifiquen las actividades.',
      'Sam y Luz ya pueden distinguir las salas.',
      talk(
        'arrival',
        'Nina',
        'Tú, Sam y Luz llegan al intercambio internacional de fotografía comunitaria en París. En recepción conocen a Nina y Alex. El museo, las actividades y sus condiciones son ficticios.',
        'Alex and I are visiting the museum too. Shall we look around?',
        'Alex y yo también estamos de visita en el museo. ¿Damos una vuelta?',
      ),
      [
        rehearsal,
        talk(
          'brochure',
          'Alex',
          brochure,
          'Can you tell the activities apart?',
          '¿Distingues las actividades?',
        ),
        photos,
        wood,
        guess,
        artists,
        object,
        oral(
          'define',
          'clues',
          'Da dos pistas distintas en voz alta. Describe lo que se ve en una sala y lo que se hace en otra. Comprueba si se identifican sin nombrarlas.',
          'An exhibit that shows everyday life. A workshop which teaches printing.',
        ),
      ],
    ),
    mission(
      'visitors',
      'Conoce a los visitantes',
      'Punto de encuentro',
      'Averigua dos intereses y dos requisitos. Cruza las respuestas con el folleto.',
      'Ya sabes qué ofrecer a cada visitante y qué necesita el grupo.',
      talk(
        'visitors-intro',
        'Luz',
        'Los cinco se reúnen antes de elegir. Pregunta en inglés a cada visitante por sus intereses. El grupo también tiene requisitos de acceso y horario.',
        'What matters to each of us?',
        '¿Qué le importa a cada uno?',
      ),
      [
        oral(
          'define',
          'ask',
          'Pregunta en voz alta a cada visitante qué le interesa y confirma una necesidad del grupo.',
          'Nina, what do you like? Alex, what are you interested in? Do we need step-free access?',
        ),
        ask,
        profiles,
        match,
      ],
    ),
    mission(
      'experience',
      'Recomienda una experiencia',
      'Mesa de orientación',
      'Recomienda una visita personal por dos motivos y aclara cuándo termina.',
      'Tu visitante recibió una propuesta personalizada.',
      talk(
        'recommend-intro',
        'Alex',
        'Piensa en una visita individual para otro día con el mismo programa. Este consejo no reserva una sala para los cinco.',
        'Can you explain why it would suit me?',
        '¿Puedes explicar por qué sería adecuada para mí?',
      ),
      [
        review,
        facts,
        advice,
        worth,
        recommendVisit,
        follow,
        oral(
          'recommend',
          'reason',
          'Repite tu recomendación en voz alta. Comprueba los dos motivos y contesta la pregunta sobre la hora de finalización. Adapta el modelo a tu elección.',
          'For Nina, I recommend visiting the photo exhibit because it shows old photos and everyday life. It ends at ten thirty.',
        ),
      ],
    ),
    mission(
      'decision',
      'Opiniones distintas, una decisión',
      'Patio del museo',
      'Responde a otra opinión y confirma un plan viable para los cinco.',
      'La decisión y el horario quedaron confirmados.',
      talk(
        'decision-intro',
        'Sam',
        'Primero escucha dos turnos de una reunión de ensayo. Luego decidirás por tu grupo. Hoy salimos de recepción a las 10:05. Se necesitan cinco lugares, acceso sin escalones y regreso a más tardar a las 10:45.',
        'We can only choose one activity today.',
        'Hoy solo podemos elegir una actividad.',
      ),
      [
        extraRead,
        extra,
        sam,
        luz,
        talk(
          'minutes',
          'Luz',
          'Acta de hoy · Sam quiere explorar la historia de París. Luz quiere hacer grabados. Los dos aceptan ceder si se respeta el acceso y el horario. Hay que asistir a la sesión completa.',
          'I prefer making prints. Sam wants to see the old photos. Which should we do?',
          'Prefiero hacer grabados. Sam quiere ver las fotos antiguas. ¿Qué hacemos?',
        ),
        propose,
        confirm,
        oral(
          'agree-view',
          'negotiate',
          'Habla con la persona que cedió. Reconoce su preferencia, da tu motivo, explica la renuncia y confirma el acuerdo.',
          'Sam, I understand why you prefer the photo exhibit, but I prefer the workshop because we can make prints. We agreed on the workshop.',
        ),
      ],
    ),
    mission(
      'share',
      'Comparte la decisión',
      'Mesa de intercambio',
      'Resume la recomendación inicial y el acuerdo. Adapta la estrategia al club escolar.',
      'El grupo recibió tu mensaje y compartió sus fotos de París.',
      talk(
        'share-intro',
        'Sam',
        'Escribe al equipo que coordina el intercambio. Usa tus notas. Al final llevarás lo aprendido a un club escolar.',
        'Please tell the group what we decided and why.',
        'Dile al grupo qué decidimos y por qué.',
      ),
      [send, podcast, transfer],
    ),
  ],
};
export const parisPractice = practice;
