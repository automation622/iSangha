import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { entrance, exit, layoutTransition } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

/**
 * ScreenEntrance — the cascade every secondary screen opens with.
 *
 * Each direct child is wrapped in an Animated.View that:
 *  - enters rising on the float spring (40ms stagger, capped),
 *  - exits sinking on the exit curve when conditionally removed,
 *  - reflows on the sheet-spring layout transition when siblings
 *    appear/disappear (filter changes, banners, empty states).
 *
 * Under Reduce Motion all three collapse to undefined: content is simply
 * present, with no transform and no layout animation.
 *
 * Usage: wrap the screen body, or pass `entrance` to <Screen> which does
 * this for its children. `gap` should match the parent stack gap so the
 * cascade does not change spacing.
 */
export function ScreenEntrance({
  children,
  gap,
  style,
}: {
  children: React.ReactNode;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { layout, reduceMotion } = useTheme();
  const items = React.Children.toArray(children);
  return (
    <Animated.View style={[{ gap: gap ?? layout.contentGap }, style]}>
      {items.map((child, index) => (
        <Animated.View
          key={(child as React.ReactElement)?.key ?? index}
          entering={entrance(index, reduceMotion)}
          exiting={exit(reduceMotion)}
          layout={layoutTransition(reduceMotion)}
        >
          {child}
        </Animated.View>
      ))}
    </Animated.View>
  );
}

/**
 * Single-item variant for conditionally rendered blocks (banners, empty
 * states, inline errors) that should enter/exit/reflow with the same
 * physics without cascading a whole screen.
 */
export function EntranceItem({
  index = 0,
  children,
  style,
}: {
  index?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { reduceMotion } = useTheme();
  return (
    <Animated.View
      style={style}
      entering={entrance(index, reduceMotion)}
      exiting={exit(reduceMotion)}
      layout={layoutTransition(reduceMotion)}
    >
      {children}
    </Animated.View>
  );
}
