import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { GhostButton, PressableScale, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useApp } from '../../lib/AppContext';
import { cinematic, PIXEL } from '../../lib/cinematic';

const LIVE_PULSE_MS = 1600;
const COMPACT_WIDTH = 232;
const COMPACT_HEIGHT = 60;
const EXPANDED_HEIGHT = 124;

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
    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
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


function WaveBars({ reduceMotion, light }: { reduceMotion: boolean; light: boolean }) {
  const bars=[0.45,0.8,1,0.65,0.9,0.5];
  return (
    <View style={{flexDirection:'row',alignItems:'center',gap:2.5,height:18}} accessible={false}>
      {bars.map((h,i)=>(<View key={i} style={{width:3,height:Math.round(18*h),borderRadius:2,backgroundColor:light?'rgba(255,255,255,0.9)':'#305DC7',opacity:reduceMotion?0.7:1}} />))}
    </View>
  );
}

/**
 * Dynamic-Island style live pill: ONE measured container springs between
 * compact and expanded size (canonical sheet spring); content crossfades
 * 160ms inside the pill bounds, chevron rotates, no nested layout
 * transitions fighting the morph.
 */
export function LiveRoomPill() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, radius, scheme, reduceMotion, glassMode, motion } = useTheme();
  const { activeCallRoom, activeCallSessionId, endCall } = useApp();
  const [expanded, setExpanded] = useState(false);

  const expandedWidth = Math.min(320, windowWidth - 32);
  const width = useSharedValue(COMPACT_WIDTH);
  const height = useSharedValue(COMPACT_HEIGHT);
  const contentOpacity = useSharedValue(0);
  const chevronRotation = useSharedValue(0);

  useEffect(() => {
    const targetWidth = expanded ? expandedWidth : COMPACT_WIDTH;
    const targetHeight = expanded ? EXPANDED_HEIGHT : COMPACT_HEIGHT;
    if (reduceMotion) {
      width.value = targetWidth;
      height.value = targetHeight;
      contentOpacity.value = expanded ? 1 : 0;
      chevronRotation.value = expanded ? 180 : 0;
      return;
    }
    width.value = withSpring(targetWidth, motion.spring.sheet);
    height.value = withSpring(targetHeight, motion.spring.sheet);
    contentOpacity.value = withTiming(expanded ? 1 : 0, { duration: 160 });
    chevronRotation.value = withSpring(expanded ? 180 : 0, motion.spring.sheet);
  }, [
    chevronRotation,
    contentOpacity,
    expanded,
    expandedWidth,
    height,
    motion.spring.sheet,
    reduceMotion,
    width,
  ]);

  useEffect(
    () => () => {
      cancelAnimation(width);
      cancelAnimation(height);
      cancelAnimation(contentOpacity);
      cancelAnimation(chevronRotation);
    },
    [chevronRotation, contentOpacity, height, width],
  );

  const containerStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
  }));
  const expandedContentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  if (!activeCallRoom || !activeCallSessionId) return null;

  const androidLegacy =
    Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version < 31;
  const useBlur = glassMode === 'blur' && Platform.OS === 'ios' && !androidLegacy;
  const chromeFill = androidLegacy ? (colors.glassChromeSolid as string) : (colors.glassChrome as string);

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
      <Animated.View
        style={[
          {
            borderRadius: radius.pill,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.glassBorder as string,
            backgroundColor: chromeFill,
            ...PIXEL.navyShadow,
          },
          containerStyle,
        ]}
      >
        <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }, expandedContentStyle]} pointerEvents="none">
          <Image source={cinematic.roomCircle} resizeMode="cover" accessible={false} style={{ width: '100%', height: '100%' }} />
          <LinearGradient colors={['rgba(15,30,75,0.62)', 'rgba(10,15,30,0.88)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        </Animated.View>
        {useBlur ? (
          <BlurView
            intensity={40}
            tint={scheme === 'dark' ? 'dark' : 'light'}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
        ) : null}
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={
            expanded
              ? `Live room ${activeCallRoom.title}, expanded controls`
              : `Live room ${activeCallRoom.title}`
          }
          accessibilityState={{ expanded }}
          style={{ flex: 1, paddingHorizontal: 14, paddingVertical: 10 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
            <LivePulseDot reduceMotion={reduceMotion} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="caption" style={{ color: expanded ? 'rgba(255,255,255,0.8)' : undefined }}>
                Live
              </Text>
              <Text variant="subhead" numberOfLines={1} style={{ color: expanded ? '#FFFFFF' : undefined }}>
                {activeCallRoom.title}
              </Text>
            </View>
            <WaveBars reduceMotion={reduceMotion} light={expanded} />
            <Animated.View style={expandedContentStyle} pointerEvents={expanded ? 'auto' : 'none'}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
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
              </View>
            </Animated.View>
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-down" size={16} color={expanded ? '#FFFFFF' : (colors.textSecondary as string)} />
            </Animated.View>
          </View>
          <Animated.View
            style={[{ marginTop: 8 }, expandedContentStyle]}
            pointerEvents={expanded ? 'auto' : 'none'}
          >
            <GhostButton title="Open room" size="sm" onPress={goToCall} />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
