import React from 'react';
import { Pressable, Text } from 'react-native';
import { Check, Circle, ToggleLeft, ToggleRight } from 'lucide-react-native';
import { useTheme } from '../theme';

export function VoiceOption({
  label,
  accessibilityLabel = label,
  checked,
  onPress,
  variant = 'radio',
}: {
  label: string;
  accessibilityLabel?: string;
  checked: boolean;
  onPress: () => void;
  variant?: 'radio' | 'switch' | 'menu';
}) {
  const { colors } = useTheme();
  const toggle = variant === 'switch';
  const menu = variant === 'menu';
  const color = checked ? colors.white : colors.ink;
  const Icon = toggle ? (checked ? ToggleRight : ToggleLeft) : checked ? Check : Circle;
  return (
    <Pressable
      accessibilityRole={toggle ? 'switch' : 'radio'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      aria-checked={checked}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        flexGrow: variant === 'radio' ? 1 : 0,
        alignItems: 'center',
        gap: 8,
        minHeight: 44,
        maxWidth: '100%',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: menu ? 8 : 10,
        borderWidth: 1,
        borderColor: checked ? colors.teal : menu ? colors.white : colors.line,
        backgroundColor: checked ? colors.teal : colors.white,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Icon
        size={toggle ? 24 : 16}
        color={color}
        strokeWidth={checked ? 2.75 : 1.75}
        style={{ flexShrink: 0 }}
      />
      <Text
        style={{
          flexShrink: 1,
          color,
          fontFamily: 'ManropeBold',
          fontSize: menu || toggle ? 14 : 12,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
