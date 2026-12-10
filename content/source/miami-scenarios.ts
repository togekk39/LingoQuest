import type { PreparationScenarioDefinition } from '@lingoquest/course-pack';

const line = (en: string, es: string) => ({ en, es });
const verb = (base: string, past: string, participle: string) => ({ base, past, participle });
const photo = verb('take', 'took', 'taken');
const tryIt = verb('try', 'tried', 'tried');
const bring = verb('bring', 'brought', 'brought');
const pack = verb('pack', 'packed', 'packed');

const main: Pick<PreparationScenarioDefinition, 'participants' | 'facts' | 'coordinatorId'> = {
  coordinatorId: 'kim',
  participants: [
    { id: 'kim', name: 'Kim', role: line('Photo walk host', 'Anfitriona del paseo fotográfico') },
    { id: 'nico', name: 'Nico', role: line('Kayak trip guide', 'Guía de la salida en kayak') },
    { id: 'sam', name: 'Sam', role: line('Packing partner', 'Compañero de preparación') },
    {
      id: 'luz',
      name: 'Luz',
      role: line('Travel journal keeper', 'Encargada de la libreta de viaje'),
    },
  ],
  facts: [
    {
      id: 'kim-photo',
      personId: 'kim',
      activity: line('Taking a photo at a museum', 'Tomar una foto en un museo'),
      verb: photo,
      objects: ['a photo', 'the photo', 'photos', 'a picture', 'pictures', 'a photo at a museum'],
      experience: line(
        "Yes, I have. I've taken photos at a museum.",
        'Sí. He tomado fotos en un museo.',
      ),
      detail: {
        time: ['last June'],
        place: ['Pérez Art Museum Miami', 'the Pérez Art Museum', 'Pérez Art Museum', 'the museum'],
        reply: line(
          'I took the photo at Pérez Art Museum Miami last June.',
          'Tomé la foto en Pérez Art Museum Miami en junio pasado.',
        ),
        record: line(
          'Thanks for adding my photo. I took it at the museum last June.',
          'Gracias por agregar mi foto. La tomé en el museo en junio pasado.',
        ),
      },
    },
    {
      id: 'kim-kayak',
      personId: 'kim',
      activity: line('Kayaking', 'Pasear en kayak'),
      verb: tryIt,
      objects: ['kayaking'],
      experience: line(
        "No, I haven't. I've never tried kayaking.",
        'No. Nunca he probado el kayak.',
      ),
    },
    {
      id: 'nico-kayak',
      personId: 'nico',
      activity: line('Kayaking', 'Pasear en kayak'),
      verb: tryIt,
      objects: ['kayaking'],
      experience: line(
        "Yes, I have. I've tried kayaking once.",
        'Sí. He probado el kayak una vez.',
      ),
      detail: {
        time: ['last July'],
        place: ['Oleta River State Park', 'the park'],
        reply: line(
          'I tried kayaking at Oleta River State Park last July.',
          'Probé el kayak en Oleta River State Park en julio pasado.',
        ),
        record: line(
          "Nico's kayak trip is in your notes. He tried kayaking at the park last July.",
          'La salida de Nico quedó en tu libreta. Probó el kayak en el parque en julio pasado.',
        ),
      },
    },
    {
      id: 'nico-abroad',
      personId: 'nico',
      activity: line('Going abroad', 'Viajar al extranjero'),
      verb: verb('be', 'was', 'been'),
      pastQuestionVerb: 'go',
      objects: ['abroad'],
      experience: line(
        "No, I haven't. I've never been abroad.",
        'No. Nunca he viajado al extranjero.',
      ),
    },
  ],
};

export const miamiExperiences: PreparationScenarioDefinition = {
  ...main,
  kind: 'preparation',
  id: 'miami-experiences',
  title: line('Travelers’ experiences', 'Experiencias de los viajeros'),
  items: [],
};

const mainFacts = ['kim-photo', 'nico-kayak'];

export const miamiPhoto: PreparationScenarioDefinition = {
  ...main,
  kind: 'preparation',
  id: 'miami-photo',
  carryFrom: miamiExperiences.id,
  title: line('Photo and timeline', 'Foto y línea de tiempo'),
  snapshot: { known: mainFacts, details: [], records: [] },
  items: [],
};

export const miamiReady: PreparationScenarioDefinition = {
  ...main,
  kind: 'preparation',
  id: 'miami-ready',
  carryFrom: miamiPhoto.id,
  title: line('Photo walk checklist', 'Lista del paseo fotográfico'),
  snapshot: { known: mainFacts, details: mainFacts, records: mainFacts },
  experienceAssignments: [
    {
      factId: 'kim-photo',
      role: line('Kim leads the photo walk.', 'Kim guía el paseo fotográfico.'),
    },
    {
      factId: 'nico-kayak',
      role: line(
        'Nico can advise on the next kayak outing.',
        'Nico puede asesorar al grupo para la próxima salida en kayak.',
      ),
    },
  ],
  coWorkerId: 'sam',
  items: [
    {
      id: 'digital-ticket',
      label: line('Valid tickets on the phone', 'Entradas válidas en el teléfono'),
      verb: verb('download', 'downloaded', 'downloaded'),
      objects: ['the tickets', 'the digital tickets', 'the tickets on your phone'],
      contactId: 'kim',
      initial: 'done',
      required: true,
      reply: line(
        "Yes, I've already downloaded the tickets. They're on my phone.",
        'Sí, ya descargué las entradas. Están en mi teléfono.',
      ),
    },
    {
      id: 'printed-ticket',
      label: line('Printed tickets (optional)', 'Entradas impresas (opcionales)'),
      verb: verb('print', 'printed', 'printed'),
      objects: ['the tickets', 'the printed tickets', 'the ticket'],
      contactId: 'kim',
      initial: 'pending',
      reply: line(
        "I haven't printed the tickets yet. The phone tickets are enough for our outing.",
        'Todavía no he impreso las entradas. Para nuestra salida bastan las del teléfono.',
      ),
    },
    {
      id: 'passport',
      label: line('Bring the passport', 'Traer el pasaporte'),
      verb: bring,
      objects: ['your passport', 'the passport'],
      contactId: 'nico',
      initial: 'done',
      reply: line("Yes, I've just brought my passport.", 'Sí, acabo de traer mi pasaporte.'),
    },
    {
      id: 'bag',
      label: line('Pack the bag', 'Preparar la mochila'),
      verb: pack,
      objects: ['the bag', 'the backpack', 'our bag'],
      contactId: 'sam',
      initial: 'pending',
      assignable: true,
      required: true,
      reply: line("No, I haven't packed the bag yet.", 'No, todavía no he preparado la mochila.'),
    },
    {
      id: 'water',
      label: line('Bring the water', 'Traer el agua'),
      verb: bring,
      objects: ['the water', 'water', 'our water'],
      contactId: 'sam',
      initial: 'pending',
      assignable: true,
      required: true,
      reply: line("No, I haven't brought the water yet.", 'No, todavía no he traído el agua.'),
    },
  ],
  confirm: line(
    "We're ready for the photo walk. The bag and water are here, and the tickets are on my phone.",
    'El paseo fotográfico está listo. Ya tenemos la mochila y el agua, y las entradas están en mi teléfono.',
  ),
};

export const miamiPicnic: PreparationScenarioDefinition = {
  kind: 'preparation',
  id: 'miami-picnic',
  title: line('Neighborhood picnic checklist', 'Lista del pícnic del barrio'),
  coordinatorId: 'ana',
  coWorkerId: 'luis',
  participants: [
    { id: 'ana', name: 'Ana', role: line('Picnic organizer', 'Organizadora del pícnic') },
    { id: 'luis', name: 'Luis', role: line('Picnic club member', 'Integrante del club de pícnic') },
  ],
  facts: [
    {
      id: 'ana-blanket',
      personId: 'ana',
      activity: line('Bringing a blanket to a picnic', 'Traer una manta a un pícnic'),
      verb: bring,
      objects: ['a blanket', 'the blanket', 'a blanket to a picnic', 'a blanket to the picnic'],
      experience: line(
        "Yes, I have. I've brought a blanket to a picnic before.",
        'Sí. Ya he traído una manta a un pícnic.',
      ),
      detail: {
        time: ['last May'],
        place: ['Bayfront Park', 'the park'],
        reply: line(
          'I brought a blanket to Bayfront Park last May.',
          'Traje una manta a Bayfront Park en mayo pasado.',
        ),
        record: line(
          'Right. You wrote down when I brought the blanket.',
          'Así es. Anotaste cuándo traje la manta.',
        ),
      },
    },
    {
      id: 'luis-mango',
      personId: 'luis',
      activity: line('Trying mango', 'Probar mango'),
      verb: tryIt,
      objects: ['mango', 'a mango'],
      experience: line(
        "Yes, I have. I've tried mango at a picnic.",
        'Sí. He probado mango en un pícnic.',
      ),
      detail: {
        time: ['last June'],
        reply: line(
          'I tried mango with the picnic club last June.',
          'Probé mango con el club de pícnic en junio pasado.',
        ),
        record: line(
          "Luis's experience is in your notes.",
          'La experiencia de Luis quedó en tu libreta.',
        ),
      },
    },
  ],
  items: [
    {
      id: 'food',
      label: line('Pack the food', 'Empacar la comida'),
      verb: pack,
      objects: ['the food', 'food'],
      contactId: 'ana',
      initial: 'done',
      required: true,
      reply: line("Yes, I've already packed the food.", 'Sí, ya empaqué la comida.'),
    },
    {
      id: 'water',
      label: line('Bring the water', 'Traer el agua'),
      verb: bring,
      objects: ['the water', 'water', 'our water'],
      contactId: 'luis',
      initial: 'pending',
      assignable: true,
      required: true,
      reply: line("No, I haven't brought the water yet.", 'No, todavía no he traído el agua.'),
    },
    {
      id: 'blanket',
      label: line('Bring the blanket', 'Traer la manta'),
      verb: bring,
      objects: ['the blanket', 'a blanket', 'our blanket'],
      contactId: 'ana',
      initial: 'pending',
      assignable: true,
      required: true,
      reply: line("No, I haven't brought the blanket yet.", 'No, todavía no he traído la manta.'),
    },
  ],
  confirm: line(
    "We're ready for the picnic. The food, water, and blanket are here.",
    'El pícnic está listo. Ya tenemos la comida, el agua y la manta.',
  ),
};
