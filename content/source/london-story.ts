import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import {
  torontoLondonHandoff,
  londonParisHandoff,
} from '../../packages/offline-engine/src/travel-route';
import { londonChapter } from './london-missions';
import { line } from './london-lessons';

const invitationName = 'Invitación para París';
const invitationDescription = londonChapter.message;
const incoming: StoryCondition = { type: 'item', id: torontoLondonHandoff.postcardId };
const read: StoryCondition = { type: 'event', id: londonParisHandoff.readEvent };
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
    npc: 'ellis',
    label: 'Hablar con Ellis',
    description:
      'Sam y Luz te acompañan al intercambio de fotografía. Ellis señala el aviso de la estación. Este viaje es ficticio y no describe el servicio actual.',
    line: line(
      'Our train has disappeared from the board. Did you hear the announcement?',
      'Nuestro tren desapareció del tablero. ¿Escuchaste el anuncio?',
    ),
  },
  {
    npc: 'sam',
    label: 'Comparar rutas con Sam',
    description:
      'Sam abre el correo de la entrevista junto al horario de siempre. El tablero acaba de cambiar.',
    line: line('How much time do we really have?', '¿Cuánto tiempo nos queda en realidad?'),
  },
  {
    npc: 'luz',
    label: 'Preparar un plan con Luz',
    description:
      'Luz ve una fila larga y un aviso sobre el camino a pie. Todavía hay tiempo para decidir.',
    line: line(
      'We need a backup before we leave.',
      'Necesitamos un plan de respaldo antes de salir.',
    ),
  },
  {
    npc: 'robin',
    label: 'Consultar a Robin',
    description:
      'Robin atiende la línea de información de la estación. Ten a mano las preguntas que faltan.',
    line: line(
      'Good morning. What would you like to check?',
      'Buenos días. ¿Qué te gustaría verificar?',
    ),
  },
  {
    npc: 'ellis',
    label: 'Redactar el mensaje con Ellis',
    description:
      'Ellis te muestra el correo de la oficina. El equipo necesita saber cuándo esperar al grupo.',
    line: line(
      'Could you send them our plan while I get my photos ready?',
      '¿Podrías enviarles nuestro plan mientras preparo mis fotos?',
    ),
  },
];
const objects = [
  [
    'Examinar la cámara',
    'La cámara guarda los retratos del proyecto comunitario que Ellis quiere presentar.',
  ],
  [
    'Revisar el correo',
    'La oficina recibe al grupo hasta las 09:45. La entrevista comienza a las 10:00.',
  ],
  ['Consultar el mapa', 'El desvío a pie demora 25 minutos desde que se abre el paso.'],
  [
    'Ver el directorio',
    'El personal de la estación confirma el acceso y la salida. Los horarios pueden cambiar.',
  ],
  [
    'Abrir la libreta',
    'Antes de enviar el mensaje, compara ambos planes y distingue los datos confirmados de las estimaciones.',
  ],
];
const missions = londonChapter.missions;

export const londonAdventure = {
  id: londonChapter.id,
  revision: londonChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'ellis', name: 'Ellis', role: 'Fotógrafo local' },
    { id: 'robin', name: 'Robin', role: 'Atención a pasajeros' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: incoming.id,
      kind: 'story',
      name: 'Invitación para Londres',
      description:
        'Taylor te invitó desde Toronto al intercambio comunitario de fotografía en Londres.',
    },
    {
      id: londonParisHandoff.postcardId,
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
        ? [{ id: 'invitation', label: 'Guarda la invitación para París.', requires: [read] }]
        : []),
    ],
    ...(index === missions.length - 1 && { rewardItems: [londonParisHandoff.postcardId] }),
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

        {
          id: id + '-object',
          kind: 'object',
          label: objects[index][0],
          position: { x: 68, y: 42 },
          effects: [show(id + '-info')],
        },
        ...(index === 0
          ? [
              {
                id: 'london-incoming',
                kind: 'object' as const,
                label: 'Ver la invitación de Taylor',
                position: { x: 19, y: 38 },
                requires: [incoming],
                effects: [show('london-taylor')],
              },
              {
                id: 'london-walk-in',
                kind: 'object' as const,
                label: 'Consultar el aviso de bienvenida',
                position: { x: 19, y: 38 },
                requires: [missing(incoming)],
                effects: [show('london-welcome-sign')],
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
              id: 'london-paris-open',
              kind: 'object',
              label: 'Ver la invitación para París',
              position: { x: 77, y: 68 },
              requires: [completed(id)],
              effects: [show('london-paris-invite')],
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
              effects: [next ? go(next.id) : show('london-paris-invite')],
            },
            close,
          ],
        },
      ];
    }),

    ...missions.map(({ id }, index) => ({
      id: id + '-info',
      text: objects[index][1],
      choices: [close],
    })),
    {
      id: 'london-taylor',
      text: 'Taylor te envió desde Toronto la invitación que guardaste en tu pasaporte. Los compañeros de Londres esperan las fotos de tu barrio.',
      choices: [close],
    },
    {
      id: 'london-welcome-sign',
      text: 'La asociación de fotografía recibe visitantes sin invitación. Llegas con Sam y Luz para compartir sus fotos y acompañar a Ellis.',
      choices: [close],
    },
    {
      id: 'london-paris-invite',
      npcId: 'robin',
      text: invitationDescription,
      line: line(
        'A friend at a museum in Paris loved your photos. She would like to meet you there.',
        'A una amiga de un museo en París le encantaron sus fotos. Le gustaría conocerlos allá.',
      ),
      choices: [
        {
          id: 'london-paris-save',
          label: 'Guardar la invitación para París',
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
