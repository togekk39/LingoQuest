import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
  StoryHotspot,
} from '../../packages/offline-engine/src/story';
import { miamiChapter } from './miami-missions';
import { miamiPhoto } from './miami-scenarios';

export const miamiHongKongInvitation = {
  destinationId: 'new-york',
  itemId: 'miami-hong-kong-invitation',
  eventId: 'miami-hong-kong-invitation-read',
  name: 'Invitación para Hong Kong',
  description:
    'El grupo de Hong Kong invita a los viajeros a intercambiar historias junto al puerto Victoria y comparar rutas para el próximo encuentro.',
};

const meetupNote = 'miami-meetup-note';
const photoNote = 'miami-photo-note';
const photoMission = 'miami-photo';
const badge = 'miami-exchange-badge';
const lisbonPostcard: StoryCondition = { type: 'item', id: 'lisbon-miami-postcard' };
const readInvitation: StoryCondition = { type: 'event', id: miamiHongKongInvitation.eventId };
const completed = (id: string): StoryCondition => ({ type: 'completedMission', id });
const pending = (condition: StoryCondition): StoryCondition => ({ ...condition, not: true });
const show = (id: string): StoryEffect => ({ type: 'dialogue', id });
const go = (id: string): StoryEffect => ({ type: 'scene', id: `${id}-scene` });
const close = {
  id: 'close',
  label: 'Volver a la escena',
  effects: [{ type: 'closeDialogue' }],
} as const;

const stops = [
  {
    npc: 'kim',
    art: 'cover',
    label: 'Saludar a Kim',
    description:
      'Tu grupo llega al centro de Miami, junto a la bahía Vizcaína. Lee la postal de Inês y saluda a los anfitriones del intercambio.',
    line: {
      en: "Hi! I'm Kim. Welcome to Miami. Is that a postcard from Inês?",
      es: '¡Hola! Soy Kim. Bienvenidos a Miami. ¿Esa es una postal de Inês?',
    },
  },
  {
    npc: 'nico',
    art: 'cover',
    label: 'Conocer las experiencias del grupo',
    description:
      'Kim y Nico están en la mesa del intercambio. Quieren reunir historias para mostrar a los demás viajeros qué pueden hacer cerca de la bahía.',
    line: {
      en: 'What should we share with the group? Ask Kim and me about our experiences.',
      es: '¿Qué compartimos con el grupo? Pregúntales a Kim y a mí por nuestras experiencias.',
    },
  },
  {
    npc: 'kim',
    art: 'miami-photo-table',
    label: 'Investigar las historias de las fotos',
    description:
      'Ya sabes qué historias quieren compartir Kim y Nico. Lee las etiquetas incompletas del álbum y pregunta qué pasó, dónde y cuándo.',
    line: {
      en: 'The photos need captions. Nico and I can tell you what happened.',
      es: 'Las fotos necesitan pies de foto. Nico y yo podemos contarte qué pasó.',
    },
  },
  {
    npc: 'nico',
    art: 'miami-photo-table',
    label: 'Preparar la salida',
    description:
      'Con el álbum listo, revisen los preparativos de la salida del intercambio. Kim tiene los boletos y Nico revisa los documentos. Quedan tareas para el resto del grupo.',
    line: {
      en: "Let's check what we have before we leave. Kim has the ticket information.",
      es: 'Veamos qué tenemos antes de salir. Kim tiene la información de los boletos.',
    },
  },
  {
    npc: 'ana',
    art: 'miami-picnic',
    label: 'Ayudar al club del día de campo',
    description:
      'En Bayfront Park, un club vecinal va a hacer un día de campo. Ana y Luis necesitan reunir sus cosas y compartir una historia con quienes llegan por primera vez.',
    line: {
      en: 'Hi, I’m Ana. This is Luis. Could you help us get ready for our picnic?',
      es: 'Hola, soy Ana. Él es Luis. ¿Nos ayudas a preparar el día de campo?',
    },
  },
] as const;

const sceneObjects: (readonly StoryHotspot[])[] = [
  [
    {
      id: 'miami-lisbon-postcard-open',
      kind: 'object',
      label: 'Ver la postal de Inês',
      position: { x: 73, y: 46 },
      requires: [lisbonPostcard],
      effects: [show('miami-lisbon-postcard')],
    },
    {
      id: 'miami-lisbon-postcard-copy-open',
      kind: 'object',
      label: 'Leer una copia de la postal de Inês',
      position: { x: 73, y: 46 },
      requires: [pending(lisbonPostcard)],
      effects: [show('miami-lisbon-postcard')],
    },
    {
      id: 'miami-arrival-luz-open',
      kind: 'npc',
      npcId: 'luz',
      label: 'Hablar con Luz',
      position: { x: 25, y: 38 },
      effects: [show('miami-arrival-luz')],
    },
  ],
  [],
  [
    {
      id: 'miami-photo-table-open',
      kind: 'object',
      label: 'Ver el álbum de fotos',
      position: { x: 73, y: 42 },
      requires: [pending(completed(photoMission))],
      effects: [show('miami-photo-table')],
    },
    {
      id: 'miami-photo-table-verified-open',
      kind: 'object',
      label: 'Ver el álbum de fotos',
      position: { x: 73, y: 42 },
      requires: [completed(photoMission)],
      effects: [show('miami-photo-table-verified')],
    },
  ],
  [
    {
      id: 'miami-checklist-open',
      kind: 'object',
      label: 'Leer la nota de preparativos',
      position: { x: 73, y: 42 },
      effects: [show('miami-checklist')],
    },
  ],
  [],
];

const missions = miamiChapter.missions;

export const miamiAdventure = {
  id: miamiChapter.id,
  revision: miamiChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'kim', name: 'Kim', role: 'Anfitriona del intercambio y encargada de los boletos' },
    { id: 'nico', name: 'Nico', role: 'Anfitrión del intercambio y encargado de los documentos' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
    { id: 'ana', name: 'Ana', role: 'Integrante del club del día de campo' },
    { id: 'luis', name: 'Luis', role: 'Integrante del club del día de campo' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: lisbonPostcard.id,
      kind: 'souvenir',
      name: 'Postal para Miami',
      description:
        'Inês te invita a compartir con los viajeros de Miami lo que aprendiste en Lisboa.',
    },
    {
      id: meetupNote,
      kind: 'story',
      name: 'Nota del intercambio',
      description:
        'Kim reúne las fotos y tiene a su cargo los boletos. Nico reúne historias de actividades al aire libre y revisa los documentos. Entre todos van a preparar una salida.',
    },
    {
      id: photoNote,
      kind: 'story',
      name: 'Etiquetas del álbum',
      description:
        'Dirige a los viajeros a la libreta del álbum para consultar las fechas, lugares y actividades que verificaste con sus autores.',
    },
    {
      id: badge,
      kind: 'souvenir',
      name: 'Insignia del intercambio de Miami',
      description: 'Ana y Luis te agradecen por ayudar al club a organizar el día de campo.',
    },
    {
      id: miamiHongKongInvitation.itemId,
      kind: 'story',
      name: miamiHongKongInvitation.name,
      description: miamiHongKongInvitation.description,
    },
  ],
  quests: missions.map(({ id, title, objective }, index) => ({
    id: `${id}-quest`,
    kind: 'main',
    title,
    description: objective,
    ...(index > 0 && { requires: [completed(missions[index - 1].id)] }),
    goals: [
      { id: 'activity', label: objective, requires: [completed(id)] },
      ...(index === stops.length - 1
        ? [
            {
              id: 'invitation',
              label: 'Guarda la invitación del grupo de Hong Kong.',
              requires: [readInvitation],
            },
          ]
        : []),
    ],
    ...(index === 0 && { rewardItems: [meetupNote] }),
    ...(index === 2 && { rewardItems: [photoNote] }),
    ...(index === stops.length - 1 && { rewardItems: [badge, miamiHongKongInvitation.itemId] }),
  })),
  scenes: missions.map(({ id, place }, index) => {
    const { art, npc, label, description } = stops[index];
    const next = missions[index + 1];
    const previous = missions[index - 1];
    return {
      id: `${id}-scene`,
      title: place,
      art,
      description,
      hotspots: [
        {
          id: `${id}-open`,
          kind: 'npc',
          npcId: npc,
          label,
          position: { x: 40, y: 67 },
          requires: [pending(completed(id))],
          effects: [show(`${id}-intro`)],
        },
        ...sceneObjects[index],
        next
          ? {
              id: `${id}-next`,
              kind: 'exit',
              label: stops[index + 1].label,
              position: { x: 87, y: 77 },
              requires: [completed(id)],
              effects: [go(next.id)],
            }
          : {
              id: 'miami-hong-kong-open',
              kind: 'object',
              label: 'Ver la invitación para Hong Kong',
              position: { x: 78, y: 66 },
              requires: [completed(id)],
              effects: [show('miami-hong-kong-invite')],
            },
        ...(previous
          ? [
              {
                id: `${id}-back`,
                kind: 'exit' as const,
                label: 'Volver a la escena anterior',
                position: { x: 13, y: 81 },
                effects: [go(previous.id)],
              },
            ]
          : []),
      ],
    };
  }),
  dialogues: [
    ...missions.flatMap(({ id, title, success }, index) => {
      const { npc, description, line } = stops[index];
      const next = missions[index + 1];
      return [
        {
          id: `${id}-intro`,
          npcId: npc,
          text: description,
          line,
          canRepair: true as const,
          choices: [
            {
              id: `${id}-start`,
              label: title,
              effects: [
                { type: 'startQuest' as const, id: `${id}-quest` },
                { type: 'encounter' as const, id },
              ],
            },
            close,
          ],
        },
        {
          id: `${id}-finished`,
          npcId: npc,
          text: success,
          choices: [
            {
              id: `${id}-continue`,
              label: next ? stops[index + 1].label : 'Leer la invitación para Hong Kong',
              effects: [next ? go(next.id) : show('miami-hong-kong-invite')],
            },
            close,
          ],
        },
      ];
    }),
    {
      id: 'miami-lisbon-postcard',
      title: 'Postal de Inês',
      text: 'Inês dibujó un tranvía junto al río Tajo. Al reverso te pidió que contaras al grupo de Miami cómo habían cambiado un plan en Lisboa sin cancelar el encuentro.',
      choices: [close],
    },
    {
      id: 'miami-arrival-luz',
      npcId: 'luz',
      text: 'Luz te acompaña a la mesa del intercambio.',
      line: {
        en: 'Remember the rain in Lisbon? We changed where we met, and we could still get together.',
        es: '¿Recuerdas la lluvia en Lisboa? Cambiamos el lugar del encuentro y pudimos reunirnos.',
      },
      choices: [close],
    },
    {
      id: 'miami-photo-table',
      title: 'Álbum del intercambio',
      text: 'La primera imagen muestra un paseo junto a un museo y lleva la firma de Kim. La otra muestra kayaks en el agua y lleva la firma de Nico. Quedan espacios para escribir el lugar y el mes de cada historia.',
      choices: [close],
    },
    {
      id: 'miami-photo-table-verified',
      title: 'Etiquetas del álbum',
      text: miamiPhoto.facts
        .flatMap(({ personId, detail }) => {
          const person = miamiPhoto.participants.find(({ id }) => id === personId);
          return person && detail ? [`${person.name} · ${detail.reply.es}`] : [];
        })
        .join('\n\n'),
      choices: [close],
    },
    {
      id: 'miami-checklist',
      title: 'Nota de preparativos',
      text: 'Para esta salida ficticia bastan los boletos digitales. Las copias impresas son opcionales. La lista de la libreta separa ambas cosas e indica quién se ocupa de cada tarea.',
      choices: [close],
    },
    {
      id: 'miami-hong-kong-invite',
      npcId: 'ana',
      text: miamiHongKongInvitation.description,
      line: {
        en: 'Our friends in Hong Kong want to hear your stories. They’re planning a meetup by Victoria Harbour.',
        es: 'Nuestros amigos en Hong Kong quieren escuchar tus historias. Están preparando un encuentro junto al puerto Victoria.',
      },
      choices: [
        {
          id: 'miami-save-hong-kong-invite',
          label: 'Guardar la invitación para Hong Kong',
          requires: [pending(readInvitation)],
          effects: [
            { type: 'event', id: miamiHongKongInvitation.eventId },
            { type: 'closeDialogue' },
          ],
        },
        close,
      ],
    },
  ],
  encounters: missions.map(({ id }, index) => ({
    id,
    missionId: id,
    npcId: stops[index].npc,
    onFinish: [show(`${id}-finished`)],
  })),
} satisfies StoryDefinition;
