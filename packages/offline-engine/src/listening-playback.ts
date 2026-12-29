import { z } from 'zod';
import { travelListeningVoice } from '../../../content/voice/travel-voice';

const listeningPlaybackFields = z
  .object({
    activityId: z.string().min(1).max(160),
    assetId: z.string().min(1).max(200),
    revision: z.number().int().positive(),
    runId: z.string().min(1).max(100),
    phrase: z.string().min(1).max(3000),
    mode: z.enum(['independent', 'supported']),
    rate: z.union([z.literal(0.6), z.literal(0.75), z.literal(0.9), z.literal(1), z.literal(1.25)]),
  })
  .strict();

const recordingFields = {
  chapterId: z.string().regex(/^[a-z][a-z-]{0,39}$/),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
};

function validSpeed(playback: z.infer<typeof listeningPlaybackFields>) {
  return playback.mode === 'supported' || playback.rate === 1;
}

export const listeningPlaybackSchema = listeningPlaybackFields
  .extend({
    chapterId: recordingFields.chapterId.optional(),
    digest: recordingFields.digest.optional(),
  })
  .refine(validSpeed);

export const formalListeningPlaybackSchema = listeningPlaybackFields
  .extend(recordingFields)
  .refine(validSpeed);

export type ListeningPlayback = z.infer<typeof listeningPlaybackSchema>;
export type FormalListeningPlayback = z.infer<typeof formalListeningPlaybackSchema>;

export type ListeningItem = {
  chapterId: string;
  activityId: string;
  phrase: string;
  context: string;
  attemptScope: string;
};

export type ListeningRecording = Pick<FormalListeningPlayback, 'assetId' | 'revision' | 'digest'>;

export function travelListeningItem(chapterId: string, activityId: string, phrase: string) {
  return {
    chapterId,
    activityId,
    phrase,
    context: travelListeningVoice(chapterId, activityId, phrase)?.context ?? activityId,
  } satisfies Omit<ListeningItem, 'attemptScope'>;
}

export function cardListeningItem(chapterId: string, cardNumber: number, phrase: string) {
  return {
    chapterId,
    activityId: `published.${chapterId}.card-${cardNumber}.question`,
    phrase,
    context: `card-${cardNumber}:question`,
  } satisfies Omit<ListeningItem, 'attemptScope'>;
}

export function keepListeningPlayback(current?: ListeningPlayback, next?: ListeningPlayback) {
  if (current?.mode === 'supported' && next?.mode === 'independent') return current;
  return next ?? current;
}

export function matchesListeningRecording(
  playback: FormalListeningPlayback,
  item: Omit<ListeningItem, 'attemptScope'>,
  recording: ListeningRecording,
) {
  return (
    playback.chapterId === item.chapterId &&
    playback.activityId === item.activityId &&
    playback.phrase === item.phrase &&
    playback.assetId === recording.assetId &&
    playback.revision === recording.revision &&
    playback.digest === recording.digest
  );
}
