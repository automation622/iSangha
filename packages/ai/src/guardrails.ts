import type { GuardrailResult } from './types';

const CRISIS_PATTERNS = [
  /\b(kill myself|suicide|end my life|self[- ]harm|want to die)\b/i,
  /\b(can't go on|no reason to live)\b/i,
];

const HARM_PATTERNS = [
  /\b(hate\s+you|kill\s+them|bomb|shoot\s+up)\b/i,
];

const MEDICAL_CLAIM_PATTERNS = [
  /\b(cure|diagnos(e|is)|prescri(be|ption)|clinical(?:ly)?\s+treat)\b/i,
  /\b(you\s+have\s+(?:depression|anxiety|ptsd|bipolar))\b/i,
];

export const AI_DISCLAIMER =
  'Community reflection only — not medical, therapeutic, or emergency advice.';

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((p) => p.test(text));
}

export function moderateUserText(text: string): GuardrailResult {
  if (detectCrisis(text)) {
    return {
      allowed: true,
      crisisDetected: true,
      reasons: ['crisis_language'],
      sanitizedText: text,
    };
  }
  if (HARM_PATTERNS.some((p) => p.test(text))) {
    return {
      allowed: false,
      holdForReview: true,
      reasons: ['harmful_content'],
    };
  }
  return { allowed: true, reasons: [], sanitizedText: text };
}

export function stripMedicalClaims(text: string): string {
  if (!MEDICAL_CLAIM_PATTERNS.some((p) => p.test(text))) return text;
  return `${text}\n\n(Reminder: iSangha offers peer community support, not medical or therapy advice.)`;
}