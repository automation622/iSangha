/** Web fallback: Skia needs CanvasKit wasm on web, so splash keeps its
 *  cinematic hero image + rings + lotus mark there. Native renders
 *  SkiaLotusBloom.native.tsx (Metro platform extension). */
export interface SkiaLotusBloomProps {
  size?: number;
}
export function SkiaLotusBloom(_props: SkiaLotusBloomProps) {
  return null;
}
