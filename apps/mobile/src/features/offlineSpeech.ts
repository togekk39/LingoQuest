import { useCallback } from 'react';
import { useVoicePlayback, type VoiceCue } from './voicePlayback';

export { getOfflineVoices } from './tts/deviceSpeech';
export {
  getSpeechPreferences,
  saveSpeechPreferences,
  previewSystemVoice,
  stopVoicePlayback as stopOfflineSpeech,
  OFFLINE_AUDIO_NOTICE,
} from './voicePlayback';

export function useOfflineSpeech(
  chapterId?: string,
  purpose: VoiceCue['purpose'] = 'reference',
  activityId?: string | number,
) {
  const { play: playCues, ...playback } = useVoicePlayback(chapterId, activityId);
  const playOffline = useCallback(
    async (text: string, cue?: Omit<VoiceCue, 'phrase'>, signal?: AbortSignal) => {
      return playCues([{ phrase: text, purpose, ...cue }], { signal });
    },
    [playCues, purpose],
  );
  return { ...playback, playCues, playOffline };
}
