import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  sydneyWellingtonHandoff,
  wellingtonNairobiHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { wellingtonChapter } from './wellington-missions';
import { line } from './wellington-lessons';

const invitationName = 'Invitación para Nairobi';
const invitationDescription = wellingtonChapter.message;
const incoming: StoryCondition = { type: 'item', id: sydneyWellingtonHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: wellingtonNairobiHandoff.readEvent };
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
    label: 'Encontrarte con Sam',
    description:
      'Llegas de Sídney con Sam y Luz. El equipo de conservación prepara una muestra comunitaria en Wellington. Todos los registros y horarios son ficticios.',
    line: line('Can you help us with the exhibition?', '¿Nos ayudas con la muestra?'),
  },
  {
    npc: 'luz',
    label: 'Abrir el registro con Luz',
    description:
      'El letrero para la muestra sigue en camino. Compara el registro de envío con el del conductor.',
    line: line('Which record came first?', '¿Qué registro es anterior?'),
  },
  {
    npc: 'sam',
    label: 'Preguntarle a Sam',
    description:
      'Sam y la coordinadora tienen versiones distintas del retraso. Distingue lo que vieron de lo que suponen.',
    line: line('I can tell you what I heard.', 'Te puedo contar lo que escuché.'),
  },
  {
    npc: 'luz',
    label: 'Escuchar el informe de Luz',
    description: 'Luz envía un mensaje de voz desde el mirador. La sede publica una actualización.',
    line: line('Take a few notes as you listen.', 'Toma algunas notas mientras escuchas.'),
  },
  {
    npc: 'sam',
    label: 'Elegir el plan con Sam',
    description:
      'El equipo espera tu propuesta para presentar las fotos y evaluar la señalización.',
    line: line('When should we invite everyone?', '¿Cuándo invitamos al grupo?'),
  },
  {
    npc: 'luz',
    label: 'Visitar el parque con Luz',
    description: 'Aplica el método a los residuos de un parque antes de seguir a Nairobi.',
    line: line('Could we try this at the park?', '¿Podríamos probar esto en el parque?'),
  },
];
const missions = wellingtonChapter.missions;

export const wellingtonAdventure = {
  id: wellingtonChapter.id,
  revision: wellingtonChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Wellington',
      description: 'El equipo de Wellington recibió tus fotos de Sídney.',
    },
    {
      id: wellingtonNairobiHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Nairobi.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [wellingtonNairobiHandoff.postcardId] }),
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
                id: 'wellington-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Sam',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('wellington-sam')],
              },
              {
                id: 'wellington-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('wellington-welcome-sign')],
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
              id: 'wellington-nairobi-open',
              kind: 'object',
              label: 'Ver la invitación para Nairobi',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('wellington-nairobi-invite')],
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
              effects: [next ? go(next.id) : show('wellington-nairobi-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }) => ({
      id: id + '-info',
      text: 'Simulación · 8 de junio de 2042, registros de la costa y muestra en Wellington. 9 de junio, visita al parque.',
      choices: [close],
    })),
    {
      id: 'wellington-sam',
      text: 'El equipo de conservación recibió tus fotos de Sídney y te invitó a documentar la costa de Wellington.',
      choices: [close],
    },
    {
      id: 'wellington-welcome-sign',
      text: 'El equipo de conservación te da la bienvenida a Wellington. Sam y Luz te esperan.',
      choices: [close],
    },
    {
      id: 'wellington-nairobi-invite',
      npcId: 'sam',
      text: invitationDescription,
      line: line(
        'A community team in Nairobi has invited us to help plan their next event!',
        '¡Un equipo comunitario de Nairobi nos invitó a planear su próximo evento!',
      ),
      choices: [
        {
          id: 'wellington-nairobi-save',
          label: 'Guardar la invitación para Nairobi',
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
