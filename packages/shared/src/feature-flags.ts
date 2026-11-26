export const defaultFeatureFlags = {
  practices: false,
  courses: false,
  achievements: false,
  sos: false,
} as const;

export type FeatureFlagKey = keyof typeof defaultFeatureFlags;

export type FeatureFlags = Record<FeatureFlagKey, boolean>;

export function isFeatureEnabled(
  flags: FeatureFlags,
  key: FeatureFlagKey,
): boolean {
  return flags[key] === true;
}