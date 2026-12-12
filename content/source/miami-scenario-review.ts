import type { AnswerOutcome } from '@lingoquest/contracts';

type Probe = {
  input: string;
  person?: string;
  outcome?: AnswerOutcome;
  repeat?: true;
  reply?: string;
};

export const miamiScenarioPaths: Record<string, readonly (readonly Probe[])[]> = {
  'miami-experiences': [
    [
      { input: 'Has you ever taken a photo?', person: 'kim', outcome: 'incorrect' },
      { input: 'Have you ever taken a photo?', person: 'kim', repeat: true },
      { input: 'Have you ever taken a photo?', person: 'kim', outcome: 'context_mismatch' },
      { input: 'Have you ever tried kayaking?', person: 'nico', repeat: true },
      {
        input: 'Have you ever tried kayaking?',
        person: 'kim',
        repeat: true,
        reply: "No, I haven't. I've never tried kayaking.",
      },
      { input: 'Have you ever been abroad?', person: 'nico' },
    ],
    [
      {
        input: 'Did you ever try kayaking?',
        person: 'nico',
        outcome: 'communication_only',
        repeat: true,
      },
      { input: 'Have you ever taken a photo?', person: 'nico', outcome: 'context_mismatch' },
      { input: 'Have you ever took a photo?', person: 'kim', outcome: 'incorrect' },
      { input: 'Have you ever taken photos?', person: 'kim', repeat: true },
      { input: 'Have you ever been abroad?', person: 'nico', repeat: true },
      { input: 'Have you ever tried kayaking?', person: 'kim' },
    ],
  ],
  'miami-photo': [
    [
      { input: 'When did you took the photo?', person: 'kim', outcome: 'incorrect' },
      { input: 'When did you take the photo?', person: 'kim', repeat: true },
      { input: 'Where did you try kayaking?', person: 'nico' },
      { input: 'Nico took a photo last June.', outcome: 'context_mismatch' },
      { input: 'Kim took a photo last July.', outcome: 'context_mismatch' },
      { input: 'Kim has taken a photo last June.', outcome: 'incorrect' },
      { input: 'Kim took a photo last June.', repeat: true },
      { input: 'Nico tried kayaking at Oleta River State Park.' },
    ],
    [
      { input: 'When did you try kayaking?', person: 'nico', repeat: true },
      { input: 'Where did you take the photo?', person: 'kim' },
      { input: 'Nico tried kayaking last July.', repeat: true },
      { input: 'Kim took the photo at Pérez Art Museum Miami last June.' },
    ],
  ],
  'miami-ready': [
    [
      {
        input: 'Have you printed the tickets yet?',
        person: 'kim',
        repeat: true,
        reply: "I haven't printed the tickets yet. The phone tickets are enough for our outing.",
      },
      { input: 'Have you brought your passport yet?', person: 'nico' },
      { input: "I'll pack the passport.", outcome: 'context_mismatch' },
      { input: "I'll pack the bag.", repeat: true },
      { input: "I'll bring the water.", outcome: 'context_mismatch' },
      { input: 'Sam will bring the water.' },
      {
        input: "I'll bring the water instead, and Sam won't pack the bag.",
        outcome: 'context_mismatch',
      },
      { input: "I'll bring the water instead, and Sam will pack the bag." },
      { input: "I haven't brought the water yet.", outcome: 'incorrect' },
      { input: 'Sam has just brought the water.', outcome: 'context_mismatch' },
      { input: "I've brought the water.", repeat: true },
      { input: 'Sam has just packed the bag.' },
      { input: "We're ready to go." },
    ],
    [
      { input: 'Have you brought the passport yet?', person: 'nico', repeat: true },
      { input: 'Did you print the tickets yet?', person: 'kim', outcome: 'communication_only' },
      { input: 'Sam will pack the bag.', repeat: true },
      { input: 'I will bring the water.' },
      { input: "I'll pack the bag instead, and Sam will bring the water." },
      { input: 'Sam brought the water.', outcome: 'communication_only', repeat: true },
      { input: 'I have already packed the bag.' },
      { input: 'We are ready.' },
    ],
  ],
  'miami-picnic': [
    [
      { input: 'Have you ever brought a blanket?', person: 'ana', repeat: true },
      { input: 'Have you ever tried mango?', person: 'luis' },
      { input: 'When did you bring the blanket?', person: 'ana' },
      { input: 'Have you packed the food yet?', person: 'ana', repeat: true },
      { input: 'Have you brought the water yet?', person: 'luis' },
      { input: "I'll bring the blanket.", repeat: true },
      { input: 'Luis will bring the water.' },
      { input: "I've brought the blanket.", repeat: true },
      { input: 'Luis has just brought the water.' },
      { input: "We're ready to go." },
    ],
    [
      { input: 'Have you ever tried mango?', person: 'luis', repeat: true },
      { input: 'Have you ever brought a blanket?', person: 'ana' },
      { input: 'When did you try mango?', person: 'luis' },
      { input: 'Have you brought the blanket yet?', person: 'ana', repeat: true },
      { input: 'Have you packed the food yet?', person: 'ana' },
      { input: "I'll bring the water.", repeat: true },
      { input: 'Luis will bring the blanket.' },
      { input: 'Luis has just brought the blanket.', repeat: true },
      { input: "I've brought the water." },
      { input: 'We are ready to go.' },
    ],
  ],
};
