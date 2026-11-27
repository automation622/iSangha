import { LayoutChangeEvent, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '@isangha/ui';

export interface ActionBarProps {
  children: React.ReactNode;
  variant?: 'glass' | 'immersive' | 'plain';
  onLayoutHeight?: (h: number) => void;
}

export function ActionBar({ children, onLayoutHeight }: ActionBarProps) {
  const insets = useSafeAreaInsets();
  const onLayout = (e: LayoutChangeEvent) => onLayoutHeight?.(e.nativeEvent.layout.height);
  return (
    <View
      testID="action-bar"
      onLayout={onLayout}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 6,
      }}
    >
      <GlassSurface level="chrome" blur="chrome" radius={0} elevation="e3" padding={0}>
        <View
          style={{
            flexDirection: 'row',
            gap: 12,
            paddingTop: 16,
            paddingHorizontal: 20,
            paddingBottom: Math.max(insets.bottom, 16) + 12,
          }}
        >
          {children}
        </View>
      </GlassSurface>
    </View>
  );
}