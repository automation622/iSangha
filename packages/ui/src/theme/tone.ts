import type { Theme, Tone } from './types';

export function toneColors(
  colors: Theme['colors'],
  tone: Tone | 'info',
): { fg: string; soft: string } {
  switch (tone) {
    case 'accent':
    case 'info':
      return { fg: colors.textAccent as string, soft: colors.accentSoft as string };
    case 'success':
      return { fg: colors.success as string, soft: colors.successSoft as string };
    case 'warning':
      return { fg: colors.warning as string, soft: colors.warningSoft as string };
    case 'danger':
      return { fg: colors.danger as string, soft: colors.dangerSoft as string };
    case 'karma':
      return { fg: colors.karmaPoints as string, soft: colors.karmaPointsSoft as string };
    case 'sos':
      return { fg: colors.sos as string, soft: colors.sosFill as string };
    default:
      return { fg: colors.textSecondary as string, soft: colors.controlTrack as string };
  }
}