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

export function SosButton({ sessionId, compact, testID = 'sos-button' }: SosButtonProps) {
  const { radius, immersive } = useTheme();
  const [open, setOpen] = useState(false);
  // One SOS variant everywhere: gold heart + label on dark navy glass.
  // It reads identically on light, dark and immersive chrome, so the
  // support affordance is recognisable at a glance in any state.
  const fill = 'rgba(10,15,30,0.78)';
  const border = 'rgba(242,212,146,0.55)';
  const fg = immersive.gold as string;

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
            backgroundColor: fill,
            borderWidth: 1,
            borderColor: border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Ionicons name="heart-outline" size={14} color={fg} />
          {!compact ? (
            <Text variant="footnote" style={{ color: fg, letterSpacing: 0.4, fontSize: 12, fontWeight: '700' }}>
              SOS
            </Text>
          ) : null}
        </View>
      </PressableScale>
      <SosSheet visible={open} onClose={() => setOpen(false)} sessionId={sessionId} variant="immersive" />
    </>
  );
}