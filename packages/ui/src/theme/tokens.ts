import raw from '../../../../design/design-tokens.json';
import { Easing } from 'react-native-reanimated';

export const tokens = raw;

const families = tokens.typography.families as Record<string, string>;

export function bezierEasing(key: string) {
  const arr = (tokens.motion.easing as Record<string, number[]>)[key];
  if (!arr || arr.length !== 4) return Easing.linear;
  return Easing.bezier(arr[0], arr[1], arr[2], arr[3]);
}

export function resolveTypeVariants(): Record<
  string,
  {
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
    letterSpacing: number;
    textTransform?: 'uppercase';
    maxFontSizeMultiplier: number;
  }
> {
  const out: Record<string, ReturnType<typeof resolveTypeVariants>[string]> = {};
  const variants = tokens.typography.variants as Record<
    string,
    {
      size: number;
      lineHeight: number;
      weight: string;
      letterSpacing: number;
      maxFontScale: number;
      textTransform?: 'uppercase';
    }
  >;
  for (const [key, v] of Object.entries(variants)) {
    out[key] = {
      fontFamily: families[v.weight] ?? families['400'],
      fontSize: v.size,
      lineHeight: v.lineHeight,
      letterSpacing: v.letterSpacing,
      textTransform: v.textTransform,
      maxFontSizeMultiplier: v.maxFontScale,
    };
  }
  return out;
}