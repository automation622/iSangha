export function isValidContact(contact: string): boolean {
  const t = contact.trim();
  if (/^\S+@\S+\.\S+$/.test(t)) return true;
  const digits = t.replace(/[\s+-]/g, '').replace(/\D/g, '');
  return digits.length >= 8;
}

export function contactError(contact: string): string | undefined {
  if (!contact.trim()) return undefined;
  return isValidContact(contact) ? undefined : 'That email or phone number looks incomplete — mind checking it?';
}