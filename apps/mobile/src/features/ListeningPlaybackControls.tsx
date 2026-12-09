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
  listen: (rate?: SupportedListeningRate) => Promise<AssessmentPlayback | undefined>;
  onStartSupport: () => boolean | Promise<boolean>;
  onComplete: (playback: AssessmentPlayback) => void;
  suggested?: boolean;
  suggestNormal?: boolean;
  alreadySupported?: boolean;
  disabled?: boolean;
}) {
  const [mode, setMode] = useState<'independent' | 'supported'>();
  const supported = !!alreadySupported || mode === 'supported';
  const [rate, setRate] = useState<SupportedListeningRate>();
  const helpRate = rate ?? slowerPlaybackRate(speed.rate);
  const [playing, setPlaying] = useState(false);
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function play(rate?: SupportedListeningRate) {
    const id = ++request.current;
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
              rate: helpRate,
              select: (value) => {
                const next = supportedListeningRate(value);
                setRate(next);
                if (playing) void play(next);
              },
            }}
            rates={SUPPORTED_LISTENING_RATES}
            disabled={disabled}
          />
        ) : (
          <Label>1× · Velocidad normal</Label>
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
                setMode('independent');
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
              setMode('supported');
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
