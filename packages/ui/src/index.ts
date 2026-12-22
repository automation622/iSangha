// Theme
export { ThemeProvider, useTheme, type ThemeProviderProps } from './theme/ThemeContext';
export { FrameProvider, useFrame, type FrameInfo } from './theme/FrameContext';
export { createTheme } from './theme/createTheme';
export { tokens } from './theme/tokens';
export { spring, decay, duration, easing, stagger, staggerDelay } from './theme/motion';
export { toneColors } from './theme/tone';
export type {
  ColorScheme,
  ThemeMode,
  ThemeIdentity,
  DayPhaseName,
  HeroTokens,
  GlassMode,
  TypeVariant,
  TextTone,
  Tone,
  ElevationLevel,
  BlurLevel,
  AuroraVariant,
  RadiusToken,
  SpaceToken,
  CoverVariant,
  CoverMotif,
  IconName,
  TypeStyle,
  AuroraSpec,
  Theme,
  ThemeContextValue,
  SemanticColors,
  ImmersiveColors,
  LayoutTokens,
  MotionTokens,
} from './theme/types';
export { haptic, setHapticsEnabled, hapticsEnabled, subscribeHaptics, type HapticKind } from './haptics';

// Primitives
export { Text, type TextProps } from './components/Text';
export { AppBackground, type AppBackgroundProps } from './components/AppBackground';
export {
  GlassSurface,
  GlassCard,
  type GlassLevel,
  type GlassSurfaceProps,
  type GlassCardProps,
} from './components/Glass';
export { PressableScale, type PressableScaleProps } from './components/PressableScale';
export { LiquidRim, withAlpha, type LiquidRimProps } from './components/LiquidGlass';
export { PrimaryButton } from './components/PrimaryButton';
export { SecondaryButton } from './components/SecondaryButton';
export { GhostButton } from './components/GhostButton';
export type { ButtonProps, ButtonSize } from './components/ButtonBase';
export { IconButton, type IconButtonProps } from './components/IconButton';
export { Chip, type ChipProps } from './components/Chip';
export { SegmentedControl, type SegmentedControlProps, type SegmentOption } from './components/SegmentedControl';
export { TextField, type TextFieldProps } from './components/TextField';
export { OTPInput, type OTPInputProps } from './components/OTPInput';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { Switch, type SwitchProps } from './components/Switch';
export { ListRow, ListGroup, type ListRowProps, type ListGroupProps } from './components/ListRow';
export { Avatar, AvatarStack, type AvatarProps, type AvatarSize, type AvatarStackProps } from './components/Avatar';
export { Badge, LivePill, type BadgeProps, type LivePillProps } from './components/Badge';
export {
  ProgressRing,
  ProgressBar,
  SegmentedProgress,
  type ProgressRingProps,
  type ProgressBarProps,
  type SegmentedProgressProps,
} from './components/Progress';
export { StatTile, type StatTileProps } from './components/StatTile';
export { SectionHeader, type SectionHeaderProps } from './components/SectionHeader';
export { Divider, type DividerProps } from './components/Divider';
export {
  Skeleton,
  SkeletonText,
  SkeletonCard,
  type SkeletonProps,
  type SkeletonTextProps,
  type SkeletonCardProps,
} from './components/Skeleton';
export { Banner, type BannerProps } from './components/Banner';
export {
  BottomSheet,
  AnimatedFilterChips,
  type BottomSheetProps,
  type AnimatedFilterChipsProps,
} from './components/BottomSheet';
export { RatingScale, type RatingScaleProps } from './components/RatingScale';
export { GlowOrb, type GlowOrbProps } from './components/GlowOrb';
export { useBreathCycle, type BreathPhase, type BreathPattern } from './components/useBreathCycle';

// Deprecated — removed in finalization (§7.6)
export { colors, spacing, radius, fontSize } from './theme/legacy';
export { BlockerCard } from './components/BlockerCard';
export { RatingSlider } from './components/RatingSlider';