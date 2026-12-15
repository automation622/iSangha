import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface, GhostButton, Text, haptic, toneColors, type IconName } from '@isangha/ui';
import type { Tone } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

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
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const { colors, layout } = useTheme();

  const hide = useCallback(() => {
    setToast(null);
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const show = useCallback(
    (o: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(o);
      if (o.tone === 'success') haptic('success');
      if (o.tone === 'warning') haptic('warning');
      void AccessibilityInfo.announceForAccessibility(o.title);
      timer.current = setTimeout(hide, o.duration ?? 2000);
    },
    [hide],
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
  const tc = toast ? toneColors(colors, toneMap[toast.tone ?? 'neutral']) : null;

  return (
    <ToastContext.Provider value={{ show, hide }}>
      {children}
      {toast && tc ? (
        <View
          accessibilityLiveRegion="polite"
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            // Below safe area + nav + large title (not over "Coach" / screen titles).
            top: toastTop(insets.top, layout.navBarHeight),
            left: 16,
            right: 16,
            maxWidth: 398,
            alignSelf: 'center',
            zIndex: 200,
            elevation: 12,
          }}
        >
          <GlassSurface level="chrome" blur="overlay" radius="lg" elevation="e2" padding={3}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              {toast.icon ? <Ionicons name={toast.icon} size={20} color={tc.fg} /> : null}
              <View style={{ flex: 1 }}>
                <Text variant="label">{toast.title}</Text>
                {toast.message ? (
                  <Text variant="footnote" tone="secondary">
                    {toast.message}
                  </Text>
                ) : null}
                {toast.actionLabel ? (
                  <GhostButton title={toast.actionLabel} size="sm" onPress={toast.onAction} />
                ) : null}
              </View>
            </View>
          </GlassSurface>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast outside ToastProvider');
  return ctx;
}