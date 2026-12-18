import { attemptSchema } from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import { assessGallery } from './gallery-assessment';
import type { OfflineState } from './index';
import type { LearningEvidence } from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';

function candidate(event: LearningEvidence) {
  return (
    event.materialVersion === 'tokyo:7' &&
    event.activity === 'answer' &&
    event.format === 'short_text' &&
    ['story', 'study', 'remediation', 'review'].includes(event.source) &&
    ((event.outcome === 'context_mismatch' &&
      event.error === 'gallery_limit' &&
      event.exerciseId.startsWith('tokyo-conditional')) ||
      (event.outcome === 'incorrect' &&
        ((event.error === 'gallery_rather' && event.exerciseId === 'tokyo-offer-confirm') ||
          (event.error === 'gallery_link' && event.exerciseId.startsWith('tokyo-summary')))) ||
      (event.outcome === 'ungradable' &&
        !event.error &&
        ['tokyo-delivery', 'tokyo-conditional'].includes(event.exerciseId))) &&
    !event.previousIdentity &&
    !event.languageOutcome &&
    !event.practiceKey &&
    event.contextId === event.exerciseId &&
    /^tokyo-(conditional|offer|delivery|summary)(-(guided|confirm|later))?$/.test(event.exerciseId)
  );
}
export function hasTokyoCorrections(state: OfflineState) {
  return state.unifiedLearning.evidence.some(candidate);
}

// Preserve the original attempt. Neutralize only an attributable false penalty.
// Se conserva el intento original y se retira solo la penalización comprobada.
export function migrateTokyoEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  for (const event of state.unifiedLearning.evidence) {
    if (!candidate(event) || !Object.hasOwn(state.attempts, event.id)) continue;
    const item = exercises.get(event.exerciseId);
    if (
      !item?.reviewedDigest ||
      item.version !== 'tokyo:8' ||
      item.step.lessonId !== event.materialId ||
      !item.step.exercise.projectEnglish ||
      item.step.exercise.learning?.contextId !== event.contextId ||
      (event.error
        ? event.targets.length !== 1 ||
          event.targets[0].targetId !== item.step.exercise.skillId ||
          event.targets[0].dimension !==
            (event.error === 'gallery_limit' ? 'writing' : 'grammar_production')
        : event.targets.length !== 0)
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
      submitted.clientAttemptId !== event.id ||
      submitted.lessonId !== event.materialId ||
      submitted.exerciseId !== event.exerciseId ||
      JSON.stringify(submitted) !== fingerprint
    )
      continue;
    const originalError = event.error;
    const verdict = assessGallery(item.step, submitted.answer);
    if (!event.error) {
      if (verdict.outcome !== 'target') continue;
    } else {
      if (
        event.error === 'gallery_limit'
          ? verdict.outcome !== 'communication_only'
          : event.error === 'gallery_rather'
            ? verdict.error !== 'gallery_preference'
            : verdict.error !== 'gallery_paragraph' && verdict.error !== 'gallery_grouping'
      )
        continue;
      event.previousIdentity = { targets: event.targets, error: event.error, errors: event.errors };
      event.targets = [];
      delete event.error;
      event.errors = [];
      event.languageOutcome = 'ungradable';
    }

    // A pending turn still needs submission and a reply. Keep it assisted and restore the draft.
    // El turno aún requiere envío y respuesta. Se conserva el borrador como reintento con apoyo.
    const progress = state.chapterProgress?.tokyo;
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
        !active.result ||
        active.result.errorType !== originalError ||
        active.result.outcome !== event.outcome
      )
        continue;
      active.token = 'tk8-' + sha256Hex(fingerprint);
      active.retry = true;
      delete active.result;
    }
  }
}
