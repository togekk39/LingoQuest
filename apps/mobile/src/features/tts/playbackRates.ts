export const PLAYBACK_RATES = [0.6, 0.75, 0.9, 1, 1.25] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];
export const DEFAULT_PLAYBACK_RATE = 1;
export const SUPPORTED_LISTENING_RATES = [0.6, 0.75, 0.9, 1] as const;
export type SupportedListeningRate = (typeof SUPPORTED_LISTENING_RATES)[number];

export const playbackRateLabels: Record<PlaybackRate, string> = {
  0.6: 'Muy lenta',
  0.75: 'Lenta',
  0.9: 'Un poco más lenta',
  1: 'Normal',
  1.25: 'Rápida',
};

export function slowerPlaybackRate(rate: PlaybackRate): SupportedListeningRate {
  switch (rate) {
    case 1.25:
      return 0.9;
    case 1:
    case 0.9:
      return 0.75;
    default:
      return 0.6;
  }
}

export function supportedListeningRate(rate: PlaybackRate): SupportedListeningRate {
  return rate === 1.25 ? 1 : rate;
}
