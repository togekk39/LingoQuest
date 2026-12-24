export type MiamiChallengeTopic = 'ever' | 'whenPast' | 'ready';
type Pattern =
  'experience' | 'question' | 'dated' | 'whenDid' | 'negative' | 'readyUpdate' | 'readyQuestion';

type Fill = {
  id: string;
  topic: MiamiChallengeTopic;
  patterns: Pattern[];
  promptEs: string;
  sentence: string;
  answer: string;
  feedbackEs: string;
};
type Choice = Fill & { distractors: [string, string]; position: 0 | 1 | 2 };
type Cloze = Fill & { verb: string };
type Reading = Omit<Fill, 'sentence'> & { passage: string; distractor: string; position: 0 | 1 };

export const miamiGrammarPrompts: Choice[] = [
  {
    id: 'kim-experience-question',
    topic: 'ever',
    patterns: ['question'],
    promptEs: 'Pregunta si Kim ha probado esta comida alguna vez.',
    sentence: '___ Kim ever tried this food?',
    answer: 'Has',
    distractors: ['Have', 'Did'],
    position: 1,
    feedbackEs: 'Kim es una persona. Para esta pregunta sobre experiencias, empieza con Has.',
  },
  {
    id: 'never-abroad',
    topic: 'ever',
    patterns: ['experience'],
    promptEs: 'Indica que nunca han estado en el extranjero.',
    sentence: 'They ___ never been abroad.',
    answer: 'have',
    distractors: ['has', 'are'],
    position: 2,
    feedbackEs: 'They usa have. Been es el participio de be.',
  },
  {
    id: 'photo-participle',
    topic: 'ever',
    patterns: ['experience'],
    promptEs: 'Cuenta una experiencia sin indicar una fecha.',
    sentence: 'I have ___ a photo.',
    answer: 'taken',
    distractors: ['took', 'take'],
    position: 0,
    feedbackEs: 'Después de have usa taken. Took es el pasado simple.',
  },
  {
    id: 'nico-last-year',
    topic: 'whenPast',
    patterns: ['dated'],
    promptEs: 'Cuenta que Nico tomó una foto el año pasado.',
    sentence: 'Nico ___ a photo last year.',
    answer: 'took',
    distractors: ['taken', 'has taken'],
    position: 2,
    feedbackEs: 'Last year es un periodo terminado. Cuenta ese hecho con took.',
  },
  {
    id: 'ticket-follow-up',
    topic: 'whenPast',
    patterns: ['whenDid'],
    promptEs: 'Pregunta cuándo compró el boleto la otra persona.',
    sentence: 'When did you ___ the ticket?',
    answer: 'buy',
    distractors: ['bought', 'been'],
    position: 1,
    feedbackEs: 'Did ya indica el pasado. Después de you usa la forma base buy.',
  },
  {
    id: 'museum-yesterday',
    topic: 'whenPast',
    patterns: ['dated'],
    promptEs: 'Cuenta que fuiste al museo ayer.',
    sentence: 'I ___ to the museum yesterday.',
    answer: 'went',
    distractors: ['have been', 'go'],
    position: 0,
    feedbackEs: 'Yesterday sitúa la visita en un tiempo terminado. Usa el pasado went.',
  },
  {
    id: 'kim-bag-pending',
    topic: 'ready',
    patterns: ['negative'],
    promptEs: 'Indica que Kim aún no ha preparado el bolso.',
    sentence: 'Kim ___ packed the bag yet.',
    answer: "hasn't",
    distractors: ['has', 'have not'],
    position: 1,
    feedbackEs: 'Usa has not o su forma corta hasn’t con Kim. Yet indica lo que queda pendiente.',
  },
  {
    id: 'bag-already',
    topic: 'ready',
    patterns: ['readyUpdate'],
    promptEs: 'Avisa que el bolso ya está preparado.',
    sentence: 'I have ___ packed the bag.',
    answer: 'already',
    distractors: ['yet', 'ever'],
    position: 2,
    feedbackEs: 'Already indica que una tarea ya se completó.',
  },
  {
    id: 'passport-just',
    topic: 'ready',
    patterns: ['readyUpdate'],
    promptEs: 'Avisa que Nico acaba de traer el pasaporte.',
    sentence: 'Nico has ___ brought the passport.',
    answer: 'just',
    distractors: ['yet', 'ever'],
    position: 0,
    feedbackEs: 'Just entre has y brought señala una acción que acaba de ocurrir.',
  },
  {
    id: 'ticket-status-question',
    topic: 'ready',
    patterns: ['readyQuestion'],
    promptEs: 'Comprueba si la otra persona ya compró el boleto.',
    sentence: '___ you bought the ticket yet?',
    answer: 'Have',
    distractors: ['Has', 'Did'],
    position: 1,
    feedbackEs: 'Have va antes de you para preguntar por el estado actual. Mantén bought.',
  },
];

export const miamiClozePrompts: Cloze[] = [
  {
    id: 'kim-abroad',
    topic: 'ever',
    patterns: ['experience'],
    verb: 'be',
    promptEs: 'Completa con la forma de be. Kim nunca ha estado en el extranjero.',
    sentence: 'Kim has never ___ abroad.',
    answer: 'been',
    feedbackEs: 'Been es el participio de be en has never been abroad.',
  },
  {
    id: 'try-this-food',
    topic: 'ever',
    patterns: ['question'],
    verb: 'try',
    promptEs: 'Completa la pregunta con la forma de try.',
    sentence: 'Have you ever ___ this food?',
    answer: 'tried',
    feedbackEs:
      'Después de Have you ever usa tried. El participio de try cambia y por i antes de -ed.',
  },
  {
    id: 'nico-yesterday',
    topic: 'whenPast',
    patterns: ['dated'],
    verb: 'take',
    promptEs: 'Completa con la forma de take. Nico tomó la foto ayer.',
    sentence: 'Nico ___ a photo yesterday.',
    answer: 'took',
    feedbackEs: 'Took es el pasado simple de take. Yesterday fija la fecha.',
  },
  {
    id: 'kim-bag-ready',
    topic: 'ready',
    patterns: ['readyUpdate'],
    verb: 'pack',
    promptEs: 'Completa con la forma de pack. Kim ya preparó el bolso.',
    sentence: 'Kim has already ___ the bag.',
    answer: 'packed',
    feedbackEs: 'Has already va seguido del participio packed.',
  },
  {
    id: 'nico-ticket-pending',
    topic: 'ready',
    patterns: ['negative'],
    verb: 'buy',
    promptEs: 'Completa con la forma de buy. Nico aún no ha comprado el boleto.',
    sentence: "Nico hasn't ___ the ticket yet.",
    answer: 'bought',
    feedbackEs: 'Bought es el participio de buy. Hasn’t y yet mantienen la compra pendiente.',
  },
];

export const miamiReadingPrompts: Reading[] = [
  {
    id: 'food-experiences',
    topic: 'ever',
    patterns: ['experience'],
    promptEs: '¿Quién ha probado esta comida?',
    passage: "Ana: I've tried this food once. Leo: I've never tried it.",
    answer: 'Ana.',
    distractor: 'Leo.',
    position: 1,
    feedbackEs: 'Once indica una vez. Leo dice never porque no la ha probado.',
  },
  {
    id: 'museum-photo-date',
    topic: 'whenPast',
    patterns: ['dated'],
    promptEs: '¿Cuándo tomó Eva su foto en el museo?',
    passage:
      'Eva: I took a photo at the museum last year. Leo: I took a photo at the market yesterday.',
    answer: 'El año pasado.',
    distractor: 'Ayer.',
    position: 0,
    feedbackEs:
      'Eva tomó la foto en el museo el año pasado. Yesterday corresponde a Leo y el mercado.',
  },
  {
    id: 'bought-ticket-owner',
    topic: 'ready',
    patterns: ['readyUpdate', 'negative'],
    promptEs: '¿Quién ya compró su boleto?',
    passage: "Ana: I've already bought the ticket. Leo: I haven't bought the ticket yet.",
    answer: 'Ana.',
    distractor: 'Leo.',
    position: 1,
    feedbackEs: 'Already confirma la compra de Ana. La de Leo sigue pendiente.',
  },
  {
    id: 'packing-message',
    topic: 'ready',
    patterns: ['readyUpdate', 'negative'],
    promptEs: '¿Qué tarea sigue pendiente?',
    passage: "Eva: I've just brought the passport. Leo: I haven't packed the bag yet.",
    answer: 'Preparar el bolso.',
    distractor: 'Traer el pasaporte.',
    position: 0,
    feedbackEs: 'Eva acaba de traer el pasaporte. Leo dice que aún falta preparar el bolso.',
  },
];

export const miamiChallengeEnglish = [
  ...miamiGrammarPrompts.flatMap(({ sentence, answer, distractors }) =>
    [answer, ...distractors].map((fill) => sentence.replace('___', fill)),
  ),
  ...miamiClozePrompts.flatMap(({ sentence, answer, verb }) => [
    sentence.replace('___', answer),
    verb,
  ]),
  ...miamiReadingPrompts.map(({ passage }) => passage),
];
