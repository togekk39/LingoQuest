import {
  exercisePhraseKey,
  judgeAnswer,
  matchMessageFrame,
  type Answer,
  type LearningError,
} from '@lingoquest/contracts';
import type { TravelExerciseStep } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { rpgAnswerTargets } from './rpg-answer-evidence';
import { learningErrorFeedback } from './travel-learning';

type Repair = [LearningError, RegExp, ...string[]];
const repairs: Repair[] = [
  [
    'gallery_rather',
    /\brather (?:to |don't |do not )?(wait|appear|come|be)(?:ing)?\b/,
    'rather $1',
    'rather not $1',
  ],
  ['gallery_rather', /\brather (?:to )?(?:do not|don't|not to) /, 'rather not '],
  ['gallery_prefer', /\bprefer (wait|finish|take|come)\b/, 'prefer to $1'],
  ['reported_form', /\b(asked|told) (me|us|you) (not )?(share|use|keep|check)\b/, '$1 $2 $3to $4'],
  ['reported_form', /\b(asked|told) (me|us|you) (?:do not|don't) /, '$1 $2 not to '],
  ['gallery_indirect', /\bwhether is (the (?:side door|garden|studio|library))\b/, 'whether $1 is'],
  ['request_form', /\b(may|could|can) (i|we) to /, '$1 $2 '],
  ['request_form', /\b(i|we) (may|could|can) /, '$2 $1 '],
  [
    'question_order',
    /^(the (?:final version|(?:project )?folder|approved version|photo)) is ready/,
    'is $1 ready',
  ],
  ['gallery_base', /\b(will|must) (?:to )?(finish|print|use)(?:ing|ed|es|s)?\b/, '$1 $2'],
  ['gallery_link', /\b(because|however|although)\b/, 'however', 'because'],
  ['gallery_person', /\b(us|me|you|him|her|them)\b/, 'us', 'me', 'you', 'them'],
  ['gallery_limit', /\bto not\b/, 'to'],
  ['gallery_limit', /\bnot to\b/, 'to'],
  ['gallery_limit', /\bto (share|use)\b/, 'not to $1'],
  [
    'gallery_limit',
    /\b(unless|if|if we do not|if we|unless we) (we )?(receive|get)\b/,
    'unless we $3',
    'if we $3',
  ],
  ['gallery_limit', /\b(will|must|may|can|would) (not )?/, 'will ', 'must ', 'will not ', 'would '],
  ['gallery_scope', /\bwith (?:the )?flash\b/, 'without flash'],
  [
    'gallery_scope',
    /\b(public|private|online|draft|final version|approved version|picture|photos|drawing|poster|folder)\b/,
    'private',
    'draft',
    'final version',
    'photo',
    'picture',
    'folder',
    'drawing',
    'poster',
  ],
  ['gallery_owner', /\b(sam|haru|luz|eva|he|she|they)\b/, 'sam', 'haru', 'luz', 'eva', 'he', 'she'],
  [
    'gallery_status',
    /\b(will finish|finished|must finish|has finished|started|approved|rejected|pending|ready)\b/,
    'finished',
    'will finish',
    'must finish',
    'pending',
    'ready',
  ],
  ['gallery_order', /\b(first|next|finally)\b/, 'first', 'next', 'finally'],
  [
    'gallery_reason',
    /\b(open|closed|available|full|empty|busy|crowded)\b/,
    'closed',
    'open',
    'full',
    'crowded',
    'busy',
    'available',
  ],
  [
    'followup_update',
    /\b(gallery|studio|garden|library|main hall)\b/,
    'studio',
    'garden',
    'library',
    'main hall',
    'gallery',
  ],
  [
    'briefing_detail',
    /\b(captions|labels|signs|photos)\b/,
    'captions',
    'labels',
    'signs',
    'photos',
  ],
];

function diagnosis(step: TravelExerciseStep, raw: string) {
  const ex = step.exercise;
  const norm = (s: string) => exercisePhraseKey(ex, s);
  const key = norm(raw);
  const frames = (ex.messageFrames ?? []).map((frame) => frame.map((slot) => slot.map(norm)));
  const matches = (s: string) => matchMessageFrame(s, frames, (x) => x, true);
  for (const [error, pattern, ...substitutions] of repairs) {
    if (!step.errorTargets?.[error]) continue;
    for (const hit of key.matchAll(new RegExp(pattern, 'g'))) {
      for (const replacement of substitutions) {
        const part = replacement.replace(/\$(\d)/g, (_, n) => hit[Number(n)] ?? '');
        if (matches(key.slice(0, hit.index) + part + key.slice(hit.index + hit[0].length)))
          return error;
      }
    }
  }
  if (
    frames.some(
      (frame) =>
        frame.length > 1 &&
        frame.some((_, n) =>
          matchMessageFrame(key, [frame.filter((_, i) => i !== n)], (x) => x, true),
        ),
    )
  )
    return 'briefing_detail';
}

export function assessGallery(step: TravelExerciseStep, answer: Answer): ScenarioVerdict {
  const ex = step.exercise,
    raw = answer.text ?? '';
  let outcome = judgeAnswer(ex, answer);
  let error: LearningError | undefined;
  if (outcome === 'target' && step.id.startsWith('tokyo-summary')) {
    const paragraphs = raw.trim().split(/\n\s*\n/);
    if (
      paragraphs.length !== 2 ||
      !/^((we|the team)\b|our next step)/i.test(paragraphs[1].trim())
    ) {
      outcome = 'incorrect';
      error = 'gallery_link';
    }
  }
  if (outcome === 'incorrect' && !error) {
    error = ex.options ? ex.learning?.optionErrors?.[answer.optionId ?? ''] : diagnosis(step, raw);
    if (!error) outcome = 'ungradable';
    else if (
      !ex.options &&
      !step.errorTargets?.[error]?.some((t) => t.dimension === 'grammar_production')
    )
      outcome = 'context_mismatch';
  }
  const feedbackEs = error
    ? learningErrorFeedback[error] + ' ' + ex.feedbackEs
    : outcome === 'communication_only'
      ? ex.communicationOnly?.feedbackEs
      : outcome === 'ungradable'
        ? 'No pude verificar el mensaje completo. Revisa los datos y dónde termina cada pregunta. ' +
          ex.feedbackEs
        : undefined;
  return { outcome, error, feedbackEs, targets: rpgAnswerTargets(step, answer, outcome, error) };
}
