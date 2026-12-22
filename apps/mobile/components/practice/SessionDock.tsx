import { View } from 'react-native';
import { GlassSurface, IconButton } from '@isangha/ui';

export interface SessionDockProps {
  paused: boolean;
  onAddMinute: () => void;
  onTogglePause: () => void;
  onFinish: () => void;
}

export function SessionDock({ paused, onAddMinute, onTogglePause, onFinish }: SessionDockProps) {
  return (
    <GlassSurface level="immersive" radius="pill" padding={3} style={{ alignSelf: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 }}>
        <IconButton
          icon="timer-outline"
          variant="immersive"
          size={56}
          accessibilityLabel="Add a minute"
          onPress={onAddMinute}
        />
        <IconButton
          icon={paused ? 'play' : 'pause'}
          variant="immersive"
          size={72}
          accessibilityLabel={paused ? 'Resume' : 'Pause'}
          onPress={onTogglePause}
          active
        />
        <IconButton
          icon="checkmark-done"
          variant="immersive"
          size={56}
          accessibilityLabel="Finish here"
          onPress={onFinish}
        />
      </View>
    </GlassSurface>
  );
}