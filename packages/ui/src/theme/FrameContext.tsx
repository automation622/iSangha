import React, { createContext, useContext, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import type { FrameInfo } from './types';
export type { FrameInfo };

const FrameContext = createContext<FrameInfo | null>(null);

export function FrameProvider({ frame, children }: { frame: FrameInfo; children: React.ReactNode }) {
  const value = useMemo(() => frame, [frame]);
  return <FrameContext.Provider value={value}>{children}</FrameContext.Provider>;
}

export function useFrame(): FrameInfo {
  const ctx = useContext(FrameContext);
  const win = useWindowDimensions();
  if (ctx) return ctx;
  return {
    width: win.width,
    height: win.height,
    mode: 'full',
    offsetTop: 0,
    offsetBottom: 0,
  };
}