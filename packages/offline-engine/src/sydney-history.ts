import {
  attemptSchema,
  exercisePhraseKey,
  feedbackExample,
  judgeAnswer,
  matchMessageFrame,
} from '@lingoquest/contracts';
import { sha256Hex } from '@lingoquest/course-pack';
import type { OfflineState } from './index';
import {
  getUnifiedMastery,
  recordUnifiedEvidence,
  unifiedMasteryKey,
  type LearningEvidence,
} from './learning-evidence';
import type { ChapterPractice } from './learning-persistence';
import type { TeachingReference } from './learning-prerequisites';
import { assessRisk, riskQuestionForm } from './risk-assessment';
import type { TravelCheckpoint } from './travel';
import type { TravelExerciseStep } from './travel-content';

// Confirmation clears the pending error. Transfer still requires the construction that was repaired.
// La confirmación resuelve el error. La transferencia aún requiere la estructura que se corrigió.
export function requiresIndirectOrder(
  learning: OfflineState['unifiedLearning'],
  step: TravelExerciseStep,
) {
  if (!riskQuestionForm(step.id)?.indirectOnly) return false;
  const mastery = getUnifiedMastery(learning, step.exercise.skillId, 'grammar_production');
  return !!mastery.errorCounts.question_order;
}

// A displayed text is evidence of exposure even if the learner never answers.
// Un texto visible cuenta como exposición aunque el estudiante nunca responda.
export function recordSourceExposure(
  learning: OfflineState['unifiedLearning'],
  item: ChapterPractice | undefined,
  source: LearningEvidence['source'],
  token: string,
  now: number,
  kind: 'transcript' | 'reading',
) {
  if (
    !item?.reviewedDigest ||
    !['australia', 'new-zealand', 'kenya', 'south-africa', 'antarctica'].includes(item.chapterId)
  )
    return;
  const { step } = item;
  const shown = kind === 'transcript' ? step.transcript : step.exercise.passage;
  if (!shown || !step.lessonId) return;
  recordUnifiedEvidence(learning, {
    id:
      (item.chapterId === 'australia'
        ? 'sydney-'
        : item.chapterId === 'antarctica'
          ? 'antarctica-'
          : item.chapterId === 'south-africa'
            ? 'cape-'
            : item.chapterId === 'kenya'
              ? 'nairobi-'
              : 'wellington-') +
      kind +
      ':' +
      token +
      ':' +
      now,
    source,
    materialId: step.lessonId,
    materialVersion: item.version,
    exerciseId: step.id,
    contextId: step.id,
    timestamp: now,
    modelShownDigest: sha256Hex(shown),
    format: step.exercise.type,
    activity: 'introduced',
    aids: kind === 'transcript' ? ['transcript'] : [],
    retry: false,
    independent: false,
    targets: [],
  });
}

const sydneyVersion = /^australia:(20|21|22|23|24|25|26|27|28|29|30)$/;
function recentTranscript(e: LearningEvidence, step: TravelExerciseStep, now: number) {
  return (
    e.activity === 'introduced' &&
    e.exerciseId === step.id &&
    e.contextId === step.id &&
    e.materialId === step.lessonId &&
    sydneyVersion.test(e.materialVersion) &&
    e.timestamp <= now &&
    now - e.timestamp < 86_400_000 &&
    e.aids.includes('transcript') &&
    !!step.transcript &&
    e.modelShownDigest === sha256Hex(step.transcript)
  );
}

// Compare the actual wording within a shared answer frame.
// Se compara la redacción de cada respuesta dentro de un marco común.
export function copiedSydneyExample(
  prior: readonly LearningEvidence[],
  step: TravelExerciseStep,
  text: string | undefined,
  now: number,
  exercises: ReadonlyMap<string, ChapterPractice>,
  attempts: OfflineState['attempts'],
) {
  if (step.transcript) return prior.some((e) => recentTranscript(e, step, now));
  if (!step.exercise.projectEnglish || !text) return false;
  const key = (s: string) => exercisePhraseKey(step.exercise, s).replace(/ \?$/, '');
  const actual = key(text);
  // Read complete claims from this stage's frames. Reports mark boundaries explicitly
  // to keep locations attached. Other frames end each sentence with punctuation.
  // Toma datos completos de los modelos de esta etapa. Los informes marcan los límites
  // para conservar los lugares. Otros modelos cierran cada oración con puntuación.
  const completeClaim = (part: string, includeDetails: boolean) => {
    const { messageFrames, messageDetails, acceptedAnswers } = step.exercise;
    if (
      includeDetails &&
      messageDetails &&
      matchMessageFrame(part, messageDetails, key, false, messageDetails)
    )
      return true;
    for (const frame of messageFrames?.slice(0, acceptedAnswers.length) ?? []) {
      let start = 0;
      for (const [i, slot] of frame.entries()) {
        const boundary = messageDetails
          ? slot.length === 1 && slot[0] === ''
          : slot.every((phrase) => /[.!?]$/.test(phrase));
        if (!boundary) continue;
        const end = messageDetails ? i : i + 1;
        if (
          end > start &&
          matchMessageFrame(part, [frame.slice(start, end)], key, false, messageDetails)
        )
          return true;
        start = i + 1;
      }
    }
    return false;
  };
  // A copied answer still counts as shown when surrounded by other facts. Ignore incidental overlap.
  // Una respuesta copiada sigue contando como vista entre otros datos. Se omiten coincidencias parciales.
  const copied = (source?: string, includeDetails = true) =>
    !!source &&
    (key(source) === actual ||
      source.split(/[.!?]\s+|\n+/).some((sentence) => {
        const part = key(sentence);
        if (!part) return false;
        if (part === actual) return true;
        if (!(' ' + actual + ' ').includes(' ' + part + ' ')) return false;
        return completeClaim(part, includeDetails);
      }));
  return prior.some((e, index) => {
    if (!sydneyVersion.test(e.materialVersion) || e.timestamp > now) return false;
    const recent = now - e.timestamp < 86_400_000;
    // A vocabulary refresher is a model for the requested claim. Source texts also provide
    // optional supporting facts that can be quoted verbatim.
    // El repaso de vocabulario sirve de modelo para el dato solicitado. Los textos fuente
    // también aportan datos opcionales que se pueden citar literalmente.
    if (e.activity === 'introduced' && e.format === 'instruction')
      return (
        recent &&
        e.teaches?.some(({ id, form }) => id.startsWith('lex.sydney-') && copied(form, false))
      );
    if (e.contextId !== e.exerciseId) return false;
    const source = exercises.get(e.exerciseId);
    if (!source?.reviewedDigest || source.step.lessonId !== e.materialId) return false;
    if (e.activity === 'introduced') {
      const passage = source.step.exercise.passage;
      if (passage && e.id.startsWith('sydney-reading:'))
        return recent && e.modelShownDigest === sha256Hex(passage) && copied(passage);
      return recentTranscript(e, source.step, now) && copied(source.step.transcript);
    }
    if (e.activity !== 'answer') return false;
    if (
      e.modelShownAt !== undefined &&
      e.modelShownAt >= e.timestamp &&
      e.modelShownAt <= now &&
      now - e.modelShownAt < 86_400_000
    ) {
      if (e.source === 'review' || e.source === 'remediation') {
        // Review feedback can select a different model for the requested construction.
        // El repaso puede mostrar otro modelo según la construcción solicitada.
        const receipt = verifiedAttempt(
          e.previousIdentity ? { ...e, error: e.previousIdentity.error } : e,
          attempts,
        );
        const model = receipt && feedbackExample(receipt.result);
        if (
          model &&
          e.modelShownDigest === sha256Hex(model) &&
          copied(model) &&
          judgeAnswer(source.step.exercise, { text: model }) === 'target'
        )
          return true;
      } else if ((e.source === 'story' || e.source === 'study') && source.step.riskTurn) {
        const models = source.step.exercise.acceptedAnswers;
        if (e.modelShownDigest) {
          if (models.some((m) => sha256Hex(m) === e.modelShownDigest && copied(m))) return true;
        } else if (
          /^australia:(20|21|22|23)$/.test(e.materialVersion) &&
          ['closure', 'gusts', 'unknown'].includes(source.step.riskTurn)
        ) {
          // Only these prior fixed models have a verified fallback across the supported reports.
          // Solo estos modelos fijos anteriores tienen un ejemplo predeterminado verificado.
          const receipt = verifiedAttempt(e, attempts);
          const model = receipt && (receipt.result.acceptedAnswer ?? models[0]);
          if (model && models.includes(model) && copied(model)) return true;
        }
      }
    }
    if (!recent) return false;
    // Older versions marked automatic feedback on the next retry. Require both receipts.
    // Las versiones anteriores marcaban el ejemplo en el reintento. Se exigen ambos registros.
    if (
      /^australia:(20|21|22|23|24)$/.test(e.materialVersion) &&
      !e.modelShownAt &&
      (e.source === 'story' || e.source === 'study') &&
      ['closure', 'gusts', 'unknown'].includes(source.step.riskTurn ?? '') &&
      e.outcome !== 'target'
    ) {
      const failed = verifiedAttempt(e, attempts);
      const example = failed && feedbackExample(failed.result);
      if (example && source.step.exercise.acceptedAnswers.includes(example) && copied(example)) {
        const retry = prior
          .slice(index + 1)
          .find(
            (r) =>
              r.source === e.source && r.exerciseId === e.exerciseId && r.activity === 'answer',
          );
        if (
          retry?.retry &&
          retry.aids.includes('answer_shown') &&
          retry.materialId === e.materialId &&
          retry.contextId === e.contextId &&
          retry.timestamp >= e.timestamp &&
          retry.timestamp <= now &&
          verifiedAttempt(retry, attempts)
        )
          return true;
      }
    }
    // A recording alone does not establish that its transcript was displayed.
    // Escuchar la grabación no implica que se haya mostrado la transcripción.
    return (
      copied(source.step.exercise.passage) ||
      (e.aids.includes('transcript') && copied(source.step.transcript))
    );
  });
}

function verifiedAttempt(event: LearningEvidence, attempts: OfflineState['attempts']) {
  if (!Object.hasOwn(attempts, event.id)) return;
  const { fingerprint, result } = attempts[event.id];
  if (
    result.outcome !== event.outcome ||
    result.errorType !== event.error ||
    result.correct !== (event.outcome === 'target')
  )
    return;
  try {
    const input = attemptSchema.parse(JSON.parse(fingerprint));
    if (
      input.answer.text &&
      input.clientAttemptId === event.id &&
      input.exerciseId === event.exerciseId &&
      input.lessonId === event.materialId &&
      JSON.stringify(input) === fingerprint
    )
      return { fingerprint, result, input, text: input.answer.text };
  } catch {
    return;
  }
}

// A corrected report can be resubmitted verbatim without learning an unused optional attribution.
// Se puede reenviar el informe corregido sin estudiar una atribución opcional que no se usó.
export function canResubmitSydneyReport(
  state: OfflineState,
  step: TravelExerciseStep,
  checkpoint: TravelCheckpoint,
  missing: readonly TeachingReference[],
) {
  const text = checkpoint.answer.text;
  if (
    !checkpoint.retry ||
    !text ||
    !step.exercise.messageDetails ||
    step.id !== checkpoint.stepId ||
    !/^syd\d+-[a-f0-9]{64}$/.test(checkpoint.token) ||
    !missing.every((ref) => ref.id.startsWith('lex.') && ref.form)
  )
    return false;
  const words = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? [];
  const learned = new Set(
    step.requires
      ?.filter((ref) => ref.id.startsWith('lex.') && !missing.includes(ref))
      .flatMap((ref) => words(ref.form ?? '')),
  );
  const required = new Set(words(text));
  if (missing.some((ref) => words(ref.form!).some((w) => required.has(w) && !learned.has(w))))
    return false;
  return state.unifiedLearning.evidence.some((event) => {
    if (
      event.exerciseId !== step.id ||
      event.materialId !== step.lessonId ||
      !sydneyVersion.test(event.materialVersion) ||
      !event.previousIdentity ||
      event.languageOutcome !== 'ungradable' ||
      event.error
    )
      return false;
    const receipt = verifiedAttempt(
      { ...event, error: event.previousIdentity.error },
      state.attempts,
    );
    return (
      receipt?.text === text && checkpoint.token.endsWith('-' + sha256Hex(receipt.fingerprint))
    );
  });
}

function candidate(event: LearningEvidence) {
  return (
    /^australia:(20|21|22|23|24|25|26|27|28|29)$/.test(event.materialVersion) &&
    event.activity === 'answer' &&
    event.format === 'short_text' &&
    ['story', 'study', 'review', 'remediation'].includes(event.source) &&
    event.contextId === event.exerciseId &&
    !event.practiceKey &&
    /^sydney-(closure|unknown|gusts|update|although|whereas|even|follow|notify|first|propose|request|dispatch|revise|defend|trigger|askRoom|capacity|move|objection|amend|announce|precaution|unless)(-(guided|confirm|later))?$/.test(
      event.exerciseId,
    ) &&
    ((event.previousIdentity?.error === 'risk_location' &&
      event.languageOutcome === 'ungradable' &&
      event.outcome === 'context_mismatch' &&
      !event.error &&
      !event.targets.length) ||
      ((!event.previousIdentity ||
        (event.previousIdentity.error === 'risk_location' && event.error === 'risk_location')) &&
        !event.languageOutcome &&
        ((event.outcome === 'target' && !event.error) ||
          (event.outcome === 'ungradable' && !event.error) ||
          (event.outcome === 'context_mismatch' &&
            (event.error === 'risk_status' ||
              event.error === 'risk_location' ||
              event.error === 'risk_source')) ||
          (event.outcome === 'incorrect' && event.error === 'risk_first'))))
  );
}
export function hasSydneyCorrections(state: OfflineState) {
  if (state.unifiedLearning.evidence.some(candidate)) return true;
  const saved = [
    state.travelQuickReview,
    ...Object.values(state.travelReviewCheckpoints ?? {}),
  ].filter((q) => q?.exerciseId.startsWith('sydney-'));
  return (
    saved.some((q) => q?.answer.text && !q.result) ||
    (saved.some((q) => q?.remediation) &&
      state.unifiedLearning.evidence.some(
        (event) => event.exerciseId.startsWith('sydney-') && event.previousIdentity?.error,
      ))
  );
}

// A parked hint belongs only to the first duplicate after the restored failure and its guided repair.
// Una pista guardada solo corresponde a la primera copia tras el error recuperado y su práctica guiada.
function hintedDuplicate(state: OfflineState, index: number, item: ChapterPractice) {
  const history = state.unifiedLearning.evidence;
  const event = history[index];
  const error = 'risk_location';
  const reviewKey = 'writing:' + item.step.exercise.skillId;
  if (
    !/^australia:(29|30)$/.test(item.version) ||
    event.materialVersion !== 'australia:27' ||
    event.source !== 'remediation' ||
    event.retry ||
    !event.exerciseId.endsWith('-confirm') ||
    event.remediates?.length !== 1 ||
    event.remediates[0] !== error ||
    !item.step.exercise.learning?.remediates?.includes(error)
  )
    return false;
  const parked = Object.entries(state.travelReviewCheckpoints ?? {}).some(
    ([slot, q]) =>
      slot === 'sydney-draft:' + q.token &&
      q.token !== event.id &&
      q.hint &&
      q.retry &&
      q.reason === 'practice' &&
      q.answer.text &&
      !q.result &&
      !q.remediation &&
      q.exerciseId === event.exerciseId &&
      q.lessonId === event.materialId &&
      q.reviewKey === reviewKey,
  );
  if (!parked) return false;
  const [failure, guided] = history
    .slice(0, index)
    .filter(
      (e) => e.activity === 'answer' && e.targets.some((t) => unifiedMasteryKey(t) === reviewKey),
    )
    .slice(-2);
  return !!(
    failure?.error === error &&
    failure.previousIdentity?.error === error &&
    failure.materialId === event.materialId &&
    /^australia:(24|25)$/.test(failure.materialVersion) &&
    guided?.materialId === event.materialId &&
    (guided.materialVersion === failure.materialVersion ||
      guided.materialVersion === 'australia:25') &&
    failure.timestamp <= guided.timestamp &&
    guided.timestamp <= event.timestamp &&
    guided.exerciseId === event.exerciseId.replace(/-confirm$/, '-guided') &&
    guided.source === 'remediation' &&
    guided.outcome === 'target' &&
    guided.remediates?.includes(error) &&
    guided.aids.includes('guided') &&
    verifiedAttempt(failure, state.attempts) &&
    verifiedAttempt(guided, state.attempts)
  );
}

// Core 26 converted some open repairs to practice. A restored diagnosis needs its original draft.
// El núcleo 26 convirtió algunas correcciones en prácticas. Un diagnóstico recuperado necesita su borrador.
function restoreLocationRepair(state: OfflineState, slot: string, item: ChapterPractice) {
  const checkpoints = state.travelReviewCheckpoints!;
  const saved = checkpoints[slot];
  const error = 'risk_location';
  const { skillId, learning } = item.step.exercise;
  if (
    !saved.retry ||
    saved.reason !== 'practice' ||
    saved.reviewKey !== 'writing:' + skillId ||
    !learning?.remediates?.includes(error)
  )
    return;
  const mastery = getUnifiedMastery(state.unifiedLearning, skillId, 'writing');
  if (!mastery.pendingErrors.includes(error)) return;
  const failure = [...state.unifiedLearning.evidence]
    .reverse()
    .find(
      (e) => e.error === error && e.targets.some((t) => unifiedMasteryKey(t) === saved.reviewKey),
    );
  if (
    failure?.previousIdentity?.error !== error ||
    failure.materialId !== saved.lessonId ||
    !verifiedAttempt(failure, state.attempts)
  )
    return;
  const phase = mastery.remediationSupport[error] ? 'confirmation' : 'support';
  if (!!learning.guided !== (phase === 'support')) return;
  const destination = 'remediation:' + saved.reviewKey;
  const current = checkpoints[destination];
  if (current) {
    // Core 27 may have opened a second copy. Never replace a submission or a newer edit.
    // El núcleo 27 pudo abrir otra copia. Conserva los envíos y las ediciones posteriores.
    if (
      current.result ||
      current.exerciseId !== saved.exerciseId ||
      current.remediation?.phase !== phase ||
      current.remediation.error !== error
    )
      return;
    if (current.answer.text) {
      if (saved.hint) current.hint = true;
      if (saved.prerequisite) current.prerequisite = saved.prerequisite;
      return;
    }
    if (current.hint) saved.hint = true;
    if (current.prerequisite) saved.prerequisite = current.prerequisite;
  }
  saved.reason = 'remediation';
  saved.remediation = { phase, error };
  // A fresh confirmation had no retry flag until it was parked as practice.
  // Una comprobación nueva no tenía marca de reintento antes de guardarse como práctica.
  if (phase === 'confirmation') delete saved.retry;
  checkpoints[destination] = saved;
  delete checkpoints[slot];
}

// A corrected penalty can leave a guided draft behind, even if the prompt did not change.
// Al corregir una penalización puede quedar un borrador guiado aunque la consigna no haya cambiado.
function restoreSydneyDrafts(state: OfflineState, exercises: ReadonlyMap<string, ChapterPractice>) {
  const checkpoints = state.travelReviewCheckpoints ?? {};
  for (const [slot, saved] of [
    ...Object.entries(checkpoints),
    [undefined, state.travelQuickReview] as const,
  ]) {
    if (!saved?.reviewKey || !saved.exerciseId.startsWith('sydney-')) continue;
    const item = exercises.get(saved.exerciseId);
    if (
      !item ||
      !/^australia:(23|24|25|26|27|28|29|30)$/.test(item.version) ||
      !item.reviewedDigest ||
      saved.lessonId !== item.step.lessonId
    )
      continue;
    const unfinished =
      !saved.result &&
      !!saved.answer.text &&
      item.step.reviewMissionId &&
      item.step.exercise.type === 'short_text';
    // Core 20 grouped capacity with the workshop plan. The prompt and lesson stayed the same.
    // El núcleo 20 agrupaba el aforo con el plan del taller. La consigna y la lección siguen iguales.
    const oldKey = saved.reviewKey;
    const reviewKey =
      unfinished &&
      oldKey === 'writing:pattern.sydney.move' &&
      saved.exerciseId.startsWith('sydney-capacity-')
        ? 'writing:pattern.sydney.capacity'
        : oldKey;
    const target = item.step.targets?.find((t) => unifiedMasteryKey(t) === reviewKey);
    if (!target) continue;
    let key = slot;
    if (unfinished) {
      saved.assessmentDigest = item.reviewedDigest;
      saved.reviewKey = reviewKey;
      if (slot === 'sydney-draft:' + saved.token && !saved.remediation) {
        restoreLocationRepair(state, slot, item);
        continue;
      }
      if (slot && reviewKey !== oldKey && slot.endsWith(':' + oldKey)) {
        const destination = slot.slice(0, -oldKey.length) + reviewKey;
        key = Object.hasOwn(checkpoints, destination) ? 'sydney-draft:' + saved.token : destination;
        checkpoints[key] = saved;
        delete checkpoints[slot];
      }
    }
    if (!saved.remediation) continue;
    const { error } = saved.remediation;
    // A newer real error must keep its own checkpoint, including a submitted confirmation.
    // Un error real posterior conserva su propio repaso, incluida una confirmación enviada.
    if (
      getUnifiedMastery(
        state.unifiedLearning,
        target.targetId,
        target.dimension,
      ).pendingErrors.includes(error)
    )
      continue;
    const lastError = [...state.unifiedLearning.evidence].reverse().find((event) => {
      const identity = event.previousIdentity ?? event;
      return (
        identity.error === error &&
        identity.targets.some((t) => unifiedMasteryKey(t) === saved.reviewKey)
      );
    });
    if (
      !lastError?.exerciseId.startsWith('sydney-') ||
      !lastError.previousIdentity ||
      lastError.languageOutcome !== 'ungradable'
    )
      continue;
    if (key !== undefined) delete checkpoints[key];
    else delete state.travelQuickReview;
    if (saved.result || !saved.answer.text) continue;
    delete saved.remediation;
    saved.reason = 'practice';
    saved.retry = true;
    saved.assessmentDigest = item.reviewedDigest;
    (state.travelReviewCheckpoints ??= checkpoints)['sydney-draft:' + saved.token] = saved;
  }
}

// Keep the original fingerprint, verdict, branch and history. Never award a retroactive pass.
// Se conservan envío, resultado, ruta e historial. No se otorgan aciertos retroactivos.
export function migrateSydneyEvidence(
  state: OfflineState,
  exercises: ReadonlyMap<string, ChapterPractice>,
) {
  const evidence = state.unifiedLearning.evidence;
  for (const [index, event] of evidence.entries()) {
    if (!candidate(event) || !Object.hasOwn(state.attempts, event.id)) continue;
    const item = exercises.get(event.exerciseId);
    if (
      !item?.reviewedDigest ||
      !/^australia:(21|22|23|24|25|26|27|28|29|30)$/.test(item.version) ||
      Number(item.version.split(':')[1]) <= Number(event.materialVersion.split(':')[1]) ||
      item.step.lessonId !== event.materialId ||
      !item.step.exercise.projectEnglish ||
      item.step.exercise.learning?.contextId !== event.contextId
    )
      continue;
    // Core 26 could clear a genuine error by moving a place across a paragraph break.
    // El núcleo 26 podía borrar un error real al mover un lugar entre párrafos.
    // Restore only the original diagnosis confirmed by both the receipt and the new grader.
    // Solo se recupera el diagnóstico original que confirman el registro y el nuevo evaluador.
    const original = event.previousIdentity;
    if (original && !event.error) {
      if (
        !/^australia:(27|28|29|30)$/.test(item.version) ||
        !item.step.exercise.messageDetails ||
        original.targets.length !== 1 ||
        original.targets[0].targetId !== item.step.exercise.skillId ||
        original.targets[0].dimension !== 'writing' ||
        !original.errors?.includes('risk_location') ||
        original.independent === undefined
      )
        continue;
      const receipt = verifiedAttempt({ ...event, error: original.error }, state.attempts);
      if (receipt && assessRisk(item.step, receipt.input.answer).error === 'risk_location') {
        event.error = original.error;
        event.targets = original.targets;
        event.errors = original.errors;
        event.independent = original.independent;
        delete event.languageOutcome;
      }
      continue;
    }
    const receipt = verifiedAttempt(event, state.attempts);
    if (!receipt) continue;
    const { fingerprint, result, input, text } = receipt;
    const name = event.exerciseId.split('-')[1];
    const from20 = event.materialVersion === 'australia:20';
    const originalId =
      from20 && name === 'capacity' ? 'pattern.sydney.move' : item.step.exercise.skillId;
    if (
      event.targets.some(
        (t) =>
          t.targetId !== originalId || !['writing', 'grammar_production'].includes(t.dimension),
      )
    )
      continue;
    // Consult only earlier evidence so a later error cannot invalidate an ordinary direct question.
    // Solo se consulta la evidencia previa para que un error posterior no invalide una pregunta directa.
    const indirectReview =
      name === 'follow' &&
      event.outcome === 'target' &&
      ((event.source === 'remediation' && event.remediates?.includes('question_order')) ||
        requiresIndirectOrder(
          { ...state.unifiedLearning, evidence: evidence.slice(0, index) },
          item.step,
        ));
    const verdict = assessRisk(
      item.step,
      input.answer,
      indirectReview ? riskQuestionForm(event.exerciseId) : undefined,
    );
    const previousIdentity = {
      targets: event.targets,
      error: event.error,
      errors: event.errors,
      independent: event.independent,
      aids: event.aids,
    };
    if (event.outcome === 'target') {
      if (!event.targets.some((t) => t.dimension === 'writing')) continue;
      if (verdict.outcome !== 'target') {
        // Cores 25 and 26 misplaced qualifiers. Only Core 25 allowed duplicate details.
        // Los núcleos 25 y 26 cambiaban de lugar los modificadores. Solo el 25 admitía datos repetidos.
        if (
          item.step.exercise.messageDetails &&
          ((event.materialVersion === 'australia:25' &&
            (verdict.error === 'risk_location' || verdict.outcome === 'ungradable')) ||
            (event.materialVersion === 'australia:26' && verdict.error === 'risk_location'))
        ) {
          event.previousIdentity = previousIdentity;
          event.targets = [];
          event.independent = false;
          event.languageOutcome = 'ungradable';
        }
        continue;
      }
      const targets = event.targets.flatMap((t) => {
        if (t.dimension === 'writing') return [{ ...t, targetId: item.step.exercise.skillId }];
        return !(from20 && name === 'askRoom') &&
          verdict.targets?.some((v) => v.dimension === t.dimension)
          ? [t]
          : [];
      });
      const copied =
        event.independent &&
        !event.aids.length &&
        copiedSydneyExample(
          evidence.slice(0, index),
          item.step,
          text,
          event.timestamp,
          exercises,
          state.attempts,
        );
      const hinted = event.independent && !event.aids.length && hintedDuplicate(state, index, item);
      if (
        !copied &&
        !hinted &&
        targets.length === event.targets.length &&
        originalId === item.step.exercise.skillId
      )
        continue;
      event.previousIdentity = previousIdentity;
      event.targets = targets;
      if (copied || hinted) {
        event.independent = false;
        event.aids = [];
        if (hinted) event.aids.push('hint');
        if (copied) event.aids.push('answer_shown');
      }
      continue;
    }
    if (event.error) {
      if (
        event.targets.length !== 1 ||
        (event.error === 'risk_first'
          ? name !== 'first' ||
            event.targets[0].dimension !== 'grammar_production' ||
            verdict.outcome !== 'communication_only'
          : event.targets[0].dimension !== 'writing' || verdict.outcome !== 'target')
      )
        continue;
      event.previousIdentity ??= previousIdentity;
      event.targets = [];
      delete event.error;
      event.errors = [];
      event.languageOutcome = 'ungradable';
      event.independent = false;
    } else if (event.targets.length || verdict.outcome !== 'target') continue;

    const progress = state.chapterProgress?.australia;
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
        active.result.outcome !== result.outcome ||
        active.result.errorType !== result.errorType
      )
        continue;
      active.token = 'syd' + item.version.split(':')[1] + '-' + sha256Hex(fingerprint);
      active.retry = true;
      delete active.result;
    }
  }
  restoreSydneyDrafts(state, exercises);
}
