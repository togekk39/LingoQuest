import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import { capeTownAntarcticaHandoff as invite } from '../../packages/offline-engine/src/travel-route';
import { samGreeting } from '../../packages/offline-engine/src/travel-content';
import { antarcticaChapter as chapter } from './antarctica-missions';
import { line } from './antarctica-lessons';

const stops = [
  'Escuchar el informe de Inez',
  'Preparar la reunión con Sam',
  'Abrir la bitácora con Inez',
  'Mirar atrás con Luz',
  'Preparar el anuncio con Luz',
  'Ensayar con Sam',
];
const speakers = ['inez', 'sam', 'inez', 'luz', 'luz', 'sam'];
const done = (id: string): StoryCondition => ({ type: 'completedMission', id });
const event = (id: string, not = false): StoryCondition => ({
  type: 'event',
  id,
  ...(not && { not: true }),
});
const show = (id: string): StoryEffect => ({ type: 'dialogue', id });
const go = (id: string): StoryEffect => ({ type: 'scene', id: id + '-scene' });
const close = {
  id: 'close',
  label: 'Volver a la escena',
  effects: [{ type: 'closeDialogue' }],
} as const;
const ending = (id: string) => [
  {
    id: id + '-visit',
    label: 'Mirar el hielo con Sam',
    requires: [event('ice-visit')],
    effects: [show('ice-shore')],
  },
  {
    id: id + '-ship',
    label: 'Mirar el hielo con Sam',
    requires: [event('ice-ship')],
    effects: [show('ice-deck')],
  },
];
const next = (id: string, label: string, target: string) => ({
  id,
  label,
  effects: [show(target)],
});
const { missions } = chapter;
export const antarcticaAdventure = {
  id: chapter.id,
  revision: chapter.revision,
  initialSceneId: missions[0].id + '-scene',
  npcs: [
    { id: 'inez', name: 'Inez', role: 'Coordinadora de la expedición' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
  ],
  items: [
    {
      id: invite.postcardId,
      kind: 'story',
      name: 'Invitación a la Antártida',
      description: 'Desde Ciudad del Cabo hasta Ushuaia. Sam y Luz te esperan a bordo.',
    },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  quests: missions.map(({ id, title, objective }, i) => ({
    id: id + '-quest',
    kind: 'main',
    title,
    description: objective,
    ...(i > 0 && { requires: [done(missions[i - 1].id)] }),
    goals: [
      { id: 'activity', label: objective, requires: [done(id)] },
      ...(i === 5
        ? [
            {
              id: 'farewell',
              label: 'Comparte el último momento con Sam y Luz.',
              requires: [event('ice-home')],
            },
          ]
        : []),
    ],
  })),
  scenes: missions.map(({ id, place, objective }, i) => ({
    id: id + '-scene',
    title: place,
    art: 'cover',
    description:
      i === 0
        ? 'Desde Ushuaia, tú, Sam y Luz llegan al hielo. Inez te llama por radio. Esta expedición es ficticia.'
        : objective,
    hotspots: [
      {
        id: id + '-open',
        kind: 'npc',
        npcId: speakers[i],
        label: stops[i],
        position: { x: 37, y: 61 },
        requires: [{ ...done(id), not: true }],
        effects: [show(id + '-greeting')],
      },
      ...(i === 0
        ? [
            {
              id: 'ice-invite',
              kind: 'object' as const,
              label: 'Ver mi invitación',
              position: { x: 70, y: 39 },
              requires: [{ type: 'item' as const, id: invite.postcardId }],
              effects: [show('ice-invitation')],
            },
          ]
        : []),
      ...(i < 5
        ? [
            {
              id: id + '-next',
              kind: 'exit' as const,
              label: stops[i + 1],
              position: { x: 83, y: 72 },
              requires: [done(id)],
              effects: [go(missions[i + 1].id)],
            },
          ]
        : ending('ice-window').map((h) => ({
            ...h,
            kind: 'npc' as const,
            npcId: 'sam',
            position: { x: 70, y: 45 },
            requires: [done(id), ...h.requires],
          }))),
    ],
  })),
  dialogues: [
    {
      id: 'ice-invitation',
      text: 'El equipo de Ushuaia guardó un lugar para ti en el barco. Sam y Luz trajeron la invitación de Ciudad del Cabo.',
      choices: [close],
    },
    ...missions.flatMap(({ id, title, objective, success, steps }, i) => [
      {
        id: id + '-greeting',
        npcId: speakers[i],
        text: objective,
        line: steps[0].type === 'dialogue' ? steps[0].line : undefined,
        choices: [
          {
            id: id + '-start',
            label: title,
            effects: [
              { type: 'startQuest' as const, id: id + '-quest' },
              { type: 'encounter' as const, id },
            ],
          },
          close,
        ],
      },
      {
        id: id + '-finished',
        npcId: speakers[i],
        text: success,
        choices: [
          ...(i < 5
            ? [{ id: id + '-continue', label: stops[i + 1], effects: [go(missions[i + 1].id)] }]
            : ending('ice-end')),
          close,
        ],
      },
    ]),
    {
      id: 'ice-shore',
      npcId: 'sam',
      text: 'De vuelta a bordo. Se apaga la radio. Solo se oye el roce del hielo contra el casco.',
      line: line(
        'After the guide cleared the route, we went ashore at noon. I still hear the snow under our boots.',
        'Con la autorización de la guía desembarcamos al mediodía. Todavía oigo la nieve bajo nuestras botas.',
      ),
      choices: [next('ice-shore-memory', 'Compartir un recuerdo', 'ice-memory')],
    },
    {
      id: 'ice-deck',
      npcId: 'sam',
      text: 'El salón quedó en silencio. Luz apoya la bitácora en el borde de la ventana.',
      line: line(
        'We stayed on the ship at noon. Just as you opened the log, a whole wall of blue ice drifted past our window.',
        'Nos quedamos en el barco al mediodía. Justo cuando abriste la bitácora, una pared de hielo azul pasó frente a la ventana.',
      ),
      choices: [next('ice-deck-memory', 'Compartir un recuerdo', 'ice-memory')],
    },
    {
      id: 'ice-memory',
      npcId: 'sam',
      text: 'Sam abre la bitácora en la primera página. Elige un recuerdo o piensa en este momento.',
      line: line(
        'Do you remember the first time we introduced ourselves?',
        '¿Recuerdas la primera vez que nos presentamos?',
      ),
      choices: [
        {
          ...next('ice-intro', 'Recordar el primer saludo', 'ice-first'),
          requires: [event('ice-origin')],
        },
        next('ice-present', 'Quedarme en este momento', 'ice-thanks'),
      ],
    },
    {
      id: 'ice-first',
      npcId: 'sam',
      text: 'Sam imita su voz del primer día y sonríe.',
      line: samGreeting,
      choices: [next('ice-listen', 'Escuchar a Luz', 'ice-thanks')],
    },
    {
      id: 'ice-thanks',
      npcId: 'luz',
      text: 'Luz te pasa el lápiz. Esta página puede quedarse en blanco.',
      line: line(
        'You helped us decide what to do together. What can you say in English today that you couldn’t say when we met?',
        'Nos ayudaste a decidir qué hacer juntos. ¿Qué puedes decir en inglés hoy que no podías decir cuando nos conocimos?',
      ),
      choices: [next('ice-skip', 'Continuar sin guardar', 'ice-question')],
    },
    {
      id: 'ice-question',
      npcId: 'luz',
      text: 'La última pregunta es solo para ti. Puedes responder en voz alta o en silencio.',
      line: line(
        'Sam and I have a question for you. Where would you like to go next?',
        'Sam y yo tenemos una pregunta para ti. ¿Adónde te gustaría ir después?',
      ),
      choices: [
        {
          id: 'ice-finish',
          label: 'Cerrar la bitácora',
          effects: [{ type: 'event', id: 'ice-home' }, show('ice-homecoming')],
        },
      ],
    },
    {
      id: 'ice-homecoming',
      text: 'Terminaste la aventura en la Antártida',
      choices: [...ending('ice-replay').map((c) => ({ ...c, label: 'Repetir el final' })), close],
    },
  ],
  encounters: missions.map(({ id }, i) => ({
    id,
    missionId: id,
    npcId: speakers[i],
    onFinish: [show(id + '-finished')],
  })),
} satisfies StoryDefinition;
