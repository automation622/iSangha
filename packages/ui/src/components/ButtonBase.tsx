import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { LiquidRim } from './LiquidGlass';
import { Text } from './Text';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';
import type { IconName } from '../theme/types';

export type ButtonSize = 'sm' | 'md' | 'lg';
export interface ButtonProps extends Omit<PressableProps, 'style' | 'children' | 'onPress' | 'disabled'> {
  title: string;
  onPress?: () => void | Promise<void>;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  success?: boolean;
  tone?: 'accent' | 'danger' | 'neutral';
  haptic?: 'light' | 'medium' | 'none';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const sizes = {
  sm: { h: 36, px: 14, icon: 16, minW: 64, box: 44 },
  md: { h: 48, px: 20, icon: 20, minW: 96, box: 48 },
  lg: { h: 56, px: 24, icon: 20, minW: 120, box: 56 },
} as const;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 24;

/** Checkmark that draws itself, with a soft halo, on success. */
function DrawCheck({ color, size, play }: { color: string; size: number; play: boolean }) {
  const { reduceMotion } = useTheme();
  const draw = useSharedValue(0);
  const halo = useSharedValue(0);

  React.useEffect(() => {
    if (!play) {
      draw.value = 0;
      halo.value = 0;
      return;
    }
    if (reduceMotion) {
      draw.value = 1;
      halo.value = 0;
      return;
    }
    draw.value = 0;
    halo.value = 0.001; // first frame: halo present at start, not after a tick
    draw.value = withTiming(1, { duration: 240, easing: Easing.out(Easing.quad) });
    halo.value = withSequence(
      withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 160 }),
    );
  }, [draw, halo, play, reduceMotion]);

  const drawProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - draw.value),
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: halo.value * 0.35,
    transform: [{ scale: 0.8 + halo.value * 0.6 }],
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          },
          haloStyle,
        ]}
      />
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <AnimatedPath
          d="M5 13l4 4L19 7"
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={CHECK_LENGTH}
          animatedProps={drawProps}
        />
      </Svg>
    </View>
  );
}

export function ButtonBase({
  title,
  onPress,
  size = 'md',
  icon,
  iconRight,
  fullWidth,
  disabled,
  loading,
  success,
  tone = 'accent',
  haptic: hp = 'light',
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
  variant,
}: ButtonProps & { variant: 'primary' | 'secondary' | 'ghost' }) {
  const theme = useTheme();
  const s = sizes[size];
  const colors = theme.colors;
  const { motion, reduceMotion } = theme;
  const [busy, setBusy] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const effectiveLoading = !!loading || busy;
  const labelOpacity = useSharedValue(loading || success ? 0 : 1);
  const spinnerOpacity = useSharedValue(loading ? 1 : 0);
  const successOpacity = useSharedValue(success ? 1 : 0);

  React.useEffect(() => {
    const timing = { duration: motion.duration.fast, easing: bezierEasing('standard') };
    if (reduceMotion) {
      labelOpacity.value = effectiveLoading || success ? 0 : 1;
      spinnerOpacity.value = effectiveLoading ? 1 : 0;
      successOpacity.value = success ? 1 : 0;
      return;
    }
    labelOpacity.value = withTiming(effectiveLoading || success ? 0 : 1, timing);
    spinnerOpacity.value = withTiming(effectiveLoading ? 1 : 0, timing);
    successOpacity.value = withTiming(success ? 1 : 0, timing);
  }, [
    labelOpacity,
    effectiveLoading,
    motion.duration.fast,
    reduceMotion,
    spinnerOpacity,
    success,
    successOpacity,
    theme.motion.easing.standard,
  ]);

  const labelColor = disabled && !success ? (colors.textTertiary as string) :
    variant === 'primary'
      ? (colors.textOnAccent as string)
      : variant === 'ghost'
        ? tone === 'danger'
          ? (colors.danger as string)
          : tone === 'neutral'
            ? (colors.text as string)
            : (colors.textAccent as string)
        : tone === 'danger'
          ? (colors.danger as string)
          : (colors.textAccent as string);

  const labelStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
    transform: [{ translateY: interpolate(labelOpacity.value, [0, 1], [-6, 0]) }],
  }));
  const spinnerStyle = useAnimatedStyle(() => ({
    opacity: spinnerOpacity.value,
    transform: [{ scale: interpolate(spinnerOpacity.value, [0, 1], [0.6, 1]) }],
    position: 'absolute' as const,
  }));
  const successStyle = useAnimatedStyle(() => ({
    opacity: successOpacity.value,
    transform: [{ scale: interpolate(successOpacity.value, [0, 1], [0.6, 1]) }],
    position: 'absolute' as const,
  }));

  const inner = (
    <View
      style={{
        minHeight: s.box,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: s.px,
        minWidth: fullWidth ? undefined : s.minW,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
        flexDirection: 'row',
        gap: 8,
        borderRadius: theme.radius.pill,
        opacity: 1,
        backgroundColor:
          disabled && !success
            ? (colors.controlTrack as string)
            : variant === 'secondary'
              ? (colors.glassFillStrong as string)
              : variant === 'ghost'
                ? 'transparent'
                : tone === 'danger'
                  ? (colors.dangerSolid as string)
                  : undefined,
        borderWidth: variant === 'secondary' || variant === 'primary' || (disabled && !success) ? 1 : 0,
        borderColor: disabled && !success ? (colors.separator as string) : tone === 'danger' ? (colors.sosBorder as string) : colors.sosBorder as string,
        boxShadow:
          Platform.OS === 'web' && variant === 'primary' && !disabled
            ? (theme.elevation.glow as unknown as string)
            : undefined,
        ...(Platform.OS !== 'web' && variant === 'primary' && !disabled
          ? {
              shadowColor: colors.donationSolid as string,
              shadowOpacity: 0.35,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 6,
            }
          : null),
      }}
    >
      {variant === 'primary' && (!disabled || success) ? (
        <LinearGradient
          colors={[colors.accentGradientTop as string, colors.accentGradientBottom as string]}
          style={[StyleSheet.absoluteFill, { borderRadius: theme.radius.pill }]}
        />
      ) : null}
      {variant === 'primary' && (!disabled || success) ? (
        <LiquidRim radius={theme.radius.pill} strength={0.75} pressed={pressed} />
      ) : variant === 'secondary' && !disabled ? (
        <LiquidRim radius={theme.radius.pill} strength={0.35} pressed={pressed} />
      ) : null}
      <Animated.View style={spinnerStyle} pointerEvents="none">
        <ActivityIndicator color={labelColor} />
      </Animated.View>
      <Animated.View style={successStyle} pointerEvents="none">
        <DrawCheck color={labelColor} size={s.icon + 8} play={!!success} />
      </Animated.View>
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, labelStyle]}>
        {!effectiveLoading && !success && icon ? <Ionicons name={icon} size={s.icon} color={labelColor} /> : null}
        <Text variant={size === 'sm' ? 'label' : 'bodyStrong'} tone="primary" style={{ color: labelColor }}>
          {title}
        </Text>
        {!effectiveLoading && !success && iconRight ? <Ionicons name={iconRight} size={s.icon} color={labelColor} /> : null}
      </Animated.View>
    </View>
  );

  return (
    <PressableScale
      elastic={variant === 'primary'}
      scaleTo={variant === 'primary' ? 0.965 : 0.97}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled || effectiveLoading || success}
      pressGuardMs={600}
      onPress={() => {
        if (!onPress || busy) return;
        const r = onPress();
        if (r && typeof (r as Promise<void>).then === 'function') {
          setBusy(true);
          void (r as Promise<void>).finally(() => setBusy(false));
        }
      }}
      haptic={hp === 'none' ? 'none' : hp}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled || effectiveLoading, busy: effectiveLoading }}
      testID={testID}
      style={style}
    >
      {inner}
    </PressableScale>
  );
}
