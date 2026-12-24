import type { LearningError } from './index.ts';

const greetingStart =
  /^(?:(?:hi|hello|hey)(?: there)?|good (?:morning|afternoon|evening))(?=$|[ ,.!?])/i;
const namePart = /^(?:(?:\p{L}\p{M}*\.)+\p{L}?|\p{L}\p{M}*(?:['·・-]?\p{L}\p{M}*)*)$/u;
const nameParticle =
  /^(?:al|ap|bin|bint|da|dal|das|de|del|della|den|der|di|do|dos|du|el|ibn|la|le|van|von|y)$/u;
const predicateStart = /^(?:not|a|an|the|at|in|on|with|from|very)$/iu;
const numberWord =
  /^(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)$/i;
const statusWord =
  /^(?:late|early|fine|good|well|okay|ok|here|ready|tired|sorry|glad|hungry|thirsty|lost|sick|busy|happy|sad|excited|cold|hot|warm|sleepy|angry|afraid|scared|bored|nervous|worried|surprised|confused|upset|great|new|alone|married|single|tall|short|young|old|available)$/i;
const activity =
  /^(?:going|doing|being|feeling|eating|drinking|learning|speaking|studying|working|waiting|looking|playing|walking|reading|writing|listening|traveling|travelling|visiting|staying|living|trying|getting|wearing|watching|coming|taking|making|having|sleeping|swimming|dancing|singing|cooking|driving|jumping|talking|shopping|helping)(?: |$)/i;
const predicatePhrase =
  /^(?:running (?:late|early|behind)|(?:able|unable|about|supposed|willing) to|(?:first|second|third|last|next) (?:in|on|at))(?: |$)/iu;
const embeddedClause = /^(?:i|you|he|she|it|we|they|my|your) (?:am|is|are|was|were|name)(?: |$)/iu;

function normalizeSpelling(value: string) {
  return value
    .normalize('NFKC')
    .replace(/[’‘ʼ]/g, "'")
    .replace(/[‐‑]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasNameSpelling(value: string | undefined) {
  return !!value && value.length <= 120 && value.split(' ').every((part) => namePart.test(part));
}

// Recognize descriptions before inferring a name, regardless of capitalization.
// Reconoce las descripciones antes de deducir un nombre, sin distinguir mayúsculas.
export function introductionDescription(value: string, explicitName = false) {
  const phrase = value.replace(
    /^(?:(?:almost|about|nearly|just|already|still|very|really|so|pretty|quite|not) )+/i,
    '',
  );
  const words = phrase.split(/[ -]+/);
  if (
    /(?:^|[ -])(?:years?|months?)(?:[ -]|$)/i.test(phrase) ||
    /^\d+$/.test(phrase) ||
    (numberWord.test(words[0]) &&
      words.slice(1).every((word) => numberWord.test(word) || /^and$/i.test(word)))
  )
    return 'age';
  // "My name is Happy" declares a name. "I am happy" and "happy today" describe a state.
  // "My name is Happy" declara un nombre. "I am happy" y "happy today" describen un estado.
  if (explicitName && namePart.test(value)) return;
  if (
    statusWord.test(words[0]) &&
    (words.length === 1 ||
      /^(?:now|today|tonight|this|at|to|for|with|about|and|in|right|here|again)$/i.test(words[1]))
  )
    return 'state';
  if (activity.test(phrase) || predicatePhrase.test(phrase) || /^running$/i.test(phrase))
    return 'activity';
}

function looksLikeBareName(value: string, writtenGreeting: boolean) {
  const words = value.split(' ');
  // A typed greeting supplies context even for lowercase names and surnames ending in -ing.
  // Un saludo escrito da contexto incluso con nombres en minúsculas y apellidos terminados en -ing.
  if (writtenGreeting)
    return words.every(
      (word) =>
        !predicateStart.test(word) &&
        !/^(?:i|am|is|are|my|name|you|your|still|so|pretty|really|just|today|now|to|for|and)$/i.test(
          word,
        ),
    );
  const namedWord = (word: string) => /[\p{Lu}\p{Lt}]/u.test(word) || !/\p{Ll}/u.test(word);
  return words.some(namedWord) && words.every((word) => namedWord(word) || nameParticle.test(word));
}

function looksLikeNamedPerson(name: string, explicitName: boolean, writtenGreeting = false) {
  const words = name.split(' ');
  return (
    !predicateStart.test(words[0]) &&
    !embeddedClause.test(name) &&
    !words.slice(1).some((word) => /^and$/i.test(word)) &&
    !words.slice(1, -1).some((word) => /^or$/i.test(word)) &&
    (explicitName || looksLikeBareName(name, writtenGreeting))
  );
}

export function readIntroduction(value: string, spoken = false, confirmedName?: string) {
  const text = normalizeSpelling(value);
  const greeting = text.match(greetingStart)?.[0];
  let body = (greeting ? text.slice(greeting.length).replace(/^[ ,.!?]+/, '') : text)
    .replace(/[.!?]+$/, '')
    .trim();
  if (greeting) body = body.replace(/^sam[,! ]+(?=(?:i |i'm |im |my name|you can))/i, '');
  if (spoken) body = body.replace(/^im\b/i, "i'm").replace(/^my names\b/i, "my name's");

  const target = body.match(/^(i am|i'm|my name is|my name's)(?: |$)(.*)$/i);
  const namedAlternative = body.match(/^(?:you can call me|i am called|i'm called) (.+)$/i);
  const alternative = namedAlternative ?? (!target ? body.match(/^(.+) here$/i) : null);
  const candidate = alternative?.[1] ?? target?.[2];
  const explicitName = !!namedAlternative || !!target?.[1].toLowerCase().startsWith('my name');
  const name = hasNameSpelling(candidate) ? candidate : candidate?.replace(/\.+$/, '');
  const confirmed = !!(
    name &&
    confirmedName &&
    matchesIntroductionName(name, confirmedName, spoken)
  );
  const description = name && !confirmed ? introductionDescription(name, explicitName) : undefined;
  const recognizedName =
    !!name &&
    !description &&
    hasNameSpelling(name) &&
    (confirmed || looksLikeNamedPerson(name, explicitName, !!greeting && !spoken && !!target));
  const form = recognizedName ? (alternative ? 'alternative' : 'target') : undefined;
  return {
    greeting: !!greeting,
    form,
    name: form ? name : undefined,
    pattern: form === 'target' ? (explicitName ? 'name-is' : 'i-am') : undefined,
    startsTarget: !!target,
    description,
    error:
      form || description
        ? undefined
        : introductionError(body, confirmedName, spoken, !!greeting && !spoken),
  };
}

function introductionError(
  body: string,
  confirmedName: string | undefined,
  spoken: boolean,
  writtenGreeting: boolean,
): LearningError | undefined {
  const candidates: [LearningError, RegExp][] = [
    ['word_order', /^am i (.+)$/i],
    ['be_agreement', /^(?:i (?:is|are)|my name (?:am|are)) (.+)$/i],
    ['subject_omission', /^(?:am|is) (.+)$/i],
    ['be_omission', /^(?:i|my name) (.+)$/i],
    ['word_order', /^(?:i (.+) am|my name (.+) is|(.+) i am|(.+) my name is)$/i],
  ];
  return candidates.find(([, pattern]) =>
    body
      .match(pattern)
      ?.slice(1)
      .some(
        (part) =>
          hasNameSpelling(part) &&
          ((confirmedName && matchesIntroductionName(part, confirmedName, spoken)) ||
            (!introductionDescription(part) && looksLikeNamedPerson(part, false, writtenGreeting))),
      ),
  )?.[0];
}

export function meetsIntroduction(
  response: ReturnType<typeof readIntroduction>,
  greetingRequired: boolean,
) {
  return response.form === 'target' && (response.greeting || !greetingRequired);
}

export function playerIntroductionName(value: string | undefined) {
  const name = value?.normalize('NFKC').trim().replace(/\s+/g, ' ');
  return name?.toLowerCase() !== 'explorador' && hasNameSpelling(normalizeSpelling(name ?? ''))
    ? name
    : undefined;
}

export function matchesIntroductionName(actual: string, expected: string, spoken = false) {
  function key(name: string) {
    const normalized = name
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[’‘ʼ]/g, "'")
      .replace(/[‐‑]/g, '-')
      .replace(
        /(^| )((?:\p{L}\p{M}*\.)+\p{L}?\p{M}*)(?= |$)/gu,
        (_match, space, initials) => space + initials.replace(/\./g, ' ').trim(),
      )
      .trim()
      .replace(/\s+/g, ' ');
    const letters = normalized.normalize('NFD');
    return spoken
      ? letters.replace(/[\p{M} '-]/gu, '')
      : letters.replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '');
  }
  return key(actual) === key(expected);
}
