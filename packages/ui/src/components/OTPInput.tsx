import { useEffect, useRef, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import { Text } from './Text';
import { useFrame } from '../theme/FrameContext';
import { useTheme } from '../theme';

export interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  onComplete?: (code: string) => void;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

export function OTPInput({
  value,
  onChange,
  length = 6,
  onComplete,
  error,
  disabled,
  autoFocus = true,
  accessibilityLabel = 'Verification code',
  testID,
}: OTPInputProps) {
  const { colors, radius, layout } = useTheme();
  const { width: frameWidth } = useFrame();
  const inputRef = useRef<TextInput | null>(null);
  const [focused, setFocused] = useState(autoFocus);
  const cellW = Math.min(48, (frameWidth - layout.gutter * 2 - 5 * 8) / length);

  useEffect(() => {
    if (value.length === length) onComplete?.(value);
  }, [length, onComplete, value]);

  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  return (
    <View testID={testID} accessibilityLabel={accessibilityLabel}>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
        {digits.map((d, i) => {
          const active = focused && i === value.length;
          return (
            <View
              key={i}
              style={{
                width: cellW,
                height: 56,
                borderRadius: radius.md,
                borderWidth: active || error ? 2 : 1,
                borderColor: error
                  ? (colors.danger as string)
                  : active
                    ? (colors.accent as string)
                    : (colors.controlBorder as string),
                backgroundColor: colors.glassFillStrong as string,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text variant="numeralM">{d.trim() ? d : ''}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        // @ts-expect-error RN 0.88 TextInput ref typing
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType={Platform.OS === 'web' ? 'default' : 'number-pad'}
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'web' ? 'one-time-code' : 'sms-otp'}
        maxLength={length}
        autoFocus={autoFocus}
        editable={!disabled}
        style={{ position: 'absolute', opacity: 0.01, width: '100%', height: 56 }}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}