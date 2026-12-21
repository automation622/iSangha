import { Platform, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton, Text } from '@isangha/ui';
import { SosButton } from '../SosButton';
import { NAV_BAR_HEIGHT } from './layout';
import { LIQUID } from '../../lib/liquidChrome';

export function ScreenHeader({
  title,
  showBack,
  onBack,
  headerLeft,
  headerRight,
  showSos,
  sessionId,
  compactTitleOpacity,
  chromeOpacity,
  scrollY,
  immersive,
}: {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  showSos?: boolean;
  sessionId?: string;
  compactTitleOpacity?: number;
  chromeOpacity?: number;
  /** Scroll choreography: compact title + chrome materialise as large title scrolls away. */
  scrollY?: SharedValue<number>;
  immersive?: boolean;
}) {
  const insets = useSafeAreaInsets();
  // Keep SOS fully inside the safe area (and phone-frame radius), not clipped at the corner.
  const padTop = insets.top;
  const padX = 12 + Math.max(insets.left, insets.right, Platform.OS === 'web' ? 8 : 0);
  const titleStyle = useAnimatedStyle(() => scrollY
    ? { opacity: interpolate(scrollY.value, [40, 110], [compactTitleOpacity ?? 1, 1], 'clamp'),
        transform: [{ translateY: interpolate(scrollY.value, [40, 110], [6, 0], 'clamp') }] }
    : { opacity: compactTitleOpacity ?? 1 });
  const chromeStyle = useAnimatedStyle(() => scrollY
    ? { opacity: interpolate(scrollY.value, [0, 90], [0.82, 1], 'clamp') }
    : { opacity: chromeOpacity ?? 1 });
  // Liquid morph: a glass capsule materialises behind the row and the
  // title pill deepens (dimming over bright content) as you scroll.
  const capsuleStyle = useAnimatedStyle(() => scrollY
    ? {
        opacity: interpolate(scrollY.value, [LIQUID.shrinkStart, 120], [0, 1], 'clamp'),
        transform: [{ scale: interpolate(scrollY.value, [LIQUID.shrinkStart, 120], [0.96, 1], 'clamp') }],
      }
    : { opacity: 0 });
  const pillStyle = useAnimatedStyle(() => scrollY
    ? {
        backgroundColor: interpolateColor(scrollY.value, [0, 120],
          immersive ? ['rgba(10,15,30,0.55)', 'rgba(10,15,30,0.88)'] : ['rgba(255,253,248,0.55)', 'rgba(255,253,248,0.92)']),
        transform: [{ scale: interpolate(scrollY.value, [0, 120], [1, 0.94], 'clamp') }],
      }
    : {});
  return (
    <View
      testID="nav-bar"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: padTop + NAV_BAR_HEIGHT,
        zIndex: 5,
      }}
      pointerEvents="box-none"
    >
      <Animated.View style={[{ flex: 1 }, chromeStyle]}>
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: padTop + 2, left: padX - LIQUID.headerInset, right: padX - LIQUID.headerInset, height: NAV_BAR_HEIGHT - 4, borderRadius: LIQUID.headerOuterRadius, backgroundColor: immersive ? 'rgba(10,15,30,0.62)' : 'rgba(255,253,248,0.62)', borderWidth: 0.5, borderColor: immersive ? 'rgba(242,212,146,0.35)' : 'rgba(48,93,199,0.12)', shadowColor: '#0F1E4B', shadowOpacity: 0.10, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }, capsuleStyle]} />
        <View
          style={{
            flex: 1,
            paddingTop: padTop,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: padX,
            paddingRight: padX,
            gap: 6,
          }}
        >
          {showBack ? (
            <IconButton icon="chevron-back" accessibilityLabel="Back" onPress={onBack} size={32} variant="glass" />
          ) : (
            headerLeft
          )}
          <Animated.View style={[{ flex: 1, alignItems: 'center' }, titleStyle]}>
            {title ? (
              <Animated.View style={[{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: LIQUID.headerPillRadius, borderWidth: 0.5, borderColor: immersive ? 'rgba(242,212,146,0.40)' : 'rgba(48,93,199,0.10)', shadowColor: '#0F1E4B', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }, pillStyle]}>
                <Text variant="headline" tone={immersive ? 'immersive' : 'primary'} numberOfLines={1} style={{ fontSize: 15, lineHeight: 19 }}>
                  {title}
                </Text>
              </Animated.View>
            ) : null}
          </Animated.View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {headerRight}
            {showSos ? <SosButton sessionId={sessionId} testID="sos-button" variant={immersive ? 'immersive' : 'glass'} /> : null}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}