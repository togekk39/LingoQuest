import type { CourseData, CourseExercise } from '../../packages/offline-engine/src';
import type { AdventureChallengeReview } from '../../packages/offline-engine/src/challenge-learning';
import {
  miamiClozePrompts,
  miamiGrammarPrompts,
  miamiReadingPrompts,
  type MiamiChallengeTopic,
} from './miami-challenge-prompts';
import { miamiForms as f, miamiLessonIds, miamiReferences, miamiWordsFor } from './miami-lessons';
import reviewDigests from './miami-challenge-review.json';

type Mode = keyof CourseData['challengePools'];
type Prompt =
  | (typeof miamiGrammarPrompts)[number]
  | (typeof miamiClozePrompts)[number]
  | (typeof miamiReadingPrompts)[number];

const primary = { ever: f.ever, whenPast: f.whenPast, ready: f.ready };

function item(mode: Mode, prompt: Prompt) {
  const { id: name, topic, patterns, promptEs, answer, feedbackEs } = prompt;
  const id = `miami-challenge-${mode}-${name}`;
  const reading = 'passage' in prompt;
  const cloze = 'verb' in prompt;
  const choices = reading ? [prompt.distractor] : cloze ? [] : [...prompt.distractors];
  if (!cloze) choices.splice(prompt.position, 0, answer);
  const skillId = primary[topic].id;
  const lesson: MiamiChallengeTopic | 'question' = patterns.includes('question')
    ? 'question'
    : topic;
  const exercise: CourseExercise = {
    id,
    type: reading ? 'meaning' : cloze ? 'cloze' : 'single_choice',
    promptEs,
    difficulty: 7,
    skillId,
    requiredLessonIds: [miamiLessonIds[lesson]],
    feedbackEs,
    acceptedAnswers: [answer],
    ...(reading ? { passage: prompt.passage } : { sentence: prompt.sentence }),
    ...(!cloze && {
      optionsLanguage: reading ? ('es' as const) : ('en' as const),
      options: choices.map((text, index) => ({ id: String(index), text })),
      correctOptionId: String(prompt.position),
    }),
    ...(!reading && {
      dimension: cloze ? ('grammar_production' as const) : ('grammar_understanding' as const),
    }),
    learning: {
      conceptId: skillId,
      skill: reading ? 'reading' : 'grammar',
      contextId: `miami.challenge.${mode}.${name}`,
      evidence: cloze ? 'production' : 'understanding',
    },
  };
  const english = reading
    ? [prompt.passage]
    : cloze
      ? [prompt.sentence.replace('___', answer), prompt.verb]
      : choices.map((fill) => prompt.sentence.replace('___', fill));
  const requires = miamiReferences(
    primary[topic],
    ...patterns.map((pattern) => f[pattern]),
    patterns.includes('question') ? f.perfectQuestion : undefined,
    patterns.includes('whenDid') ? f.did : undefined,
    ...miamiWordsFor(english).flatMap(({ teaches }) => teaches ?? []),
  );
  return { exercise, requires };
}

export const miamiChallengeItems = {
  grammar_rush: miamiGrammarPrompts.map((prompt) => item('grammar_rush', prompt)),
  cloze_battle: miamiClozePrompts.map((prompt) => item('cloze_battle', prompt)),
  reading_quest: miamiReadingPrompts.map((prompt) => item('reading_quest', prompt)),
};

export const miamiChallengePools: CourseData['challengePools'] = {
  grammar_rush: miamiChallengeItems.grammar_rush.map(({ exercise }) => exercise),
  cloze_battle: miamiChallengeItems.cloze_battle.map(({ exercise }) => exercise),
  reading_quest: miamiChallengeItems.reading_quest.map(({ exercise }) => exercise),
};

const digests: Record<string, string> = reviewDigests;
export const miamiChallengeReviews: Record<string, AdventureChallengeReview> = Object.fromEntries(
  Object.values(miamiChallengeItems)
    .flat()
    .map(({ exercise, requires }) => [exercise.id, { digest: digests[exercise.id], requires }]),
);
