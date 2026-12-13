import { hourWord } from '@lingoquest/contracts';
// Each generator takes the facts from one prompt. The shared grader matches the full response.
// Cada generador recibe los datos de una consigna. El evaluador común coteja la respuesta completa.
const unique = (answers: string[]) => [...new Set(answers)];
const polite = (questions: string[]) =>
  questions.flatMap((q) => [
    q + '?',
    q + ', please?',
    q.replace(/^(Could I|Can I|Could you|Can you) /, '$1 please ') + '?',
  ]);
export const ask = (action: string) =>
  unique(
    polite(['Could I ' + action, 'Can I ' + action]).concat([
      'I would like to ' + action + '.',
      'I would like to ' + action + ', please.',
    ]),
  );
export const hours = [
  'zero',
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
export const time = (hour: number) => {
  const short = String(hour % 12 || 12);
  return [hourWord(hour), short, short + ':00'];
};
export const describeRoom = (room: string, n: number) =>
  [hours[n], n].flatMap((number) => {
    const r = 'Room ' + room;
    const a = 'an accessible restroom';
    return [
      `There are ${number} chairs, equipment and ${a} in ${r}.`,
      `There are ${number} chairs, equipment, and ${a} in ${r}.`,
      `${r} has ${number} chairs. There is ${a} and there is equipment.`,
      `${r} has ${number} chairs, equipment and ${a}.`,
      `${r} has ${number} chairs, equipment, and ${a}.`,
      `${r} has ${a}, equipment and ${number} chairs.`,
      `There is ${a} in ${r}. It has ${number} chairs and equipment.`,
      `There are ${number} chairs in ${r}. It has equipment and ${a}.`,
    ];
  });
export const booking = (ref: string, hour: number) =>
  time(hour).flatMap((t) =>
    ['booking ' + ref, 'my booking ' + ref].flatMap((obj) =>
      ['change', 'move', 'reschedule'].flatMap((verb) => {
        const action = `${verb} ${obj} to ${t}`;
        return [
          `Could I ${action} because I work?`,
          `I would like to ${action} because I work.`,
          `Because I work, could I ${action}?`,
          `Because I work, I would like to ${action}.`,
          `Could I please ${action} because I work?`,
        ];
      }),
    ),
  );
export const confirmBooking = (ref: string, hour: number, fee: number) =>
  time(hour).flatMap((t) =>
    ['CAD ' + fee, hours[fee] + ' Canadian dollars', fee + ' Canadian dollars'].flatMap((price) =>
      ['booking ' + ref, 'my booking ' + ref].flatMap((b) => [
        `I confirm ${b} for ${t} with a fee of ${price}.`,
        `I confirm ${b} at ${t} with a fee of ${price}.`,
        `I confirm ${b} for ${t}. The fee is ${price}.`,
        `I confirm ${b} at ${t}. The fee is ${price}.`,
      ]),
    ),
  );
export const move = (person: string, hour: number) =>
  time(hour).flatMap((t) =>
    ['Could we', 'Can we', 'Could you'].flatMap((op) => [
      `${op} move the meeting with ${person} to ${t}?`,
      `${op} move up the meeting with ${person} to ${t}?`,
      `${op} meet ${person} at ${t}?`,
      `${op} move the meeting with ${person} to ${t}, please?`,
    ]),
  );
export const schedule = (person: string, hour: number, fixed: string, kept: number) =>
  time(hour).flatMap((t) =>
    time(kept).flatMap((k) => {
      const a = `we are meeting ${person} at ${t}`;
      const b = `we are still meeting ${fixed} at ${k}`;
      return [
        `${a}. ${b}.`,
        `${a} and ${b}.`,
        `${a}, and ${b}.`,
        `${b}. ${a}.`,
        `${b} and ${a}.`,
        `${a} and still meeting ${fixed} at ${k}.`,
        `${a}. We are meeting ${fixed} at ${k}.`,
        `${a} and we are meeting ${fixed} at ${k}.`,
        `At ${t}, we are meeting ${person}. ${b}.`,
        `${b}, and ${a}.`,
      ];
    }),
  );
export const reply = (old: number, next: number) =>
  [...time(old).map((value, i) => [value, time(next)[i]])].flatMap(([a, b]) =>
    ['Hi Taylor,', 'Hello Taylor,', 'Hi,', 'Hello,'].flatMap((greeting) =>
      ['Thanks!', 'Thank you!'].flatMap((end) => {
        const late = `${b} works for me.`,
          reason = `I cannot come at ${a}`;
        return [
          `${greeting} ${reason} because I work. ${late} ${end}`,
          `${greeting} I work, so I cannot come at ${a}. ${late} ${end}`,
          `${greeting} Because I work, I cannot come at ${a}. ${late} ${end}`,
          `${greeting} Unfortunately, I cannot come at ${a} because I work. ${late} ${end}`,
        ];
      }),
    ),
  );
export const exchange = (item: string, color: string, day: string) =>
  ['it', 'this ' + item, 'the ' + item].flatMap((obj) =>
    ['a ' + color + ' one', 'a ' + color + ' ' + item].flatMap((want) =>
      ask(`exchange ${obj} for ${want} on ${day}`),
    ),
  );
