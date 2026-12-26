import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { FormalListeningPlayback, ListeningItem } from '@lingoquest/offline-engine';
import { newId } from '../lib/api';
import { getChapterVoice } from '../lib/chapterPacks';
import { rememberListeningPlayback } from '../lib/listeningReceipts';
import { audioClips } from '../travel/audioClips';
import { useClipPlayer } from '../travel/useClipPlayer';
import { getVoiceProfile } from '../../../../content/voice/registry';
import { getOfflineVoices, playDeviceSpeech, stopDeviceSpeech } from './tts/deviceSpeech';
import {
  DEFAULT_PLAYBACK_RATE,
  supportedListeningRate,
  type PlaybackRate,
  type SupportedListeningRate,
} from './tts/playbackRates';
import type { SpeechPreferences } from './tts/types';
import { getSpeechPreferences, usePlaybackSpeed } from './usePlaybackSpeed';

export {
  getSpeechPreferences,
  saveSpeechPreferences,
  type PlaybackSpeed,
} from './usePlaybackSpeed';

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
  | 'personal-introduction'
  | 'repair'
  | 'challenge'
  | 'travel-vocabulary'
  | 'reference';

export type VoiceCue = {
  phrase: string;
  key?: string;
  assetId?: string;
  activityId?: string;
  characterId?: string;
  profileId?: string;
  context?: string;
  locale?: string;
  accent?: string;
  purpose?: VoicePurpose;
  rate?: PlaybackRate;
  allowSystemFallback?: boolean;
  starter?: Pick<VoiceCue, 'phrase' | 'purpose' | 'characterId' | 'context'>;
};

function allowsSystemFallback(cue: VoiceCue) {
  return (
    cue.allowSystemFallback === true &&
    (cue.purpose === 'reference' ||
      cue.purpose === 'vocabulary-example' ||
      cue.purpose === 'grammar-example') &&
    !cue.activityId &&
    !cue.assetId &&
    !cue.characterId &&
    !cue.profileId &&
    !cue.locale &&
    !cue.accent
  );
}

type ClipSource = 'voice-pack' | 'embedded' | 'bundled';
type VoiceSource =
  | { kind: ClipSource; id: string; revision: number; digest?: string; profileId?: string }
  | { kind: 'system'; reason: 'eligible-recording-missing' | 'personal-introduction' };
export type VoicePlaybackState =
  | { status: 'ready' | 'cancelled' | 'missing' | 'corrupted' }
  | { status: 'loading'; phrase: string }
  | { status: 'playing'; source: VoiceSource; rate: PlaybackRate; phrase?: string }
  | { status: 'failed'; source?: VoiceSource }
  | { status: 'completed' | 'fallback'; source: VoiceSource; rate: PlaybackRate };
export type AssessmentPlayback = FormalListeningPlayback;

type PlaybackOptions = {
  onSelect?: (index: number) => void;
  autoplay?: boolean;
  signal?: AbortSignal;
  preferences?: SpeechPreferences;
  rate?: PlaybackRate;
  listening?: 'supported';
};

export const OFFLINE_AUDIO_NOTICE =
  'No pudimos usar una voz de inglés sin conexión. Revisa las voces instaladas en tu dispositivo.';

let activePlayback: AbortController | undefined;
let playbackEpoch = 0;
let activeSystemPlayback: AbortController | undefined;
let systemStopping: Promise<void> = Promise.resolve();

function beginPlayback() {
  playbackEpoch++;
  activePlayback?.abort();
  const run = new AbortController();
  activePlayback = run;
  return run;
}

function endPlayback(run: AbortController) {
  if (activePlayback === run) activePlayback = undefined;
}

export async function stopVoicePlayback() {
  playbackEpoch++;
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

export function useVoicePlayback(chapterId = 'home', activityId?: string | number) {
  const player = useClipPlayer();
  const active = useRef<AbortController | undefined>(undefined);
  const assessmentEpoch = useRef(0);
  const [state, setState] = useState<VoicePlaybackState>({ status: 'ready' });
  const activityKey = `${chapterId}:${activityId ?? ''}`;
  const replay = useRef<
    { run: AbortController; restart: (rate: PlaybackRate) => void } | undefined
  >(undefined);

  const { speed, selectedRate } = usePlaybackSpeed(activityKey, (rate) => {
    const playing = replay.current;
    if (playing && activePlayback === playing.run && !playing.run.signal.aborted)
      playing.restart(rate);
  });
  const cancel = useCallback(() => {
    assessmentEpoch.current++;
    active.current?.abort();
  }, []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background' || next === 'inactive') cancel();
    });
    return () => {
      subscription.remove();
      cancel();
      active.current = undefined;
    };
  }, [cancel, activityKey]);
  const stop = useCallback(() => {
    cancel();
    setState({ status: 'ready' });
  }, [cancel]);
  const play = useCallback(
    async function runCues(cues: readonly VoiceCue[], options?: PlaybackOptions) {
      if (options?.signal?.aborted || !cues.length) return undefined;
      const run = beginPlayback();
      active.current = run;
      const { signal } = run;
      const adjustable = cues.every(({ purpose }) => purpose !== 'assessment');
      if (adjustable)
        replay.current = {
          run,
          restart: (rate) => void runCues(cues, { ...options, rate, autoplay: false }),
        };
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
        setStatus(
          adjustable && !options?.autoplay
            ? { status: 'loading', phrase: cues[0].phrase }
            : { status: 'ready' },
        );
        const settings = options?.preferences ?? (await getSpeechPreferences());
        if (options?.autoplay && !settings.npcAutoplay) return;
        if (signal.aborted) return { status: 'cancelled' } as const;
        const savedRate = settings.rate ?? DEFAULT_PLAYBACK_RATE;
        const localRate = adjustable ? selectedRate() : undefined;
        for (const [index, requested] of cues.entries()) {
          let cue = requested;
          if (signal.aborted) return { status: 'cancelled' } as const;
          options?.onSelect?.(index);
          const assessment = cue.purpose === 'assessment';
          const rate = assessment
            ? options?.listening === 'supported'
              ? supportedListeningRate(options.rate ?? savedRate)
              : 1
            : (options?.rate ?? cue.rate ?? localRate ?? savedRate);
          if (cue.purpose === 'personal-introduction') {
            const source: VoiceSource = { kind: 'system', reason: 'personal-introduction' };
            setStatus({ status: 'playing', source, rate, phrase: cue.phrase });
            const played = await playSystemVoice(cue.phrase, { ...settings, rate }, run).catch(
              () => false,
            );
            if (signal.aborted) return { status: 'cancelled' } as const;
            if (played) {
              result = setStatus({ status: 'completed', source, rate });
              continue;
            }
            if (!cue.starter) return setStatus({ status: 'failed', source });
            cue = cue.starter;
          }
          const registeredProfile =
            cue.characterId && !cue.locale && !cue.accent
              ? getVoiceProfile(cue.characterId)
              : undefined;
          const media = await getChapterVoice(chapterId, {
            key: cue.characterId ? undefined : cue.key,
            phrase: cue.phrase,
            assetId: cue.assetId,
            activityId: cue.activityId,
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
                  digest: selection.digest,
                  profileId: selection.profileId,
                }
              : bundled !== undefined
                ? { kind: 'bundled', id: cue.phrase, revision: 1 }
                : undefined;
          if (source) {
            setStatus({
              status: 'playing',
              source,
              rate,
              phrase: assessment ? undefined : cue.phrase,
            });
            try {
              await systemStopping;
              if (signal.aborted) return { status: 'cancelled' } as const;
              const uri = selection.status === 'ready' ? selection.uri : bundled!;
              let effectiveRate: number | undefined;
              const completed = await player.play(uri, rate, signal, (actual) => {
                effectiveRate = actual;
              });
              if (signal.aborted) return { status: 'cancelled' } as const;
              if (
                !completed ||
                (assessment &&
                  (effectiveRate === undefined ||
                    !Number.isFinite(effectiveRate) ||
                    Math.abs(effectiveRate - rate) > 0.001))
              )
                return setStatus({ status: 'failed', source });
              result = setStatus({ status: 'completed', source, rate });
            } finally {
              if (selection.status === 'ready') selection.release?.();
            }
            continue;
          }
          if (selection.status === 'corrupted') return setStatus({ status: 'corrupted' });
          if (
            selection.status === 'missing' &&
            settings.systemFallback &&
            allowsSystemFallback(cue)
          ) {
            const system: VoiceSource = { kind: 'system', reason: 'eligible-recording-missing' };
            setStatus({ status: 'playing', source: system, rate, phrase: cue.phrase });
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
        if (replay.current?.run === run) replay.current = undefined;
        endPlayback(run);
      }
    },
    [chapterId, player, selectedRate],
  );
  const playAssessment = useCallback(
    async (
      item: ListeningItem,
      rate?: SupportedListeningRate,
    ): Promise<AssessmentPlayback | undefined> => {
      const appState = AppState.currentState;
      if (item.chapterId !== chapterId || appState === 'background' || appState === 'inactive')
        return;
      const epoch = playbackEpoch + 1;
      const request = ++assessmentEpoch.current;
      const { activityId, phrase, context } = item;
      const result = await play(
        [{ phrase, purpose: 'assessment', context, activityId }],
        rate === undefined ? undefined : { listening: 'supported', rate },
      );
      if (
        playbackEpoch !== epoch ||
        assessmentEpoch.current !== request ||
        result?.status !== 'completed'
      )
        return;
      const { source } = result;
      if ((source.kind !== 'voice-pack' && source.kind !== 'embedded') || !source.digest) return;
      const proof: FormalListeningPlayback = {
        chapterId,
        activityId,
        phrase,
        assetId: source.id,
        revision: source.revision,
        digest: source.digest,
        mode: rate === undefined ? 'independent' : 'supported',
        rate: supportedListeningRate(result.rate),
        runId: newId(),
      };
      rememberListeningPlayback(item, proof);
      return proof;
    },
    [chapterId, play],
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
  return {
    play,
    playAssessment,
    playRecording,
    pause: player.pause,
    stop,
    state,
    speed,
    speechMessage: voiceMessage(state),
  };
}
