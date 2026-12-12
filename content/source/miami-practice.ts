import type { LearningError } from '@lingoquest/contracts';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import { miamiRead, miamiWrite, type MiamiTopic } from './miami-assessments';
import { miamiForms as f } from './miami-lessons';

type Prompt = [prompt: string, model: string, ...equivalentAnswers: string[]];
type Repair = {
  id: string;
  topic: MiamiTopic;
  target: Ref;
  error: LearningError;
  feedback: string;
  guided: Prompt;
  confirm: Prompt;
  requires?: Ref[];
};

const repairs: Repair[] = [
  {
    id: 'auxiliary',
    topic: 'question',
    target: f.ever,
    error: 'perfect_auxiliary',
    feedback: 'La pregunta necesita have o has antes del sujeto.',
    guided: [
      'Agrega Have al principio para preguntar por esta comida.',
      'Have you ever tried this food?',
    ],
    confirm: [
      'En otra conversación, pregunta a un amigo si ha estado alguna vez en el extranjero.',
      'Have you ever been abroad?',
    ],
    requires: [f.question],
  },
  {
    id: 'agreement',
    topic: 'ever',
    target: f.ever,
    error: 'perfect_agreement',
    feedback: 'Usa has con un nombre singular y have con they.',
    guided: [
      'Corrige solo el auxiliar de la afirmación: «Kim have taken photos».',
      'Kim has taken photos.',
      "Kim's taken photos.",
    ],
    confirm: [
      'En el club, anota que Eva ha probado esta comida.',
      'Eva has tried this food.',
      "Eva's tried this food.",
    ],
    requires: [f.experience],
  },
  {
    id: 'participle',
    topic: 'ever',
    target: f.ever,
    error: 'perfect_participle',
    feedback: 'Después de have o has usa el participio. Took es pasado; taken es participio.',
    guided: ['Corrige «She has took a photo».', 'She has taken a photo.'],
    confirm: [
      'Para las fichas de una exposición, escribe que Leo ha tomado fotos.',
      'Leo has taken photos.',
      "Leo's taken photos.",
    ],
  },
  {
    id: 'question-order',
    topic: 'question',
    target: f.ever,
    error: 'perfect_word_order',
    feedback: 'Empieza con Have o Has, sigue con el sujeto y después pon ever y el participio.',
    guided: ['Ordena: you / ever / have / taken a photo.', 'Have you ever taken a photo?'],
    confirm: [
      'A un nuevo compañero, pregúntale si ha probado alguna vez el mango.',
      'Have you ever tried mango?',
    ],
    requires: [f.question],
  },
  {
    id: 'never',
    topic: 'ever',
    target: f.ever,
    error: 'perfect_adverb',
    feedback: 'Never ya expresa una negación. Ponlo antes del participio sin agregar not.',
    guided: [
      'Elimina la negación redundante de «They have not never been abroad».',
      'They have never been abroad.',
    ],
    confirm: [
      'Anota que Ana nunca ha estado en el extranjero.',
      'Ana has never been abroad.',
      "Ana's never been abroad.",
    ],
  },
  {
    id: 'experience-person',
    topic: 'ever',
    target: f.ever,
    error: 'miami_experience_fact',
    feedback: 'Relaciona el nombre con su acción y comprueba si el mensaje dice never.',
    guided: [
      'Kim toma fotos en los viajes y Nico hace kayak. Anota la experiencia con fotos de Kim.',
      'Kim has taken photos.',
      "Kim's taken photos.",
    ],
    confirm: [
      'En una exposición nueva, Ana confirma que ha tomado una foto y Leo que ha hecho kayak. Anota la experiencia de Leo.',
      'Leo has tried kayaking.',
      "Leo's tried kayaking.",
    ],
  },
  {
    id: 'finished-time',
    topic: 'whenPast',
    target: f.whenPast,
    error: 'perfect_finished_time',
    feedback: 'Con un tiempo pasado terminado, usa pasado simple: took en vez de has taken.',
    guided: [
      'Corrige el tiempo verbal de «Kim has taken a photo last June».',
      'Kim took a photo last June.',
      'Last June, Kim took a photo.',
      'Last June Kim took a photo.',
    ],
    confirm: [
      'Para un álbum nuevo, escribe que Eva tomó una foto ayer.',
      'Eva took a photo yesterday.',
      'Yesterday, Eva took a photo.',
    ],
    requires: [f.dated],
  },
  {
    id: 'did-base',
    topic: 'whenPast',
    target: f.whenPast,
    error: 'did_base',
    feedback: 'El auxiliar did marca el pasado. Usa después el verbo base: take, go o buy.',
    guided: ['Corrige «When did you took the photo?»', 'When did you take the photo?'],
    confirm: [
      'En otro viaje, pregunta cuándo compró una persona el boleto.',
      'When did you buy the ticket?',
    ],
    requires: [f.did, f.whenDid],
  },
  {
    id: 'timeline-fact',
    topic: 'whenPast',
    target: f.whenPast,
    error: 'miami_timeline_fact',
    feedback: 'Verifica el nombre, la experiencia y el tiempo terminado antes de escribir.',
    guided: [
      'En la ficha, Nico hizo kayak en julio pasado. Escribe ese dato en pasado simple.',
      'Nico tried kayaking last July.',
      'Last July, Nico tried kayaking.',
      'Last July Nico tried kayaking.',
    ],
    confirm: [
      'La nota del club dice que Leo tomó una foto en mayo pasado y Eva en junio pasado. Registra lo que hizo Leo.',
      'Leo took a photo last May.',
      'Last May, Leo took a photo.',
      'Last May Leo took a photo.',
    ],
    requires: [f.dated],
  },
  {
    id: 'ready-adverb',
    topic: 'ready',
    target: f.ready,
    error: 'perfect_adverb',
    feedback:
      'Just destaca que algo acaba de pasar. Already marca que ya está hecho. Yet acompaña preguntas y negativas.',
    guided: [
      'Di que acabas de empacar tu maleta. Coloca just después de have.',
      "I've just packed my suitcase.",
    ],
    confirm: [
      'Avísale al coordinador que Ana acaba de traer la manta al club. Usa just.',
      'Ana has just brought the blanket.',
      "Ana's just brought the blanket.",
    ],
    requires: [f.readyUpdate],
  },
  {
    id: 'ready-state',
    topic: 'ready',
    target: f.ready,
    error: 'miami_preparation_state',
    feedback:
      'La acción sigue pendiente si hay not, o si lo único que aparece es un compromiso con will.',
    guided: [
      'Los boletos no se han impreso. Redacta una actualización de Kim: usa she, has not, printed y yet.',
      "She hasn't printed the tickets yet.",
      'She has not yet printed the tickets.',
    ],
    confirm: [
      'En otro viaje, Eva todavía no ha preparado la maleta. Escribe ese pendiente para su compañera con yet.',
      "Eva hasn't packed the suitcase yet.",
      'Eva has not yet packed the suitcase.',
    ],
    requires: [f.negative],
  },
  {
    id: 'ready-agreement',
    topic: 'ready',
    target: f.ready,
    error: 'perfect_agreement',
    feedback: 'Para una sola persona, como Kim o Eva, usa has.',
    guided: [
      'Corrige «Kim have already bought the tickets».',
      'Kim has already bought the tickets.',
      "Kim's already bought the tickets.",
      'Kim has bought the tickets already.',
      "Kim's bought the tickets already.",
    ],
    confirm: [
      'En el club, avisa que Eva ya ha traído el agua con already.',
      'Eva has already brought the water.',
      "Eva's already brought the water.",
      'Eva has brought the water already.',
      "Eva's brought the water already.",
    ],
    requires: [f.readyUpdate],
  },
  {
    id: 'ready-auxiliary',
    topic: 'ready',
    target: f.ready,
    error: 'perfect_auxiliary',
    feedback:
      'Entre una persona y el participio necesitas has o have. Coloca not después de ese auxiliar.',
    guided: [
      'Corrige «I not packed my bag yet».',
      "I haven't packed my bag yet.",
      'I have not yet packed my bag.',
    ],
    confirm: [
      'Un compañero aún no ha descargado los boletos. Escribe el pendiente con Leo y yet.',
      "Leo hasn't downloaded the tickets yet.",
      'Leo has not yet downloaded the tickets.',
    ],
    requires: [f.negative],
  },
  {
    id: 'ready-participle',
    topic: 'ready',
    target: f.ready,
    error: 'perfect_participle',
    feedback: 'Después de have o has, elige el participio. Para bring usa brought.',
    guided: ['Corrige «I have just bring the blanket».', 'I have just brought the blanket.'],
    confirm: [
      'Escribe que el grupo ya ha traído el agua. Usa we y already.',
      'We have already brought the water.',
      'We have brought the water already.',
    ],
    requires: [f.readyUpdate],
  },
  {
    id: 'ready-question-order',
    topic: 'ready',
    target: f.ready,
    error: 'perfect_word_order',
    feedback: 'Empieza con Have o Has antes del sujeto y deja yet al final.',
    guided: ['Ordena: you / have / packed / the bag / yet.', 'Have you packed the bag yet?'],
    confirm: [
      'A otra persona, pregúntale si ya trajo la manta para el día de campo. Usa yet.',
      'Have you brought the blanket yet?',
    ],
    requires: [f.readyQuestion],
  },
  {
    id: 'commitment-base',
    topic: 'ready',
    target: f.will,
    error: 'will_base',
    feedback: 'Después de will usa el verbo base: bring, no brought. Es un compromiso.',
    guided: ['Corrige «I will brought the water».', 'I will bring the water.'],
    confirm: ['Para otra salida, comprométete a traer la manta.', 'I will bring the blanket.'],
    requires: [f.offer],
  },
];

const grammarRepairs = repairs.flatMap(
  ({
    id,
    topic,
    target,
    error,
    feedback,
    guided: [guidePrompt, ...guideAnswers],
    confirm: [confirmPrompt, ...confirmAnswers],
    requires,
  }) => [
    miamiWrite(`repair-${id}`, topic, target, guidePrompt, guideAnswers, feedback, {
      guided: true,
      remediates: [error],
      hint: feedback,
      requires,
    }),
    miamiWrite(`confirm-${id}`, topic, target, confirmPrompt, confirmAnswers, feedback, {
      review: true,
      remediates: [error],
      requires,
    }),
  ],
);

type ListeningSpec = {
  topic: MiamiTopic;
  target: Ref;
  errorTags: LearningError[];
  feedback: string;
  hint: string;
  guided: ListeningClip;
  confirm: ListeningClip;
  later: ListeningClip;
};
type ListeningClip = [audio: string, prompt: string, choices: [string, string], correct: number];

const listening: ListeningSpec[] = [
  {
    topic: 'ever',
    target: f.ever,
    errorTags: ['perfect_adverb', 'miami_experience_fact'],
    feedback: 'Escucha el nombre y qué acción va con has tried o has never tried.',
    hint: 'En este mensaje, never señala la actividad que la persona todavía no ha hecho.',
    guided: [
      'Eva has taken a photo. Leo has never taken a photo.',
      'Escucha el mensaje del taller. ¿Quién tiene experiencia tomando una foto?',
      ['Eva.', 'Leo.'],
      0,
    ],
    confirm: [
      'Ana has never tried this food. Luis has tried it once.',
      'En la muestra de comida, ¿quién ya probó lo que ofrecen?',
      ['Ana.', 'Luis.'],
      1,
    ],
    later: [
      'Leo has been abroad once. Eva has never been abroad.',
      'En la charla de viajes, ¿quién tiene experiencia en el extranjero?',
      ['Eva.', 'Leo.'],
      1,
    ],
  },
  {
    topic: 'whenPast',
    target: f.whenPast,
    errorTags: ['miami_timeline_fact', 'perfect_finished_time'],
    feedback: 'Identifica el detalle que se dice en pasado con un momento terminado.',
    hint: 'Ubica last antes del mes y escucha qué sujeto va con ese detalle.',
    guided: [
      'Eva took a photo last May. Leo took a photo last June.',
      'Escucha el registro de fotos. ¿Quién tomó una foto en mayo?',
      ['Leo.', 'Eva.'],
      1,
    ],
    confirm: [
      'Ana has been to the museum. She went to the museum last year. Luis went to the beach yesterday.',
      'Escucha el mensaje para el álbum. ¿Qué hizo Ana y cuándo?',
      ['Fue al museo el año pasado.', 'Fue a la playa ayer.'],
      0,
    ],
    later: [
      'Leo has taken a photo at the beach. He took it last July. Eva took a photo at the market yesterday.',
      'Escucha dos relatos de la exposición. ¿A qué evento corresponde julio?',
      ['Eva tomó una foto en el mercado.', 'Leo tomó una foto en la playa.'],
      1,
    ],
  },
  {
    topic: 'ready',
    target: f.ready,
    errorTags: ['miami_preparation_state', 'perfect_adverb'],
    feedback:
      'Already y just indican algo hecho. Not y yet indican un pendiente. Will dice qué hará alguien.',
    hint: 'Localiza haven’t y yet. La acción que acompañan sigue pendiente.',
    guided: [
      "Eva has already bought the ticket. Leo hasn't packed his suitcase yet.",
      'Escucha la lista del viaje corto. ¿Qué falta?',
      ['Comprar el boleto.', 'Preparar la maleta.'],
      1,
    ],
    confirm: [
      "Ana has just packed the food. Luis hasn't brought the water yet. Ana will bring the blanket.",
      'En el nuevo mensaje del club, ¿qué acaba de quedar listo?',
      ['La comida.', 'El agua y la manta.'],
      0,
    ],
    later: [
      "Eva has just brought her passport. Leo hasn't downloaded the tickets yet. Eva will pack the bag.",
      'En el mensaje previo a la salida, ¿qué podemos confirmar que está listo?',
      ['La descarga y el bolso.', 'El pasaporte.'],
      1,
    ],
  },
];

const listeningPractice = listening.flatMap(
  ({ topic, target, guided, confirm, later, hint, feedback, errorTags }) => {
    const topicId = topic === 'whenPast' ? 'when-past' : topic;
    const requires = topic === 'whenPast' ? [f.dated] : [];
    const build = (
      stage: 'guided' | 'confirm' | 'later',
      [audio, prompt, choices, correct]: ListeningClip,
    ) =>
      miamiRead(`${topicId}-listen-${stage}`, topic, target, prompt, choices, correct, feedback, {
        audio,
        requires,
        ...(stage === 'guided' ? { guided: true as const, hint } : { review: true as const }),
        remediates: errorTags,
        optionErrors: { [String(1 - correct)]: errorTags[0] },
      });
    return [build('guided', guided), build('confirm', confirm), build('later', later)];
  },
);

type ReadingSpec = {
  topic: MiamiTopic;
  target: Ref;
  errorTags: LearningError[];
  feedback: string;
  guided: ListeningClip;
  confirm: ListeningClip;
};

const readingRepairs: ReadingSpec[] = [
  {
    topic: 'ever',
    target: f.ever,
    errorTags: ['miami_experience_fact', 'perfect_adverb'],
    feedback:
      'Sigue el nombre antes de has. Never cambia el dato: esa persona no ha hecho la actividad.',
    guided: [
      'Eva has taken photos. Leo has never taken photos.',
      'Lee las fichas del taller. ¿Quién tiene experiencia con fotos?',
      ['Leo.', 'Eva.'],
      1,
    ],
    confirm: [
      'Ana has tried mango. Luis has never tried mango.',
      'La muestra de comida busca a alguien que todavía no ha probado el mango. ¿A quién invitan?',
      ['Luis.', 'Ana.'],
      0,
    ],
  },
  {
    topic: 'whenPast',
    target: f.whenPast,
    errorTags: ['miami_timeline_fact'],
    feedback: 'Relaciona cada persona con su acción y con su propio detalle de tiempo o lugar.',
    guided: [
      'Leo took a photo at the beach. Eva took a photo at the market.',
      'Lee las dos fichas. ¿Quién tomó la foto en el mercado?',
      ['Eva.', 'Leo.'],
      0,
    ],
    confirm: [
      'Luis went to the market last May. Ana went to the museum last June.',
      'El álbum clasifica las visitas por fecha. ¿Qué corresponde a junio?',
      ['La visita de Luis al mercado.', 'La visita de Ana al museo.'],
      1,
    ],
  },
  {
    topic: 'ready',
    target: f.ready,
    errorTags: ['miami_preparation_state'],
    feedback: 'Will marca un compromiso. Comprueba qué acción se hizo y cuál queda pendiente.',
    guided: [
      "Eva has already brought the blanket. Leo hasn't packed the food yet.",
      'Lee la lista. ¿Qué queda pendiente?',
      ['Empacar la comida.', 'Traer la manta.'],
      0,
    ],
    confirm: [
      "Ana has just packed the bag. Luis will bring the water. Ana hasn't printed the tickets yet.",
      '¿Qué puede marcar el grupo como terminado?',
      ['Traer el agua e imprimir los boletos.', 'Empacar el bolso.'],
      1,
    ],
  },
];

const readingPractice = readingRepairs.flatMap(
  ({ topic, target, errorTags, feedback, guided, confirm }) => {
    const topicId = topic === 'whenPast' ? 'when-past' : topic;
    const build = (
      stage: 'guided' | 'confirm',
      [passage, prompt, choices, correct]: ListeningClip,
    ) =>
      miamiRead(
        `${topicId}-read-${stage}`,
        topic,
        target,
        prompt,
        choices,
        correct,
        feedback,
        {
          ...(stage === 'guided'
            ? { guided: true as const, hint: feedback }
            : { review: true as const }),
          remediates: errorTags,
          optionErrors: { [String(1 - correct)]: errorTags[0] },
        },
        passage,
      );
    return [build('guided', guided), build('confirm', confirm)];
  },
);

export const miamiPractice = [...grammarRepairs, ...listeningPractice, ...readingPractice];
