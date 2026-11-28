import type { LearningError } from '@lingoquest/contracts';
import type { PlanScenarioDefinition } from '@lingoquest/course-pack';

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\b([ap])\s*\.?\s*m\.?(?![a-z])/g, '$1m')
    .replace(/\s+/g, ' ')
    .trim();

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
const hours = words.join('|') + '|[0-9]{1,2}';
const timeExpression = new RegExp(
  '\\b(?:at|after|before|until|from)\\s+(' +
    hours +
    ')(?::([0-9]{2}))?(?:\\s*(am|pm|in the morning|in the afternoon))?\\b|\\b(' +
    hours +
    ')(?::([0-9]{2}))?\\s*(am|pm)\\b',
  'g',
);
const be = 'am|is|are';
const subject = 'i|you|he|she|it|we|they|[a-z]+';
const base =
  'meet|visit|take|join|walk|do|arrive|rain|wait|have|go|help|text|check|carry|call|bring|read|send|move';
const future = new RegExp(`^(${subject}) (${be}) (not )?going to (${base})\\b`);
const question = new RegExp(
  `^(?:(what|where|when|what time) )?(${be}) (${subject}) going to (${base})\\b`,
);

function hourValue(hour: string, minute = '0', period?: string, defaultHour = 16) {
  const count = words.includes(hour) ? words.indexOf(hour) + 1 : Number(hour);
  const mins = Number(minute);
  if (count > 23 || mins > 59 || (period && (count < 1 || count > 12))) return NaN;
  const afternoon = period ? /pm|afternoon/.test(period) : defaultHour >= 720;
  return (count > 12 || count === 0 ? count : (count % 12) + (afternoon ? 12 : 0)) * 60 + mins;
}

function agrees(subjectText: string, verb: string) {
  return (
    verb ===
    (subjectText === 'i' ? 'am' : ['you', 'we', 'they'].includes(subjectText) ? 'are' : 'is')
  );
}

export type PlanIntent =
  | 'ask-plan'
  | 'availability'
  | 'invite'
  | 'proposal'
  | 'accept'
  | 'decline'
  | 'describe'
  | 'confirm'
  | 'offer'
  | 'notify'
  | 'cancel';
export type PlanLanguage =
  | { error: LearningError }
  | { unclear: true }
  | {
      intent: PlanIntent;
      questionSubject?: string;
      forms: string[];
      start?: number;
      venueId?: string;
      explicitDay: boolean;
      activity: boolean;
      reason: boolean;
      hasReason: boolean;
      negative: boolean;
      offer?: 'text' | 'carry' | 'check';
    };

export function readPlanLanguage(definition: PlanScenarioDefinition, input = ''): PlanLanguage {
  const raw = normalize(input);
  if (!raw || raw.length > 420) return { unclear: true };
  if (/\b(?:actually|or|rather than|but|also|except)\b/.test(raw)) return { unclear: true };
  const days = [
    ...new Set(
      raw.match(
        /\b(?:tomorrow|today|yesterday|next week|next saturday|this saturday|saturday|sunday|monday|tuesday|wednesday|thursday|friday)\b/g,
      ) ?? [],
    ),
  ];
  if (days.length > 1) return { unclear: true };
  const explicitDay = days.length === 1;
  if (explicitDay && days[0].replace(/^this /, '') !== definition.day)
    return { error: 'plan_time' };
  const datePeriod = raw.match(/\b(?:this|tomorrow) (morning|afternoon)\b/)?.[1];
  if (raw.includes('this afternoon') || raw.includes('this morning')) return { error: 'plan_time' };
  const slots = raw.split(/\b(?:instead of|because)\b/);
  const main = slots[0];
  const relativeTime = new RegExp(`\\b(?:after|before|from|until) (?:${hours})\\b`).test(main);
  const open = main.match(
    new RegExp(
      `^(?:how about )?(${hours})(?::([0-9]{2}))?(?: ?(am|pm))?(?: works for me| doesn't work for me|[?.! ]*$)`,
    ),
  );
  const times = [
    ...[...main.matchAll(timeExpression)].map((match) =>
      hourValue(
        match[1] ?? match[4],
        match[2] ?? match[5],
        match[3] ?? match[6] ?? datePeriod,
        definition.original.start,
      ),
    ),
    ...(open ? [hourValue(open[1], open[2], open[3], definition.original.start)] : []),
  ];
  const contradictedTime = new RegExp(
    `\\bat (?:${hours})[^.!?]{0,8} (?:and|to|then) (?:${hours})\\b`,
  ).test(main);
  if (
    new Set(times).size > 1 ||
    contradictedTime ||
    times.some(Number.isNaN) ||
    (datePeriod && times.some((time) => time >= 720 !== (datePeriod === 'afternoon')))
  )
    return { unclear: true };
  const venues = definition.venues.filter(({ aliases }) =>
    aliases.some((alias) => ` ${main.replace(/[,.!?]/g, ' ')} `.includes(` ${normalize(alias)} `)),
  );
  if (venues.length > 1) return { unclear: true };
  const activity = definition.activityAliases.some((alias) => main.includes(normalize(alias)));
  const hasReason = /\bbecause\b/.test(raw);
  const reason = definition.event.reasonAliases.some((alias) =>
    slots.slice(1).some((part) => part.trim().replace(/[.!?]+$/, '') === normalize(alias)),
  );
  if (
    hasReason &&
    !reason &&
    !/\bbecause (?:it(?: is|'s) going to rain|it(?: will|'ll) rain|the [a-z ]+ is (?:closed|full|open))\b/.test(
      raw,
    )
  )
    return { error: 'plan_reason' };
  if (
    !venues.length &&
    /\b(?:at|in|inside) (?:the |a )?[a-z]+\b/.test(main) &&
    /\b(?:at the |in the |inside the )/.test(main.replace(/in the (?:morning|afternoon)/g, '')) &&
    !/\bin bel[ée]m\b/.test(main)
  )
    return { unclear: true };
  const text = raw
    .replace(/\b(i)'m\b/g, '$1 am')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\b(he|she|it|[a-z]+)'s going to\b/g, '$1 is going to')
    .replace(/\b(is|are)n't\b/g, '$1 not')
    .replace(/\b(i|you|he|she|we|they)'ll\b/g, '$1 will')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/^(?:hi|hello)[ ,]+(?:everyone|team|all)[,.!]\s*/, '')
    .replace(
      new RegExp(`^at (?:${hours})(?::[0-9]{2})?(?: ?[ap]m)?(?: (?:tomorrow|saturday))?,? `),
      '',
    )
    .replace(/^(?:tomorrow|(?:this )?saturday),? /, '');
  const descriptors = {
    ...(times.length && { start: times[0] }),
    ...(venues.length && { venueId: venues[0].id }),
    explicitDay,
    activity,
    reason,
    hasReason,
  };
  const result = (intent: PlanIntent, forms: string[], negative = false) =>
    relativeTime && ['proposal', 'confirm', 'notify'].includes(intent)
      ? { unclear: true as const }
      : { ...descriptors, intent, forms, negative };
  if (
    /\bgoing to\b[^.!?]+\bgoing to\b/.test(text.split(/\bbecause\b/)[0]) ||
    /\b(?:and|then) (?:i|you|we|he|she|they)(?: |')/.test(text) ||
    /[.!?] +(?!(?:see you|thanks)\b)[a-z]/.test(text)
  )
    return { unclear: true };
  if (/\b(?:is|are|was|were) (?:cancelled|canceled)\b/.test(text)) return result('cancel', []);
  if (/^(?:are you free|what time are you free|when are you free)\b/.test(text))
    return result('availability', ['availability']);
  if (/^would you like to (?:join us|come|meet)\b/.test(text)) return result('invite', ['invite']);
  if (/^(?:yes[, ]|sure\b|\w+(?::\d\d)?(?: [ap]m)? works for me)/.test(text))
    return result('accept', ['agreement']);
  if (/^(?:sorry\b|i can't make it|\w+(?::\d\d)?(?: [ap]m)? doesn't work for me)/.test(text))
    return result('decline', ['agreement'], true);
  if (/^let's not\b/.test(text)) return result('decline', [], true);
  if (/^let's\b/.test(text)) {
    if (!new RegExp(`^let's (?:${base})\\b`).test(text)) return { error: 'lets_base' };
    return result('proposal', [
      'lets',
      ...(reason ? ['because'] : []),
      ...(reason && /it(?: is|'s) going to rain/.test(raw) ? ['prediction'] : []),
    ]);
  }
  if (/^how about\b/.test(text)) {
    if (new RegExp(`^how about (?:to |we |you )?(?:${base})\\b`).test(text))
      return { error: 'how_about_form' };
    if (
      !/^how about (?:meeting|going|visiting|reading|waiting|the |at |inside\b|indoors\b)/.test(
        text,
      ) &&
      !open
    )
      return { unclear: true };
    return result('proposal', [
      'how-about',
      ...(reason ? ['because'] : []),
      ...(reason && /it(?: is|'s) going to rain/.test(raw) ? ['prediction'] : []),
    ]);
  }
  if (/^(?:can we|we can) meet\b/.test(text)) return result('proposal', ['can-proposal']);
  const helps = text.match(
    /^i will (text|carry|check) (?:the (?:group|team|bags?|forecast|books)|one|everyone)\b/,
  );
  if (helps)
    return {
      ...descriptors,
      intent: 'offer',
      forms: ['will'],
      negative: false,
      offer: helps[1] as 'text' | 'carry' | 'check',
    };
  if (/^i can (?:text (?:the (?:group|team)|everyone)|send a message)\b/.test(text))
    return { ...descriptors, intent: 'offer', forms: [], negative: false, offer: 'text' };
  if (new RegExp(`^(?:i|we|he|she|they|you) will (?:not )?(?:to |going |[a-z]+ing\\b)`).test(text))
    return { error: 'will_base' };
  const inquiry = text.match(question);
  if (inquiry) {
    if (!agrees(inquiry[3], inquiry[2])) return { error: 'be_agreement' };
    return {
      ...descriptors,
      intent: 'ask-plan',
      forms: [inquiry[1] ? 'question' : 'yes-no'],
      negative: false,
      questionSubject: inquiry[3],
    };
  }
  const plan = text.match(future);
  const willMeet = /^we will (?:not )?(?:meet|have)\b/.test(text);
  if (plan || willMeet || /^we are meeting\b/.test(text)) {
    if (plan && !agrees(plan[1], plan[2])) return { error: 'be_agreement' };
    const negative = !!plan?.[3] || /^we will not/.test(text);
    const group = /^(?:we (?:are|will))\b/.test(text);
    return result(
      group && hasReason ? 'notify' : group ? 'confirm' : 'describe',
      [
        ...(plan ? [negative ? 'negative' : 'positive'] : willMeet ? ['will'] : []),
        ...(reason ? ['because'] : []),
        ...(reason && /it(?: is|'s) going to rain/.test(raw) ? ['prediction'] : []),
      ],
      negative,
    );
  }
  if (/\bgoing to\b/.test(text)) {
    if (new RegExp(`^(?:what|when|where) ${subject} (?:${be}) going to\\b`).test(text))
      return { error: 'word_order' };
    if (/\b(?:don't|doesn't|not am|not is|not are)\b/.test(text))
      return { error: 'going_negative' };
    if (!/\b(?:am|is|are)\b/.test(text)) return { error: 'be_omission' };
    if (/\bgoing to (?:[a-z]+ing\b|to )/.test(text)) return { error: 'going_base' };
  }
  return { unclear: true };
}
