import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  istanbulCairoHandoff,
  cairoSingaporeHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { cairoChapter } from './cairo-missions';
import { bulletin } from './cairo-sources';
import { line } from './cairo-lessons';

const invitationName = 'Invitación para Singapur';
const invitationDescription = cairoChapter.message;
const incoming: StoryCondition = { type: 'item', id: istanbulCairoHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: cairoSingaporeHandoff.readEvent };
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
    npc: 'salma',
    label: 'Escuchar a Salma',
    description:
      'En El Cairo, Egipto, Sam, Luz y tú llegan a un intercambio de fotografía. Salma es la guía. El recinto, el evento, el clima y los accesos son ficticios.',
    line: line(
      'Welcome to Cairo, Egypt! Have you seen the bulletin?',
      '¡Bienvenidos a El Cairo, Egipto! ¿Ya vieron el boletín?',
    ),
  },
  {
    npc: 'luz',
    label: 'Consultar las rutas',
    description:
      'Faltan datos para orientar a tus compañeros. Cada persona puede explicarte lo que necesita.',
    line: line(
      'Can you help us find the right entrance?',
      '¿Nos ayudas a encontrar la entrada indicada?',
    ),
  },
  {
    npc: 'sam',
    label: 'Contactar a Jules',
    description: 'Jules solo tiene el primer aviso. Sam puede pasarle tus instrucciones.',
    line: line(
      'Jules missed the announcement. What should I say?',
      'Jules no escuchó el aviso. ¿Qué le digo?',
    ),
  },
  {
    npc: 'jules',
    label: 'Preparar dos mensajes',
    description:
      'El grupo necesita indicaciones sencillas. Salma necesita todos los detalles para coordinar la visita.',
    line: line('How would you explain this to the group?', '¿Cómo se lo explicarías al grupo?'),
  },
  {
    npc: 'salma',
    label: 'Revisar el aviso final',
    description:
      'Verifica el aviso de Salma y envía el mensaje. Luego prueba con un taller comunitario.',
    line: line(
      'Please check the details one more time.',
      'Revisa los detalles una vez más, por favor.',
    ),
  },
];
const missions = cairoChapter.missions;

export const cairoAdventure = {
  id: cairoChapter.id,
  revision: cairoChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'salma', name: 'Salma', role: 'Guía local' },
    { id: 'jules', name: 'Jules', role: 'Participante del intercambio' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para El Cairo',
      description: 'Maya te invitó desde Estambul al intercambio de fotografía en El Cairo.',
    },
    {
      id: cairoSingaporeHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Singapur.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [cairoSingaporeHandoff.postcardId] }),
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
          label: 'Ver el boletín original',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'cairo-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Maya',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('cairo-maya')],
              },
              {
                id: 'cairo-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('cairo-welcome-sign')],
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
              id: 'cairo-singapore-open',
              kind: 'object',
              label: 'Ver la invitación para Singapur',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('cairo-singapore-invite')],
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
              effects: [next ? go(next.id) : show('cairo-singapore-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Aviso original · Evento ficticio · ' + bulletin,
      choices: [close],
    })),
    {
      id: 'cairo-maya',
      text: 'Traes la invitación de Maya desde Estambul para compartir las fotos del Bósforo. Salma recibe al grupo en El Cairo.',
      choices: [close],
    },
    {
      id: 'cairo-welcome-sign',
      text: 'El intercambio de fotografía de El Cairo está abierto a visitantes. Salma recibe a Sam, a Luz y a ti.',
      choices: [close],
    },
    {
      id: 'cairo-singapore-invite',
      npcId: 'salma',
      text: invitationDescription,
      line: line(
        'Here’s your invitation to Singapore. A friend there could use your help explaining something.',
        'Aquí tienes tu invitación para Singapur. A un amigo de allá le vendría bien tu ayuda para explicar algo.',
      ),
      choices: [
        {
          id: 'cairo-singapore-save',
          label: 'Guardar la invitación para Singapur',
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
