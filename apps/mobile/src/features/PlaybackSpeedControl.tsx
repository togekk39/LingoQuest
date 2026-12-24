import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useTheme } from '../theme';
import { PLAYBACK_RATES, playbackRateLabels, type PlaybackRate } from './tts/playbackRates';
import type { PlaybackSpeed } from './usePlaybackSpeed';

type OptionsProps = {
  value: PlaybackRate;
  onSelect: (rate: PlaybackRate) => void;
  rates?: readonly PlaybackRate[];
  disabled?: boolean;
  layout: 'settings' | 'menu';
};

export function PlaybackSpeedOptions({
  value,
  onSelect,
  rates = PLAYBACK_RATES,
  disabled,
  layout,
}: OptionsProps) {
  const { colors } = useTheme();
  const settings = layout === 'settings';
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={settings ? 'Velocidad de pronunciación' : 'Velocidad de reproducción'}
      style={
        settings
          ? { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
          : {
              alignSelf: 'flex-start',
              borderWidth: 1,
              borderColor: colors.line,
              borderRadius: 12,
              padding: 4,
              marginTop: 4,
              backgroundColor: colors.paper,
            }
      }
    >
      {rates.map((rate) => (
        <Pressable
          key={rate}
          accessibilityRole="radio"
          accessibilityLabel={`${settings ? 'Velocidad' : playbackRateLabels[rate]} ${rate}×`}
          accessibilityState={{ checked: rate === value, disabled }}
          aria-checked={rate === value}
          disabled={disabled}
          onPress={() => onSelect(rate)}
          style={{
            justifyContent: 'center',
            paddingHorizontal: 12,
            minHeight: 44,
            borderRadius: settings ? 10 : 8,
            backgroundColor: rate === value ? colors.mint : colors.paper,
          }}
        >
          <Text
            style={
              settings
                ? { color: colors.teal, fontFamily: 'ManropeBold', fontSize: 12 }
                : { color: colors.ink }
            }
          >
            {rate}× · {playbackRateLabels[rate]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function PlaybackSpeedControl({
  speed,
  rates,
  disabled,
}: {
  speed: PlaybackSpeed;
  rates?: readonly PlaybackRate[];
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [speed.activityKey]);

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
        <PlaybackSpeedOptions
          layout="menu"
          value={speed.rate}
          rates={rates}
          onSelect={(rate) => {
            speed.select(rate);
            setOpen(false);
          }}
        />
      )}
    </View>
  );
}
