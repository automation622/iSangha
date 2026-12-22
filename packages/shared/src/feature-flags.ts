/**
 * Feature flags for Phase 1 scope (section 5 / task 1.4).
 * Dropped surfaces stay in the repo but gated off — do not delete.
 */
export const defaultFeatureFlags = {
  /** Topic feeds (Atin vision: topic-based feeds, no clout) */
  feeds: true,
  practices: false,
  courses: false,
  achievements: false,
  sos: false,
  /** Legacy multi-axis feedback sheet (kept for reference; one-tap is default) */
  legacyDetailedFeedback: false,
  /** Discover / explore rooms browsing without match */
  discoverBrowse: false,
  /** Simulated AI listening for strikes (demo menu only) */
  aiListening: false,
} as const;

export type FeatureFlagKey = keyof typeof defaultFeatureFlags;

export type FeatureFlags = Record<FeatureFlagKey, boolean>;

export function isFeatureEnabled(
  flags: FeatureFlags | Partial<FeatureFlags> | undefined,
  key: FeatureFlagKey,
): boolean {
  if (!flags) return defaultFeatureFlags[key];
  return (flags[key] ?? defaultFeatureFlags[key]) === true;
}

export function resolveFeatureFlags(
  overrides?: Partial<FeatureFlags> | null,
): FeatureFlags {
  return { ...defaultFeatureFlags, ...overrides };
}
