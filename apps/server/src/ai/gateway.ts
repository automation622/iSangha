/**
 * AI gateway seam — provider-agnostic, mock by default, no secrets in code.
 * Real provider: implement AiProvider with server-side env key, register in
 * createGateway(). Crisis routing runs BEFORE any provider call. Cost caps
 * are enforced per user per day; usage is logged in-memory (swap for
 * AiUsageLog table). App never dead-ends: provider failure → mock fallback.
 */
import { z } from 'zod';

export const coachContextSchema = z.object({
  displayName: z.string().max(80),
  mood: z.enum(['low', 'okay', 'good']).nullable(),
  practiceStreak: z.number().int().min(0).max(10000),
  completedPracticeDays: z.number().int().min(0).max(100000),
  completedLessons: z.number().int().min(0).max(100000),
  karmaBalance: z.number().int().min(-1000000).max(1000000),
  recentMessages: z.array(z.object({ role: z.enum(['user', 'coach']), body: z.string().max(4000) })).max(20),
});
export type CoachContext = z.infer<typeof coachContextSchema>;

export interface AiProvider {
  name: string;
  reply(ctx: CoachContext, message: string): Promise<string>;
  /** Optional token stream; gateway falls back to chunked reply. */
  streamReply?(ctx: CoachContext, message: string): AsyncIterable<string>;
}

const CRISIS = /\b(suicid|kill myself|end my life|self.?harm|hurt myself|want to die|no reason to live)\b/i;
export const CRISIS_RESPONSE =
  'I am really glad you told me. Please reach out to crisis support now — in India call Tele-MANAS 14416 or emergency 112. You deserve a person, not just an app.';
export const isCrisis = (text: string) => CRISIS.test(text);

export const mockProvider: AiProvider = {
  name: 'mock',
  async reply(ctx, message) {
    const name = ctx.displayName.split(' ')[0] || 'friend';
    if (/sleep|tired|night/i.test(message)) return `Rest is practice too, ${name}. Shall we release the day together for a few slow exhales?`;
    if (/anxious|stress|overwhelm/i.test(message)) return `I hear you, ${name}. Two minutes, longer out than in — I will breathe with you.`;
    return `I hear you, ${name}. Shall we sit for a few minutes together and let the mind settle?`;
  },
};

export interface UsageEntry { userId: string; feature: string; provider: string; at: number; crisis: boolean }
export class CostCaps {
  private counts = new Map<string, number>();
  log: UsageEntry[] = [];
  constructor(private dailyLimit = Number(process.env.AI_DAILY_LIMIT_PER_USER ?? 50)) {}
  check(userId: string): boolean {
    const key = `${userId}:${new Date().toISOString().slice(0, 10)}`;
    return (this.counts.get(key) ?? 0) < this.dailyLimit;
  }
  record(e: UsageEntry) {
    const key = `${e.userId}:${new Date(e.at).toISOString().slice(0, 10)}`;
    this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
    this.log.push(e);
    if (this.log.length > 1000) this.log.shift();
  }
}

export function createGateway(provider: AiProvider = mockProvider, caps = new CostCaps()) {
  return {
    providerName: provider.name,
    caps,
    async reply(userId: string, ctx: CoachContext, message: string) {
      if (isCrisis(message)) {
        caps.record({ userId, feature: 'coach.reply', provider: 'safety', at: Date.now(), crisis: true });
        return { body: CRISIS_RESPONSE, crisis: true, provider: 'safety' as const };
      }
      if (!caps.check(userId)) {
        return { body: 'We have reached today\u2019s coach limit. Your practice and circles are still here for you.', crisis: false, provider: 'cap' as const };
      }
      try {
        const body = await provider.reply(ctx, message);
        caps.record({ userId, feature: 'coach.reply', provider: provider.name, at: Date.now(), crisis: false });
        return { body, crisis: false, provider: provider.name };
      } catch {
        const body = await mockProvider.reply(ctx, message);
        caps.record({ userId, feature: 'coach.reply', provider: 'mock-fallback', at: Date.now(), crisis: false });
        return { body, crisis: false, provider: 'mock-fallback' as const };
      }
    },
    async *stream(userId: string, ctx: CoachContext, message: string): AsyncIterable<{ token: string; crisis: boolean }> {
      const result = await this.reply(userId, ctx, message);
      for (const token of result.body.split(/(?<=\s)/)) yield { token, crisis: result.crisis };
    },
  };
}
export type AiGateway = ReturnType<typeof createGateway>;
