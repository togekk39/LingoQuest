import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  londonParisHandoff,
  parisIstanbulHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { parisChapter } from './paris-missions';
import { brochure } from './paris-sources';
import { line } from './paris-lessons';

const invitationName = 'Invitación para Estambul';
const invitationDescription = parisChapter.message;
const incoming: StoryCondition = { type: 'item', id: londonParisHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: parisIstanbulHandoff.readEvent };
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
    npc: 'nina',
    label: 'Hablar con Nina',
    description:
      'En la recepción del museo, Nina y Alex preparan el intercambio de fotografía. Toca el folleto para comparar las tres actividades ficticias.',
    line: line(
      'Welcome to Paris! Can you help us find the right rooms?',
      '¡Te damos la bienvenida a París! ¿Nos ayudas a encontrar las salas correctas?',
    ),
  },
  {
    npc: 'alex',
    label: 'Entrevistar a los visitantes',
    description: 'Alex te presenta al grupo. Antes de elegir, pregunta a cada visitante qué busca.',
    line: line(
      'We all have different interests. What would you like to know?',
      'Todos tenemos intereses distintos. ¿Qué te gustaría saber?',
    ),
  },
  {
    npc: 'nina',
    label: 'Recomendar una visita',
    description:
      'Nina y Alex quieren ideas para visitar el museo por su cuenta antes de elegir juntos.',
    line: line(
      'Which activity would you recommend for one of us?',
      '¿Qué actividad recomendarías a uno de nosotros?',
    ),
  },
  {
    npc: 'luz',
    label: 'Reunirte con el grupo',
    description:
      'Queda tiempo para una sola visita compartida. Sam y Luz tienen prioridades distintas.',
    line: line(
      'Can we find something we can all do together?',
      '¿Podemos encontrar algo que podamos hacer juntos?',
    ),
  },
  {
    npc: 'sam',
    label: 'Compartir el acuerdo',
    description:
      'El grupo de intercambio necesita un mensaje que distinga la propuesta inicial de la decisión.',
    line: line(
      'Could you send everyone our decision?',
      '¿Podrías enviarles a todos nuestra decisión?',
    ),
  },
];
const missions = parisChapter.missions;

export const parisAdventure = {
  id: parisChapter.id,
  revision: parisChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'nina', name: 'Nina', role: 'Visitante' },
    { id: 'alex', name: 'Alex', role: 'Visitante' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para París',
      description: 'Robin te invitó desde Londres al intercambio de fotografía en París.',
    },
    {
      id: parisIstanbulHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Estambul.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [parisIstanbulHandoff.postcardId] }),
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
          label: 'Abrir el folleto',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'paris-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Robin',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('paris-robin')],
              },
              {
                id: 'paris-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('paris-welcome-sign')],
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
              id: 'paris-istanbul-open',
              kind: 'object',
              label: 'Ver la invitación para Estambul',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('paris-istanbul-invite')],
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
              effects: [next ? go(next.id) : show('paris-istanbul-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Programa ficticio del museo · ' + brochure,
      choices: [close],
    })),
    {
      id: 'paris-robin',
      text: 'Traes la invitación que Robin te entregó en Londres. Nina y Alex esperan las fotos de tu barrio.',
      choices: [close],
    },
    {
      id: 'paris-welcome-sign',
      text: 'La recepción está abierta al público. Sam, Luz y tú se inscriben para compartir fotos de sus barrios.',
      choices: [close],
    },
    {
      id: 'paris-istanbul-invite',
      npcId: 'alex',
      text: invitationDescription,
      line: line(
        'Our friends in Istanbul would love to see your photos. Here is your invitation.',
        'A nuestras amistades de Estambul les encantaría ver sus fotos. Aquí tienen la invitación.',
      ),
      choices: [
        {
          id: 'paris-istanbul-save',
          label: 'Guardar la invitación para Estambul',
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
