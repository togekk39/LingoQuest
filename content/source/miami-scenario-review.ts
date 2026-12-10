import type { AnswerOutcome } from '@lingoquest/contracts';
import type { ExperienceScenarioDefinition } from '@lingoquest/course-pack';
import { miamiExperiences, miamiPhoto, miamiPreparation, miamiTransfer } from './miami-scenarios';

export type MiamiScenarioProbe = {
  input: string;
  person?: string;
  outcome?: AnswerOutcome;
  repeat?: true;
  reply?: string;
};

function probe(
  definition: ExperienceScenarioDefinition,
  id: string,
  repeat?: true,
  input?: string,
  outcome?: AnswerOutcome,
): MiamiScenarioProbe {
  const action = definition.interactions.find((entry) => entry.id === id);
  if (!action)
    throw new Error(`Unknown Miami scenario action / Acción de Miami desconocida: ${id}`);
  return {
    input: input ?? action.answers[0],
    ...(action.personId && { person: action.personId }),
    ...(repeat && { repeat }),
    ...(outcome && { outcome }),
    reply: action.reply.line.en,
  };
}

export const miamiScenarioPaths: Record<string, MiamiScenarioProbe[][]> = {
  [miamiExperiences.id]: [
    [probe(miamiExperiences, 'kim-museum', true), probe(miamiExperiences, 'nico-train')],
    [probe(miamiExperiences, 'choose-kim-photo')],
  ],
  [miamiPhoto.id]: [
    [probe(miamiPhoto, 'kim-photo-detail', true), probe(miamiPhoto, 'nico-train-detail')],
    [probe(miamiPhoto, 'record-kim-photo', true), probe(miamiPhoto, 'record-nico-train')],
  ],
  [miamiPreparation.id]: [
    [probe(miamiPreparation, 'check-bag', true), probe(miamiPreparation, 'check-folder')],
    [
      probe(miamiPreparation, 'commit-passports-player', true),
      probe(miamiPreparation, 'commit-folder-nico'),
    ],
    [probe(miamiPreparation, 'adjust-folder-kim')],
    [
      probe(miamiPreparation, 'complete-passports-player', true),
      probe(miamiPreparation, 'complete-folder-kim'),
    ],
    [probe(miamiPreparation, 'confirm-departure')],
  ],
  [miamiTransfer.id]: [
    [probe(miamiTransfer, 'maya-blanket')],
    [probe(miamiTransfer, 'maya-blanket-detail')],
    [probe(miamiTransfer, 'check-food', true), probe(miamiTransfer, 'check-blanket')],
    [probe(miamiTransfer, 'commit-blanket-maya')],
    [probe(miamiTransfer, 'complete-blanket-maya')],
    [probe(miamiTransfer, 'confirm-picnic')],
  ],
};

export const miamiAlternateExperiencePath: MiamiScenarioProbe[][] = [
  [
    probe(
      miamiExperiences,
      'nico-train',
      true,
      'Did you ever take the train to the airport?',
      'communication_only',
    ),
    probe(miamiExperiences, 'kim-museum'),
  ],
  [probe(miamiExperiences, 'choose-nico-train')],
];

export const miamiAlternatePreparationPath: MiamiScenarioProbe[][] = [
  [
    probe(miamiPreparation, 'check-passports', true),
    probe(miamiPreparation, 'check-printed-tickets'),
  ],
  [
    probe(miamiPreparation, 'commit-folder-player', true, "I'll bring the travel folder."),
    probe(miamiPreparation, 'commit-passports-kim'),
  ],
  [probe(miamiPreparation, 'adjust-passports-nico')],
  [
    probe(miamiPreparation, 'complete-folder-player', true, "I've just brought the travel folder."),
    probe(
      miamiPreparation,
      'complete-passports-nico',
      undefined,
      "Nico's already checked the passports.",
    ),
  ],
  [probe(miamiPreparation, 'confirm-departure')],
];
