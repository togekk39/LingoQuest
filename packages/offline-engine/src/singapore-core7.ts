import { attemptSchema, judgeAnswer } from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';

function candidate(event: LearningEvidence) {
  return (
    event.materialVersion === 'singapore:7' &&
    event.materialId === 'lq-singapore-followup.checkback' &&
    event.activity === 'answer' &&
    event.format === 'short_text' &&
    event.outcome === 'context_mismatch' &&
    event.error === 'followup_material' &&
    !event.previousIdentity &&
    !event.languageOutcome &&
    !event.practiceKey &&
    event.contextId === event.exerciseId &&
    /^singapore-(check|relay|condition|inform|message|sample|ticket)(-(guided|confirm|later))?$/.test(
      event.exerciseId,
    )
  );
}
export function hasSingaporeCorrections(state: OfflineState) {
  return state.unifiedLearning.evidence.some(candidate);
}

// Preserve the original attempt. Neutralize only an attributable false material penalty.
// Se conserva el intento original y se retira solo la penalización de material comprobada.
export function migrateSingaporeEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  for (const event of state.unifiedLearning.evidence) {
    if (!candidate(event) || !Object.hasOwn(state.attempts, event.id)) continue;
    const item = exercises.get(event.exerciseId);
    if (
      !item?.reviewedDigest ||
      item.version !== 'singapore:8' ||
      item.step.lessonId !== event.materialId ||
      !item.step.exercise.timelineEnglish ||
      item.step.exercise.learning?.contextId !== event.contextId ||
      event.targets.length !== 1 ||
      event.targets[0].targetId !== item.step.exercise.skillId ||
      event.targets[0].dimension !== 'writing'
    )
      continue;
    const { fingerprint, result } = state.attempts[event.id];
    if (result.correct || result.outcome !== event.outcome || result.errorType !== event.error)
      continue;
    let submitted;
    try {
      submitted = attemptSchema.parse(JSON.parse(fingerprint));
    } catch {
      continue;
    }
    const text = submitted.answer.text;
    if (
      !text ||
      !/\b(?:symptom notes|recording sample)\b/i.test(
        text.normalize('NFKC').replace(/\s+/g, ' '),
      ) ||
      submitted.clientAttemptId !== event.id ||
      submitted.lessonId !== event.materialId ||
      submitted.exerciseId !== event.exerciseId ||
      JSON.stringify(submitted) !== fingerprint
    )
      continue;
    const outcome = judgeAnswer(item.step.exercise, submitted.answer);
    if (outcome !== 'target' && outcome !== 'communication_only') continue;
    event.previousIdentity = { targets: event.targets, error: event.error, errors: event.errors };
    event.targets = [];
    delete event.error;
    event.errors = [];
    event.languageOutcome = 'ungradable';

    // A pending turn still needs submission and a reply. Keep it assisted and restore the draft.
    // El turno aún requiere envío y respuesta. Se conserva el borrador como reintento con apoyo.
    const progress = state.chapterProgress?.singapore;
    const path =
      event.source === 'story'
        ? progress?.travel
        : event.source === 'study'
          ? progress?.study
          : undefined;
    for (const active of [path?.active, ...Object.values(path?.paused ?? {})]) {
      if (
        !active ||
        active.finished ||
        active.token !== event.id ||
        active.stepId !== event.exerciseId ||
        active.answer.text !== text ||
        active.result?.errorType !== 'followup_material' ||
        active.result.outcome !== event.outcome
      )
        continue;
      active.token = 'sg8-' + sha256Hex(fingerprint);
      active.retry = true;
      delete active.result;
    }
  }
}
