import {
  exerciseAnswerKey,
  judgeAnswer,
  matchMessageFrame,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import type { ScenarioVerdict } from './scenario';
import type { TravelExerciseStep } from './travel-content';

type Comparison = (key: string) => string;
const same: Comparison = (s) => s;
const place: Comparison = (s) =>
  s.replace(
    /\b(?:the |an? )?(?:photo exhibit|exhibit|workshop|museum|sculpture gallery|gallery|park|concert|class|(?:art|music|history|sports) podcast)\b/g,
    '<place>',
  );
const visitors: Comparison = (s) => s.replace(/\b(nina|alex|luz|sam)\b/g, '<name>');
const time: Comparison = (s) =>
  s.replace(
    /\b(?:[0-2]?\d:[0-5]\d|ten(?: (?:fifteen|twenty|thirty|forty)(?:[ -]five)?)?)(?: ?[ap]\.?m\.?)?\b/g,
    '<time>',
  );
const referent: Comparison = (s) =>
  place(visitors(s)).replace(
    /\b(?:old photos(?: of everyday life)?|everyday life|maps|portraits|wood sculptures|wood|paper|ink|jazz|music|printing|painting|prints)\b/g,
    '<feature>',
  );
const reasons: Comparison = (s) =>
  s.replace(
    /\b(?:it (?:shows|features|has) (?:old photos(?: of everyday life)?|everyday life|history|music|wood sculptures|six places)|(?:he|she|we|you) can (?:make prints|meet (?:the )?artists|see (?:wood sculptures|old photos))|(?:he|she|the students) (?:likes?|prefers?) (?:songs|history|sports|stories|painting|old photos|music)|it is (?:interactive|short|long|accessible|full|wonderful))\b/g,
    '<reason>',
  );
const facts: Partial<Record<LearningError, Comparison>> = {
  visit_view: visitors,
  visitor_match: (s) => place(visitors(s)),
  visit_constraint: (s) => time(place(s)),
  relative_reference: referent,
  visitor_reason: reasons,
  visit_summary: (s) => time(place(visitors(s))),
};
const forms: Partial<Record<LearningError, Comparison>> = {
  advice_base: (s) => s.replace(/\b(should|could) (?:to )?(visit|try)(?:ing|s)?\b/g, '$1 $2'),
  relative_extra: (s) =>
    s.replace(
      /\b(exhibit|workshop|park|gallery|guide),? (?:which|who|that) (is (?:on the ground floor|nearby|upstairs|close)|works here),? is\b/g,
      (_, noun, detail) =>
        noun + ', ' + (noun === 'guide' ? 'who' : 'which') + ' ' + detail + ', is',
    ),
  relative_pronoun: (s) =>
    s
      .replace(/\b(artists?|visitors?|musicians?) which\b/g, '$1 that')
      .replace(/\b(exhibit|gallery|workshop|park|activity|one|museum) who\b/g, '$1 that'),
  relative_order: (s) =>
    s
      .replace(
        /\b(is (?:an? |the )?(?:exhibit|workshop|artists|musicians|activity|one)) (shows|teaches|work|make|carve|paint|play|features)\b/g,
        '$1 that $2',
      )
      .replace(/\bthat likes (nina|alex|sam|luz)\b/g, 'that $1 likes')
      .replace(
        /\bthat (?:they|it) (work|make|carve|paint|show|shows|teaches|play|features)\b/g,
        'that $1',
      )
      .replace(/\bthat (nina|alex|sam|luz) likes it\b/g, 'that $1 likes'),
  recommend_gerund: (s) => s.replace(/\brecommend (?:to )?(visit|listen)\b/g, 'recommend $1ing'),
  worth_gerund: (s) => s.replace(/\bworth (?:to )?visit\b/g, 'worth visiting'),
  visit_concession: (s) =>
    s.replace(/\bpoint (?:and |so )?(?=i |we )/g, 'point but ').replace(/\bbut however\b/g, 'but'),
};

function diagnose(
  step: TravelExerciseStep,
  text: string,
  branch?: number,
): LearningError | undefined {
  const ex = step.exercise;
  const checks = (error: LearningError) => !!step.errorTargets?.[error]?.length;
  const normalize = (value: string) =>
    exerciseAnswerKey({ ...ex, messageFrames: undefined }, value);
  const key = normalize(text);
  if (!key || /[<>]/.test(key)) return;
  const source = ex.messageFrames ?? [[ex.acceptedAnswers]];
  const frames = (branch === undefined ? source : source.slice(branch, branch + 1)).map((frame) =>
    frame.map((slot) => slot.map(normalize)),
  );
  const matches = (candidate: string, compare: Comparison = same) =>
    !!matchMessageFrame(compare(candidate), frames, compare);
  const fact = (s: string) => {
    for (const [name, compare] of Object.entries(facts)) {
      const e = name as LearningError;
      if (checks(e) && compare(s) !== s && matches(s, compare)) return e;
    }
  };
  for (const [name, repair] of Object.entries(forms)) {
    const e = name as LearningError;
    if (!checks(e)) continue;
    const fixed = repair(key);
    if (fixed !== key && (matches(fixed) || fact(fixed))) return e;
  }
  const error = fact(key);
  if (error) return error;
  if (checks('visitor_reason')) {
    const tail = key.split(' because ');
    if (
      tail.length === 2 &&
      reasons(tail[1]) !== tail[1] &&
      /^(?:<reason>)(?: and <reason>)?$/.test(reasons(tail[1])) &&
      frames.some((f) => {
        const at = f.findIndex((slot) => slot.includes('because'));
        return at > 0
          ? matchMessageFrame(tail[0], [f.slice(0, at)], same)
          : f[0].some((sentence) => sentence.split(' because ')[0] === tail[0]);
      })
    )
      return 'visitor_reason';
    for (const f of frames) {
      const end = f.at(-1)!;
      if (
        end.some((r) =>
          r
            .split(' and ')
            .some((part) => matchMessageFrame(key, [[...f.slice(0, -1), [part]]], same)),
        )
      )
        return 'visitor_reason';
    }
  }
  if (checks('visit_summary')) {
    for (const f of frames)
      for (let i = 0; i < f.length; i++) {
        if (matchMessageFrame(key, [f.slice(0, i), f.filter((_, j) => i !== j)], same))
          return 'visit_summary';
      }
  }
}

export function assessMuseum(
  step: TravelExerciseStep,
  answer: Answer,
  branch?: number,
): ScenarioVerdict {
  const ex = step.exercise;
  const text = answer.text ?? '';
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  if (
    outcome === 'target' &&
    branch !== undefined &&
    exerciseAnswerKey(ex, text) !== 'frame:' + branch
  ) {
    outcome = 'context_mismatch';
    error = step.visitTurn === 'send' ? 'visit_summary' : 'visit_constraint';
  } else if (outcome === 'incorrect' || outcome === 'context_mismatch') {
    error = diagnose(step, text, branch);
    if (!error) outcome = 'ungradable';
  }
  const model = ex.acceptedAnswers[branch ?? 0];
  const feedbackEs =
    outcome === 'ungradable'
      ? 'No pude comprobar la respuesta completa. ' +
        ex.feedbackEs +
        ' Modelo para practicar · ' +
        model
      : outcome === 'communication_only'
        ? ex.communicationOnly?.feedbackEs
        : outcome === 'context_mismatch'
          ? 'La frase cambia el caso. Revisa tus notas. ' +
            ex.feedbackEs +
            (branch !== undefined ? ' Modelo para practicar · ' + model : '')
          : undefined;
  return { outcome, error, targets: rpgAnswerTargets(step, answer, outcome, error), feedbackEs };
}
