import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import { salvadorLisbonHandoff } from '../../packages/offline-engine/src/travel-route';
import { lisbonChapter } from './lisbon-missions';

const stops = [
  {
    art: 'cover',
    npc: 'ines',
    label: 'Conocer a Inês en Lisboa',
    description:
      'Tras cruzar el Atlántico desde Salvador, Sam, Luz y tú miran el Tajo desde Lisboa. Junto a los azulejos, Inês reconoce la postal de Bia.',
  },
  {
    art: 'cover',
    npc: 'luz',
    label: 'Hablar en la parada del tranvía',
    description:
      'Luz abre su libreta junto a la parada del tranvía amarillo. Antes de ir a Belém, acuerden cuándo pueden reunirse.',
  },
  {
    art: 'lisbon-center',
    npc: 'ines',
    label: 'Leer el nuevo pronóstico',
    description:
      'Inês les muestra un aviso desde un vestíbulo cubierto. La lluvia cambia el punto de encuentro junto al Tajo.',
  },
  {
    art: 'lisbon-center',
    npc: 'sam',
    label: 'Comparar lugares bajo techo',
    description:
      'Sam guarda el mapa del río. Desde el vestíbulo, el grupo comprueba si conviene usar el centro cultural o la sala de lectura.',
  },
  {
    art: 'lisbon-reading',
    npc: 'rita',
    label: 'Visitar al club de lectura',
    description:
      'De vuelta en Alfama, Rita te pide ayuda. El jardín no abrirá el sábado y dos socios del club tienen otros compromisos.',
  },
];
const missions = lisbonChapter.missions;
const postcard: StoryCondition = { type: 'event', id: 'lisbon-miami-postcard-read' };
const completed = (id: string): StoryCondition => ({ type: 'completedMission', id });
const missing = (condition: StoryCondition): StoryCondition => ({ ...condition, not: true });
const go = (id: string): StoryEffect => ({ type: 'scene', id: `${id}-scene` });
const show = (id: string): StoryEffect => ({ type: 'dialogue', id });
const close = {
  id: 'close',
  label: 'Volver a la escena',
  effects: [{ type: 'closeDialogue' }],
} as const;

export const lisbonAdventure = {
  id: lisbonChapter.id,
  revision: lisbonChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'ines', name: 'Inês', role: 'Anfitriona del intercambio' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
    { id: 'rita', name: 'Rita', role: 'Integrante del club de lectura' },
    { id: 'joel', name: 'Joel', role: 'Integrante del club de lectura' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: 'lisbon-arrival-card',
      kind: 'story',
      name: salvadorLisbonHandoff.name,
      description: salvadorLisbonHandoff.description,
    },
    {
      id: 'lisbon-miami-postcard',
      kind: 'souvenir',
      name: 'Postal para Miami',
      description:
        'Inês te invita a compartir con los viajeros de Miami lo que aprendiste en Lisboa.',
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
      ...(index === stops.length - 1
        ? [{ id: 'postcard', label: 'Guarda la postal para Miami.', requires: [postcard] }]
        : []),
    ],
    ...(index === 0 && { rewardItems: ['lisbon-arrival-card'] }),
    ...(index === stops.length - 1 && { rewardItems: ['lisbon-miami-postcard'] }),
  })),
  scenes: missions.map(({ id, place }, index) => {
    const { art, npc, label, description } = stops[index];
    const next = missions[index + 1];
    const previous = missions[index - 1];
    return {
      id: `${id}-scene`,
      title: place,
      art,
      description,
      hotspots: [
        {
          id: `${id}-open`,
          kind: 'npc',
          npcId: npc,
          label,
          position: { x: 44, y: 68 },
          requires: [missing(completed(id))],
          effects: [show(`${id}-intro`)],
        },
        next
          ? {
              id: `${id}-next`,
              kind: 'exit',
              label: stops[index + 1].label,
              position: { x: 88, y: 46 },
              requires: [completed(id)],
              effects: [go(next.id)],
            }
          : {
              id: 'lisbon-postcard-open',
              kind: 'object',
              label: 'Ver la postal para Miami',
              position: { x: 77, y: 70 },
              requires: [completed(id), missing(postcard)],
              effects: [show('lisbon-postcard')],
            },
        ...(previous
          ? [
              {
                id: `${id}-back`,
                kind: 'exit' as const,
                label: 'Volver a la escena anterior',
                position: { x: 11, y: 78 },
                effects: [go(previous.id)],
              },
            ]
          : []),
      ],
    };
  }),
  dialogues: [
    ...missions.flatMap(({ id, title, success }, index) => {
      const { npc, description } = stops[index];
      const next = missions[index + 1];
      return [
        {
          id: `${id}-intro`,
          npcId: npc,
          text: description,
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
              label: next ? stops[index + 1].label : 'Leer la postal',
              effects: [next ? go(next.id) : show('lisbon-postcard')],
            },
            close,
          ],
        },
      ];
    }),
    {
      id: 'lisbon-postcard',
      npcId: 'ines',
      text: 'Inês saca una postal de su cuaderno. «Ya puedes invitar, cambiar un plan y avisar a tus amigos. Ahora llévale esta postal al grupo de Miami».',
      choices: [
        {
          id: 'lisbon-save-postcard',
          label: 'Guardar la postal para Miami',
          requires: [missing(postcard)],
          effects: [{ type: 'event', id: postcard.id }, { type: 'closeDialogue' }],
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
