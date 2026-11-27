import { ButtonBase, type ButtonProps } from './ButtonBase';
export function GhostButton(p: ButtonProps & { tone?: 'accent' | 'danger' | 'neutral' }) {
  return <ButtonBase {...p} variant="ghost" tone={p.tone ?? 'accent'} />;
}
