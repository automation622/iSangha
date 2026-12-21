import { useCallback, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, LinearTransition } from 'react-native-reanimated';
import { PrimaryButton, TextField } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

const MIN_COMPOSER_HEIGHT = 44;
const LINE_HEIGHT = 22;
const MAX_LINES = 5;

export interface AnimatedChatComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  sendLabel?: string;
  maxLength?: number;
}

/** Smooth multiline height transition without relayouting the message list. */
export function AnimatedChatComposer({
  value,
  onChangeText,
  onSend,
  placeholder = "Share what's on your mind",
  sendLabel = 'Send',
  maxLength = 1000,
}: AnimatedChatComposerProps) {
  const { motion, reduceMotion } = useTheme();
  const [contentHeight, setContentHeight] = useState(MIN_COMPOSER_HEIGHT);

  const onContentSizeChange = useCallback(
    (e: { nativeEvent: { contentSize: { height: number } } }) => {
      const lines = Math.min(
        MAX_LINES,
        Math.max(1, Math.ceil(e.nativeEvent.contentSize.height / LINE_HEIGHT)),
      );
      const next = Math.max(MIN_COMPOSER_HEIGHT, lines * LINE_HEIGHT + 20);
      setContentHeight(next);
    },
    [],
  );

  const transition = reduceMotion
    ? undefined
    : LinearTransition.duration(motion.duration.base).easing(Easing.bezier(0.2, 0, 0, 1));

  return (
    <Animated.View
      layout={transition}
      style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', flex: 1 }}
    >
      <Animated.View layout={transition} style={{ flex: 1, minHeight: contentHeight }}>
        <TextField
          label="Message"
          hideLabel
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          multiline
          minRows={1}
          onContentSizeChange={onContentSizeChange}
          style={{ minHeight: MIN_COMPOSER_HEIGHT, maxHeight: MAX_LINES * LINE_HEIGHT + 20 }}
        />
      </Animated.View>
      <View style={{ paddingBottom: 2 }}>
        <PrimaryButton title={sendLabel} size="md" disabled={!value.trim()} onPress={onSend} />
      </View>
    </Animated.View>
  );
}