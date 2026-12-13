import { ask, hours } from './prerequisites/toronto-answers';
export {
  ask,
  booking,
  confirmBooking,
  describeRoom,
  exchange,
  move,
  reply,
  schedule,
  time,
} from './prerequisites/toronto-answers';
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
export const receipt = () =>
  ['the', 'my', 'a'].flatMap((article) => [
    `Do I need ${article} receipt?`,
    `Do I have to bring ${article} receipt?`,
    `Do I need to bring ${article} receipt?`,
    `Do I have to show ${article} receipt?`,
  ]);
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
