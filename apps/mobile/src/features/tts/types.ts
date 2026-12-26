import { DEFAULT_PLAYBACK_RATE, PLAYBACK_RATES, type PlaybackRate } from './playbackRates';

export interface OfflineVoice {
  identifier: string;
  name: string;
  language: string;
  isDefault: boolean;
}
export interface SpeechPreferences {
  voice: string | null;
  rate: PlaybackRate | null;
  systemFallback: boolean;
  npcAutoplay: boolean;
}
export const DEFAULT_SPEECH_PREFERENCES: SpeechPreferences = {
  voice: null,
  rate: DEFAULT_PLAYBACK_RATE,
  systemFallback: false,
  npcAutoplay: true,
};
export function normalizeSpeechPreferences(value: unknown): SpeechPreferences {
  const data = value && typeof value === 'object' ? (value as Partial<SpeechPreferences>) : {};
  return {
    voice: typeof data.voice === 'string' && data.voice.length > 0 ? data.voice : null,
    rate: data.rate && PLAYBACK_RATES.includes(data.rate) ? data.rate : DEFAULT_PLAYBACK_RATE,
    systemFallback: data.systemFallback === true,
    npcAutoplay: data.npcAutoplay !== false,
  };
}
export function selectOfflineVoice(voices: OfflineVoice[], identifier: string | null) {
  const englishVoices = voices.filter((voice) => /^en(?:-|$)/i.test(voice.language));
  // A removed user-selected voice requires attention, not a silent voice change.
  return identifier
    ? englishVoices.find((voice) => voice.identifier === identifier)
    : (englishVoices.find((voice) => voice.isDefault) ??
        englishVoices.find((voice) => /^en-US$/i.test(voice.language)) ??
        englishVoices[0]);
}
