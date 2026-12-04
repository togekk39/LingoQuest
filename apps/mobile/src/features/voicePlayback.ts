import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { localSettings } from '../lib/api';
import { getChapterVoice } from '../lib/chapterPacks';
import { audioClips } from '../travel/audioClips';
import { useClipPlayer } from '../travel/useClipPlayer';
import { getVoiceProfile } from '../../../../content/voice/registry';
import { getOfflineVoices, playDeviceSpeech, stopDeviceSpeech } from './tts/deviceSpeech';
import {
  DEFAULT_SPEECH_PREFERENCES,
  normalizeSpeechPreferences,
  type SpeechPreferences,
} from './tts/types';

export type VoicePurpose =
  | 'assessment'
  | 'story-dialogue'
  | 'story-guide'
  | 'npc-reply'
  | 'vocabulary'
  | 'vocabulary-example'
  | 'grammar-example'
  | 'lesson-dialogue'
  | 'reading'
  | 'pronunciation'
  | 'repair'
  | 'challenge'
  | 'travel-vocabulary'
  | 'reference';

export type VoiceCue = {
  phrase: string;
  key?: string;
  assetId?: string;
  characterId?: string;
  profileId?: string;
  context?: string;
  locale?: string;
  accent?: string;
  purpose?: VoicePurpose;
  slower?: boolean;
  allowSystemFallback?: boolean;
};

type ClipSource = 'voice-pack' | 'embedded' | 'bundled';
type VoiceSource =
  | { kind: ClipSource; id: string; revision: number; profileId?: string }
  | { kind: 'system'; reason: 'eligible-recording-missing' };
export type VoicePlaybackState =
  | { status: 'ready' | 'cancelled' | 'missing' | 'corrupted' }
  | { status: 'failed'; source?: VoiceSource }
  | { status: 'playing' | 'completed' | 'fallback'; source: VoiceSource; rate: number };
export type AssessmentPlayback = {
  assetId: string;
  revision: number;
  source: 'voice-pack' | 'embedded';
  rate: 1;
};

type PlaybackOptions = {
  onSelect?: (index: number) => void;
  autoplay?: boolean;
  signal?: AbortSignal;
  preferences?: SpeechPreferences;
};

export const OFFLINE_AUDIO_NOTICE =
  'No pudimos usar una voz de inglés sin conexión. Revisa las voces instaladas en tu dispositivo.';

export async function getSpeechPreferences() {
  return normalizeSpeechPreferences(
    await localSettings.get<unknown>('speech', DEFAULT_SPEECH_PREFERENCES),
  );
}

export async function saveSpeechPreferences(value: SpeechPreferences) {
  await localSettings.set('speech', normalizeSpeechPreferences(value));
}

let activePlayback: AbortController | undefined;
let activeSystemPlayback: AbortController | undefined;
let systemStopping: Promise<void> = Promise.resolve();

function beginPlayback() {
  activePlayback?.abort();
  const run = new AbortController();
  activePlayback = run;
  return run;
}

function endPlayback(run: AbortController) {
  if (activePlayback === run) activePlayback = undefined;
}

export async function stopVoicePlayback() {
  activePlayback?.abort();
  await systemStopping;
}

async function playSystemVoice(text: string, preferences: SpeechPreferences, run: AbortController) {
  const { signal } = run;
  const cancel = () => {
    if (activeSystemPlayback !== run) return;
    activeSystemPlayback = undefined;
    systemStopping = Promise.resolve()
      .then(stopDeviceSpeech)
      .catch(() => {});
  };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    await systemStopping;
    if (signal.aborted) return false;
    const voices = await getOfflineVoices();
    if (signal.aborted) return false;
    activeSystemPlayback = run;
    return await playDeviceSpeech(text, preferences, voices, () => !signal.aborted);
  } finally {
    signal.removeEventListener('abort', cancel);
    if (activeSystemPlayback === run) activeSystemPlayback = undefined;
  }
}

export async function previewSystemVoice(text: string, preferences: SpeechPreferences) {
  const run = beginPlayback();
  try {
    const played = await playSystemVoice(text, preferences, run);
    return { played: played && !run.signal.aborted, cancelled: run.signal.aborted };
  } catch {
    return { played: false, cancelled: run.signal.aborted };
  } finally {
    endPlayback(run);
  }
}

function voiceMessage(state: VoicePlaybackState) {
  switch (state.status) {
    case 'missing':
      return 'Audio no disponible. Revisa la descarga del capítulo.';
    case 'corrupted':
      return 'El archivo de voz está dañado. Vuelve a descargar el capítulo.';
    case 'failed':
      return state.source?.kind === 'system'
        ? OFFLINE_AUDIO_NOTICE
        : 'No pudimos reproducir el audio. Inténtalo de nuevo o revisa la descarga del capítulo.';
    case 'fallback':
      return 'Voz del sistema';
    case 'playing':
    case 'completed':
      switch (state.source.kind) {
        case 'voice-pack':
          return state.source.profileId && !state.source.profileId.startsWith('legacy-')
            ? 'Voz de LingoQuest · Audio descargado'
            : 'Grabación original · Audio descargado';
        case 'embedded':
          return 'Audio descargado';
        case 'bundled':
          return 'Audio incluido';
        case 'system':
          return 'Voz del sistema';
      }
    default:
      return '';
  }
}

export function useVoicePlayback(chapterId = 'home') {
  const player = useClipPlayer();
  const active = useRef<AbortController | undefined>(undefined);
  const [state, setState] = useState<VoicePlaybackState>({ status: 'ready' });
  const cancel = useCallback(() => active.current?.abort(), []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background' || next === 'inactive') cancel();
    });
    return () => {
      subscription.remove();
      const playback = active.current;
      active.current = undefined;
      playback?.abort();
    };
  }, [cancel, chapterId]);
  const stop = useCallback(() => {
    cancel();
    setState({ status: 'ready' });
  }, [cancel]);
  const play = useCallback(
    async (cues: readonly VoiceCue[], options?: PlaybackOptions) => {
      if (options?.signal?.aborted || !cues.length) return undefined;
      const run = beginPlayback();
      active.current = run;
      const { signal } = run;
      const cancelRun = () => run.abort();
      const setStatus = (value: VoicePlaybackState) => {
        if (active.current === run) setState(value);
        return value;
      };
      const handleCancellation = () => setStatus({ status: 'cancelled' });
      signal.addEventListener('abort', handleCancellation, { once: true });
      options?.signal?.addEventListener('abort', cancelRun, { once: true });
      let result: VoicePlaybackState | undefined;
      try {
        setStatus({ status: 'ready' });
        const settings = options?.preferences ?? (await getSpeechPreferences());
        if (options?.autoplay && !settings.npcAutoplay) return;
        for (const [index, cue] of cues.entries()) {
          if (signal.aborted) return { status: 'cancelled' } as const;
          options?.onSelect?.(index);
          const assessment = cue.purpose === 'assessment';
          const rate = assessment
            ? 1
            : cue.slower
              ? Math.max(0.55, (settings.rate ?? 1) * 0.75)
              : (settings.rate ?? 1);
          const registeredProfile =
            cue.characterId && !cue.locale && !cue.accent
              ? getVoiceProfile(cue.characterId)
              : undefined;
          const media = await getChapterVoice(chapterId, {
            key: cue.characterId ? undefined : cue.key,
            phrase: cue.phrase,
            assetId: cue.assetId,
            purpose: cue.purpose,
            characterId: cue.characterId,
            profileId: cue.profileId ?? registeredProfile?.voiceProfileId,
            context: cue.context,
            locale: cue.locale,
            accent: cue.accent,
            assessment,
          });
          const mayUseHistorical =
            !(media.status === 'missing' && media.production) &&
            !cue.assetId &&
            !cue.profileId &&
            !cue.locale &&
            !cue.accent;
          const historical =
            media.status === 'missing' &&
            !assessment &&
            mayUseHistorical &&
            (cue.characterId || cue.context) &&
            !signal.aborted
              ? await getChapterVoice(chapterId, { key: cue.key, phrase: cue.phrase })
              : media;
          const incompatible =
            historical !== media &&
            historical.status === 'ready' &&
            historical.source === 'voice-pack' &&
            historical.purpose !== 'legacy' &&
            !(cue.key && historical.profileId === 'legacy-piper-ljspeech');
          if (incompatible) historical.release?.();
          const selection = incompatible ? media : historical;
          if (signal.aborted) {
            if (selection.status === 'ready') selection.release?.();
            return { status: 'cancelled' } as const;
          }
          const bundled =
            selection.status === 'missing' &&
            chapterId === 'home' &&
            !assessment &&
            !cue.key &&
            mayUseHistorical
              ? audioClips[cue.phrase]
              : undefined;
          const source: VoiceSource | undefined =
            selection.status === 'ready'
              ? {
                  kind: selection.source,
                  id: selection.assetId,
                  revision: selection.revision,
                  profileId: selection.profileId,
                }
              : bundled !== undefined
                ? { kind: 'bundled', id: cue.phrase, revision: 1 }
                : undefined;
          if (source) {
            setStatus({ status: 'playing', source, rate });
            try {
              await systemStopping;
              if (signal.aborted) return { status: 'cancelled' } as const;
              const uri = selection.status === 'ready' ? selection.uri : bundled!;
              const completed = await player.play(uri, rate, signal);
              if (signal.aborted) return { status: 'cancelled' } as const;
              if (!completed) return setStatus({ status: 'failed' });
              result = setStatus({ status: 'completed', source, rate });
            } finally {
              if (selection.status === 'ready') selection.release?.();
            }
            continue;
          }
          if (selection.status === 'corrupted') return setStatus({ status: 'corrupted' });
          if (cue.purpose === 'reference' && cue.allowSystemFallback && settings.systemFallback) {
            const system: VoiceSource = { kind: 'system', reason: 'eligible-recording-missing' };
            setStatus({ status: 'playing', source: system, rate });
            const played = await playSystemVoice(cue.phrase, { ...settings, rate }, run).catch(
              () => false,
            );
            if (signal.aborted) return { status: 'cancelled' } as const;
            if (played) {
              result = setStatus({ status: 'fallback', source: system, rate });
              continue;
            }
            return setStatus({ status: 'failed', source: system });
          }
          return setStatus({ status: 'missing' });
        }
        return result;
      } catch {
        if (!signal.aborted) {
          player.stop(true);
          return setStatus({ status: 'failed' });
        }
        return { status: 'cancelled' } as const;
      } finally {
        signal.removeEventListener('abort', handleCancellation);
        options?.signal?.removeEventListener('abort', cancelRun);
        if (active.current === run) active.current = undefined;
        endPlayback(run);
      }
    },
    [chapterId, player],
  );
  const playAssessment = useCallback(
    async (phrase: string, context?: string): Promise<AssessmentPlayback | undefined> => {
      const result = await play([{ phrase, purpose: 'assessment', context }]);
      if (result?.status !== 'completed') return;
      const { source } = result;
      if (source.kind !== 'voice-pack' && source.kind !== 'embedded') return;
      return { assetId: source.id, revision: source.revision, source: source.kind, rate: 1 };
    },
    [play],
  );
  const playRecording = useCallback(
    async (uri: string, signal: AbortSignal) => {
      if (signal.aborted) return false;
      const run = beginPlayback();
      active.current = run;
      const abort = () => run.abort();
      signal.addEventListener('abort', abort, { once: true });
      try {
        await systemStopping;
        return !run.signal.aborted && (await player.play(uri, 1, run.signal));
      } finally {
        signal.removeEventListener('abort', abort);
        if (active.current === run) active.current = undefined;
        endPlayback(run);
      }
    },
    [player],
  );
  return { play, playAssessment, playRecording, stop, state, speechMessage: voiceMessage(state) };
}
