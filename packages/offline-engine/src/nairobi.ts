import {
  equivalentExerciseAnswer,
  exercisePhraseKey,
  judgeAnswer,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelState } from './travel';
import type { TravelExerciseStep } from './travel-content';

export function deskCoverage(travel: TravelState) {
  const record = travel.agreements?.['nairobi-agreement'];
  return record?.kind === 'coverage' ? record : undefined;
}

// Diagnose substitutions only after exact grading. This comparison never grants credit.
// Diagnostica sustituciones después de la evaluación exacta. Esta comparación nunca da crédito.
function factSlots(text: string) {
  return text
    .replace(/\b(amina|david|sam|luz|wanjiku)\b/g, '@')
    .replace(/\b(eight thirty|ten thirty|nine|ten|eleven|noon|\d{1,2}:\d\d)\b/g, '#')
    .replace(/\b(by|until|at) (?=#|friday)/g, '~ ')
    .replace(/\b(morning|afternoon|evening)\b/g, '%')
    .replace(/\bwill not /g, 'will ');
}

const corrections: Partial<Record<LearningError, string>> = {
  transport_passive:
    'Para anunciar la acción usa will be y un participio, por ejemplo sent. Agrega by y el nombre si se pide al responsable.',
  request_form:
    'Invita sin presuponer que la persona acepta. Usa could you y un verbo en forma base o would you be available.',
  time_clause: 'Usa presente después de if. En la otra parte indica la acción que se debe tomar.',
};
export function nairobiCorrection(id: string, error: LearningError) {
  return id.startsWith('nairobi-') ? corrections[error] : undefined;
}

export function assessNairobi(
  step: TravelExerciseStep,
  answer: Answer,
  coverage?: ReturnType<typeof deskCoverage>,
): ScenarioVerdict {
  const ex = step.exercise;
  const text = answer.text ?? '';
  const key = (phrase: string) => exercisePhraseKey(ex, phrase);
  const response = key(text);
  const models = ex.acceptedAnswers;
  const match = (model: string) => equivalentExerciseAnswer(ex, text, model);
  const [fact, form] = ex.learning?.errors ?? [];
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  const confirming = step.id === 'nairobi-confirm';
  const closing = step.id === 'nairobi-handover';
  const branch = Number(coverage?.plan === 'B');
  const dependent = confirming || closing;
  if (dependent && coverage?.status !== (confirming ? 'offered' : 'confirmed'))
    return {
      outcome: 'ungradable',
      feedbackEs: 'Vuelve a la propuesta y pide la confirmación de la persona que hará el relevo.',
    };
  if (outcome === 'target' && dependent && !step.agreements?.[branch].answers.some(match))
    outcome = 'context_mismatch';
  if (outcome === 'communication_only' && closing && !match(ex.communicationOnly!.answers[branch]))
    outcome = 'context_mismatch';
  if (outcome === 'incorrect') {
    const altered = [...models, ...(ex.communicationOnly?.answers ?? [])].some(
      (m) => factSlots(key(m)) === factSlots(response),
    );
    if (altered) outcome = 'context_mismatch';
    else if (
      form === 'transport_passive' &&
      /\bwill (?:be )?(?:send|email|submit|circulate)\b|\bwill (?:sent|emailed|submitted|circulated)\b/.test(
        response,
      )
    )
      error = form;
    else outcome = 'ungradable';
  }
  if (outcome === 'context_mismatch') error = fact;
  const model = dependent ? models[branch] : (models.find(match) ?? models[0]);
  const feedbackEs =
    outcome === 'ungradable'
      ? 'No pude comprobar la respuesta. Conservé tu texto. Puedes volver a intentarlo con los fragmentos de la consigna. ' +
        ex.feedbackEs
      : outcome === 'communication_only'
        ? ex.communicationOnly?.feedbackEs
        : outcome === 'context_mismatch'
          ? (dependent ? 'Revisa el plan guardado. ' : 'Revisa los datos del acuerdo. ') +
            ex.feedbackEs
          : ex.feedbackEs;
  return {
    outcome,
    error,
    model,
    feedbackEs,
    targets: rpgAnswerTargets(step, answer, outcome, error),
  };
}
