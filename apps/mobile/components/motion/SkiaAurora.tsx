import { AuroraFallback, type SkiaAuroraProps } from './AuroraFallback';

export type { AuroraVariant, SkiaAuroraProps } from './AuroraFallback';

/**
 * Web: Skia needs CanvasKit wasm, so the gradient-band aurora renders.
 * Native renders SkiaAurora.native.tsx (Metro platform extension),
 * which itself falls back to the same bands when the runtime Skia
 * probe fails (Expo Go native mismatch).
 */
export function SkiaAurora(props: SkiaAuroraProps) {
  return <AuroraFallback {...props} />;
}
