import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  cairoSingaporeHandoff,
  singaporeTokyoHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { singaporeChapter } from './singapore-missions';
import { line } from './singapore-lessons';

const invitationName = 'Invitación para Tokio';
const invitationDescription = singaporeChapter.message;
const incoming: StoryCondition = { type: 'item', id: cairoSingaporeHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: singaporeTokyoHandoff.readEvent };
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
    npc: 'noah',
    label: 'Encontrarte con Noah',
    description:
      'En Singapur, Sam, Luz y tú llegan a una muestra comunitaria de fotografía. Noah, un amigo del intercambio, necesita ayuda con las notas de una cita ficticia.',
    line: line(
      'Welcome to Singapore! Do you have a minute?',
      '¡Te doy la bienvenida a Singapur! ¿Tienes un minuto?',
    ),
  },
  {
    npc: 'noah',
    label: 'Revisar el registro',
    description:
      'En la sala de espera, revisa qué pasó una vez y qué se repite. Averigua por qué el registro y la versión de Noah no coinciden.',
    line: line('Did I write that down correctly?', '¿Lo anoté bien?'),
  },
  {
    npc: 'aisha',
    label: 'Hablar con Aisha',
    description: 'Aisha coordina la cita. Revisa sus dos mensajes en el orden en que los envió.',
    line: line('Let’s check your appointment details.', 'Revisemos los datos de la cita.'),
  },
  {
    npc: 'noah',
    label: 'Resolver la duda de Noah',
    description:
      'En el patio, Noah repasa de memoria el plan. Aisha todavía puede aclarar las dudas de recepción.',
    line: line('Can I check something with you?', '¿Puedo confirmar algo contigo?'),
  },
  {
    npc: 'sam',
    label: 'Consultar a soporte',
    description:
      'De vuelta en el centro de fotografía, el equipo del intercambio necesita servicio antes del siguiente viaje.',
    line: line(
      'The workshop camera keeps shutting down.',
      'La cámara del taller se apaga una y otra vez.',
    ),
  },
];
const missions = singaporeChapter.missions;

export const singaporeAdventure = {
  id: singaporeChapter.id,
  revision: singaporeChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'noah', name: 'Noah', role: 'Amigo del intercambio' },
    { id: 'aisha', name: 'Aisha', role: 'Coordinadora de recepción' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Singapur',
      description: 'Salma te invitó desde El Cairo al intercambio en Singapur.',
    },
    {
      id: singaporeTokyoHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Tokio.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [singaporeTokyoHandoff.postcardId] }),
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
          label: 'Consultar el programa',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'singapore-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Salma',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('singapore-salma')],
              },
              {
                id: 'singapore-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('singapore-welcome-sign')],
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
              id: 'singapore-tokyo-open',
              kind: 'object',
              label: 'Ver la invitación para Tokio',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('singapore-tokyo-invite')],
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
              effects: [next ? go(next.id) : show('singapore-tokyo-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Programa del jueves · Muestra comunitaria por la mañana. Revisión de equipo por la tarde.',
      choices: [close],
    })),
    {
      id: 'singapore-salma',
      text: 'La invitación de Salma te trajo desde El Cairo. Noah te espera junto a las fotos del intercambio.',
      choices: [close],
    },
    {
      id: 'singapore-welcome-sign',
      text: 'La muestra de Singapur está abierta al público. Noah recibe a Sam, a Luz y a ti.',
      choices: [close],
    },
    {
      id: 'singapore-tokyo-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'You’re invited to our photography workshop in Tokyo. Please ask permission before taking or sharing photos.',
        'Te invitamos a nuestro taller de fotografía en Tokio. Pide permiso antes de tomar o compartir fotos.',
      ),
      choices: [
        {
          id: 'singapore-tokyo-save',
          label: 'Guardar la invitación para Tokio',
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
