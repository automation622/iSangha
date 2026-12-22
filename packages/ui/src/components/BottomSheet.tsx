import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ZoomOut,
  LinearTransition,
  useAnimatedStyle,
  withSequence,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from './Glass';
import { IconButton } from './IconButton';
import { Chip } from './Chip';
import { Text } from './Text';
import { useFrame } from '../theme/FrameContext';
import { useTheme } from '../theme';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: 'glass' | 'immersive';
  dismissible?: boolean;
  showHandle?: boolean;
  maxHeightRatio?: number;
  accessibilityLabel?: string;
  testID?: string;
  /** Enables pan-to-dismiss and snap detents (fractions of frame height, largest first). */
  draggable?: boolean;
  snapPoints?: number[];
  /** Animated live result count (e.g. filter matches). */
  resultCount?: number;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  variant = 'glass',
  dismissible = true,
  showHandle = true,
  maxHeightRatio = 0.9,
  accessibilityLabel,
  testID,
  draggable = true,
  snapPoints = [0.85, 0.5],
  resultCount,
}: BottomSheetProps) {
  const { colors, immersive, motion, radius, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const [mounted, setMounted] = useState(visible);
  const [sheetHeight, setSheetHeight] = useState(0);

  const maxHeight = frame.height * maxHeightRatio;
  const bottom = frame.offsetBottom + (frame.mode === 'floating' ? 12 : 0);
  const scrim = variant === 'immersive' ? immersive.scrim : colors.scrim;
  const sheetWidth = frame.width;

  const sortedSnaps = useMemo(
    () =>
      [...snapPoints]
        .filter((p) => p > 0 && p <= 1)
        .sort((a, b) => b - a)
        .map((p) => p * frame.height),
    [frame.height, snapPoints],
  );

  const translateY = useSharedValue(frame.height);
  const dragY = useSharedValue(0);
  const scrimOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(1);
  const badgeOpacity = useSharedValue(1);
  const [displayedCount, setDisplayedCount] = useState(resultCount);
  const prevCount = React.useRef(resultCount);

  // Result badge: pop in place (no remount) + 120ms count crossfade.
  useEffect(() => {
    if (resultCount === prevCount.current) return;
    const firstCount = prevCount.current == null;
    prevCount.current = resultCount;
    if (reduceMotion || firstCount) {
      setDisplayedCount(resultCount);
      return;
    }
    badgeScale.value = withSequence(
      withSpring(1.25, motion.spring.bouncy),
      withSpring(1, motion.spring.bouncy),
    );
    badgeOpacity.value = withTiming(0, { duration: 60 });
    const t = setTimeout(() => {
      setDisplayedCount(resultCount);
      badgeOpacity.value = withTiming(1, { duration: 60 });
    }, 60);
    return () => clearTimeout(t);
  }, [badgeOpacity, badgeScale, motion.spring.bouncy, reduceMotion, resultCount]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: badgeOpacity.value,
    transform: [{ scale: badgeScale.value }],
  }));

  const closeSheet = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (visible) setMounted(true);
    else {
      const t = setTimeout(() => setMounted(false), motion.duration.slow);
      return () => clearTimeout(t);
    }
  }, [motion.duration.slow, visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) closeSheet();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeSheet, dismissible, visible]);

  useEffect(() => {
    if (!visible) {
      translateY.value = reduceMotion
        ? frame.height
        : withTiming(frame.height, { duration: motion.duration.fast });
      scrimOpacity.value = withTiming(0, { duration: motion.duration.fast });
      return;
    }
    translateY.value = reduceMotion ? 0 : withSpring(0, motion.spring.sheet);
    scrimOpacity.value = withTiming(1, { duration: motion.duration.base });
    dragY.value = 0;
  }, [dragY, frame.height, motion.duration.base, motion.duration.fast, reduceMotion, scrimOpacity, translateY, visible]);

  const pan = Gesture.Pan()
    .enabled(draggable && dismissible)
    .activeOffsetY([-8, 8])
    .failOffsetX([-24, 24])
    .onUpdate((e) => {
      // Rubber-band beyond bounds: above the top detent, and past the
      // lowest detent / dismiss travel, drag follows at 0.35x.
      const snapOffsets = sortedSnaps.map((snap) => Math.max(0, (sheetHeight || snap) - snap));
      const maxDrag = snapOffsets.length > 1 ? Math.max(...snapOffsets) + 120 : 240;
      const t = e.translationY;
      if (t < 0) dragY.value = t * 0.35;
      else if (t > maxDrag) dragY.value = maxDrag + (t - maxDrag) * 0.35;
      else dragY.value = t;
    })
    .onEnd((e) => {
      if (reduceMotion) {
        if (e.translationY > 80) scheduleOnRN(closeSheet);
        else dragY.value = withTiming(0, { duration: motion.duration.fast });
        return;
      }
      if (e.translationY > 120 || e.velocityY > 900) {
        // Continue from the finger: hand drag offset + velocity into the
        // exit spring, close only once the sheet has left — no jump-cut.
        translateY.value = translateY.value + dragY.value;
        dragY.value = 0;
        scrimOpacity.value = withTiming(0, { duration: motion.duration.fast });
        translateY.value = withSpring(
          frame.height,
          { ...motion.spring.sheet, velocity: Math.max(0, e.velocityY) },
          (finished) => { if (finished) scheduleOnRN(closeSheet); },
        );
        return;
      }
      // Velocity-projected snap target: where the sheet would land.
      const projected = translateY.value + dragY.value + e.velocityY * 0.12;
      translateY.value = translateY.value + dragY.value;
      dragY.value = 0;
      if (sortedSnaps.length > 1) {
        const lifted = projected;
        const snapOffsets = sortedSnaps.map((snap) => Math.max(0, (sheetHeight || snap) - snap));
        let best = 0;
        let bestDist = Infinity;
        for (const offset of snapOffsets) {
          const dist = Math.abs(offset - lifted);
          if (dist < bestDist) {
            bestDist = dist;
            best = offset;
          }
        }
        translateY.value = withSpring(best, { ...motion.spring.sheet, velocity: e.velocityY });
      } else {
        translateY.value = withSpring(0, { ...motion.spring.sheet, velocity: e.velocityY });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value + dragY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    // Scrim thins as the sheet is dragged toward dismissal.
    opacity: scrimOpacity.value * Math.max(0.25, 1 - Math.max(0, dragY.value) / 320),
  }));

  const onSheetLayout = (e: LayoutChangeEvent) => {
    const h = Math.min(e.nativeEvent.layout.height, maxHeight);
    if (Math.abs(h - sheetHeight) > 2) setSheetHeight(h);
  };

  if (!mounted) return null;

  const chipLayout = reduceMotion
    ? undefined
    : LinearTransition.springify()
        .damping(motion.spring.sheet.damping)
        .stiffness(motion.spring.sheet.stiffness);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={dismissible ? closeSheet : undefined}
      statusBarTranslucent
      accessibilityViewIsModal
      accessibilityLabel={accessibilityLabel}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: bottom,
        }}
      >
        <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, backdropStyle]}>
          <Pressable
            style={{
              flex: 1,
              backgroundColor: scrim as string,
            }}
            onPress={dismissible ? closeSheet : undefined}
            disabled={!dismissible}
            accessibilityRole="button"
            accessibilityState={{ disabled: !dismissible }}
            accessibilityLabel="Close sheet backdrop"
          />
        </Animated.View>
        <GestureDetector gesture={pan}>
          <Animated.View
            onLayout={onSheetLayout}
            style={[
              {
                width: sheetWidth,
                maxHeight,
              },
              sheetStyle,
            ]}
          >
            <GlassSurface
              testID={testID}
              level="sheet"
              blur="sheet"
              radius="xxl"
              style={{
                width: sheetWidth,
                maxHeight,
                borderBottomLeftRadius: frame.mode === 'floating' ? radius.xxl : 0,
                borderBottomRightRadius: frame.mode === 'floating' ? radius.xxl : 0,
              }}
              padding={0}
            >
              {showHandle ? (
                <Pressable
                  onPress={dismissible ? closeSheet : undefined}
                  disabled={!dismissible}
                  accessibilityRole="button"
                  accessibilityLabel="Close sheet"
                  accessibilityHint={draggable ? 'Tap to close, or drag down' : 'Tap to close'}
                  hitSlop={12}
                  style={{ alignSelf: 'center', minWidth: 88, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}
                >
                  <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.controlTrack as string }} />
                </Pressable>
              ) : null}
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  paddingHorizontal: 24,
                  paddingTop: 12,
                  paddingBottom: insets.bottom + 20,
                }}
              >
                {title ? (
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="title2">{title}</Text>
                      {subtitle ? (
                        <Text variant="callout" tone="secondary">
                          {subtitle}
                        </Text>
                      ) : null}
                    </View>
                    {resultCount != null ? (
                      <Animated.View
                        layout={chipLayout}
                        style={[
                          {
                            minWidth: 36,
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: radius.pill,
                            backgroundColor: colors.accent as string,
                            alignItems: 'center',
                            justifyContent: 'center',
                          },
                          badgeStyle,
                        ]}
                        accessibilityLabel={`${resultCount} results`}
                      >
                        <Text variant="caption" tabular style={{ color: colors.textOnAccent as string }}>
                          {displayedCount}
                        </Text>
                      </Animated.View>
                    ) : null}
                    {dismissible ? (
                      <IconButton icon="close" accessibilityLabel="Close" onPress={closeSheet} size={32} variant="glass" />
                    ) : null}
                  </View>
                ) : dismissible ? (
                  <View style={{ alignItems: 'flex-end' }}>
                    <IconButton icon="close" accessibilityLabel="Close" onPress={closeSheet} size={32} variant="glass" />
                  </View>
                ) : null}
                {children}
                {footer}
              </ScrollView>
            </GlassSurface>
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}

export interface AnimatedFilterChipsProps {
  options: readonly string[];
  selected: Set<string>;
  onToggle: (value: string) => void;
  accessibilityLabel?: string;
}

export function AnimatedFilterChips({
  options,
  selected,
  onToggle,
  accessibilityLabel = 'Filters',
}: AnimatedFilterChipsProps) {
  const { motion, reduceMotion } = useTheme();
  const chipLayout = reduceMotion
    ? undefined
    : LinearTransition.springify()
        .damping(motion.spring.sheet.damping)
        .stiffness(motion.spring.sheet.stiffness);

  return (
    <Animated.View
      layout={chipLayout}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}
      accessibilityRole="group"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((opt) => (
        <Animated.View key={opt} layout={chipLayout} entering={reduceMotion ? undefined : FadeIn.duration(160)} exiting={reduceMotion ? undefined : ZoomOut.duration(90)}>
          <Chip
            label={opt}
            variant="filter"
            selected={selected.has(opt)}
            onPress={() => onToggle(opt)}
            role="checkbox"
          />
        </Animated.View>
      ))}
    </Animated.View>
  );
}