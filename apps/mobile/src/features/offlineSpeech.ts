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

export function useOfflineSpeech(chapterId?: string, purpose: VoiceCue['purpose'] = 'reference') {
  const { play, playAssessment, playRecording, speechMessage, stop, state } =
    useVoicePlayback(chapterId);
  const playOffline = useCallback(
    async (text: string, cue?: Omit<VoiceCue, 'phrase'>, signal?: AbortSignal) => {
      return play([{ phrase: text, purpose, allowSystemFallback: true, ...cue }], { signal });
    },
    [play, purpose],
  );
  return { playOffline, playAssessment, playRecording, speechMessage, stop, state };
}
