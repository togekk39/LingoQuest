import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Volume2, Square } from 'lucide-react-native';
import { Button, Label } from '../ui';
import { PlaybackSpeedControl } from './PlaybackSpeedControl';
import {
  SUPPORTED_LISTENING_RATES,
  slowerPlaybackRate,
  supportedListeningRate,
  type SupportedListeningRate,
} from './tts/playbackRates';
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
  disabled,
}: {
  label: string;
  speed: PlaybackSpeed;
  stop: () => void;
  pause?: (value: boolean) => void;
  listen: (rate?: SupportedListeningRate) => Promise<AssessmentPlayback | undefined>;
  onStartSupport: () => boolean | Promise<boolean>;
  onComplete: (playback: AssessmentPlayback) => void;
  suggested?: boolean;
  suggestNormal?: boolean;
  alreadySupported?: boolean;
  disabled?: boolean;
}) {
  const [choice, setChoice] = useState<'independent' | SupportedListeningRate>();
  const slow = speed.rate < 1;
  const defaultHelpRate = slow
    ? supportedListeningRate(speed.rate)
    : slowerPlaybackRate(speed.rate);
  const supported = !!alreadySupported || (choice === undefined ? slow : choice !== 'independent');
  const helpRate = typeof choice === 'number' ? choice : defaultHelpRate;
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const request = useRef(0);
  useEffect(() => setChoice(undefined), [speed.activityKey, speed.rate]);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function play(rate?: SupportedListeningRate) {
    const id = ++request.current;
    setPaused(false);
    setPlaying(true);
    try {
      if (rate !== undefined && !alreadySupported && !(await onStartSupport())) return;
      if (request.current !== id) return;
      const result = await listen(rate);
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
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 6 }}>
        <Button
          variant="secondary"
          icon={Volume2}
          onPress={() => void play(supported ? helpRate : undefined)}
          disabled={disabled}
        >
          {label}
        </Button>
        {supported ? (
          <PlaybackSpeedControl
            speed={{
              activityKey: speed.activityKey,
              rate: helpRate,
              select: (value) => {
                const next = supportedListeningRate(value);
                setChoice(next);
                if (playing) void play(next);
              },
            }}
            rates={SUPPORTED_LISTENING_RATES}
            disabled={disabled}
          />
        ) : (
          <Label>1× · Velocidad normal</Label>
        )}
        {playing && pause && (
          <Button
            variant="ghost"
            onPress={() => {
              pause(!paused);
              setPaused(!paused);
            }}
          >
            {paused ? 'Reanudar el mensaje' : 'Pausar el mensaje'}
          </Button>
        )}
        {playing && (
          <Button variant="ghost" icon={Square} onPress={cancel}>
            Detener el mensaje
          </Button>
        )}
      </View>
      {supported ? (
        <>
          <Label>Práctica con ayuda</Label>
          {!alreadySupported && (
            <Button
              variant="ghost"
              onPress={() => {
                cancel();
                setChoice('independent');
              }}
              disabled={disabled}
            >
              Comprobar mi comprensión
            </Button>
          )}
        </>
      ) : (
        <>
          {suggestNormal ? (
            <Label>¿Quieres probar a velocidad normal?</Label>
          ) : (
            suggested && <Label>¿Quieres escucharlo más despacio?</Label>
          )}
          <Button
            variant="ghost"
            onPress={() => {
              cancel();
              setChoice(defaultHelpRate);
            }}
            disabled={disabled}
          >
            Practicar con ayuda
          </Button>
        </>
      )}
    </View>
  );
}
