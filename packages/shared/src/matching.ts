/** Soul Sync / Core Sync matching (D3). Plain, explainable score — no ML. */

export type CoreSyncAnswers = {
  /** Support topics, e.g. Anxiety, Stress */
  topics: string[];
  /** Preferred spoken language */
  language: string;
  /** Age band, e.g. 25–34 */
  ageGroup: string;
  /** How they like to take part */
  participation?: string;
  /** When they're usually free */
  timePref?: string;
  /** Optional mood label */
  mood?: string;
};

export type MatchableRoom = {
  id: string;
  title: string;
  /** Primary topic / category */
  topic: string;
  languages: string[];
  /** Empty / omitted = open to all ages */
  ageGroups?: string[];
  capacity: number;
  /** Seats already taken including host */
  seatsTaken: number;
  isLive?: boolean;
  /** Display string for scheduled rooms; ignored for live */
  scheduledAt?: string | null;
};

export type RoomMatch = {
  roomId: string;
  percent: number;
  why: string;
  eligible: boolean;
  reason?: 'language' | 'age' | 'full' | 'topic';
};

function normalize(s: string): string {
  return s.trim().toLowerCase();
}

function topicOverlap(answers: CoreSyncAnswers, roomTopic: string): number {
  const topic = normalize(roomTopic);
  if (!answers.topics.length) return 0.4;
  const hits = answers.topics.filter((t) => {
    const n = normalize(t);
    return topic.includes(n) || n.includes(topic);
  });
  if (hits.length === 0) return 0;
  return Math.min(1, hits.length / Math.max(1, Math.min(answers.topics.length, 2)));
}

/**
 * Score a room against Core Sync answers.
 * Returns null only when hard filters exclude the room (language / age).
 * Full rooms stay eligible for display but marked ineligible to join.
 */
export function scoreRoomMatch(answers: CoreSyncAnswers, room: MatchableRoom): RoomMatch {
  const langOk =
    room.languages.length === 0 ||
    room.languages.some((l) => normalize(l) === normalize(answers.language));
  if (!langOk) {
    return { roomId: room.id, percent: 0, why: 'Different language', eligible: false, reason: 'language' };
  }

  if (room.ageGroups?.length) {
    const ageOk = room.ageGroups.some((a) => normalize(a) === normalize(answers.ageGroup));
    if (!ageOk) {
      return { roomId: room.id, percent: 0, why: 'Outside this age group', eligible: false, reason: 'age' };
    }
  }

  const overlap = topicOverlap(answers, room.topic);
  if (overlap === 0) {
    return {
      roomId: room.id,
      percent: 12,
      why: `Other topic · ${room.topic}`,
      eligible: room.seatsTaken < room.capacity,
      reason: 'topic',
    };
  }

  let percent = Math.round(55 + overlap * 35);
  if (answers.participation && /listen/i.test(answers.participation)) percent += 3;
  if (answers.timePref && room.scheduledAt && /evening|night/i.test(answers.timePref) && /evening|pm/i.test(room.scheduledAt)) {
    percent += 4;
  }
  if (room.isLive) percent += 2;
  percent = Math.min(99, Math.max(1, percent));

  const seatsLeft = Math.max(0, room.capacity - room.seatsTaken);
  const full = seatsLeft <= 0;
  const why =
    overlap >= 0.9
      ? `${percent}% match · ${room.topic}`
      : `${percent}% match · shares ${room.topic.toLowerCase()}`;

  return {
    roomId: room.id,
    percent,
    why: full ? `${why} · Full` : why,
    eligible: !full,
    reason: full ? 'full' : undefined,
  };
}

/** Pick the best joinable room: highest match, then most seats left, then live first. */
export function pickBestRoom(
  answers: CoreSyncAnswers,
  rooms: MatchableRoom[],
): { room: MatchableRoom; match: RoomMatch } | null {
  const scored = rooms
    .map((room) => ({ room, match: scoreRoomMatch(answers, room) }))
    .filter((x) => x.match.eligible && x.match.percent > 0 && x.match.reason !== 'language' && x.match.reason !== 'age');

  if (!scored.length) {
    // Fall back to next scheduled (not full) ignoring weak topic
    const open = rooms
      .map((room) => ({ room, match: scoreRoomMatch(answers, room) }))
      .filter((x) => x.match.eligible && x.match.reason !== 'language' && x.match.reason !== 'age')
      .sort((a, b) => {
        if (a.room.isLive !== b.room.isLive) return a.room.isLive ? -1 : 1;
        return b.match.percent - a.match.percent;
      });
    return open[0] ?? null;
  }

  scored.sort((a, b) => {
    if (b.match.percent !== a.match.percent) return b.match.percent - a.match.percent;
    const seatsA = a.room.capacity - a.room.seatsTaken;
    const seatsB = b.room.capacity - b.room.seatsTaken;
    if (seatsB !== seatsA) return seatsB - seatsA;
    if (a.room.isLive !== b.room.isLive) return a.room.isLive ? -1 : 1;
    return a.room.id.localeCompare(b.room.id);
  });
  return scored[0] ?? null;
}

/** Minimum answered Core Sync fields required to join (replaces 60%-everywhere). */
export function isCoreSyncComplete(answers: Partial<CoreSyncAnswers> | null | undefined): boolean {
  if (!answers) return false;
  return Boolean(
    answers.topics?.length &&
      answers.language &&
      answers.ageGroup &&
      answers.participation,
  );
}

export function coreSyncFromLegacyAnswers(raw: Record<string, string>): CoreSyncAnswers {
  const topics = (raw.q1 ?? raw.topics ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  // Do not invent language/age defaults — that falsely marks Core Sync complete mid-onboarding.
  return {
    topics: topics.length ? topics : [],
    language: raw.language ?? raw.q6 ?? '',
    ageGroup: raw.ageGroup ?? raw.q7 ?? '',
    participation: raw.q2 ?? raw.participation,
    timePref: raw.q3 ?? raw.timePref,
    mood: raw.mood,
  };
}
