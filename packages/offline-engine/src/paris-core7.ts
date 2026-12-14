import { attemptSchema, exerciseAnswerKey, judgeAnswer } from '@lingoquest/contracts';
import { canonicalStringify } from '@lingoquest/course-pack';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';
import { evaluateVisit, visitPracticeMessage } from './museum';
import { assessMuseum } from './museum-assessment';
import type { TravelChapter } from './travel-content';

function candidate(event: LearningEvidence) {
  return (
    event.materialVersion === 'paris:7' &&
    event.outcome === 'incorrect' &&
    !event.previousIdentity &&
    (event.error === 'relative_order' || event.error === 'visitor_reason')
  );
}

export function hasParisCorrections(state: OfflineState) {
  return state.unifiedLearning.evidence.some(candidate);
}

function correction(
  event: LearningEvidence,
  state: OfflineState,
  chapter: TravelChapter,
  id: () => string,
  exercises: ReadonlyMap<string, ChapterPractice>,
): LearningEvidence {
  const item = exercises.get(event.exerciseId);
  if (
    !candidate(event) ||
    !item?.reviewedDigest ||
    item.chapterId !== 'paris' ||
    item.version !== 'paris:8' ||
    event.activity !== 'answer' ||
    event.format !== 'short_text' ||
    event.practiceKey ||
    event.identityMismatch ||
    event.languageOutcome ||
    !event.error ||
    !Object.hasOwn(state.attempts, event.id) ||
    !state.attempts[event.id]?.result
  )
    return event;
  const { step } = item;
  const { exercise } = step;
  const context = exercise.learning?.contextId;
  const plain = event.error === 'relative_order';
  const expected = step.errorTargets?.[event.error];
  if (
    !exercise.museumEnglish ||
    (step.visitTurn
      ? !['story', 'study'].includes(event.source)
      : !['story', 'study', 'review', 'remediation'].includes(event.source)) ||
    step.id !== event.exerciseId ||
    exercise.id !== event.exerciseId ||
    step.lessonId !== event.materialId ||
    item.lesson.id !== event.materialId ||
    !context ||
    event.contextId !== context ||
    !expected ||
    expected.length !== 1 ||
    expected[0].targetId !== exercise.skillId ||
    expected[0].dimension !== (plain ? 'grammar_production' : 'writing') ||
    canonicalStringify(expected) !== canonicalStringify(event.targets) ||
    (plain
      ? !/^paris-(guess|artists)(-guided|-confirm|-later)?$/.test(step.id)
      : !exercise.museumReasons?.length)
  )
    return event;
  const { fingerprint, result } = state.attempts[event.id];
  if (
    result.outcome !== 'incorrect' ||
    result.correct !== false ||
    result.communicationOnly ||
    result.identityMismatch ||
    result.errorType !== event.error
  )
    return event;
  let input;
  try {
    input = attemptSchema.parse(JSON.parse(fingerprint));
  } catch {
    return event;
  }
  const { answer } = input;
  if (
    !answer.text ||
    (input.hintUsed && !event.aids.length) ||
    input.clientAttemptId !== event.id ||
    input.exerciseId !== event.exerciseId ||
    input.lessonId !== event.materialId ||
    JSON.stringify(input) !== fingerprint
  )
    return event;
  const progress = state.chapterProgress?.paris;
  const study = event.source === 'study';
  const travel = study ? progress?.study : event.source === 'story' ? progress?.travel : undefined;
  const active = travel?.active;
  const saved =
    active?.token === event.id
      ? active
      : Object.values(travel?.paused ?? {}).find((entry) => entry.token === event.id);
  if (
    saved &&
    (saved.contentRevision !== 7 ||
      saved.finished ||
      saved.stepId !== step.id ||
      chapter.missions.find((m) => m.id === saved.missionId)?.steps[saved.step]?.id !== step.id ||
      saved.answer.text !== answer.text ||
      !saved.result ||
      saved.result.outcome !== event.outcome ||
      saved.result.errorType !== event.error ||
      saved.result.correct)
  )
    return event;

  if (plain) {
    // Reproduce the old insertion only to prove the defect on a newly reviewed statement.
    // Reproduce la inserción anterior solo para comprobar el defecto en un enunciado revisado.
    const key = exerciseAnswerKey(exercise, answer.text);
    const repaired = key.replace(
      /^((?:the )?(?:artists|musicians)|(?:an?|the) (?:exhibit|workshop)) (shows|features|teaches|work|make|carve|paint|play) /,
      '$1 that $2 ',
    );
    if (
      repaired === key ||
      judgeAnswer(exercise, answer) !== 'communication_only' ||
      judgeAnswer(exercise, { text: repaired }) !== 'target'
    )
      return event;
  } else {
    // A later decision cannot identify a past summary. Replay only the same open turn.
    // Una decisión posterior no identifica un resumen anterior. Se repite solo el mismo turno abierto.
    const prior = { ...step, exercise: { ...exercise, museumReasons: undefined } };
    const visit = saved === active ? travel?.visit : saved?.pausedVisit;
    if (step.visitTurn === 'send') {
      if (!saved || !visit?.original || visit.sent || !chapter.museum) return event;
      const { visitor, message } = visit.original;
      const guest = chapter.museum.visitors.findIndex((v) => v.name === visitor);
      if (message === visitPracticeMessage) {
        if (!study || !visit.snapshot || guest !== 0) return event;
      } else {
        const original = exercises.get('paris-recommend');
        if (
          !original?.reviewedDigest ||
          exerciseAnswerKey({ ...original.step.exercise, museumReasons: undefined }, message) !==
            'frame:' + guest
        )
          return event;
      }
    }
    const replay = (version: typeof step) =>
      saved && step.visitTurn && chapter.museum
        ? evaluateVisit(chapter.museum, visit, version, answer, study).verdict
        : assessMuseum(version, answer);
    const before = replay(prior);
    const after = replay(step);
    if (
      before?.outcome !== 'incorrect' ||
      before.error !== event.error ||
      (after?.outcome !== 'target' && after?.outcome !== 'communication_only')
    )
      return event;
  }
  if (saved) {
    saved.token = id();
    saved.retry = true;
    delete saved.result;
  }
  return {
    ...event,
    previousIdentity: {
      targets: event.targets,
      error: event.error,
      errors: event.errors,
      languageOutcome: event.languageOutcome,
    },
    targets: [],
    error: undefined,
    errors: [],
    languageOutcome: 'ungradable',
  };
}

export function migrateParisEvidence(
  state: OfflineState,
  chapter: TravelChapter,
  exercises: ReadonlyMap<string, ChapterPractice>,
  id: () => string,
) {
  if (chapter.id !== 'paris' || chapter.revision !== 8 || !hasParisCorrections(state)) return;
  state.unifiedLearning.evidence = state.unifiedLearning.evidence.map((event) =>
    correction(event, state, chapter, id, exercises),
  );
}
