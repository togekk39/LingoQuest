import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import { hongKongTorontoHandoff } from '../../packages/offline-engine/src/travel-route';
import { hongKongChapter } from './hong-kong-missions';
import { hongKongLine as line } from './hong-kong-scenarios';
import { miamiHongKongInvitation } from './miami-story';

const invitationName = 'Invitación para Toronto';
const invitationDescription =
  'El centro comunitario de Toronto invita al grupo a su próximo intercambio. En Toronto podrán consultar cómo inscribirse.';
const incoming: StoryCondition = { type: 'item', id: miamiHongKongInvitation.itemId };
const read: StoryCondition = { type: 'event', id: hongKongTorontoHandoff.readEvent };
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
    npc: 'mei',
    label: 'Saludar a Mei',
    description:
      'El puerto Victoria queda frente a ti. Mei llega con un mapa a la orilla de Kowloon.',
    line: line(
      'Welcome to Hong Kong! Is that the invitation from Miami?',
      '¡Bienvenidos a Hong Kong! ¿Es la invitación de Miami?',
    ),
  },
  {
    npc: 'mei',
    label: 'Leer las fichas de las rutas',
    description: 'En la mesa de información, Mei extiende las fichas del MTR y del Star Ferry.',
    line: line(
      'How much do they cost? And how long do they take?',
      '¿Cuánto cuestan? ¿Y cuánto tardan?',
    ),
  },
  {
    npc: 'mei',
    label: 'Elegir una ruta para un viajero',
    description: 'Mei acerca la ficha del taxi. Sam y Luz esperan tu recomendación.',
    line: line(
      'We have three options now. Who would you like to help?',
      'Ahora tenemos tres opciones. ¿A quién te gustaría ayudar?',
    ),
  },
  {
    npc: 'mei',
    label: 'Leer el aviso del elevador',
    description:
      'Llega un aviso del centro del intercambio. El grupo se detiene para comprobar si puede usar la ruta que registró.',
    line: line(
      'A new notice just came in. Let’s check our route.',
      'Acaba de llegar un aviso. Revisemos la ruta.',
    ),
  },
  {
    npc: 'ana',
    label: 'Hablar con Ana sobre el voluntariado',
    description:
      'En el centro del intercambio de Central, Ana necesita ayuda para recibir a los visitantes y organizar la mesa de libros.',
    line: line(
      'Hi, I’m Ana. Do you have time to help at our community exchange?',
      'Hola, soy Ana. ¿Tienes tiempo para ayudar en nuestro intercambio comunitario?',
    ),
  },
];
const missions = hongKongChapter.missions;

export const hongKongAdventure = {
  id: hongKongChapter.id,
  revision: hongKongChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'mei', name: 'Mei', role: 'Anfitriona en Hong Kong' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
    { id: 'ana', name: 'Ana', role: 'Coordinadora del intercambio comunitario' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: miamiHongKongInvitation.name,
      description: miamiHongKongInvitation.description,
    },
    {
      id: hongKongTorontoHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para Toronto.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [hongKongTorontoHandoff.postcardId] }),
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
        ...(index === 0
          ? [
              {
                id: 'hong-kong-miami-invitation-open',
                kind: 'object' as const,
                label: 'Ver la invitación del intercambio de Miami',
                position: { x: 71, y: 51 },
                requires: [incoming],
                effects: [show('hong-kong-miami-invitation')],
              },
              {
                id: 'hong-kong-miami-invitation-copy',
                kind: 'object' as const,
                label: 'Leer una copia de la invitación',
                position: { x: 71, y: 51 },
                requires: [missing(incoming)],
                effects: [show('hong-kong-miami-invitation')],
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
              id: 'hong-kong-toronto-open',
              kind: 'object',
              label: 'Ver la invitación para Toronto',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('hong-kong-toronto-invite')],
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
              effects: [next ? go(next.id) : show('hong-kong-toronto-invite')],
            },
            close,
          ],
        },
      ];
    }),
    {
      id: 'hong-kong-miami-invitation',
      npcId: 'mei',
      text: miamiHongKongInvitation.description,
      line: line(
        'We’d like to meet you in Hong Kong. Will you join us for an exchange across Victoria Harbour?',
        'Nos gustaría conocerlos en Hong Kong. ¿Nos acompañan a un intercambio al otro lado del puerto Victoria?',
      ),
      choices: [close],
    },
    {
      id: 'hong-kong-toronto-invite',
      npcId: 'ana',
      text: invitationDescription,
      line: line(
        'Our partners in Toronto would like to meet you. Take this invitation to their community center.',
        'Nuestros compañeros de Toronto quieren conocerte. Lleva esta invitación a su centro comunitario.',
      ),
      choices: [
        {
          id: 'hong-kong-toronto-save',
          label: 'Guardar la invitación para Toronto',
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
