import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Image,
  StyleSheet,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { easeEmphasized, easeEmphasizedAccelerate } from '../../lib/motion';

export interface SharedPayload {
  image: ImageSourcePropType;
  title: string;
  subtitle?: string;
  /** Source card corner radius in dp; morphs to 0 at full screen. */
  radius?: number;
}
interface Rect { x: number; y: number; width: number; height: number }
type Measurable = {
  measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void;
};
interface Ctx {
  open: (ref: RefObject<Measurable | null>, payload: SharedPayload, navigate: () => void) => void;
  close: (goBack: () => void) => void;
  hasReturn: () => boolean;
}
const SharedCtx = createContext<Ctx>({
  open: (_r, _p, n) => n(),
  close: (g) => g(),
  hasReturn: () => false,
});
export const useSharedElement = () => useContext(SharedCtx);

/**
 * Material 3 Expressive container transform (shared element v2).
 *
 * The tapped card is measured once, then a full-screen overlay is morphed
 * with transform/opacity only — scale + translate derived from the source
 * rect, never animated width/height/left/top — on the emphasized easing
 * over `duration.containerTransform`. Corner radius, scrim and caption
 * fade through during the morph: the caption stays hidden for the first
 * third, then rises in as the container settles, so source and destination
 * content hand over instead of crossfading flatly. Navigation happens
 * underneath once the container covers the screen; the overlay then fades
 * out over `duration.fast`, revealing the destination hero in place.
 *
 * Reverse (`close`) runs the same morph back into the remembered source
 * rect while navigating back underneath. Reduce Motion, a failed measure,
 * or an interrupted animation all fall back to direct navigation and always
 * release the busy lock — a cancelled morph can never wedge later taps.
 */
export function SharedElementProvider({ children }: { children: ReactNode }) {
  const { motion, reduceMotion, hero } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const [state, setState] = useState<{ rect: Rect; payload: SharedPayload } | null>(null);
  const progress = useSharedValue(0);
  const fade = useSharedValue(1);
  const busy = useRef(false);
  const last = useRef<{ rect: Rect; payload: SharedPayload } | null>(null);

  const release = useCallback(() => {
    setState(null);
    busy.current = false;
  }, []);

  const open = useCallback<Ctx['open']>(
    (ref, payload, navigate) => {
      if (reduceMotion || busy.current || !ref.current) {
        navigate();
        return;
      }
      ref.current.measureInWindow((x, y, width, height) => {
        if (!width || !height) {
          navigate();
          return;
        }
        busy.current = true;
        let navigated = false;
        const finish = () => {
          if (!navigated) {
            navigated = true;
            navigate();
          }
          fade.value = withTiming(
            0,
            { duration: motion.duration.fast, easing: easeEmphasizedAccelerate },
            (f) => {
              if (f) scheduleOnRN(release);
            },
          );
        };
        progress.value = 0;
        fade.value = 1;
        last.current = { rect: { x, y, width, height }, payload };
        setState(last.current);
        progress.value = withTiming(
          1,
          { duration: motion.duration.containerTransform, easing: easeEmphasized },
          () => {
            // Finished or interrupted: either way the user asked to go
            // there, so navigate once and release the lock.
            scheduleOnRN(finish);
          },
        );
      });
    },
    [fade, motion, progress, reduceMotion, release],
  );

  /** Reverse container transform: shrink back into the source card rect. */
  const close = useCallback<Ctx['close']>(
    (goBack) => {
      if (reduceMotion || busy.current || !last.current) {
        goBack();
        return;
      }
      busy.current = true;
      setState(last.current);
      progress.value = 1;
      fade.value = 1;
      goBack();
      progress.value = withTiming(
        0,
        { duration: motion.duration.containerTransform, easing: easeEmphasized },
        () => {
          fade.value = withTiming(
            0,
            { duration: motion.duration.fast, easing: easeEmphasizedAccelerate },
            (f) => {
              if (f) scheduleOnRN(release);
            },
          );
        },
      );
      last.current = null;
    },
    [fade, motion, progress, reduceMotion, release],
  );

  const rect = state?.rect;
  const sourceRadius = state?.payload.radius ?? 24;

  const style = useAnimatedStyle(() => {
    if (!rect) return { opacity: 0 };
    const p = progress.value;
    // Full-screen overlay scaled down to the source rect at p=0. Translate
    // compensates for center-origin scaling so the scaled box lands exactly
    // on the measured card, then both settle to identity at p=1.
    const scaleX = interpolate(p, [0, 1], [rect.width / W, 1]);
    const scaleY = interpolate(p, [0, 1], [rect.height / H, 1]);
    const left = interpolate(p, [0, 1], [rect.x, 0]);
    const top = interpolate(p, [0, 1], [rect.y, 0]);
    return {
      opacity: fade.value,
      borderRadius: interpolate(p, [0, 1], [sourceRadius, 0]),
      transform: [
        { translateX: left - (W - W * scaleX) / 2 },
        { translateY: top - (H - H * scaleY) / 2 },
        { scaleX },
        { scaleY },
      ],
    };
  });

  // Inner image counter-scales slightly so the hero feels like it opens up
  // rather than stretching with the container.
  const imageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(progress.value, [0, 1], [1.12, 1]) }],
  }));

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.55, 1], [0.35, 0.75, 1], Extrapolation.CLAMP),
  }));

  // Caption fade-through: hidden while the container is still card-like,
  // rising in over the final stretch as destination content takes over.
  const captionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.35, 0.85], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(progress.value, [0.35, 0.85], [16, 0], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <SharedCtx.Provider value={{ open, close, hasReturn: () => !!last.current }}>
      {children}
      {state ? (
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.overlay, { width: W, height: H }, style]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
            <Image
              source={state.payload.image}
              resizeMode="cover"
              style={StyleSheet.absoluteFill}
              accessible={false}
            />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, scrimStyle]}>
            <LinearGradient
              colors={[...hero.scrim]}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          <Animated.View style={[styles.caption, captionStyle]}>
            <Text variant="title1" style={{ color: hero.text }}>
              {state.payload.title}
            </Text>
            {state.payload.subtitle ? (
              <Text variant="callout" style={{ color: hero.textSecondary }}>
                {state.payload.subtitle}
              </Text>
            ) : null}
          </Animated.View>
        </Animated.View>
      ) : null}
    </SharedCtx.Provider>
  );
}

/** Wrap a card; child receives `open` to use as its onPress. */
export function SharedElementSource({
  payload,
  onNavigate,
  children,
}: {
  payload: SharedPayload;
  onNavigate: () => void;
  children: (open: () => void) => ReactNode;
}) {
  const ref = useRef<Measurable>(null);
  const { open } = useSharedElement();
  return (
    <View ref={ref as never} collapsable={false}>
      {children(() => open(ref, payload, onNavigate))}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
    zIndex: 999,
    elevation: 999,
    backgroundColor: '#0A0F1E',
  },
  caption: { position: 'absolute', left: 20, right: 20, bottom: 48, gap: 6 },
});
