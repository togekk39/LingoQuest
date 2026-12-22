import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  wellingtonNairobiHandoff,
  nairobiCapeTownHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { nairobiChapter } from './nairobi-missions';
import { line } from './nairobi-lessons';

const invitationName = 'Invitación para Ciudad del Cabo';
const invitationDescription = nairobiChapter.message;
const incoming: StoryCondition = { type: 'item', id: wellingtonNairobiHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: nairobiCapeTownHandoff.readEvent };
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
    npc: 'wanjiku',
    label: 'Conocer a Wanjiku',
    description:
      'Viajaste desde Wellington con Sam y Luz. Wanjiku coordina la jornada del sábado y te invita a participar en la reunión.',
    line: line('Come in. We are just getting started.', 'Pasa. Apenas vamos a empezar.'),
  },
  {
    npc: 'luz',
    label: 'Revisar los turnos con Luz',
    description:
      'Luz encontró una diferencia entre el correo y el horario. Compara las dos fuentes.',
    line: line('Does the timing work for everyone?', '¿El horario les sirve a todos?'),
  },
  {
    npc: 'david',
    label: 'Preparar el acta con David',
    description:
      'David quiere que el acta diga quién hará el envío. El equipo aún espera la lista.',
    line: line('Is my name on the draft?', '¿Aparece mi nombre en el borrador?'),
  },
  {
    npc: 'amina',
    label: 'Consultar el cambio con Amina',
    description:
      'El jueves llega un aviso de David. Amina prepara el taller. Sam tiene una carpeta de fotos. Pregúntales qué necesitan.',
    line: line(
      'Could I say something about the workshop?',
      '¿Puedo comentar algo sobre el taller?',
    ),
  },
  {
    npc: 'sam',
    label: 'Buscar una solución con Sam',
    description:
      'El equipo necesita cubrir media hora. Ofrece llevar una carpeta y comprueba que la persona elegida acepte el turno.',
    line: line(
      'We both want to help. What do you suggest?',
      'Los dos queremos ayudar. ¿Qué sugieres?',
    ),
  },
  {
    npc: 'luz',
    label: 'Organizar la limpieza con Luz',
    description: 'La jornada termina. Hay que organizar otro relevo para limpiar el salón.',
    line: line('We still need the keys.', 'Todavía necesitamos las llaves.'),
  },
];
const missions = nairobiChapter.missions;

export const nairobiAdventure = {
  id: nairobiChapter.id,
  revision: nairobiChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'wanjiku', name: 'Wanjiku', role: 'Coordinadora de la jornada' },
    { id: 'david', name: 'David', role: 'Responsable de la lista' },
    { id: 'amina', name: 'Amina', role: 'Encargada de la apertura' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Nairobi',
      description: 'Desde Wellington, Sam te invitó a preparar una jornada en Nairobi.',
    },
    {
      id: nairobiCapeTownHandoff.postcardId,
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
              label: 'Guarda la invitación para Ciudad del Cabo.',
              requires: [read],
            },
          ]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [nairobiCapeTownHandoff.postcardId] }),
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
          label: 'Ver el itinerario ficticio',
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'nairobi-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Sam',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('nairobi-sam')],
              },
              {
                id: 'nairobi-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('nairobi-welcome-sign')],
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
              id: 'nairobi-cape-town-open',
              kind: 'object',
              label: 'Ver la invitación para Ciudad del Cabo',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('nairobi-cape-town-invite')],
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
              effects: [next ? go(next.id) : show('nairobi-cape-town-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Simulación · Junio de 2043. Miércoles 10, acuerdo original. Jueves 11, cambio de horario. Viernes 12, plazo del correo. Sábado 13, jornada y limpieza.',
      choices: [close],
    })),
    {
      id: 'nairobi-sam',
      text: 'El equipo de Wellington compartió tu propuesta con Wanjiku. Te esperan en Nairobi para organizar una jornada comunitaria.',
      choices: [close],
    },
    {
      id: 'nairobi-welcome-sign',
      text: 'Wanjiku te da la bienvenida a Nairobi. Sam y Luz te esperan.',
      choices: [close],
    },
    {
      id: 'nairobi-cape-town-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'A team in Cape Town has invited us to compare two accounts of a trip.',
        'Un equipo de Ciudad del Cabo nos invitó a comparar dos versiones de una salida.',
      ),
      choices: [
        {
          id: 'nairobi-cape-town-save',
          label: 'Guardar la invitación para Ciudad del Cabo',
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
