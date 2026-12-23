import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  nairobiCapeTownHandoff,
  capeTownAntarcticaHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { capeTownChapter } from './cape-town-missions';
import { line } from './cape-town-lessons';

const invitationName = 'Invitación a la Antártida';
const invitationDescription = capeTownChapter.message;
const incoming: StoryCondition = { type: 'item', id: nairobiCapeTownHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: capeTownAntarcticaHandoff.readEvent };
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
    npc: 'lebo',
    label: 'Encontrar a Lebo',
    description:
      'En el muelle circula un rumor. ¿Zarpó antes el ferry? El grupo que viaja contigo desde Nairobi necesita una respuesta cuidadosa.',
    line: line('I saw something from across the road.', 'Vi algo desde el otro lado de la calle.'),
  },
  {
    npc: 'sofia',
    label: 'Volver con los testigos',
    description:
      'Sofia y Lebo tienen unos minutos para responder. La terminal acaba de poner un aviso.',
    line: line('What would you like to know?', '¿Qué te gustaría saber?'),
  },
  {
    npc: 'sam',
    label: 'Cruzar las fuentes con Sam',
    description: 'Sam te dejó un mensaje. Compara lo que escuches con las notas y el aviso.',
    line: line('We need one account for the group.', 'Necesitamos un relato para el grupo.'),
  },
  {
    npc: 'luz',
    label: 'Revisar dos titulares con Luz',
    description:
      'Luz encontró dos borradores muy distintos. Compara los verbos antes de enviar una recomendación.',
    line: line('Would you publish either headline?', '¿Publicarías alguno de los titulares?'),
  },
  {
    npc: 'sam',
    label: 'Decidir cuándo informar',
    description:
      'El grupo quiere una respuesta. Decide si compartes un aviso provisional o esperas más evidencia.',
    line: line('How should we answer?', '¿Cómo contestamos?'),
  },
  {
    npc: 'luz',
    label: 'Recoger la bitácora con Luz',
    description:
      'Llegó la verificación del mismo viaje. Ahora puedes cerrar la nota y ayudar en una función de cine.',
    line: line('We have new evidence.', 'Tenemos nueva evidencia.'),
  },
];
const missions = capeTownChapter.missions;

export const capeTownAdventure = {
  id: capeTownChapter.id,
  revision: capeTownChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'lebo', name: 'Lebo', role: 'Testigo a distancia' },
    { id: 'sofia', name: 'Sofia', role: 'Testigo del abordaje' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Ciudad del Cabo',
      description: 'Desde Nairobi, Sam te invitó a comparar dos versiones de una salida.',
    },
    {
      id: capeTownAntarcticaHandoff.postcardId,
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
        ? [
            {
              id: 'invitation',
              label: 'Guarda la invitación a la Antártida.',
              requires: [read],
            },
          ]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [capeTownAntarcticaHandoff.postcardId] }),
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
          effects: [show(`${id}-greeting`)],
        },

        {
          id: id + '-object',
          kind: 'object',
          label: 'Ver la ficha del caso',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'cape-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Sam',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('cape-sam')],
              },
              {
                id: 'cape-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('cape-welcome-sign')],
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
              id: 'cape-antarctica-open',
              kind: 'object',
              label: 'Ver la invitación a la Antártida',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('cape-antarctica-invite')],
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
          id: `${id}-greeting`,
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
              effects: [next ? go(next.id) : show('cape-antarctica-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Caso ficticio · Un solo viaje, programado para las 3:30 p. m. El tablero indica el horario de referencia. Las comunicaciones solo ocurren en la historia.',
      choices: [close],
    })),
    {
      id: 'cape-sam',
      text: 'Wanjiku comparte tu forma de escuchar al equipo. Desde Ciudad del Cabo te invitan a comparar dos versiones de una salida con Sam y Luz.',
      choices: [close],
    },
    {
      id: 'cape-welcome-sign',
      text: 'Sam y Luz te esperan en el muelle de Ciudad del Cabo.',
      choices: [close],
    },
    {
      id: 'cape-antarctica-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'We have an invitation to Antarctica. Keep it for our next trip.',
        'Tenemos una invitación a la Antártida. Guárdala para el próximo viaje.',
      ),
      choices: [
        {
          id: 'cape-antarctica-save',
          label: 'Guardar la invitación a la Antártida',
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
