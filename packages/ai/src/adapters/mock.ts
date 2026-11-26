import type { AiAdapter } from '../types';

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pseudoEmbed(text: string, dim = 8): number[] {
  const out: number[] = [];
  for (let i = 0; i < dim; i++) {
    out.push(((hash(text + ':' + i) % 1000) / 1000) * 2 - 1);
  }
  const norm = Math.sqrt(out.reduce((a, b) => a + b * b, 0)) || 1;
  return out.map((v) => v / norm);
}

export function createMockAdapter(): AiAdapter {
  return {
    async embed(texts) {
      return texts.map((t) => pseudoEmbed(t));
    },
    async chat(system, user) {
      const key = hash(system + user) % 5;
      const templates = [
        'Based on your goals, try a calm breath practice or an upcoming anxiety room.',
        'Your recent karma trends suggest leaning into listening in group rooms.',
        'A short 10-minute sit may help before your next session.',
        'Consider the Startup Practice program for structured daily resets.',
        'Explore feeds tagged with grounding — no need to share more than you want.',
      ];
      return templates[key];
    },
  };
}