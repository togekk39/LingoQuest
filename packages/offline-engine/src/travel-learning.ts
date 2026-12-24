import { z } from 'zod';
import {
  learningErrorSchema,
  normalizeMinuteClocks,
  type Answer,
  type ExerciseType,
  type LearningError,
} from '@lingoquest/contracts';
export { learningErrorSchema, type LearningError } from '@lingoquest/contracts';

const skills = ['vocabulary', 'grammar', 'listening', 'reading', 'writing', 'speaking'] as const;
const stages = ['recognition', 'understanding', 'recall', 'production', 'transfer'] as const;
const aids = ['none', 'guided', 'hint', 'transcript', 'retry', 'answer_shown', 'starter'] as const;
const speechPractices = ['imitated', 'recorded'] as const;
const learningErrors = learningErrorSchema.options;
export const speechPracticeSchema = z.enum(speechPractices);

export type LearningSkill = (typeof skills)[number];
export type LearningStage = (typeof stages)[number];
export type LearningAid = (typeof aids)[number];
export type SpeechPractice = (typeof speechPractices)[number];
export type LearningReviewReason = 'remediation' | 'due' | 'practice';

export interface LearningTarget {
  conceptId: string;
  skill: LearningSkill;
  evidence: LearningStage;
  contextId: string;
  guided?: true;
  errors?: LearningError[];
  optionErrors?: Record<string, LearningError>;
  errorAnswers?: Partial<Record<LearningError, string[]>>;
  remediates?: LearningError[];
}

const count = z.number().int().nonnegative();
const iso = z.string().datetime();
const attemptsByStage = z.object({ independent: count, assisted: count }).strict();
const errorsByType = z
  .object({
    occurrences: count,
    pending: count,
    lastSeenAt: iso,
    supportedIn: z.string().max(100).optional(),
  })
  .strict();
const lastOutcomes = ['independent', 'assisted', 'incorrect'] as const;

const learningRecordSchema = z
  .object({
    conceptId: z.string().min(1).max(100),
    skill: z.enum(skills),
    attempts: count,
    successes: z.record(z.enum(stages), attemptsByStage),
    communicationSuccesses: count.optional(),
    assistance: z.record(z.enum(aids), count),
    delayedSuccesses: count,
    transferSuccesses: count,
    errors: z.record(learningErrorSchema, errorsByType),
    speakingPractice: z.record(speechPracticeSchema, count),
    seenExercises: z.record(iso),
    seenContexts: z.array(z.string().min(1).max(100)),
    lastOutcome: z.enum(lastOutcomes).optional(),
    lastExerciseId: z.string().max(100).optional(),
    lastPracticedAt: iso.optional(),
    lastEvidenceStage: z.enum(stages).optional(),
    lastDifficulty: count.optional(),
    lastDelayedSuccessAt: iso.optional(),
    intervalIndex: count.max(4),
    nextReviewAt: iso.optional(),
  })
  .strict();

export const travelLearningSchema = z
  .object({ targets: z.array(learningRecordSchema).max(10000) })
  .strict();
export type LearningRecord = z.infer<typeof learningRecordSchema>;
export type TravelLearningState = z.infer<typeof travelLearningSchema>;

const day = 24 * 60 * 60 * 1000;
const intervalDays = [1, 3, 7, 14, 30];
const stageRank: Record<LearningStage, number> = {
  recognition: 0,
  understanding: 0,
  recall: 1,
  production: 2,
  transfer: 3,
};

export const learningErrorFeedback: Record<LearningError, string> = {
  since_for: 'Usa since con el inicio y for con la duración.',
  continuing_state:
    'El estado empezó antes y continúa. Para expresar posesión usa have o has según el sujeto, seguido del participio had.',
  progressive_been:
    'Entre have o has y el verbo en -ing falta been. Por ejemplo, I’ve been coughing.',
  progressive_ing:
    'Después de have been o has been usa la actividad en -ing. Por ejemplo, coughing.',
  how_long: 'Coloca How long al inicio y luego have o has antes del sujeto.',
  question_order: 'Usa el auxiliar antes de you y el verbo en su forma base.',
  checkback_order: 'Para confirmar, usa should, luego el sujeto y después el verbo base sin to.',
  timeline_subject:
    'Comprueba quién habla, a quién se dirige y de quién habla. Revisa el pronombre y a quién pertenece cada objeto.',
  timeline_time: 'Comprueba el día, el momento y la duración que pide la consigna.',
  timeline_status: 'Revisa si la situación continúa o si solo mencionaste un hecho que terminó.',
  timeline_frequency:
    'Compara la frecuencia. Un episodio, una actividad intermitente y una actividad constante son distintos.',
  risk_probability: 'Distingue una posibilidad de un pronóstico probable y de un hecho confirmado.',
  risk_source:
    'Comprueba quién dio el dato. Una opinión no sustituye el aviso de la fuente responsable.',
  risk_inference:
    'No des por hecho lo que todavía no se confirmó. Tampoco deduzcas que se canceló.',
  risk_location: 'Revisa el lugar al que se aplica el aviso.',
  risk_time: 'Compara la hora de emisión con la hora en que ocurre el cambio.',
  risk_scope: 'Revisa qué tramo, servicio o grupo abarca el aviso.',
  risk_status: 'Revisa el estado vigente. Una demora no equivale a una suspensión.',
  risk_contrast: 'Contrasta los dos hechos con whereas sin intercambiar sus protagonistas.',
  risk_concession:
    'Reconoce la ventaja real con although. Even if plantea una posibilidad que no cambia la conclusión.',
  risk_double: 'Con although ya expresaste la concesión. Quita el segundo conector but.',
  risk_first: 'Para esta condición futura usa presente después de if y will en la consecuencia.',
  risk_second: 'Para imaginar otra situación usa If I were y would en el resultado.',
  risk_would: 'Después de would usa el verbo base, sin to. Reserva would para la consecuencia.',
  risk_recommend: 'Después de recommend o suggest usa un verbo en -ing o una oración con sujeto.',
  risk_unless:
    'Unless introduce la excepción. Comprueba si cambiaste el sentido al negar dos veces.',
  risk_precaution:
    'In case explica por qué te preparas de antemano. If señala qué desencadena la acción.',
  risk_reverse:
    'Comprueba en qué situación se toma la medida. Conserva la condición y la consecuencia.',
  risk_access: 'Comprueba el acceso sin escalones, el tiempo a pie y los lugares disponibles.',
  risk_alternative:
    'Elige una alternativa compatible con los datos que recibiste y con tu propuesta vigente.',
  risk_superseded: 'La información cambió. Descarta la opción que ya no cumple las condiciones.',
  risk_evidence: 'Vincula la propuesta con un dato pertinente y conserva su grado de certeza.',
  risk_counter: 'Reconoce la objeción antes de justificar tu decisión.',
  risk_trigger: 'Indica el cambio concreto que te haría volver a evaluar la decisión.',
  risk_grouping:
    'Agrupa por tema. Separa la información de la propuesta y deja la condición con su consecuencia.',
  risk_paragraph: 'Deja una línea en blanco entre las partes del mensaje.',
  gallery_person: 'Comprueba quién habla, a quién se dirige y a quién se refiere el pronombre.',
  gallery_scope: 'Distingue el objeto, el uso privado, la exhibición y el permiso para publicar.',
  gallery_status: 'Pendiente no equivale a rechazado, terminado ni aprobado.',
  gallery_owner: 'Verifica a quién se asignó cada tarea en el tablero vigente.',
  gallery_limit: 'Conserva la negación y la condición. Unless significa si no.',
  gallery_order: 'Respeta el orden de las tareas y lo que depende de aprobación.',
  gallery_reason: 'Comprueba que la causa explique la decisión y no la contradiga.',
  gallery_prefer: 'Prefer admite un sustantivo, un verbo con -ing o to más verbo base.',
  gallery_rather: 'Usa would rather más verbo base sin to. Para negar, usa would rather not.',
  gallery_indirect: 'Después de whether usa sujeto y verbo, sin inversión.',
  gallery_base: 'Después de will o must usa el verbo base, sin to.',
  gallery_paragraph:
    'Separa los dos párrafos con una línea en blanco. Pulsa Intro dos veces antes de las fechas.',
  gallery_grouping:
    'Agrupa el avance y el obstáculo en el primer párrafo. Deja las dos fechas para el segundo.',
  gallery_date: 'Comprueba qué día se hará la revisión y qué día será la apertura.',
  gallery_milestone: 'Incluye la revisión y la apertura, cada una con su fecha.',
  gallery_preference:
    'Revisa la preferencia. Conserva lo que la persona quiere hacer y lo que prefiere evitar.',
  gallery_link:
    'Separa los temas y enlaza contraste, razón y paso siguiente con el conector adecuado.',
  followup_material: 'Comprueba qué objeto pide la persona y cuál se menciona en la condición.',
  followup_polarity:
    'Revisa si la indicación pide realizar la acción o evitarla. Al agregar not se invierte el sentido.',
  followup_place:
    'Comprueba el lugar de la acción. Registrarse y consultar pueden tener lugares distintos.',
  followup_update:
    'Ese dato corresponde a otra versión del aviso. Usa el cambio más reciente y conserva los demás datos.',
  followup_condition: 'Vincula la acción con su condición precisa. Una pregunta general no basta.',
  briefing_detail: 'Compara cada dato con el aviso vigente y comprueba qué falta.',
  route_condition: 'Comprueba si la condición se cumple. Unless excluye ese caso, if lo incluye.',
  relay_order: 'El orden cambió. Comprueba qué sucede antes y qué debe esperar.',
  relay_prohibition:
    'El mensaje da permiso para una acción prohibida. Conserva la negación y el límite de tiempo.',
  relay_recipient: 'Verifica a quién se dirige la indicación y qué debe hacer.',
  condition_agreement: 'Después de you usa need o have. No agregues una s.',
  reported_form:
    'Coloca a la persona justo después de tell, ask o remind y añade to con el verbo base.',
  reported_negative:
    'Para transmitir una prohibición usa persona + not to + verbo base. Usa don’t al hablar directamente.',

  subject_omission: 'En esta frase en inglés hace falta decir quién: por ejemplo, I o it.',
  be_omission: 'Falta una forma de be. Am, is o are unen el sujeto con lo que dices de él.',
  be_agreement: 'Elige la forma de be que va con el sujeto: I am, you are, it is.',
  third_person: 'En presente simple, con he, she o it, el verbo normalmente lleva -s o -es.',
  tense: 'Fíjate en cuándo ocurre la acción y elige la forma del verbo para ese momento.',
  preposition:
    'Revisa la palabra que expresa la relación. En «junto a», por ejemplo, next to va completo.',
  article: 'El artículo va antes del sustantivo o de su descripción: the park, a blue bag.',
  word_order: 'Las palabras son adecuadas. Revisa su orden y compáralo con el ejemplo.',
  letter_order: 'Compara las letras una por una, de izquierda a derecha, y conserva el orden.',
  false_friend: 'Esta palabra se parece a una del español, pero su significado en inglés cambia.',
  vocabulary_sense: 'Compara el significado de esta palabra con el ejemplo de la situación.',
  countability: 'Fíjate en qué estás contando. Si hace falta, cuenta vasos, tazas o porciones.',
  quantity_question: 'Usa how many para unidades y how much para una cantidad sin unidades.',
  quantity_count_question: 'Para contar unidades, usa how many y nombra la unidad en plural.',
  quantity_mass_question:
    'Para preguntar cuánto hay sin contar envases, usa how much seguido del alimento o la bebida.',
  price_question:
    'Para preguntar el precio, usa how much is con un producto y how much are con varios.',
  request_form: 'Para hacer un pedido, empieza con una petición cortés como I’d like.',
  replacement_form:
    'Di primero qué quieres recibir. Después de instead of, nombra lo que vas a cambiar.',
  did_base:
    'Usa la forma base después de did o didn’t. Para preguntas con was o were, invierte el sujeto y esa forma.',
  past_be:
    'Usa was con I, he o she. Usa were con you, we o they. Agrega not si el dato es negativo.',
  past_spelling: 'Compara la forma base con el pasado y revisa cómo cambia la terminación.',
  past_ending:
    'Escucha el último sonido. Solo la terminación que sigue a /t/ o /d/ añade una sílaba.',
  past_order: 'Busca qué evento ocurrió antes. After indica lo que pasó después.',
  progressive_spelling:
    'Compara el verbo base con la forma en -ing. Revisa si pierde la e final o duplica la última consonante.',
  progressive_negative:
    'Pon not entre la forma de be y el verbo en -ing. También puedes usar isn’t o aren’t.',
  habit_state:
    'Usa el presente simple para expresar lo que sabes, quieres, necesitas o te gusta en estas frases.',
  can_base: 'Después de can o can’t usa el verbo base, sin -s, -ing ni to.',
  can_polarity:
    'Escucha la frase completa. Can suele sonar débil antes del verbo. Can’t suele llevar énfasis.',
  team_availability: 'Comprueba qué sabe hacer la persona y si está libre ahora.',
  team_state: 'Compara tu frase con las tareas y su estado en este momento.',
  team_order: 'First introduce el primer paso. Then o next introduce el paso que sigue.',
  going_question_be: 'Incluye am, is o are antes del sujeto de la pregunta.',
  going_question_agreement:
    'Después de What, Where o When, usa la forma de be que concuerda con el sujeto.',
  going_yes_no_agreement: 'Empieza con Is para una persona y Are para you, we o they.',
  going_question_base: 'En la pregunta, después de going to usa el verbo base.',
  going_yes_no_base: 'Con Is o Are al inicio, conserva el verbo base después de going to.',
  going_yes_no_order:
    'En una pregunta formal de sí o no, pon am, is o are antes del sujeto. En conversación, a veces se confirma un dato con la entonación.',
  going_negative_agreement: 'Para negar el plan, el sujeto determina is not o are not.',
  going_base: 'Después de going to usa el verbo base, como visit.',
  going_negative: 'Pon not después de am, is o are. También puedes usar isn’t o aren’t.',
  will_base: 'Después de will o won’t usa el verbo base.',
  future_intent: 'Observa si la persona cuenta una intención o se ofrece a ayudar en ese momento.',
  will_polarity: 'Won’t significa will not. Escucha qué se hará y qué se evitará.',
  lets_base: 'Después de Let’s usa el verbo base.',
  how_about_form: 'Después de How about usa un sustantivo o un verbo en -ing.',
  plan_reason: 'Después de because indica el motivo con una oración completa.',
  plan_time: 'Comprueba el día, la hora y el momento del día.',
  plan_availability:
    'Comprueba que el grupo esté libre durante toda la actividad y el lugar siga abierto.',
  plan_history: 'Compara los datos del plan original con el que sigue vigente.',
  plan_event: 'Lee qué se canceló y qué actividad sigue vigente.',
  plan_agreement: 'Distingue la invitación, la propuesta, la aceptación y la confirmación.',
  perfect_auxiliary: 'Incluye have o has para unir el sujeto con el participio.',
  perfect_agreement: 'Usa have con I, you, we y they; usa has con he, she, it o un nombre.',
  perfect_participle:
    'Después de have o has, usa el participio. De take es taken; de bring es brought.',
  perfect_word_order: 'Empieza la pregunta con have o has y coloca el sujeto después.',
  perfect_adverb: 'Compara already (ya), just (acaba de), never (nunca) y yet (ya o todavía).',
  perfect_finished_time: 'Para un hecho con un momento terminado, usa el pasado simple.',
  miami_timeline_fact: 'Comprueba la persona, el hecho y el tiempo o lugar en la libreta.',
  miami_experience_fact: 'Comprueba qué ha hecho cada persona y qué sigue sin probar.',
  miami_preparation_state:
    'Comprueba el preparativo, la persona responsable y si sigue pendiente, fue prometido o está listo.',
  hong_kong_route_fact: 'Revisa qué ruta tarda menos y cuál cuesta menos según los datos.',
  hong_kong_comparative_form: 'Usa una sola forma comparativa: cheaper o more expensive.',
  hong_kong_comparative_than: 'Coloca than antes de la segunda ruta que comparas.',
  hong_kong_rank_fact:
    'Revisa el costo, la hora de llegada, el equipaje y el acceso para esa persona.',
  hong_kong_rank_form: 'Usa the + forma superlativa. Coloca enough después del adjetivo.',
  hong_kong_notice_fact: 'Verifica qué entrada sigue abierta y a qué hora llega la nueva ruta.',
  hong_kong_reason_order: 'Pon el motivo después de because y el resultado después de so.',
  hong_kong_interview_fact: 'Verifica el nombre, la disponibilidad y el ejemplo en la ficha.',
  hong_kong_interview_form:
    'Usa would like to + verbo base y el pasado simple para contar el ejemplo.',
  relative_reference:
    'Revisa a quién o a qué identifica la descripción. Relaciona el antecedente con su actividad.',
  relative_pronoun:
    'Usa who o that para personas y which o that para cosas cuando las identificas.',
  relative_order:
    'Después del nombre, incluye el sujeto de la acción. Solo puedes omitir un relativo que funciona como objeto.',
  relative_extra:
    'Separa el dato extra con comas. Usa which para cosas o who para personas. No uses that entre comas.',
  recommend_gerund:
    'Después de recommend usa un sustantivo o un verbo en -ing. Practica recommend visiting.',
  worth_gerund: 'Después de is worth usa la forma en -ing, por ejemplo worth visiting.',
  visitor_match: 'Revisa el nombre de la persona y la actividad que coincide con su interés.',
  visitor_reason:
    'Une dos motivos diferentes que aparezcan en la ficha y respondan al interés de esa persona.',
  visit_constraint:
    'Comprueba los lugares disponibles, la ruta sin escalones y la hora de regreso, incluida la caminata.',
  visit_view: 'Responde a la persona que prefiere la otra opción y reconoce su prioridad.',
  advice_base: 'Usa el verbo base después de should o could, sin to ni terminación -ing.',
  visit_concession:
    'Reconoce la otra postura. Introduce el contraste con but o con una nueva oración que empiece por However.',
  visit_summary:
    'Incluye ambas preferencias, la descripción, tu propuesta con motivos, el acuerdo, la renuncia y el siguiente paso.',
  incident_time: 'Compara la hora de llegada, la del incidente y la del aviso.',
  incident_person: 'Comprueba quién estaba haciendo cada cosa y quién dio el aviso.',
  incident_order: 'Ubica la acción en curso, el hecho puntual y lo que ocurrió después.',
  ongoing_form: 'Después de was o were, forma la acción en curso con el verbo en -ing.',
  interruption_form:
    'Para el hecho puntual en pasado usa la forma de pasado simple, por ejemplo noticed.',
  time_clause:
    'Después de while indica la acción en curso. Con when puedes situar el hecho puntual.',
  could_request: 'Después de Could you usa la forma base, por ejemplo arrange.',
  possible_request: 'Después de Would it be possible to usa el verbo base, por ejemplo move.',
  room_type: 'Compara el tipo de habitación y el número de huéspedes.',
  room_nights: 'Comprueba las noches. Dos días no garantizan dos noches.',
  room_fee: 'Mantener la tarifa no implica reembolso ni alojamiento gratis.',
  room_offer: 'Revisa la ubicación, la hora y la condición de la contrapropuesta.',
  room_condition:
    'Usa el presente para la condición con if y could más verbo base para la propuesta.',
  room_promise: 'Incluye el compromiso concreto que falta y separa la propuesta del acuerdo.',
  promise_owner: 'Comprueba quién ofreció realizar la gestión y quién la recibirá.',
  promise_deadline: 'Usa by con la hora límite de la gestión y at con la hora prevista de entrega.',
  promise_status: 'Distingue lo acordado, lo que falta hacer y lo que sigue sin confirmar.',
  cohesive_reference:
    'Comprueba a qué se refiere this o it. Nombra primero el acuerdo o documento.',
  visit_review:
    'Distingue una opinión de un dato comprobable. Busca las dos razones del comentario.',
  transport_passive:
    'Con un servicio en singular usa is y el participio suspended. Con varios servicios usa are.',
  transport_verb:
    'Revisa el verbo que concuerda con el sujeto. The train leaves, the lift works, the entrance is open.',
  transport_fact:
    'Vuelve al aviso más reciente. Comprueba el servicio, la causa y el tramo afectado.',
  transport_access:
    'Distingue andén, salida y entrada. Revisa el número y si el ascensor funciona.',
  transport_clock:
    'Suma espera, viaje y caminata. Revisa minutos, mañana o tarde y el límite de llegada.',
  transport_trigger:
    'Comprueba el plan inicial y qué cambio activa la alternativa. Usa presente después de if.',
  transport_link:
    'If indica posibilidad, when indica tiempo previsto, because explica la causa e in case marca una precaución.',
  indirect_order:
    'Después de la introducción usa sujeto + verbo. Evita invertir el sujeto o repetir does.',
  transport_certainty:
    'Una estimación puede cambiar. Usa may o only an estimate y separa lo confirmado.',
  transport_relay:
    'Revisa el orden de los datos, lo que cambió, la hora prevista y el próximo contacto.',
  toronto_facilities: 'Verifica la sala y la cantidad. Usa are con el plural e is con equipment.',
  toronto_requirements: 'Distingue lo obligatorio, lo opcional y lo prohibido. Revisa el objeto.',
  toronto_booking:
    'Revisa la referencia, el horario y el cargo. Usa it para una reserva y them para varias.',
  toronto_calendar:
    'Conserva la cita fija y cambia solo la flexible. Verifica quién está disponible.',
  toronto_reply: 'Comprueba quién puede asistir y ofrece una hora posible con un motivo.',
  toronto_exchange: 'Verifica el recibo, el artículo correcto y el día que permite la tienda.',
  vocabulary_form: 'Fíjate si la situación pide el singular o el plural de esa palabra.',
};

function tokens(value: string) {
  return (
    value
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\b(it|he|she|where|name)'s\b/g, '$1 is')
      .replace(/\b(you|we|they)'re\b/g, '$1 are')
      .match(/[a-z0-9']+/g) ?? []
  );
}

const subjects = new Set(['i', 'you', 'it', 'he', 'she', 'we', 'they']);
const formsOfBe = new Set(['am', 'is', 'are', 'was', 'were']);
const articles = new Set(['a', 'an', 'the']);
const prepositions = new Set([
  'at',
  'by',
  'for',
  'from',
  'in',
  'near',
  'of',
  'on',
  'to',
  'under',
  'with',
  'beside',
]);
const pastBe = new Set(['was', 'were']);

function sameWords(left: string[], right: string[]) {
  return left.length === right.length && left.every((word, i) => word === right[i]);
}

function differsByToken(expected: string[], actual: string[], eligible: Set<string>) {
  return expected.some(
    (word, i) =>
      eligible.has(word) &&
      (sameWords([...expected.slice(0, i), ...expected.slice(i + 1)], actual) ||
        (actual[i] !== word &&
          eligible.has(actual[i]) &&
          sameWords([...expected.slice(0, i), actual[i], ...expected.slice(i + 1)], actual))),
  );
}

function thirdPersonForm(word: string) {
  if (word === 'have') return 'has';
  if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ies';
  return word + (/(ch|sh|s|x|z|o)$/.test(word) ? 'es' : 's');
}

export function writtenLearningErrors(answers: readonly string[]): LearningError[] {
  const expected = answers.map(tokens);
  const usesBe = expected.some((words) => words.some((word) => formsOfBe.has(word)));
  const coverage: [LearningError, boolean][] = [
    ['subject_omission', expected.some((words) => words.some((word) => subjects.has(word)))],
    ['be_omission', usesBe],
    ['be_agreement', usesBe],
    [
      'third_person',
      expected.some(
        ([subject, verb]) =>
          !!subject &&
          !!verb &&
          ['he', 'she', 'it'].includes(subject) &&
          verb.endsWith('s') &&
          !formsOfBe.has(verb),
      ),
    ],
    ['tense', usesBe],
    ['preposition', expected.some((words) => words.some((word) => prepositions.has(word)))],
    ['article', expected.some((words) => words.some((word) => articles.has(word)))],
    ['word_order', expected.some((words) => new Set(words).size > 1)],
  ];
  return coverage.flatMap(([error, applies]) => (applies ? [error] : []));
}

export function findLearningError(
  target: LearningTarget,
  answer: Answer,
  accepted: string[],
  clockMinutes?: readonly number[],
): LearningError | undefined {
  if (answer.optionId !== undefined) {
    return target.optionErrors && Object.hasOwn(target.optionErrors, answer.optionId)
      ? target.optionErrors[answer.optionId]
      : undefined;
  }
  const actual = tokens(answer.text ?? answer.tokens?.join(' ') ?? '');
  if (!actual.length) return;
  const explicit = learningErrors.find((error) =>
    target.errorAnswers?.[error]?.some((value) => sameWords(tokens(value), actual)),
  );
  if (explicit) return explicit;
  if (target.contextId.startsWith('london.') && target.errors?.length) {
    // Only older packs used a family fallback. Reviewed forms need the complete exercise.
    // Solo los paquetes anteriores usan la categoría general. Las formas revisadas requieren la actividad completa.
    if (target.errors.some((e) => ['transport_verb', 'transport_passive', 'will_base'].includes(e)))
      return;
    const value = (answer.text ?? '').toLowerCase();
    const checks = (error: LearningError) => target.errors?.includes(error);
    if (
      checks('transport_certainty') &&
      /\btrain (?:will|is confirmed|is guaranteed|definitely)\b/.test(value)
    )
      return 'transport_certainty';
    if (
      checks('transport_link') &&
      /\b(?:when the (?:path|bus)|if we (?:arrive|get there)|(?:if|when) (?:we|the (?:path|bus)) will)\b/.test(
        value,
      )
    )
      return 'transport_link';
    if (checks('indirect_order') && /\b(?:when|what time) (?:does|do|will)\b/.test(value))
      return 'indirect_order';
    if (
      checks('transport_fact') &&
      (/\b(?:wait|take the train)\b/.test(value) ||
        (/\bbetween\b/.test(value) &&
          !accepted.some((a) => value.includes(a.toLowerCase().match(/between [^.]+/)?.[0] ?? a))))
    )
      return 'transport_fact';
    if (checks('transport_clock') && clockMinutes) {
      const times = normalizeMinuteClocks(value, clockMinutes)?.match(/\b\d{1,2}:\d{2}\b/g) ?? [];
      const models = accepted.map((a) => a.match(/\b\d{2}:\d{2}\b/g) ?? []);
      if (times.length && !models.some((m) => times.every((time, i) => time === m[i])))
        return 'transport_clock';
    }
    if (
      checks('transport_trigger') &&
      /\bif the (?:path|bus)\b/.test(value) &&
      !accepted.some((a) => value.includes(a.toLowerCase().match(/if the [^,.]+/)?.[0] ?? a))
    )
      return 'transport_trigger';
    return target.errors[0];
  }
  if (
    target.contextId.startsWith('toronto.') &&
    target.errors?.length === 1 &&
    target.errors[0].startsWith('toronto_')
  )
    return target.errors[0];
  const expectedAnswers = accepted.map(tokens);
  const detectors: Partial<Record<LearningError, (expected: string[]) => boolean>> = {
    subject_omission: (expected) =>
      expected.some(
        (word, i) =>
          subjects.has(word) &&
          sameWords([...expected.slice(0, i), ...expected.slice(i + 1)], actual),
      ),
    be_omission: (expected) =>
      expected.some(
        (word, i) =>
          formsOfBe.has(word) &&
          sameWords([...expected.slice(0, i), ...expected.slice(i + 1)], actual),
      ),
    be_agreement: (expected) =>
      expected.length === actual.length &&
      expected.some(
        (word, i) =>
          formsOfBe.has(word) &&
          formsOfBe.has(actual[i]) &&
          actual[i] !== word &&
          pastBe.has(word) === pastBe.has(actual[i]) &&
          sameWords([...expected.slice(0, i), actual[i], ...expected.slice(i + 1)], actual),
      ),
    third_person: (expected) =>
      ['he', 'she', 'it'].includes(expected[0]) &&
      actual[0] === expected[0] &&
      !!actual[1] &&
      thirdPersonForm(actual[1]) === expected[1] &&
      sameWords(expected.slice(2), actual.slice(2)),
    tense: (expected) =>
      expected.length === actual.length &&
      expected.some(
        (word, i) =>
          formsOfBe.has(word) &&
          formsOfBe.has(actual[i]) &&
          pastBe.has(word) !== pastBe.has(actual[i]) &&
          sameWords([...expected.slice(0, i), actual[i], ...expected.slice(i + 1)], actual),
      ),
    preposition: (expected) => differsByToken(expected, actual, prepositions),
    article: (expected) => differsByToken(expected, actual, articles),
    word_order: (expected) =>
      !sameWords(expected, actual) && sameWords([...expected].sort(), [...actual].sort()),
    letter_order: (expected) => expected.join('') !== actual.join(''),
  };
  return target.errors?.find((error) =>
    expectedAnswers.some((expected) => detectors[error]?.(expected)),
  );
}

export function learningKey(target: Pick<LearningRecord, 'skill' | 'conceptId'>) {
  return `${target.skill}:${target.conceptId}`;
}

function getRecord(state: TravelLearningState, target: LearningTarget) {
  const existing = state.targets.find((item) => learningKey(item) === learningKey(target));
  if (existing) return existing;
  const record: LearningRecord = {
    conceptId: target.conceptId,
    skill: target.skill,
    attempts: 0,
    successes: {},
    assistance: {},
    delayedSuccesses: 0,
    transferSuccesses: 0,
    errors: {},
    speakingPractice: {},
    seenExercises: {},
    seenContexts: [],
    intervalIndex: 0,
  };
  state.targets.push(record);
  return record;
}

export function recordSpeakingPractice(
  state: TravelLearningState,
  target: LearningTarget,
  practice: SpeechPractice,
) {
  if (target.skill !== 'speaking') return;
  const record = getRecord(state, target);
  record.speakingPractice[practice] = (record.speakingPractice[practice] ?? 0) + 1;
}

function noteExposure(record: LearningRecord, exerciseId: string, contextId: string, date: string) {
  Object.defineProperty(record.seenExercises, exerciseId, {
    value: date,
    enumerable: true,
    writable: true,
    configurable: true,
  });
  if (!record.seenContexts.includes(contextId)) record.seenContexts.push(contextId);
}

export function recordCommunicationSuccess(
  state: TravelLearningState,
  target: LearningTarget,
  exposure?: { exerciseId: string; now: number },
) {
  const record = getRecord(state, target);
  record.communicationSuccesses = (record.communicationSuccesses ?? 0) + 1;
  if (exposure)
    noteExposure(
      record,
      exposure.exerciseId,
      target.contextId,
      new Date(exposure.now).toISOString(),
    );
}

export function recordLearningAttempt(
  state: TravelLearningState,
  exercise: { id: string; type: ExerciseType; difficulty: number; learning: LearningTarget },
  correct: boolean,
  suppliedAids: LearningAid[],
  error: LearningError | undefined,
  now: number,
) {
  const target = exercise.learning;
  const record = getRecord(state, target);
  const related = state.targets.filter((item) => item.conceptId === target.conceptId);
  const previous = Object.hasOwn(record.seenExercises, exercise.id)
    ? Date.parse(record.seenExercises[exercise.id])
    : -Infinity;
  const latestConceptPractice = Math.max(
    -Infinity,
    ...related.flatMap((item) => (item.lastPracticedAt ? [Date.parse(item.lastPracticedAt)] : [])),
  );
  const novel = related.every((item) => !item.seenContexts.includes(target.contextId));
  const help = new Set(suppliedAids);
  if (target.guided || exercise.type === 'reorder') help.add('guided');
  if (now - previous < day) help.add('answer_shown');
  const independent = help.size === 0;
  if (independent) help.add('none');
  for (const aid of help) record.assistance[aid] = (record.assistance[aid] ?? 0) + 1;

  const date = new Date(now).toISOString();
  const transfer =
    target.evidence === 'transfer' && novel && Number.isFinite(latestConceptPractice);
  const baseStage: Record<LearningSkill, LearningStage> = {
    vocabulary: 'recall',
    grammar: 'production',
    listening: exercise.type === 'short_text' ? 'recall' : 'understanding',
    reading: 'understanding',
    writing: 'production',
    speaking: 'production',
  };
  const stage =
    target.evidence === 'transfer' && !transfer ? baseStage[target.skill] : target.evidence;
  const delayed =
    correct && independent && record.attempts > 0 && now - latestConceptPractice >= day;
  record.attempts++;
  if (correct) {
    const successes = (record.successes[stage] ??= { independent: 0, assisted: 0 });
    successes[independent ? 'independent' : 'assisted']++;
    if (independent && transfer) record.transferSuccesses++;
    if (delayed) {
      record.delayedSuccesses++;
      record.lastDelayedSuccessAt = date;
    }
    for (const item of related) {
      for (const tag of learningErrors) {
        const entry = item.errors[tag];
        if (!entry?.pending) continue;
        const supportExercise = target.remediates?.includes(tag);
        const confirmed =
          entry.supportedIn &&
          entry.supportedIn !== target.contextId &&
          stageRank[stage] >= stageRank.production &&
          (target.errors?.includes(tag) || target.errorAnswers?.[tag]);
        if (independent && (supportExercise || confirmed)) {
          entry.pending = 0;
          delete entry.supportedIn;
        } else if (supportExercise) entry.supportedIn = target.contextId;
      }
    }
  } else if (error) {
    const entry = (record.errors[error] ??= { occurrences: 0, pending: 0, lastSeenAt: date });
    entry.occurrences++;
    if (independent) {
      entry.pending++;
      for (const item of related) {
        const pending = item.errors[error];
        if (pending) delete pending.supportedIn;
      }
    }
    entry.lastSeenAt = date;
  }

  if (!correct || !independent) record.intervalIndex = 0;
  else if (delayed && (!record.nextReviewAt || Date.parse(record.nextReviewAt) <= now))
    record.intervalIndex = Math.min(intervalDays.length - 1, record.intervalIndex + 1);

  record.lastOutcome = correct ? (independent ? 'independent' : 'assisted') : 'incorrect';
  record.lastPracticedAt = date;
  record.lastExerciseId = exercise.id;
  record.lastEvidenceStage = stage;
  record.lastDifficulty = exercise.difficulty;
  record.nextReviewAt = new Date(now + intervalDays[record.intervalIndex] * day).toISOString();
  noteExposure(record, exercise.id, target.contextId, date);
  return independent;
}

type Candidate = {
  exercise: { id: string; difficulty: number; learning?: LearningTarget };
};
export function rankPractice<T extends Candidate>(
  state: TravelLearningState,
  target: LearningRecord,
  candidates: T[],
  now: number,
): { reason: LearningReviewReason; candidates: T[] } {
  const related = candidates.filter(
    ({ exercise }) => exercise.learning?.conceptId === target.conceptId,
  );
  const past = state.targets.filter((item) => item.conceptId === target.conceptId);
  const guidance: LearningError[] = [];
  const followUp = new Map<LearningError, string>();
  for (const tag of learningErrors) {
    const entries = past.flatMap((item) => (item.errors[tag]?.pending ? [item.errors[tag]] : []));
    if (entries.reduce((sum, entry) => sum + entry.pending, 0) < 2) continue;
    const supportedIn = entries.find((entry) => entry.supportedIn)?.supportedIn;
    if (supportedIn) followUp.set(tag, supportedIn);
    else guidance.push(tag);
  }
  const newContext = (learning: LearningTarget) =>
    past.every((item) => !item.seenContexts.includes(learning.contextId));
  const remediates = ({ exercise }: T) => {
    const learning = exercise.learning!;
    return (
      guidance.some((tag) => learning.remediates?.includes(tag)) ||
      (!learning.guided &&
        stageRank[learning.evidence] >= stageRank.production &&
        [...followUp].some(
          ([tag, supportContext]) =>
            learning.contextId !== supportContext &&
            (learning.errors?.includes(tag) || learning.errorAnswers?.[tag]),
        ))
    );
  };
  const relevant =
    target.skill === 'speaking'
      ? []
      : related.filter(
          (entry) =>
            entry.exercise.learning!.skill === target.skill ||
            (target.lastOutcome === 'incorrect' && remediates(entry)),
        );
  const reason = relevant.some(remediates)
    ? 'remediation'
    : target.nextReviewAt && Date.parse(target.nextReviewAt) <= now
      ? 'due'
      : 'practice';
  const advancing = target.lastOutcome === 'independent';
  const score = (entry: T) => {
    const { exercise } = entry;
    const learning = exercise.learning!;
    const unseen = newContext(learning);
    const seen = past.some(
      (item) =>
        Object.hasOwn(item.seenExercises, exercise.id) &&
        now - Date.parse(item.seenExercises[exercise.id]) < day,
    );
    const desiredDifficulty = Math.max(1, (target.lastDifficulty ?? 1) + (advancing ? 1 : -1));
    const previousStage = target.lastEvidenceStage ? stageRank[target.lastEvidenceStage] : 0;
    const desiredStage = Math.max(0, Math.min(3, previousStage + (advancing ? 1 : -1)));
    return (
      1000 * Number(!remediates(entry)) +
      100 * Number(learning.skill !== target.skill) +
      50 * Number(seen) +
      10 * Number(!unseen) +
      Number(target.lastExerciseId === exercise.id) +
      Math.abs(desiredDifficulty - exercise.difficulty) +
      Math.abs(desiredStage - stageRank[learning.evidence])
    );
  };
  return {
    reason,
    candidates: relevant.sort((a, b) => score(a) - score(b)),
  };
}
