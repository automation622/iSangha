const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export function formatGreeting(name: string, now = new Date()): string {
  const h = now.getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return `${part}, ${firstName(name)}`;
}

export function formatTodayLabel(now = new Date()): string {
  // Title case with a real word gap — all-caps + letter-spacing collapsed
  // the space in "21 DECEMBER" at eyebrow size.
  const weekday = WEEKDAYS[now.getDay()]!;
  const month = MONTHS[now.getMonth()]!;
  const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
  return `${title(weekday)}, ${now.getDate()} ${title(month)}`;
}

export function formatClock(date: Date): string {
  let h = date.getHours();
  const m = date.getMinutes();
  const ap = h >= 12 ? 'PM' : 'AM';
  h %= 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}

export function formatDuration(minutes: number): string {
  return `${minutes} min`;
}

export function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatRelative(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  const then = new Date(d);
  then.setHours(0, 0, 0, 0);
  const days = Math.round((day.getTime() - then.getTime()) / 86400000);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d`;
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
}

export function formatDateHeading(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - target.getTime()) / 86400000);
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'YESTERDAY';
  return `${WEEKDAYS[d.getDay()].slice(0, 3)}, ${d.getDate()} ${SHORT_MONTHS[d.getMonth()].toUpperCase()}`;
}

export function formatScheduled(room: { scheduledAt?: string; isLive?: boolean }): string {
  if (room.isLive) return 'Live now';
  return room.scheduledAt ?? 'Live now';
}

export function formatScore(value: number | null): string {
  if (value == null) return '—';
  return value.toFixed(1);
}

export function formatKarmaDelta(delta: number): string {
  return delta >= 0 ? `+${delta}` : String(delta);
}

export function formatPercent(value01: number): string {
  return `${Math.round(value01 * 100)}%`;
}

export function maskContact(contact: string): string {
  // Strip trailing punctuation so verify copy never shows "ri•••@example.com,"
  const t = contact.trim().replace(/^[,;:\s]+|[,;:\s.]+$/g, '');
  let out: string;
  if (t.includes('@')) {
    const [user, domainRaw] = t.split('@');
    const domain = (domainRaw ?? '').replace(/[,;:\s.]+$/g, '');
    const vis = user.slice(0, 2);
    // ASCII asterisks — clearer in screen recordings than U+2022 bullets
    out = `${vis}***@${domain}`;
  } else {
    const digits = t.replace(/\D/g, '');
    if (digits.length >= 8) {
      const tail = digits.slice(-5);
      out = `+${digits.length > 10 ? digits.slice(0, 2) : ''} ${'\u2022'.repeat(5)} ${tail}`.trim();
    } else {
      out = t;
    }
  }
  return out.replace(/[,;]+$/g, '');
}

export function joinNames(names: string[], max = 2): string {
  if (names.length <= max) return names.join(', ').replace(/, ([^,]*)$/, ' and $1');
  const head = names.slice(0, max).join(', ');
  return `${head} and ${names.length - max} others`;
}

export function pluralize(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}