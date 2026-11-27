import { View } from 'react-native';
import { BottomSheet, PrimaryButton, SecondaryButton, Text, IconButton, toneColors, type IconName } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'accent' | 'danger';
  icon?: IconName;
  variant?: 'glass' | 'immersive';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'accent',
  icon,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  const { colors, radius } = useTheme();
  const tc = toneColors(colors, tone);
  return (
    <BottomSheet visible={visible} onClose={onCancel} title={title} subtitle={message}>
      {icon ? (
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: radius.md,
              backgroundColor: tc.soft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconButton icon={icon} accessibilityLabel={title} size={40} variant="ghost" />
          </View>
        </View>
      ) : null}
      {message ? (
        <Text variant="body" tone="secondary" style={{ marginBottom: 16 }}>
          {message}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <SecondaryButton title={cancelLabel} onPress={onCancel} style={{ flex: 1 }} />
        <PrimaryButton title={confirmLabel} tone={tone} onPress={onConfirm} style={{ flex: 1 }} />
      </View>
    </BottomSheet>
  );
}