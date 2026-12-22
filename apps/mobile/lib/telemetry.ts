/**
 * Analytics + notification typed seams. No vendor SDK yet; events queue
 * in-memory (capped) and flush when a provider registers. No PII in events.
 */
export type AnalyticsEvent =
  | { name: 'onboarding_step'; step: string }
  | { name: 'practice_start' | 'practice_complete'; kind: string; minutes: number }
  | { name: 'live_join' | 'live_leave'; roomId: string }
  | { name: 'coach_message'; crisis: boolean }
  | { name: 'paywall_view' | 'purchase'; plan?: string }
  | { name: 'screen_view'; screen: string }
  | { name: 'sos_alert' | 'sos_resolved' }
  | { name: 'donation'; amountCents: number }
  | { name: 'consent_gate_open' | 'history_shared' | 'history_revoked' }
  | { name: 'warning_card'; level: number }
  | { name: 'marketplace_view' | 'practitioner_view' | 'host_created' };

export interface AnalyticsProvider { track(event: AnalyticsEvent): void }
const queue: AnalyticsEvent[] = [];
let provider: AnalyticsProvider | null = null;
export function registerAnalytics(p: AnalyticsProvider) {
  provider = p;
  queue.splice(0).forEach((e) => p.track(e));
}
export function track(event: AnalyticsEvent) {
  if (provider) provider.track(event);
  else if (queue.length < 200) queue.push(event);
}

export type NotificationCategory = 'live_starting' | 'daily_practice' | 'streak_gentle' | 'coach_insight' | 'chat' | 'karma';
export interface NotificationPrefs { enabled: Record<NotificationCategory, boolean>; quietHours: { start: number; end: number } }
export const defaultNotificationPrefs: NotificationPrefs = {
  enabled: { live_starting: true, daily_practice: true, streak_gentle: true, coach_insight: true, chat: true, karma: false },
  quietHours: { start: 22, end: 7 },
};
export interface NotificationService {
  registerToken(): Promise<string | null>;
  schedule(category: NotificationCategory, title: string, body: string, deepLink: string, at: Date): Promise<void>;
  cancelAll(): Promise<void>;
}
/** No-op until expo-notifications + APNs/FCM credentials land. */
export const notifications: NotificationService = {
  async registerToken() { return null; },
  async schedule() {},
  async cancelAll() {},
};
export const inQuietHours = (prefs: NotificationPrefs, hour = new Date().getHours()) =>
  prefs.quietHours.start <= prefs.quietHours.end
    ? hour >= prefs.quietHours.start && hour < prefs.quietHours.end
    : hour >= prefs.quietHours.start || hour < prefs.quietHours.end;

/** HTTP analytics provider: posts to server seam, fire-and-forget. */
export function httpAnalyticsProvider(base = process.env.EXPO_PUBLIC_API_URL): AnalyticsProvider | null {
  if (!base) return null;
  return { track(event) {
    const { name, ...props } = event as { name: string };
    fetch(`${base}/analytics/events`, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, props }) }).catch(() => {});
  } };
}
export function initTelemetry() {
  const p = httpAnalyticsProvider();
  if (p) registerAnalytics(p);
}
