import type {
  ExperienceInteraction,
  ExperienceScenarioDefinition,
  ExperienceScenarioTurn,
  ExperienceTask,
} from '@lingoquest/course-pack';

const line = (en: string, es: string) => ({ en, es });
const kim = {
  id: 'kim',
  name: 'Kim',
  role: line('Photo exchange host', 'Anfitriona del intercambio de fotos'),
};
const nico = {
  id: 'nico',
  name: 'Nico',
  role: line('Train and tickets contact', 'Contacto para el tren y los boletos'),
};
const maya = {
  id: 'maya',
  name: 'Maya',
  role: line('Picnic club host', 'Anfitriona del club de picnic'),
};
const leo = {
  id: 'leo',
  name: 'Leo',
  role: line('Picnic supplies contact', 'Contacto para los preparativos'),
};

function noteAction(
  id: string,
  intent: 'experience' | 'choose' | 'detail' | 'record',
  person: typeof kim,
  answers: string[],
  response: ReturnType<typeof line>,
  note: ReturnType<typeof line>,
  alternatives?: string[],
  needs?: string[],
): ExperienceInteraction {
  return {
    id,
    intent,
    ...((intent === 'experience' || intent === 'detail') && { personId: person.id }),
    answers,
    ...(alternatives && { alternatives }),
    ...(needs && { needs }),
    reply: { speaker: person.name, line: response },
    note: { kind: intent, label: note },
  };
}

export const miamiExperiences: ExperienceScenarioDefinition = {
  kind: 'experience',
  id: 'miami-experiences',
  title: line('Meet the travel group', 'Conoce al grupo viajero'),
  subtitle: line(
    'Ask Kim and Nico about their experiences.',
    'Pregunta a Kim y Nico por sus experiencias.',
  ),
  participants: [kim, nico],
  interactions: [
    noteAction(
      'kim-museum',
      'experience',
      kim,
      [
        'Have you ever been to a museum?',
        'Have you ever visited a museum?',
        'Have you been to a museum before?',
      ],
      line(
        "Yes, I have. I've been to a museum, and I've taken photos of Biscayne Bay. I've never taken the train to the airport.",
        'Sí. He ido a un museo y he tomado fotos de la bahía de Biscayne. Nunca he tomado el tren al aeropuerto.',
      ),
      line(
        'Kim has been to a museum and has taken photos. She has never taken the train to the airport.',
        'Kim ha ido a un museo y ha tomado fotos. Nunca ha tomado el tren al aeropuerto.',
      ),
      ['Did you ever visit a museum?'],
    ),
    noteAction(
      'nico-train',
      'experience',
      nico,
      [
        'Have you ever taken the train to the airport?',
        'Have you taken the train to the airport before?',
        'Have you ever taken a train to the airport?',
      ],
      line(
        "Yes, I have. I've taken the train to the airport, and I've tried Cuban coffee. I've never been to the museum.",
        'Sí. He tomado el tren al aeropuerto y he probado el café cubano. Nunca he ido al museo.',
      ),
      line(
        'Nico has taken the airport train and has tried Cuban coffee. He has never been to the museum.',
        'Nico ha tomado el tren al aeropuerto y ha probado el café cubano. Nunca ha ido al museo.',
      ),
      [
        'Did you ever take the train to the airport?',
        'Did you take the train to the airport before?',
      ],
    ),
    noteAction(
      'choose-kim-photo',
      'choose',
      kim,
      [
        "Let's ask Kim to show her photo.",
        "Let's ask Kim to show the photo.",
        "Let's start with Kim's photo.",
      ],
      line(
        "I'll start with my photo of Biscayne Bay.",
        'Voy a empezar con mi foto de la bahía de Biscayne.',
      ),
      line("Start with Kim's photo.", 'Primero, Kim mostrará su foto.'),
      undefined,
      ['kim-museum'],
    ),
    noteAction(
      'choose-nico-train',
      'choose',
      nico,
      [
        "Let's ask Nico to share his train story.",
        "Let's start with Nico's train story.",
        "Let's ask Nico about the train.",
      ],
      line(
        "I'll start with my train ride to the airport.",
        'Voy a empezar con mi viaje al aeropuerto en tren.',
      ),
      line("Start with Nico's train story.", 'Primero, Nico contará su viaje en tren.'),
      undefined,
      ['nico-train'],
    ),
  ],
};

export const miamiPhoto: ExperienceScenarioDefinition = {
  kind: 'experience',
  id: 'miami-photo',
  carryFrom: [miamiExperiences.id],
  title: line('Behind the photo', 'Detrás de la foto'),
  subtitle: line(
    'Kim took the bay photo. Nico took the airport train. Find out when.',
    'Kim tomó la foto de la bahía. Nico tomó el tren al aeropuerto. Averigua cuándo.',
  ),
  participants: [kim, nico],
  interactions: [
    noteAction(
      'kim-photo-detail',
      'detail',
      kim,
      [
        'When did you take the photo?',
        'When did you take that photo?',
        'When did you take it?',
        'When did you take the photo of Biscayne Bay?',
        'What month did you take the photo?',
      ],
      line(
        'I took the photo of Biscayne Bay last May near the Pérez Art Museum.',
        'Tomé la foto de la bahía de Biscayne en mayo pasado cerca del Pérez Art Museum.',
      ),
      line(
        'Kim took the bay photo last May near the Pérez Art Museum.',
        'Kim tomó la foto de la bahía en mayo pasado cerca del Pérez Art Museum.',
      ),
      ['When was the photo taken?'],
    ),
    noteAction(
      'nico-train-detail',
      'detail',
      nico,
      [
        'When did you take the train to the airport?',
        'When did you take the train?',
        'When did you take it?',
        'When did you take the airport train?',
        'What month did you take the train to the airport?',
      ],
      line(
        'I took the train to the airport last June.',
        'Tomé el tren al aeropuerto en junio pasado.',
      ),
      line(
        'Nico took the train to the airport last June.',
        'Nico tomó el tren al aeropuerto en junio pasado.',
      ),
      ['When was your airport train ride?'],
    ),
    noteAction(
      'record-kim-photo',
      'record',
      kim,
      [
        'Kim took the photo last May.',
        'Kim took the photo of Biscayne Bay last May.',
        'Kim took the bay photo last May.',
        'Kim took the photo in May last year.',
        'Last May, Kim took the photo.',
      ],
      line("That's right. The photo is from last May.", 'Así es. La foto es de mayo pasado.'),
      line(
        'Last May · Kim · photo of Biscayne Bay',
        'Mayo pasado · Kim · foto de la bahía de Biscayne',
      ),
      ['Kim took it last May.'],
      ['kim-photo-detail'],
    ),
    noteAction(
      'record-nico-train',
      'record',
      nico,
      [
        'Nico took the train to the airport last June.',
        'Nico took the airport train last June.',
        'Nico took the train to the airport in June last year.',
        'Last June, Nico took the train to the airport.',
      ],
      line(
        "That's right. My train ride was last June.",
        'Así es. Mi viaje en tren fue en junio pasado.',
      ),
      line('Last June · Nico · airport train', 'Junio pasado · Nico · tren al aeropuerto'),
      ['Nico took it last June.'],
      ['nico-train-detail'],
    ),
  ],
};

function check(
  taskId: string,
  person: typeof kim,
  answers: string[],
  reply: ReturnType<typeof line>,
  alternatives?: string[],
): ExperienceInteraction {
  return {
    id: `check-${taskId}`,
    intent: 'check',
    personId: person.id,
    answers,
    ...(alternatives && { alternatives }),
    check: taskId,
    reply: { speaker: person.name, line: reply },
  };
}

type Job = {
  taskId: string;
  owner: typeof kim;
  command: string;
  participle: string;
  label: ReturnType<typeof line>;
  checkReply: ReturnType<typeof line>;
  pluralObject?: true;
  adjust?: boolean;
};

function workActions(job: Job, lead: typeof kim, backup: typeof kim): ExperienceInteraction[] {
  const { taskId, command, participle, label, checkReply, pluralObject, adjust, owner } = job;
  const object = command.slice(command.indexOf(' ') + 1);
  return [
    check(taskId, owner, [`Have you ${participle} yet?`, `Have you ${participle}?`], checkReply, [
      `Did you ${command} yet?`,
      `${pluralObject ? 'Are' : 'Is'} ${object} ready yet?`,
    ]),
    ...['player', lead.id, backup.id].flatMap((ownerId): ExperienceInteraction[] => {
      const named = ownerId === 'player' ? undefined : ownerId === lead.id ? lead : backup;
      const speaker = named ?? lead;
      const subject = named?.name ?? 'I';
      const commitment = named ? `I'll ${command}.` : `Thanks. You'll ${command}.`;
      const commitmentEs = named
        ? `Me encargo de ${label.es.toLowerCase()}.`
        : `Gracias. Tú te encargas de ${label.es.toLowerCase()}.`;
      const done = named ? "I've" : "You've";
      const actions: ExperienceInteraction[] = [
        {
          id: `commit-${taskId}-${ownerId}`,
          intent: 'commit',
          answers: [`${subject} will ${command}.`, `${subject}'ll ${command}.`],
          update: { taskId, owner: ownerId, status: 'promised' },
          reply: { speaker: speaker.name, line: line(commitment, commitmentEs) },
        },
        {
          id: `complete-${taskId}-${ownerId}`,
          intent: 'complete',
          answers: [
            `${subject} ${named ? 'has' : 'have'} ${participle}.`,
            `${subject} ${named ? 'has' : 'have'} already ${participle}.`,
            `${subject} ${named ? 'has' : 'have'} just ${participle}.`,
            ...(!named
              ? []
              : [
                  `${subject}'s ${participle}.`,
                  `${subject}'s already ${participle}.`,
                  `${subject}'s just ${participle}.`,
                ]),
          ],
          alternatives: [`${subject} ${participle}.`],
          update: { taskId, owner: ownerId, status: 'done' },
          reply: {
            speaker: speaker.name,
            line: line(
              `That's right. ${done} just ${participle}.`,
              `Así es. Ya podemos marcar lo siguiente como hecho: ${label.es.toLowerCase()}.`,
            ),
          },
        },
      ];
      if (adjust) {
        actions.push({
          id: `adjust-${taskId}-${ownerId}`,
          intent: 'adjust',
          answers: [
            `${subject} will ${command} instead.`,
            `${subject}'ll ${command} instead.`,
            `${subject} will ${command} now.`,
            `${subject}'ll ${command} now.`,
          ],
          update: { taskId, owner: ownerId, status: 'promised' },
          reply: {
            speaker: speaker.name,
            line: line(
              named ? `I'll ${command} instead.` : `You'll ${command} instead.`,
              named
                ? `Cambio acordado. Ahora yo voy a ${label.es.toLowerCase()}.`
                : `Cambio acordado. Ahora tú vas a ${label.es.toLowerCase()}.`,
            ),
          },
        });
      }
      return actions;
    }),
  ];
}

const passportJob: Job = {
  taskId: 'passports',
  owner: kim,
  command: 'check the passports',
  participle: 'checked the passports',
  pluralObject: true,
  label: line('Check the passports', 'Revisar los pasaportes'),
  checkReply: line(
    "I haven't checked the passports yet.",
    'Todavía no he revisado los pasaportes.',
  ),
  adjust: true,
};
const folderJob: Job = {
  taskId: 'folder',
  owner: nico,
  command: 'bring the travel folder',
  participle: 'brought the travel folder',
  label: line('Bring the travel folder', 'Traer la carpeta de viaje'),
  checkReply: line(
    "I haven't brought the travel folder yet.",
    'Todavía no he traído la carpeta de viaje.',
  ),
  adjust: true,
};
const blanketJob: Job = {
  taskId: 'blanket',
  owner: maya,
  command: 'bring the blanket',
  participle: 'brought the blanket',
  label: line('Bring the blanket', 'Traer la manta'),
  checkReply: line("I haven't brought the blanket yet.", 'Todavía no he traído la manta.'),
};

function jobTask(job: Job, lead: typeof kim, backup: typeof kim): ExperienceTask {
  return {
    id: job.taskId,
    label: job.label,
    owner: job.owner.id,
    status: 'pending',
    eligible: ['player', lead.id, backup.id],
    required: true,
  };
}

export const miamiPreparation: ExperienceScenarioDefinition = {
  kind: 'experience',
  id: 'miami-preparation',
  carryFrom: [miamiExperiences.id, miamiPhoto.id],
  title: line('Travel checklist', 'Lista de viaje'),
  subtitle: line(
    'This trip accepts mobile tickets. Printed copies are optional. Check the passports and bring the travel folder.',
    'En este viaje ficticio se aceptan boletos en el teléfono. Las copias impresas son opcionales. Revisen los pasaportes y lleven la carpeta de viaje.',
  ),
  participants: [kim, nico],
  tasks: [
    { id: 'bag', label: line('Pack the bag', 'Preparar la maleta'), owner: kim.id, status: 'done' },
    {
      id: 'mobile-tickets',
      label: line('Valid tickets on the phone', 'Boletos válidos en el teléfono'),
      owner: nico.id,
      status: 'done',
      required: true,
    },
    {
      id: 'printed-tickets',
      label: line('Print the tickets (optional)', 'Imprimir los boletos (opcional)'),
      owner: nico.id,
      status: 'pending',
    },
    jobTask(passportJob, kim, nico),
    jobTask(folderJob, kim, nico),
  ],
  interactions: [
    check(
      'bag',
      kim,
      ['Have you packed the bag yet?', 'Have you packed your bag yet?', 'Have you packed the bag?'],
      line("I've just packed my bag.", 'Acabo de preparar mi maleta.'),
    ),
    check(
      'mobile-tickets',
      nico,
      [
        'Have you bought the tickets yet?',
        'Have you bought the tickets?',
        'Have you saved the tickets on your phone yet?',
      ],
      line(
        "I've already bought our tickets. I have them on my phone.",
        'Ya compré nuestros boletos. Los tengo en mi teléfono.',
      ),
    ),
    check(
      'printed-tickets',
      nico,
      ['Have you printed the tickets yet?', 'Have you printed the tickets?'],
      line(
        "I haven't printed them yet, but I have them on my phone.",
        'Todavía no los he impreso, pero los tengo en mi teléfono.',
      ),
    ),
    ...workActions(passportJob, kim, nico),
    ...workActions(folderJob, kim, nico),
    {
      id: 'confirm-departure',
      intent: 'confirm',
      answers: [
        'We are ready to leave.',
        'We are ready to go.',
        'Everything we need is ready.',
        'We have checked the passports, and we have brought the travel folder.',
      ],
      reply: {
        speaker: nico.name,
        line: line(
          "The passports and the travel folder are ready. We have the tickets on my phone. Let's go!",
          'Los pasaportes y la carpeta de viaje ya están listos. Tengo los boletos en mi teléfono. ¡Vámonos!',
        ),
      },
    },
  ],
};

export const miamiTransfer: ExperienceScenarioDefinition = {
  kind: 'experience',
  id: 'miami-transfer',
  title: line('Peacock Park picnic', 'Día de campo en Peacock Park'),
  subtitle: line(
    'Maya and Leo are getting ready for their club picnic. Make sure the blanket is ready before you leave for the park.',
    'Maya y Leo preparan un día de campo ficticio con su club. La manta debe estar lista antes de salir.',
  ),
  participants: [maya, leo],
  tasks: [
    {
      id: 'food',
      label: line('Buy the food', 'Comprar la comida'),
      owner: leo.id,
      status: 'done',
      required: true,
    },
    {
      id: 'water',
      label: line('Pack the water', 'Guardar el agua'),
      owner: maya.id,
      status: 'done',
      required: true,
    },
    jobTask(blanketJob, maya, leo),
  ],
  interactions: [
    noteAction(
      'maya-blanket',
      'experience',
      maya,
      [
        'Have you ever brought a blanket to a picnic?',
        'Have you ever brought a blanket on a picnic?',
        'Have you ever brought a blanket?',
      ],
      line(
        "Yes, I have. I've brought a blanket to a picnic before.",
        'Sí. Ya he llevado una manta a un día de campo.',
      ),
      line(
        'Maya has brought a blanket to a picnic before.',
        'Maya ya ha llevado una manta a un día de campo.',
      ),
      ['Did you ever bring a blanket to a picnic?'],
    ),
    noteAction(
      'maya-blanket-detail',
      'detail',
      maya,
      [
        'When did you bring the blanket?',
        'When did you bring a blanket to a picnic?',
        'When did you bring it?',
      ],
      line(
        'I brought a blanket to the club picnic last April.',
        'Llevé una manta al día de campo del club en abril pasado.',
      ),
      line(
        'Maya brought a blanket to the club picnic last April.',
        'Maya llevó una manta al día de campo del club en abril pasado.',
      ),
      ['When was the picnic where you brought the blanket?'],
      ['maya-blanket'],
    ),
    check(
      'food',
      leo,
      ['Have you bought the food yet?', 'Have you bought the food?'],
      line("I've already bought the food.", 'Ya compré la comida.'),
    ),
    check(
      'water',
      maya,
      ['Have you packed the water yet?', 'Have you packed the water?'],
      line("I've just packed the water.", 'Acabo de guardar el agua.'),
    ),
    ...workActions(blanketJob, maya, leo),
    {
      id: 'confirm-picnic',
      intent: 'confirm',
      answers: [
        'We are ready for the picnic.',
        'We are ready to go.',
        'Everything we need is ready.',
        'We have brought the blanket. The food and water are ready.',
      ],
      reply: {
        speaker: maya.name,
        line: line(
          "We have the food, the water, and the blanket. We're ready for the picnic.",
          'Tenemos la comida, el agua y la manta. Ya estamos listos para el día de campo.',
        ),
      },
    },
  ],
};

const owners = (prefix: string, lead: typeof kim, backup: typeof kim) =>
  ['player', lead.id, backup.id].map((who) => `${prefix}-${who}`);
const prepChoices = (intent: 'commit' | 'adjust' | 'complete', taskId: string) =>
  owners(`${intent}-${taskId}`, kim, nico);
const transferChoices = (intent: 'commit' | 'complete') => owners(`${intent}-blanket`, maya, leo);

export const miamiScenarioGroups = {
  experiences: [['kim-museum'], ['nico-train']],
  experienceActivity: [['choose-kim-photo', 'choose-nico-train']],
  photoAsk: [['kim-photo-detail'], ['nico-train-detail']],
  photoRecord: [['record-kim-photo'], ['record-nico-train']],
  prepCheck: [
    ['check-bag', 'check-mobile-tickets', 'check-printed-tickets'],
    ['check-passports', 'check-folder'],
  ],
  prepCommit: [prepChoices('commit', 'passports'), prepChoices('commit', 'folder')],
  prepAdjust: [[...prepChoices('adjust', 'passports'), ...prepChoices('adjust', 'folder')]],
  prepComplete: [prepChoices('complete', 'passports'), prepChoices('complete', 'folder')],
  prepConfirm: [['confirm-departure']],
  transferExperience: [['maya-blanket']],
  transferDetail: [['maya-blanket-detail']],
  transferCheck: [['check-food', 'check-water'], ['check-blanket']],
  transferCommit: [transferChoices('commit')],
  transferComplete: [transferChoices('complete')],
  transferConfirm: [['confirm-picnic']],
};

export function experienceTurn(
  groups: readonly (readonly string[])[],
  objective?: 'ever' | 'when-past' | 'ready',
  dimension: 'grammar_production' | 'writing' = 'grammar_production',
): ExperienceScenarioTurn {
  return {
    action: 'experience',
    groups: groups.map((group) => [...group]),
    targets: objective ? [{ targetId: `lq-miami-experiences.${objective}`, dimension }] : [],
  };
}

export function miamiScenarioModels(
  definition: ExperienceScenarioDefinition,
  groups: readonly (readonly string[])[],
) {
  return groups.flatMap((group) =>
    group.flatMap((id) => {
      const model = definition.interactions.find((entry) => entry.id === id)?.answers[0];
      return model ? [model] : [];
    }),
  );
}
