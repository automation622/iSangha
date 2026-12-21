import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { GhostButton, PressableScale, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useApp } from '../../lib/AppContext';

const PILL_SPRING = { damping: 24, stiffness: 220, mass: 0.9 };
const LIVE_PULSE_MS = 1600;

function LivePulseDot({ reduceMotion }: { reduceMotion: boolean }) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    scale.value = withRepeat(
      withTiming(1.35, { duration: LIVE_PULSE_MS / 2, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    opacity.value = withRepeat(
      withTiming(0.45, { duration: LIVE_PULSE_MS / 2, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [opacity, reduceMotion, scale]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : opacity.value * 0.5 + 0.5,
  }));

  if (reduceMotion) {
    return (
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.live as string,
        }}
      />
    );
  }

  return (
    <View style={{ width: 14, height: 14, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.live as string,
          },
          ringStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.live as string,
          },
          dotStyle,
        ]}
      />
    </View>
  );
}

export function LiveRoomPill() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, radius, scheme, reduceMotion, glassMode } = useTheme();
  const { activeCallRoom, activeCallSessionId, endCall } = useApp();
  const [expanded, setExpanded] = useState(false);

  if (!activeCallRoom || !activeCallSessionId) return null;

  const androidLegacy =
    Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version < 31;
  const useBlur = glassMode === 'blur' && Platform.OS === 'ios' && !androidLegacy;
  const chromeFill = androidLegacy ? (colors.glassChromeSolid as string) : (colors.glassChrome as string);

  const layoutTransition = reduceMotion
    ? undefined
    : LinearTransition.springify().damping(PILL_SPRING.damping).stiffness(PILL_SPRING.stiffness);

  const goToCall = () => {
    router.push(`/rooms/call?roomId=${activeCallRoom.id}`);
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 6,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 100,
      }}
    >
      <Animated.View layout={layoutTransition}>
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={
            expanded
              ? `Live room ${activeCallRoom.title}, expanded controls`
              : `Live room ${activeCallRoom.title}`
          }
          style={{
            borderRadius: radius.pill,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.glassBorder as string,
            minWidth: expanded ? 280 : 168,
          }}
        >
          <View style={{ backgroundColor: chromeFill }}>
            {useBlur ? (
              <BlurView
                intensity={40}
                tint={scheme === 'dark' ? 'dark' : 'light'}
                style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
              />
            ) : null}
            <Animated.View
              layout={layoutTransition}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingHorizontal: expanded ? 14 : 12,
                paddingVertical: 10,
              }}
            >
              <LivePulseDot reduceMotion={reduceMotion} />
              <View style={{ flex: expanded ? 1 : undefined, minWidth: 0 }}>
                <Text variant="caption" tone="secondary">
                  Live
                </Text>
                <Text variant="subhead" numberOfLines={1}>
                  {activeCallRoom.title}
                </Text>
              </View>
              {expanded ? (
                <Animated.View
                  layout={layoutTransition}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                >
                  <PressableScale
                    onPress={goToCall}
                    accessibilityLabel="Return to call"
                    scaleTo={0.92}
                    style={{
                      minWidth: 44,
                      minHeight: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="call" size={22} color={colors.textAccent as string} />
                  </PressableScale>
                  <PressableScale
                    onPress={() => {
                      endCall();
                      setExpanded(false);
                    }}
                    accessibilityLabel="Leave call"
                    scaleTo={0.92}
                    style={{
                      minWidth: 44,
                      minHeight: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="close" size={22} color={colors.danger as string} />
                  </PressableScale>
                </Animated.View>
              ) : (
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary as string} />
              )}
            </Animated.View>
          </View>
        </Pressable>
        {expanded ? (
          <View style={{ paddingHorizontal: 8, paddingBottom: 6 }}>
            <GhostButton title="Open room" size="sm" onPress={goToCall} />
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}