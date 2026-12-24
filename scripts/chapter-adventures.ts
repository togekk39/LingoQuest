import { antarcticaChapter, antarcticaPractice } from '../content/source/antarctica-missions';
import { antarcticaAdventure } from '../content/source/antarctica-story';
import {
  definitionsForReview as antarcticaDefinitions,
  units as antarcticaUnits,
} from '../content/source/antarctica-lessons';
import {
  challenges as antarcticaChallenges,
  dependencies as antarcticaDependencies,
} from '../content/source/antarctica-challenges';
import antarcticaReview from '../content/source/antarctica-rpg-review.json';
import { capeTownChapter, capeTownPractice } from '../content/source/cape-town-missions';
import { capeTownAdventure } from '../content/source/cape-town-story';
import {
  definitionsForReview as capeTownDefinitions,
  units as capeTownUnits,
} from '../content/source/cape-town-lessons';
import {
  challenges as capeTownChallenges,
  dependencies as capeTownDependencies,
} from '../content/source/cape-town-challenges';
import capeTownReview from '../content/source/cape-town-rpg-review.json';
import { nairobiChapter, nairobiPractice } from '../content/source/nairobi-missions';
import { nairobiAdventure } from '../content/source/nairobi-story';
import {
  definitionsForReview as nairobiDefinitions,
  units as nairobiUnits,
} from '../content/source/nairobi-lessons';
import {
  challenges as nairobiChallenges,
  dependencies as nairobiDependencies,
} from '../content/source/nairobi-challenges';
import nairobiReview from '../content/source/nairobi-rpg-review.json';
import { wellingtonChapter, wellingtonPractice } from '../content/source/wellington-missions';
import { wellingtonAdventure } from '../content/source/wellington-story';
import {
  definitionsForReview as wellingtonDefinitions,
  units as wellingtonUnits,
} from '../content/source/wellington-lessons';
import {
  challenges as wellingtonChallenges,
  dependencies as wellingtonDependencies,
} from '../content/source/wellington-challenges';
import wellingtonReview from '../content/source/wellington-rpg-review.json';
import { sydneyChapter, sydneyPractice } from '../content/source/sydney-missions';
import { sydneyAdventure } from '../content/source/sydney-story';
import { sydneyDefinitions, units as sydneyUnits } from '../content/source/sydney-lessons';
import {
  challenges as sydneyChallenges,
  dependencies as sydneyDependencies,
} from '../content/source/sydney-challenges';
import sydneyReview from '../content/source/sydney-rpg-review.json';
import { tokyoChapter, tokyoPractice } from '../content/source/tokyo-missions';
import { tokyoAdventure } from '../content/source/tokyo-story';
import { tokyoDefinitions, units as tokyoUnits } from '../content/source/tokyo-lessons';
import {
  challenges as tokyoChallenges,
  dependencies as tokyoDependencies,
} from '../content/source/tokyo-challenges';
import tokyoReview from '../content/source/tokyo-rpg-review.json';
import { singaporeChapter, singaporePractice } from '../content/source/singapore-missions';
import { singaporeAdventure } from '../content/source/singapore-story';
import { singaporeDefinitions, units as singaporeUnits } from '../content/source/singapore-lessons';
import {
  challenges as singaporeChallenges,
  dependencies as singaporeDependencies,
} from '../content/source/singapore-challenges';
import { cairoChapter, cairoPractice } from '../content/source/cairo-missions';
import { cairoAdventure } from '../content/source/cairo-story';
import { cairoDefinitions, units as cairoUnits } from '../content/source/cairo-lessons';
import {
  challenges as cairoChallenges,
  dependencies as cairoDependencies,
} from '../content/source/cairo-challenges';
import singaporeReview from '../content/source/singapore-rpg-review.json';
import cairoReview from '../content/source/cairo-rpg-review.json';
import { istanbulChapter, istanbulPractice } from '../content/source/istanbul-missions';
import { istanbulAdventure } from '../content/source/istanbul-story';
import { istanbulDefinitions, units as istanbulUnits } from '../content/source/istanbul-lessons';
import {
  challenges as istanbulChallenges,
  dependencies as istanbulDependencies,
} from '../content/source/istanbul-challenges';
import istanbulReview from '../content/source/istanbul-rpg-review.json';
import { parisChapter, parisPractice } from '../content/source/paris-missions';
import { parisAdventure } from '../content/source/paris-story';
import { parisDefinitions, units as parisUnits } from '../content/source/paris-lessons';
import {
  challenges as parisChallenges,
  dependencies as parisDependencies,
} from '../content/source/paris-challenges';
import parisReview from '../content/source/paris-rpg-review.json';
import { londonChapter, londonPractice } from '../content/source/london-missions';
import { londonAdventure } from '../content/source/london-story';
import { londonDefinitions, units as londonUnits } from '../content/source/london-lessons';
import {
  challenges as londonChallenges,
  dependencies as londonDependencies,
} from '../content/source/london-challenges';
import londonReview from '../content/source/london-rpg-review.json';
import { torontoChapter, torontoPractice } from '../content/source/toronto-missions';
import { torontoAdventure } from '../content/source/toronto-story';
import { torontoDefinitions, units as torontoUnits } from '../content/source/toronto-lessons';
import {
  challenges as torontoChallenges,
  dependencies,
} from '../content/source/toronto-challenges';
import torontoReview from '../content/source/toronto-rpg-review.json';

import { publicExercise } from '@lingoquest/offline-engine';
import {
  chapter,
  travelLesson,
  travelPracticeSteps,
} from '../packages/offline-engine/src/travel-content';
import { homeFoundationStory } from '../packages/offline-engine/src/chapter-story';
import { travelChallengePools } from '../packages/offline-engine/src/travel-challenge-pools';
import { travelPlacementItems } from '../packages/offline-engine/src/travel-placement-items';
import { placementQuestions } from '../packages/offline-engine/src/travel-placement';
import {
  homeFoundationLearningDefinitions,
  homeFoundationMissions,
  homeFoundationPractice,
} from '../content/source/home-foundation';
import homeReview from '../content/source/home-foundation-rpg-review.json';
import { mexicoChallengePools } from '../content/source/mexico-challenges';
import { mexicoChapter, mexicoPractice } from '../content/source/mexico-missions';
import { mexicoAdventure } from '../content/source/mexico-story';
import { mexicoLearningDefinitions, mexicoRefs } from '../content/source/mexico-prerequisites';
import { mexicoChallengeReviews } from '../content/source/prerequisites/mexico-challenges';
import mexicoReview from '../content/source/mexico-rpg-review.json';
import {
  cartagenaChallengePools,
  cartagenaChallengeReviews,
} from '../content/source/cartagena-challenges';
import { cartagenaChapter, cartagenaPractice } from '../content/source/cartagena-missions';
import { cartagenaAdventure } from '../content/source/cartagena-story';
import { cartagenaLearningDefinitions } from '../content/source/cartagena-prerequisites';
import { cuscoChapter } from '../content/source/cusco-missions';
import { cuscoPractice } from '../content/source/cusco-assessments';
import { cuscoAdventure } from '../content/source/cusco-story';
import { cuscoDefinitions } from '../content/source/cusco-lessons';
import { cuscoChallenges } from '../content/source/cusco-challenges';
import cuscoReview from '../content/source/cusco-rpg-review.json';
import cuscoChallengeDigests from '../content/source/cusco-challenge-review.json';
import { salvadorChapter } from '../content/source/salvador-missions';
import { salvadorAdventure } from '../content/source/salvador-story';
import { salvadorDefinitions } from '../content/source/salvador-lessons';
import { salvadorChallenges, salvadorPractice } from '../content/source/salvador-practice';
import salvadorReview from '../content/source/salvador-rpg-review.json';
import { lisbonChapter } from '../content/source/lisbon-missions';
import { lisbonAdventure } from '../content/source/lisbon-story';
import { lisbonDefinitions } from '../content/source/lisbon-lessons';
import { lisbonPractice, lisbonChallenges } from '../content/source/lisbon-practice';
import lisbonReview from '../content/source/lisbon-rpg-review.json';
import { miamiChapter } from '../content/source/miami-missions';
import { miamiAdventure } from '../content/source/miami-story';
import { miamiFormalDefinitions } from '../content/source/miami-lessons';
import { miamiPractice } from '../content/source/miami-practice';
import { miamiChallengePools, miamiChallengeReviews } from '../content/source/miami-challenges';
import miamiReview from '../content/source/miami-rpg-review.json';
import { hongKongChapter } from '../content/source/hong-kong-missions';
import { hongKongAdventure } from '../content/source/hong-kong-story';
import { hongKongFormalDefinitions } from '../content/source/hong-kong-lessons';
import { hongKongPractice } from '../content/source/hong-kong-practice';
import {
  hongKongChallengePools,
  hongKongChallengeReviews,
} from '../content/source/hong-kong-challenges';
import hongKongReview from '../content/source/hong-kong-rpg-review.json';
import { planScenarioPhrases } from '../packages/offline-engine/src/plan-scenario';
import { teamScenarioPhrases } from '../packages/offline-engine/src/team-scenario';
import { eventScenarioPhrases } from '../packages/offline-engine/src/event-scenario';
import { menuScenarioPhrases } from '../packages/offline-engine/src/scenario';
import cartagenaReview from '../content/source/cartagena-rpg-review.json';
import {
  formalDefinitions,
  teachingReferenceKey,
} from '../packages/offline-engine/src/learning-prerequisites';
import { canonicalLearningId } from '../packages/offline-engine/src/learning-registry';
import type { StoryDefinition } from '../packages/offline-engine/src/story';
import type {
  TravelChapter,
  TravelExerciseStep,
} from '../packages/offline-engine/src/travel-content';
import bundled from '../apps/mobile/src/content/bundled-course.json';
import {
  chapterLessonPhrases,
  type CoursePayload,
  type RpgAdventureAudit,
} from '@lingoquest/course-pack';

const {
  units: courseUnits,
  lessons: courseLessons,
  ...courseActivities
} = bundled.payload as CoursePayload;

function portableDefinitions(
  chapter: TravelChapter,
  practice: readonly TravelExerciseStep[],
  localLessonIds: readonly string[],
  audit: RpgAdventureAudit,
  retainedDefinitionIds: readonly string[] = [],
) {
  const local = formalDefinitions({
    lessons: Object.fromEntries(localLessonIds.map((id) => [id, courseLessons[id]])),
  });
  const reviewed = formalDefinitions({ lessons: courseLessons });
  const authored = new Set(audit.definitions.map(({ id }) => id));
  const references = [
    ...chapter.missions.flatMap(({ vocabulary, steps }) => [
      ...vocabulary.flatMap(({ teaches }) => teaches ?? []),
      ...steps.flatMap((step) =>
        step.type === 'teach'
          ? (step.instruction?.references ?? [])
          : step.type === 'exercise'
            ? (step.requires ?? [])
            : [],
      ),
    ]),
    ...practice.flatMap(({ requires }) => requires ?? []),
    ...Object.values(audit.challenges ?? {}).flatMap(({ requires }) => requires),
  ];
  return [
    ...audit.definitions,
    ...[...new Set(references.map(({ id }) => id))].flatMap((id) => {
      const definition = reviewed.get(id);
      if (local.has(id) || authored.has(id) || !definition) return [];
      const canonical = local.get(canonicalLearningId(id));
      if (
        canonical &&
        !retainedDefinitionIds.includes(id) &&
        definition.forms.every((form) =>
          canonical.forms.some(
            (localForm) =>
              teachingReferenceKey({ id: canonical.id, form: localForm }) ===
              teachingReferenceKey({ id, form }),
          ),
        )
      )
        return [];
      const { kind, labelEs, forms, examples } = definition;
      return [
        {
          id,
          kind,
          labelEs,
          forms,
          examples: examples.length ? examples : forms.map((en) => ({ en, es: labelEs })),
        },
      ];
    }),
  ];
}
function adventurePhrases({
  chapter,
  adventure,
  practice,
}: {
  chapter: TravelChapter;
  adventure: StoryDefinition;
  practice: readonly Pick<TravelExerciseStep, 'audio'>[];
}) {
  return [
    ...adventure.dialogues.flatMap(({ line }) => (line ? [line.en] : [])),
    ...(adventure.repairPhrases?.map(({ phrase }) => phrase.en) ?? []),
    ...chapter.missions.flatMap(({ vocabulary, steps, scenario }) => [
      ...(scenario && 'kind' in scenario && scenario.kind === 'plan'
        ? planScenarioPhrases(scenario)
        : []),
      ...vocabulary.flatMap(({ term, example }) => [term, example.en]),
      ...steps.flatMap((step) => {
        if (step.type === 'dialogue') return step.line ? [step.line.en] : [];
        if (step.type === 'teach') return step.examples.map(({ en }) => en);
        if (step.type === 'speak') return [step.phrase];
        return [
          step.audio,
          step.storyReply?.line.en,
          ...(step.storyReplies?.map(({ line }) => line.en) ?? []),
        ].filter((phrase): phrase is string => !!phrase);
      }),
    ]),
    ...practice.flatMap(({ audio }) => (audio ? [audio] : [])),
  ];
}

export function adventureNpcPhrases({ chapter }: { chapter: TravelChapter }) {
  return [
    ...new Set(
      chapter.missions
        .flatMap(({ scenario, steps }) => [
          ...(scenario
            ? !('kind' in scenario)
              ? menuScenarioPhrases(scenario)
              : scenario.kind === 'team'
                ? teamScenarioPhrases(scenario)
                : scenario.kind === 'plan'
                  ? planScenarioPhrases(scenario)
                  : scenario.kind === 'event'
                    ? eventScenarioPhrases(scenario)
                    : []
            : []),
          ...steps.flatMap((step) =>
            step.type === 'exercise'
              ? [step.storyReply?.line.en, ...(step.storyReplies?.map(({ line }) => line.en) ?? [])]
              : [],
          ),
        ])
        .filter((phrase): phrase is string => !!phrase),
    ),
  ];
}

const homeAudit: RpgAdventureAudit = {
  ...homeReview,
  definitions: homeFoundationLearningDefinitions,
};
const homeChapter: TravelChapter = {
  ...chapter,
  reviewedHomeCore: true,
  missions: [...chapter.missions, ...homeFoundationMissions],
};
const homePractice = [...travelPracticeSteps, ...homeFoundationPractice];
export const homeStory = {
  chapter: homeChapter,
  adventure: homeFoundationStory,
  practice: homePractice,
  audit: {
    ...homeAudit,
    definitions: portableDefinitions(
      homeChapter,
      homePractice,
      courseUnits.find(({ id }) => id === 'u01')!.lessons.map(({ id }) => id),
      homeAudit,
    ),
  },
  runtime: {
    lesson: travelLesson,
    placement: travelPlacementItems,
    challenges: travelChallengePools,
    course: courseActivities,
  },
};
const mexicoSupportingLessonIds = ['u03_l01', 'u03_l02'];
const mexicoAudit: RpgAdventureAudit = {
  ...mexicoReview,
  definitions: [...mexicoLearningDefinitions],
  challenges: Object.fromEntries(
    Object.entries(mexicoChallengeReviews).map(([id, entry]) => [
      id,
      { ...entry, requires: [...entry.requires] },
    ]),
  ),
};
export const mexicoStory = {
  chapter: mexicoChapter,
  adventure: mexicoAdventure,
  practice: mexicoPractice,
  supportingLessons: mexicoSupportingLessonIds.map((id) => courseLessons[id]),
  challenges: mexicoChallengePools,
  audit: {
    ...mexicoAudit,
    definitions: portableDefinitions(
      mexicoChapter,
      mexicoPractice,
      [
        ...(courseUnits.find(({ id }) => id === 'u02')?.lessons.map(({ id }) => id) ?? []),
        ...mexicoSupportingLessonIds,
      ],
      mexicoAudit,
      // Mexico shipped the textbook form before Home shared its learning evidence.
      // México publicó la forma del libro antes de compartir su evidencia con Casa.
      [mexicoRefs.am.id],
    ),
  },
};

const cartagenaSupportingLessonIds = ['u08_l01'];
const cartagenaAudit: RpgAdventureAudit = {
  ...cartagenaReview,
  definitions: [...cartagenaLearningDefinitions],
  challenges: Object.fromEntries(
    Object.entries(cartagenaChallengeReviews).map(([id, entry]) => [
      id,
      { ...entry, requires: [...entry.requires] },
    ]),
  ),
};
export const cartagenaStory = {
  chapter: cartagenaChapter,
  adventure: cartagenaAdventure,
  practice: cartagenaPractice,
  supportingLessons: cartagenaSupportingLessonIds.map((id) => courseLessons[id]),
  challenges: cartagenaChallengePools,
  audit: {
    ...cartagenaAudit,
    definitions: portableDefinitions(
      cartagenaChapter,
      cartagenaPractice,
      [
        ...(courseUnits.find(({ id }) => id === 'u03')?.lessons.map(({ id }) => id) ?? []),
        ...cartagenaSupportingLessonIds,
      ],
      cartagenaAudit,
    ),
  },
};

const cuscoAudit: RpgAdventureAudit = {
  ...cuscoReview,
  definitions: [...cuscoDefinitions],
  challenges: Object.fromEntries(
    Object.values(cuscoChallenges)
      .flat()
      .map(({ exercise, requires }) => [
        exercise.id,
        { requires, digest: (cuscoChallengeDigests as Record<string, string>)[exercise.id] },
      ]),
  ),
};
export const cuscoStory = {
  chapter: cuscoChapter,
  adventure: cuscoAdventure,
  practice: cuscoPractice,
  supportingLessons: [],
  challenges: {
    grammar_rush: cuscoChallenges.grammar_rush.map(({ exercise }) => exercise),
    cloze_battle: cuscoChallenges.cloze_battle.map(({ exercise }) => exercise),
    reading_quest: cuscoChallenges.reading_quest.map(({ exercise }) => exercise),
  },
  audit: {
    ...cuscoAudit,
    definitions: portableDefinitions(
      cuscoChapter,
      cuscoPractice,
      courseUnits.find(({ id }) => id === 'u04')!.lessons.map(({ id }) => id),
      cuscoAudit,
    ),
  },
};

const salvadorSupportingLessonIds = ['u03_l03'];
const salvadorAudit: RpgAdventureAudit = {
  ...salvadorReview,
  definitions: salvadorDefinitions,
};
export const salvadorStory = {
  chapter: salvadorChapter,
  adventure: salvadorAdventure,
  practice: salvadorPractice,
  supportingLessons: salvadorSupportingLessonIds.map((id) => courseLessons[id]),
  challenges: {
    grammar_rush: salvadorChallenges.grammar_rush.map(({ exercise }) => exercise),
    cloze_battle: salvadorChallenges.cloze_battle.map(({ exercise }) => exercise),
    reading_quest: salvadorChallenges.reading_quest.map(({ exercise }) => exercise),
  },
  audit: {
    ...salvadorAudit,
    definitions: portableDefinitions(
      salvadorChapter,
      salvadorPractice,
      [
        ...courseUnits.find(({ id }) => id === 'u05')!.lessons.map(({ id }) => id),
        ...salvadorSupportingLessonIds,
      ],
      salvadorAudit,
    ),
  },
};

const lisbonSteps = [
  ...lisbonChapter.missions.flatMap(({ steps }) => steps),
  ...lisbonPractice,
  ...Object.values(lisbonChallenges).flat(),
];
const lisbonReferenceIds = new Set(
  lisbonSteps.flatMap(
    (step) =>
      (step.type === 'teach'
        ? step.instruction?.references
        : step.type === 'exercise'
          ? step.requires
          : undefined
      )?.map(({ id }) => id) ?? [],
  ),
);
const lisbonAudit: RpgAdventureAudit = {
  ...lisbonReview,
  definitions: [
    ...lisbonDefinitions,
    ...salvadorDefinitions.filter(({ id }) => lisbonReferenceIds.has(id)),
    ...homeFoundationLearningDefinitions.filter(
      ({ id }) => id.startsWith('lex.number.') && lisbonReferenceIds.has(id),
    ),
  ],
};
export const lisbonStory = {
  chapter: lisbonChapter,
  adventure: lisbonAdventure,
  practice: lisbonPractice,
  supportingLessons: [],
  challenges: {
    grammar_rush: lisbonChallenges.grammar_rush.map(({ exercise }) => exercise),
    cloze_battle: lisbonChallenges.cloze_battle.map(({ exercise }) => exercise),
    reading_quest: lisbonChallenges.reading_quest.map(({ exercise }) => exercise),
  },
  audit: {
    ...lisbonAudit,
    definitions: portableDefinitions(
      lisbonChapter,
      lisbonPractice,
      courseUnits.find(({ id }) => id === 'u06')!.lessons.map(({ id }) => id),
      lisbonAudit,
    ),
  },
};

const miamiAudit: RpgAdventureAudit = {
  ...miamiReview,
  definitions: miamiFormalDefinitions,
  challenges: miamiChallengeReviews,
};
export const miamiStory = {
  chapter: miamiChapter,
  adventure: miamiAdventure,
  practice: miamiPractice,
  supportingLessons: [],
  challenges: miamiChallengePools,
  audit: {
    ...miamiAudit,
    definitions: portableDefinitions(
      miamiChapter,
      miamiPractice,
      courseUnits.find(({ id }) => id === 'u07')!.lessons.map(({ id }) => id),
      miamiAudit,
    ),
  },
};

const hongKongAudit: RpgAdventureAudit = {
  ...hongKongReview,
  definitions: hongKongFormalDefinitions,
  challenges: hongKongChallengeReviews,
};
export const hongKongStory = {
  chapter: hongKongChapter,
  adventure: hongKongAdventure,
  practice: hongKongPractice,
  supportingLessons: [],
  challenges: hongKongChallengePools,
  audit: {
    ...hongKongAudit,
    definitions: portableDefinitions(
      hongKongChapter,
      hongKongPractice,
      courseUnits.find(({ id }) => id === 'u08')!.lessons.map(({ id }) => id),
      hongKongAudit,
    ),
  },
};

export const torontoStory = {
  chapter: torontoChapter,
  adventure: torontoAdventure,
  practice: torontoPractice,
  supportingLessons: torontoUnits.map(({ lesson }) => lesson),
  challenges: torontoChallenges,
  audit: {
    teaching: torontoReview.teaching,
    assessments: torontoReview.assessments,
    definitions: torontoDefinitions,
    challenges: Object.fromEntries(
      Object.entries(torontoReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: dependencies[id] },
      ]),
    ),
  },
};

export const londonStory = {
  chapter: londonChapter,
  adventure: londonAdventure,
  practice: londonPractice,
  supportingLessons: londonUnits.map(({ lesson }) => lesson),
  challenges: londonChallenges,
  audit: {
    teaching: londonReview.teaching,
    assessments: londonReview.assessments,
    definitions: londonDefinitions,
    challenges: Object.fromEntries(
      Object.entries(londonReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: londonDependencies[id] },
      ]),
    ),
  },
};

export const antarcticaStory = {
  chapter: antarcticaChapter,
  adventure: antarcticaAdventure,
  practice: antarcticaPractice,
  supportingLessons: antarcticaUnits.map(({ lesson }) => lesson),
  challenges: antarcticaChallenges,
  audit: {
    teaching: antarcticaReview.teaching,
    assessments: antarcticaReview.assessments,
    definitions: antarcticaDefinitions,
    challenges: Object.fromEntries(
      Object.entries(antarcticaReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: antarcticaDependencies[id] },
      ]),
    ),
  },
};

export const capeTownStory = {
  chapter: capeTownChapter,
  adventure: capeTownAdventure,
  practice: capeTownPractice,
  supportingLessons: capeTownUnits.map(({ lesson }) => lesson),
  challenges: capeTownChallenges,
  audit: {
    teaching: capeTownReview.teaching,
    assessments: capeTownReview.assessments,
    definitions: capeTownDefinitions,
    challenges: Object.fromEntries(
      Object.entries(capeTownReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: capeTownDependencies[id] },
      ]),
    ),
  },
};

export const nairobiStory = {
  chapter: nairobiChapter,
  adventure: nairobiAdventure,
  practice: nairobiPractice,
  supportingLessons: nairobiUnits.map(({ lesson }) => lesson),
  challenges: nairobiChallenges,
  audit: {
    teaching: nairobiReview.teaching,
    assessments: nairobiReview.assessments,
    definitions: nairobiDefinitions,
    challenges: Object.fromEntries(
      Object.entries(nairobiReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: nairobiDependencies[id] },
      ]),
    ),
  },
};

export const wellingtonStory = {
  chapter: wellingtonChapter,
  adventure: wellingtonAdventure,
  practice: wellingtonPractice,
  supportingLessons: wellingtonUnits.map(({ lesson }) => lesson),
  challenges: wellingtonChallenges,
  audit: {
    teaching: wellingtonReview.teaching,
    assessments: wellingtonReview.assessments,
    definitions: wellingtonDefinitions,
    challenges: Object.fromEntries(
      Object.entries(wellingtonReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: wellingtonDependencies[id] },
      ]),
    ),
  },
};

export const sydneyStory = {
  chapter: sydneyChapter,
  adventure: sydneyAdventure,
  practice: sydneyPractice,
  supportingLessons: sydneyUnits.map(({ lesson }) => lesson),
  challenges: sydneyChallenges,
  audit: {
    teaching: sydneyReview.teaching,
    assessments: sydneyReview.assessments,
    definitions: sydneyDefinitions,
    challenges: Object.fromEntries(
      Object.entries(sydneyReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: sydneyDependencies[id] },
      ]),
    ),
  },
};

export const tokyoStory = {
  chapter: tokyoChapter,
  adventure: tokyoAdventure,
  practice: tokyoPractice,
  supportingLessons: tokyoUnits.map(({ lesson }) => lesson),
  challenges: tokyoChallenges,
  audit: {
    teaching: tokyoReview.teaching,
    assessments: tokyoReview.assessments,
    definitions: tokyoDefinitions,
    challenges: Object.fromEntries(
      Object.entries(tokyoReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: tokyoDependencies[id] },
      ]),
    ),
  },
};

export const singaporeStory = {
  chapter: singaporeChapter,
  adventure: singaporeAdventure,
  practice: singaporePractice,
  supportingLessons: singaporeUnits.map(({ lesson }) => lesson),
  challenges: singaporeChallenges,
  audit: {
    teaching: singaporeReview.teaching,
    assessments: singaporeReview.assessments,
    definitions: singaporeDefinitions,
    challenges: Object.fromEntries(
      Object.entries(singaporeReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: singaporeDependencies[id] },
      ]),
    ),
  },
};

export const cairoStory = {
  chapter: cairoChapter,
  adventure: cairoAdventure,
  practice: cairoPractice,
  supportingLessons: cairoUnits.map(({ lesson }) => lesson),
  challenges: cairoChallenges,
  audit: {
    teaching: cairoReview.teaching,
    assessments: cairoReview.assessments,
    definitions: cairoDefinitions,
    challenges: Object.fromEntries(
      Object.entries(cairoReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: cairoDependencies[id] },
      ]),
    ),
  },
};

export const istanbulStory = {
  chapter: istanbulChapter,
  adventure: istanbulAdventure,
  practice: istanbulPractice,
  supportingLessons: istanbulUnits.map(({ lesson }) => lesson),
  challenges: istanbulChallenges,
  audit: {
    teaching: istanbulReview.teaching,
    assessments: istanbulReview.assessments,
    definitions: istanbulDefinitions,
    challenges: Object.fromEntries(
      Object.entries(istanbulReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: istanbulDependencies[id] },
      ]),
    ),
  },
};

export const parisStory = {
  chapter: parisChapter,
  adventure: parisAdventure,
  practice: parisPractice,
  supportingLessons: parisUnits.map(({ lesson }) => lesson),
  challenges: parisChallenges,
  audit: {
    teaching: parisReview.teaching,
    assessments: parisReview.assessments,
    definitions: parisDefinitions,
    challenges: Object.fromEntries(
      Object.entries(parisReview.challenges).map(([id, digest]) => [
        id,
        { digest, requires: parisDependencies[id] },
      ]),
    ),
  },
};

type AuthoredAdventure =
  | typeof antarcticaStory
  | typeof capeTownStory
  | typeof nairobiStory
  | typeof wellingtonStory
  | typeof sydneyStory
  | typeof tokyoStory
  | typeof singaporeStory
  | typeof cairoStory
  | typeof istanbulStory
  | typeof parisStory
  | typeof londonStory
  | typeof torontoStory
  | typeof homeStory
  | typeof mexicoStory
  | typeof cartagenaStory
  | typeof cuscoStory
  | typeof salvadorStory
  | typeof lisbonStory
  | typeof miamiStory
  | typeof hongKongStory;

export function reviewedAdventure(story: AuthoredAdventure) {
  if (!('runtime' in story)) return story;
  const legacyPracticeIds = new Set(travelPracticeSteps.map(({ id }) => id));
  return {
    ...story,
    chapter: {
      ...story.chapter,
      missions: story.chapter.missions.filter(({ foundationObjectiveId }) => foundationObjectiveId),
    },
    practice: story.practice.filter(({ id }) => !legacyPracticeIds.has(id)),
  };
}

export const chapterAdventures = new Map<
  string,
  {
    story: AuthoredAdventure;
    phrases: string[];
    properNames?: string[];
    reuseAudioFrom?: string[];
    legacyNpcAudio?: true;
    productionVoice?: true;
    identityDeclarations?: RpgAdventureAudit['definitions'];
  }
>([
  [
    homeStory.chapter.id,
    {
      story: homeStory,
      productionVoice: true,
      properNames: ['Ana', 'ULZ', 'ZUL'],
      phrases: [
        ...adventurePhrases(homeStory),
        ...placementQuestions(publicExercise).flatMap(({ audio }) => (audio ? [audio] : [])),
        'Hi! My name is Sam.',
        'Hi! I am',
        // Retain the clip used by open Home revision 3 sessions.
        // Conserva el audio de las sesiones abiertas de Home revisión 3.
        'Nice to meet you! Can you help me find the bus stop?',
      ],
    },
  ],
  [
    mexicoStory.chapter.id,
    {
      story: mexicoStory,
      properNames: ['Clara', 'Sol', 'Mexico City', 'Ana', 'Nora', 'Eli', 'Eva', 'Luz'],
      phrases: [
        ...adventurePhrases(mexicoStory),
        ...chapterLessonPhrases([], mexicoStory.supportingLessons),
      ],
    },
  ],
  [
    cartagenaStory.chapter.id,
    {
      story: cartagenaStory,
      properNames: [
        'Cartagena',
        'Cusco',
        'Colombia',
        'Colombian',
        'Sam',
        'Luz',
        'Mar',
        'Alba',
        'Leo',
      ],
      reuseAudioFrom: ['home', 'mexico'],
      phrases: [
        ...adventurePhrases(cartagenaStory),
        ...chapterLessonPhrases([], cartagenaStory.supportingLessons),
      ],
    },
  ],
  [
    cuscoStory.chapter.id,
    {
      story: cuscoStory,
      properNames: ['Cusco', 'Nora', 'Ana', 'Diego', 'Sam', 'Luz'],
      reuseAudioFrom: ['home', 'mexico', 'colombia'],
      phrases: adventurePhrases(cuscoStory),
    },
  ],
  [
    lisbonStory.chapter.id,
    {
      story: lisbonStory,
      legacyNpcAudio: true,
      identityDeclarations: lisbonDefinitions,
      properNames: ['Belém', 'Lisbon', 'Bia', 'Noah', 'Mia', 'Eva', 'Leo'],
      reuseAudioFrom: ['home', 'mexico', 'colombia', 'peru', 'brazil'],
      phrases: adventurePhrases(lisbonStory),
    },
  ],
  [
    salvadorStory.chapter.id,
    {
      story: salvadorStory,
      reuseAudioFrom: ['home', 'mexico', 'colombia', 'peru'],
      phrases: [
        ...adventurePhrases(salvadorStory),
        ...chapterLessonPhrases([], salvadorStory.supportingLessons),
      ],
    },
  ],
  [
    miamiStory.chapter.id,
    {
      story: miamiStory,
      productionVoice: true,
      identityDeclarations: miamiFormalDefinitions,
      properNames: [
        'Miami',
        'Lisbon',
        'Hong Kong',
        'Pérez Art Museum Miami',
        'Oleta River State Park',
        'Kim',
        'Nico',
        'Sam',
        'Luz',
        'Ana',
        'Luis',
        'Eva',
        'Leo',
      ],
      phrases: adventurePhrases(miamiStory),
    },
  ],
  [
    hongKongStory.chapter.id,
    {
      story: hongKongStory,
      productionVoice: true,
      identityDeclarations: hongKongFormalDefinitions,
      properNames: [
        'Hong Kong',
        'Kowloon',
        'Central',
        'MTR',
        'Star Ferry',
        'Toronto',
        'Omar',
        'Nina',
        'Riley',
        'Alex',
        'Vera',
        'Noah',
        'Ari',
        'Kai',
        'Jo',
        'Avery',
        'Ali',
      ],
      phrases: adventurePhrases(hongKongStory),
    },
  ],
  [
    torontoChapter.id,
    {
      story: torontoStory,
      productionVoice: true,
      identityDeclarations: torontoDefinitions,
      properNames: ['Toronto', 'Canada', 'T', 'A', 'B', 'C', 'D'],
      phrases: adventurePhrases(torontoStory),
    },
  ],
  [
    antarcticaChapter.id,
    {
      story: antarcticaStory,
      productionVoice: true,
      identityDeclarations: antarcticaDefinitions,
      properNames: ['Ushuaia', 'Antarctica'],
      phrases: adventurePhrases(antarcticaStory),
    },
  ],
  [
    capeTownChapter.id,
    {
      story: capeTownStory,
      productionVoice: true,
      identityDeclarations: capeTownDefinitions,
      properNames: ['Cape Town', 'Nairobi', 'Antarctica'],
      phrases: adventurePhrases(capeTownStory),
    },
  ],
  [
    nairobiChapter.id,
    {
      story: nairobiStory,
      productionVoice: true,
      identityDeclarations: nairobiDefinitions,
      properNames: ['Nairobi', 'Wellington', 'Cape Town', 'June', 'A', 'B'],
      phrases: adventurePhrases(nairobiStory),
    },
  ],
  [
    wellingtonChapter.id,
    {
      story: wellingtonStory,
      productionVoice: true,
      identityDeclarations: wellingtonDefinitions,
      properNames: [
        'Wellington',
        'Sam',
        'Luz',
        'Nairobi',
        'C1',
        'D1',
        'T1',
        'S1',
        'V1',
        'P1',
        'R1',
      ],
      phrases: adventurePhrases(wellingtonStory),
    },
  ],
  [
    sydneyChapter.id,
    {
      story: sydneyStory,
      productionVoice: true,
      identityDeclarations: sydneyDefinitions,
      properNames: ['Sydney', 'Bondi', 'Circular Quay', 'Sam', 'Luz', 'May', 'Mia', 'Leo'],
      phrases: adventurePhrases(sydneyStory),
    },
  ],
  [
    tokyoChapter.id,
    {
      story: tokyoStory,
      productionVoice: true,
      identityDeclarations: tokyoDefinitions,
      properNames: ['Tokyo', 'Sydney'],
      phrases: adventurePhrases(tokyoStory),
    },
  ],
  [
    singaporeChapter.id,
    {
      story: singaporeStory,
      productionVoice: true,
      identityDeclarations: singaporeDefinitions,
      properNames: ['Singapore', 'Tokyo', 'Ana', 'Ben'],
      phrases: adventurePhrases(singaporeStory),
    },
  ],
  [
    cairoChapter.id,
    {
      story: cairoStory,
      productionVoice: true,
      identityDeclarations: cairoDefinitions,
      properNames: ['Cairo', 'Egypt', 'Singapore', 'Ana', 'Ben'],
      phrases: adventurePhrases(cairoStory),
    },
  ],
  [
    istanbulChapter.id,
    {
      story: istanbulStory,
      productionVoice: true,
      identityDeclarations: istanbulDefinitions,
      properNames: ['Istanbul', 'Bosphorus', 'Cairo', 'BQ'],
      phrases: adventurePhrases(istanbulStory),
    },
  ],
  [
    parisChapter.id,
    {
      story: parisStory,
      productionVoice: true,
      identityDeclarations: parisDefinitions,
      properNames: ['Paris', 'Istanbul'],
      phrases: adventurePhrases(parisStory),
    },
  ],
  [
    londonChapter.id,
    {
      story: londonStory,
      productionVoice: true,
      identityDeclarations: londonDefinitions,
      properNames: [
        'London',
        'Holborn',
        'Bank',
        'Liverpool Street',
        'Oxford Circus',
        'Bond Street',
        'Central',
      ],
      phrases: adventurePhrases(londonStory),
    },
  ],
]);
