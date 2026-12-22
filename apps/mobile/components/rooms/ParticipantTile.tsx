import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Avatar, Badge, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import { entrance, exit, layoutTransition, springFloat, springSnappy, staggerDelay } from '../../lib/motion';

type Props = {
  name: string;
  index?: number;
  spotlight?: boolean;
  pinned?: boolean;
  isHost?: boolean;
  isYou?: boolean;
  muted?: boolean;
  handRaised?: boolean;
  speaking?: boolean;
  cameraOn?: boolean;
  reactionGlyph?: string | null;
  reactionKey?: string | null;
  connectionQuality?: 0 | 1 | 2 | 3;
  showHostMenu?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  onMenuPress?: () => void;
};

function SpeakingBar({ index, active, reduceMotion }: { index: number; active: boolean; reduceMotion: boolean }) {
  const animActive = useAnimationActive();
  const scaleY = useSharedValue(1);
  useEffect(() => {
    if (!active || reduceMotion || !animActive) {
      cancelAnimation(scaleY);
      scaleY.value = withSpring(1, springSnappy);
      return;
    }
    scaleY.value = withDelay(
      staggerDelay(index, false),
      withRepeat(
        withSequence(
          withSpring(1.8, springSnappy),
          withSpring(0.7, springSnappy),
        ),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(scaleY);
  }, [active, animActive, index, reduceMotion, scaleY]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scaleY.value }] }));
  return (
    <Animated.View
      style={[{ width: 4, height: 6 + (index % 3) * 5, borderRadius: 2, backgroundColor: '#F2D492' }, style]}
    />
  );
}

/** Simple, clear call tile. No filters — just a big face, name and state. */
export function ParticipantTile({
  name, index = 0, spotlight, pinned, isHost, isYou, muted, handRaised,
  speaking, cameraOn, reactionGlyph, reactionKey, connectionQuality,
  showHostMenu, onPress, onLongPress, onMenuPress,
}: Props) {
  const { immersive, radius, reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const label = isYou ? 'You' : name;
  const a11y = `${name}${isHost ? ', host' : ''}${isYou ? ', you' : ''}${speaking ? ', speaking' : ''}${muted ? ', muted' : ''}${pinned ? ', pinned' : ''}. Tap to ${pinned ? 'unpin' : 'pin'}.`;

  // Speaking ring pulse (static ring under Reduce Motion).
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (speaking && !reduceMotion && animActive) {
      pulse.value = withRepeat(withSpring(1, springFloat), -1, true);
    } else {
      cancelAnimation(pulse);
      pulse.value = withSpring(speaking ? 0.6 : 0, springSnappy);
    }
    return () => cancelAnimation(pulse);
  }, [animActive, speaking, reduceMotion, pulse]);
  const ringStyle = useAnimatedStyle(() => ({
    opacity: pulse.value * 0.55,
    transform: [{ scale: 1 + pulse.value * 0.012 }],
  }));

  // Reaction floats up and fades — one clear moment, no clutter.
  const float = useSharedValue(0);
  useEffect(() => {
    if (!reactionGlyph) return;
    float.value = 0;
    float.value = reduceMotion
      ? withTiming(1, { duration: 200 })
      : withSequence(withSpring(0.35, springSnappy), withSpring(1, springFloat));
    return () => cancelAnimation(float);
  }, [reactionGlyph, reactionKey, reduceMotion, float]);
  const floatStyle = useAnimatedStyle(() => ({
    opacity: reactionGlyph ? 1 - Math.max(0, float.value - 0.6) / 0.4 : 0,
    transform: [
      { translateY: reduceMotion ? 0 : -float.value * 52 },
      { scale: 0.8 + Math.min(float.value, 0.35) * 0.9 },
    ],
  }));

  const tile = (
    <Animated.View
      entering={entrance(index, reduceMotion)}
      exiting={exit(reduceMotion)}
      layout={layoutTransition(reduceMotion)}
      style={{ position: 'relative' }}
    >
      {speaking ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute', top: -3, left: -3, right: -3, bottom: -3,
              borderRadius: radius.xl + 3, borderWidth: 3, borderColor: '#F2D492',
            },
            ringStyle,
          ]}
        />
      ) : null}
      <LinearGradient
        colors={cameraOn ? ['#1B2E63', '#0F1E4B'] : ['#16244D', '#0A122E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          aspectRatio: spotlight ? 16 / 11 : 3 / 4,
          borderRadius: radius.xl,
          overflow: 'hidden',
          borderWidth: speaking ? 2 : 1,
          borderColor: speaking ? '#F2D492' : 'rgba(255,255,255,0.14)',
        }}
        accessibilityLabel={a11y}
      >
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16 }}>
          <Avatar name={name} size={spotlight ? 'xl' : 'lg'} variant="immersive" ring={speaking ? 'speaking' : 'none'} decorative={false} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text variant={spotlight ? 'headline' : 'label'} style={{ color: immersive.text as string }}>{label}</Text>
            {isHost ? <Badge label="Host" tone="immersive" size="sm" /> : null}
            {pinned ? <Badge label="Pinned" tone="immersive" size="sm" /> : null}
          </View>
          {speaking ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessibilityLiveRegion="polite">
              {[0, 1, 2, 3].map((bar) => (
                <SpeakingBar key={bar} index={bar} active={!!speaking} reduceMotion={reduceMotion} />
              ))}
              <Text variant="caption" style={{ color: '#F2D492' }}>Speaking</Text>
            </View>
          ) : cameraOn ? (
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.72)' }}>Camera on</Text>
          ) : null}
        </View>

        <View style={{ position: 'absolute', left: 12, bottom: 12, flexDirection: 'row', gap: 8 }}>
          {muted ? (
            <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.45)' }}>
              <Ionicons name="mic-off" size={14} color="#FFFFFF" />
              <Text variant="caption" style={{ color: '#FFFFFF' }}>Muted</Text>
            </View>
          ) : null}
          {handRaised ? (
            <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: '#F2D492' }}>
              <Ionicons name="hand-left" size={14} color="#0F1E4B" />
              <Text variant="caption" style={{ color: '#0F1E4B' }}>Hand up</Text>
            </View>
          ) : null}
        </View>

        {reactionGlyph ? (
          <Animated.View
            key={reactionKey ?? reactionGlyph}
            pointerEvents="none"
            accessibilityLabel="Reaction"
            style={[
              {
                position: 'absolute', bottom: 44, right: 16, width: 48, height: 48, borderRadius: 24,
                alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15,30,75,0.82)',
                borderWidth: 1, borderColor: 'rgba(242,212,146,0.6)',
              },
              floatStyle,
            ]}
          >
            <Text variant="headline" style={{ color: '#F2D492' }}>{reactionGlyph}</Text>
          </Animated.View>
        ) : null}

        {connectionQuality != null ? (
          <View
            pointerEvents="none"
            accessibilityLabel={`Connection quality ${connectionQuality} of 3`}
            style={{ position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}
          >
            {[1, 2, 3].map((bar) => (
              <View key={bar} style={{ width: 3, height: 4 + bar * 3, borderRadius: 1, backgroundColor: bar <= connectionQuality ? '#7EE2B8' : 'rgba(255,255,255,0.28)' }} />
            ))}
          </View>
        ) : null}

        {showHostMenu && onMenuPress ? (
          <Pressable
            onPress={onMenuPress}
            accessibilityRole="button"
            accessibilityLabel={`Options for ${name}`}
            hitSlop={8}
            style={{ position: 'absolute', top: 10, right: 10, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.38)' }}
          >
            <Ionicons name="ellipsis-horizontal" size={18} color="#FFFFFF" />
          </Pressable>
        ) : null}
      </LinearGradient>
    </Animated.View>
  );

  if (!onPress && !onLongPress) return tile;
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} delayLongPress={350} accessibilityRole="button" accessibilityLabel={a11y}>
      {tile}
    </Pressable>
  );
}
