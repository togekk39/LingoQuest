import { JournalLeaf } from './Journal';
import { useTheme } from './theme';
import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { MotionPressable, useReducedMotion } from './motion';

export function Label({ children, style }: { children: React.ReactNode; style?: any }) {
  const u = useStyles();

  return <Text style={[u.label, style]}>{children}</Text>;
}
export function Heading({ children, style }: { children: React.ReactNode; style?: any }) {
  const u = useStyles();

  return <Text style={[u.heading, style]}>{children}</Text>;
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const u = useStyles();

  return <JournalLeaf style={[u.card, style]}>{children}</JournalLeaf>;
}
export function Button({
  children,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled,
  loading,
  style,
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'audio' | 'secondary' | 'ghost' | 'danger';
  icon?: LucideIcon;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors: C, mode } = useTheme();
  const u = useStyles();
  const filled = variant === 'primary' || variant === 'audio';
  const color = filled ? C.onPrimary : variant === 'danger' ? C.red : C.teal;
  const surface = {
    primary: { backgroundColor: mode === 'light' ? C.accent : C.primary, borderColor: '#67351F' },
    audio: { backgroundColor: '#315641', borderColor: '#203D30' },
    secondary: { backgroundColor: C.mint, borderColor: mode === 'light' ? '#95A58D' : '#71846E' },
    ghost: { backgroundColor: C.white, borderColor: C.line },
    danger: { backgroundColor: C.white, borderColor: C.red },
  }[variant];

  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        u.button,
        surface,
        !pressed &&
          !disabled &&
          !loading && {
            boxShadow: `0px 2px 0px ${surface.borderColor}, 0px 3px 4px rgba(67, 45, 28, 0.13)`,
          },
        style,
        { opacity: disabled || loading ? 0.45 : pressed ? 0.9 : 1 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {filled && <ButtonKeyline />}
          {Icon && <Icon size={19} color={color} />}
          <Text style={[u.buttonText, { color }]}>{children}</Text>
        </>
      )}
    </MotionPressable>
  );
}
export function ButtonKeyline() {
  return <View pointerEvents="none" style={buttonKeyline} />;
}
const buttonKeyline: ViewStyle = {
  position: 'absolute',
  left: 3,
  top: 3,
  right: 3,
  bottom: 3,
  borderRadius: 6,
  borderColor: 'rgba(255, 232, 183, 0.48)',
  borderWidth: 1,
};
export function Pill({
  children,
  color,
  bg,
}: {
  children: React.ReactNode;
  color?: string;
  bg?: string;
}) {
  const { colors: C } = useTheme();
  color ??= C.teal;
  bg ??= C.mint;

  return (
    <JournalLeaf
      compact
      kind="stamp"
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: bg,
      }}
    >
      <Text style={{ fontFamily: 'ManropeBold', fontSize: 10, color, letterSpacing: 0.6 }}>
        {children}
      </Text>
    </JournalLeaf>
  );
}
export function ProgressBar({
  value,
  color,
  height = 7,
  accessibilityLabel,
}: {
  value: number;
  color?: string;
  height?: number;
  accessibilityLabel?: string;
}) {
  const { colors: C } = useTheme();
  color ??= C.teal;
  const reduced = useReducedMotion();
  const target = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  const fill = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    if (reduced) {
      fill.setValue(target);
      return;
    }
    const animation = Animated.timing(fill, {
      toValue: target,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [target, reduced, fill]);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(target * 100)}
      style={{ height, backgroundColor: C.line, borderRadius: 8, overflow: 'hidden' }}
    >
      <Animated.View
        style={{
          height: '100%',
          width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: color,
          borderRadius: 8,
        }}
      />
    </View>
  );
}
export function useStyles() {
  const { colors: C, tone } = useTheme();
  return StyleSheet.create({
    label: { fontFamily: 'Manrope', fontSize: 13, color: C.muted, lineHeight: 21 },
    heading: { fontFamily: 'LoraBold', fontSize: 25, color: C.ink },
    card: {
      backgroundColor: tone('white', 'background'),
      padding: 24,
    },
    button: {
      minHeight: 47,
      borderRadius: 10,
      borderWidth: 1,
      paddingHorizontal: 17,
      paddingVertical: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    buttonText: { fontFamily: 'ManropeBold', fontSize: 13, flexShrink: 1, textAlign: 'center' },
  });
}
