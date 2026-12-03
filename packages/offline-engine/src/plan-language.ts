import type { LearningError } from '@lingoquest/contracts';
import type { PlanScenarioDefinition } from '@lingoquest/course-pack';

export const normalizePlanText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b([ap])\s*\.?\s*m\.?(?![a-z])/g, '$1m')
    .replace(/\s+/g, ' ')
    .trim();

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
];
const minuteWords = { fifteen: 15, thirty: 30, 'forty-five': 45 } as const;
const clock = `(noon|midnight|${words.join('|')}|[0-9]{1,2})(?::([0-9]{2})| (fifteen|thirty|forty-five))?(?: ?(am|pm|in the morning|in the afternoon|in the evening))?\\b`;
const day =
  '(tomorrow|today|yesterday|next week|(?:this |next )?(?:saturday|sunday|monday|tuesday|wednesday|thursday|friday))\\b';
const be = 'am|is|are';
const subject = '[a-z]+';
const base =
  'meet|visit|take|join|walk|do|arrive|rain|wait|have|go|help|text|check|carry|call|bring|read|send|move';

type Clock = { candidates: number[] };
type DayPeriod = 'morning' | 'afternoon' | 'evening';
function clockValue(match: RegExpMatchArray): Clock {
  const [, hour, minute, spoken, period] = match;
  const count = words.includes(hour) ? words.indexOf(hour) + 1 : Number(hour);
  const minutes = spoken ? minuteWords[spoken as keyof typeof minuteWords] : Number(minute ?? 0);
  if (hour === 'noon' || hour === 'midnight')
    return { candidates: minute || spoken || period ? [] : [hour === 'noon' ? 720 : 0] };
  if (count > 23 || minutes > 59 || (period && (count < 1 || count > 12)))
    return { candidates: [] };
  if (period) {
    const pm = /pm|afternoon|evening/.test(period);
    return { candidates: [((count % 12) + (pm ? 12 : 0)) * 60 + minutes] };
  }
  if (count > 12 || count === 0 || /^0\d$/.test(hour))
    return { candidates: [count * 60 + minutes] };
  return { candidates: [(count % 12) * 60 + minutes, ((count % 12) + 12) * 60 + minutes] };
}

type Time = {
  relation: 'at' | 'before' | 'after' | 'until' | 'from';
  clock: Clock;
  through?: Clock;
};
type Details = {
  time?: Time;
  period?: DayPeriod;
  venueId?: string;
  isIndoors?: true;
  explicitDay: boolean;
  activity: boolean;
  reason: boolean;
  hasReason: boolean;
  greeting: boolean;
};
type Failure = { error: LearningError } | { unclear: true } | { mismatch: true };
export type PlanIntent =
  | 'ask-plan'
  | 'availability'
  | 'invite'
  | 'proposal'
  | 'accept'
  | 'decline'
  | 'describe'
  | 'offer'
  | 'cancel';

type Utterance = Details & {
  intent: PlanIntent;
  forms: string[];
  negative?: boolean;
  question?: { subject: string; focus?: string; action: string };
  offer?: 'text' | 'carry' | 'check' | 'bring';
};

export const planDayPeriods = {
  morning: [0, 720],
  afternoon: [720, 1080],
  evening: [1080, 1440],
} as const satisfies Record<DayPeriod, readonly [number, number]>;

const noDetails: Details = {
  explicitDay: false,
  activity: false,
  reason: false,
  hasReason: false,
  greeting: false,
};

export type PlanLanguage = Utterance | Failure;

function readDetails(
  definition: PlanScenarioDefinition,
  input: string,
  greeting = false,
  bare = false,
): (Details & { forms: string[] }) | Failure {
  const result: Details & { forms: string[] } = { ...noDetails, greeting, forms: [] };
  const venueAliases = definition.venues
    .flatMap(({ id, aliases }) => aliases.map((alias) => ({ id, alias: normalizePlanText(alias) })))
    .sort((left, right) => right.alias.length - left.alias.length);
  const activities = definition.activityAliases
    .map((alias) => escape(normalizePlanText(alias)))
    .join('|');
  const rest = input.replace(/[.!?]+$/, '');
  const divider = /(?:^|[ ,])because /.exec(rest);
  let remainder = divider ? rest.slice(0, divider.index) : rest;
  if (divider) {
    const reason = rest.slice(divider.index + divider[0].length);
    result.hasReason = true;
    result.reason = definition.event.reasonAliases.some(
      (alias) => normalizePlanText(alias) === reason,
    );
    if (!result.reason) {
      if (
        /^(?:it(?: is|'s) going to rain(?: at \w+)?|it(?: will|'ll) rain|the [a-z ]+ is (?:closed|full|open)(?: on saturday)?)$/.test(
          reason,
        )
      )
        return { mismatch: true };
      if (/^(?:it's rain|it is rain|the garden closed)$/.test(reason))
        return { error: 'plan_reason' };
      return { unclear: true };
    }
    result.forms.push('because');
    if (/^it(?: is|'s) going to rain\b/.test(reason)) result.forms.push('prediction');
  }

  while (remainder.trim()) {
    remainder = remainder.trim().replace(/^,\s*/, '');
    const gone = (length: number) => {
      remainder = remainder.slice(length);
    };
    const dayPart = remainder.match(
      new RegExp(`^(?:on )?${day}(?: (?:in the )?(morning|afternoon|evening))?`),
    );
    if (dayPart) {
      if (result.explicitDay) return { unclear: true };
      const namedDay = dayPart[1].replace(/^this /, '');
      const explicitlyDated = dayPart[1].startsWith('this ');
      if (namedDay !== definition.day || (explicitlyDated && definition.day !== 'saturday'))
        return { error: 'plan_time' };
      result.explicitDay = true;
      if (dayPart[2]) {
        if (result.period) return { unclear: true };
        result.period = dayPart[2] as DayPeriod;
      }
      gone(dayPart[0].length);
      continue;
    }
    const period = remainder.match(/^(?:in the )?(morning|afternoon|evening)\b/);
    if (period) {
      if (result.period) return { unclear: true };
      result.period = period[1] as DayPeriod;
      gone(period[0].length);
      continue;
    }
    const prefix = remainder.match(/^(at|after|before|until|from) /);
    const time =
      (bare || prefix) && remainder.slice(prefix?.[0].length ?? 0).match(new RegExp(`^${clock}`));
    if (time) {
      if (result.time) return { unclear: true };
      const relation = (prefix?.[1] ?? 'at') as Time['relation'];
      const value = clockValue(time);
      gone((prefix?.[0].length ?? 0) + time[0].length);
      const through =
        relation === 'from' ? remainder.match(new RegExp(`^ (?:to|until) ${clock}`)) : null;
      if (relation === 'from' && !through) return { unclear: true };
      result.time = { relation, clock: value, ...(through && { through: clockValue(through) }) };
      if (through) gone(through[0].length);
      continue;
    }
    const activity = remainder.match(new RegExp(`^(?:for the |for |the |)(?:${activities})\\b`));
    if (activity) {
      if (result.activity) return { unclear: true };
      result.activity = true;
      gone(activity[0].length);
      continue;
    }
    const placePrefix = remainder.match(/^(?:(?:inside|at|in|by) (?:the )?|the )/);
    const place = remainder.slice(placePrefix?.[0].length ?? 0);
    const venue = venueAliases.find(({ alias }) =>
      new RegExp(`^${escape(alias)}(?:$|[ ,])`).test(place),
    );
    if (venue && (bare || placePrefix || venue.alias.startsWith('by '))) {
      if (result.venueId) return { unclear: true };
      result.venueId = venue.id;
      if (placePrefix?.[0].startsWith('inside ')) result.isIndoors = true;
      gone((placePrefix?.[0].length ?? 0) + venue.alias.length);
      continue;
    }
    if (/^in belem\b/.test(remainder) && definition.id.startsWith('lisbon-belem')) {
      gone('in belem'.length);
      continue;
    }
    const indoor = remainder.match(/^(inside|indoors)\b/);
    if (indoor && !result.isIndoors) {
      result.isIndoors = true;
      gone(indoor[0].length);
      continue;
    }
    if (/^instead$/.test(remainder)) {
      result.forms.push('instead');
      break;
    }
    if (/^instead of /.test(remainder)) {
      const replacement = remainder
        .slice('instead of '.length)
        .replace(/^(?:at |waiting at |meeting at )?(?:the )?/, '');
      if (
        replacement !== 'waiting outside' &&
        !venueAliases.some(({ alias }) => alias === replacement)
      )
        return { unclear: true };
      if (venueAliases.some(({ alias, id }) => alias === replacement && id === result.venueId))
        return { unclear: true };
      result.forms.push('instead');
      break;
    }
    return { unclear: true };
  }
  if (result.time && result.period) {
    const [start, end] = planDayPeriods[result.period];
    const { clock } = result.time;
    clock.candidates = clock.candidates.filter((value) => value >= start && value < end);
  }
  if (
    result.time &&
    (!result.time.clock.candidates.length ||
      (result.time.through && !result.time.through.candidates.length))
  )
    return { unclear: true };
  return result;
}

function agrees(who: string, verb: string) {
  return verb === (who === 'i' ? 'am' : ['you', 'we', 'they'].includes(who) ? 'are' : 'is');
}

export function readPlanLanguage(definition: PlanScenarioDefinition, input = ''): PlanLanguage {
  const raw = normalizePlanText(input);
  if (!raw || raw.length > 420) return { unclear: true };
  const greeting = /^(?:hi|hello)[ ,]+(?:everyone|team|all)[,.!]\s*/.exec(raw);
  const text = raw
    .slice(greeting?.[0].length ?? 0)
    .replace(/\b(i)'m\b/g, '$1 am')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\b([a-z]+)'s going to\b/g, '$1 is going to')
    .replace(/\b(is|are)n't\b/g, '$1 not')
    .replace(/\b(i|you|he|she|we|they)'ll\b/g, '$1 will')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/[.!?]+$/, '');
  const clause = (intent: PlanIntent, forms: string[], suffix = '', bare = false): PlanLanguage => {
    const details = readDetails(definition, suffix, !!greeting, bare);
    if (!('explicitDay' in details)) return details;
    return { ...details, intent, forms: [...forms, ...details.forms] };
  };

  if (/^(?:yes|sure)\s*[, ]\s*(?:but |and )?(?:i can't|.*doesn't work)/.test(text))
    return { unclear: true };
  if (
    /^(?:yes(?:[,]? that works for me)?|sure(?:[,]? that sounds good)?|that works for me)$/.test(
      text,
    )
  )
    return clause('accept', ['agreement', 'accept']);
  if (/^(?:sorry[,]? )?i can't (?:make it|come)(?:\s|$)/.test(text))
    return clause(
      'decline',
      ['agreement', 'decline'],
      text.replace(/^(?:sorry[,]? )?i can't (?:make it|come)\s*/, ''),
    );
  const choice = text.match(/^(.*?) (works|doesn't work) for me$/);
  if (choice)
    return clause(
      choice[2] === 'works' ? 'accept' : 'decline',
      ['agreement', choice[2] === 'works' ? 'accept' : 'decline'],
      choice[1],
      true,
    );
  if (/^(?:the [a-z ]+) (?:is|was) (?:cancelled|canceled)$/.test(text)) return clause('cancel', []);

  const availability = text.match(
    /^(?:are you free|what time are you free|when are you free)(?: (.*))?$/,
  );
  if (availability) return clause('availability', ['availability'], availability[1] ?? '');
  if (/^would you like to (?:join us|come|meet)(?:\s|$)/.test(text))
    return clause(
      'invite',
      ['invite'],
      text.replace(/^would you like to (?:join us|come|meet)\s*/, ''),
    );

  const proposal = text.match(/^(let's|how about|can we|we can)(?: (.*))?$/);
  if (proposal) {
    const [, form, rest = ''] = proposal;
    if (form === 'how about') {
      if (new RegExp(`^(?:to )?(?:${base})\\b`).test(rest)) return { error: 'how_about_form' };
      if (/^(?:waiting|visiting|reading)\b/.test(rest)) return { mismatch: true };
      const suffix = rest.replace(/^(?:meeting|going to)(?: |$)/, '');
      return clause('proposal', ['how-about'], suffix, true);
    }
    if (form === "let's" && !new RegExp(`^(?:${base})\\b`).test(rest))
      return /^(?:not|please)\b/.test(rest) ? { unclear: true } : { error: 'lets_base' };
    const action = rest.match(/^(meet|go to)(?: (.*))?$/);
    if (!action) return { mismatch: true };
    return clause(
      'proposal',
      [form === "let's" ? 'lets' : 'can-proposal'],
      action[2] ?? '',
      action[1] === 'go to',
    );
  }

  if (/^i (?:will not|can not|can't|am not going to) (?:text|carry|check|bring|send)\b/.test(text))
    return { mismatch: true };
  const help = text.match(/^i (will|can|am going to) (text|carry|check|bring|send) (.+)$/);
  if (help) {
    const [, form, verb, object] = help;
    const recipients = definition.notificationRecipients.map(normalizePlanText);
    const allowed: Record<string, string[]> = {
      text: [
        'the group',
        'the team',
        'everyone',
        recipients.join(' and '),
        [...recipients].reverse().join(' and '),
      ],
      carry: ['the bag', 'the bags', 'one'],
      check: ['the forecast'],
      bring: ['the books'],
      send: ['a message', 'a message to the group', 'a message to the team'],
    };
    if (!allowed[verb].includes(object)) return { mismatch: true };
    return {
      ...noDetails,
      intent: 'offer',
      forms: form === 'will' ? ['will'] : [],
      offer: verb === 'send' ? 'text' : (verb as Utterance['offer']),
    };
  }
  if (/^i will (?:to |[a-z]+ing\b)/.test(text)) return { error: 'will_base' };

  const question = text.match(
    new RegExp(`^(?:(what time|what|where|when) )?(${be}) (${subject}) going to (.*)$`),
  );
  if (question) {
    const [, focus, verb, who, action] = question;
    if (!agrees(who, verb))
      return { error: focus ? 'going_question_agreement' : 'going_yes_no_agreement' };
    if (!new RegExp(`^(?:${base})\\b`).test(action))
      return { error: focus ? 'going_question_base' : 'going_yes_no_base' };
    const knownAction = action.match(/^(take the tram|visit belem|meet|do|arrive)(?: (.*))?$/);
    if (!knownAction) return { unclear: true };
    const details = clause('ask-plan', [focus ? 'question' : 'yes-no'], knownAction[2]);
    return 'intent' in details
      ? { ...details, question: { subject: who, focus, action: knownAction[1] } }
      : details;
  }
  const whOrder = new RegExp(
    `^(?:what time|what|when|where) ${subject} (${be})? ?going to\\b`,
  ).exec(text);
  if (whOrder) return { error: whOrder[1] ? 'word_order' : 'going_question_be' };
  if (raw.endsWith('?') && new RegExp(`^${subject} (?:${be}) going to\\b`).test(text))
    return { error: 'going_yes_no_order' };
  if (
    new RegExp(
      `^${subject} (do not|does not|don't|doesn't|not am|not is|not are) going to\\b`,
    ).test(text)
  )
    return { error: 'going_negative' };

  const statement =
    /\b([a-z]+) (am|is|are|will) (not )?(going to )?(meet|meeting|have|holding)\b/.exec(text);
  if (statement) {
    const [full, who, verb, negation, going, action] = statement;
    if (verb !== 'will' && !agrees(who, verb))
      return { error: negation ? 'going_negative_agreement' : 'be_agreement' };
    if (who !== 'we') return { mismatch: true };
    if (going && /ing$/.test(action)) return { error: 'going_base' };
    if (!going && verb !== 'will' && action !== 'meeting') return { unclear: true };
    if (verb === 'will' && (going || /ing$/.test(action))) return { error: 'will_base' };
    const before = text.slice(0, statement.index);
    const after = text.slice(statement.index + full.length);
    const details = clause(
      'describe',
      going ? [negation ? 'negative' : 'positive'] : [],
      `${before} ${after}`,
    );
    if ('intent' in details) return { ...details, negative: !!negation };
    return details;
  }
  if (new RegExp(`^${subject} going to\\b`).test(text)) return { error: 'be_omission' };
  const invalid = new RegExp(`^(${subject}) (${be}) (not )?going to (.*)$`).exec(text);
  if (invalid) {
    if (!agrees(invalid[1], invalid[2]))
      return { error: invalid[3] ? 'going_negative_agreement' : 'be_agreement' };
    if (!new RegExp(`^(?:${base})\\b`).test(invalid[4])) return { error: 'going_base' };
    return { mismatch: true };
  }
  return { unclear: true };
}
