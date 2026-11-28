import type { AnswerOutcome } from '@lingoquest/contracts';

type Probe = { input: string; person?: string; outcome?: AnswerOutcome; repeat?: true };

const ask = { input: 'What time are you free?' };
const proposeCenter = {
  input: "Let's meet inside the cultural center at four.",
  repeat: true,
} as const;
const proposeReading = { input: 'How about meeting at the reading room at five?' };
const planCenter =
  "We're going to meet at the cultural center tomorrow at four for the cultural exchange";
const planReading =
  "At five tomorrow, we're going to meet at the library for the cultural exchange";
const planStudio =
  "We're going to meet at the art studio on Saturday at eleven a.m. for the book club";
const planHall =
  "We're going to meet at the community hall on Saturday at twelve p.m. for the book club";

export const lisbonScenarioPaths: Record<string, Probe[][]> = {
  'lisbon-belem-arrival': [
    [
      { input: 'What we are going to do tomorrow?', outcome: 'incorrect' },
      { input: 'What is he going to do?', outcome: 'context_mismatch' },
      { input: 'Where are we going to meet?' },
    ],
  ],
  'lisbon-belem': [
    [
      { ...ask, person: 'ines', repeat: true },
      { ...ask, person: 'luz', repeat: true },
      { ...ask, person: 'sam' },
      { input: 'Would you like to join us?', person: 'luz' },
      { input: "We're going to meet by the river at four.", outcome: 'context_mismatch' },
      { input: 'Can we meet by the river at four?' },
      { input: 'Four works for me.' },
      {
        input:
          "We're going to meet by the river in Belém tomorrow at four for the cultural exchange.",
      },
    ],
  ],
  'lisbon-belem-change': [
    [
      { input: 'The cultural exchange is cancelled.', outcome: 'context_mismatch' },
      { input: "I'm going to text the group.", outcome: 'context_mismatch' },
      { input: "I'll text the group." },
    ],
  ],
  'lisbon-belem-backups': [
    [
      { input: "Let's meet by the river at four.", outcome: 'context_mismatch' },
      { input: "Let's meet at the reading room at four.", outcome: 'context_mismatch' },
      { input: "Let's meet at the cultural center at six.", outcome: 'context_mismatch' },
      { input: "Let's meet at the cultural center at four a.m.", outcome: 'context_mismatch' },
      {
        input: "Let's meet at the cultural center tomorrow morning at four p.m.",
        outcome: 'ungradable',
      },
      { input: "Let's meet at the cultural center after four.", outcome: 'ungradable' },
      {
        input: "Let's meet at the cultural center at four, actually at six.",
        outcome: 'ungradable',
      },
      {
        input: "Let's meet at the cultural center at four tomorrow or next week.",
        outcome: 'ungradable',
      },
      {
        input: "Let's meet at the cultural center and at the reading room at four.",
        outcome: 'ungradable',
      },
      proposeCenter,
      proposeReading,
      { input: 'Sure, that sounds good.', outcome: 'context_mismatch' },
      { input: "Five doesn't work for me.", repeat: true },
      { input: 'Four works for me.' },
      { input: planCenter + '.' },
      {
        input:
          "We're going to meet by the river tomorrow at four for the cultural exchange because it's going to rain.",
        outcome: 'context_mismatch',
      },
      { input: planCenter + " because it's going to rain." },
    ],
    [
      proposeCenter,
      proposeReading,
      { input: 'Five works for me.' },
      {
        input: "We'll meet at the reading room tomorrow at five for the cultural exchange.",
        outcome: 'communication_only',
      },
      { input: planReading + " because it's going to rain." },
    ],
  ],
  'lisbon-book-club': [
    ...[
      ['Eleven a.m. works for me.', planStudio],
      ['Twelve p.m. works for me.', planHall],
    ].map(([accepted, plan]) => [
      { input: 'What are we going to do on Saturday?' },
      { ...ask, person: 'rita', repeat: true as const },
      { ...ask, person: 'joel' },
      { input: "Let's meet at the art studio at eleven a.m.", repeat: true as const },
      { input: 'How about meeting at the community hall at twelve p.m.?' },
      { input: accepted },
      { input: plan + '.' },
      { input: 'I will text the team.' },
      { input: plan + ' because the garden is closed.' },
    ]),
  ],
};
