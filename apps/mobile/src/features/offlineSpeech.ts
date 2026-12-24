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
  scope?: string | number,
) {
  const { play, playAssessment, playRecording, speechMessage, stop, state, speed } =
    useVoicePlayback(chapterId, scope);
  const playOffline = useCallback(
    async (text: string, cue?: Omit<VoiceCue, 'phrase'>, signal?: AbortSignal) => {
      return play([{ phrase: text, purpose, ...cue }], { signal });
    },
    [play, purpose],
  );
  return { playOffline, playAssessment, playRecording, speechMessage, stop, state, speed };
}
