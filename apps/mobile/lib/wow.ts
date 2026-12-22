import type { RoomMatch } from '@isangha/shared';
import type { Room } from './seed';
import { parseSoulSyncAnswer } from './soulSyncOptions';
import { NEARBY_HELPERS_DEMO } from './vision';

export type MatchReason = { icon: string; label: string; detail: string; strength: number };

export function explainMatch(
  answers: Record<string, string>,
  room: Room,
  match?: RoomMatch | null,
): MatchReason[] {
  const topics = parseSoulSyncAnswer('q1', answers.q1);
  const journey = parseSoulSyncAnswer('journey', answers.journey);
  const geo = parseSoulSyncAnswer('geo', answers.geo)[0];
  const language = parseSoulSyncAnswer('language', answers.language)[0];
  const participation = parseSoulSyncAnswer('q2', answers.q2)[0];
  const times = parseSoulSyncAnswer('q3', answers.q3);
  const reasons: MatchReason[] = [];

  if (topics.some((t) => room.category.toLowerCase().includes(t.toLowerCase()))) {
    reasons.push({ icon: 'heart-outline', label: `Shared focus: ${room.category}`, detail: 'You asked for support here; this circle is centred on it.', strength: 0.95 });
  } else if (topics.length) {
    reasons.push({ icon: 'compass-outline', label: `Neighbouring theme: ${room.category}`, detail: `Close to your ${topics[0]} journey, gently different angle.`, strength: 0.55 });
  }
  if (journey.length) {
    reasons.push({ icon: 'trail-sign-outline', label: `Life journey: ${journey.slice(0, 2).join(' · ')}`, detail: 'Soul Sync weights lived experience, not popularity.', strength: 0.85 });
  }
  if (language && (room.languages ?? ['English']).includes(language)) {
    reasons.push({ icon: 'language-outline', label: `Speaks ${language}`, detail: 'You can share in the language your heart thinks in.', strength: 0.9 });
  }
  if (geo) {
    reasons.push({ icon: 'location-outline', label: geo === 'Near me' ? 'Local-first circle' : geo === 'Anywhere' ? 'Global journey match' : 'Local + global balance', detail: 'Coarse area only. Exact location is never used for matching.', strength: 0.7 });
  }
  if (participation) {
    reasons.push({ icon: 'ear-outline', label: participation, detail: 'Room pace respects how you like to take part.', strength: 0.65 });
  }
  if (times.length && room.scheduledAt) {
    reasons.push({ icon: 'time-outline', label: `Fits ${times[0].toLowerCase()}`, detail: `Scheduled ${room.scheduledAt}, inside your usual window.`, strength: 0.6 });
  }
  reasons.push({
    icon: room.isLive ? 'radio-outline' : 'people-outline',
    label: room.isLive ? 'Live now, small circle' : 'Small capped circle',
    detail: match ? `May fit you · ${match.why}. No followers, nothing to perform.` : 'Small circles stay genuine. No followers, nothing to perform.',
    strength: room.isLive ? 0.8 : 0.5,
  });
  return reasons.slice(0, 5);
}

export type LocalCircle = {
  id: string; name: string; minutesAway: number; can: string;
  x: number; y: number; ring: 1 | 2 | 3; kind: 'helper' | 'room' | 'practitioner';
};

export const LOCAL_CIRCLES: LocalCircle[] = [
  ...NEARBY_HELPERS_DEMO.map((h, i) => ({
    id: h.id, name: h.name, minutesAway: h.minutesAway, can: h.can,
    x: [72, 28, 62][i] ?? 50, y: [30, 58, 76][i] ?? 50,
    ring: (i + 1) as 1 | 2 | 3, kind: 'helper' as const,
  })),
  { id: 'lc-room', name: 'Evening calm room', minutesAway: 9, can: 'Local room tonight', x: 38, y: 24, ring: 2, kind: 'room' },
  { id: 'lc-prac', name: 'Ayurveda practitioner', minutesAway: 14, can: 'Donation session nearby', x: 82, y: 62, ring: 3, kind: 'practitioner' },
];

export type CaptionLine = { speaker: string; original: string; translations: Record<string, string> };

export const CAPTION_LANGUAGES = [
  { code: 'en', label: 'English' }, { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' }, { code: 'es', label: 'Español' },
] as const;

export const DEMO_CAPTIONS: CaptionLine[] = [
  { speaker: 'Host', original: 'Welcome. Take one slow breath with us.', translations: { en: 'Welcome. Take one slow breath with us.', hi: 'स्वागत है। हमारे साथ एक धीमी साँस लें।', bn: 'স্বাগতম। আমাদের সঙ্গে একটি ধীর শ্বাস নিন।', es: 'Bienvenidos. Respiren lento con nosotros.' } },
  { speaker: 'Mei-Lin', original: 'I felt less alone hearing that.', translations: { en: 'I felt less alone hearing that.', hi: 'यह सुनकर मैं कम अकेला महसूस कर रहा हूँ।', bn: 'এটা শুনে আমি কম একা অনুভব করলাম।', es: 'Al escuchar eso me sentí menos solo.' } },
  { speaker: 'Host', original: 'Share only what feels safe today.', translations: { en: 'Share only what feels safe today.', hi: 'आज केवल वही साझा करें जो सुरक्षित लगे।', bn: 'আজ শুধু যা নিরাপদ মনে হয় তাই ভাগ করুন।', es: 'Comparte solo lo que se sienta seguro hoy.' } },
];

export function ritualForHour(hour: number) {
  const morning = hour >= 4 && hour < 16;
  return morning
    ? {
        kind: 'morning' as const,
        eyebrow: 'Morning intention',
        title: 'One kind intention for today',
        prompt: 'What would help today feel a little kinder?',
        suggestions: ['Breathe before reacting', 'Message someone I trust', 'Walk in daylight'],
        cta: 'Set intention',
      }
    : {
        kind: 'evening' as const,
        eyebrow: 'Evening reflection',
        title: 'Close the day with gratitude',
        prompt: 'What small moment deserves thanks tonight?',
        suggestions: ['A kind word', 'A quiet minute', 'Something I learned'],
        cta: 'Reflect tonight',
      };
}
