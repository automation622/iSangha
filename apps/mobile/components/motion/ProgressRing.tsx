import { ProgressRing as UiProgressRing, Text, type ProgressRingProps } from '@isangha/ui';

type LegacyProps = {
  progress: number;
  label?: string;
  centerText?: string;
  onDark?: boolean;
  size?: number;
};

export function ProgressRing({ progress, label, centerText, onDark, size = 56 }: LegacyProps) {
  const snapped = size <= 52 ? 48 : size <= 64 ? 48 : 72;
  return (
    <UiProgressRing
      value={progress}
      size={snapped as ProgressRingProps['size']}
      tone={onDark ? 'immersive' : 'accent'}
      label={label ?? 'Progress'}
    >
      {centerText ? <Text variant="caption">{centerText}</Text> : null}
    </UiProgressRing>
  );
}