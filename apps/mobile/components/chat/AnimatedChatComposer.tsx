import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Text, TextField } from '@isangha/ui';
import { PIXEL } from '../../lib/cinematic';
import { useTheme } from '../../lib/theme';

const MIN_COMPOSER_HEIGHT = 48;
const LINE_HEIGHT = 22;
const MAX_LINES = 5;

export interface AnimatedChatComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  sendLabel?: string;
  maxLength?: number;
  onVoiceInput?: () => void;
}

/** Smooth multiline height transition without relayouting the message list. */
export function AnimatedChatComposer({
  value,
  onChangeText,
  onSend,
  placeholder = "Message your coach",
  sendLabel = 'Send',
  maxLength = 1000,
  onVoiceInput,
}: AnimatedChatComposerProps) {
  const { colors, motion, reduceMotion } = useTheme();
  const [contentHeight, setContentHeight] = useState(MIN_COMPOSER_HEIGHT);

  const onContentSizeChange = useCallback(
    (e: { nativeEvent: { contentSize: { height: number } } }) => {
      const lines = Math.min(
        MAX_LINES,
        Math.max(1, Math.ceil(e.nativeEvent.contentSize.height / LINE_HEIGHT)),
      );
      const next = Math.max(MIN_COMPOSER_HEIGHT, lines * LINE_HEIGHT + 16);
      setContentHeight(next);
    },
    [],
  );

  const transition = reduceMotion
    ? undefined
    : LinearTransition.springify()
        .damping(motion.spring.sheet.damping)
        .stiffness(motion.spring.sheet.stiffness);

  const enabled = value.trim().length > 0;
  const sendScale = useSharedValue(enabled ? 1 : 0.98);
  const sendProgress = useSharedValue(enabled ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      sendScale.value = enabled ? 1 : 0.98;
      sendProgress.value = enabled ? 1 : 0;
      return;
    }
    sendScale.value = withSpring(enabled ? 1 : 0.98, motion.spring.bouncy);
    sendProgress.value = withTiming(enabled ? 1 : 0, { duration: 160 });
  }, [enabled, motion.spring.bouncy, reduceMotion, sendProgress, sendScale]);

  const sendStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));
  const enabledIconStyle = useAnimatedStyle(() => ({
    opacity: sendProgress.value,
    transform: [{ scale: 0.85 + sendProgress.value * 0.15 }],
  }));
  const disabledIconStyle = useAnimatedStyle(() => ({
    opacity: 1 - sendProgress.value,
    transform: [{ scale: 1 - sendProgress.value * 0.15 }],
  }));

  return (
    <Animated.View
      layout={transition}
      style={{
        flexDirection: 'row', gap: 8, alignItems: 'flex-end', flex: 1,
        padding: 4, paddingLeft: 6, borderRadius: 28,
        backgroundColor: colors.glassChrome as string,
        borderWidth: 1, borderColor: colors.glassBorder as string,
        ...PIXEL.navyShadowSoft,
      }}
    >
      <Pressable onPress={onVoiceInput} disabled={!onVoiceInput} accessibilityRole="button" accessibilityLabel={onVoiceInput ? 'Voice input' : 'Voice input coming soon'} accessibilityState={{ disabled: !onVoiceInput }} style={{ width:44, height:44, borderRadius:22, alignItems:'center', justifyContent:'center', opacity: onVoiceInput ? 1 : 0.45, backgroundColor: colors.glassFillStrong as string, borderWidth:1, borderColor: colors.glassBorder as string }}>
        <Ionicons name="mic-outline" size={20} color={colors.textAccent as string} />
      </Pressable>
      <Animated.View layout={transition} style={{ flex: 1, minHeight: contentHeight }}>
        <TextField
          label="Message"
          hideLabel
          hideHelper
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          multiline
          minRows={1}
          onContentSizeChange={onContentSizeChange}
          style={{ minHeight: MIN_COMPOSER_HEIGHT, maxHeight: MAX_LINES * LINE_HEIGHT + 16 }}
        />
      </Animated.View>
      <View style={{ paddingBottom: 2 }}>
        <Animated.View style={sendStyle}>
          <Pressable
            onPress={onSend}
            disabled={!enabled}
            accessibilityRole="button"
            accessibilityLabel={sendLabel}
            accessibilityState={{ disabled: !enabled }}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              ...PIXEL.navyShadowSoft,
              backgroundColor: enabled
                ? (colors.accent as string)
                : (colors.accentDisabled as string) ?? (colors.separator as string),
            }}
          >
            <Animated.View style={[{ position: 'absolute' }, disabledIconStyle]}>
              <Ionicons name="paper-plane-outline" size={20} color={colors.textSecondary as string} />
            </Animated.View>
            <Animated.View style={[{ position: 'absolute' }, enabledIconStyle]}>
              <Ionicons name="paper-plane" size={20} color="#FFFFFF" />
            </Animated.View>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}