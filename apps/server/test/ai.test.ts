import { describe, expect, it } from 'vitest';
import { createAiServiceFromEnv, moderateUserText } from '@isangha/ai';

describe('@isangha/ai service', () => {
  it('uses mock adapter by default', async () => {
    const svc = createAiServiceFromEnv({ AI_ADAPTER: 'mock' });
    const tips = await svc.karmaReflection({
      selfAvg: { effort: 3 },
      peersAvg: { effort: 4 },
    });
    expect(tips.length).toBeGreaterThan(0);
  });

  it('routes crisis without blocking', () => {
    const r = moderateUserText('I want to die');
    expect(r.crisisDetected).toBe(true);
    expect(r.allowed).toBe(true);
  });
});