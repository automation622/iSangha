import { type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface ChatMessageBubbleProps {
  mine: boolean;
  children: ReactNode;
  style?: ViewStyle;
}

/** Mount-only bubble entrance — stable key per message; no re-layout on stream updates. */
export function ChatMessageBubble({ mine, children, style }: ChatMessageBubbleProps) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const bubbleStyle: ViewStyle = {
    alignSelf: mine ? 'flex-end' : 'flex-start',
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.lg,
    backgroundColor: mine ? (colors.accentSoft as string) : (colors.glassFillStrong as string),
    borderWidth: 1,
    borderColor: mine ? (colors.accent as string) : (colors.separator as string),
    ...style,
  };

  if (reduceMotion) {
    return (
      <View style={bubbleStyle}>
        {typeof children === 'string' ? <Text variant="body">{children}</Text> : children}
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(motion.duration.base)
        .easing(Easing.bezier(0, 0, 0.2, 1))
        .withInitialValues({ opacity: 0, transform: [{ translateY: motion.stagger.translateY }] })}
      style={bubbleStyle}
    >
      {typeof children === 'string' ? <Text variant="body">{children}</Text> : children}
    </Animated.View>
  );
}