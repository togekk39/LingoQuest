import type { LearningError } from '@lingoquest/contracts';
import type {
  PreparationScenarioDefinition,
  PreparationScenarioTurn,
} from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelChapter,
  TravelExerciseStep,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import { miamiActivities as a } from './miami-assessments';
import {
  miamiForms as f,
  miamiLessonIds,
  miamiObjectiveIds,
  miamiReferences,
  miamiTeaching as teach,
  miamiVocabularyForSteps,
  miamiWordsFor,
} from './miami-lessons';
import { miamiExperiences, miamiPhoto, miamiPicnic, miamiReady } from './miami-scenarios';

type Topic = keyof typeof miamiLessonIds;
type Intent = PreparationScenarioTurn['intent'];
type Target = PreparationScenarioTurn['targets'][string][number];
const languageRefs = {
  experience: [f.question, f.ever, f.perfectQuestion],
  detail: [f.whenDid, f.whenPast, f.did],
  record: [f.dated, f.whenPast],
  check: [f.readyQuestion, f.yet, f.ready, f.perfectQuestion],
  commit: [f.will, f.offer],
  adjust: [f.will, f.offer],
  complete: [f.readyUpdate, f.ready, f.ever],
  confirm: [f.ready],
} satisfies Record<Intent, Ref[]>;

const commonPerfectErrors: LearningError[] = [
  'perfect_auxiliary',
  'perfect_agreement',
  'perfect_participle',
];
const timelineErrors: LearningError[] = ['perfect_finished_time', 'miami_timeline_fact'];
const checklistErrors: LearningError[] = ['perfect_adverb', 'miami_preparation_state'];
const errorsFor: Record<Intent, LearningError[]> = {
  experience: [...commonPerfectErrors, 'perfect_word_order', 'miami_experience_fact'],
  detail: ['did_base', ...timelineErrors],
  record: timelineErrors,
  check: [...commonPerfectErrors, 'perfect_word_order', ...checklistErrors],
  commit: ['will_base', 'miami_preparation_state'],
  adjust: ['will_base', 'miami_preparation_state'],
  complete: [...commonPerfectErrors, ...checklistErrors],
  confirm: ['miami_preparation_state'],
};
const topicRule: Record<Topic, Ref> = {
  ever: f.ever,
  question: f.ever,
  whenPast: f.whenPast,
  ready: f.ready,
};
const formTargets = ({ id: targetId }: Ref): Target[] => [
  { targetId, dimension: 'grammar_production' },
  { targetId, dimension: 'writing' },
];

function mergeTargets(targets: Target[]) {
  return [
    ...new Map(
      targets.map((target) => [`${target.targetId}:${target.dimension}`, target]),
    ).values(),
  ];
}

function conversation(
  name: string,
  topic: Topic,
  intent: Intent,
  situation: string,
  models: string[],
  ids: string[] = [],
  minimum?: number,
): TravelExerciseStep {
  const id = `miami-${name}`;
  const rules = languageRefs[intent];
  const primary = topicRule[topic];
  const usesWill = intent === 'commit' || intent === 'adjust';
  const success = usesWill
    ? formTargets(f.will)
    : mergeTargets([...formTargets(rules[0]), ...formTargets(primary)]);
  const errors = errorsFor[intent];
  const errorTargets = Object.fromEntries(
    errors.map((error) => [error, formTargets(error === 'will_base' ? f.will : primary)]),
  );
  const targets = mergeTargets([...success, ...Object.values(errorTargets).flat()]);
  const targetId = usesWill ? f.will.id : primary.id;
  const transfer = name.startsWith('picnic-');
  return {
    id,
    type: 'exercise',
    lessonId: miamiLessonIds[topic],
    situation,
    requiredReply: true,
    targets,
    errorTargets,
    requires: miamiReferences(
      ...rules,
      primary,
      ...miamiWordsFor(models).flatMap(({ teaches }) => teaches ?? []),
    ),
    scenarioTurn: {
      action: 'preparation',
      intent,
      ...(ids.length && { ids }),
      ...(minimum !== undefined && { minimum }),
      targets: intent === 'confirm' ? {} : { [intent]: success },
      errorTargets,
    },
    exercise: {
      id,
      type: 'short_text',
      skillId: targetId,
      difficulty: 3,
      promptEs: situation,
      acceptedAnswers: models,
      feedbackEs: 'Revisa el nombre, el dato y el estado que aparecen en la libreta.',
      learning: {
        conceptId: targetId,
        contextId: `miami.${name}`,
        skill: 'writing',
        evidence: transfer ? 'transfer' : 'production',
        errors,
      },
    },
  };
}

function dialogue(id: string, speaker: string, text: string, en: string, es: string): TravelStep {
  return { id: `miami-${id}`, type: 'dialogue', speaker, text, line: { en, es } };
}

function mission(
  key: string,
  title: string,
  place: string,
  objective: string,
  success: string,
  steps: TravelStep[],
  topic?: Topic,
  scenario?: PreparationScenarioDefinition,
): TravelMission {
  return {
    id: `miami-${key}`,
    title,
    place,
    objective,
    success,
    minutes: [7, 18],
    authoredAudio: true,
    ...(topic && { objectiveId: miamiObjectiveIds[topic] }),
    ...(scenario && { scenario }),
    vocabulary: miamiVocabularyForSteps(steps),
    steps,
  };
}

const experienceIds = ['kim-photo', 'nico-kayak'];
const sharedWork = ['bag', 'water'];
const picnicWork = ['water', 'blanket'];
const readyToGo = ["We're ready to go.", 'We are ready to go.'];

export const miamiChapter: TravelChapter = {
  id: 'miami',
  revision: 23,
  title: 'Historias para compartir en Miami',
  stamp: 'Miami',
  postcard: 'Invitación para Hong Kong',
  message:
    'En Miami compartiste experiencias y organizaste una salida con el club. Ahora el grupo de Hong Kong te invita a intercambiar historias junto al puerto Victoria.',
  collectible: 'Insignia del intercambio de Miami',
  studySnapshots: true,
  missions: [
    mission(
      'arrival',
      'Una postal desde Lisboa',
      'Miami · Junto a la bahía Vizcaína',
      'Comparte la postal de Inês y conoce a los anfitriones del intercambio.',
      'La nota del intercambio está en tu libreta. Kim reúne las fotos y Nico quiere contar una historia al aire libre.',
      [
        dialogue(
          'arrival-sam',
          'Sam',
          'Con Sam y Luz, llegas al encuentro junto a la bahía. En la postal está el recuerdo de la lluvia en Lisboa y del plan que cambiaron juntos.',
          "Let's show them Inês's postcard. I'll tell them how we changed our plan.",
          'Mostrémosles la postal de Inês. Yo les cuento cómo cambiamos el plan.',
        ),
        ...teach.intro,
        a.intro.recap,
        dialogue(
          'arrival-kim',
          'Kim',
          'Kim junta fotos para el álbum y tiene los boletos de la salida. Nico reúne historias de actividades al aire libre y revisa los documentos. En este intercambio ficticio el grupo conversa en inglés.',
          "I'm putting together a photo album. Nico collects outdoor stories. What have you tried on your trip?",
          'Estoy armando un álbum de fotos. Nico reúne historias de actividades al aire libre. ¿Qué has probado en tu viaje?',
        ),
      ],
    ),
    mission(
      'experiences',
      '¿Alguna vez lo has hecho?',
      'Miami · Mesa del intercambio',
      'Averigua quién tiene una historia de fotos y quién conoce el kayak.',
      'Ya sabes a quién buscar para la historia de la foto y a quién consultar sobre el kayak. Llévales el álbum para ponerle etiquetas.',
      [
        ...teach.ever,
        a.ever.listen,
        conversation(
          'ask-experiences',
          'question',
          'experience',
          'En la libreta, elige a quién preguntar. Averigua si Kim ha tomado fotos o ha hecho kayak y si Nico ha hecho kayak o ha estado en el extranjero. Puedes consultar en cualquier orden.',
          [
            'Have you ever taken a photo?',
            'Have you ever tried kayaking?',
            'Have you ever been abroad?',
          ],
          ['kim-photo', 'kim-kayak', 'nico-kayak', 'nico-abroad'],
          4,
        ),
        a.ever.read,
        a.ever.question,
        a.ever.writePositive,
        a.ever.writeNegative,
        a.ever.personalWriting,
        a.ever.speak,
      ],
      'ever',
      miamiExperiences,
    ),
    mission(
      'photo',
      'La historia detrás de la foto',
      'Miami · Álbum del intercambio',
      'Pregunta por los detalles de dos experiencias y guarda los datos en la libreta.',
      'Tu libreta guarda las dos historias verificadas. Kim se encarga de la foto del museo y Nico comparte la de kayak antes de salir.',
      [
        ...teach.whenPast,
        a.whenPast.listen,
        conversation(
          'ask-photo-details',
          'whenPast',
          'detail',
          'Mira las fotos y elige a sus autores en la libreta. Pídele a Kim un detalle de la foto y a Nico un detalle del paseo en kayak.',
          [
            'When did you take the photo?',
            'When did you try kayaking?',
            'Where did you take the photo?',
            'Where did you try kayaking?',
          ],
          experienceIds,
          2,
        ),
        a.whenPast.read,
        conversation(
          'record-photo-details',
          'whenPast',
          'record',
          'Completa una etiqueta para cada persona. Escribe el nombre, la actividad y un dato pasado que hayas comprobado. Guarda una etiqueta por turno.',
          ['Kim took a photo last June.', 'Nico tried kayaking last July.'],
          experienceIds,
          2,
        ),
        a.whenPast.writeExperience,
        a.whenPast.writeDate,
        a.whenPast.speak,
      ],
      'whenPast',
      miamiPhoto,
    ),
    mission(
      'ready',
      'Antes de salir',
      'Miami · Mesa de preparativos',
      'Comprueba qué está listo, reparte lo que falta y confirma la salida.',
      'El grupo confirmó la salida con los boletos digitales y las tareas terminadas. Ana y Luis necesitan ayuda para otra salida.',
      [
        ...teach.ready,
        a.ready.listen,
        conversation(
          'check-supplies',
          'ready',
          'check',
          'Consulta a Kim si ya imprimió los boletos y a Nico si ya trajo su pasaporte. Lee las respuestas antes de seguir.',
          ['Have you printed the tickets yet?', 'Have you brought your passport yet?'],
          ['printed-ticket', 'passport'],
          2,
        ),
        a.ready.read,
        conversation(
          'divide-preparations',
          'ready',
          'commit',
          'Todavía faltan el bolso y el agua. Elige una tarea para ti y una para Sam. Escribe un compromiso con will por turno.',
          [
            "I'll pack the bag.",
            'Sam will bring the water.',
            "I'll bring the water.",
            'Sam will pack the bag.',
          ],
          sharedWork,
          2,
        ),
        dialogue(
          'ready-swap',
          'Sam',
          'La distribución de las cosas en la mesa cambió. Sam te propone intercambiar responsabilidades antes de que alguien haga su tarea.',
          'Could we switch jobs before we start?',
          '¿Podemos intercambiar tareas antes de empezar?',
        ),
        conversation(
          'adjust-preparations',
          'ready',
          'adjust',
          'Intercambia las dos responsabilidades con Sam antes de que se hagan. Conserva una tarea para cada persona y usa instead para señalar el cambio.',
          [
            "I'll bring the water instead, and Sam will pack the bag.",
            "I'll pack the bag instead, and Sam will bring the water.",
          ],
          sharedWork,
        ),
        conversation(
          'complete-preparations',
          'ready',
          'complete',
          'Haz tu tarea en la simulación y escribe qué terminaste. Consulta la entrega de Sam en la libreta y regístrala en el otro turno.',
          [
            "I've packed the bag.",
            "I've brought the water.",
            'Sam has just brought the water.',
            'Sam has just packed the bag.',
          ],
          sharedWork,
          2,
        ),
        a.ready.writeAlready,
        a.ready.writeJust,
        a.ready.writeYet,
        a.ready.speak,
        conversation(
          'confirm-preparations',
          'ready',
          'confirm',
          'Revisa las tareas terminadas y los boletos válidos. Confirma en inglés que el grupo está listo para salir.',
          readyToGo,
        ),
      ],
      'ready',
      miamiReady,
    ),
    mission(
      'transfer',
      'Otro grupo, otra salida',
      'Miami · Bayfront Park',
      'Prepara el día de campo con Ana y Luis y envía un resumen al club.',
      'El club tiene lista su salida y recibió tu actualización. Ana guardó para ti una invitación de otro grupo de viajeros.',
      [
        ...teach.transfer,
        a.transfer.listen,
        conversation(
          'picnic-ask-experience',
          'question',
          'experience',
          'Averigua si alguien ha traído una manta a una salida y si alguien ha probado el mango. Elige a tu interlocutor para cada pregunta.',
          ['Have you ever brought a blanket?', 'Have you ever tried mango?'],
          ['ana-blanket', 'luis-mango'],
          2,
        ),
        conversation(
          'picnic-ask-detail',
          'whenPast',
          'detail',
          'Pide un dato pasado sobre una de las experiencias que acabas de descubrir.',
          ['When did you bring the blanket?', 'When did you try mango?'],
          ['ana-blanket', 'luis-mango'],
        ),
        conversation(
          'picnic-check',
          'ready',
          'check',
          'Consulta la lista y pregunta por dos preparativos del club. Distingue lo que está listo de lo que todavía falta.',
          [
            'Have you packed the food yet?',
            'Have you brought the blanket yet?',
            'Have you brought the water yet?',
          ],
          ['food', 'blanket', 'water'],
          2,
        ),
        conversation(
          'picnic-divide',
          'ready',
          'commit',
          'Acuérdate de los dos preparativos pendientes. Comprométete a hacer uno y acuerda con Luis quién se ocupa del otro.',
          [
            "I'll bring the blanket.",
            'Luis will bring the water.',
            "I'll bring the water.",
            'Luis will bring the blanket.',
          ],
          picnicWork,
          2,
        ),
        conversation(
          'picnic-complete',
          'ready',
          'complete',
          'Cumple tu compromiso en la simulación y avísale al club qué terminaste. Comprueba la entrega de Luis y regístrala en el otro turno.',
          [
            "I've brought the blanket.",
            "I've brought the water.",
            'Luis has just brought the water.',
            'Luis has just brought the blanket.',
          ],
          picnicWork,
          2,
        ),
        a.transfer.write,
        a.transfer.speak,
        conversation(
          'picnic-confirm',
          'ready',
          'confirm',
          'Confirma que pueden salir cuando todos los preparativos obligatorios estén listos.',
          readyToGo,
        ),
      ],
      undefined,
      miamiPicnic,
    ),
  ],
};
