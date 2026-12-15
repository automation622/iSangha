import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface, IconButton, Text } from '@isangha/ui';
import { SosButton } from '../SosButton';
import { NAV_BAR_HEIGHT } from './layout';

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
}) {
  const insets = useSafeAreaInsets();
  // Keep SOS fully inside the safe area (and phone-frame radius), not clipped at the corner.
  const padTop = insets.top + (Platform.OS === 'web' ? 4 : 0);
  const padX = 12 + Math.max(insets.left, insets.right, Platform.OS === 'web' ? 8 : 0);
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
      <GlassSurface
        level="chrome"
        blur="chrome"
        radius={0}
        elevation="e0"
        padding={0}
        style={{ flex: 1, opacity: chromeOpacity ?? 1 }}
      >
        <View
          style={{
            flex: 1,
            paddingTop: padTop,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: padX,
            paddingRight: padX,
            gap: 8,
          }}
        >
          {showBack ? (
            <IconButton icon="chevron-back" accessibilityLabel="Back" onPress={onBack} size={40} variant="glass" />
          ) : (
            headerLeft
          )}
          <View style={{ flex: 1, alignItems: 'center', opacity: compactTitleOpacity ?? 1 }}>
            {title ? (
              <Text variant="headline" numberOfLines={1}>
                {title}
              </Text>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {headerRight}
            {showSos ? <SosButton sessionId={sessionId} testID="sos-button" /> : null}
          </View>
        </View>
      </GlassSurface>
    </View>
  );
}