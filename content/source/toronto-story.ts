import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  hongKongTorontoHandoff,
  torontoLondonHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { torontoChapter } from './toronto-missions';
import { line } from './toronto-lessons';

const invitationName = 'Invitación para Londres';
const invitationDescription = torontoChapter.message;
const incoming: StoryCondition = { type: 'item', id: hongKongTorontoHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: torontoLondonHandoff.readEvent };
const completed = (id: string): StoryCondition => ({ type: 'completedMission', id });
const missing = (condition: StoryCondition): StoryCondition => ({ ...condition, not: true });
const go = (id: string): StoryEffect => ({ type: 'scene', id: `${id}-scene` });
const show = (id: string): StoryEffect => ({ type: 'dialogue', id });
const close = {
  id: 'close',
  label: 'Volver a la escena',
  effects: [{ type: 'closeDialogue' }],
} as const;
const stops = [
  {
    npc: 'taylor',
    label: 'Hablar con Taylor',
    description:
      'Sam y Luz te esperan junto al directorio del centro comunitario. En recepción, Taylor tiene la lista de equipos por sala.',
    line: line(
      'Welcome! I am Taylor. Are you here for the art class?',
      '¡Hola! Soy Taylor. ¿Vienen a la clase de arte?',
    ),
  },
  {
    npc: 'taylor',
    label: 'Pedir el formulario a Taylor',
    description: 'Taylor deja un formulario en el mostrador y te acerca un bolígrafo.',
    line: line(
      'There are three spots left. Shall we sign you up?',
      'Quedan tres cupos. ¿Te inscribimos?',
    ),
  },
  {
    npc: 'taylor',
    label: 'Llamar a recepción',
    description:
      'Un cambio en tu turno de trabajo te impide llegar a la hora de la reserva. Llama a Taylor.',
    line: line('Front desk. How can I help you?', 'Recepción. ¿En qué puedo ayudarte?'),
  },
  {
    npc: 'luz',
    label: 'Comparar agendas con Luz',
    description: 'Hay dos reuniones a la misma hora. Luz no puede cambiar la suya.',
    line: line(
      'Sam and I both need to see you on Saturday.',
      'Sam y yo tenemos que verte el sábado.',
    ),
  },
  {
    npc: 'sam',
    label: 'Leer el mensaje con Sam',
    description:
      'Taylor les propone una cena. Después del mensaje, Sam te acompaña a la tienda de arte.',
    line: line('Can we all make it to dinner?', '¿Todos podemos ir a la cena?'),
  },
];
const objects = [
  [
    'Consultar el directorio',
    'Directorio · La entrada oeste es accesible. Pregunta en recepción por el equipo de cada sala.',
  ],
  [
    'Examinar el formulario',
    'Formulario de arte · Apellido, actividad e identificación. Puedes usar un apellido ficticio.',
  ],
  [
    'Ver la reserva',
    'Reserva T42 · Sábado 12 a las 9. La mañana del sábado tiene otros dos horarios.',
  ],
  [
    'Abrir la agenda',
    'Sábado 12 · 15:00 a 16:00. Entrega con Luz. La reunión de fotos con Sam se puede mover.',
  ],
  [
    'Revisar el recibo',
    'Tienda de arte · El recibo dice bolsa azul. La que te entregaron es roja.',
  ],
];
const missions = torontoChapter.missions;

export const torontoAdventure = {
  id: torontoChapter.id,
  revision: torontoChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'taylor', name: 'Taylor', role: 'Responsable de recepción' },
    { id: 'narrator', name: 'Personal de la tienda', role: 'Mostrador de cambios' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Toronto',
      description: 'Ana te invita desde Hong Kong al centro comunitario de Toronto.',
    },
    {
      id: torontoLondonHandoff.postcardId,
      kind: 'story',
      name: invitationName,
      description: invitationDescription,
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
      ...(index === missions.length - 1
        ? [{ id: 'invitation', label: 'Guarda la invitación para Londres.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [torontoLondonHandoff.postcardId] }),
  })),
  scenes: missions.map(({ id, place }, index) => {
    const { npc, label, description } = stops[index];
    const next = missions[index + 1];
    const previous = missions[index - 1];
    return {
      id: `${id}-scene`,
      title: place,
      art: 'cover',
      description,
      hotspots: [
        {
          id: `${id}-open`,
          kind: 'npc',
          npcId: npc,
          label,
          position: { x: 42, y: 67 },
          requires: [missing(completed(id))],
          effects: [show(`${id}-intro`)],
        },

        {
          id: id + '-object',
          kind: 'object',
          label: objects[index][0],
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'toronto-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Ana',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('toronto-ana')],
              },
              {
                id: 'toronto-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('toronto-welcome-sign')],
              },
            ]
          : []),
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
              id: 'toronto-london-open',
              kind: 'object',
              label: 'Ver la invitación para Londres',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('toronto-london-invite')],
            },
        ...(previous
          ? [
              {
                id: `${id}-back`,
                kind: 'exit' as const,
                label: `Volver a ${previous.place}`,
                position: { x: 12, y: 76 },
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
              label: next ? stops[index + 1].label : 'Leer la invitación',
              effects: [next ? go(next.id) : show('toronto-london-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }, index) => ({
      id: id + '-info',
      text: objects[index][1],
      choices: [close],
    })),
    {
      id: 'toronto-ana',
      text: 'Ana te envió desde Hong Kong la invitación que guardaste en tu pasaporte. Taylor te espera en recepción.',
      choices: [close],
    },
    {
      id: 'toronto-welcome-sign',
      text: 'El taller del barrio recibe visitantes sin invitación. Entra con Sam y Luz y pregunta en recepción.',
      choices: [close],
    },
    {
      id: 'toronto-london-invite',
      npcId: 'taylor',
      text: invitationDescription,
      line: line(
        'Our partners in London loved your photos. They would like you to visit and share the project.',
        'A nuestros compañeros de Londres les encantaron sus fotos. Quieren que los visiten para compartir el proyecto.',
      ),
      choices: [
        {
          id: 'toronto-london-save',
          label: 'Guardar la invitación para Londres',
          requires: [missing(read)],
          effects: [{ type: 'event', id: read.id }, { type: 'closeDialogue' }],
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
