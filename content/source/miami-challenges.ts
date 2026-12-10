import type { ChallengeType } from '../../packages/offline-engine/src/challenge-learning';
import type { TravelExerciseStep } from '../../packages/offline-engine/src/travel-content';
import { miamiActivity } from './miami-assessments';

type Topic = Parameters<typeof miamiActivity>[1];

function challengeChoice(
  id: string,
  topic: Topic,
  format: 'grammar' | 'reading',
  text: string,
  promptEs: string,
  choices: [string, string, ...string[]],
  correctIndex: number,
  feedbackEs: string,
) {
  const reading = format === 'reading';
  return miamiActivity(`challenge-${id}`, topic, {
    type: 'single_choice',
    ...(reading ? { passage: text } : { sentence: text, dimension: 'grammar_understanding' }),
    promptEs,
    feedbackEs,
    optionsLanguage: reading ? 'es' : 'en',
    acceptedAnswers: [choices[correctIndex]],
    options: choices.map((value, index) => ({ id: String(index + 1), text: value })),
    correctOptionId: String(correctIndex + 1),
  });
}

function cloze(
  id: string,
  topic: Topic,
  sentence: string,
  promptEs: string,
  answer: string,
  feedbackEs: string,
) {
  return miamiActivity(`challenge-cloze-${id}`, topic, {
    type: 'cloze',
    dimension: 'grammar_production',
    promptEs,
    feedbackEs,
    sentence,
    acceptedAnswers: [answer],
  });
}

const challengeGrammar = (
  id: string,
  topic: Topic,
  sentence: string,
  choices: [string, string, ...string[]],
  correctIndex: number,
  feedbackEs: string,
  promptEs = 'Elige la forma que completa la frase.',
) => challengeChoice(id, topic, 'grammar', sentence, promptEs, choices, correctIndex, feedbackEs);

const challengeReading = (
  id: string,
  topic: Topic,
  passage: string,
  promptEs: string,
  choices: [string, string, ...string[]],
  correctIndex: number,
  feedbackEs: string,
) =>
  challengeChoice(
    `read-${id}`,
    topic,
    'reading',
    passage,
    promptEs,
    choices,
    correctIndex,
    feedbackEs,
  );

export const miamiChallenges = {
  grammar_rush: [
    challengeGrammar(
      'she-has',
      'experiences',
      'She ___ been to the museum.',
      ['have', 'has'],
      1,
      'She pide has antes del participio been.',
    ),
    challengeGrammar(
      'food-question',
      'ever',
      '___ you ever tried this food?',
      ['Have', 'Has', 'Did'],
      0,
      'En la pregunta sobre experiencias, have va antes de you y ever va antes de tried.',
    ),
    challengeGrammar(
      'been-abroad',
      'experiences',
      'I have never ___ abroad.',
      ['was', 'be', 'been'],
      2,
      'Después de have y never, usa been, el participio de be.',
    ),
    challengeGrammar(
      'photo-participle',
      'experiences',
      'We have ___ a photo.',
      ['take', 'taken', 'took'],
      1,
      'Taken es el participio que acompaña a have. Took es el pasado simple.',
    ),
    challengeGrammar(
      'photo-yesterday',
      'dated',
      'I ___ a photo yesterday.',
      ['took', 'have taken', 'take'],
      0,
      'Yesterday marca un tiempo terminado. Usa took para hablar de esa foto.',
    ),
    challengeGrammar(
      'photo-follow-up',
      'dated',
      'When did you ___ the photo?',
      ['taken', 'took', 'take'],
      2,
      'Did marca el pasado en la pregunta. Después de you usa la forma base take.',
    ),
    challengeGrammar(
      'museum-last-year',
      'dated',
      'I ___ to the museum last year.',
      ['have been', 'went', 'go'],
      1,
      'Last year sitúa la visita en un período terminado. Usa went.',
    ),
    challengeGrammar(
      'pending-bag',
      'ready',
      'She ___ packed the bag yet.',
      ["hasn't", "haven't", 'has'],
      0,
      'Con she usa hasn’t. Yet al final de esta negativa indica que la tarea sigue pendiente.',
      'Completa el aviso que indica que ella aún tiene que preparar el bolso.',
    ),
    challengeGrammar(
      'already-passport',
      'ready',
      "I've ___ packed my passport.",
      ['yet', 'already', 'ever'],
      1,
      'Already puede ir antes del participio en una afirmación para señalar que la tarea ya está hecha.',
      'Avisa que ya guardaste el pasaporte.',
    ),
    challengeGrammar(
      'just-ticket',
      'ready',
      "I've ___ bought the ticket.",
      ['never', 'yet', 'just'],
      2,
      'Just antes de bought señala que la compra acaba de ocurrir.',
      'Avisa que acabas de comprar el boleto.',
    ),
  ],
  cloze_battle: [
    cloze(
      'abroad-question',
      'ever',
      '___ you ever been abroad?',
      'Completa la pregunta sobre un viaje al extranjero con el auxiliar en inglés.',
      'Have',
      'En esta pregunta, have concuerda con you y va antes del sujeto.',
    ),
    cloze(
      'photo-experience',
      'experiences',
      'I have ___ a photo.',
      'Completa la frase sobre haber tomado una foto. Escribe una palabra.',
      'taken',
      'El participio de take es taken.',
    ),
    cloze(
      'photo-last-year',
      'dated',
      'I ___ a photo at the museum last year.',
      'Completa la frase sobre tomar una foto. Escribe una palabra.',
      'took',
      'Usa took, el pasado simple de take, con last year.',
    ),
    cloze(
      'ticket-pending',
      'ready',
      'I have not bought my ticket ___.',
      'Completa «Todavía no he comprado mi boleto». Escribe una palabra.',
      'yet',
      'Al final de esta negativa, yet significa todavía.',
    ),
    cloze(
      'bag-recent',
      'ready',
      'She has ___ packed the bag.',
      'Completa «Ella acaba de preparar el bolso». Escribe una palabra.',
      'just',
      'Just va antes de packed y significa que la acción acaba de pasar.',
    ),
  ],
  reading_quest: [
    challengeReading(
      'experience-abroad',
      'experiences',
      "I've been abroad once. I've never taken the train.",
      '¿Qué experiencia cuenta la persona como vivida?',
      ['Ha estado en el extranjero una vez.', 'Ha tomado el tren una vez.'],
      0,
      'Once se refiere a haber estado en el extranjero. Never indica que no ha tomado el tren.',
    ),
    challengeReading(
      'photo-timeline',
      'dated',
      'She has taken a photo at the museum. She took it last year. I took a photo yesterday.',
      '¿Cuándo tomó ella la foto del museo?',
      ['Ayer.', 'El año pasado.'],
      1,
      'She took it last year corresponde a su foto. Yesterday se refiere a la foto de la otra persona.',
    ),
    challengeReading(
      'picnic-pending',
      'ready',
      "I've already bought the food. I haven't packed the water yet.",
      '¿Qué preparativo sigue pendiente?',
      ['Guardar el agua.', 'Comprar la comida.'],
      0,
      'La comida ya está comprada. Haven’t packed the water yet indica la tarea pendiente.',
    ),
    challengeReading(
      'recent-promise',
      'ready',
      "We've just bought the tickets. He hasn't packed his bag yet. He will pack it.",
      '¿Cuál acción acaba de quedar lista?',
      ['La preparación del bolso.', 'La compra de los boletos.'],
      1,
      'Just señala una compra reciente. Will pack expresa el compromiso de preparar el bolso.',
    ),
  ],
} satisfies Record<ChallengeType, TravelExerciseStep[]>;
