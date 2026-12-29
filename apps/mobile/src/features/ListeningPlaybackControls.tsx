import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { Headphones, Pause, Play, Volume2, Square } from 'lucide-react-native';
import { useTheme } from '../theme';
import { Button, Label } from '../ui';
import { PlaybackSpeedControl } from './PlaybackSpeedControl';
import type { PlaybackRate } from './tts/playbackRates';
import { getSpeechPreferences } from './usePlaybackSpeed';
import type { AssessmentPlayback, PlaybackSpeed } from './voicePlayback';

export function ListeningPlaybackControls({
  label,
  speed,
  stop,
  pause,
  listen,
  onStartSupport,
  onComplete,
  suggested,
  suggestNormal,
  alreadySupported,
  autoplay,
  disabled,
}: {
  label: string;
  speed: PlaybackSpeed;
  stop: () => void;
  pause?: (value: boolean) => void;
  listen: (rate?: PlaybackRate) => Promise<AssessmentPlayback | undefined>;
  onStartSupport: () => boolean | Promise<boolean>;
  onComplete: (playback: AssessmentPlayback) => void;
  suggested?: boolean;
  suggestNormal?: boolean;
  alreadySupported?: boolean;
  autoplay?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const [choice, setChoice] = useState<PlaybackRate>();
  const rate = choice ?? speed.rate;
  const supported = alreadySupported || rate !== 1;
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const request = useRef(0);
  // Each question mounts with its own attempt key. Settings changes must not replay it.
  // Cada pregunta se monta con la clave del intento. Cambiar los ajustes no debe repetirla.
  const onEntry = useRef(autoplay && !disabled ? () => play(rate, true) : undefined);
  useEffect(() => setChoice(undefined), [speed.activityKey, speed.rate]);
  useEffect(() => {
    void onEntry.current?.();
    return () => {
      request.current++;
    };
  }, []);
  async function play(next: PlaybackRate, automatic = false) {
    const id = ++request.current;
    if (automatic) {
      const { npcAutoplay } = await getSpeechPreferences();
      if (!npcAutoplay || request.current !== id || AppState.currentState !== 'active') return;
    }
    setPaused(false);
    setPlaying(true);
    try {
      if (next !== 1 && !alreadySupported && !(await onStartSupport())) return;
      if (request.current !== id) return;
      const result = await listen(alreadySupported || next !== 1 ? next : undefined);
      if (result && request.current === id) onComplete(result);
    } finally {
      if (request.current === id) setPlaying(false);
    }
  }
  function cancel() {
    request.current++;
    stop();
    setPlaying(false);
  }
  const PauseIcon = paused ? Play : Pause;
  const iconButton = {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  } as const;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <Button
          variant="audio"
          icon={Volume2}
          onPress={() => void play(rate)}
          style={{ flex: 1, paddingHorizontal: 10, minHeight: 48 }}
          disabled={disabled}
        >
          {label}
        </Button>
        <PlaybackSpeedControl
          speed={{
            activityKey: speed.activityKey,
            rate,
            select: (next) => {
              setChoice(next);
              if (playing && next !== rate) void play(next);
            },
          }}
          disabled={disabled}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
        <Headphones size={16} color={colors.muted} />
        <Label style={{ flex: 1 }}>{supported ? 'Práctica con ayuda' : 'Práctica sin ayuda'}</Label>
        {playing && pause && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={paused ? 'Reanudar el mensaje' : 'Pausar el mensaje'}
            style={iconButton}
            onPress={() => {
              pause(!paused);
              setPaused(!paused);
            }}
          >
            <PauseIcon size={18} color={colors.teal} fill={colors.teal} />
          </Pressable>
        )}
        {playing && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Detener el mensaje"
            style={iconButton}
            onPress={cancel}
          >
            <Square size={16} color={colors.teal} fill={colors.teal} />
          </Pressable>
        )}
      </View>
      {suggestNormal && !alreadySupported && rate !== 1 ? (
        <Label>¿Quieres probar a velocidad normal?</Label>
      ) : (
        suggested && !supported && <Label>¿Quieres escucharlo más despacio?</Label>
      )}
    </View>
  );
}
