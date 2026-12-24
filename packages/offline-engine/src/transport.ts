import { equivalentExerciseAnswer, judgeAnswer, type Answer } from '@lingoquest/contracts';
import {
  canonicalStringify,
  type Journey,
  type TransportDefinition,
} from '@lingoquest/course-pack';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import { assessTransport } from './transport-assessment';
import { findLearningError } from './travel-learning';
import type { ScenarioVerdict } from './scenario';

// Study can start in the middle of a journey. Never invent a reply to an unasked question.
// Estudio puede comenzar con el viaje en curso. Nunca inventes una respuesta a una pregunta pendiente.
export function beginJourney(
  definition: TransportDefinition,
  mission: TravelMission,
  saved: Journey = {},
  study = false,
): Journey {
  const next = { ...saved };
  const turns = mission.steps.flatMap((s) =>
    s.type === 'exercise' && s.journeyTurn ? [s.journeyTurn] : [],
  );
  if (turns.includes('ask')) {
    delete next.exit;
    delete next.lift;
    delete next.departure;
    delete next.checked;
  }
  if (study && (turns.includes('revise') || turns.includes('send'))) {
    if (!next.original) {
      next.original = definition.plans[0].primary;
      next.snapshot = true;
    }
    if (turns.includes('send') && (!next.revised || !next.checked)) {
      next.revised = definition.plans.find((p) => p.primary.route === next.original?.route);
      next.estimate = definition.estimate;
      next.snapshot = true;
    }
  }
  return next;
}

export function storyReplyIndex(step: TravelExerciseStep, text: string) {
  return (
    step.storyReplies?.findIndex((r) =>
      r.answers.some((model) => equivalentExerciseAnswer(step.exercise, text, model)),
    ) ?? -1
  );
}

export function evaluateJourney(
  definition: TransportDefinition,
  saved: Journey,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; journey: Journey } {
  const { exercise, journeyTurn } = step;
  const text = answer.text ?? '';
  const branch = definition.plans.findIndex(
    (p) => saved.original && canonicalStringify(p.primary) === canonicalStringify(saved.original),
  );
  const reply = storyReplyIndex(step, text);
  const retry = (feedbackEs: string) => ({
    verdict: { outcome: 'ungradable' as const, feedbackEs },
    journey: saved,
  });
  const followsPlan = journeyTurn === 'revise' || journeyTurn === 'send';
  if (exercise.transportForms && followsPlan && branch < 0)
    return retry('Revisa primero el plan inicial y sus horas.');
  const assessment = exercise.transportForms
    ? assessTransport(step, answer, followsPlan ? branch : undefined)
    : undefined;
  if (assessment && assessment.outcome !== 'target') return { verdict: assessment, journey: saved };
  const outcome = assessment?.outcome ?? judgeAnswer(exercise, answer);
  const targets = assessment ? assessment.targets : step.targets;
  const wrong = (feedbackEs: string) =>
    assessment
      ? retry(feedbackEs)
      : {
          verdict: {
            outcome: 'incorrect' as const,
            error:
              exercise.learning &&
              findLearningError(
                exercise.learning,
                answer,
                exercise.acceptedAnswers,
                exercise.clockMinutes,
              ),
            feedbackEs,
            targets,
          },
          journey: saved,
        };
  if (outcome === 'communication_only')
    return {
      verdict: {
        outcome,
        feedbackEs: exercise.communicationOnly?.feedbackEs,
        targets: targets?.filter((t) => t.dimension === 'writing'),
      },
      journey: saved,
    };
  if (outcome !== 'target') return wrong(exercise.feedbackEs);
  const journey = { ...saved };
  let evidenceContext: string | undefined;
  switch (journeyTurn) {
    case 'choose': {
      const plan = definition.plans[reply];
      if (!plan) return wrong(exercise.feedbackEs);
      return { verdict: { outcome, targets }, journey: { original: plan.primary } };
    }
    case 'revise':
    case 'send': {
      if (branch < 0 || reply !== branch)
        return wrong(
          'Tu respuesta cambia el plan inicial. Conserva la ruta elegida y sus horas. ' +
            exercise.feedbackEs,
        );
      const plan = definition.plans[branch];
      if (journeyTurn === 'revise') journey.revised = plan;
      else {
        if (
          !saved.revised ||
          canonicalStringify(saved.revised) !== canonicalStringify(plan) ||
          saved.estimate !== definition.estimate ||
          (!(study && saved.snapshot) &&
            (!saved.checked || saved.exit !== definition.exit || saved.lift !== definition.lift))
        )
          return retry('Revisa el acuerdo y confirma el acceso antes del envío.');
        journey.sent = text;
      }
      break;
    }
    case 'ask': {
      const field = (['exit', 'lift', 'departure'] as const)[reply];
      if (!field) return wrong(exercise.feedbackEs);
      if (saved[field] !== undefined)
        return retry('Ya tienes ese dato en la nota. Pregunta por el dato que falta.');
      evidenceContext = field;
      if (field === 'exit') journey.exit = definition.exit;
      if (field === 'lift') journey.lift = definition.lift;
      if (field === 'departure') journey.departure = definition.plans[0].primary.departure;
      break;
    }
    case 'check':
      if (saved.exit !== definition.exit || saved.lift !== definition.lift)
        return retry('Pregunta por la salida y por el ascensor antes de confirmar.');
      journey.checked = true;
      journey.estimate = definition.estimate;
      break;
  }
  return { verdict: { outcome, targets, evidenceContext }, journey };
}
