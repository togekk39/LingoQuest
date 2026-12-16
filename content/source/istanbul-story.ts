import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  parisIstanbulHandoff,
  istanbulCairoHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { istanbulChapter } from './istanbul-missions';
import { bookingLetter } from './istanbul-case';
import { line } from './istanbul-lessons';

const invitationName = 'Invitación para El Cairo';
const invitationDescription = istanbulChapter.message;
const incoming: StoryCondition = { type: 'item', id: parisIstanbulHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: istanbulCairoHandoff.readEvent };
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
    npc: 'maya',
    label: 'Hablar con Maya',
    description:
      'Al cruzar el Bósforo en ferry, Sam, Luz y tú llegan al intercambio en Estambul. Maya tiene noticias de la reserva. El caso y todas las condiciones del alojamiento son ficticios.',
    line: line('Can we go over what happened?', '¿Repasamos lo que pasó?'),
  },
  {
    npc: 'deniz',
    label: 'Consultar a Deniz',
    description: 'Revisa la reserva y consulta a recepción los datos que faltan.',
    line: line('May I see your booking reference?', '¿Me muestras el código de reserva?'),
  },
  {
    npc: 'sam',
    label: 'Preparar el reclamo',
    description: 'Sam te ayuda a preparar tu solicitud antes de hablar con recepción.',
    line: line('What do you need from the hotel?', '¿Qué necesitas del hotel?'),
  },
  {
    npc: 'luz',
    label: 'Negociar con recepción',
    description: 'Vuelve al vestíbulo para responder a la oferta de Deniz.',
    line: line(
      'Check the conditions before you agree.',
      'Revisa las condiciones antes de aceptar.',
    ),
  },
  {
    npc: 'maya',
    label: 'Revisar los mensajes',
    description: 'Maya y tú revisan la respuesta de Deniz en la mesa de fotografía.',
    line: line('What is still pending?', '¿Qué sigue pendiente?'),
  },
];
const missions = istanbulChapter.missions;

export const istanbulAdventure = {
  id: istanbulChapter.id,
  revision: istanbulChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'maya', name: 'Maya', role: 'Participante del intercambio' },
    { id: 'deniz', name: 'Deniz', role: 'Recepción' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Estambul',
      description: 'Alex te invitó desde París al intercambio de fotografía en Estambul.',
    },
    {
      id: istanbulCairoHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para El Cairo.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [istanbulCairoHandoff.postcardId] }),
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
          label: 'Consultar la reserva',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'istanbul-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Alex',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('istanbul-alex')],
              },
              {
                id: 'istanbul-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('istanbul-welcome-sign')],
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
              id: 'istanbul-cairo-open',
              kind: 'object',
              label: 'Ver la invitación para El Cairo',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('istanbul-cairo-invite')],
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
              effects: [next ? go(next.id) : show('istanbul-cairo-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Reserva ficticia · ' + bookingLetter,
      choices: [close],
    })),
    {
      id: 'istanbul-alex',
      text: 'Traes la invitación de Alex desde París. Maya los espera para compartir sus fotos del Bósforo.',
      choices: [close],
    },
    {
      id: 'istanbul-welcome-sign',
      text: 'En el muelle hay un intercambio abierto de fotografía. Sam, Luz y tú se inscriben y conocen a Maya.',
      choices: [close],
    },
    {
      id: 'istanbul-cairo-invite',
      npcId: 'maya',
      text: invitationDescription,
      line: line(
        'Our friends in Cairo would love to see your photos of the Bosphorus. Here is your invitation.',
        'A nuestras amistades de El Cairo les encantaría ver sus fotos del Bósforo. Aquí tienen la invitación.',
      ),
      choices: [
        {
          id: 'istanbul-cairo-save',
          label: 'Guardar la invitación para El Cairo',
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
