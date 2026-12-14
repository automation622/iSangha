import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface, IconButton } from '@isangha/ui';
import { useToast } from '../shell/Toast';

type Props = {
  micOn: boolean;
  cameraOn: boolean;
  handRaised: boolean;
  onMic: () => void;
  onCamera: () => void;
  onHand: () => void;
  onLeave: () => void;
};

export function CallDock({ micOn, cameraOn, handRaised, onMic, onCamera, onHand, onLeave }: Props) {
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const onHandPress = () => {
    onHand();
    if (!handRaised) toast.show({ title: 'Your hand is raised', tone: 'neutral' });
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: insets.bottom + 16,
        alignItems: 'center',
      }}
      accessibilityRole="toolbar"
    >
      <GlassSurface level="chrome" blur={false} radius="pill" padding={0} highlight>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, paddingVertical: 12, paddingHorizontal: 20 }}>
          <IconButton
            icon={micOn ? 'mic' : 'mic-off'}
            variant="immersive"
            size={56}
            accessibilityLabel={micOn ? 'Mute' : 'Unmute'}
            active={!micOn}
            haptic="medium"
            onPress={onMic}
          />
          <IconButton
            icon={cameraOn ? 'videocam' : 'videocam-off'}
            variant="immersive"
            size={56}
            accessibilityLabel="Camera"
            active={!cameraOn}
            onPress={onCamera}
          />
          <IconButton
            icon={handRaised ? 'hand-left' : 'hand-left-outline'}
            variant="immersive"
            size={56}
            accessibilityLabel={handRaised ? 'Lower hand' : 'Raise hand'}
            active={handRaised}
            onPress={onHandPress}
          />
          <IconButton
            icon="call"
            variant="danger"
            size={56}
            accessibilityLabel="Leave"
            onPress={onLeave}
            style={{ transform: [{ rotate: '135deg' }] }}
          />
        </View>
      </GlassSurface>
    </View>
  );
}