import Svg, { Circle, Rect } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export type IllustrationName =
  | 'rooms'
  | 'feed'
  | 'saved'
  | 'caughtUp'
  | 'search'
  | 'error'
  | 'notFound'
  | 'verify'
  | 'achievements'
  | 'insights'
  | 'ledger'
  | 'comments'
  | 'practice'
  | 'course'
  | 'offline';

export interface IllustrationProps {
  name: IllustrationName;
  size?: number;
  tone?: 'default' | 'immersive';
}

export function Illustration({ name, size = 120, tone = 'default' }: IllustrationProps) {
  const { colors, immersive } = useTheme();
  const stroke = tone === 'immersive' ? (immersive.text as string) : (colors.illustrationStroke as string);
  const fill = tone === 'immersive' ? (immersive.text as string) : (colors.illustrationFillC as string);
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessible={false}>
      <Circle cx="60" cy="60" r="50" fill={fill} fillOpacity={0.2} />
      {name === 'notFound' ? (
        <Circle cx="80" cy="40" r="18" stroke={stroke} strokeWidth={2} fill="none" />
      ) : (
        <Rect x="30" y="40" width="60" height="40" rx="12" stroke={stroke} strokeWidth={2} fill="none" />
      )}
    </Svg>
  );
}