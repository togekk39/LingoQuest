import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutRectangle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useTheme } from '../theme';
import { PLAYBACK_RATES, playbackRateLabels, type PlaybackRate } from './tts/playbackRates';
import type { PlaybackSpeed } from './usePlaybackSpeed';
import { VoiceOption } from './VoiceOption';

type OptionsProps = {
  value: PlaybackRate;
  onSelect: (rate: PlaybackRate) => void;
  layout: 'settings' | 'menu';
};

export function PlaybackSpeedOptions({ value, onSelect, layout }: OptionsProps) {
  const settings = layout === 'settings';
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={settings ? 'Velocidad de pronunciación' : 'Velocidad de reproducción'}
      style={settings ? { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } : { gap: 2 }}
    >
      {PLAYBACK_RATES.map((rate) => (
        <VoiceOption
          key={rate}
          variant={settings ? 'radio' : 'menu'}
          accessibilityLabel={`${settings ? 'Velocidad' : playbackRateLabels[rate]} ${rate}×`}
          label={`${rate}× · ${playbackRateLabels[rate]}`}
          checked={rate === value}
          onPress={() => onSelect(rate)}
        />
      ))}
    </View>
  );
}

export function PlaybackSpeedControl({
  speed,
  disabled,
}: {
  speed: PlaybackSpeed;
  disabled?: boolean;
}) {
  const { colors, mode } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const trigger = useRef<View>(null);
  const [anchor, setAnchor] = useState<LayoutRectangle>();
  useEffect(() => setAnchor(undefined), [speed.activityKey, width, height]);

  function open() {
    trigger.current?.measureInWindow((x, y, width, height) => {
      if (width && height) setAnchor({ x, y, width, height });
    });
  }
  const close = () => setAnchor(undefined);
  const Chevron = anchor ? ChevronUp : ChevronDown;
  const margin = 12;
  const gap = 6;
  const leftEdge = insets.left + margin;
  const rightEdge = width - insets.right - margin;
  const menuWidth = Math.min(256, rightEdge - leftEdge);
  const left = Math.max(leftEdge, Math.min(anchor?.x ?? 0, rightEdge - menuWidth));
  const below = anchor ? anchor.y + anchor.height + gap : 0;
  const roomBelow = height - insets.bottom - margin - below;
  const roomAbove = (anchor?.y ?? 0) - gap - insets.top - margin;
  const above = roomAbove > roomBelow && roomBelow < 240;

  return (
    <View>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel={`Velocidad de reproducción ${speed.rate}×`}
        accessibilityState={{ expanded: !!anchor, disabled }}
        disabled={disabled}
        onPress={open}
        style={({ pressed }) => ({
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
          minHeight: 48,
          minWidth: 86,
          paddingHorizontal: 12,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: mode === 'light' ? '#AC7440' : colors.gold,
          backgroundColor: mode === 'light' ? '#FFE3AC' : '#443121',
          boxShadow:
            pressed || anchor ? 'none' : '0px 2px 0px #966036, 0px 3px 4px rgba(67, 45, 28, 0.13)',
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Text style={{ color: colors.ink, fontFamily: 'ManropeBold', fontSize: 15 }}>
          {speed.rate}×
        </Text>
        <Chevron size={16} color={colors.ink} />
      </Pressable>
      {anchor && (
        <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar menú de velocidad"
            style={StyleSheet.absoluteFill}
            onPress={close}
          />
          <ScrollView
            style={{
              position: 'absolute',
              left,
              width: menuWidth,
              ...(above
                ? { bottom: height - anchor.y + gap, maxHeight: roomAbove }
                : { top: below, maxHeight: roomBelow }),
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: colors.white,
              boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.22)',
            }}
            contentContainerStyle={{ padding: 4 }}
            keyboardShouldPersistTaps="handled"
          >
            <PlaybackSpeedOptions
              layout="menu"
              value={speed.rate}
              onSelect={(rate) => {
                close();
                speed.select(rate);
              }}
            />
          </ScrollView>
        </Modal>
      )}
    </View>
  );
}
