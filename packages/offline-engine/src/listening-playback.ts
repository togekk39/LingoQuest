import { z } from 'zod';

export const listeningPlaybackSchema = z
  .object({
    activityId: z.string().min(1).max(160),
    assetId: z.string().min(1).max(200),
    revision: z.number().int().positive(),
    runId: z.string().min(1).max(100),
    phrase: z.string().min(1).max(3000),
    mode: z.enum(['independent', 'supported']),
    rate: z.union([z.literal(0.6), z.literal(0.75), z.literal(0.9), z.literal(1)]),
  })
  .strict()
  .refine((playback) => playback.mode === 'supported' || playback.rate === 1);

export type ListeningPlayback = z.infer<typeof listeningPlaybackSchema>;

export function keepListeningPlayback(current?: ListeningPlayback, next?: ListeningPlayback) {
  return current?.mode === 'supported' ? current : (next ?? current);
}

export function belongsToListeningItem(
  playback: ListeningPlayback,
  activityId: string,
  phrase: string,
) {
  return playback.activityId === activityId && playback.phrase === phrase;
}
