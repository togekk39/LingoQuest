import { clockLabel } from '@lingoquest/contracts';
import type { MuseumDefinition } from '@lingoquest/course-pack';
import { meaning } from './paris-activities';

export const museum: MuseumDefinition = {
  version: 1,
  activities: {
    photos: {
      title: 'Photo exhibit',
      feature: 'Old photos show everyday life in Paris.',
      audience: 'Visitors who love history',
      start: 610,
      duration: 20,
      walk: 5,
      places: 8,
      accessible: true,
    },
    carving: {
      title: 'Sculpture gallery',
      feature: 'Meet artists who work with wood.',
      audience: 'Visitors who like sculpture',
      start: 615,
      duration: 20,
      walk: 5,
      places: 3,
      accessible: false,
    },
    workshop: {
      title: 'Interactive workshop',
      feature: 'Make prints with ink and paper.',
      audience: 'Visitors who prefer making things',
      start: 615,
      duration: 20,
      walk: 5,
      places: 6,
      accessible: true,
    },
  },
  visitors: [
    {
      name: 'Nina',
      interest: 'Fotos antiguas de la vida cotidiana',
      choice: 'photos',
      reasons: ['old photos', 'everyday life'],
    },
    {
      name: 'Alex',
      interest: 'Esculturas de madera y conversación con artistas',
      choice: 'carving',
      reasons: ['wood sculptures', 'meet the artists'],
    },
  ],
  group: { ready: 605, deadline: 645, size: 5, stepFree: true },
  preferences: { Sam: 'photos', Luz: 'workshop' },
};
export const brochure =
  Object.values(museum.activities)
    .map(
      (a) =>
        a.title +
        ' · ' +
        clockLabel(a.start) +
        '–' +
        clockLabel(a.start + a.duration) +
        ' · ' +
        a.places +
        ' places · ' +
        (a.accessible ? 'Step-free access' : 'Stairs only') +
        '\n' +
        a.feature +
        ' ' +
        a.audience +
        '.',
    )
    .join('\n\n') + '\n\nWalk five minutes each way.';

export const photos = meaning(
  'discover',
  'define',
  'photos',
  'listen',
  'relative_reference',
  'Escucha a Nina. ¿Qué sala describe y qué puedes descubrir allí?',
  'Busca el medio y lo que revela sobre la gente.',
  [
    [
      'Look at these pictures. They show how people lived in Paris. You can see families at work and at home.',
      'Fotografía histórica, con escenas de la vida diaria.',
      'Taller para hacer fotos de familia.',
      'Escultura sobre el trabajo en madera.',
    ],
    [
      'Look at the artists here. They carve wood and answer questions about their art.',
      'Galería de esculturas con diálogo.',
      'Taller de tinta y papel.',
      'Exposición de fotos sin artistas.',
    ],
    [
      'You can see the past in these photos. A guide tells stories about people in the streets.',
      'Historia callejera con guía.',
      'Taller para crear retratos.',
      'Galería de esculturas con guía.',
    ],
    [
      'Look at the ink and paper. In this workshop you can make prints and take one home.',
      'Taller para crear y llevarse un grabado.',
      'Sala para ver fotos antiguas.',
      'Taller para aprender a tallar.',
    ],
  ],
);
export const wood = meaning(
  'discover',
  'define',
  'wood',
  'listen',
  'relative_reference',
  'Ahora escucha a Alex. ¿Qué distingue la actividad de la anterior?',
  'Distingue lo que hace el artista de lo que hace el público.',
  [
    [
      'The artists work with wood. You can watch them carve and ask questions about their work.',
      'Los visitantes conversan con quienes tallan.',
      'Los visitantes tallan su propio grabado.',
      'Se ven fotos de artistas, sin conversación.',
    ],
    [
      'These pictures show families at home. A guide tells stories about everyday life.',
      'Un guía explica escenas familiares.',
      'Se aprende a pintar retratos.',
      'El público talla madera.',
    ],
    [
      'Here you work with ink and paper. You make prints with the artists.',
      'El público crea con los artistas.',
      'Los artistas solo muestran fotos.',
      'Se aprende a tallar.',
    ],
    [
      'The artists paint portraits. You can watch them at work and ask questions.',
      'El público observa y pregunta a retratistas.',
      'El público pinta los retratos.',
      'Hay fotos sin artistas.',
    ],
  ],
);
export const profiles = meaning(
  'visitors',
  'define',
  'profiles',
  'read',
  'visitor_match',
  'Cruza el folleto con las dos respuestas que obtuviste. Como visitas individuales, ¿qué pareja encaja?',
  'Separa las visitas individuales del requisito de acceso para los cinco.',
  [
    [
      brochure,
      'Nina vería cómo vivía la gente. Alex podría conversar con quienes tallan.',
      'Nina haría grabados. Alex vería la historia de las familias.',
      'Nina hablaría de tallas. Alex crearía grabados.',
    ],
    [
      'Sam likes wood. Luz likes photos. Meet artists in the gallery. See everyday life in the photo exhibit.',
      'Sam a la galería y Luz a la exposición.',
      'Ambos a la exposición.',
      'Sam a la exposición y Luz a la galería.',
    ],
    [
      'Luz wants to make prints. Alex wants to see old photos. The workshop has ink and paper. The exhibit shows the past.',
      'Luz al taller y Alex a la exposición.',
      'Ambos a la exposición.',
      'Alex al taller y Luz a la exposición.',
    ],
    [
      'Nina wants to meet artists. Sam likes history. A guide shows old maps in the exhibit. Talk to artists in the gallery.',
      'Nina a la galería y Sam a la exposición.',
      'Nina a la exposición y Sam a la galería.',
      'Ambos con el guía.',
    ],
  ],
);
export const review = meaning(
  'experience',
  'recommend',
  'review',
  'listen',
  'visit_review',
  '¿Qué recomienda la reseña y por qué? Busca dos motivos.',
  'Distingue la actividad sugerida, dos razones y el cupo.',
  [
    [
      'I recommend the workshop. You can make prints and take one home. It has six places.',
      'Taller, por crear algo y poder llevártelo.',
      'Taller, por ver fotos antiguas y hacer preguntas.',
      'Galería, por hacer grabados y llevártelos.',
    ],
    [
      'I recommend the gallery. You can meet the artists and ask questions. It starts at ten.',
      'Galería, para conocer a artistas y preguntarles.',
      'Galería, por las fotos y el horario.',
      'Taller, para conocer artistas y preguntarles.',
    ],
    [
      'I recommend the photo exhibit. It shows old photos and you can learn about everyday life.',
      'Exposición, por las fotos antiguas y la vida cotidiana.',
      'Exposición, por las esculturas y la música.',
      'Taller, por las fotos antiguas y la vida cotidiana.',
    ],
    [
      'I recommend the interactive class. You can learn to paint and meet local artists.',
      'Clase, para aprender a pintar y conocer artistas.',
      'Clase, para tallar y conocer artistas.',
      'Galería, para aprender a pintar y conocer artistas.',
    ],
  ],
);
export const facts = meaning(
  'experience',
  'recommend',
  'facts',
  'read',
  'visit_review',
  '¿Qué parte expresa una opinión y qué límite puedes comprobar?',
  'Contrasta la valoración con el dato que condiciona la visita.',
  [
    [
      'I think the interactive workshop is wonderful because you can make prints. It has six places and starts at 10:15.',
      'Maravilloso es una opinión. Solo hay seis lugares.',
      'Es maravilloso por definición. El cupo es una opinión.',
      'Hay seis lugares y termina a las 10:15.',
    ],
    [
      'The gallery has three places. I think the best part is the wood.',
      'La preferencia por la madera es personal. Hay tres lugares.',
      'Es la mejor sala para todos.',
      'Solo la opinión confirma el cupo.',
    ],
    [
      'The photo exhibit ends at 10:30. I think it is worth visiting because I like history.',
      'Vale la pena según quien escribe. Termina a las 10:30.',
      'Empieza a las 10:30.',
      'La valoración aparece en el horario.',
    ],
    [
      'The class starts at 10:20. I think painting is wonderful.',
      'El inicio es verificable. La valoración es personal.',
      'Termina a las 10:20.',
      'A todos les encanta pintar.',
    ],
  ],
);
export const sam = meaning(
  'decision',
  'agree-view',
  'sam',
  'listen',
  'visit_view',
  'Reunión de práctica. Escucha a Sam. ¿Qué prefiere cada persona y por qué?',
  'Identifica a quién corresponden I y you. La decisión sigue abierta.',
  [
    [
      'Luz, you prefer the workshop because we can make prints. I prefer the photo exhibit because I like history.',
      'Luz quiere crear. Sam quiere conocer el pasado.',
      'Sam quiere crear. Luz prefiere historia.',
      'Ambos quieren fotos.',
    ],
    [
      'Luz, you want to see old photos. I want to make prints in the workshop.',
      'Luz quiere fotos. Sam quiere crear.',
      'Luz quiere crear. Sam quiere fotos.',
      'Ambos quieren fotos.',
    ],
    [
      'You want to work with wood, Luz. I prefer the music class because I like singing.',
      'Luz prefiere madera. Sam prefiere cantar.',
      'Ambos prefieren música.',
      'Luz prefiere cantar. Sam prefiere madera.',
    ],
    [
      'Luz, you like music. I prefer the gallery because I want to meet artists.',
      'Luz quiere música. Sam quiere conocer artistas.',
      'Ambos quieren música.',
      'Luz quiere ver artistas. Sam quiere música.',
    ],
  ],
);
export const luz = meaning(
  'decision',
  'agree-view',
  'luz',
  'listen',
  'visit_view',
  'Luz responde. ¿Qué eligieron al final en este ensayo y qué dejaron para después?',
  'Busca el acuerdo final aunque difiera de la primera preferencia.',
  [
    [
      'Sam, I see your point. However, we have limited time. We agreed on the workshop. We will skip the photo exhibit.',
      'Taller ahora. Fotos después.',
      'Fotos ahora. Taller después.',
      'Ambas actividades ahora.',
    ],
    [
      'Sam, I agree. We chose the workshop. We will skip the exhibit and make prints.',
      'Hacer grabados y dejar la exposición.',
      'Ver fotos y dejar los grabados.',
      'Hacer ambas cosas.',
    ],
    [
      'Sam, I understand your point. We agreed on the music class. We will skip the gallery.',
      'Clase de música. No irán a la galería.',
      'Galería. Dejarán la música.',
      'Harán las dos cosas.',
    ],
    [
      'Sam, I agree that music is interesting. However, we chose the gallery. We will skip the class.',
      'Galería ahora. Clase después.',
      'Música ahora. Galería después.',
      'Harán ambas visitas.',
    ],
  ],
);
export const extraRead = meaning(
  'decision',
  'agree-view',
  'details',
  'read',
  'relative_extra',
  'Lee las dos frases. ¿Qué dato identifica y qué dato se puede quitar sin cambiar el referente?',
  'Fíjate en el nombre que precede al relativo y en las dos comas.',
  [
    [
      'The exhibit that shows old photos is upstairs. The workshop, which is on the ground floor, is accessible.',
      'Las fotos identifican. La planta baja es un dato extra.',
      'Ambas cláusulas identifican.',
      'Las fotos son un dato extra.',
    ],
    [
      'The gallery, which is nearby, is full. The artists who work with wood are here.',
      'La cercanía es extra. La madera identifica.',
      'La cercanía identifica.',
      'Ambas son extra.',
    ],
    [
      'The workshop that teaches printing is full. Our guide, who works here, is ready.',
      'El grabado identifica. El lugar de trabajo es extra.',
      'Ambas identifican.',
      'El lugar de trabajo identifica.',
    ],
    [
      'The park, which is close, is free. The exhibit which shows maps is upstairs.',
      'La cercanía es extra. Los mapas identifican.',
      'Solo la cercanía identifica.',
      'Ambas son extra.',
    ],
  ],
);
