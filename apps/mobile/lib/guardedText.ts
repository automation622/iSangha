import { aiService } from './aiClient';

export function guardUserText(
  text: string,
  onCrisis?: () => void,
): { allowed: boolean; holdForReview?: boolean } {
  const result = aiService.runGuardrails(text);
  if (result.crisisDetected) onCrisis?.();
  return { allowed: result.allowed, holdForReview: result.holdForReview };
}