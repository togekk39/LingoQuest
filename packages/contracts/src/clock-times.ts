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
