import React, { useEffect, useMemo } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { AppBackground, FrameProvider, type FrameInfo, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { LogoMark } from '../brand/LogoMark';

export function WebFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const { colors, layout, radius, elevation, resolved } = useTheme();
  const wide = Platform.OS === 'web' || width >= 600;

  const frame = useMemo((): FrameInfo => {
    if (!wide || width < 500) {
      return { width, height, mode: 'full', offsetTop: 0, offsetBottom: 0 };
    }
    const frameW = layout.frameMaxWidth;
    const floating =
      width >= layout.frameFloatingMinViewport && height >= layout.frameFloatingMinHeight;
    const frameH = floating ? Math.min(height - 48, layout.frameFloatingMaxHeight) : height;
    const offsetTop = floating ? (height - frameH) / 2 : 0;
    const offsetBottom = floating ? (height - frameH) / 2 : 0;
    const mode = floating ? 'floating' : 'column';
    return { width: frameW, height: frameH, mode, offsetTop, offsetBottom };
  }, [height, layout, wide, width]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.setProperty('--isg-bg', colors.bg as string);
    document.documentElement.style.setProperty('--isg-accent', colors.accent as string);
    document.documentElement.style.colorScheme = resolved;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', colors.bg as string);
  }, [resolved, colors.accent, colors.bg]);

  if (!wide || frame.mode === 'full') {
    return (
      <FrameProvider frame={frame}>
        <View style={{ flex: 1 }} testID="web-frame">
          {children}
        </View>
      </FrameProvider>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg as string }}>
      <AppBackground variant="default" scale={1.25} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: frame.mode === 'floating' ? 'center' : 'flex-start' }}>
        <FrameProvider frame={frame}>
          <View
            testID="web-frame"
            {...(Platform.OS === 'web' ? ({ dataSet: { isgFrame: '' } } as object) : {})}
            style={{
              width: frame.width,
              height: frame.height,
              borderRadius: frame.mode === 'floating' ? radius.xxl : 0,
              borderWidth: 1,
              borderColor: colors.glassBorder as string,
              overflow: 'hidden',
              boxShadow: elevation.e2 as unknown as string,
              position: 'relative',
            }}
          >
            {children}
          </View>
        </FrameProvider>
      </View>
      {frame.mode === 'floating' && Platform.OS === 'web' ? (
        <View style={{ position: 'absolute', left: 24, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <LogoMark size={24} />
          <Text variant="footnote" tone="secondary">
            iSangha
          </Text>
        </View>
      ) : null}
    </View>
  );
}