import type { AudioPlayer, AudioSource, AudioStatus } from 'expo-audio';
import { watchPlayback } from './playbackWatchdog';

type PracticeAudioPlayer = Pick<
  AudioPlayer,
  'addListener' | 'replace' | 'shouldCorrectPitch' | 'setPlaybackRate' | 'play' | 'pause'
>;

export function playPracticeClip(
  player: PracticeAudioPlayer,
  source: AudioSource,
  rate: number,
  signal: AbortSignal,
  onRate?: (rate: number) => void,
  control?: (pause: (value: boolean) => void) => void,
): Promise<boolean> {
  if (signal.aborted) return Promise.resolve(false);

  return new Promise((resolve, reject) => {
    let subscription: ReturnType<PracticeAudioPlayer['addListener']> | undefined;
    let settled = false;
    const cleanup = () => {
      settled = true;
      subscription?.remove();
      watchdog.clear();
      signal.removeEventListener('abort', cancelled);
    };
    const cancelled = () => {
      cleanup();
      resolve(false);
    };
    const fail = (error: unknown) => {
      if (settled) return;
      cleanup();
      try {
        player.pause();
      } catch {
        // Preserve the original playback error. / Conserva el error original de reproducción.
      }
      reject(error);
    };
    const watchdog = watchPlayback(rate, () => fail(new Error('Audio playback did not finish')));
    const update = (status: AudioStatus) => {
      if (settled || signal.aborted) return;
      if (status.didJustFinish) {
        onRate?.(status.playbackRate);
        cleanup();
        resolve(true);
        return;
      }
      if (status.playbackState === 'error') {
        fail(new Error('Audio could not be loaded'));
        return;
      }
      watchdog.observe(status.currentTime, status.duration);
    };
    signal.addEventListener('abort', cancelled, { once: true });

    try {
      player.replace(source);
      subscription = player.addListener('playbackStatusUpdate', update);
      player.shouldCorrectPitch = true;
      player.setPlaybackRate(rate, 'high');
      player.play();
      control?.((paused) => {
        if (settled || signal.aborted) return;
        try {
          watchdog.pause(paused);
          if (paused) player.pause();
          else player.play();
        } catch (error) {
          fail(error);
        }
      });
    } catch (error) {
      fail(error);
    }
  });
}
