import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { entrance, layoutTransition, springPop } from '../../lib/motion';
import { useEffect } from 'react';
import { Text, haptic } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useToast } from '../shell/Toast';

type Props = {
  micOn: boolean;
  cameraOn: boolean;
  handRaised: boolean;
  speakerOn?: boolean;
  captionsOn?: boolean;
  chatOpen?: boolean;
  unreadChat?: number;
  onMic: () => void;
  onCamera: () => void;
  onHand: () => void;
  onSpeaker?: () => void;
  onCaptions?: () => void;
  onChat?: () => void;
  onLeave: () => void;
};

type Control = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active?: boolean;
  danger?: boolean;
  badge?: number;
  a11y: string;
  onPress: () => void;
};

function DockIcon({ active, danger, reduceMotion, children }: {
  active?: boolean;
  danger?: boolean;
  reduceMotion: boolean;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) { scale.value = 1; return; }
    scale.value = 0.88;
    scale.value = withSpring(1, springPop);
  }, [active, danger, reduceMotion, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** One-tap controls with plain labels — no guessing what an icon means. */
export function CallDock({
  micOn, cameraOn, handRaised, speakerOn = true, captionsOn, chatOpen = false,
  unreadChat = 0, onMic, onCamera, onHand, onSpeaker, onCaptions, onChat, onLeave,
}: Props) {
  const insets = useSafeAreaInsets();
  const { reduceMotion } = useTheme();
  const toast = useToast();

  const controls: Control[] = [
    { key: 'mic', icon: micOn ? 'mic' : 'mic-off', label: micOn ? 'Mute' : 'Unmute', active: !micOn, a11y: micOn ? 'Mute microphone' : 'Unmute microphone', onPress: onMic },
    { key: 'cam', icon: cameraOn ? 'videocam' : 'videocam-off', label: 'Camera', active: cameraOn, a11y: cameraOn ? 'Turn camera off' : 'Turn camera on', onPress: onCamera },
    {
      key: 'hand', icon: handRaised ? 'hand-left' : 'hand-left-outline', label: 'Hand', active: handRaised,
      a11y: handRaised ? 'Lower hand' : 'Raise hand',
      onPress: () => { onHand(); if (!handRaised) toast.show({ title: 'Your hand is raised', tone: 'neutral' }); },
    },
    ...(onCaptions ? [{ key: 'cc', icon: 'chatbox-ellipses-outline' as const, label: 'Captions', active: !!captionsOn, a11y: captionsOn ? 'Hide captions' : 'Show captions', onPress: onCaptions }] : []),
    ...(onSpeaker ? [{ key: 'spk', icon: speakerOn ? 'volume-high' as const : 'volume-low' as const, label: 'Speaker', active: speakerOn, a11y: speakerOn ? 'Speaker on, switch to earpiece' : 'Earpiece, switch to speaker', onPress: onSpeaker }] : []),
    ...(onChat ? [{ key: 'chat', icon: chatOpen ? 'chatbubbles' as const : 'chatbubbles-outline' as const, label: 'Chat', active: chatOpen, badge: !chatOpen && unreadChat > 0 ? Math.min(unreadChat, 9) : undefined, a11y: chatOpen ? 'Close room chat' : 'Open room chat', onPress: onChat }] : []),
    { key: 'leave', icon: 'call', label: 'Leave', danger: true, a11y: 'Leave room', onPress: onLeave },
  ];

  return (
    <Animated.View
      entering={entrance(0, reduceMotion)}
      layout={layoutTransition(reduceMotion)}
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 12, alignItems: 'center' }}
      accessibilityRole="toolbar"
      accessibilityLabel="Call controls"
    >
      <View style={{ borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' }}>
        <BlurView intensity={36} tint="dark" style={{ backgroundColor: 'rgba(10,15,30,0.72)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10, paddingHorizontal: 8 }}>
            {controls.map((c, index) => (
              <Animated.View
                key={c.key}
                entering={entrance(index, reduceMotion)}
                layout={layoutTransition(reduceMotion)}
              >
              <Pressable
                key={c.key}
                onPress={() => { haptic(c.danger ? 'medium' : 'light'); c.onPress(); }}
                accessibilityRole="button"
                accessibilityLabel={c.a11y}
                accessibilityState={{ selected: !!c.active }}
                style={{ width: 52, alignItems: 'center', gap: 4 }}
              >
                <DockIcon active={c.active} danger={c.danger} reduceMotion={reduceMotion}>
                <View
                  style={{
                    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: c.danger ? '#C6283F' : c.active ? '#F2D492' : 'rgba(255,255,255,0.14)',
                    transform: c.danger ? [{ rotate: '135deg' }] : undefined,
                  }}
                >
                  <Ionicons name={c.icon} size={22} color={c.danger ? '#FFFFFF' : c.active ? '#0F1E4B' : '#FFFFFF'} />
                  {c.badge ? (
                    <View style={{ position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#C6283F', transform: c.danger ? [{ rotate: '-135deg' }] : undefined }}>
                      <Text variant="caption" style={{ color: '#FFFFFF', fontSize: 11 }}>{c.badge}</Text>
                    </View>
                  ) : null}
                </View>
                </DockIcon>
                <Text variant="caption" numberOfLines={1} style={{ color: c.danger ? '#FFB3BE' : 'rgba(255,255,255,0.92)', fontSize: 11 }}>
                  {c.label}
                </Text>
              </Pressable>
              </Animated.View>
            ))}
          </View>
        </BlurView>
      </View>
    </Animated.View>
  );
}
