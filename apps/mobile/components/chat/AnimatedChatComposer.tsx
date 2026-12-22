import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LiquidRim, Text, TextField } from '@isangha/ui';
import { PIXEL } from '../../lib/cinematic';
import { chromeScrollY, LIQUID } from '../../lib/liquidChrome';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';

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
  /** E2E selector prefix: renders `${testIDPrefix}-input|send|voice`. */
  testIDPrefix?: string;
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
  testIDPrefix = 'chat',
}: AnimatedChatComposerProps) {
  const { colors, motion, reduceMotion } = useTheme();
  const [contentHeight, setContentHeight] = useState(MIN_COMPOSER_HEIGHT);
  const [focused, setFocused] = useState(false);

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

  // Liquid glass: deepens (dimming) over bright scrolled content, lifts on focus.
  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: focused && !reduceMotion ? 1.01 : 1 }],
    shadowOpacity: interpolate(chromeScrollY.value, [0, LIQUID.shrinkEnd], [0.12, 0.28], 'clamp'),
  }));
  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(chromeScrollY.value, [0, LIQUID.shrinkEnd], [0, 0.16], 'clamp'),
  }));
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
      style={[{
        flexDirection: 'row', gap: 8, alignItems: 'flex-end', flex: 1, overflow: 'hidden',
        padding: LIQUID.composerInset, borderRadius: LIQUID.composerOuterRadius,
        backgroundColor: colors.glassChrome as string,
        borderWidth: 1, borderColor: colors.glassBorder as string,
        ...PIXEL.navyShadowSoft,
      }, shellStyle]}
    >
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: LIQUID.composerOuterRadius, backgroundColor: colors.navy as string }, dimStyle]} />
      <LiquidRim radius={LIQUID.composerOuterRadius} strength={focused ? 0.8 : 0.5} pressed={focused} />
      <Pressable testID={`${testIDPrefix}-voice`} onPress={onVoiceInput} disabled={!onVoiceInput} accessibilityRole="button" accessibilityLabel={onVoiceInput ? 'Voice input' : 'Voice input — preview, not available yet'} accessibilityState={{ disabled: !onVoiceInput }} style={{ width:44, height:44, borderRadius:LIQUID.composerButtonRadius, alignItems:'center', justifyContent:'center', opacity: onVoiceInput ? 1 : 0.45, backgroundColor: colors.glassFillStrong as string, borderWidth:1, borderColor: colors.glassBorder as string }}>
        <Ionicons name="mic-outline" size={20} color={colors.goldText as string} />
      </Pressable>
      <Animated.View layout={transition} style={{ flex: 1, minHeight: contentHeight }}>
        <TextField
          testID={`${testIDPrefix}-input`}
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
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ minHeight: MIN_COMPOSER_HEIGHT, maxHeight: MAX_LINES * LINE_HEIGHT + 16 }}
        />
      </Animated.View>
      <View style={{ paddingBottom: 2 }}>
        <Animated.View style={sendStyle}>
          <Pressable
            testID={`${testIDPrefix}-send`}
            onPress={() => { feedback('send'); onSend(); }}
            disabled={!enabled}
            accessibilityRole="button"
            accessibilityLabel={sendLabel}
            accessibilityState={{ disabled: !enabled }}
            style={{
              width: 48,
              height: 48,
              borderRadius: LIQUID.composerButtonRadius,
              alignItems: 'center',
              justifyContent: 'center',
              ...PIXEL.navyShadowSoft,
              backgroundColor: enabled
                ? (colors.donationSolid as string)
                : (colors.accentDisabled as string) ?? (colors.separator as string),
            }}
          >
            {enabled ? <LiquidRim radius={LIQUID.composerButtonRadius} strength={0.8} /> : null}
            <Animated.View style={[{ position: 'absolute' }, disabledIconStyle]}>
              <Ionicons name="paper-plane-outline" size={20} color={colors.textSecondary as string} />
            </Animated.View>
            <Animated.View style={[{ position: 'absolute' }, enabledIconStyle]}>
              <Ionicons name="paper-plane" size={20} color="#0A0F1E" />
            </Animated.View>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}