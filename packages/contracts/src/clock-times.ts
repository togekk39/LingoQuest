const hours = [
  'twelve',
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
];
export const hourWord = (hour: number) => hours[hour % 12];

// Each clock belongs to an authored scenario. Bare hours need exactly one reading.
// Cada hora pertenece a una situación de autoría. Sin período debe tener una sola lectura.
export function resolveClockHour(value: string, allowed: readonly number[]) {
  const token = value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ');
  if (token === 'noon' || token === 'midnight') {
    const h = token === 'noon' ? 12 : 0;
    return allowed.includes(h) ? h : undefined;
  }
  const parts =
    /^([a-z]+|\d{1,2})(:00| o'clock)?(?: ?([ap])\.?m\.?| in the (morning|afternoon|evening))?$/.exec(
      token,
    );
  if (!parts) return;
  const [, raw, suffix, period, dayPart] = parts;
  const number = /^\d/.test(raw) ? Number(raw) : hours.indexOf(raw) === 0 ? 12 : hours.indexOf(raw);
  if (number < 0 || number > 23 || (suffix === ':00' && !/^\d/.test(raw))) return;
  if (!period && !dayPart && suffix === ':00' && (number === 0 || number > 12 || /^0\d$/.test(raw)))
    return allowed.includes(number) ? number : undefined;
  if (number < 1 || number > 12) return;
  const candidates = allowed.filter((hour) => {
    if (hour % 12 !== number % 12) return false;
    if (dayPart === 'morning') return hour > 0 && hour < 12;
    if (dayPart === 'afternoon') return hour >= 12 && hour < 18;
    if (dayPart === 'evening') return hour >= 18;
    return !period || (hour < 12 ? 'a' : 'p') === period;
  });
  return candidates.length === 1 ? candidates[0] : undefined;
}

// Limit substitutions to clock positions, keeping references, fees and dates literal.
// Limita los cambios a posiciones de hora y conserva referencias, cargos y fechas.
const clock =
  /\b(?:(at|for|to|by|from|until|before|after) )?((?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|midnight|\d{1,2})(?::\d+| o'clock)?(?: ?[ap]\.?m| in the (?:morning|afternoon|evening))?)\b(\.)?/gi;
export function normalizeClockTimes(text: string, allowed: readonly number[]) {
  let valid = true;
  const result = text
    .normalize('NFKC')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(
      clock,
      (
        match,
        prep: string | undefined,
        token: string,
        stop: string | undefined,
        offset: number,
        source: string,
      ) => {
        const tail = source.slice(offset + match.length);
        if (!prep && !/^ works for me\b/i.test(tail)) return match;
        const hour = resolveClockHour(token, allowed);
        if (hour === undefined) {
          valid = false;
          return match;
        }
        const dotted = /[ap]\.?m$/i.test(token);
        const punctuation =
          dotted && /^(?:[,!?]| (?:and|because|with|works|please)\b)/i.test(tail)
            ? ''
            : (stop ?? '');
        return (prep ? prep + ' ' : '') + String(hour).padStart(2, '0') + ':00' + punctuation;
      },
    );
  return valid ? result : undefined;
}

const units = [
  'zero',
  ...hours.slice(1),
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const twoDigits = (n: number) => String(n).padStart(2, '0');
function minuteWords(m: number) {
  if (m < 20) return units[m];
  return tens[Math.floor(m / 10)] + (m % 10 ? '-' + units[m % 10] : '');
}

// A clock value counts minutes since midnight, never elapsed time.
// La hora cuenta minutos desde la medianoche y nunca mide una duración.
export function clockLabel(value: number) {
  if (!Number.isInteger(value) || value < 0 || value >= 1440) throw new RangeError('clock');
  return twoDigits(Math.floor(value / 60)) + ':' + twoDigits(value % 60);
}
export function spokenClock(value: number) {
  clockLabel(value);
  const m = value % 60;
  return hourWord(Math.floor(value / 60)) + (m ? (m < 10 ? ' oh ' : ' ') + minuteWords(m) : '');
}
function clockReadings(allowed: readonly number[]) {
  const readings = new Map<string, number | undefined>();
  for (const value of new Set(allowed)) {
    const label = clockLabel(value);
    const hour = Math.floor(value / 60),
      minute = value % 60;
    const add = (s: string) => {
      const key = s.replaceAll('-', ' ');
      if (!readings.has(key)) readings.set(key, value);
      else if (readings.get(key) !== value) readings.set(key, undefined);
    };
    if (hour > 12 || hour < 10) add(label);
    if (!minute && (hour === 0 || hour === 12)) add(hour ? 'noon' : 'midnight');
    const forms = [spokenClock(value), (hour % 12 || 12) + ':' + twoDigits(minute)];
    if (!minute) forms.push(hourWord(hour) + " o'clock", String(hour % 12 || 12));
    if (minute === 30) forms.push('half past ' + hourWord(hour));
    if (minute === 15 || minute === 45) {
      const relative =
        minute === 15 ? 'quarter past ' + hourWord(hour) : 'quarter to ' + hourWord(hour + 1);
      forms.push(relative, 'a ' + relative);
    }
    for (const form of forms) {
      add(form);
      for (const suffix of hour < 12 ? ['am', 'a.m'] : ['pm', 'p.m']) {
        add(form + ' ' + suffix);
        if (/^\d/.test(form)) add(form + suffix);
        if (hour > 0 && hour < 10 && /^\d:/.test(form)) {
          add('0' + form + ' ' + suffix);
          add('0' + form + suffix);
        }
      }
      if (hour)
        add(form + ' in the ' + (hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'));
    }
  }
  return readings;
}
const clockText = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
export function resolveClockMinute(value: string, allowed: readonly number[]) {
  return clockReadings(allowed).get(clockText(value).replace(/([ap]\.?m)\.$/, '$1'));
}

// Reuse the matcher while checking clauses from the same timetable.
// Reutiliza el patrón al revisar cláusulas del mismo horario.
function clockMatcher(allowed: readonly number[]) {
  const readings = clockReadings(allowed);
  const forms = [...readings.keys()]
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replaceAll('.', '\\.'))
    .join('|');
  const position = new RegExp(
    '\\b(at|by|around|about|before|after|until|from|to|for|is) (' + forms + ')\\b',
    'g',
  );
  return { readings, position };
}
const minuteMatchers = new WeakMap<readonly number[], ReturnType<typeof clockMatcher>>();
export function normalizeMinuteClocks(text: string, allowed: readonly number[]) {
  let matcher = minuteMatchers.get(allowed);
  if (!matcher) {
    matcher = clockMatcher(allowed);
    minuteMatchers.set(allowed, matcher);
  }
  const { readings, position } = matcher;
  let valid = true;
  const result = clockText(text).replace(
    position,
    (all, prep: string, token: string, offset: number, source: string) => {
      const value = readings.get(token);
      if (value === undefined) {
        valid = false;
        return all;
      }
      if (/^ (?:minutes?|hours?|kilomet(?:er|re)s?)\b/.test(source.slice(offset + all.length)))
        return all;
      return prep + ' ' + clockLabel(value);
    },
  );
  return valid ? result : undefined;
}
