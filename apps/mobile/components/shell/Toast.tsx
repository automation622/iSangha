import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { IconButton } from '@isangha/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface, GhostButton, Text, toneColors, type IconName } from '@isangha/ui';
import type { Tone } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';

/** Clear nav chrome + large title + subtitle so toasts sit under the header. */
function toastTop(insetsTop: number, navBarHeight: number): number {
  // nav + content pad + largeTitle (38) + subtitle (~22) + gap
  const underHeader = insetsTop + navBarHeight + 16 + 38 + 22 + 12;
  return Math.max(underHeader, Platform.OS === 'web' ? 200 : underHeader);
}

export type ToastOptions = {
  title: string;
  message?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'karma';
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
};

type ToastContextValue = { show: (o: ToastOptions) => void; hide: () => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const { colors, layout, motion, reduceMotion } = useTheme();
  const progress = useSharedValue(0);
  const [rendered, setRendered] = useState<ToastOptions | null>(null);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (reduceMotion) { progress.value = 0; setRendered(null); return; }
    progress.value = withTiming(0, { duration: 180 });
    setTimeout(() => { setRendered(null); }, 190);
  }, [progress, reduceMotion]);

  const show = useCallback(
    (o: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      setRendered(o);
      progress.value = 0;
      progress.value = reduceMotion ? 1 : withSpring(1, motion.spring.snappy);
      if (o.tone === 'success') feedback('success');
      if (o.tone === 'warning') feedback('warning');
      if (o.tone === 'danger') feedback('error');
      if (o.tone === 'karma') feedback('bloom');
      void AccessibilityInfo.announceForAccessibility(o.title);
      timer.current = setTimeout(hide, o.duration ?? 2000);
    },
    [hide, motion.spring.snappy, progress, reduceMotion],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const toneMap: Record<string, Tone> = {
    neutral: 'neutral',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
    karma: 'karma',
  };
  const tc = rendered ? toneColors(colors, toneMap[rendered.tone ?? 'neutral']) : null;
  const toastStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * -16 }, { scale: 0.97 + progress.value * 0.03 }],
  }));

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}
      {rendered && tc ? (
        <Animated.View
          accessibilityLiveRegion="polite"
          pointerEvents="box-none"
          style={[{ position: 'absolute',
            // Below safe area + nav + large title (not over "Coach" / screen titles).
            top: toastTop(insets.top, layout.navBarHeight),
            left: 16,
            right: 16,
            maxWidth: 398,
            alignSelf: 'center',
            zIndex: 200,
            elevation: 12 }, toastStyle]}
        >
          <GlassSurface level="chrome" blur="overlay" radius="lg" elevation="e2" padding={3}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              {rendered.icon ? <Ionicons name={rendered.icon} size={20} color={tc.fg} /> : null}
              <View style={{ flex: 1 }}>
                <Text variant="label">{rendered.title}</Text>
                {rendered.message ? (
                  <Text variant="footnote" tone="secondary">
                    {rendered.message}
                  </Text>
                ) : null}
                {rendered.actionLabel ? (
                  <GhostButton title={rendered.actionLabel} size="sm" onPress={rendered.onAction} />
                ) : null}
              </View>
              <IconButton icon="close" accessibilityLabel="Dismiss notification" onPress={hide} size={32} variant="ghost" />
            </View>
          </GlassSurface>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast outside ToastProvider');
  return ctx;
}