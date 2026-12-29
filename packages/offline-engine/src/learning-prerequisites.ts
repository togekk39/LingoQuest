import type { Translation } from '@lingoquest/contracts';
import { canonicalStringify, sha256Hex, type RpgFormalDefinition } from '@lingoquest/course-pack';
import {
  homeExercises,
  homeReviewExercises,
  homeReviewGlosses,
  homeTargets,
  homeTeaching,
  previousRouteTeaching,
  previousRouteExercises,
  sharedNameQuestion,
} from '../../../content/source/prerequisites/published-travel';
import {
  formalTargetReference,
  textbookExerciseDependencies,
  textbookExerciseDigest,
  textbookFormalTargets,
  textbookTeachingDigest,
} from '../../../content/source/prerequisites/textbook-dependencies';
import { textbookPatterns } from '../../../content/source/prerequisites/textbook-patterns';
import { textbookReview } from '../../../content/source/prerequisites/textbook-review';
import {
  home26Variants,
  previousMeetingDigest,
  previousRouteSteps,
  reviewedHomeReview,
  reviewedHomeSteps,
} from '../../../content/source/prerequisites/published-travel-review';
import { referenceKey, type PrerequisiteReference } from '../../course-pack/src/prerequisites';
import type { CourseData, CourseExercise, CourseLesson } from './index';
import {
  recordUnifiedEvidence,
  unifiedMasteryKey,
  type LearningEvidence,
  type UnifiedEvidenceTarget,
  type UnifiedLearningState,
} from './learning-evidence';
import { canonicalLearningId, exerciseEvidenceTargets } from './learning-registry';
import { exactRpgAnswerEvidence } from './rpg-answer-evidence';
import type { TravelExerciseStep, TravelStep, TravelVocabulary } from './travel-content';

export type TeachingReference = PrerequisiteReference;
export type ReviewInstruction = {
  sections: { title: string; examples: Translation[] }[];
  teaches: TeachingReference[];
};
export type FormalDefinition = RpgFormalDefinition;

// Mexico published this textbook definition before Home shared its "am" evidence.
// México publicó esta definición del libro antes de compartir la evidencia de "am" con Casa.
const publishedMexicoAm = {
  id: 'form.u01_l01.1',
  kind: 'lexical',
  labelEs: 'soy (con I)',
  forms: ['am'],
  examples: [{ en: 'am', es: 'soy (con I)' }],
} satisfies FormalDefinition;

export function isRetainedChapterDefinition(chapterId: string, definition: FormalDefinition) {
  return (
    chapterId === 'mexico' &&
    definition.id === publishedMexicoAm.id &&
    canonicalStringify(definition) === canonicalStringify(publishedMexicoAm)
  );
}

export function rpgTeachingDigest(
  step: Extract<TravelStep, { type: 'teach' }>,
  visibleWords: readonly TravelVocabulary[],
) {
  return sha256Hex(canonicalStringify({ step, vocabulary: visibleWords }));
}

export function rpgAssessmentDigest(step: TravelExerciseStep) {
  return sha256Hex(canonicalStringify(step));
}

const normalizeForm = (form: string) =>
  form.normalize('NFC').replace(/[’‘]/g, "'").trim().toLowerCase();

const textbookHomeEquivalences: Readonly<Record<string, TeachingReference>> = {
  'lex.home.name': { id: 'lex.u01_l01_v07', form: 'name' },
  'form.u01_l01.3': { id: 'home.introduce', form: "I'm" },
  'form.u01_l01.5': { id: 'home.introduce', form: 'My name is' },
  'form.u01_l01.6': { id: 'home.introduce', form: "My name's" },
  'pattern.u01_l01.first': { id: 'home.introduce', form: 'I am' },
};

export function teachingReferenceKey(reference: TeachingReference) {
  const form = reference.form === undefined ? undefined : normalizeForm(reference.form);
  if (reference.id === 'pattern.u01_l01.first' && form === 'i + am + nombre')
    return referenceKey({ id: 'home.i-am', form: 'i am' });
  const id =
    reference.id === 'lex.u01_l01_v01' || reference.id === 'lex.u01_l01_v02'
      ? 'home.greeting-word'
      : canonicalLearningId(reference.id);
  return referenceKey({ id, form });
}

export function homeFormalReferences(itemId: string, word?: string): TeachingReference[] {
  const teaching = Object.hasOwn(homeTeaching, itemId)
    ? homeTeaching[itemId as keyof typeof homeTeaching]
    : Object.hasOwn(previousRouteTeaching, itemId)
      ? previousRouteTeaching[itemId as keyof typeof previousRouteTeaching]
      : undefined;
  if (!teaching) return [];
  const { teaches } = teaching;
  return teaches.filter(
    ({ form }) =>
      word === undefined || (form !== undefined && normalizeForm(form) === normalizeForm(word)),
  );
}

export function reviewedHomeInstruction(step: TravelStep | undefined, word?: string) {
  if (step?.type !== 'teach') return [];
  const digest = sha256Hex(canonicalStringify(step));
  return reviewedHomeSteps[step.id] === digest ||
    previousRouteSteps[step.id] === digest ||
    (step.id === 'hello_meet' && digest === previousMeetingDigest)
    ? homeFormalReferences(step.id, word)
    : [];
}

export function reviewedHomeRequirements(step: TravelExerciseStep, forReview = false) {
  const key = forReview ? step.exercise.id : step.id;
  const digests = forReview ? reviewedHomeReview : reviewedHomeSteps;
  const dependencies: Readonly<Record<string, readonly TeachingReference[]>> = forReview
    ? homeReviewExercises
    : homeExercises;
  const digest = rpgAssessmentDigest(step);
  if (previousRouteSteps[key] === digest && digests[key] !== digest)
    return previousRouteExercises[key];
  if (
    (digests[key] !== digest && home26Variants[key] !== digest) ||
    !Object.hasOwn(dependencies, key)
  )
    return;
  return dependencies[key];
}

function legacyHomeLesson(event: LearningEvidence) {
  return event.materialId === 'travel_home' &&
    (event.source === 'story' || event.source === 'study') &&
    event.id.startsWith('home:') &&
    !event.id.includes(':word:') &&
    event.materialVersion === 'home:7' &&
    ['hello', 'bus', 'bag'].includes(event.contextId)
    ? homeFormalReferences(event.exerciseId)
    : [];
}

export function formalTeachingKeys(
  state: UnifiedLearningState,
  materialVersion?: string,
): ReadonlySet<string> {
  const keys = new Set<string>();
  for (const event of state.evidence) {
    if (
      event.activity !== 'introduced' ||
      event.format !== 'instruction' ||
      (event.source !== 'story' && event.source !== 'study' && event.source !== 'review')
    )
      continue;
    const chapterId = event.materialVersion.split(':')[0];
    if (chapterId !== 'home' && event.id.startsWith(`${chapterId}:`)) continue;
    const legacyReferences =
      materialVersion === event.materialVersion && event.previousIdentity?.teaches;
    for (const ref of legacyReferences || event.teaches || legacyHomeLesson(event)) {
      keys.add(teachingReferenceKey(ref));
      const equivalent =
        Object.hasOwn(textbookHomeEquivalences, ref.id) && textbookHomeEquivalences[ref.id];
      if (equivalent) keys.add(teachingReferenceKey(equivalent));
    }
  }
  return keys;
}

// A translation in the prompt is not a teaching receipt.
// Una traducción en la consigna no equivale a un registro de enseñanza.
export function homeReviewContextReady(exerciseId: string, taught: ReadonlySet<string>) {
  const gloss = Object.hasOwn(homeReviewGlosses, exerciseId) && homeReviewGlosses[exerciseId];
  return !gloss || taught.has(teachingReferenceKey(gloss.target));
}

function reviewedTeaching(lesson: CourseLesson) {
  return (
    !!lesson.grammar &&
    !!lesson.vocabulary &&
    textbookReview[lesson.id]?.teaching === textbookTeachingDigest(lesson)
  );
}

export function textbookFormalReferences(
  lesson: CourseLesson,
  stage: 'vocabulary' | 'grammar',
  wordId?: string,
): TeachingReference[] {
  const grammar = lesson.grammar;
  if (!grammar || !reviewedTeaching(lesson)) return [];
  const {
    vocabulary,
    forms,
    grammar: rule,
    patterns,
  } = textbookFormalTargets({ ...lesson, grammar });
  const taught =
    stage === 'grammar'
      ? [rule, ...forms, ...patterns]
      : vocabulary.filter(({ id }) => !wordId || id === `lex.${wordId}`);
  return taught.map(formalTargetReference);
}

export function formalDefinitions(
  content: Pick<CourseData, 'lessons'>,
  archived: readonly CourseLesson[] = [],
  authored: readonly RpgFormalDefinition[] = [],
) {
  const definitions = new Map<string, FormalDefinition>();
  for (const target of homeTargets) {
    const labelEs = target.kind === 'lexical' ? target.senseEs : target.descriptionEs;
    definitions.set(target.id, {
      ...target,
      labelEs,
      forms: 'forms' in target ? [...target.forms] : [],
      examples: [],
    });
  }
  for (const lesson of [...archived, ...Object.values(content.lessons)]) {
    const { grammar, vocabulary: words } = lesson;
    if (!grammar || !words || !reviewedTeaching(lesson)) continue;
    const {
      vocabulary,
      forms,
      grammar: rule,
      patterns,
    } = textbookFormalTargets({ ...lesson, grammar });
    for (const [index, word] of vocabulary.entries())
      definitions.set(word.id, {
        ...word,
        labelEs: word.senseEs,
        examples: [words[index].example],
      });
    for (const form of forms)
      definitions.set(form.id, { ...form, labelEs: form.senseEs, examples: [] });
    definitions.set(rule.id, {
      ...rule,
      labelEs: rule.descriptionEs,
      forms: [],
      examples: grammar.examples,
    });
    for (const [index, pattern] of patterns.entries()) {
      const en = textbookPatterns[lesson.id].patterns[index][2];
      const example =
        grammar.examples.find((entry) => entry.en === en) ??
        grammar.taughtForms?.find((entry) => entry.en === en);
      definitions.set(pattern.id, {
        ...pattern,
        labelEs: pattern.descriptionEs,
        examples: example ? [example] : [],
      });
    }
  }
  for (const target of authored)
    if (!definitions.has(target.id)) definitions.set(target.id, target);
  return definitions;
}

export function exactRpgReferences(
  refs: readonly TeachingReference[] | undefined,
  definitions: ReadonlyMap<string, FormalDefinition>,
): refs is readonly TeachingReference[] {
  if (!refs?.length) return false;
  if (new Set(refs.map(teachingReferenceKey)).size !== refs.length) return false;
  return refs.every(({ id, form }) => {
    const target = definitions.get(id) ?? definitions.get(canonicalLearningId(id));
    if (!target) return false;
    if (target.kind === 'grammar') return form === undefined;
    return (
      form !== undefined &&
      target.forms.some((entry) => normalizeForm(entry) === normalizeForm(form))
    );
  });
}

export function exactRpgAssessment(
  step: TravelExerciseStep,
  definitions: ReadonlyMap<string, FormalDefinition>,
) {
  if (!exactRpgReferences(step.requires, definitions) || !step.targets?.length) return false;
  if (!exactRpgAnswerEvidence(step)) return false;
  const declaredTargets = new Set(step.targets.map(unifiedMasteryKey));
  const turn = step.scenarioTurn;
  const eventTurn = turn && 'eventTargets' in turn ? turn : undefined;
  const mappedErrorTargets =
    turn?.action === 'plan' || turn?.action === 'preparation' || turn?.action === 'route';
  const errorTargets =
    !mappedErrorTargets && turn && 'errorTargets' in turn ? (turn.errorTargets ?? []) : [];
  const contextualErrors = mappedErrorTargets
    ? Object.values(turn.errorTargets ?? {}).map((targets) => ({ targets }))
    : [];
  for (const { targets } of [
    ...(step.scenarioTurn && 'formTargets' in step.scenarioTurn
      ? (step.scenarioTurn.formTargets ?? [])
      : []),
    ...Object.values(
      step.scenarioTurn?.action === 'plan' || step.scenarioTurn?.action === 'preparation'
        ? step.scenarioTurn.targets
        : {},
    ).map((targets) => ({ targets })),
    ...(eventTurn?.eventTargets ?? []),
    ...(step.scenarioTurn?.action === 'team' ? (step.scenarioTurn.taskTargets ?? []) : []),
    ...(turn?.action === 'route'
      ? turn.answers.map(({ targets }) => ({ targets: targets ?? [] }))
      : []),
    ...errorTargets,
    ...contextualErrors,
    ...Object.values(step.errorTargets ?? {}).map((targets) => ({ targets })),
  ]) {
    const keys = targets.map(unifiedMasteryKey);
    if (new Set(keys).size !== keys.length || keys.some((key) => !declaredTargets.has(key)))
      return false;
  }
  if (
    errorTargets.some(({ targets }) =>
      targets.some(
        ({ dimension }) => dimension !== 'grammar_production' && dimension !== 'vocabulary_recall',
      ),
    )
  )
    return false;
  const { exercise } = step;
  const writes =
    !exercise.options?.length && ['short_text', 'cloze', 'correction'].includes(exercise.type);
  const supportedReorder = exercise.type === 'reorder' && exercise.learning?.guided;
  const ids = new Set(step.requires.map(({ id }) => canonicalLearningId(id)));
  if (step.lessonId === 'travel_home') {
    for (const ref of step.requires) {
      if (ref.id !== 'home.greeting-word') continue;
      if (ref.form === 'Hi') ids.add('lex.u01_l01_v02');
      if (ref.form === 'Hello') ids.add('lex.u01_l01_v01');
    }
  }
  const seen = new Set<string>();
  return step.targets.every(({ targetId, dimension }) => {
    const target = canonicalLearningId(targetId);
    const key = `${dimension}:${target}`;
    if (!ids.has(target) || seen.has(key)) return false;
    if (dimension === 'listening' && !step.audio) return false;
    if (dimension === 'speaking') return false;
    if (dimension === 'reading' && !exercise.passage && !exercise.sentence) return false;
    if ((dimension === 'writing' || dimension === 'vocabulary_recall') && !writes) return false;
    if (dimension === 'grammar_production' && !writes && !supportedReorder) return false;
    seen.add(key);
    return true;
  });
}

export function rpgIntroductionTargets(
  teaches: readonly TeachingReference[],
  definitions: ReadonlyMap<string, FormalDefinition>,
): UnifiedEvidenceTarget[] {
  const targets = new Map<string, UnifiedEvidenceTarget>();
  for (const { id } of teaches) {
    const targetId = canonicalLearningId(id);
    const kind = (definitions.get(id) ?? definitions.get(targetId))?.kind;
    const dimension = kind === 'lexical' ? 'vocabulary_recognition' : 'grammar_understanding';
    targets.set(targetId, { targetId, dimension });
  }
  return [...targets.values()];
}

export function reviewPrerequisites(
  content: Pick<CourseData, 'lessons'>,
  lesson: CourseLesson,
  exercise: CourseExercise,
  taught: ReadonlySet<string>,
  definitions = formalDefinitions(content, [lesson]),
  authoredRequirements?: readonly TeachingReference[],
): { missing: TeachingReference[]; instruction?: ReviewInstruction } | undefined {
  let requires = authoredRequirements;
  // Older archived reviews did not declare the word from the other mission.
  // Los repasos archivados antes no declaraban la palabra de la otra misión.
  if (lesson.id === 'travel_home' && requires && Object.hasOwn(homeReviewGlosses, exercise.id)) {
    const { target } = homeReviewGlosses[exercise.id];
    if (!requires.some((ref) => teachingReferenceKey(ref) === teachingReferenceKey(target)))
      requires = [...requires, target];
  }
  if (!requires && lesson.id === 'travel_home') {
    if (Object.hasOwn(homeReviewExercises, exercise.id))
      requires = homeReviewExercises[exercise.id as keyof typeof homeReviewExercises];
    else if (Object.hasOwn(homeExercises, exercise.id))
      requires = homeExercises[exercise.id as keyof typeof homeExercises];
  } else if (
    !requires &&
    textbookReview[lesson.id]?.exercises[exercise.id] === textbookExerciseDigest(exercise)
  ) {
    const dependencies = textbookExerciseDependencies(lesson.id, exercise, (id) => {
      const definition = definitions.get(id);
      return { id, form: definition?.forms[0] };
    });
    if (dependencies)
      requires = [
        ...dependencies.vocabularyAndForms,
        ...dependencies.patterns,
        ...(dependencies.grammar ? [dependencies.grammar] : []),
      ];
  }
  if (!requires?.length) return undefined;

  const missing = requires.filter((ref) => !taught.has(teachingReferenceKey(ref)));
  if (!missing.length) return { missing };
  const sections = missing.flatMap((ref) => {
    const definition =
      definitions.get(ref.id) ??
      definitions.get(canonicalLearningId(ref.id)) ??
      (lesson.id === 'travel_home' &&
      ref.id === sharedNameQuestion.id &&
      sharedNameQuestion.kind === 'lexical'
        ? { ...sharedNameQuestion, labelEs: sharedNameQuestion.senseEs, examples: [] }
        : undefined);
    if (
      !definition ||
      (definition.kind === 'grammar'
        ? ref.form !== undefined
        : !ref.form ||
          !definition.forms.some((form) => normalizeForm(form) === normalizeForm(ref.form!)))
    )
      return [];
    return [
      {
        title: ref.form ? `${ref.form} · ${definition.labelEs}` : definition.labelEs,
        examples: definition.examples,
      },
    ];
  });
  return {
    missing,
    instruction: sections.length === missing.length ? { sections, teaches: missing } : undefined,
  };
}

// One draft can need new instruction after an upgrade. Keep the first receipt and deduplicate each revision.
// Un borrador puede requerir otra explicación tras actualizar. Conserva el primer registro y evita duplicados por revisión.
export function preparationId(state: UnifiedLearningState, id: string, version: string) {
  const first = state.evidence.find((event) => event.id === id);
  return first && first.materialVersion !== version ? `${id}:${version}` : id;
}

export function recordReviewInstruction(
  state: UnifiedLearningState,
  lesson: CourseLesson,
  exercise: CourseExercise,
  instruction: ReviewInstruction,
  now: number,
  id: string,
  version: string,
  authoredTargets?: readonly UnifiedEvidenceTarget[],
) {
  return recordUnifiedEvidence(state, {
    id: preparationId(state, `review-teaching:${id}`, version),
    source: 'review',
    materialId: lesson.id,
    exerciseId: exercise.id,
    materialVersion: version,
    timestamp: now,
    contextId: lesson.id,
    format: 'instruction',
    activity: 'introduced',
    aids: ['guided'],
    retry: false,
    independent: false,
    targets: authoredTargets ? [...authoredTargets] : exerciseEvidenceTargets(exercise, lesson.id),
    teaches: instruction.teaches,
  });
}
