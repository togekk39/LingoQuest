import { legacyProjectPlace } from './legacy-sydney.ts';
import { normalizeClockTimes, normalizeMinuteClocks } from './clock-times.ts';
import type { Answer, AnswerOutcome, PublicExercise } from './index.ts';
import { matchesIntroductionName, meetsIntroduction, readIntroduction } from './introduction.ts';

export interface MuseumReasonPair {
  recipient: string;
  activity: string;
  shared?: string;
  first: { id: string; text: string };
  second: { id: string; text: string };
}

export interface AnswerKey {
  museumReasons?: MuseumReasonPair[];
  acceptedAnswers: string[];
  clockHours?: number[];
  clockMinutes?: number[];
  projectEnglish?: true;
  timelineEnglish?: true;
  briefingEnglish?: true;
  lodgingEnglish?: true;
  lodgingFollowUp?: true;
  museumEnglish?: true;
  transportEnglish?: true;
  transportForms?: { bus?: 'replacement' | 'scheduled'; train?: true };
  messageFrames?: string[][][];
  messageDetails?: string[][][];
  answerIntent?: 'statement';
  correctOptionId?: string;
  introduction?: { greetingRequired: boolean; model: string };
  spelling?: { model: string; surname?: true };
  communicationOnly?: { answers: string[]; feedbackEs: string; writingOnly?: true };
  contextMismatch?: { answers: string[]; feedbackEs: string };
  ungradable?: { feedbackEs: string };
}

type GradedExercise = AnswerKey & Pick<PublicExercise, 'type' | 'options' | 'matchingPairs'>;

const negativeContractions: ReadonlyMap<string, string> = new Map([
  ["aren't", 'are not'],
  ["can't", 'cannot'],
  ["couldn't", 'could not'],
  ["didn't", 'did not'],
  ["doesn't", 'does not'],
  ["don't", 'do not'],
  ["hadn't", 'had not'],
  ["hasn't", 'has not'],
  ["haven't", 'have not'],
  ["isn't", 'is not'],
  ["mightn't", 'might not'],
  ["mustn't", 'must not'],
  ["needn't", 'need not'],
  ["shan't", 'shall not'],
  ["shouldn't", 'should not'],
  ["wasn't", 'was not'],
  ["weren't", 'were not'],
  ["won't", 'will not'],
  ["wouldn't", 'would not'],
]);

const perfectAdverbs = new Set(['already', 'always', 'ever', 'just', 'never', 'only', 'recently']);
const sharedBaseForms = new Set([
  'come',
  'cut',
  'hit',
  'hurt',
  'put',
  'read',
  'run',
  'set',
  'shut',
]);
const irregularParticiples = new Set([
  'been',
  'bought',
  'broken',
  'brought',
  'built',
  'caught',
  'chosen',
  'done',
  'driven',
  'eaten',
  'fallen',
  'felt',
  'flown',
  'forgotten',
  'found',
  'given',
  'gone',
  'got',
  'gotten',
  'grown',
  'had',
  'heard',
  'held',
  'kept',
  'known',
  'left',
  'lost',
  'made',
  'met',
  'paid',
  'said',
  'seen',
  'sent',
  'slept',
  'sold',
  'spoken',
  'spent',
  'stood',
  'taken',
  'taught',
  'thought',
  'told',
  'understood',
  'won',
  'worn',
  'written',
]);
const basesEndingInEd = new Set([
  'bleed',
  'breed',
  'embed',
  'feed',
  'heed',
  'need',
  'seed',
  'shed',
  'shred',
  'speed',
  'wed',
  'weed',
]);
const commonCopulaAdjectives = new Set(['closed', 'excited', 'interested', 'tired', 'worried']);
const perfectOnly = new Set([
  'arrived',
  'been',
  'happened',
  'occurred',
  'slept',
  'waited',
  'worked',
]);

export function normalizeAnswerText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑]/g, '-')
    .replace(/\s+([.!?,;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[¿¡]/, '')
    .replace(/[.!?]+$/, '')
    .replace(
      /(^|[.!?] )(hi|hello|hey|excuse me|good morning|good afternoon|good evening)[,.!?] +/g,
      '$1$2 ',
    )
    .replace(/(^|[.!?] )(yes|no), (?=(?:i|you|he|she|it|we|they) )/g, '$1$2 ')
    .replace(
      /(^|[.!?] )((?:if|when|before|after|unless|because|although|while|as soon as) [^,.!?]+), /g,
      '$1$2 ',
    )
    .replace(
      /(^|[.!?] )(please|usually|sometimes|today|tomorrow|yesterday|later|(?:right )?now|every day|last (?:night|week|year)|at (?:home|six|eight|noon)|in the kitchen), (?=\p{L})/gu,
      '$1$2 ',
    )
    .replace(/, please$/, ' please');
}

function expandWord(word: string, words: readonly string[], next: number): string[] {
  const bare = word.replace(/[,.!?;:]+$/, '');
  const negative = negativeContractions.get(bare);
  if (negative) return (negative + word.slice(bare.length)).split(' ');

  // Positive contractions need a following complement. / Las contracciones afirmativas necesitan un complemento después.
  if (!words[next] || !/^[\p{L}\d]/u.test(words[next])) return [word];
  const match =
    /^(i|you|he|she|it|we|they|there|that|what|where|when|why|who|how|could|might|must|should|would)('m|'re|'s|'ll|'ve|'d)$/.exec(
      word,
    );
  if (!match) return [word];
  const [, subject, ending] = match;
  const subjectPronoun = /^(?:i|you|he|she|it|we|they)$/.test(subject);
  const modal = /^(?:could|might|must|should|would)$/.test(subject);
  if (ending === "'m" && subject === 'i') return [subject, 'am'];
  if (ending === "'re" && /^(?:you|we|they|there|what|where|who|how)$/.test(subject))
    return [subject, 'are'];
  if (ending === "'ll" && !modal) return [subject, 'will'];

  let verbIndex = next;
  while (perfectAdverbs.has(words[verbIndex])) verbIndex++;
  const verb = words[verbIndex]?.match(/^([a-z]+)(?:[,.!?;:]|$)/)?.[1] ?? '';
  const following = words[verbIndex + 1] ?? '';
  const distinctParticiple =
    irregularParticiples.has(verb) || (verb.endsWith('ed') && !basesEndingInEd.has(verb));
  const participle = distinctParticiple || sharedBaseForms.has(verb);
  if (ending === "'ve" && (['i', 'you', 'we', 'they'].includes(subject) || modal) && participle)
    return [subject, 'have'];
  if (ending === "'d" && (subjectPronoun || subject === 'there' || subject === 'that')) {
    if (distinctParticiple || verb === 'better') return [subject, 'had'];
    return [subject, 'would'];
  }
  if (ending === "'s" && !/^(?:i|you|we|they)$/.test(subject) && !modal) {
    const objectFollows =
      /^(?:me|you|him|her|it|us|them|my|your|his|its|our|their|the|an?|this|that|these|those)\b/.test(
        following,
      );
    if (commonCopulaAdjectives.has(verb)) return [subject, 'is'];
    if (perfectOnly.has(verb) || (participle && objectFollows)) return [subject, 'has'];
    if (!participle || /^(?:by|of)\b/.test(following)) return [subject, 'is'];
  }
  return [word];
}

function expanded(value: string): string {
  const words = value.split(' ');
  return words.flatMap((word, position) => expandWord(word, words, position + 1)).join(' ');
}

export function equivalentAnswerText(answer: string, model: string): boolean {
  const actual = normalizeAnswerText(answer);
  const expected = normalizeAnswerText(model);
  return !!actual && (actual === expected || expanded(actual) === expanded(expected));
}

type Equivalence = Pick<
  AnswerKey,
  | 'clockHours'
  | 'clockMinutes'
  | 'projectEnglish'
  | 'timelineEnglish'
  | 'briefingEnglish'
  | 'lodgingEnglish'
  | 'lodgingFollowUp'
  | 'museumEnglish'
  | 'museumReasons'
  | 'transportEnglish'
  | 'transportForms'
  | 'messageFrames'
  | 'messageDetails'
> &
  Partial<Pick<AnswerKey, 'acceptedAnswers' | 'communicationOnly'>>;

// Only the authored models define question positions, never the learner's text.
// Solo los modelos del curso definen dónde van las preguntas, nunca el texto del estudiante.
export function hasMixedLodgingIntent(exercise: Equivalence) {
  return !!(
    exercise.lodgingEnglish &&
    (exercise.lodgingFollowUp ||
      exercise.acceptedAnswers?.some((s) => s.includes('?') && s.includes('.')))
  );
}

// Opt in per notice. Keep vehicle, tense and agreement distinct.
// Cada aviso habilita sus variantes. Se conservan vehículo, tiempo y concordancia.
function serviceForms(forms: AnswerKey['transportForms'], key: string) {
  if (!forms) return key;
  if (forms.bus === 'replacement')
    key = key.replace(/\bthe (?:next )?replacement bus\b/g, 'the bus');
  if (forms.bus) key = key.replace(/\bthe next bus\b/g, 'the bus');
  if (forms.train) key = key.replace(/\bthe next train\b/g, 'the train');
  return key.replace(/\b(bus|train) (will )?depart(s?)\b/g, '$1 $2leave$3');
}

// Normalize only defining clauses after a licensed antecedent. Commas around extra information survive.
// Normaliza solo las especificativas tras un antecedente válido. Se conservan las comas del inciso.
function museumPhrase(key: string) {
  if (/^frame:|[<>]/.test(key)) return '';
  const phrase = key
    .replace(/\b(artists?|visitors?|people|musicians?|students?|guides?) who\b/g, '$1 that')
    .replace(
      /\b(exhibits?|exhibitions?|workshops?|galler(?:y|ies)|museums?|place|activity|one|park|podcast) which\b/g,
      '$1 that',
    )
    .replace(/\b(?:photo(?:graphy|graphic)?|picture) (?:exhibit|exhibition)\b/g, 'photo exhibit')
    .replace(/\bexhibition\b/g, 'exhibit')
    .replace(/\b(?:old|historical|historic) (?:photographs|photos|pictures)\b/g, 'old photos')
    .replace(/\bdaily life\b/g, 'everyday life')
    .replace(/\bwooden sculptures\b/g, 'wood sculptures')
    .replace(/\binteractive workshop\b/g, 'workshop')
    .replace(/\bi would (recommend|prefer)\b/g, 'i $1')
    .replace(/\b(you|we) (should|could) try(?= the |$)/g, '$1 $2 visit')
    .replace(/\bwill be back\b/g, 'will return')
    .replace(/\b(?:could|can) you (?:please )?tell me what you like\b/g, 'what do you like')
    .replace(/\b(nina|alex|sam|luz), (?=what|could|do|i |you |that |we )/g, '$1 ')
    .replace(/^(for (?:nina|alex|sam|luz)), /, '$1 ')
    .replace(/^(nina|alex|sam|luz),$/, '$1')
    .replace(/, (nina|alex|sam|luz)$/, ' $1')
    .replace(/, (but|and)(?= |$)/g, ' $1')
    .replace(/\bhowever,(?= |$)/g, 'however')
    .replace(/[.;] however(?= |$)/g, ' but')
    .replace(/[.!] (?=[a-z])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Bind the recipient before comparing the entire recommendation, including its reasons.
  // Identifica al destinatario antes de comparar la recomendación completa con sus motivos.
  const lead =
    /^(for )?(nina|alex|luz|sam) ((?:i recommend(?: (?:to )?visit(?:ing)?)?|you (?:could|should) visit) the (?:photo exhibit|sculpture gallery|gallery|exhibit|workshop|museum))(?= because |$)/.exec(
      phrase,
    );
  if (!lead) return phrase;
  const [, preposition, name, recommendation] = lead;
  const reason = phrase.slice(lead[0].length);
  const subject = name === 'alex' || name === 'sam' ? 'he' : 'she';
  const addressed = preposition
    ? reason
    : reason
        .replace(/\byou can\b/g, subject + ' can')
        .replace(/\byou (like|prefer)\b/g, subject + ' $1s');
  return recommendation + ' for ' + name + addressed;
}

// Only the two reviewed facts after "because" can trade places. The full frame still has to match.
// Solo los dos hechos revisados tras «because» pueden intercambiarse. Se valida el mensaje completo.
function museumReasons(key: string, pairs?: MuseumReasonPair[]) {
  if (!pairs) return key;
  const split = key.indexOf(' because ');
  if (split < 0) return key;
  const lead = key.slice(0, split);
  const tail = key.slice(split + ' because '.length);
  for (const { recipient, activity, first, second, shared } of pairs) {
    if (first.id === second.id) continue;
    const place = activity.toLowerCase();
    const audience = recipient.toLowerCase();
    const addressed =
      lead.endsWith(place + ' for ' + audience) ||
      lead.endsWith(place + ' is worth visiting for ' + audience);
    if (!addressed && !(audience === 'students' && lead.endsWith(' to the ' + place))) continue;
    const prefix = shared ? shared + ' ' : '';
    const canonical = prefix + first.text + ' and ' + second.text;
    const variants = [prefix + second.text + ' and ' + first.text];
    if (shared) {
      variants.push(
        prefix + first.text + ' and ' + prefix + second.text,
        prefix + second.text + ' and ' + prefix + first.text,
      );
    }
    for (const variant of variants) {
      if (tail === variant || tail.startsWith(variant + ' we '))
        return lead + ' because ' + canonical + tail.slice(variant.length);
    }
  }
  return key;
}

const briefingMinutes = [570, 600, 780, 840, 900, 960];
function mixedIntent(exercise: Equivalence) {
  return (
    !!exercise.projectEnglish ||
    !!exercise.timelineEnglish ||
    hasMixedLodgingIntent(exercise) ||
    !!(exercise.briefingEnglish && exercise.acceptedAnswers?.some((s) => s.includes('?')))
  );
}

// Keep condition polarity, recipients, action order and question boundaries in the key.
// Conserva la polaridad, los destinatarios, la secuencia y los límites de cada pregunta.
function briefingPhrase(key: string) {
  return key
    .replace(/[.,!;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(
      /\bplease (?=(?:tell|ask|remind|meet|use|show|bring|do not|wait|check|join|go|enter)\b)/g,
      '',
    )
    .replace(/\bmeet up at\b/g, 'meet at')
    .replace(/\bmeeting point\b/g, 'gathering point')
    .replace(/\bthe shaded north gate\b/g, 'the north gate')
    .replace(/\bthe main entry\b/g, 'the main entrance')
    .replace(/\bevent pass\b/g, 'pass')
    .replace(/\bneed to use the ramp\b/g, 'need the ramp')
    .replace(/\bafterwards\b/g, 'afterward')
    .replace(
      /\b(?:visitors|people) who (do not )?need the ramp (?:should |must )?use the (north gate|main entrance)\b/g,
      'people who $1need the ramp should use the $2',
    )
    .replace(/\broom (4|7)\b/g, (_, n: string) => 'room ' + (n === '4' ? 'four' : 'seven'));
}

export function exercisePhraseKey(exercise: Equivalence, text: string) {
  const timed = exercise.briefingEnglish
    ? normalizeMinuteClocks(text.replace(/\bis still (?!at\b)/gi, 'is still at '), briefingMinutes)
    : exercise.clockMinutes
      ? normalizeMinuteClocks(text, exercise.clockMinutes)
      : exercise.clockHours
        ? normalizeClockTimes(text, exercise.clockHours)
        : text;
  // A question mark may end only the reviewed question slot of a mixed message.
  // El signo de interrogación solo puede cerrar la pregunta revisada del mensaje mixto.
  // A paragraph ends a claim just as a full stop does. Preserve line wrapping within it.
  // Un párrafo cierra un dato igual que un punto. Se permiten saltos de línea internos.
  const normalize = (part: string) => {
    const bounded =
      exercise.projectEnglish && exercise.messageDetails
        ? part
            .trim()
            .replace(/\r\n?|\u2028/g, '\n')
            .replace(/\n(?:[^\S\n]*\n)+|\u2029/g, '. ')
        : part;
    return expanded(normalizeAnswerText(bounded));
  };
  const mixed = mixedIntent(exercise);
  let key = !timed
    ? ''
    : mixed
      ? timed
          .normalize('NFKC')
          .replace(/¿\s*(?=(?:could|would|is there|when will)\b)/gi, '')
          .split(/\?+/)
          .map(normalize)
          .join(' ? ')
          .trim()
      : normalize(timed);
  if (exercise.projectEnglish) {
    key = key
      .replace(/\bharbour ferry\b/g, 'harbor ferry')
      // Retain sentence breaks until the entire fact, including its qualifiers, has matched.
      // Conserva los límites entre oraciones hasta verificar el dato y sus modificadores.
      .replace(/[.!;]+/g, exercise.messageDetails ? ' . ' : ' ')
      .replace(/,+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b(could|can|may) (i|we|you) please /g, '$1 $2 ')
      .replace(/\b(sam|eva|haru|luz)'ll /g, '$1 will ')
      .replace(/\bcan not\b/g, 'cannot');
    return exercise.messageDetails ? key : legacyProjectPlace(key, exercise.messageFrames);
  }
  if (exercise.timelineEnglish)
    return key
      .replace(/[.,!;]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b(noah|ana|ben|the camera)'s (?=been |had )/g, '$1 has ')
      .replace(
        /\bjust to (?:make sure(?: i understood)?|check) (?=should |could |if |on (?:mon|tues|wednes|thurs|fri|satur|sun)day (?:morning )?(?:should|could) )/g,
        '',
      )
      .replace(/\bcould you please confirm\b/g, 'could you confirm')
      .replace(/\bplease (?=bring |check in |call )/g, '')
      .replace(
        /\b([1-4]) (?=days?\b)/g,
        (_, n: string) => ['', 'one', 'two', 'three', 'four'][Number(n)] + ' ',
      );
  if (exercise.briefingEnglish) return briefingPhrase(key);
  if (exercise.lodgingFollowUp)
    key = key
      .replace(
        /\b(?:we(?: have|'ve) not received the receipt|the receipt has not arrived)(?: yet)?\b/g,
        'the receipt is still pending',
      )
      .replace(/\bwe are still waiting for the receipt\b/g, 'the receipt is still pending')
      .replace(/\bthe receipt is pending\b/g, 'the receipt is still pending')
      .replace(
        /\bfor one night (?:with no extra fee|at no extra cost)\b/g,
        'for one night at the original price',
      )
      .replace(
        /\b(?:at the original price|at the same price|with no extra fee|at no extra cost) for one night\b/g,
        'for one night at the original price',
      );
  if (exercise.lodgingEnglish)
    return key
      .replace(mixed ? /[.!,]+(?= |$)/g : /[.!?,]+(?= |$)/g, '')
      .replace(/\bunpacking my (?:bags|luggage)\b/g, 'unpacking')
      .replace(/\b(could (?:you|we)|would it be possible to) please /g, '$1 ')
      .replace(/\b2 (nights|guests|people)\b/g, 'two $1')
      .replace(/\bat the same price\b/g, 'at the original price')
      .replace(
        /\bfor two nights (?:with no extra fee|at no extra cost|without an extra fee)\b/g,
        'for two nights at the original price',
      )
      .replace(
        /\b(at the original price|with no extra fee|at no extra cost|without an extra fee) for (two|both) nights\b/g,
        'for two nights at the original price',
      )
      .replace(
        /\bfor both nights (with no extra fee|at no extra cost|without an extra fee|at the original price)\b/g,
        'for two nights at the original price',
      )
      .replace(/\b(a|the) (?:ceiling )?leak\b/g, '$1 leak')
      .replace(/\s+/g, ' ');
  if (exercise.museumEnglish)
    return museumReasons(museumPhrase(key.replace(/,(?=[a-z])/g, ', ')), exercise.museumReasons);
  if (!exercise.transportEnglish) return key;
  return serviceForms(exercise.transportForms, key)
    .replace(/\b(?:underground|subway)\b/g, 'tube')
    .replace(
      /^((?:hi|hello|good morning),? )(?=the (?:tube|service|train service) is suspended\b)/,
      '',
    )
    .replace(/[.!] (?:thank you|thanks)[.!]?$/, '')
    .replace(/\b(?:can|could) you please confirm\b/g, 'could you confirm')
    .replace(/\belevator\b/g, 'lift')
    .replace(/\bschedule\b/g, 'timetable')
    .replace(/\b(?:downtown|city center)\b/g, 'city centre')
    .replace(/\bround[ -]trip ticket\b/g, 'return ticket')
    .replace(/\bin (?:the )?line\b/g, 'in the queue')
    .replace(
      /\b(exit|platform) (one|two|three|four|five|six)\b/g,
      (_, place, n) => place + ' ' + ['', 'one', 'two', 'three', 'four', 'five', 'six'].indexOf(n),
    )
    .replace(/\b(could|can) you please tell me\b/g, '$1 you tell me')
    .replace(/\b(as far as i know|if i understand correctly|so|thanks|hi robin), /g, '$1 ')
    .replace(/([ap]\.m)\./g, '$1')
    .replace(/[.,!]+(?= |$)/g, '')
    .replace(/ +/g, ' ');
}

// Reuse normalized authored phrases only within this comparison, never across submissions.
// Se reutilizan las frases normalizadas solo en esta comparación, nunca entre respuestas.
export function createPhraseNormalizer(exercise: Equivalence) {
  if (!exercise.messageDetails && !(exercise.projectEnglish && exercise.messageFrames))
    return (phrase: string) => exercisePhraseKey(exercise, phrase);
  const phrases = new Map<string, string>();
  return (phrase: string) => {
    const prior = phrases.get(phrase);
    if (prior !== undefined) return prior;
    const normalized = exercisePhraseKey(exercise, phrase);
    phrases.set(phrase, normalized);
    return normalized;
  };
}
function comparisonKeys(exercise: Equivalence) {
  const normalize = createPhraseNormalizer(exercise);
  return (text: string) => answerKey(exercise, text, normalize);
}

// Match a complete sequence of clauses in one frame. Alternatives cannot cross branches.
// Compara una secuencia completa de cláusulas. Las alternativas no se mezclan entre rutas.
export function exerciseAnswerKey(exercise: Equivalence, text: string) {
  return comparisonKeys(exercise)(text);
}
function answerKey(exercise: Equivalence, text: string, normalize: (phrase: string) => string) {
  const key = normalize(text);
  const mixed = mixedIntent(exercise);
  const frames =
    exercise.messageFrames ??
    (mixed
      ? [...(exercise.acceptedAnswers ?? []), ...(exercise.communicationOnly?.answers ?? [])].map(
          (s) => [[s]],
        )
      : undefined);
  if (!key || !frames) return key;
  return (
    matchMessageFrame(key, frames, normalize, mixed, exercise.messageDetails) ||
    (exercise.projectEnglish ||
    exercise.timelineEnglish ||
    exercise.lodgingEnglish ||
    exercise.briefingEnglish
      ? 'text:' + key
      : exercise.museumEnglish
        ? key
        : '')
  );
}

function optionalPlaces(slot?: string[]) {
  return slot?.[0] === '' &&
    slot.length > 1 &&
    slot.slice(1).every((p) => /^(at|from|in|on) /i.test(p))
    ? slot.slice(1)
    : undefined;
}

// An adjacent optional place can also follow the subject or precede a final time.
// El lugar opcional contiguo también puede seguir al sujeto o preceder a la hora final.
function locatedPhrases(phrase: string, places: string[]) {
  const variants = [phrase];
  const positions = [phrase.search(/ (?:at \w+$|until\b|yet$)/)];
  if (!/^(?:at \w+ )?there /.test(phrase))
    positions.push(phrase.search(/ (?:is|has|remains|may|might|could) /));
  for (const place of places) {
    if (!place) continue;
    variants.push(phrase + ' ' + place, place + ' ' + phrase);
    for (const at of positions) {
      if (at > 0) variants.push(phrase.slice(0, at) + ' ' + place + phrase.slice(at));
    }
  }
  return variants;
}

// A single empty slot is a boundary only for authors opting into complete details.
// Un segmento vacío marca un límite solo cuando se admiten detalles completos.
// Each detail consumes its own qualifiers and cannot recursively add more details.
// Cada detalle consume sus propios modificadores y no admite anidamiento.
export function matchMessageFrame(
  key: string,
  frames: string[][][],
  norm: (phrase: string) => string,
  optionalQuestions = false,
  details?: string[][][],
) {
  function consume(frame: string[][], remaining: Set<string>) {
    for (let i = 0; i < frame.length; i++) {
      const alternatives = frame[i];
      const placeSlot = details ? optionalPlaces(frame[i + 1]) : undefined;
      if (placeSlot) i++;
      // Generate a placement only for phrases present in this answer. The full fact must still match.
      // Solo se generan posiciones de los lugares presentes. Todavía debe coincidir el dato completo.
      const places = placeSlot?.map(norm).filter((place) => key.includes(place));

      const next = new Set<string>();
      for (const phrase of alternatives) {
        if (phrase === '') {
          for (const rest of remaining) next.add(rest);
          continue;
        }
        const part = norm(phrase);
        // Only a reporting verb introducing an authored statement can drop “that”.
        // Solo se puede omitir «that» tras un verbo que introduce un enunciado previsto.
        if (phrase.endsWith(' that') && /\b(?:says|confirms) that$/i.test(phrase)) {
          const prefix = norm(phrase.slice(0, -5)) + ' ';
          for (const rest of remaining)
            if (
              rest.startsWith(prefix) &&
              frame[i + 1]?.every((clause) => /^[A-Z].*\.$/.test(clause))
            )
              next.add(rest.slice(prefix.length));
        }
        for (const rest of remaining) {
          if (optionalQuestions && part.includes(' ?')) {
            // Only the authored question boundary may omit a question mark.
            // Solo se puede omitir el signo en el límite de una pregunta prevista.
            const words = rest.split(' ');
            let at = 0;
            const matched = part.split(' ').every((word) => {
              if (words[at] !== word) return word === '?';
              at++;
              return true;
            });
            if (matched) next.add(words.slice(at).join(' '));
          } else if (places?.length) {
            if (
              rest !== part &&
              !rest.startsWith(part.split(' ', 1)[0] + ' ') &&
              !places.some((place) => place && rest.startsWith(place + ' '))
            )
              continue;
            for (const variant of locatedPhrases(part, places)) {
              if (rest === variant) next.add('');
              else if (rest.startsWith(variant + ' ')) next.add(rest.slice(variant.length + 1));
            }
          } else if (rest === part) next.add('');
          else if (rest.startsWith(part + ' ')) next.add(rest.slice(part.length + 1));
        }
      }
      remaining = next;
      if (!remaining.size) break;
    }
    return remaining;
  }

  function matches(frame: string[][]) {
    const initial = new Set([key]);
    if (!details?.length) return consume(frame, initial).has('');

    // Carry the used kinds across all boundaries. Each detail adds one bit, so a
    // numeric pass visits every predecessor first. The pack limits this to eight kinds.
    // Conserva los tipos usados en todos los límites. Cada dato agrega un bit, así que
    // el orden numérico visita primero los predecesores. El paquete admite hasta ocho tipos.
    const paths = new Map<number, Set<string>>([[0, initial]]);
    const complete = (fact: string[][], suffixes: Set<string>) => {
      const next = new Set<string>();
      const add = (remaining: Set<string>) => {
        for (const rest of remaining) next.add(rest.replace(/^\. ?/, ''));
      };
      add(consume(fact, suffixes));
      // A fronted place can precede the attribution. Consume it only once in this fact.
      // El lugar inicial puede preceder a la fuente. Se consume solo una vez en este dato.
      const places = fact.length === 3 && fact[0][0] === '' && optionalPlaces(fact[2]);
      if (places) {
        const afterPlace = new Set<string>();
        for (const place of places) {
          const prefix = norm(place) + ' ';
          for (const rest of suffixes) {
            if (rest.startsWith(prefix)) afterPlace.add(rest.slice(prefix.length));
          }
        }
        if (afterPlace.size) add(consume([fact[0].slice(1), fact[1]], afterPlace));
      }
      return next;
    };
    let start = 0;
    for (let end = 0; end <= frame.length; end++) {
      if (end < frame.length && !(frame[end].length === 1 && frame[end][0] === '')) continue;
      if (end > start) {
        const fact = frame.slice(start, end);
        for (const [used, suffixes] of paths) {
          const next = complete(fact, suffixes);
          if (next.size) paths.set(used, next);
          else paths.delete(used);
        }
        if (!paths.size) return false;
      }
      if (end === frame.length) break;
      start = end + 1;
      for (let used = 0; used < 1 << details.length; used++) {
        const suffixes = paths.get(used);
        if (!suffixes || (suffixes.size === 1 && suffixes.has(''))) continue;
        for (const [index, detail] of details.entries()) {
          const bit = 1 << index;
          if (used & bit) continue;
          const rest = complete(detail, suffixes);
          if (!rest.size) continue;
          const pending = paths.get(used | bit);
          if (pending) for (const suffix of rest) pending.add(suffix);
          else paths.set(used | bit, rest);
        }
      }
    }
    return Array.from(paths.values()).some((suffixes) => suffixes.has(''));
  }
  for (const [index, frame] of frames.entries()) {
    if (matches(frame)) return 'frame:' + index;
  }
  return '';
}

export function equivalentExerciseAnswer(exercise: Equivalence, answer: string, model: string) {
  const keyOf = comparisonKeys(exercise);
  const key = keyOf(answer);
  return !!key && key === keyOf(model);
}

export function spellingModel(name: string) {
  return (
    name
      .normalize('NFC')
      .match(/\p{L}\p{M}*/gu)
      ?.join(' – ') ?? ''
  );
}

function comparableSpelling(value: string) {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}]/gu, '');
}

function surnameSpelling(response: string, name: string) {
  const normalize = (text: string) =>
    text
      .normalize('NFC')
      .toLowerCase()
      .trim()
      .replace(/[’‘ʼ]/g, "'")
      .replace(/[‐‑]/g, '-')
      .replace(/\s+/g, ' ');
  const written = normalize(response),
    expected = normalize(name);
  if (written === expected) return true;
  if (!/^[\p{L}\p{M}\s.,'–-]+$/u.test(written)) return false;
  const pronounced = written
    .replace(/\bn with a tilde\b/g, 'ñ')
    .replace(/\b(zed|zee)\b/g, 'z')
    .replace(/\b([aeiou])(?:[ ,.-]+)accent mark\b/g, (_, letter: string) =>
      (letter + '\u0301').normalize('NFC'),
    )
    .replace(/\bhyphen\b/g, '~')
    .replace(/\bapostrophe\b/g, "'")
    .replace(/\bspace\b/g, '_');
  // Repeated interletter dashes are separators. A lone dash names a hyphen.
  // Las rayas entre todas las letras separan. Una sola indica un guion.
  const separated =
    (pronounced.match(/-/g)?.length ?? 0) > 1 &&
    !/(?:^[-]|[-]$|[-]{2}| -|-[ ])/u.test(pronounced) &&
    pronounced.split(/\s+/).every((part) => part.split('-').every((x) => /^\p{L}\p{M}*$/u.test(x)));
  const tokens = pronounced
    .replace(/-/g, separated ? ' ' : ' ~ ')
    .replace(/([~_'])/g, ' $1 ')
    .trim()
    .split(/[\s,.–]+/);
  if (!tokens.every((t) => /^(?:\p{L}\p{M}*|[~_'])$/u.test(t))) return false;
  const spelled = tokens.join('');
  let target = expected
    .replace(/-/g, '~')
    .replace(/ /g, '_')
    .replace(/[~_']/g, (s) => (spelled.includes(s) ? s : ''));
  if (!spelled.normalize('NFD').includes('\u0301'))
    target = target
      .normalize('NFD')
      .replace(/\u0301/g, '')
      .normalize('NFC');
  return spelled === target;
}

export function judgeAnswer(
  exercise: GradedExercise,
  answer: Answer,
  playerName?: string,
): AnswerOutcome {
  if (exercise.ungradable) return 'ungradable';
  if (exercise.spelling) {
    if (!playerName) return 'ungradable';
    const response = answer.text?.trim();
    if (exercise.spelling.surname)
      return response && surnameSpelling(response, playerName) ? 'target' : 'incorrect';
    return response &&
      /^[\p{L}\p{M}\s.,'’‘ʼ·・\/\-‐‑–]+$/u.test(response) &&
      comparableSpelling(response) === comparableSpelling(playerName)
      ? 'target'
      : 'incorrect';
  }
  if (exercise.introduction) {
    if (answer.text === undefined) return 'incorrect';
    const response = readIntroduction(answer.text, false, playerName);
    if (playerName && response.name && !matchesIntroductionName(response.name, playerName))
      return 'incorrect';
    if (meetsIntroduction(response, exercise.introduction.greetingRequired)) return 'target';
    return response.form === 'alternative' &&
      (response.greeting || !exercise.introduction.greetingRequired) &&
      exercise.communicationOnly
      ? 'communication_only'
      : 'incorrect';
  }
  if (exercise.type === 'matching') {
    const pairs = exercise.matchingPairs ?? [];
    const matches = answer.matches;
    if (!pairs.length) return 'ungradable';
    return matches &&
      Object.keys(matches).length === pairs.length &&
      pairs.every((pair) => Object.hasOwn(matches, pair.id) && matches[pair.id] === pair.id)
      ? 'target'
      : 'incorrect';
  }
  if (exercise.options || ['single_choice', 'meaning'].includes(exercise.type)) {
    const correct = exercise.correctOptionId;
    if (!correct || !exercise.options?.some((option) => option.id === correct)) return 'ungradable';
    return answer.optionId === correct ? 'target' : 'incorrect';
  }
  if (!exercise.acceptedAnswers.length) return 'ungradable';
  const response =
    answer.text ?? (exercise.type === 'reorder' ? answer.tokens?.join(' ') : undefined);
  if (!response) return 'incorrect';
  if (exercise.answerIntent === 'statement' && /[?¿]/.test(response.normalize('NFKC')))
    return 'ungradable';
  const mixed = mixedIntent(exercise);
  const normalized = mixed ? response.normalize('NFKC') : response;
  if (mixed && /¿(?!\s*(?:could|would|is there|when will)\b)/i.test(normalized))
    return 'ungradable';
  const keyOf = comparisonKeys(exercise);
  const submitted = keyOf(response);
  const matches = (model: string) => !!submitted && submitted === keyOf(model);
  if (exercise.acceptedAnswers.some(matches)) return 'target';
  if (exercise.communicationOnly?.answers.some(matches)) return 'communication_only';
  // A misplaced mark can explain a mismatch, but removing it cannot earn credit.
  // Un signo fuera de lugar puede explicar una diferencia, pero quitarlo no otorga crédito.
  if (
    mixed &&
    normalized.includes('?') &&
    exerciseAnswerKey(exercise, normalized.replaceAll('?', ' ')).startsWith('frame:')
  )
    return 'ungradable';
  if (exercise.museumEnglish && exercise.communicationOnly) {
    // A modal alternative can communicate a recommendation without demonstrating the target.
    // Un modal puede comunicar una recomendación sin demostrar la estructura solicitada.
    const key = exerciseAnswerKey(exercise, response);
    if (
      /^you should visit /.test(key) &&
      exercise.communicationOnly.answers.some(
        (model) => exerciseAnswerKey(exercise, model) === key.replace(/^you should /, 'you could '),
      )
    )
      return 'communication_only';
  }
  if (
    exercise.contextMismatch?.answers.some((model) =>
      equivalentExerciseAnswer(exercise, response, model),
    )
  )
    return 'context_mismatch';
  return 'incorrect';
}
