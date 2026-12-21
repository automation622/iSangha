import { LayoutChangeEvent, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '@isangha/ui';
import { useTabBarClearance } from './layout';
import { LIQUID } from '../../lib/liquidChrome';

export interface ActionBarProps {
  children: React.ReactNode;
  variant?: 'glass' | 'immersive' | 'plain';
  onLayoutHeight?: (h: number) => void;
  /** Lift above the floating tab bar (Coach composer, etc.) */
  aboveTabs?: boolean;
}

export function ActionBar({ children, onLayoutHeight, aboveTabs }: ActionBarProps) {
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const onLayout = (e: LayoutChangeEvent) => onLayoutHeight?.(e.nativeEvent.layout.height);
  return (
    <View
      testID="action-bar"
      onLayout={onLayout}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: aboveTabs ? tabClearance - 16 : 0, // 8pt above tab bar top
        zIndex: 6,
      }}
    >
      <GlassSurface level="chrome" blur="chrome" radius={LIQUID.composerOuterRadius} elevation="e3" padding={0}>
        <View
          style={{
            flexDirection: 'row',
            gap: 12,
            paddingTop: aboveTabs ? 8 : 16,
            paddingHorizontal: aboveTabs ? 8 : 16,
            paddingBottom: aboveTabs ? 8 : Math.max(insets.bottom, 16) + 12,
          }}
        >
          {children}
        </View>
      </GlassSurface>
    </View>
  );
}