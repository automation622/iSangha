import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  RoundedRect,
  Skia,
  SweepGradient,
  vec,
} from '@shopify/react-native-skia';

/**
 * Runtime Skia capability probe (native only; web resolves
 * skiaSupport.ts, which never imports Skia).
 *
 * Why: JS @shopify/react-native-skia 2.4.18 can run against an older
 * native Skia baked into Expo Go (SDK 58). There, Skia.Path.Make()
 * returns an object without moveTo/cubicTo/close, and the first petal
 * path crashed the splash with "undefined is not a function".
 * TypeScript cannot see that mismatch — only probing the live native
 * object can.
 *
 * The probe runs once, is cached for the process, and exercises every
 * API the four Skia components rely on: the declarative component set
 * plus the imperative Path builder (moveTo/cubicTo/lineTo/close/
 * addCircle) and vec. Any throw or missing member means "render the
 * non-Skia fallback" — never crash. A dev build with matching native
 * Skia passes and keeps the full GPU path.
 */
let cached: boolean | null = null;

export function isSkiaSupported(): boolean {
  if (cached !== null) return cached;
  try {
    const components = [
      Canvas,
      Circle,
      Group,
      Path,
      LinearGradient,
      BlurMask,
      RoundedRect,
      SweepGradient,
    ];
    if (components.some((c) => c == null) || typeof vec !== 'function') {
      cached = false;
      return cached;
    }
    if (typeof Skia?.Path?.Make !== 'function') {
      cached = false;
      return cached;
    }
    const p = Skia.Path.Make() as unknown as Record<string, unknown> | null;
    const required = ['moveTo', 'cubicTo', 'lineTo', 'close', 'addCircle'];
    if (!p || required.some((m) => typeof p[m] !== 'function')) {
      cached = false;
      return cached;
    }
    // Exercise the builder for real: a present-but-broken native binding
    // can still throw on first use.
    const path = Skia.Path.Make();
    path.moveTo(0, 0);
    path.cubicTo(1, 1, 2, 2, 3, 3);
    path.lineTo(4, 4);
    path.close();
    const circle = Skia.Path.Make();
    circle.addCircle(0, 0, 1);
    void vec(0, 0);
    cached = true;
  } catch {
    cached = false;
  }
  return cached;
}
