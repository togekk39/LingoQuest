import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { localSettings } from '../lib/api';
import { DEFAULT_PLAYBACK_RATE, type PlaybackRate } from './tts/playbackRates';
import {
  DEFAULT_SPEECH_PREFERENCES,
  normalizeSpeechPreferences,
  type SpeechPreferences,
} from './tts/types';

export type PlaybackSpeed = {
  activityKey: string;
  rate: PlaybackRate;
  select: (rate: PlaybackRate) => void;
};

let savedRate: PlaybackRate = DEFAULT_PLAYBACK_RATE;
let pending: SpeechPreferences | undefined;
let writes = Promise.resolve();
const listeners = new Set<(rate: PlaybackRate) => void>();
let revision = 0;

function publishRate(rate: PlaybackRate) {
  revision++;
  savedRate = rate;
  listeners.forEach((listener) => listener(rate));
}

export async function getSpeechPreferences(): Promise<SpeechPreferences> {
  if (pending) return pending;
  const ticket = revision;
  const preferences = normalizeSpeechPreferences(
    await localSettings.get<unknown>('speech', DEFAULT_SPEECH_PREFERENCES),
  );
  if (ticket !== revision) return getSpeechPreferences();
  const rate = preferences.rate ?? DEFAULT_PLAYBACK_RATE;
  if (rate !== savedRate) publishRate(rate);
  return preferences;
}

export async function saveSpeechPreferences(value: SpeechPreferences) {
  const preferences = normalizeSpeechPreferences(value);
  pending = preferences;
  publishRate(preferences.rate ?? DEFAULT_PLAYBACK_RATE);
  const write = writes.then(() => localSettings.set('speech', preferences));
  writes = write.catch(() => {});
  try {
    await write;
  } finally {
    if (pending === preferences) pending = undefined;
  }
}

export function usePlaybackSpeed(activityKey: string, restart: (rate: PlaybackRate) => void) {
  const [preference, setPreference] = useState({ rate: savedRate, revision });
  const [selection, setSelection] = useState<{ activityKey: string; rate: PlaybackRate }>();
  const selected = useRef(selection);

  useEffect(() => {
    const reset = (rate: PlaybackRate) => {
      selected.current = undefined;
      setSelection(undefined);
      setPreference({ rate, revision });
    };
    listeners.add(reset);
    const refresh = () => void getSpeechPreferences().catch(() => {});
    refresh();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => {
      listeners.delete(reset);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (selected.current && selected.current.activityKey !== activityKey) {
      selected.current = undefined;
      setSelection(undefined);
    }
  }, [activityKey]);

  // Keep autoplay callbacks stable while a rate change restarts the active clip.
  // Mantén estables las funciones de reproducción automática al reiniciar el audio con otra velocidad.
  const selectedRate = useCallback(() => {
    const current = selected.current;
    return current?.activityKey === activityKey ? current.rate : undefined;
  }, [activityKey]);

  const speed: PlaybackSpeed = {
    // Saving even the same default clears temporary choices in nested controls.
    // Guardar la misma velocidad también borra las opciones temporales de los controles anidados.
    activityKey: `${activityKey}:${preference.revision}`,
    rate: selection?.activityKey === activityKey ? selection.rate : preference.rate,
    select(rate) {
      selected.current = { activityKey, rate };
      setSelection(selected.current);
      restart(rate);
    },
  };
  return { speed, selectedRate };
}
