import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from './Glass';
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
}: BottomSheetProps) {
  const { colors, immersive, motion, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const [mounted, setMounted] = useState(visible);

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
      if (e.key === 'Escape' && dismissible) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dismissible, onClose, visible]);

  if (!mounted) return null;

  const scrim = variant === 'immersive' ? immersive.scrim : colors.scrim;
  const sheetWidth = frame.width;
  const maxHeight = frame.height * maxHeightRatio;
  const bottom = frame.offsetBottom + (frame.mode === 'floating' ? 12 : 0);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={dismissible ? onClose : undefined}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: bottom,
        }}
      >
        <Pressable
          style={{
            ...{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
            backgroundColor: scrim as string,
          }}
          onPress={dismissible ? onClose : undefined}
          accessibilityLabel="Close sheet backdrop"
        />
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
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 5,
                borderRadius: 3,
                marginTop: 8,
                backgroundColor: colors.controlTrack as string,
              }}
            />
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
              <View accessible accessibilityRole="header">
                <Text variant="title2">{title}</Text>
                {subtitle ? (
                  <Text variant="callout" tone="secondary">
                    {subtitle}
                  </Text>
                ) : null}
              </View>
            ) : null}
            {children}
            {footer}
          </ScrollView>
        </GlassSurface>
      </View>
    </Modal>
  );
}