import { tokens, resolveTypeVariants } from './tokens';
import type { AuroraSpec, ColorScheme, DayPhaseName, GlassMode, HeroTokens, RadiusToken, Theme, ThemeIdentity } from './types';

const cache = new Map<string, Theme>();

function swapGlass(colors: Record<string, string>, glassMode: GlassMode): Record<string, string> {
  if (glassMode !== 'solid') return { ...colors };
  return {
    ...colors,
    glassFill: colors.glassFillStrong,
    glassFillStrong: colors.glassFillStrong,
    glassFillSubtle: colors.glassFillStrong,
    glassChrome: colors.glassChromeSolid,
    glassSheet: colors.glassSheetSolid,
  };
}

interface IdentitySpec {
  colors: Record<string, string>;
  auroraBase: [string, string];
  auroraBlobs: AuroraSpec['blobs'];
  hero: HeroTokens;
}

const blobs = (list: [string, number, number, number, number][]): AuroraSpec['blobs'] =>
  list.map(([color, opacity, cx, cy, r]) => ({ color, opacity, cx, cy, r }));

/**
 * One identity per mode, so the four themes can never look the same:
 * dawnGlass warm ivory + amber, cinematic deep navy + gold,
 * dawnDusk phase gradients, system neutral platform greys (no gold).
 */
function identitySpec(identity: ThemeIdentity, scheme: ColorScheme, phase: DayPhaseName): IdentitySpec {
  if (identity === 'dawnGlass') {
    return {
      colors: {
        bg: '#F6EFE1', bgElevated: '#FFF9EC', background: '#F6EFE1', surface: '#FFF9EC',
        glassFill: 'rgba(255,249,236,0.82)', glassFillStrong: 'rgba(255,251,242,0.96)',
        glassFillSubtle: 'rgba(255,246,229,0.60)', glassChrome: 'rgba(255,249,236,0.78)',
        glassChromeSolid: '#FFF6E5', glassSheet: 'rgba(255,250,240,0.94)', glassSheetSolid: '#FFFAF0',
        glassBorder: 'rgba(154,98,6,0.18)', separator: 'rgba(122,79,0,0.14)',
        text: '#2B2118', textPrimary: '#2B2118', textSecondary: '#6B5B49', textTertiary: '#8A7862',
        accent: '#9A6206', actionPrimary: '#9A6206', textAccent: '#7A4F00',
        gold: '#C9A227', goldText: '#7A4F00', goldSoft: 'rgba(201,162,39,0.16)',
      },
      auroraBase: ['#FBF3E2', '#F1E3C8'],
      auroraBlobs: blobs([['#F7C98B', 0.75, 8, 0, 70], ['#F2B8A0', 0.65, 98, 22, 60], ['#EAD9A8', 0.6, 2, 78, 62], ['#FADCEE', 0.45, 92, 98, 55]]),
      hero: {
        wash: 'rgba(251,243,226,0.34)',
        scrim: ['rgba(251,243,226,0.02)', 'rgba(250,240,220,0.66)', 'rgba(255,249,236,0.97)'],
        scrimSoft: ['rgba(251,243,226,0.05)', 'rgba(255,249,236,0.88)'],
        text: '#2B2118', textSecondary: '#5F4E3A', eyebrow: '#7A4F00',
        border: 'rgba(154,98,6,0.22)', surface: '#EFE3CC',
        chipBg: 'rgba(255,249,236,0.72)', chipBorder: 'rgba(154,98,6,0.28)',
        shadow: '#7A4F00', light: true,
      },
    };
  }
  if (identity === 'cinematic') {
    return {
      colors: {
        bg: '#050914', bgElevated: '#0D1730', background: '#050914', surface: '#0D1730',
        glassFill: 'rgba(19,32,64,0.62)', glassFillStrong: 'rgba(24,40,78,0.85)',
        glassChrome: 'rgba(8,14,32,0.78)', glassChromeSolid: '#0A1226',
        glassSheet: 'rgba(13,23,48,0.92)', glassSheetSolid: '#0D1730',
        glassBorder: 'rgba(242,212,146,0.22)', separator: 'rgba(242,212,146,0.12)',
        gold: '#F2D492', goldText: '#F2D492', goldSoft: 'rgba(242,212,146,0.16)',
      },
      auroraBase: ['#0A1430', '#04070F'],
      auroraBlobs: blobs([['#2B4EB0', 0.5, 8, 0, 70], ['#C9A227', 0.28, 98, 22, 55], ['#126B63', 0.4, 2, 78, 62], ['#3D6BE0', 0.35, 92, 98, 55]]),
      hero: {
        wash: 'rgba(5,9,20,0.12)',
        scrim: ['rgba(15,30,75,0.18)', 'rgba(10,18,46,0.74)', 'rgba(4,7,15,0.96)'],
        scrimSoft: ['rgba(15,30,75,0.05)', 'rgba(4,7,15,0.72)'],
        text: '#FFFFFF', textSecondary: '#D2DAEF', eyebrow: '#F2D492',
        border: 'rgba(242,212,146,0.30)', surface: '#0A1226',
        chipBg: 'rgba(10,15,30,0.48)', chipBorder: 'rgba(242,212,146,0.38)',
        shadow: '#000000', light: false,
      },
    };
  }
  if (identity === 'system') {
    const dark = scheme === 'dark';
    return {
      colors: dark
        ? {
            bg: '#000000', bgElevated: '#1C1C1E', background: '#000000', surface: '#1C1C1E',
            glassFill: 'rgba(44,44,46,0.62)', glassFillStrong: 'rgba(58,58,60,0.85)',
            glassChrome: 'rgba(28,28,30,0.78)', glassChromeSolid: '#1C1C1E',
            glassSheet: 'rgba(28,28,30,0.94)', glassSheetSolid: '#1C1C1E',
            glassBorder: 'rgba(255,255,255,0.14)', separator: 'rgba(255,255,255,0.10)',
            text: '#FFFFFF', textPrimary: '#FFFFFF', textSecondary: '#AEAEB2', textTertiary: '#8E8E93',
            gold: '#AEAEB2', goldText: '#D1D1D6', goldSoft: 'rgba(174,174,178,0.16)',
          }
        : {
            bg: '#F2F2F7', bgElevated: '#FFFFFF', background: '#F2F2F7', surface: '#FFFFFF',
            glassFill: 'rgba(255,255,255,0.82)', glassFillStrong: 'rgba(255,255,255,0.96)',
            glassChrome: 'rgba(250,250,252,0.80)', glassChromeSolid: '#FFFFFF',
            glassSheet: 'rgba(255,255,255,0.96)', glassSheetSolid: '#FFFFFF',
            glassBorder: 'rgba(60,60,67,0.14)', separator: 'rgba(60,60,67,0.12)',
            text: '#1C1C1E', textPrimary: '#1C1C1E', textSecondary: '#636366', textTertiary: '#8E8E93',
            gold: '#8E8E93', goldText: '#636366', goldSoft: 'rgba(142,142,147,0.14)',
          },
      auroraBase: dark ? ['#101012', '#000000'] : ['#F7F7FA', '#ECECF1'],
      auroraBlobs: blobs(dark
        ? [['#3A3A3C', 0.5, 8, 0, 70], ['#2C2C2E', 0.5, 98, 22, 60], ['#48484A', 0.35, 2, 78, 62], ['#2C2C2E', 0.4, 92, 98, 55]]
        : [['#D9D9E3', 0.7, 8, 0, 70], ['#E5E5EA', 0.7, 98, 22, 60], ['#D1D1D6', 0.55, 2, 78, 62], ['#E5E5EA', 0.5, 92, 98, 55]]),
      hero: dark
        ? {
            wash: 'rgba(0,0,0,0.10)',
            scrim: ['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.62)', 'rgba(0,0,0,0.92)'],
            scrimSoft: ['rgba(0,0,0,0.04)', 'rgba(0,0,0,0.66)'],
            text: '#FFFFFF', textSecondary: '#D1D1D6', eyebrow: '#AEAEB2',
            border: 'rgba(255,255,255,0.18)', surface: '#1C1C1E',
            chipBg: 'rgba(0,0,0,0.45)', chipBorder: 'rgba(255,255,255,0.28)',
            shadow: '#000000', light: false,
          }
        : {
            wash: 'rgba(242,242,247,0.30)',
            scrim: ['rgba(242,242,247,0.02)', 'rgba(242,242,247,0.68)', 'rgba(255,255,255,0.97)'],
            scrimSoft: ['rgba(242,242,247,0.05)', 'rgba(255,255,255,0.88)'],
            text: '#1C1C1E', textSecondary: '#48484A', eyebrow: '#636366',
            border: 'rgba(60,60,67,0.18)', surface: '#E5E5EA',
            chipBg: 'rgba(255,255,255,0.72)', chipBorder: 'rgba(60,60,67,0.22)',
            shadow: '#3A3A3C', light: true,
          },
    };
  }
  // dawnDusk: phase-tinted gradients — the sky the user is under.
  const phases: Record<DayPhaseName, IdentitySpec> = {
    dawn: {
      colors: { bg: '#F9EDE4', bgElevated: '#FFF6EE', background: '#F9EDE4', surface: '#FFF6EE', glassBorder: 'rgba(232,140,160,0.28)', accent: '#C4527A', actionPrimary: '#C4527A', textAccent: '#A03A5F', goldText: '#A03A5F' },
      auroraBase: ['#FDEBD8', '#F6D9E2'],
      auroraBlobs: blobs([['#F7C98B', 0.8, 8, 0, 70], ['#E88CA0', 0.65, 98, 22, 60], ['#FADCEE', 0.6, 2, 78, 62], ['#BDCEFF', 0.45, 92, 98, 55]]),
      hero: {
        wash: 'rgba(253,235,216,0.30)',
        scrim: ['rgba(247,201,139,0.05)', 'rgba(249,222,216,0.68)', 'rgba(255,246,238,0.97)'],
        scrimSoft: ['rgba(247,201,139,0.06)', 'rgba(255,246,238,0.88)'],
        text: '#33202A', textSecondary: '#6E4A58', eyebrow: '#A03A5F',
        border: 'rgba(232,140,160,0.34)', surface: '#F3DCCB',
        chipBg: 'rgba(255,246,238,0.72)', chipBorder: 'rgba(196,82,122,0.32)',
        shadow: '#A03A5F', light: true,
      },
    },
    day: {
      colors: { bg: '#EAF2FC', bgElevated: '#F7FBFF', background: '#EAF2FC', surface: '#F7FBFF', glassBorder: 'rgba(48,93,199,0.20)', accent: '#305DC7', actionPrimary: '#305DC7', textAccent: '#24498F', goldText: '#24498F' },
      auroraBase: ['#E3EEFC', '#D8EBE4'],
      auroraBlobs: blobs([['#7FB2F0', 0.7, 8, 0, 70], ['#A8D8C8', 0.6, 98, 22, 60], ['#C8E8FA', 0.65, 2, 78, 62], ['#BDCEFF', 0.5, 92, 98, 55]]),
      hero: {
        wash: 'rgba(227,238,252,0.28)',
        scrim: ['rgba(127,178,240,0.04)', 'rgba(224,238,251,0.68)', 'rgba(247,251,255,0.97)'],
        scrimSoft: ['rgba(127,178,240,0.05)', 'rgba(247,251,255,0.88)'],
        text: '#12233F', textSecondary: '#42597A', eyebrow: '#24498F',
        border: 'rgba(48,93,199,0.26)', surface: '#CFE0F2',
        chipBg: 'rgba(247,251,255,0.72)', chipBorder: 'rgba(48,93,199,0.30)',
        shadow: '#24498F', light: true,
      },
    },
    dusk: {
      colors: { bg: '#1B1430', bgElevated: '#2A1F47', background: '#1B1430', surface: '#2A1F47', glassFill: 'rgba(58,42,94,0.58)', glassFillStrong: 'rgba(72,54,112,0.82)', glassChrome: 'rgba(32,24,58,0.78)', glassChromeSolid: '#241A42', glassSheet: 'rgba(42,31,71,0.94)', glassSheetSolid: '#2A1F47', glassBorder: 'rgba(242,166,90,0.26)', accent: '#F2A65A', actionPrimary: '#C96F2E', textAccent: '#F2A65A', gold: '#F2A65A', goldText: '#F7C98B' },
      auroraBase: ['#2E1F52', '#140E2A'],
      auroraBlobs: blobs([['#F2A65A', 0.45, 8, 0, 70], ['#8E5EA2', 0.55, 98, 22, 60], ['#E88CA0', 0.4, 2, 78, 62], ['#305DC7', 0.4, 92, 98, 55]]),
      hero: {
        wash: 'rgba(27,20,48,0.14)',
        scrim: ['rgba(242,166,90,0.10)', 'rgba(64,42,96,0.72)', 'rgba(20,14,42,0.96)'],
        scrimSoft: ['rgba(242,166,90,0.05)', 'rgba(20,14,42,0.72)'],
        text: '#FFF6EE', textSecondary: '#E4D5F2', eyebrow: '#F7C98B',
        border: 'rgba(242,166,90,0.34)', surface: '#241A42',
        chipBg: 'rgba(27,20,48,0.50)', chipBorder: 'rgba(242,166,90,0.40)',
        shadow: '#140E2A', light: false,
      },
    },
    night: {
      colors: { bg: '#070D24', bgElevated: '#101A3E', background: '#070D24', surface: '#101A3E', glassBorder: 'rgba(127,178,240,0.24)', accent: '#7FB2F0', actionPrimary: '#305DC7', textAccent: '#A8C8F8', gold: '#F2D492', goldText: '#F2D492' },
      auroraBase: ['#0D183E', '#050914'],
      auroraBlobs: blobs([['#305DC7', 0.5, 8, 0, 70], ['#5E7AC2', 0.4, 98, 22, 60], ['#126B63', 0.35, 2, 78, 62], ['#F2D492', 0.18, 92, 98, 55]]),
      hero: {
        wash: 'rgba(7,13,36,0.14)',
        scrim: ['rgba(48,93,199,0.12)', 'rgba(13,24,62,0.74)', 'rgba(5,9,20,0.96)'],
        scrimSoft: ['rgba(48,93,199,0.05)', 'rgba(5,9,20,0.72)'],
        text: '#EEF2FF', textSecondary: '#B7C1DA', eyebrow: '#A8C8F8',
        border: 'rgba(127,178,240,0.30)', surface: '#0D1730',
        chipBg: 'rgba(7,13,36,0.50)', chipBorder: 'rgba(127,178,240,0.36)',
        shadow: '#050914', light: false,
      },
    },
  };
  return phases[phase];
}

export function createTheme(
  scheme: ColorScheme,
  opts?: { glassMode?: GlassMode; identity?: ThemeIdentity; phase?: DayPhaseName },
): Theme {
  const glassMode = opts?.glassMode ?? 'blur';
  const identity: ThemeIdentity = opts?.identity ?? (scheme === 'light' ? 'dawnGlass' : 'cinematic');
  const phase: DayPhaseName = opts?.phase ?? (scheme === 'light' ? 'day' : 'night');
  const key = `${scheme}:${glassMode}:${identity}:${phase}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const semantic = (tokens.semantic as { light: Record<string, string>; dark: Record<string, string> })[scheme];
  const legacy = scheme === 'dark' ? (tokens.colorDark as Record<string, unknown>) : (tokens.color as Record<string, unknown>);
  const spec = identitySpec(identity, scheme, phase);
  const colors = { ...swapGlass({ ...semantic, ...spec.colors }, glassMode), ...legacy, ...spec.colors } as Theme['colors'];

  const auroraRoot = tokens.aurora as Record<string, Record<string, unknown>>;
  const immersiveAurora = auroraRoot.immersive as unknown as Theme['aurora']['immersive'];
  const identityAurora: AuroraSpec = { base: spec.auroraBase, blobs: spec.auroraBlobs };

  const elevationSet = (tokens.elevation as { light: Record<string, string>; dark: Record<string, string> })[scheme];

  const theme: Theme = {
    scheme,
    identity,
    phase,
    hero: spec.hero,
    colors,
    immersive: tokens.immersive as Theme['immersive'],
    aurora: {
      default: identityAurora,
      onboarding: identityAurora,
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
