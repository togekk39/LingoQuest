import { chapterReferenceRevision, type ChapterPack } from '@lingoquest/course-pack';
import { z } from 'zod';
import {
  recordUnifiedEvidence,
  type UnifiedLearningState,
  type UnifiedLearningAid,
} from './learning-evidence';
import { chapterCardEvidenceTargets } from './learning-registry';
import { routeCardUpdate } from './travel-route';
import { formalListeningPlaybackSchema, type FormalListeningPlayback } from './listening-playback';

export const chapterCardEventSchema = z
  .object({
    id: z.string().min(8).max(100),
    chapterId: z.string().regex(/^[a-z][a-z-]{0,39}$/),
    revision: z.number().int().positive(),
    cardNumber: z.number().int().min(1).max(25),
    stage: z.enum(['vocabulary', 'grammar', 'question', 'practice']),
    word: z.string().max(120).optional(),
    selected: z.number().int().nonnegative().optional(),
    transcript: z.boolean().optional(),
    listening: formalListeningPlaybackSchema.optional(),
    assistedListening: z.literal(true).optional(),
    retry: z.boolean().optional(),
  })
  .strict();

export function recordChapterCardEvent(
  state: UnifiedLearningState,
  pack: Pick<
    ChapterPack,
    'chapterId' | 'revision' | 'referenceRevision' | 'lesson' | 'additionalLessons' | 'voicePack'
  >,
  input: z.infer<typeof chapterCardEventSchema>,
  now: number,
  proof?: FormalListeningPlayback,
) {
  const card = [pack.lesson, ...pack.additionalLessons][input.cardNumber - 1];
  if (!card) return { recorded: false };
  const question = input.stage === 'question';
  if (question && (input.selected === undefined || input.selected >= card.question.options.length))
    return { recorded: false };
  const listening = question && !!card.question.listening;
  if (listening && !proof && !input.transcript) return { recorded: false };
  const targets = chapterCardEvidenceTargets(
    pack.chapterId,
    input.cardNumber,
    input.stage,
    input.word,
  ).map((target) => (listening ? { ...target, dimension: 'listening' as const } : target));
  if (!targets.length) return { recorded: false };
  const aids: UnifiedLearningAid[] = question ? ['guided'] : [];
  if (input.transcript) aids.push('transcript', 'translation');
  if (input.stage === 'practice') aids.push('answer_shown');
  if (input.stage === 'vocabulary') aids.push('translation');
  const materialId = `published.${pack.chapterId}.card-${input.cardNumber}`;
  const materialRevision = chapterReferenceRevision(pack);
  const update = routeCardUpdate(pack.chapterId);
  const contextId =
    update && materialRevision >= update.revision
      ? `${materialId}.route-${update.revision}`
      : materialId;
  const recorded = recordUnifiedEvidence(state, {
    id: `chapter-card:${input.id}`,
    source: 'study',
    materialId,
    exerciseId: `${materialId}.${input.stage}`,
    contextId,
    materialVersion: `${pack.chapterId}:${materialRevision}`,
    timestamp: now,
    format: question ? 'single_choice' : 'instruction',
    activity: question ? 'answer' : 'introduced',
    outcome: question
      ? input.selected === card.question.answerIndex
        ? 'target'
        : 'incorrect'
      : undefined,
    independent: false,
    retry: !!input.retry,
    aids,
    targets,
    ...(proof && { listening: proof }),
    ...(listening &&
      input.assistedListening && {
        assistedListening: true,
        listeningPrompt: proof ? undefined : card.question.listening?.en,
      }),
  });
  return { recorded };
}
