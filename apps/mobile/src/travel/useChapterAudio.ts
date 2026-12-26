import { travelTeachingPurpose } from '../../../../content/voice/travel-voice';
import { useCallback } from 'react';
import { useVoicePlayback, type VoiceCue } from '../features/voicePlayback';

export function useChapterAudio(chapterId = 'home', activityId?: string | number) {
  const { play: playCues, ...playback } = useVoicePlayback(chapterId, activityId);
  const play = useCallback(
    (
      phrase: string,
      cue: Omit<VoiceCue, 'phrase'> & { purpose: NonNullable<VoiceCue['purpose']> },
      autoplay = false,
    ) => playCues([{ phrase, ...cue }], { autoplay }),
    [playCues],
  );
  const playSequence = useCallback(
    async (
      phrases: readonly string[],
      onSelect?: (index: number) => void,
      cue?: Omit<VoiceCue, 'phrase'>,
    ) => {
      await playCues(
        phrases.map((phrase) => ({
          phrase,
          purpose: travelTeachingPurpose(chapterId, phrase),
          ...cue,
        })),
        { onSelect },
      );
    },
    [playCues, chapterId],
  );
  const requestRate = playback.speed.rate;
  const playDialogueRequest = useCallback(
    (phrase: string, reply?: VoiceCue) => {
      const request: VoiceCue = { phrase, purpose: 'repair', rate: requestRate };
      return playCues(reply ? [request, reply] : [request]);
    },
    [playCues, requestRate],
  );
  return { ...playback, play, playCues, playSequence, playDialogueRequest };
}
