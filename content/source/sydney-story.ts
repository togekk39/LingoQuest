import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  tokyoSydneyHandoff,
  sydneyWellingtonHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { sydneyChapter } from './sydney-missions';
import { line } from './sydney-lessons';

const invitationName = 'Invitación para Wellington';
const invitationDescription = sydneyChapter.message;
const incoming: StoryCondition = { type: 'item', id: tokyoSydneyHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: sydneyWellingtonHandoff.readEvent };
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
    npc: 'sam',
    label: 'Escuchar la radio con Sam',
    description:
      'Llegas a Sídney desde Tokio con Luz y Sam. En el alojamiento planean fotografiar la costa de Bondi. Los avisos son ficticios.',
    line: line('Ready for a day by the sea?', '¿Todo listo para un día junto al mar?'),
  },
  {
    npc: 'guia',
    label: 'Consultar el panel con la guía',
    description:
      'La guía llega al panel de información costera con otro boletín. Compara el lugar y la hora.',
    line: line('We have an update from the park.', 'Hay novedades del parque.'),
  },
  {
    npc: 'luz',
    label: 'Escuchar al grupo',
    description: 'En el punto de encuentro, Luz y Sam quieren comentar el aviso contigo.',
    line: line('Can we talk about our options?', '¿Podemos hablar de nuestras opciones?'),
  },
  {
    npc: 'sam',
    label: 'Comparar el plano con Sam',
    description: 'En el refugio pueden consultar las entradas y preguntar qué necesita el equipo.',
    line: line('Which route works for everyone?', '¿Qué ruta nos sirve a todos?'),
  },
  {
    npc: 'guia',
    label: 'Consultar la salida',
    description:
      'En el puesto de transporte eliges una salida para que la guía la consulte con el operador.',
    line: line('Shall I ask about the crossing?', '¿Consulto por la travesía?'),
  },
  {
    npc: 'sam',
    label: 'Reunir al equipo',
    description: 'En Circular Quay llega otra noticia. Explica cómo afecta al plan.',
    line: line('What would you recommend now?', '¿Qué recomendarías ahora?'),
  },
  {
    npc: 'luz',
    label: 'Visitar el centro vecinal',
    description:
      'Antes del viaje a Wellington, Mia y Leo necesitan ayuda con la sede de su taller.',
    line: line('The workshop needs a place to meet.', 'El taller necesita un lugar de reunión.'),
  },
];
const missions = sydneyChapter.missions;

export const sydneyAdventure = {
  id: sydneyChapter.id,
  revision: sydneyChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'guia', name: 'Guía', role: 'Guía del grupo' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Sídney',
      description: 'Sam te invitó desde Tokio a conocer la costa de Sídney.',
    },
    {
      id: sydneyWellingtonHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Wellington.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [sydneyWellingtonHandoff.postcardId] }),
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
                id: 'sydney-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Sam',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('sydney-sam')],
              },
              {
                id: 'sydney-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('sydney-welcome-sign')],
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
              id: 'sydney-wellington-open',
              kind: 'object',
              label: 'Ver la invitación para Wellington',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('sydney-wellington-invite')],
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
              effects: [next ? go(next.id) : show('sydney-wellington-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Simulación · 16 de mayo de 2042, fotos en Bondi y reunión en Circular Quay. 17 de mayo, taller y preparación para Wellington.',
      choices: [close],
    })),
    {
      id: 'sydney-sam',
      text: 'Sam te invitó en Tokio a recorrer la costa de Sídney. Tienen que consultar las condiciones antes de elegir la ruta.',
      choices: [close],
    },
    {
      id: 'sydney-welcome-sign',
      text: 'El grupo de fotografía te da la bienvenida a Sídney. Sam y Luz te esperan junto a la radio.',
      choices: [close],
    },
    {
      id: 'sydney-wellington-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'Our photos made it to Wellington, New Zealand! Join the conservation volunteers to record observations and suggest improvements.',
        '¡Nuestras fotos llegaron a Wellington, Nueva Zelanda! Ayuda al equipo de conservación a registrar observaciones y proponer mejoras.',
      ),
      choices: [
        {
          id: 'sydney-wellington-save',
          label: 'Guardar la invitación para Wellington',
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
