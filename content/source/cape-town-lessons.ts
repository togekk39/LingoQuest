import type { Translation } from '@lingoquest/contracts';
import type { CourseLesson, RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelStep,
  TravelVocabulary,
} from '../../packages/offline-engine/src/travel-content';
import { phrases } from './cape-town-language';

export const line = (en: string, es: string): Translation => ({ en, es });
export const topics = {
  quay: 'source-quality',
  inquiry: 'source-quality',
  accounts: 'synthesis',
  press: 'media-stance',
  desk: 'argument',
  edition: 'argument',
} as const;
export type Scene = keyof typeof topics;
export type Topic = (typeof topics)[Scene];
const unitId = 'lq-cape-town-sources';
export const objective = (topic: Topic) => unitId + '.' + topic;
export const missionId = (scene: Scene) => 'cape-' + scene;
type Pair = [string, string];
type Word = [string, string, string, string];
type Lesson = {
  title: string;
  prerequisites: string[];
  words: Word[];
  review: Word[];
  explanation: string;
  examples: Pair[];
  form: string;
  conversation: [Pair, Pair];
};
const modules: Record<Topic, Lesson> = {
  'source-quality': {
    title: 'Qué demuestra cada fuente',
    prerequisites: [
      'lq-wellington-reporting.attribute:r',
      'lq-hobart-risk.certainty:form',
      'lq-nairobi-agreements.passive:form',
    ],
    words: [
      [
        'timestamp',
        'marca de tiempo',
        'Check the timestamp on the video.',
        'Revisa la marca de tiempo del video.',
      ],
      [
        'log entry',
        'anotación en la bitácora',
        'Which trip does the log entry identify?',
        '¿Qué viaje identifica la anotación?',
      ],
      [
        'corroborate',
        'corroborar con otra fuente',
        'Could another witness corroborate the claim?',
        '¿Otra persona podría corroborar la afirmación?',
      ],
      [
        'reliability',
        'confiabilidad',
        'Distance can affect reliability.',
        'La distancia puede afectar la confiabilidad.',
      ],
      [
        'discrepancy',
        'discrepancia',
        'There is a discrepancy between the two times.',
        'Hay una discrepancia entre las dos horas.',
      ],
    ],
    review: [
      [
        'claimed',
        'afirmó',
        'A reader claimed the bus was late.',
        'Un lector afirmó que el autobús se retrasó.',
      ],
      [
        'according to',
        'según',
        'According to the notice, the gate is open.',
        'Según el aviso, la puerta está abierta.',
      ],
      ['evidence', 'evidencia', 'What evidence do we have?', '¿Qué evidencia tenemos?'],
    ],
    explanation:
      'El tablero de salidas (departure board) da la hora programada. Board también significa abordar. Desde el muelle (dock) puedes ver a alguien subir sin ver zarpar el barco (pull away). Usa saw para lo observado y thought para una impresión. Actually corrige una idea. Currently indica qué sucede ahora. Con has not been confirmed dejas abierta la verificación.',
    form: 'according to',
    examples: [
      [
        'According to the board, the train is due at noon.',
        'Según el tablero, el tren está programado para el mediodía.',
      ],
      [
        'I saw her board, but I did not see the boat pull away.',
        'La vi abordar, pero no vi zarpar el barco.',
      ],
      [
        'Actually, the actual time has not been confirmed.',
        'En realidad, la hora efectiva no se ha confirmado.',
      ],
    ],
    conversation: [
      ['Did you see it leave?', '¿Lo viste salir?'],
      ['I thought I did. Can we check?', 'Eso creí. ¿Podemos verificarlo?'],
    ],
  },
  synthesis: {
    title: 'Dos versiones en un mismo relato',
    prerequisites: [
      'lq-cape-town-sources.source-quality:r',
      'lq-wellington-reporting.attribute:w',
      'lq-nairobi-agreements.mediate:s',
    ],
    words: [
      [
        'consistent with',
        'compatible con',
        'The photo is consistent with her account.',
        'La foto concuerda con su versión.',
      ],
      [
        'in contrast',
        'en cambio',
        'In contrast, he saw an empty dock.',
        'En cambio, él vio un muelle vacío.',
      ],
      [
        'supported by',
        'respaldado por',
        'Is that claim supported by the notice?',
        '¿El aviso respalda esa afirmación?',
      ],
      [
        'unresolved',
        'sin resolver',
        'The question is still unresolved.',
        'La pregunta sigue sin respuesta.',
      ],
      [
        'account',
        'versión de los hechos',
        'Can we check your account?',
        '¿Podemos verificar tu versión?',
      ],
    ],
    review: [
      [
        'reported that',
        'informó que',
        'She reported that the doors were open.',
        'Informó que las puertas estaban abiertas.',
      ],
      [
        'discrepancy',
        'discrepancia',
        'Can you explain the discrepancy?',
        '¿Puedes explicar la discrepancia?',
      ],
      [
        'corroborate',
        'corroborar con otra fuente',
        'The log may corroborate the time.',
        'La bitácora podría corroborar la hora.',
      ],
    ],
    explanation:
      'Empieza por lo que comparten. Une versiones con while en medio o al inicio. Thought mantiene la duda. Reported atribuye el dato. Para citar un aviso usa according to. Con has not yet been confirmed señalas qué falta. Termina con una acción que resuelva la duda.',
    form: 'while',
    examples: [
      [
        'Luz thought it was over, while Sam reported a pause.',
        'Luz creyó que había terminado, mientras que Sam informó de una pausa.',
      ],
      [
        'While Sam reported a pause, Luz thought it was over.',
        'Mientras que Sam informó de una pausa, Luz creyó que había terminado.',
      ],
      [
        'According to the notice, the end time has not yet been confirmed.',
        'Según el aviso, aún no se ha confirmado la hora de cierre.',
      ],
    ],
    conversation: [
      ['Do they agree about the time?', '¿Coinciden en la hora?'],
      ['Only about the schedule.', 'Solo en el horario.'],
    ],
  },
  'media-stance': {
    title: 'Lo que insinúa un titular',
    prerequisites: [
      'lq-cape-town-sources.synthesis:r',
      'lq-hobart-risk.certainty:l',
      'lq-paris-recommendations.define:form',
    ],
    words: [
      [
        'editorial',
        'artículo de opinión',
        'The editorial demands an answer.',
        'El artículo de opinión exige una respuesta.',
      ],
      [
        'framing',
        'enfoque',
        'The framing makes us expect a scandal.',
        'El enfoque nos hace esperar un escándalo.',
      ],
      ['emphasis', 'énfasis', 'Listen for the emphasis on only.', 'Escucha el énfasis en only.'],
      [
        'imply',
        'dar a entender',
        'Does late imply careless?',
        '¿Llegar tarde implica ser descuidado?',
      ],
      [
        'perspective',
        'punto de vista',
        'Whose perspective is missing?',
        '¿Qué punto de vista falta?',
      ],
    ],
    review: [
      [
        'account',
        'versión de los hechos',
        'Consider a second account.',
        'Considera una segunda versión.',
      ],
      [
        'claimed',
        'afirmó',
        'The writer claimed nobody cared.',
        'Quien escribió afirmó que a nadie le importaba.',
      ],
      [
        'reliability',
        'confiabilidad',
        'A strong opinion is no test of reliability.',
        'Una opinión contundente no garantiza confiabilidad.',
      ],
    ],
    explanation:
      'Un titular puede omitir artículos y auxiliares. Reponlos antes de evaluar lo que afirma. Apparently señala apariencia y reportedly atribuye a terceros. Ninguno basta para justificar un rumor. Actually introduce una corrección y currently marca el presente. Compara los verbos, el énfasis y lo que se da por hecho.',
    form: 'currently',
    examples: [
      ['Doors closed. Were people locked out?', 'Puertas cerradas. ¿Dejaron a gente afuera?'],
      [
        'Actually, they are currently checking tickets.',
        'En realidad, ahora están revisando los boletos.',
      ],
      [
        'Apparently, it was busy. The line was reportedly long.',
        'Al parecer, había mucha actividad. Según los informes, la fila era larga.',
      ],
    ],
    conversation: [
      ['Does this headline assign blame?', '¿Este titular señala culpables?'],
      ['It implies a mistake without proof.', 'Insinúa un error sin pruebas.'],
    ],
  },
  argument: {
    title: 'Defender y revisar una decisión',
    prerequisites: [
      'lq-cape-town-sources.media-stance:r',
      'lq-cape-town-sources.synthesis:w',
      'lq-hobart-risk.concede:form',
      'lq-hobart-risk.recommend-risk:w',
    ],
    words: [
      [
        'counterargument',
        'argumento en contra',
        'Address the strongest counterargument first.',
        'Responde primero al argumento en contra más sólido.',
      ],
      [
        'inference',
        'inferencia',
        'Which inference is reasonable?',
        '¿Qué inferencia es razonable?',
      ],
      ['sufficient', 'suficiente', 'Is one record sufficient?', '¿Basta con un registro?'],
      [
        'outweigh',
        'tener más peso que',
        'The benefits outweigh the risks.',
        'Los beneficios pesan más que los riesgos.',
      ],
      [
        'plausible',
        'plausible',
        'A plausible cause is still a guess.',
        'Una causa plausible sigue siendo una suposición.',
      ],
    ],
    review: [
      [
        'corroborate',
        'corroborar con otra fuente',
        'Can you corroborate that?',
        '¿Puedes corroborarlo?',
      ],
      [
        'consistent with',
        'compatible con',
        'That is consistent with both accounts.',
        'Eso concuerda con ambas versiones.',
      ],
      [
        'tradeoff',
        'equilibrio entre ventajas y desventajas',
        'Explain the tradeoff between speed and accuracy.',
        'Explica la tensión entre rapidez y precisión.',
      ],
    ],
    explanation:
      'Toma postura con una razón (because). Concede una parte de la objeción con although al inicio o en medio. Contéstala con evidencia. Could have o might have más participio presentan una posibilidad pasada. Al revisar tu postura distingue lo que sabías entonces, el dato nuevo y lo que sigue abierto.',
    form: 'although',
    examples: [
      [
        'Although speed matters, we need evidence.',
        'Aunque importa la rapidez, necesitamos evidencia.',
      ],
      [
        'We need evidence although speed matters.',
        'Necesitamos evidencia aunque importe la rapidez.',
      ],
      [
        'They could have missed a sign. They might have taken another route.',
        'Pudieron haber pasado por alto un letrero. Quizá tomaron otra ruta.',
      ],
    ],
    conversation: [
      ['Should we tell everyone now?', '¿Se lo contamos a todo el mundo ahora?'],
      ['Only if we explain the limits.', 'Solo si explicamos los límites.'],
    ],
  },
};
const definitions = new Map<string, RpgFormalDefinition>();
function define(
  id: string,
  kind: RpgFormalDefinition['kind'],
  labelEs: string,
  examples: Translation[],
  form?: string,
): Ref {
  if (!definitions.has(id))
    definitions.set(id, { id, kind, labelEs, examples, forms: form ? [form] : [] });
  return form ? { id, form } : { id };
}
const slug = (term: string) => term.toLowerCase().replace(/ +/g, '-');
function prepare(topic: Topic, index: number) {
  const m = modules[topic],
    id = objective(topic),
    examples = m.examples.map(([en, es]) => line(en, es));
  const rule = define('grammar.cape.' + topic, 'grammar', m.explanation, examples);
  const pattern = define(id, 'pattern', m.title, examples, m.form);
  const vocabulary: TravelVocabulary[] = [...m.words, ...m.review].map(
    ([term, meaning, en, es]) => ({
      term,
      meaning,
      kind: 'Inglés',
      explanation: meaning,
      example: line(en, es),
      teaches: [define('lex.cape.' + slug(term), 'lexical', meaning, [line(en, es)], term)],
    }),
  );
  const items = vocabulary.map(({ term, meaning, example }, i) => ({
    id: 'cape.' + slug(term),
    en: term,
    es: meaning,
    example,
    partOfSpeech: 'Vocabulario en contexto',
    status: i < m.words.length ? ('new' as const) : ('review' as const),
  }));
  const exerciseId = id + '.meaning';
  const lesson: CourseLesson = {
    id,
    unitId: unitId,
    title: m.title,
    objectiveEs: m.title,
    contextEs: 'Ciudad del Cabo · ' + m.title,
    cefr: 'B2',
    order: 74 + index,
    introEs: m.explanation,
    examples,
    estimatedMinutes: 15,
    grammar: {
      skillId: rule.id,
      prerequisiteSkillIds: m.prerequisites,
      explanationEs: m.explanation,
      examples,
    },
    vocabulary: items,
    dialogue: m.conversation.map(([en, es], i) => ({
      speaker: i ? 'Luz' : 'Sam',
      en,
      es,
      glosses: [],
    })),
    speakingText: examples[0].en,
    exercises: [
      {
        id: exerciseId,
        type: 'meaning',
        skillId: id,
        dimension: 'vocabulary_recognition',
        vocabularyIds: [items[0].id],
        promptEs: '¿Qué significa «' + items[0].en + '»?',
        optionsLanguage: 'es',
        options: items.slice(0, 3).map((w, i) => ({ id: String(i), text: w.es })),
        correctOptionId: '0',
        acceptedAnswers: [items[0].es],
        feedbackEs: items[0].example.es,
        difficulty: 4,
      },
    ],
    stages: [
      { type: 'goal' },
      { type: 'vocabulary' },
      { type: 'grammar' },
      { type: 'dialogue' },
      { type: 'practice', exerciseIds: [exerciseId] },
      { type: 'speaking' },
      { type: 'recap' },
    ],
    review: { vocabularyIds: items.map((w) => w.id), skillIds: [rule.id] },
  };
  return { lesson, rule, pattern, vocabulary };
}
export const units = (Object.keys(modules) as Topic[]).map(prepare);
export const unit = (topic: Topic) => units.find((u) => u.lesson.id === objective(topic))!;
const visible = new Map<Scene, Ref[]>();
function teach(scene: Scene): TravelStep[] {
  const u = unit(topics[scene]);
  const cards = u.vocabulary;
  const refs = cards.flatMap((w) => w.teaches ?? []);
  visible.set(scene, refs);
  const pages: TravelStep[] = [];
  function page(title: string, text: string, examples: Translation[]) {
    const first = pages.length === 0;
    const id = missionId(scene) + '-teach-' + (pages.length + 1);
    const phrases = examples.map((e, i) =>
      define('lex.' + id + '.' + i, 'lexical', e.es, [e], e.en),
    );
    refs.push(...phrases);
    pages.push({
      id,
      type: 'teach',
      title,
      text,
      examples,
      vocabularyTerms: first ? cards.map((w) => w.term) : [],
      instruction: {
        lessonId: u.lesson.id,
        stage: first ? 'both' : 'grammar',
        references: first ? [u.rule, u.pattern, ...phrases] : phrases,
      },
    });
  }
  page(u.lesson.title, u.lesson.introEs, u.lesson.examples);
  const pairs = phrases[scene];
  for (let i = 0; i < pairs.length; i += 6)
    page(
      'En contexto · ' + (1 + i / 6),
      'Escucha y compara estas expresiones de práctica. Los datos del caso vienen después.',
      pairs.slice(i, i + 6).map(([en, es]) => line(en, es)),
    );
  return pages;
}
export const introductions = Object.fromEntries(
  (Object.keys(topics) as Scene[]).map((scene) => [scene, teach(scene)]),
);
export const definitionsForReview = [...definitions.values()];
export function requirements(scene: Scene, texts: string[]) {
  const { rule, pattern } = unit(topics[scene]);
  const words = (s: string) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .match(/[a-z]+(?:'[a-z]+)*/g) ?? [];
  const remaining = new Set(words(texts.join(' ')));
  const used = visible.get(scene)!.filter((r) => {
    const tokens = words(r.form!);
    if (!tokens.some((t) => remaining.has(t))) return false;
    tokens.forEach((t) => remaining.delete(t));
    return true;
  });
  return [rule, pattern, ...used];
}
