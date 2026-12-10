import { homeFoundationStory } from '../../packages/offline-engine/src/chapter-story';
import type {
  StoryCondition,
  StoryDefinition,
  StoryDialogue,
  StoryEffect,
} from '../../packages/offline-engine/src/story';
import { miamiChapter } from './miami-missions';

const done = (id: string): StoryCondition => ({ type: 'completedMission', id });
const event = (id: string) => ({ type: 'event' as const, id });
const pending = (condition: StoryCondition): StoryCondition => ({ ...condition, not: true });
const show = (id: string): StoryEffect => ({ type: 'dialogue', id });
const go = (id: string): StoryEffect => ({ type: 'scene', id: `${id}-scene` });
const close = {
  id: 'close',
  label: 'Volver a la escena',
  effects: [{ type: 'closeDialogue' }],
} as const;

const shared = event('miami-lisbon-postcard-shared');
const arrivedWithPostcard: StoryCondition = {
  type: 'flag',
  id: 'miami-arrived-with-postcard',
  value: 'carried',
};
const invitation = 'miami-hong-kong-invitation';
const invitationRead = event(`${invitation}-read`);
const stops = [
  {
    npc: 'kim',
    label: 'Conocer a Kim',
    description:
      'Sam, Luz y tú llegan al encuentro de viajeros en Bayfront Park, junto a la bahía de Biscayne. Kim organiza las actividades y Nico coordina los boletos. En la mesa hay un lugar para la postal de Inês.',
    line: {
      en: "Welcome to Miami! I'm Kim. I organize the group's activities, and Nico takes care of our tickets.",
      es: '¡Bienvenidos a Miami! Soy Kim. Organizo las actividades del grupo y Nico se encarga de los boletos.',
    },
    finished: {
      en: "Thanks for bringing the postcard. Let's find out what people have done before we choose who can help.",
      es: 'Gracias por traer la postal. Averigüemos qué ha hecho cada persona antes de decidir quién puede ayudar.',
    },
    object: {
      id: 'miami-lisbon-postcard',
      label: 'Ver la postal de Inês',
      text: 'Desde Lisboa, Inês les pide que compartan cómo aprendieron a cambiar un plan, ofrecer ayuda y avisarle al grupo.',
    },
  },
  {
    npc: 'nico',
    label: 'Consultar al grupo',
    description:
      'Hay varios planes sobre la mesa. Necesitan a alguien que conozca el museo y a alguien que pueda orientar al grupo sobre el tren al aeropuerto.',
    line: {
      en: 'Do we know who can talk about the museum and who can help with the train?',
      es: '¿Sabemos quién puede hablar del museo y quién puede ayudar con el tren?',
    },
    finished: {
      en: 'Now you know who can help with each activity. Can you find out when those trips happened?',
      es: 'Ahora sabes quién puede ayudar con cada actividad. ¿Puedes averiguar cuándo ocurrieron esas salidas?',
    },
    object: {
      id: 'miami-profile-cards',
      label: 'Ver las tarjetas del grupo',
      text: 'Kim organiza las actividades. Nico coordina los boletos. Pregúntales por sus experiencias para completar los espacios de sus tarjetas.',
    },
  },
  {
    npc: 'kim',
    label: 'Abrir la línea de tiempo',
    description:
      'Una foto de la bahía, tomada cerca del Pérez Art Museum Miami, queda junto a un recuerdo sobre el tren. Faltan las fechas y hace falta confirmar quién vivió cada experiencia.',
    line: {
      en: 'Can you find out when these things happened? We need dates for our notes.',
      es: '¿Puedes averiguar cuándo ocurrieron estas cosas? Necesitamos las fechas para nuestras notas.',
    },
    finished: {
      en: "We've checked the dates and put the stories in our notes. Let's check what we still need to do.",
      es: 'Confirmamos las fechas y guardamos las historias en nuestras notas. Revisemos qué nos falta hacer.',
    },
    object: {
      id: 'miami-bay-photo',
      label: 'Ver la foto de la bahía',
      text: 'Imagen ilustrativa. Aquí se ve la bahía de Biscayne cerca del Pérez Art Museum Miami. El espacio para la fecha está vacío. Averíguala en la conversación y anótala en la línea de tiempo.',
    },
  },
  {
    npc: 'nico',
    label: 'Revisar los preparativos',
    description:
      'El grupo cruza la ciudad rumbo al aeropuerto después de la reunión. Hay una maleta, boletos y una lista compartida. El grupo acepta boletos en el teléfono para esta salida ficticia.',
    line: {
      en: "Let's check our list before we leave. We can use the tickets on my phone.",
      es: 'Revisemos la lista antes de salir. Podemos usar los boletos en mi teléfono.',
    },
    finished: {
      en: "Thanks for checking what was ready. Maya and Leo are planning a picnic. Let's offer to help them.",
      es: 'Gracias por comprobar qué estaba listo. Maya y Leo están organizando un día de campo. Ofrezcámosles ayuda.',
    },
    object: {
      id: 'miami-checklist-note',
      label: 'Ver la condición de los boletos',
      text: 'En este plan ficticio, el grupo puede usar los boletos del teléfono. Imprimir una copia es opcional. Consulta la lista compartida para ver quién se encarga de cada preparativo.',
    },
  },
  {
    npc: 'maya',
    label: 'Hablar con el club',
    description:
      'En Peacock Park, en Coconut Grove, Maya y Leo preparan un día de campo para su club. Tienen sus propias experiencias y otra lista de preparativos.',
    line: {
      en: "Hi, I'm Maya. Leo and I are getting ready for our club picnic. Can you help us with the list?",
      es: 'Hola, soy Maya. Leo y yo nos preparamos para el día de campo del club. ¿Nos ayudas con la lista?',
    },
    finished: {
      en: 'The picnic is ready. Before you go, take a look at the invitation from our friends in Hong Kong.',
      es: 'El día de campo está listo. Antes de irte, lee la invitación de nuestros amigos de Hong Kong.',
    },
    object: {
      id: 'miami-picnic-list',
      label: 'Ver la lista del club',
      text: 'Al club le hacen falta confirmaciones sobre la comida, el agua y la manta. Pregunta a Maya y Leo para comprobarlas en la libreta.',
    },
  },
] as const;

const missions = miamiChapter.missions;
const sharePostcard: StoryDialogue['choices'][number] = {
  id: 'miami-share-postcard',
  label: 'Compartir la postal con Kim',
  requires: [pending(shared)],
  effects: [{ type: 'event', id: shared.id }, show(`${missions[0].id}-intro`)],
};
const postcardDialogue: StoryDialogue = {
  id: stops[0].object.id,
  title: 'Postal de Lisboa',
  text: stops[0].object.text,
  choices: [sharePostcard, close],
};
const copiedPostcard: StoryDialogue = {
  id: 'miami-lisbon-postcard-copy',
  title: 'Copia de la postal de Lisboa',
  text: 'Luz dejó una copia de la postal que Inês envió desde Lisboa. Allí cuenta cómo su grupo aprendió a cambiar un plan, ofrecer ayuda y avisarles a los demás.',
  choices: [sharePostcard, close],
};

export const miamiAdventure = {
  id: miamiChapter.id,
  revision: miamiChapter.revision,
  initialSceneId: `${missions[0].id}-scene`,
  npcs: [
    { id: 'kim', name: 'Kim', role: 'Anfitriona y coordinadora de actividades' },
    { id: 'nico', name: 'Nico', role: 'Encargado de boletos y transporte' },
    { id: 'sam', name: 'Sam', role: 'Compañero de viaje' },
    { id: 'luz', name: 'Luz', role: 'Compañera de viaje' },
    { id: 'maya', name: 'Maya', role: 'Organizadora del día de campo del club' },
    { id: 'leo', name: 'Leo', role: 'Integrante del club' },
  ],
  repairPhrases: homeFoundationStory.repairPhrases,
  items: [
    {
      id: 'miami-exchange-notes',
      kind: 'story',
      name: 'Notas del encuentro en Miami',
      description:
        'Kim organiza las actividades y Nico coordina el transporte. Usa el diario para reunir sus experiencias y repartir los preparativos.',
    },
    {
      id: invitation,
      kind: 'souvenir',
      name: 'Invitación al intercambio en Hong Kong',
      description:
        'Mei invita al grupo a un intercambio en Central. Propone averiguar cómo cruzar el puerto Victoria según las necesidades de quienes viajan.',
    },
  ],
  quests: missions.map(({ id, title, objective }, index) => ({
    id: `${id}-quest`,
    kind: 'main',
    title,
    description: objective,
    ...(index > 0 && { requires: [done(missions[index - 1].id)] }),
    goals: [
      ...(index === 0
        ? [{ id: 'postcard', label: 'Comparte la postal de Lisboa.', requires: [shared] }]
        : []),
      { id: 'activity', label: objective, requires: [done(id)] },
      ...(index === missions.length - 1
        ? [
            {
              id: 'invitation',
              label: 'Guarda la invitación para Hong Kong.',
              requires: [invitationRead],
            },
          ]
        : []),
    ],
    ...(index === 0 && { rewardItems: ['miami-exchange-notes'] }),
    ...(index === missions.length - 1 && { rewardItems: [invitation] }),
  })),
  scenes: missions.map(({ id, place }, index) => {
    const { npc, label, description, object } = stops[index];
    const next = missions[index + 1];
    const previous = missions[index - 1];
    return {
      id: `${id}-scene`,
      title: place,
      art: id === 'miami-picnic' ? 'miami-peacock-park' : 'miami-bayfront-park',
      description,
      hotspots: [
        {
          id: `${object.id}-open`,
          kind: 'object',
          label: object.label,
          position: { x: 74, y: 68 },
          ...(index === 0 && { requires: [arrivedWithPostcard] }),
          effects: [show(object.id)],
        },
        {
          id: `${id}-open`,
          kind: 'npc',
          npcId: npc,
          label,
          position: { x: 42, y: 58 },
          requires: [pending(done(id)), ...(index === 0 ? [shared] : [])],
          effects: [show(`${id}-intro`)],
        },
        ...(index === 0
          ? [
              {
                id: `${copiedPostcard.id}-open`,
                kind: 'object' as const,
                label: 'Ver la copia de Luz de la postal de Inês',
                position: { x: 74, y: 68 },
                requires: [pending(arrivedWithPostcard)],
                effects: [show(copiedPostcard.id)],
              },
              {
                id: 'miami-sam-open',
                kind: 'npc' as const,
                npcId: 'sam',
                label: 'Hablar con Sam',
                position: { x: 22, y: 72 },
                effects: [show('miami-sam')],
              },
              {
                id: 'miami-luz-open',
                kind: 'npc' as const,
                npcId: 'luz',
                label: 'Hablar con Luz',
                position: { x: 54, y: 81 },
                effects: [show('miami-luz')],
              },
            ]
          : []),
        next
          ? {
              id: `${id}-next`,
              kind: 'exit',
              label: stops[index + 1].label,
              position: { x: 88, y: 47 },
              requires: [done(id)],
              effects: [go(next.id)],
            }
          : {
              id: `${invitation}-open`,
              kind: 'object',
              label: 'Leer la invitación para Hong Kong',
              position: { x: 88, y: 47 },
              requires: [done(id)],
              effects: [show(invitation)],
            },
        ...(previous
          ? [
              {
                id: `${id}-back`,
                kind: 'exit' as const,
                label: 'Volver a la escena anterior',
                position: { x: 10, y: 79 },
                effects: [go(previous.id)],
              },
            ]
          : []),
      ],
    };
  }),
  dialogues: [
    postcardDialogue,
    copiedPostcard,
    {
      id: 'miami-sam',
      npcId: 'sam',
      text: 'Sam señala el espacio para la postal en la mesa.',
      line: {
        en: 'Inês sent a postcard from Lisbon with some ideas for the Miami group.',
        es: 'Inês mandó una postal desde Lisboa con algunas ideas para el grupo de Miami.',
      },
      canRepair: true,
      choices: [close],
    },
    {
      id: 'miami-luz',
      npcId: 'luz',
      text: 'Luz abre su libreta de viaje.',
      line: {
        en: "I'll keep our notes here. Would you like to talk to Kim?",
        es: 'Guardaré nuestras notas aquí. ¿Te gustaría hablar con Kim?',
      },
      canRepair: true,
      choices: [close],
    },
    ...missions.flatMap<StoryDialogue>(({ id, title, success }, index) => {
      const { npc, description, line, finished, object } = stops[index];
      const next = missions[index + 1];
      return [
        {
          id: `${id}-intro`,
          npcId: npc,
          text: description,
          line,
          canRepair: true,
          choices: [
            {
              id: `${id}-start`,
              label: title,
              effects: [
                { type: 'startQuest', id: `${id}-quest` },
                { type: 'encounter', id },
              ],
            },
            close,
          ],
        },
        {
          id: `${id}-finished`,
          npcId: npc,
          text: success,
          line: finished,
          canRepair: true,
          choices: [
            {
              id: `${id}-continue`,
              label: next ? stops[index + 1].label : 'Leer la invitación para Hong Kong',
              effects: [next ? go(next.id) : show(invitation)],
            },
            close,
          ],
        },
        ...(index > 0
          ? [
              {
                id: object.id,
                text: object.text,
                ...(object.id === 'miami-bay-photo' && {
                  image: { art: 'miami-bay-photo', alt: 'Vista de la bahía de Biscayne' },
                }),
                choices: [close],
              },
            ]
          : []),
      ];
    }),
    {
      id: invitation,
      title: 'Una invitación desde Hong Kong',
      text: 'Mei propone un intercambio en Central, en la isla de Hong Kong. Pide al grupo comparar rutas para cruzar el puerto Victoria y llegar juntos. La invitación queda en tu pasaporte.',
      line: {
        en: 'Would you like to join our travel exchange in Central? Help us choose a route across Victoria Harbour.',
        es: '¿Te gustaría participar en nuestro intercambio de viajeros en Central? Ayúdanos a elegir una ruta para cruzar el puerto Victoria.',
      },
      choices: [
        {
          id: 'miami-save-hong-kong-invitation',
          label: 'Guardar la invitación para Hong Kong',
          requires: [pending(invitationRead)],
          effects: [{ type: 'event', id: invitationRead.id }, { type: 'closeDialogue' }],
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
