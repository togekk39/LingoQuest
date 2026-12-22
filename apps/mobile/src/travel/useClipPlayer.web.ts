import { useEffect, useMemo, useRef } from 'react';
import { Asset } from 'expo-asset';
import { watchPlayback } from '../features/playbackWatchdog';

const mp3DataPrefix = 'data:audio/mpeg;base64,';

export function useClipPlayer() {
  const current = useRef<(() => void) | null>(null);
  const pause = useRef<((value: boolean) => void) | undefined>(undefined);
  const prepared = useRef<HTMLAudioElement | null>(null);
  const player = useMemo(() => {
    const stop = (reset = false) => {
      if (current.current) current.current();
      else if (reset) (prepared.current ??= new Audio()).pause();
    };
    return {
      stop,
      pause(value: boolean) {
        pause.current?.(value);
      },
      async play(
        clip: number | string,
        rate: number,
        signal: AbortSignal,
        onRate?: (rate: number) => void,
      ) {
        if (signal.aborted) return false;
        stop();
        const uri = typeof clip === 'number' ? Asset.fromModule(clip).uri : clip;
        let blobUri: string | undefined;
        if (uri.startsWith(mp3DataPrefix)) {
          const binary = atob(uri.slice(mp3DataPrefix.length));
          const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
          blobUri = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        }
        const audio = prepared.current ?? new Audio();
        prepared.current = null;
        audio.src = blobUri ?? uri;
        audio.playbackRate = rate;
        audio.preservesPitch = true;
        return new Promise<boolean>((resolve, reject) => {
          const cleanup = (unload: boolean) => {
            if (current.current !== cancelled) return false;
            current.current = null;
            pause.current = undefined;
            audio.removeEventListener('ended', ended);
            audio.removeEventListener('error', failed);
            audio.removeEventListener('durationchange', progress);
            audio.removeEventListener('timeupdate', progress);
            watchdog.clear();
            signal.removeEventListener('abort', cancelled);
            if (unload) {
              try {
                audio.pause();
              } catch {
                // Reloading without a source also stops the clip.
                // Volver a cargar sin una fuente también detiene el audio.
              }
              audio.removeAttribute('src');
              audio.load();
            }
            if (blobUri) URL.revokeObjectURL(blobUri);
            return true;
          };
          const ended = () => {
            if (cleanup(false)) {
              onRate?.(audio.playbackRate);
              resolve(true);
            }
          };
          const failed = (cause?: unknown) => {
            if (cleanup(true)) reject(audio.error ?? cause ?? new Error('Audio playback failed'));
          };
          const cancelled = () => {
            if (cleanup(true)) resolve(false);
          };
          const watchdog = watchPlayback(rate, () =>
            failed(new Error('Audio playback did not finish')),
          );
          const progress = () => watchdog.observe(audio.currentTime, audio.duration);
          current.current = cancelled;
          pause.current = (paused) => {
            watchdog.pause(paused);
            if (paused) audio.pause();
            else void audio.play().catch(failed);
          };
          audio.addEventListener('ended', ended);
          audio.addEventListener('error', failed);
          audio.addEventListener('durationchange', progress);
          audio.addEventListener('timeupdate', progress);
          progress();
          signal.addEventListener('abort', cancelled, { once: true });
          try {
            void audio.play().catch((error: unknown) => {
              if (!audio.paused || !(error instanceof DOMException) || error.name !== 'AbortError')
                failed(error);
            });
          } catch (error) {
            failed(error);
          }
        });
      },
    };
  }, []);
  useEffect(() => player.stop, [player]);
  return player;
}
