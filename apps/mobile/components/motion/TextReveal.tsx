import { Text as RNText, type TextStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { springFloat } from '../../lib/motion';

/**
 * Coach text reveal: words rise and fade in sequence on the float spring,
 * like the reply is being spoken gently. Full text stays the a11y label;
 * Reduce Motion renders plain text instantly.
 */
export function TextReveal({ text, style }: { text: string; style?: TextStyle }) {
  const { reduceMotion } = useTheme();
  if (reduceMotion) {
    return (
      <Text variant="body" style={style}>
        {text}
      </Text>
    );
  }
  const words = text.split(/(\s+)/);
  let wordIndex = 0;
  return (
    <RNText accessibilityLabel={text} style={[{ fontSize: 16, lineHeight: 23 }, style]}>
      {words.map((part, i) => {
        if (!part.trim()) return part;
        const delay = Math.min(wordIndex++, 40) * 45;
        return (
          <Animated.Text
            key={i}
            entering={FadeInDown.delay(delay)
              .springify()
              .damping(springFloat.damping ?? 16)
              .stiffness(springFloat.stiffness ?? 120)}
          >
            {part}
          </Animated.Text>
        );
      })}
    </RNText>
  );
}
