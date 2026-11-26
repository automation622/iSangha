import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { PrimaryButton } from '@isangha/ui';
import { HELPLINES } from '../lib/content';
import { useApp } from '../lib/AppContext';
import { useTheme } from '../lib/theme';
import { BreathingOrb } from './motion/BreathingOrb';

type Props = { visible: boolean; onClose: () => void; sessionId?: string };

export function SosSheet({ visible, onClose, sessionId }: Props) {
  const { colors, fontSize, spacing } = useTheme();
  const { recordSos } = useApp();

  if (!visible) return null;

  return (
    <Modal transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} />
      <Animated.View
        entering={SlideInDown.springify().damping(20)}
        exiting={SlideOutDown}
        style={[
          styles.sheet,
          { backgroundColor: colors.surface, borderColor: colors.border, padding: spacing.lg },
        ]}
      >
        <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading4, color: colors.textPrimary }}>
          You are not alone
        </Text>
        <BreathingOrb />
        <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, marginBottom: spacing.sm }}>
          If you are in immediate danger, call your local emergency services.
        </Text>
        {HELPLINES.map((h) => (
          <Text key={h.code} style={{ fontFamily: 'Barlow_500Medium', color: colors.textPrimary, marginBottom: 6 }}>
            {h.country}: {h.number} ({h.label})
          </Text>
        ))}
        {sessionId ? (
          <PrimaryButton
            title="Alert room host"
            onPress={() => {
              recordSos('alert_host', sessionId);
              onClose();
            }}
            style={{ marginTop: spacing.md }}
          />
        ) : null}
        <PrimaryButton title="Close" onPress={onClose} style={{ marginTop: spacing.sm }} />
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    maxHeight: '85%',
  },
});