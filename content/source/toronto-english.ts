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
const hours = [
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
export const time = (hour: number) => [hours[hour], String(hour), hour + ':00'];
const rooms = (room: string) => ['Room ' + room];
export const availability = (room: string) =>
  rooms(room).flatMap((r) =>
    ['any equipment', 'equipment'].flatMap((item) => [
      `Is there ${item} in ${r}?`,
      `Is there ${item} available in ${r}?`,
      `Is there ${item} in ${r}, please?`,
      `In ${r}, is there ${item}?`,
      `Could you tell me if there is ${item} in ${r}?`,
    ]),
  );
export const count = (room: string, item: string) => [
  `How many ${item} are there in Room ${room}?`,
  `How many ${item} are in Room ${room}?`,
  `How many ${item} does Room ${room} have?`,
  `In Room ${room}, how many ${item} are there?`,
  `Could you tell me how many ${item} there are in Room ${room}?`,
  `How many ${item} are there in Room ${room}, please?`,
];
export const facilities = (room: string, n: number) =>
  [hours[n], n].flatMap((number) =>
    ['an accessible restroom'].flatMap((place) => {
      const a = `there is ${place}`,
        b = `there are ${number} chairs`,
        c = 'there is equipment';
      const r = 'Room ' + room;
      return [
        `In ${r}, ${a}, ${b} and ${c}.`,
        `In ${r}, ${a}, ${b}, and ${c}.`,
        `${a} in ${r}. ${b} and ${c}.`,
        `${b} in ${r}. ${a} and ${c}.`,
        `${a} and equipment in ${r}. ${b}.`,
        `${c} and an accessible restroom in ${r}. ${b}.`,
        `${b}, equipment and ${place} in ${r}.`,
        `${b}, equipment, and ${place} in ${r}.`,
        `${r} has ${number} chairs. ${a} and ${c}.`,
        `${b} in ${r}. ${c} and an accessible restroom.`,
      ];
    }),
  );
export const clarify = (item: string) =>
  [
    item === 'photo ID' ? 'photo ID' : 'a ' + item,
    'my ' + item,
    ...(item === 'photo ID' ? ['a photo ID'] : []),
  ].flatMap((obj) => [
    `Do I have to bring ${obj}?`,
    `Do I have to bring ${obj} for the art class?`,
    `Do I need to bring ${obj}?`,
    `Is ${obj} required?`,
    `Do I have to bring ${obj}, please?`,
  ]);
export const rules = (required: string, optional: string) =>
  ['I', 'we'].flatMap((subject) =>
    ['a ' + required, 'my ' + required, ...(required === 'photo ID' ? ['photo ID'] : [])].flatMap(
      (a) =>
        ['a ' + optional, 'my ' + optional].flatMap((b) => {
          const first = `${subject} have to bring ${a}`,
            second = `${subject} do not have to bring ${b}`;
          return [
            `${first}. ${second}.`,
            `${first}, but ${second}.`,
            `${first} but ${second}.`,
            `${first} and ${second}.`,
            `${second}, but ${first}.`,
            `${second}. ${first}.`,
          ];
        }),
    ),
  );
export const permissions = (allowed: string, banned: string) =>
  ['I', 'we'].flatMap((subject) =>
    ['a ', 'my '].flatMap((article) => {
      const positive = `${subject} can bring ${article}${allowed}`,
        negative = `${subject} cannot bring ${banned}`;
      return [
        `${positive}. ${negative}.`,
        `${positive}, but ${negative}.`,
        `${positive} but ${negative}.`,
        `${negative}. ${positive}.`,
        `${negative}, but ${positive}.`,
      ];
    }),
  );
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
export const pronoun = (obj: 'it' | 'them') =>
  ['change', 'reschedule', 'move'].flatMap((v) => ask(v + ' ' + obj));
export const cost = (kind: 'fee' | 'refund') => [
  'How much is the ' + kind + '?',
  'What is the ' + kind + '?',
  'How much is the ' + kind + ', please?',
  'Could you tell me how much the ' + kind + ' is?',
  'Can you tell me how much the ' + kind + ' is?',
  ...(kind === 'fee' ? ['How much does it cost?', 'How much does the change cost?'] : []),
];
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
  [
    [hours[old], hours[next]],
    [String(old), String(next)],
    [old + ':00', next + ':00'],
  ].flatMap(([a, b]) =>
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
export const receipt = () =>
  ['the', 'my', 'a'].flatMap((article) => [
    `Do I need ${article} receipt?`,
    `Do I have to bring ${article} receipt?`,
    `Do I need to bring ${article} receipt?`,
    `Do I have to show ${article} receipt?`,
  ]);
export const exchange = (item: string, color: string, day: string) =>
  ['it', 'this ' + item, 'the ' + item].flatMap((obj) =>
    ['a ' + color + ' one', 'a ' + color + ' ' + item].flatMap((want) =>
      ask(`exchange ${obj} for ${want} on ${day}`),
    ),
  );
export const outcome = (item: string, wrong: string, correct: string, day: string) =>
  ['I will exchange it', 'I am exchanging it'].flatMap((verb) =>
    ['one', item].flatMap((noun) => {
      const problem = `I got a ${wrong} ${item}`,
        solution = `${verb} for a ${correct} ${noun} on ${day}`;
      return [
        `${problem}. ${solution}.`,
        `${problem}, so ${solution}.`,
        `${problem} and ${solution}.`,
        `${problem}. On ${day}, ${verb} for a ${correct} ${noun}.`,
      ];
    }),
  );
