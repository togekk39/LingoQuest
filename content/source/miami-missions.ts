import type { LearningError } from '@lingoquest/contracts';
import type { ExperienceInteraction, ExperienceScenarioDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type {
  TravelChapter,
  TravelExerciseStep,
  TravelMission,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import {
  miamiDatedListening,
  miamiDatedReading,
  miamiDatedWriting,
  miamiEverListening,
  miamiEverReading,
  miamiEverShortReply,
  miamiEverWriting,
  miamiExperienceControlled,
  miamiExperienceReading,
  miamiExperienceWriting,
  miamiReadyListening,
  miamiReadyReading,
  miamiReadyWriting,
} from './miami-assessments';
import {
  miamiForms,
  miamiObjectives,
  miamiReferencesFor,
  miamiRefs,
  miamiVocabularyForSteps,
  teachMiamiDated,
  teachMiamiEver,
  teachMiamiExperiences,
  teachMiamiReady,
  teachMiamiRecall,
  teachMiamiTransfer,
} from './miami-lessons';
import {
  experienceTurn,
  miamiExperiences,
  miamiPhoto,
  miamiPreparation,
  miamiScenarioGroups as goals,
  miamiScenarioModels,
  miamiTransfer,
} from './miami-scenarios';

const objectivePrefix = 'lq-miami-experiences';
type Objective = 'ever' | 'when-past' | 'ready';
const studyLessons = {
  ever: 'u07_l02',
  'when-past': 'u07_l04',
  ready: 'u07_l03',
} as const;

const questionErrors = [
  'perfect_agreement',
  'perfect_auxiliary',
  'perfect_participle',
  'perfect_order',
] as const;
const turnErrors: Record<ExperienceInteraction['intent'], readonly LearningError[]> = {
  experience: [...questionErrors, 'miami_fact'],
  detail: ['did_base', 'miami_fact'],
  record: ['perfect_participle', 'perfect_finished_time', 'miami_fact'],
  check: [...questionErrors, 'perfect_adverb', 'miami_preparation'],
  choose: [],
  commit: ['will_base'],
  adjust: ['will_base'],
  complete: ['perfect_agreement', 'perfect_participle', 'perfect_adverb', 'miami_preparation'],
  confirm: [],
};

const dialogue = (
  id: string,
  speaker: string,
  text: string,
  en: string,
  es: string,
): TravelStep => ({ id: `miami-${id}`, type: 'dialogue', speaker, text, line: { en, es } });

const speak = (id: string, conceptId: string, text: string, phrase: string): TravelStep => ({
  id: `miami-speak-${id}`,
  type: 'speak',
  text,
  phrase,
  speech: { selfCheck: true, allowSystemRecognition: true },
  exampleLabel: 'Modelo para comparar con tu grabación',
  learning: {
    conceptId,
    skill: 'speaking',
    contextId: `miami.oral.${id}`,
    evidence: 'production',
    guided: true,
  },
});

type ScenarioActivity = {
  id: string;
  topic: Objective;
  definition: ExperienceScenarioDefinition;
  groups: Parameters<typeof experienceTurn>[0];
  prompt: string;
  hint: string;
  goal?: Ref;
  contextual?: true;
  requires: Ref[];
  transfer?: true;
};

function scenarioActivity({
  id: key,
  topic,
  definition,
  groups,
  prompt,
  hint,
  goal = topic === 'when-past' ? miamiObjectives.dated : miamiObjectives[topic],
  contextual,
  requires,
  transfer,
}: ScenarioActivity): TravelExerciseStep {
  const id = `miami-${key}`;
  const models = [...new Set(miamiScenarioModels(definition, groups))];
  const targetId = goal.id;
  const targets = [{ targetId, dimension: 'writing' as const }];
  const interaction = definition.interactions.find(({ id }) => id === groups[0]?.[0]);
  const errors = interaction ? [...turnErrors[interaction.intent]] : [];
  return {
    id,
    type: 'exercise',
    lessonId: studyLessons[topic],
    situation: prompt,
    requiredReply: true,
    scenarioTurn: { ...experienceTurn(groups), targets: contextual ? [] : targets },
    hint,
    requires: miamiRefs(goal, ...requires, ...miamiReferencesFor(models)),
    targets,
    exercise: {
      id,
      type: 'short_text',
      promptEs: prompt,
      feedbackEs: 'Revisa la persona, la actividad y los datos del turno en la libreta.',
      acceptedAnswers: models,
      skillId: targetId,
      difficulty: 3,
      learning: {
        conceptId: targetId,
        contextId: `miami.${key}`,
        skill: 'writing',
        evidence: transfer ? 'transfer' : 'production',
        ...(contextual && { guided: true }),
        ...(errors.length > 0 && { errors }),
      },
    },
  };
}

function mission(definition: Omit<TravelMission, 'authoredAudio' | 'vocabulary'>): TravelMission {
  return {
    ...definition,
    authoredAudio: true,
    vocabulary: miamiVocabularyForSteps(definition.steps),
  };
}

export const miamiChapter: TravelChapter = {
  id: 'miami',
  revision: 8,
  title: 'Historias y planes en Miami',
  stamp: 'Miami',
  postcard: 'Invitación al intercambio en Hong Kong',
  message:
    'Compartimos la postal de Lisboa, reunimos historias y verificamos los preparativos de dos grupos en Miami. Mei nos invita a un intercambio en Central, en Hong Kong.',
  collectible: 'Invitación al intercambio en Hong Kong',
  studySnapshots: true,
  missions: [
    mission({
      id: 'miami-postcard',
      title: 'Una postal desde Lisboa',
      place: 'Miami · Bayfront Park',
      objective: 'Comparte la postal de Inês y conoce las actividades del grupo.',
      success:
        'Guardaste las notas del encuentro. Kim y Nico tienen experiencias que puedes consultar.',
      minutes: [4, 8],
      steps: [
        dialogue(
          'arrival-welcome',
          'Kim',
          'Kim abre la postal en la mesa del grupo y mira las notas de Lisboa.',
          "A postcard from Lisbon! Let's talk about Inês's travel tips.",
          '¡Una postal de Lisboa! Hablemos de los consejos de viaje de Inês.',
        ),
        teachMiamiRecall,
        speak(
          'postcard-recap',
          'lq-cusco-past.past-irreg',
          'Si quieres, cuéntale a Kim una cosa que hiciste durante un viaje y ofrece ayuda para la reunión. Compara cómo se oye tu pasado y cómo anuncias tu ayuda.',
          "I went to the market last weekend. I'll help with the plans.",
        ),
        teachMiamiExperiences,
        miamiExperienceReading,
        miamiExperienceControlled,
        dialogue(
          'postcard-bridge',
          'Luz',
          'El grupo compara los planes. Kim y Nico aún tienen que contar qué han hecho antes.',
          'Who has been to the museum? Who has taken the train to the airport?',
          '¿Quién ha visitado el museo? ¿Quién ha tomado el tren al aeropuerto?',
        ),
      ],
    }),
    mission({
      id: 'miami-experiences',
      title: '¿Alguna vez lo has hecho?',
      place: 'Miami · Mesa del grupo',
      objective: 'Averigua las experiencias de Kim y Nico para saber en qué pueden ayudar.',
      success:
        'Kim puede hablar del museo y Nico puede orientar al grupo sobre el tren al aeropuerto.',
      objectiveId: `${objectivePrefix}.ever`,
      minutes: [8, 15],
      scenario: miamiExperiences,
      steps: [
        teachMiamiEver,
        miamiEverListening,
        scenarioActivity({
          id: 'ask-experiences',
          topic: 'ever',
          definition: miamiExperiences,
          groups: goals.experiences,
          prompt:
            'Pregunta a Kim y a Nico por el museo y el tren al aeropuerto, una pregunta por turno. Puedes cambiar el orden y abrir sus respuestas en la libreta.',
          hint: 'Elige primero a la persona. Empieza con Have you ever y usa el participio del verbo de la actividad.',
          requires: [miamiForms.ever],
        }),
        scenarioActivity({
          id: 'choose-experience-activity',
          topic: 'ever',
          definition: miamiExperiences,
          groups: goals.experienceActivity,
          goal: miamiForms.lets,
          prompt:
            'Elige quién empieza el intercambio. Pide a Kim que muestre su foto o a Nico que cuente su viaje en tren. Escribe una propuesta con la persona y la actividad.',
          hint: 'Para proponer una actividad para el grupo, empieza con Let’s y el verbo base.',
          requires: [],
        }),
        miamiEverReading,
        miamiEverWriting,
        miamiEverShortReply,
        miamiExperienceWriting,
        speak(
          'ask-experiences',
          miamiObjectives.ever.id,
          'Ensaya dos preguntas para alguien del grupo y responde una con una experiencia tuya. Comprueba si se entiende la actividad, si incluiste el auxiliar y si tu respuesta expresa lo que querías decir.',
          'Have you ever tried Cuban coffee? Yes, I have. Have you ever taken the train to the airport?',
        ),
      ],
    }),
    mission({
      id: 'miami-photo',
      title: 'La historia detrás de la foto',
      place: 'Miami · Galería de recuerdos',
      objective: 'Pregunta cuándo ocurrieron dos experiencias y guarda los datos de cada persona.',
      success:
        'La libreta ya distingue la foto de Kim y el viaje en tren de Nico, con sus fechas confirmadas.',
      objectiveId: `${objectivePrefix}.when-past`,
      minutes: [8, 15],
      scenario: miamiPhoto,
      steps: [
        teachMiamiDated,
        miamiDatedListening,
        scenarioActivity({
          id: 'ask-photo-details',
          topic: 'when-past',
          definition: miamiPhoto,
          groups: goals.photoAsk,
          prompt:
            'Pregúntale a Kim cuándo tomó la foto y a Nico cuándo tomó el tren al aeropuerto, en el orden que prefieras.',
          hint: 'Para pedir un dato de un evento pasado, prueba When did you más el verbo base.',
          requires: [miamiForms.dated],
        }),
        scenarioActivity({
          id: 'save-photo-details',
          topic: 'when-past',
          definition: miamiPhoto,
          groups: goals.photoRecord,
          prompt:
            'Escribe dos entradas, una por turno. Pon el nombre de la persona, qué hizo y cuándo. Usa los datos que confirmaste en la conversación.',
          hint: 'En la libreta, revisa quién tomó la foto, quién tomó el tren y la fecha de cada actividad. Usa el pasado simple.',
          requires: [miamiForms.dated],
        }),
        miamiDatedReading,
        miamiDatedWriting,
        speak(
          'ask-when',
          miamiObjectives.dated.id,
          'Ensaya con Kim. Pregunta por una experiencia y después pregunta por una fecha o un lugar. Comprueba que tu primera pregunta usa el participio y que la segunda usa did con el verbo base.',
          'Have you ever taken a photo by the bay? When did you take it?',
        ),
      ],
    }),
    mission({
      id: 'miami-ready',
      title: 'Antes de salir',
      place: 'Miami · Mesa de preparativos',
      objective:
        'Revisa los boletos y la lista, acuerda quién cubre lo pendiente y confirma la salida.',
      success:
        'La salida quedó confirmada. El grupo tiene boletos digitales, una maleta lista, pasaportes revisados y la carpeta de viaje.',
      objectiveId: `${objectivePrefix}.ready`,
      minutes: [10, 18],
      scenario: miamiPreparation,
      steps: [
        teachMiamiReady,
        miamiReadyListening,
        miamiReadyReading,
        miamiReadyWriting,
        scenarioActivity({
          id: 'check-preparations',
          topic: 'ready',
          definition: miamiPreparation,
          groups: goals.prepCheck,
          prompt:
            'Haz dos consultas, una a la vez. Pregunta por la maleta, los boletos digitales o la impresión. Luego consulta por los pasaportes o la carpeta. También puedes hacerlo al revés.',
          hint: 'Mira quién se encarga de cada cosa. Usa have o has al principio y yet al final.',
          requires: [miamiForms.ready],
        }),
        scenarioActivity({
          id: 'assign-preparations',
          topic: 'ready',
          definition: miamiPreparation,
          groups: goals.prepCommit,
          prompt:
            'Acordemos quién revisará los pasaportes y quién traerá la carpeta. Puedes ofrecerte o proponer a otra persona del grupo. Registra una tarea por turno.',
          hint: 'Usa una persona, will y el verbo base. Una promesa aparecerá como compromiso en la libreta.',
          goal: miamiForms.will,
          requires: [miamiForms.willGrammar],
        }),
        dialogue(
          'preparation-change',
          'Luz',
          'La mesa donde dejaron la carpeta va a cerrar primero. Ajusten una de las tareas con alguien que esté libre.',
          'We need to change one assignment. Can someone else help?',
          'Tenemos que cambiar una tarea. ¿Puede ayudar alguien más?',
        ),
        scenarioActivity({
          id: 'change-preparation-owner',
          topic: 'ready',
          definition: miamiPreparation,
          groups: goals.prepAdjust,
          prompt:
            'Consulta a quién le toca cada tarea. Reasigna una a otra persona disponible con un compromiso en inglés.',
          hint: 'Compara tu propuesta con la persona asignada. Una persona distinta puede tomar la tarea con will e instead al final.',
          goal: miamiForms.will,
          requires: [miamiForms.willGrammar],
        }),
        dialogue(
          'preparation-arrival',
          'Sam',
          'El grupo te muestra la lista firmada y la carpeta sobre la mesa. Confirma la realización de ambas tareas con los responsables de la libreta.',
          'The sign-in sheet and the travel folder are here. Can you update our checklist?',
          'Aquí están la lista firmada y la carpeta de viaje. ¿Puedes actualizar nuestros preparativos?',
        ),
        scenarioActivity({
          id: 'report-preparations',
          topic: 'ready',
          definition: miamiPreparation,
          groups: goals.prepComplete,
          prompt:
            'Ahora que ya se hicieron las dos tareas, anota quién revisó los pasaportes y quién trajo la carpeta, una frase por turno.',
          hint: 'Nombra al responsable actual y usa have o has con el participio. La libreta conserva el reparto actualizado.',
          requires: [miamiForms.ready],
        }),
        speak(
          'check-preparations',
          miamiObjectives.ready.id,
          'Habla con Nico para ensayar cómo preguntar por dos preparativos y ofrecerte a cubrir una tarea pendiente. Compara el sentido de tus preguntas con el de tu compromiso.',
          "Have you packed your bag yet? Have you checked the passports yet? I'll bring the travel folder.",
        ),
        scenarioActivity({
          id: 'confirm-departure',
          topic: 'ready',
          definition: miamiPreparation,
          groups: goals.prepConfirm,
          contextual: true,
          prompt:
            'Cuando la lista tenga todo lo obligatorio, confirma en inglés que el grupo está listo para salir.',
          hint: 'Consulta la lista. Una tarea prometida sigue pendiente hasta que se informa su cumplimiento.',
          requires: [miamiForms.ready],
        }),
      ],
    }),
    mission({
      id: 'miami-picnic',
      title: 'Otro grupo, otra salida',
      place: 'Miami · Peacock Park, Coconut Grove',
      objective: 'Ayuda a Maya y Leo a preparar el día de campo de su club.',
      success:
        'Maya y Leo tienen lo necesario. Guardaste el avance del grupo y llegó una invitación desde Hong Kong.',
      minutes: [10, 16],
      scenario: miamiTransfer,
      steps: [
        teachMiamiTransfer,
        scenarioActivity({
          id: 'picnic-experience',
          topic: 'ever',
          definition: miamiTransfer,
          groups: goals.transferExperience,
          prompt: 'Averigua si Maya ha llevado una manta a un día de campo alguna vez.',
          hint: 'Elige a una persona y pregunta por una experiencia sin añadir una fecha.',
          requires: [miamiForms.ever],
          transfer: true,
        }),
        scenarioActivity({
          id: 'picnic-detail',
          topic: 'when-past',
          definition: miamiTransfer,
          groups: goals.transferDetail,
          prompt: 'Pídele a Maya la fecha de su experiencia con la manta.',
          hint: 'Usa una pregunta sobre el pasado y busca el verbo base de la actividad.',
          requires: [miamiForms.dated],
          transfer: true,
        }),
        scenarioActivity({
          id: 'picnic-check',
          topic: 'ready',
          definition: miamiTransfer,
          groups: goals.transferCheck,
          prompt:
            'Verifica la manta y uno de los otros dos preparativos (la comida o el agua). Usa la libreta para elegir a quien se encarga de cada cosa.',
          hint: 'Pregunta si se completó una tarea que sigue siendo importante ahora.',
          requires: [miamiForms.ready],
          transfer: true,
        }),
        scenarioActivity({
          id: 'picnic-commit',
          topic: 'ready',
          definition: miamiTransfer,
          groups: goals.transferCommit,
          prompt: 'Ofrece cubrir el preparativo pendiente o acuerda quién puede hacerlo.',
          hint: 'Usa will para registrar a quien se compromete.',
          goal: miamiForms.will,
          requires: [miamiForms.willGrammar],
          transfer: true,
        }),
        dialogue(
          'picnic-delivery',
          'Leo',
          'La manta acaba de llegar. Revisa la libreta para informar quién la trajo.',
          'The blanket is here. Can you update the list?',
          'La manta ya está aquí. ¿Puedes actualizar la lista?',
        ),
        scenarioActivity({
          id: 'picnic-report',
          topic: 'ready',
          definition: miamiTransfer,
          groups: goals.transferComplete,
          prompt:
            'Actualiza la lista con el preparativo recién completado. Nombra a quien cumplió el compromiso.',
          hint: 'Para una acción recién completada, pon just antes del participio.',
          requires: [miamiForms.ready],
          transfer: true,
        }),
        scenarioActivity({
          id: 'picnic-confirm',
          topic: 'ready',
          definition: miamiTransfer,
          groups: goals.transferConfirm,
          contextual: true,
          prompt:
            'Si ya tienen todo lo necesario, confirma en inglés que el grupo está listo para el día de campo.',
          hint: 'Comprueba qué quedó listo en la libreta antes de confirmar el plan.',
          requires: [miamiForms.ready],
          transfer: true,
        }),
      ],
    }),
  ],
};
