/**
 * Web stub: Skia needs CanvasKit wasm on web, so the answer is always
 * "not supported" and callers render their non-Skia fallback. This file
 * must never import @shopify/react-native-skia — Metro resolves
 * skiaSupport.native.ts on iOS/Android, where the real probe lives.
 */
export function isSkiaSupported(): boolean {
  return false;
}
