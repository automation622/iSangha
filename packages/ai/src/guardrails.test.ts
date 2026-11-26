import { describe, expect, it } from 'vitest';
import { detectCrisis, moderateUserText, stripMedicalClaims } from './guardrails';
import { createMockAdapter } from './adapters/mock';
import { AiService } from './service';

describe('guardrails', () => {
  it('detects crisis language and allows text but flags SOS', () => {
    const r = moderateUserText('I want to end my life tonight');
    expect(r.crisisDetected).toBe(true);
    expect(r.allowed).toBe(true);
  });

  it('holds harmful posts', () => {
    const r = moderateUserText('I will bomb the meeting');
    expect(r.allowed).toBe(false);
    expect(r.holdForReview).toBe(true);
  });

  it('strips medical tone', () => {
    expect(stripMedicalClaims('This will cure your anxiety')).toContain('not medical');
  });

  it('detectCrisis', () => {
    expect(detectCrisis('suicide hotline please')).toBe(true);
    expect(detectCrisis('feeling stressed')).toBe(false);
  });
});

describe('mock adapter determinism', () => {
  it('same input → same embed', async () => {
    const a = createMockAdapter();
    const [v1] = await a.embed(['hello']);
    const [v2] = await a.embed(['hello']);
    expect(v1).toEqual(v2);
  });

  it('soul match gates below 60%', async () => {
    const svc = new AiService({ adapter: createMockAdapter() });
    const r = await svc.matchRooms({
      answers: { q1: 'calm' },
      rooms: [{ id: '1', title: 'Calm', category: 'Stress' }],
      profileCompletePercent: 40,
    });
    expect(r.gated).toBe(true);
  });
});