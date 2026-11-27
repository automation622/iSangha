import { tokens, resolveTypeVariants } from './tokens';
import type { ColorScheme, GlassMode, RadiusToken, Theme } from './types';

const cache = new Map<string, Theme>();

function swapGlass(colors: Record<string, string>, glassMode: GlassMode): Record<string, string> {
  if (glassMode !== 'solid') return { ...colors };
  return {
    ...colors,
    glassFill: colors.glassFillStrong,
    glassFillSubtle: colors.glassFillStrong,
    glassChrome: colors.glassChromeSolid,
    glassSheet: colors.glassSheetSolid,
  };
}

export function createTheme(scheme: ColorScheme, opts?: { glassMode?: GlassMode }): Theme {
  const glassMode = opts?.glassMode ?? 'blur';
  const key = `${scheme}:${glassMode}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const semantic = (tokens.semantic as { light: Record<string, string>; dark: Record<string, string> })[
    scheme
  ];
  const legacy = scheme === 'dark' ? (tokens.colorDark as Record<string, unknown>) : (tokens.color as Record<string, unknown>);
  const colors = { ...swapGlass(semantic, glassMode), ...legacy } as Theme['colors'];

  const auroraRoot = tokens.aurora as Record<string, Record<string, unknown>>;
  const immersiveAurora = auroraRoot.immersive as unknown as Theme['aurora']['immersive'];
  const schemeAurora = auroraRoot[scheme] as unknown as {
    default: Theme['aurora']['default'];
    onboarding: Theme['aurora']['onboarding'];
  };

  const elevationSet = (tokens.elevation as { light: Record<string, string>; dark: Record<string, string> })[
    scheme
  ];

  const theme: Theme = {
    scheme,
    colors,
    immersive: tokens.immersive as Theme['immersive'],
    aurora: {
      default: schemeAurora.default,
      onboarding: schemeAurora.onboarding,
      immersive: immersiveAurora,
    },
    type: resolveTypeVariants() as Theme['type'],
    space: Object.fromEntries(
      Object.entries(tokens.space).map(([k, v]) => [Number(k), v]),
    ) as Theme['space'],
    layout: tokens.layout as Theme['layout'],
    radius: {
      ...(tokens.radius as Record<RadiusToken, number>),
      chip: (tokens.radius as { chip: number }).chip ?? 999,
    },
    elevation: { ...elevationSet, highlight: elevationSet.highlight } as Theme['elevation'],
    blur: tokens.blur as Theme['blur'],
    motion: {
      ...(tokens.motion as Omit<Theme['motion'], 'easing'>),
      easing: {
        standard: tokens.motion.easing.standard,
        enter: tokens.motion.easing.enter,
        exit: tokens.motion.easing.exit,
        breathe: tokens.motion.easing.breathe,
      },
    },
    avatarGradients: tokens.avatar as unknown as Theme['avatarGradients'],
    cover: tokens.cover as unknown as Theme['cover'],
    categoryCover: tokens.categoryCover as Theme['categoryCover'],
    spacing: tokens.spacing as Theme['spacing'],
    fontSize: tokens.fontSize as Theme['fontSize'],
  };

  cache.set(key, theme);
  return theme;
}