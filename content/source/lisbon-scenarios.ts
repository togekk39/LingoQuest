import type { PlanScenarioDefinition } from '@lingoquest/course-pack';

const line = (en: string, es: string) => ({ en, es });

const belem: PlanScenarioDefinition = {
  kind: 'plan',
  id: 'lisbon-belem',
  resumeDigests: ['2991df9f3025b2ea9a279c0c390c69a52245527ba5bec054d172b5d7b2a518c2'],
  entry: 'draft',
  day: 'tomorrow',
  dayLabel: line('Tomorrow', 'Mañana'),
  activity: line('Cultural exchange', 'Intercambio cultural'),
  activityAliases: ['cultural exchange'],
  duration: 30,
  original: { venueId: 'river', start: 960 },
  participants: [
    {
      id: 'ines',
      name: 'Inês',
      free: [960, 1050],
      schedule: line(
        "I'm free from four to five thirty. I have another plan after that.",
        'Estoy libre de cuatro a cinco y media. Después tengo otro plan.',
      ),
    },
    {
      id: 'luz',
      name: 'Luz',
      free: [960, 1080],
      schedule: line(
        "I have a call before four. I'm free at four and after four, until six.",
        'Tengo una llamada antes de las cuatro. Estoy libre desde las cuatro hasta las seis.',
      ),
    },
    {
      id: 'sam',
      name: 'Sam',
      plans: [
        {
          action: 'take the tram',
          reply: line('Yes, Sam is going to take the tram.', 'Sí, Sam va a tomar el tranvía.'),
        },
      ],
      free: [900, 1080],
      schedule: line(
        "I'm free from three to six. I'm going to take the tram.",
        'Estoy libre de tres a seis. Voy a tomar el tranvía.',
      ),
    },
  ],
  venues: [
    {
      id: 'river',
      name: line('By the river', 'Junto al río'),
      aliases: ['by the river', 'river', 'riverfront', 'waterfront'],
      hours: [540, 1140],
      indoors: false,
      note: line('Outdoor meeting point in Belém.', 'Punto de encuentro al aire libre en Belém.'),
      contact: 'ines',
    },
    {
      id: 'center',
      name: line('Cultural center', 'Centro cultural'),
      aliases: ['cultural center', 'cultural centre'],
      hours: [840, 1080],
      indoors: true,
      note: line(
        'Indoors. Open until six. Ask Luz about the room.',
        'Interior. Abierto hasta las seis. Pregúntale a Luz por la sala.',
      ),
      contact: 'luz',
      art: 'lisbon-center',
    },
    {
      id: 'reading',
      name: line('Reading room', 'Sala de lectura'),
      aliases: ['reading room', 'library'],
      hours: [1020, 1140],
      indoors: true,
      note: line(
        'Indoors. Open from five to seven. Ask Sam about the room.',
        'Interior. Abre de cinco a siete. Pregúntale a Sam por la sala.',
      ),
      contact: 'sam',
      art: 'lisbon-reading',
    },
  ],
  notificationRecipients: ['Noah', 'Mia'],
  event: {
    id: 'belem-rain',
    blockedVenues: ['river'],
    notice: line(
      "It's going to rain at three. The outdoor meeting is cancelled. The cultural exchange is still on.",
      'Va a llover a las tres. Se cancela el encuentro al aire libre. El intercambio cultural sigue en pie.',
    ),
    reason: line("It's going to rain.", 'Va a llover.'),
    reasonAliases: [
      "it's going to rain",
      'it is going to rain',
      "it's going to rain at three",
      'it is going to rain at three',
      'it will rain',
      "it'll rain",
    ],
  },
  planReply: line(
    "We're going to take the tram to Belém tomorrow. Let's meet by the river at four for the cultural exchange.",
    'Mañana vamos a tomar el tranvía a Belém. Propongo que nos encontremos junto al río a las cuatro para el intercambio cultural.',
  ),
};

export const belemPlan = belem;
export const belemArrival: PlanScenarioDefinition = {
  ...belem,
  id: 'lisbon-belem-arrival',
  resumeDigests: ['01c575e14d2101b52d84caf43ea82cb56bc0fcb95c04dacaaa6fc58de669efff'],
};
export const belemChange: PlanScenarioDefinition = {
  ...belem,
  id: 'lisbon-belem-change',
  resumeDigests: ['b0d0a8d10a3b4b8bb1af9b7a5c96acd41357cec46266897314dccaa177184a4e'],
  carryFrom: belem.id,
  entry: 'changed',
  eventOnEntry: true,
};
export const belemBackups: PlanScenarioDefinition = {
  ...belem,
  id: 'lisbon-belem-backups',
  resumeDigests: ['48eb03da08a99c46eb1347b8cee644113cf559770f0c4e8de3107ef66ba60510'],
  carryFrom: belemChange.id,
  entry: 'changed',
};

export const bookClub: PlanScenarioDefinition = {
  kind: 'plan',
  id: 'lisbon-book-club',
  resumeDigests: ['ebd455847e0b6080afaf85b9816ad2b3609a1f0fbfa1af381e397ac5afdc8f06'],
  entry: 'changed',
  day: 'saturday',
  dayLabel: line('Saturday', 'Sábado'),
  activity: line('Book club', 'Club de lectura'),
  activityAliases: ['book club'],
  duration: 45,
  original: { venueId: 'garden', start: 600 },
  participants: [
    {
      id: 'rita',
      name: 'Rita',
      free: [660, 780],
      schedule: line(
        "I'm free from eleven to one. I work before eleven.",
        'Estoy libre de once a una. Trabajo antes de las once.',
      ),
    },
    {
      id: 'joel',
      name: 'Joel',
      free: [630, 765],
      schedule: line(
        "I'm free from ten thirty until twelve forty-five. I have lunch after that.",
        'Estoy libre de diez y media a doce y cuarenta y cinco. Después almuerzo.',
      ),
    },
  ],
  venues: [
    {
      id: 'garden',
      name: line('Garden', 'Jardín'),
      aliases: ['garden'],
      hours: [540, 840],
      indoors: false,
      note: line('Closed on Saturday.', 'Cerrado el sábado.'),
      contact: 'rita',
    },
    {
      id: 'studio',
      name: line('Art studio', 'Taller de arte'),
      aliases: ['art studio', 'studio'],
      hours: [600, 720],
      indoors: true,
      note: line('Open until noon. Ask Rita.', 'Abierto hasta el mediodía. Pregúntale a Rita.'),
      contact: 'rita',
    },
    {
      id: 'hall',
      name: line('Community hall', 'Sala comunitaria'),
      aliases: ['community hall', 'hall'],
      hours: [720, 840],
      indoors: true,
      note: line(
        'Open from noon to two. Ask Joel.',
        'Abierto desde el mediodía hasta las dos. Pregúntale a Joel.',
      ),
      contact: 'joel',
    },
  ],
  notificationRecipients: ['Eva', 'Leo'],
  event: {
    id: 'garden-closed',
    blockedVenues: ['garden'],
    notice: line(
      'The garden is closed on Saturday. The book club is still on. We need a new meeting point.',
      'El jardín está cerrado el sábado. El club de lectura sigue en pie. Necesitamos un nuevo punto de encuentro.',
    ),
    reason: line('The garden is closed.', 'El jardín está cerrado.'),
    reasonAliases: ['the garden is closed', 'the garden is closed on saturday'],
  },
  planReply: line(
    'The original plan was the book club in the garden on Saturday at ten. The garden is closed.',
    'El plan original era hacer el club de lectura en el jardín el sábado a las diez. El jardín está cerrado.',
  ),
};
