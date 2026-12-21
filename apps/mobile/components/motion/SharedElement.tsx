import { createContext, useCallback, useContext, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Dimensions, Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { NAVY_SCRIM } from '../../lib/cinematic';

export interface SharedPayload { image: ImageSourcePropType; title: string; subtitle?: string }
interface Rect { x: number; y: number; width: number; height: number }
type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
interface Ctx { open: (ref: RefObject<Measurable | null>, payload: SharedPayload, navigate: () => void) => void; close: (goBack: () => void) => void; hasReturn: () => boolean }
const SharedCtx = createContext<Ctx>({ open: (_r, _p, n) => n(), close: (g) => g(), hasReturn: () => false });
export const useSharedElement = () => useContext(SharedCtx);

/**
 * Measured-overlay shared element (motion-arch Phase 2): capture card rect,
 * spring sheet-token overlay radius 20->0 to full screen, hero image + title
 * crossfade, navigate underneath, overlay fades 160ms. Reduce Motion or
 * failed measure = direct navigate (fade owned by stack).
 */
export function SharedElementProvider({ children }: { children: ReactNode }) {
  const { motion, reduceMotion } = useTheme();
  const [state, setState] = useState<{ rect: Rect; payload: SharedPayload } | null>(null);
  const progress = useSharedValue(0);
  const fade = useSharedValue(1);
  const busy = useRef(false);
  const last = useRef<{ rect: Rect; payload: SharedPayload } | null>(null);
  const { width: W, height: H } = Dimensions.get('window');

  const open = useCallback<Ctx['open']>((ref, payload, navigate) => {
    if (reduceMotion || busy.current || !ref.current) { navigate(); return; }
    ref.current.measureInWindow((x, y, width, height) => {
      if (!width || !height) { navigate(); return; }
      busy.current = true;
      progress.value = 0; fade.value = 1;
      last.current = { rect: { x, y, width, height }, payload };
      setState(last.current);
      progress.value = withSpring(1, motion.spring.sheet, (done) => {
        if (!done) return;
        runOnJS(navigate)();
        fade.value = withTiming(0, { duration: motion.duration.fast }, (f) => {
          if (f) { runOnJS(setState)(null); busy.current = false; }
        });
      });
    });
  }, [reduceMotion, motion, progress, fade]);

  /** Reverse seam: shrink full-screen overlay back into the source card rect while navigating back underneath. */
  const close = useCallback<Ctx['close']>((goBack) => {
    if (reduceMotion || busy.current || !last.current) { goBack(); return; }
    busy.current = true;
    setState(last.current);
    progress.value = 1; fade.value = 1;
    goBack();
    progress.value = withSpring(0, motion.spring.sheet, (done) => {
      if (!done) return;
      fade.value = withTiming(0, { duration: motion.duration.fast }, (f) => {
        if (f) { runOnJS(setState)(null); busy.current = false; }
      });
    });
    last.current = null;
  }, [reduceMotion, motion, progress, fade]);

  const rect = state?.rect;
  const style = useAnimatedStyle(() => {
    if (!rect) return { opacity: 0 };
    const p = progress.value;
    return {
      opacity: fade.value,
      left: interpolate(p, [0, 1], [rect.x, 0]),
      top: interpolate(p, [0, 1], [rect.y, 0]),
      width: interpolate(p, [0, 1], [rect.width, W]),
      height: interpolate(p, [0, 1], [rect.height, H]),
      borderRadius: interpolate(p, [0, 1], [20, 0]),
    };
  });
  const titleStyle = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0.35, 0.8], [0, 1]) }));

  return (
    <SharedCtx.Provider value={{ open, close, hasReturn: () => !!last.current }}>
      {children}
      {state ? (
        <Animated.View pointerEvents="none" style={[styles.overlay, style]}>
          <Image source={state.payload.image} resizeMode="cover" style={StyleSheet.absoluteFill} accessible={false} />
          <LinearGradient colors={[...NAVY_SCRIM]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
          <Animated.View style={[styles.caption, titleStyle]}>
            <Text variant="title1" style={{ color: '#FFFFFF' }}>{state.payload.title}</Text>
            {state.payload.subtitle ? <Text variant="callout" style={{ color: 'rgba(255,255,255,0.82)' }}>{state.payload.subtitle}</Text> : null}
          </Animated.View>
        </Animated.View>
      ) : null}
    </SharedCtx.Provider>
  );
}

/** Wrap a card; child receives `open` to use as its onPress. */
export function SharedElementSource({ payload, onNavigate, children }: {
  payload: SharedPayload; onNavigate: () => void; children: (open: () => void) => ReactNode;
}) {
  const ref = useRef<Measurable>(null);
  const { open } = useSharedElement();
  return <View ref={ref as never} collapsable={false}>{children(() => open(ref, payload, onNavigate))}</View>;
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', overflow: 'hidden', zIndex: 999, elevation: 999 },
  caption: { position: 'absolute', left: 20, right: 20, bottom: 48, gap: 6 },
});
