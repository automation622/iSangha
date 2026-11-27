import { PressableScale, type PressableScaleProps } from '@isangha/ui';

export function AnimatedPressable(props: PressableScaleProps) {
  return <PressableScale scaleTo={0.97} haptic="light" {...props} />;
}