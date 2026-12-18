import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  singaporeTokyoHandoff,
  tokyoSydneyHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { tokyoChapter } from './tokyo-missions';
import { line } from './tokyo-lessons';

const invitationName = 'Invitación para Sídney';
const invitationDescription = tokyoChapter.message;
const incoming: StoryCondition = { type: 'item', id: singaporeTokyoHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: tokyoSydneyHandoff.readEvent };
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
    npc: 'eva',
    label: 'Conocer a Eva',
    description:
      'Sam y Luz llegan contigo desde Singapur al taller internacional de fotografía. Eva te presenta a Haru.',
    line: line(
      'Welcome to Tokyo! Are you here for the workshop?',
      '¡Te doy la bienvenida a Tokio! ¿Vienes al taller?',
    ),
  },
  {
    npc: 'haru',
    label: 'Escuchar a Haru',
    description:
      'En la sala de origami hay visitantes. Haru explica los límites de la galería y Eva decide sobre su propia imagen.',
    line: line('Please ask before taking a photo.', 'Pregunta antes de tomar una foto.'),
  },
  {
    npc: 'luz',
    label: 'Consultar a Luz',
    description:
      'Sam quiere preparar el tablero y Luz prefiere esperar. Busca una alternativa que funcione para ambos.',
    line: line('Can we talk about the pictures?', '¿Podemos hablar sobre las fotos?'),
  },
  {
    npc: 'eva',
    label: 'Reunir al equipo',
    description:
      'El grupo prepara una pequeña exposición. Organiza el informe para quienes no pudieron asistir.',
    line: line('How is the exhibition coming along?', '¿Cómo va la exposición?'),
  },
  {
    npc: 'luz',
    label: 'Revisar el tablero',
    description:
      'Hay un mensaje de Eva. Contrasta lo que dice con el tablero anterior y consulta la carpeta.',
    line: line('We need to check the plan.', 'Tenemos que revisar el plan.'),
  },
  {
    npc: 'haru',
    label: 'Entregar el turno',
    description: 'Haru necesita saber qué está listo y qué depende de una aprobación.',
    line: line('Can you bring me up to date?', '¿Puedes ponerme al día?'),
  },
  {
    npc: 'sam',
    label: 'Comparar los avisos',
    description:
      'Un aviso de última hora pone en duda la sede. Aclara el cambio para que nadie vaya al lugar equivocado.',
    line: line('Where are we meeting on Saturday?', '¿Dónde nos reuniremos el sábado?'),
  },
];
const missions = tokyoChapter.missions;

export const tokyoAdventure = {
  id: tokyoChapter.id,
  revision: tokyoChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'eva', name: 'Eva', role: 'Participante y dibujante' },
    { id: 'haru', name: 'Haru', role: 'Responsable de la galería' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Tokio',
      description: 'Sam te invitó desde Singapur al taller de Tokio.',
    },
    {
      id: tokyoSydneyHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Sídney.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [tokyoSydneyHandoff.postcardId] }),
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
                id: 'tokyo-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Sam',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('tokyo-sam')],
              },
              {
                id: 'tokyo-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('tokyo-welcome-sign')],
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
              id: 'tokyo-sydney-open',
              kind: 'object',
              label: 'Ver la invitación para Sídney',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('tokyo-sydney-invite')],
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
              effects: [next ? go(next.id) : show('tokyo-sydney-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Taller de fotografía · Visita al origami, reunión de equipo y montaje de la exposición.',
      choices: [close],
    })),
    {
      id: 'tokyo-sam',
      text: 'La invitación de Sam te trajo desde Singapur. Eva te espera junto a las fotos del intercambio.',
      choices: [close],
    },
    {
      id: 'tokyo-welcome-sign',
      text: 'La muestra de Tokio está abierta al público. Eva recibe a Sam, a Luz y a ti.',
      choices: [close],
    },
    {
      id: 'tokyo-sydney-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'Join us in Sydney for a walk along the coast. Let’s check the weather before we choose a route.',
        'Acompáñanos en Sídney para una caminata por la costa. Revisemos el clima antes de elegir una ruta.',
      ),
      choices: [
        {
          id: 'tokyo-sydney-save',
          label: 'Guardar la invitación para Sídney',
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
