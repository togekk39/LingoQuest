import { attemptSchema, judgeAnswer } from '@lingoquest/contracts';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';

function candidate(event: LearningEvidence) {
  return (
    event.materialVersion === 'rome:21' &&
    event.activity === 'answer' &&
    event.format === 'short_text' &&
    !event.previousIdentity &&
    !event.error &&
    !event.languageOutcome &&
    !event.practiceKey &&
    (event.outcome === 'target' || event.outcome === 'communication_only') &&
    /^istanbul-(complaint|reference|delivery)(-(guided|confirm|later))?$/.test(event.exerciseId)
  );
}
export function hasIstanbulCorrections(state: OfflineState) {
  return state.unifiedLearning.evidence.some(candidate);
}

// Recheck only a recoverable success against its original, audited Core 21 item.
// Se revisa solo un acierto recuperable con su actividad original auditada del núcleo 21.
export function migrateIstanbulEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  for (const event of state.unifiedLearning.evidence) {
    if (!candidate(event) || !Object.hasOwn(state.attempts, event.id)) continue;
    const item = exercises.get(event.exerciseId);
    if (
      !item?.reviewedDigest ||
      item.version !== event.materialVersion ||
      item.step.lessonId !== event.materialId
    )
      continue;
    const ex = item.step.exercise;
    if (
      ex.learning?.contextId !== event.contextId ||
      !event.targets.length ||
      event.targets.some(
        (t) =>
          t.targetId !== ex.skillId ||
          (t.dimension !== 'writing' && t.dimension !== 'grammar_production'),
      )
    )
      continue;
    const { fingerprint, result } = state.attempts[event.id];
    if (
      result.outcome !== event.outcome ||
      result.correct !== (event.outcome === 'target') ||
      result.errorType
    )
      continue;
    let input;
    try {
      input = attemptSchema.parse(JSON.parse(fingerprint));
    } catch {
      continue;
    }
    if (
      input.clientAttemptId !== event.id ||
      input.exerciseId !== event.exerciseId ||
      input.lessonId !== event.materialId ||
      JSON.stringify(input) !== fingerprint
    )
      continue;
    const text = input.answer.text?.normalize('NFKC');
    if (
      !text?.includes('?') ||
      judgeAnswer(ex, { text }) !== 'ungradable' ||
      judgeAnswer(ex, { text: text.replaceAll('?', ' ') }) !== event.outcome
    )
      continue;
    event.previousIdentity = {
      targets: event.targets,
      errors: event.errors,
      teaches: event.teaches,
    };
    event.targets = [];
    event.languageOutcome = 'ungradable';
  }
}
