import React, { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableScale, Text, useTheme } from '@isangha/ui';
import { SosSheet } from './SosSheet';

export interface SosButtonProps {
  sessionId?: string;
  variant?: 'glass' | 'immersive';
  compact?: boolean;
  testID?: string;
}

export function SosButton({ sessionId, variant = 'glass', compact, testID = 'sos-button' }: SosButtonProps) {
  const { colors, radius, immersive } = useTheme();
  const [open, setOpen] = useState(false);
  const isImmersive = variant === 'immersive';
  const fill = isImmersive ? immersive.sosFill : colors.sosFill;
  const border = isImmersive ? immersive.sosBorder : colors.sosBorder;
  const fg = isImmersive ? immersive.sosText : colors.sos;

  return (
    <>
      <PressableScale
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel="SOS, get support now"
        accessibilityHint="Opens a breathing exercise and helplines"
        haptic="medium"
        scaleTo={0.96}
        onPress={() => setOpen(true)}
        style={{
          minHeight: 44,
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            height: 32,
            minWidth: compact ? 36 : undefined,
            paddingHorizontal: compact ? 0 : 10,
            borderRadius: radius.pill,
            backgroundColor: fill as string,
            borderWidth: 1,
            borderColor: border as string,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Ionicons name="heart-outline" size={14} color={fg as string} />
          {!compact ? (
            <Text variant="footnote" style={{ color: fg as string, letterSpacing: 0.4, fontSize: 11 }}>
              SOS
            </Text>
          ) : null}
        </View>
      </PressableScale>
      <SosSheet visible={open} onClose={() => setOpen(false)} sessionId={sessionId} variant={variant} />
    </>
  );
}