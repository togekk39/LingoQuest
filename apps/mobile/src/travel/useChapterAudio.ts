import { travelTeachingPurpose } from '../../../../content/voice/travel-voice';
import { useCallback } from 'react';
import { useVoicePlayback, type VoiceCue } from '../features/voicePlayback';

export function useChapterAudio(chapterId = 'home', scope?: string | number) {
  const {
    play: playCues,
    playAssessment,
    pause,
    stop,
    speechMessage,
    state,
    speed,
  } = useVoicePlayback(chapterId, scope);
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
  const playDialogueRequest = useCallback(
    (phrase: string, reply?: VoiceCue) =>
      playCues(reply ? [{ phrase, purpose: 'repair' }, reply] : [{ phrase, purpose: 'repair' }]),
    [playCues],
  );
  return {
    play,
    playCues,
    playAssessment,
    playSequence,
    playDialogueRequest,
    pause,
    stop,
    speechMessage,
    state,
    speed,
  };
}
