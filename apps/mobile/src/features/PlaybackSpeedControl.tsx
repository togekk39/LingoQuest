import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useTheme } from '../theme';
import { PLAYBACK_RATES, playbackRateLabels, type PlaybackRate } from './tts/playbackRates';
import type { PlaybackSpeed } from './voicePlayback';

export function PlaybackSpeedControl({
  speed,
  rates = PLAYBACK_RATES,
  disabled,
}: {
  speed: PlaybackSpeed;
  rates?: readonly PlaybackRate[];
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Velocidad de reproducción ${speed.rate}×`}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => setOpen(!open)}
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          minHeight: 44,
          paddingHorizontal: 12,
          borderRadius: 22,
          backgroundColor: colors.mint,
        }}
      >
        <Text style={{ color: colors.teal, fontFamily: 'ManropeBold' }}>{speed.rate}×</Text>
        <ChevronDown size={15} color={colors.teal} />
      </Pressable>
      {open && !disabled && (
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Velocidad de reproducción"
          style={{
            alignSelf: 'flex-start',
            borderWidth: 1,
            borderColor: colors.line,
            borderRadius: 12,
            padding: 4,
            marginTop: 4,
            backgroundColor: colors.paper,
          }}
        >
          {rates.map((rate) => (
            <Pressable
              key={rate}
              accessibilityRole="radio"
              accessibilityLabel={`${playbackRateLabels[rate]} ${rate}×`}
              accessibilityState={{ checked: rate === speed.rate }}
              onPress={() => {
                speed.select(rate);
                setOpen(false);
              }}
              style={{
                justifyContent: 'center',
                paddingHorizontal: 12,
                minHeight: 44,
                borderRadius: 8,
                backgroundColor: rate === speed.rate ? colors.mint : colors.paper,
              }}
            >
              <Text style={{ color: colors.ink }}>
                {rate}× · {playbackRateLabels[rate]}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
