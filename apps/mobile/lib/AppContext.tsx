import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  achievementScoreFromPeerRatings,
  canChat,
  canJoinRoom,
  canTakeSeat,
  clampRoomCapacity,
  compareSelfVsOthers,
  concernReflectionSignal,
  coreSyncFromLegacyAnswers,
  countMoodInWindow,
  evaluateAchievements,
  evaluateStrikes,
  isCoreSyncComplete,
  isKarmaFeedbackComplete,
  isReflectionComplete,
  isSameRatingBlocked,
  KARMA_POINT_VALUES,
  ledgerBalance,
  memoryFromCheckIn,
  periodToMs,
  REMOVAL_BAN_HOURS,
  scriptedCoachReply,
  soulSyncCompletionPercent,
  type AchievementId,
  type ChatMessage,
  type CoachMemoryFact,
  type CoachMessage,
  type Connection,
  type CoreSyncAnswers,
  type KarmaLedgerEntry,
  type KarmaPointReason,
  type KarmaRating,
  type KarmaScores,
  type MoodCheckIn,
  type MoodValue,
  type QuickReflectionValue,
  type ReflectionRecord,
  type ReportRecord,
  type RoomMatch,
  type StrikeEntry,
  type StrikeReason,
} from '@isangha/shared';
import { karmaDimensionLabels, karmaDimensions, type KarmaDimension } from '@isangha/design-tokens';
import { seedCourses, seedPracticePrograms, type Course, type PracticeProgram } from './content';
import {
  CURRENT_USER_ID,
  seedComments,
  seedFeeds,
  seedRooms,
  seedUsers,
  soulSyncQuestions,
  emptyKarma,
  type FeedComment,
  type FeedPost,
  type Room,
  type User,
} from './seed';
import {
  buildDemoKarmaLedger,
  buildDemoRatings,
  DEMO_COMPLETED_LESSONS,
  DEMO_COMPLETED_PRACTICE_DAYS,
  DEMO_PRACTICE_STREAK,
} from './demoSeed';
import {
  buildRiyaCoachCheckIns,
  RIYA_DISPLAY_NAME,
  RIYA_POST_CALL_PARTICIPANTS,
  RIYA_POST_CALL_ROOM_ID,
  RIYA_POST_CALL_SESSION_ID,
  RIYA_SOUL_SYNC_ANSWERS,
} from './demoRiya';
import { matchRooms } from './matching';
import { clearMockSession, loadMockSession, saveMockSession } from './mockSession';
import { coreApi } from './coreApi';
import { loadFeedLocalState, saveFeedLocalState } from './reflectionFeed';

type Celebration = { visible: boolean; title: string; subtitle?: string };

export type StayInTouchOpt = {
  sessionId: string;
  fromUserId: string;
  toUserId: string;
};

export type ActiveWarning = {
  userId: string;
  level: 1 | 2 | 3;
  reason?: string;
  muteUntil?: number;
};

export type SafetyReviewSignal = {
  sessionId: string;
  subjectId: string;
  concernCount: number;
  createdAt: string;
};

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function quickToScores(quick: QuickReflectionValue): KarmaScores {
  const n = quick === 'felt_safe' ? 5 : quick === 'okay' ? 4 : 2;
  return {
    understanding: n,
    expressive: n,
    participation: n,
    effort: n,
    awareness: n,
  };
}

function mergeDetailScores(
  base: KarmaScores,
  detail?: Partial<KarmaScores> | Record<string, number>,
): KarmaScores {
  if (!detail) return base;
  const next = { ...base };
  for (const d of karmaDimensions) {
    const v = detail[d];
    if (typeof v === 'number' && Number.isFinite(v)) next[d] = v;
  }
  return next;
}

function pairKey(a: string, b: string): string {
  return [a, b].sort().join(':');
}

export type AppContextValue = {
  hydrated: boolean;
  userId: string;
  displayName: string;
  setDisplayName: (name: string) => void;
  onboardingDone: boolean;
  soulSyncAnswers: Record<string, string>;
  rooms: Room[];
  feeds: FeedPost[];
  practices: PracticeProgram[];
  courses: Course[];
  loading: boolean;
  /** Last fetch/hydration failure, null when healthy. Screens show retry, never dead-end. */
  fetchError: string | null;
  clearFetchError: () => void;
  lastSessionId: string | null;
  sessionParticipants: string[];
  /** Live call tiles (excludes people removed mid-call). Reflection still uses sessionParticipants. */
  liveCallParticipantIds: string[];
  pendingFeedbackSession: string | null;
  activeCallSessionId: string | null;
  ratings: KarmaRating[];
  reflections: ReflectionRecord[];
  connections: Connection[];
  chatMessages: ChatMessage[];
  stayInTouchOpts: StayInTouchOpt[];
  blockedUserIds: string[];
  likedPosts: Set<string>;
  savedPosts: Set<string>;
  completedPracticeDays: Set<string>;
  completedLessons: Set<string>;
  practiceStreak: number;
  karmaLedger: KarmaLedgerEntry[];
  roomsCompleted: number;
  feedbackSessionsCompleted: number;
  celebration: Celebration;
  useDemoDataset: boolean;
  completeOnboarding: () => void;
  logout: () => Promise<void>;
  resetJourney: () => Promise<void>;
  loadDemoDataset: () => void;
  answerSoulSync: (q: string, v: string) => void;
  soulSyncPercent: number;
  soulSyncBlocked: boolean;
  coreSyncAnswers: CoreSyncAnswers;
  roomMatches: Array<{ room: Room; match: RoomMatch }>;
  matchForRoom: (roomId: string) => RoomMatch | undefined;
  joinRoom: (roomId: string) => { ok: boolean; reason?: string };
  startMockCall: (roomId: string, asHost: boolean) => void;
  endCall: () => void;
  submitKarma: (subjectId: string, scores: KarmaScores) => {
    ok: boolean;
    error?: string;
    sessionComplete?: boolean;
  };
  submitQuickReflection: (
    subjectId: string,
    quick: QuickReflectionValue,
    opts?: {
      detail?: Partial<KarmaScores> | Record<string, number>;
      stayInTouch?: boolean;
      concernNote?: string;
    },
  ) => { ok: boolean; error?: string; sessionComplete?: boolean };
  karmaCompleteForSession: (sessionId: string) => boolean;
  clearPendingKarma: () => void;
  finishFeedbackIfComplete: () => void;
  finishReflectionIfComplete: () => void;
  sendChatMessage: (connectionId: string, body: string) => void;
  blockUser: (userId: string) => void;
  unmatchConnection: (connectionId: string) => void;
  getConnectionWith: (userId: string) => Connection | undefined;
  canMessageUser: (userId: string) => boolean;
  analysis: ReturnType<typeof compareSelfVsOthers>;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addMockRoom: (room: Omit<Room, 'id'> & { id?: string }) => void;
  addMockFeedPost: (body: string) => void;
  refresh: () => Promise<void>;
  todaysPractice: { program: PracticeProgram; day: PracticeProgram['days'][0] } | null;
  completePracticeDay: (dayId: string, programId: string) => void;
  completeLesson: (lessonId: string) => void;
  karmaBalance: number;
  achievementScore: number | null;
  earnedBadges: AchievementId[];
  recordSos: (type: 'open' | 'alert_host', sessionId?: string) => void;
  dismissCelebration: () => void;
  practiceProgress: (programId: string) => number;
  courseProgress: (courseId: string) => number;
  roomReminders: Set<string>;
  toggleRoomReminder: (roomId: string) => boolean;
  /** Local-only reminders for practitioner sessions (mirrors roomReminders). */
  practitionerReminders: Set<string>;
  togglePractitionerReminder: (practitionerId: string) => boolean;
  /**
   * Mock monthly support flag (Phase 1.7). Unlock nothing / no profile badge (D8).
   * Only the Support iSangha screen should read this.
   */
  isSupporter: boolean;
  setSupporterMock: (value: true) => void;
  getRoom: (roomId: string | undefined) => Room | undefined;
  getUser: (userId: string) => User;
  checkJoinGate: (
    roomId: string,
  ) =>
    | { ok: true }
    | { ok: false; reason: 'not_found' | 'soul_sync' | 'karma' | 'full' | 'host' | 'banned' };
  removeParticipant: (userId: string) => void;
  addRoom: (room: Omit<Room, 'id' | 'hostId'> & { id?: string }) => string;
  startCall: (roomId: string, asHost: boolean) => void;
  pendingFeedbackRoom: Room | null;
  activeCallRoom: Room | null;
  comments: Record<string, FeedComment[]>;
  addComment: (postId: string, body: string) => void;
  pollVotes: Record<string, number>;
  votePoll: (postId: string, optionIndex: number) => void;
  addFeedPost: (body: string, opts?: { type?: 'text' | 'poll' | 'image'; pollOptions?: string[]; mood?: string; topic?: string; photoUri?: string; voiceUri?: string; voiceDurationSec?: number }) => string;
  reportedPostIds: string[];
  reportPost: (postId: string, reason?: string) => void;
  deleteOwnPost: (postId: string) => void;
  bio: string;
  setBio: (bio: string) => void;
  memberSince: string;
  verificationStatus: 'not_started' | 'pending' | 'verified';
  startVerification: () => void;
  notificationPrefs: { roomReminders: boolean; practiceReminders: boolean; communityActivity: boolean };
  setNotificationPref: (key: keyof AppContextValue['notificationPrefs'], value: boolean) => void;
  activeProgram: PracticeProgram;
  lastPracticeAt: string | null;
  practicedToday: boolean;
  peerComparison: (period: '7d' | '30d' | '1y') => {
    self: number | null;
    peers: number | null;
    given: number | null;
    byDimension: Record<KarmaDimension, { self: number | null; peers: number | null }>;
  };
  achievementProgress: Record<AchievementId, { current: number; target: number }>;
  /** Phase 1 safety — in-memory only */
  strikes: StrikeEntry[];
  reports: ReportRecord[];
  reviewSignals: SafetyReviewSignal[];
  activeWarning: ActiveWarning | null;
  /** In-call banner when a peer (e.g. Sam) receives demo warnings 1–3. */
  peerSafetyNotice: {
    userId: string;
    name: string;
    level: 1 | 2 | 3;
    muted: boolean;
  } | null;
  /** User ids muted by warning 2 (host tools / AI demo). */
  safetyMutedUserIds: string[];
  roomBanUntil: number | null;
  removedMemberNotice: string | null;
  fileReport: (args: {
    subjectId: string;
    sessionId?: string;
    source: ReportRecord['source'];
    note?: string;
  }) => void;
  addStrike: (
    userId: string,
    reason: StrikeReason,
    opts?: { sessionId?: string; note?: string },
  ) => void;
  simulateAiModeratorStrike: (userId?: string) => void;
  clearActiveWarning: () => void;
  dismissRemovedNotice: () => void;
  /** Phase 1 coach — in-memory scripted companion */
  moodCheckIns: MoodCheckIn[];
  coachMessages: CoachMessage[];
  coachMemory: CoachMemoryFact[];
  logMood: (mood: MoodValue) => void;
  sendCoachMessage: (text: string) => { crisis: boolean };
  deleteCoachMemory: (id: string) => void;
  forgetAllCoachMemory: () => void;
  /** Phase 1.10 — Riya walkthrough / demo menu */
  demoSosForceAnswer: boolean;
  setDemoSosForceAnswer: (value: boolean) => void;
  loadRiyaDemo: () => void;
  jumpToPostCallDemo: () => void;
  /** Clears target strikes then applies N simulated AI strikes (exact warning level). */
  fireDemoWarning: (level: 1 | 2 | 3, userId?: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function makeLedger(
  userId: string,
  reason: KarmaPointReason,
  referenceId?: string,
): KarmaLedgerEntry {
  return {
    id: `${Date.now()}-${Math.random()}`,
    userId,
    delta: KARMA_POINT_VALUES[reason],
    reason,
    referenceId,
    createdAt: new Date(),
  };
}

function freshProgressState() {
  return {
    ratings: [] as KarmaRating[],
    completedPracticeDays: new Set<string>(),
    completedLessons: new Set<string>(),
    practiceStreak: 0,
    karmaLedger: [] as KarmaLedgerEntry[],
    roomsCompleted: 0,
    feedbackSessionsCompleted: 0,
  };
}

const COACH_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const PRIYA_LOW_MOOD_MESSAGE =
  "You've logged low mood 3 times this week. Would a gentle breathwork session help? Priya runs a donation-based one on Thursday.";

function seedCoachMemory(): CoachMemoryFact[] {
  const createdAt = new Date().toISOString();
  return [
    { id: 'mem-seed-listen', text: 'Prefers listening first', source: 'seed', createdAt },
    { id: 'mem-seed-anxiety', text: 'Interested in anxiety support', source: 'seed', createdAt },
    { id: 'mem-seed-pace', text: 'Likes a gentle pace', source: 'seed', createdAt },
  ];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [useDemoDataset, setUseDemoDataset] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [soulSyncAnswers, setSoulSyncAnswers] = useState<Record<string, string>>({});
  const [displayName, setDisplayName] = useState(seedUsers[0].name);
  const [rooms, setRooms] = useState<Room[]>(seedRooms);
  const [feeds, setFeeds] = useState<FeedPost[]>(seedFeeds);
  const [lastSessionId, setLastSessionId] = useState<string | null>(null);
  const [sessionParticipants, setSessionParticipants] = useState<string[]>(['u2', 'u3', 'u5', 'u4']);
  /** Removals during a live call — tiles hide these; reflection still includes them. */
  const [removedDuringCallIds, setRemovedDuringCallIds] = useState<string[]>([]);
  const [pendingFeedbackSession, setPendingFeedbackSession] = useState<string | null>(null);
  const [pendingFeedbackRoomId, setPendingFeedbackRoomId] = useState<string | null>(null);
  const [activeCallSessionId, setActiveCallSessionId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<KarmaRating[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [stayInTouchOpts, setStayInTouchOpts] = useState<StayInTouchOpt[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [unmatchedPairs, setUnmatchedPairs] = useState<string[]>([]);
  const [likedPosts, setLikedPosts] = useState(new Set<string>());
  const [savedPosts, setSavedPosts] = useState(new Set<string>());
  const [currentCallRoom, setCurrentCallRoom] = useState<string | null>(null);
  const [completedPracticeDays, setCompletedPracticeDays] = useState(new Set<string>());
  const [completedLessons, setCompletedLessons] = useState(new Set<string>());
  const [practiceStreak, setPracticeStreak] = useState(0);
  const [karmaLedger, setKarmaLedger] = useState<KarmaLedgerEntry[]>([]);
  const [roomsCompleted, setRoomsCompleted] = useState(0);
  const [feedbackSessionsCompleted, setFeedbackSessionsCompleted] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<Celebration>({ visible: false, title: '' });
  const [roomReminders, setRoomReminders] = useState(new Set<string>());
  const [practitionerReminders, setPractitionerReminders] = useState(new Set<string>());
  const [isSupporter, setIsSupporter] = useState(false);
  const [comments, setComments] = useState<Record<string, FeedComment[]>>(() =>
    seedComments.reduce<Record<string, FeedComment[]>>((acc, c) => {
      acc[c.postId] = [...(acc[c.postId] ?? []), c];
      return acc;
    }, {}),
  );
  const [pollVotes, setPollVotes] = useState<Record<string, number>>({});
  const [reportedPostIds, setReportedPostIds] = useState<string[]>([]);
  const [feedHydrated, setFeedHydrated] = useState(false);
  const [bio, setBioState] = useState('');
  const [memberSince] = useState(
    new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  );
  const [verificationStatus, setVerificationStatus] = useState<'not_started' | 'pending' | 'verified'>(
    'not_started',
  );
  const [notificationPrefs, setNotificationPrefs] = useState({
    roomReminders: true,
    practiceReminders: true,
    communityActivity: false,
  });
  const [lastPracticeAt, setLastPracticeAt] = useState<string | null>(null);
  const [activeProgram, setActiveProgram] = useState(seedPracticePrograms[0]);
  const [createdRooms, setCreatedRooms] = useState<Room[]>([]);
  const [removedFromSessions, setRemovedFromSessions] = useState<Record<string, string[]>>({});
  const [strikes, setStrikes] = useState<StrikeEntry[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [reviewSignals, setReviewSignals] = useState<SafetyReviewSignal[]>([]);
  const [activeWarning, setActiveWarning] = useState<ActiveWarning | null>(null);
  const [peerSafetyNotice, setPeerSafetyNotice] = useState<{
    userId: string;
    name: string;
    level: 1 | 2 | 3;
    muted: boolean;
  } | null>(null);
  const [safetyMutedUserIds, setSafetyMutedUserIds] = useState<string[]>([]);
  const [roomBanUntil, setRoomBanUntil] = useState<number | null>(null);
  const [removedMemberNotice, setRemovedMemberNotice] = useState<string | null>(null);
  const [moodCheckIns, setMoodCheckIns] = useState<MoodCheckIn[]>([]);
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>([]);
  const [coachMemory, setCoachMemory] = useState<CoachMemoryFact[]>(() => seedCoachMemory());
  const [demoSosForceAnswer, setDemoSosForceAnswer] = useState(false);

  const applyDemoDataset = useCallback(() => {
    setUseDemoDataset(true);
    setRatings(buildDemoRatings());
    setCompletedPracticeDays(new Set(DEMO_COMPLETED_PRACTICE_DAYS));
    setCompletedLessons(new Set(DEMO_COMPLETED_LESSONS));
    setPracticeStreak(DEMO_PRACTICE_STREAK);
    setKarmaLedger(buildDemoKarmaLedger());
    setRoomsCompleted(7);
    setFeedbackSessionsCompleted(6);
  }, []);

  useEffect(() => {
    let alive = true;
    void loadMockSession()
      .then(async (session) => {
        if (!alive) return;
        setOnboardingDone(session.onboardingDone);
        setSoulSyncAnswers(session.soulSyncAnswers);
        if (session.displayName) setDisplayName(session.displayName);
        if (session.useDemoDataset) applyDemoDataset();
        setUseDemoDataset(session.useDemoDataset);
        if (session.connections?.length) setConnections(session.connections);
        if (session.stayInTouchOpts?.length) setStayInTouchOpts(session.stayInTouchOpts);
        if (session.chatMessages?.length) setChatMessages(session.chatMessages);
        const feedLocal = await loadFeedLocalState();
        if (!alive) return;
        if (feedLocal.createdPosts.length) setFeeds((prev) => [...feedLocal.createdPosts, ...prev.filter((x) => !feedLocal.createdPosts.some((c) => c.id === x.id))]);
        if (Object.keys(feedLocal.comments).length) setComments((prev) => { const next = { ...prev }; for (const [k, v] of Object.entries(feedLocal.comments)) next[k] = [...(next[k] ?? []), ...v.filter((c) => !(next[k] ?? []).some((x) => x.id === c.id))]; return next; });
        if (feedLocal.likedPosts.length) setLikedPosts(new Set(feedLocal.likedPosts));
        if (feedLocal.savedPosts.length) setSavedPosts(new Set(feedLocal.savedPosts));
        if (feedLocal.blockedUserIds.length) setBlockedUserIds(feedLocal.blockedUserIds);
        if (feedLocal.reportedPostIds.length) setReportedPostIds(feedLocal.reportedPostIds);
        setFeedHydrated(true);
      })
      .catch(() => { if (alive) setFetchError('Could not load your saved journey. Showing what is on this device.'); })
      .finally(() => {
        // Storage failure must never leave the app on the boot screen.
        if (alive) { setHydrated(true); setFeedHydrated(true); }
      });
    return () => {
      alive = false;
    };
  }, [applyDemoDataset]);

  useEffect(() => {
    if (!hydrated) return;
    void saveMockSession({
      onboardingDone,
      soulSyncAnswers,
      useDemoDataset,
      displayName,
      connections,
      stayInTouchOpts,
      chatMessages,
    });
  }, [
    hydrated,
    onboardingDone,
    soulSyncAnswers,
    useDemoDataset,
    displayName,
    connections,
    stayInTouchOpts,
    chatMessages,
  ]);

  useEffect(() => {
    if (!feedHydrated) return;
    void saveFeedLocalState({
      createdPosts: feeds.filter((x) => x.authorId === CURRENT_USER_ID && !seedFeeds.some((sd) => sd.id === x.id)),
      comments: Object.fromEntries(Object.entries(comments).map(([k, v]) => [k, v.filter((c) => !seedComments.some((sd) => sd.id === c.id))])),
      likedPosts: [...likedPosts], savedPosts: [...savedPosts], blockedUserIds, reportedPostIds,
    });
  }, [feedHydrated, feeds, comments, likedPosts, savedPosts, blockedUserIds, reportedPostIds]);

  const soulSyncPercent = soulSyncCompletionPercent(
    Object.keys(soulSyncAnswers).length,
    soulSyncQuestions.length,
  );
  const coreSyncAnswers = useMemo(
    () => coreSyncFromLegacyAnswers(soulSyncAnswers),
    [soulSyncAnswers],
  );
  const soulSyncBlocked = !isCoreSyncComplete(coreSyncAnswers);
  const roomMatches = useMemo(
    () => matchRooms(coreSyncAnswers, rooms),
    [coreSyncAnswers, rooms],
  );
  const matchForRoom = useCallback(
    (roomId: string) => roomMatches.find((x) => x.room.id === roomId)?.match,
    [roomMatches],
  );

  const award = (reason: KarmaPointReason, referenceId?: string) => {
    setKarmaLedger((prev) => [...prev, makeLedger('u1', reason, referenceId)]);
  };

  const todaysPractice = useMemo(() => {
    const program = seedPracticePrograms[0];
    const next = program.days.find((d) => !completedPracticeDays.has(d.id)) ?? program.days[0];
    return { program, day: next };
  }, [completedPracticeDays]);

  const coursesCompleted = seedCourses.filter((c) =>
    c.lessons.every((l) => completedLessons.has(l.id)),
  ).length;
  const practicesCompleted = seedPracticePrograms.filter((p) =>
    p.days.every((d) => completedPracticeDays.has(d.id)),
  ).length;

  const seatCall = useCallback((roomId: string, asHost: boolean) => {
    const room = rooms.find((r) => r.id === roomId) ?? seedRooms.find((r) => r.id === roomId);
    const others = room
      ? Array.from(
          new Set(
            [room.hostId, ...(room.participantIds ?? [])].filter((id) => id !== CURRENT_USER_ID),
          ),
        ).slice(0, 4)
      : ['u2', 'u3', 'u5', 'u4'];
    setSessionParticipants(others);
    setRemovedDuringCallIds([]);
    setCurrentCallRoom(roomId);
    setActiveCallSessionId(`session-${roomId}`);
    void asHost;
  }, [rooms]);

  const avgScores = (list: KarmaRating[]): number | null => {
    if (!list.length) return null;
    const total = list.reduce(
      (sum, r) => sum + karmaDimensions.reduce((s, d) => s + r.scores[d], 0) / karmaDimensions.length,
      0,
    );
    return +(total / list.length).toFixed(1);
  };

  const dimAvg = (list: KarmaRating[], d: KarmaDimension): number | null => {
    if (!list.length) return null;
    return +(list.reduce((s, r) => s + r.scores[d], 0) / list.length).toFixed(1);
  };

  const karmaBalance = ledgerBalance(karmaLedger);
  const achievementScore = achievementScoreFromPeerRatings(ratings, 'u1', '7d');
  const earnedBadges = evaluateAchievements({
    roomsCompleted,
    practiceStreak,
    coursesCompleted,
    feedbackSessionsCompleted,
    practicesCompleted,
  });

  const resetJourney = useCallback(async () => {
    const fresh = freshProgressState();
    setOnboardingDone(false);
    setSoulSyncAnswers({});
    setUseDemoDataset(false);
    setRatings(fresh.ratings);
    setReflections([]);
    setConnections([]);
    setChatMessages([]);
    setStayInTouchOpts([]);
    setBlockedUserIds([]);
    setUnmatchedPairs([]);
    setCompletedPracticeDays(fresh.completedPracticeDays);
    setCompletedLessons(fresh.completedLessons);
    setPracticeStreak(fresh.practiceStreak);
    setKarmaLedger(fresh.karmaLedger);
    setRoomsCompleted(fresh.roomsCompleted);
    setFeedbackSessionsCompleted(fresh.feedbackSessionsCompleted);
    setPendingFeedbackSession(null);
    setPendingFeedbackRoomId(null);
    setLastSessionId(null);
    setActiveCallSessionId(null);
    setCurrentCallRoom(null);
    setSessionParticipants([]);
    setRemovedFromSessions({});
    setCelebration({ visible: false, title: '' });
    setLikedPosts(new Set());
    setSavedPosts(new Set());
    setRooms(seedRooms);
    setFeeds(seedFeeds);
    setStrikes([]);
    setReports([]);
    setReviewSignals([]);
    setActiveWarning(null);
    setPeerSafetyNotice(null);
    setSafetyMutedUserIds([]);
    setRoomBanUntil(null);
    setRemovedMemberNotice(null);
    setMoodCheckIns([]);
    setCoachMessages([]);
    setCoachMemory(seedCoachMemory());
    setPractitionerReminders(new Set());
    setIsSupporter(false);
    setDemoSosForceAnswer(false);
    setDisplayName(seedUsers[0].name);
    await clearMockSession();
  }, []);

  const loadRiyaDemo = useCallback(() => {
    setDisplayName(RIYA_DISPLAY_NAME);
    setOnboardingDone(true);
    setSoulSyncAnswers({ ...RIYA_SOUL_SYNC_ANSWERS });
    setPendingFeedbackSession(null);
    setPendingFeedbackRoomId(null);
    setActiveCallSessionId(null);
    setCurrentCallRoom(null);
    setLastSessionId(null);
    setSessionParticipants([]);
    setRemovedDuringCallIds([]);
    setStrikes([]);
    setReports([]);
    setReviewSignals([]);
    setActiveWarning(null);
    setPeerSafetyNotice(null);
    setSafetyMutedUserIds([]);
    setRoomBanUntil(null);
    setRemovedMemberNotice(null);
    setDemoSosForceAnswer(false);
    setReflections([]);
    setMoodCheckIns(buildRiyaCoachCheckIns());
    setCoachMessages([]);
    setCoachMemory(seedCoachMemory());
  }, []);

  const jumpToPostCallDemo = useCallback(() => {
    loadRiyaDemo();
    const participants = [...RIYA_POST_CALL_PARTICIPANTS];
    setSessionParticipants(participants);
    setRemovedDuringCallIds([]);
    setPendingFeedbackSession(RIYA_POST_CALL_SESSION_ID);
    setPendingFeedbackRoomId(RIYA_POST_CALL_ROOM_ID);
    setLastSessionId(RIYA_POST_CALL_SESSION_ID);
    setActiveCallSessionId(null);
    setCurrentCallRoom(null);
  }, [loadRiyaDemo]);

  const logout = useCallback(async () => {
    await resetJourney();
  }, [resetJourney]);

  const completeFeedbackSession = useCallback(
    (sessionId: string) => {
      const peerTemplates: KarmaScores[] = [
        { understanding: 4, expressive: 4, participation: 5, effort: 4, awareness: 4 },
        { understanding: 5, expressive: 4, participation: 4, effort: 4, awareness: 4 },
        { understanding: 4, expressive: 5, participation: 4, effort: 5, awareness: 4 },
        { understanding: 4, expressive: 4, participation: 4, effort: 4, awareness: 5 },
      ];
      const peers = sessionParticipants.filter((id) => id !== CURRENT_USER_ID);
      const incoming: KarmaRating[] = peers.map((raterId, i) => ({
        raterId,
        subjectId: CURRENT_USER_ID,
        roomSessionId: sessionId,
        scores: peerTemplates[i % peerTemplates.length]!,
        createdAt: new Date(),
      }));
      setRatings((prev) => {
        const karmaDone = isKarmaFeedbackComplete(
          sessionParticipants,
          prev,
          CURRENT_USER_ID,
          sessionId,
        );
        const reflectionDone = isReflectionComplete({
          sessionId,
          raterId: CURRENT_USER_ID,
          participantIds: sessionParticipants,
          reflections,
        });
        if (!karmaDone && !reflectionDone) return prev;
        return [
          ...prev.filter(
            (r) =>
              !(
                r.roomSessionId === sessionId &&
                r.subjectId === CURRENT_USER_ID &&
                r.raterId !== CURRENT_USER_ID
              ),
          ),
          ...incoming,
        ];
      });
      award('feedback_complete', sessionId);
      setFeedbackSessionsCompleted((n) => n + 1);
      setCelebration({
        visible: true,
        title: '+25 karma',
        subtitle: 'Thank you for caring for your circle.',
      });
      setPendingFeedbackSession(null);
      setPendingFeedbackRoomId(null);
    },
    [reflections, sessionParticipants],
  );

  const removeParticipant = useCallback(
    (userId: string) => {
      // Keep sessionParticipants intact so reflection (incl. Stay in touch) still lists them.
      setRemovedDuringCallIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
      const roomKey = currentCallRoom;
      if (!roomKey) return;
      setRemovedFromSessions((prev) => ({
        ...prev,
        [roomKey]: Array.from(new Set([...(prev[roomKey] ?? []), userId])),
      }));
      setRooms((prev) =>
        prev.map((r) =>
          r.id === roomKey
            ? { ...r, participantIds: (r.participantIds ?? []).filter((id) => id !== userId) }
            : r,
        ),
      );
    },
    [currentCallRoom],
  );

  const liveCallParticipantIds = useMemo(
    () => sessionParticipants.filter((id) => !removedDuringCallIds.includes(id)),
    [sessionParticipants, removedDuringCallIds],
  );

  const addStrike = useCallback(
    (userId: string, reason: StrikeReason, opts?: { sessionId?: string; note?: string }) => {
      const entry: StrikeEntry = {
        id: newId('stk'),
        userId,
        reason,
        sessionId: opts?.sessionId,
        note: opts?.note,
        createdAt: new Date().toISOString(),
      };
      let effect = evaluateStrikes([entry], userId);
      setStrikes((prev) => {
        const next = [...prev, entry];
        effect = evaluateStrikes(next, userId);
        return next;
      });

      if (userId === CURRENT_USER_ID) {
        if (effect.kind === 'warning') {
          setActiveWarning({
            userId,
            level: effect.level,
            reason: opts?.note ?? reason,
            muteUntil: effect.muteMinutes
              ? Date.now() + effect.muteMinutes * 60 * 1000
              : undefined,
          });
        } else if (effect.kind === 'removed') {
          setActiveWarning({
            userId,
            level: 3,
            reason: opts?.note ?? reason,
          });
          setRoomBanUntil(Date.now() + REMOVAL_BAN_HOURS * 60 * 60 * 1000);
        }
      }

      if (effect.kind === 'removed') {
        removeParticipant(userId);
        const name =
          userId === CURRENT_USER_ID
            ? displayName
            : (seedUsers.find((u) => u.id === userId)?.name ?? 'A member');
        // Peers use peerSafetyNotice only — never stack a second removal banner.
        if (userId === CURRENT_USER_ID) {
          setRemovedMemberNotice(`${name} was removed from the room`);
        } else {
          setRemovedMemberNotice(null);
          setPeerSafetyNotice({
            userId,
            name,
            level: 3,
            muted: true,
          });
        }
      }
    },
    [displayName, removeParticipant],
  );

  const fileReport = useCallback(
    (args: {
      subjectId: string;
      sessionId?: string;
      source: ReportRecord['source'];
      note?: string;
    }) => {
      const record: ReportRecord = {
        id: newId('rpt'),
        reporterId: CURRENT_USER_ID,
        subjectId: args.subjectId,
        sessionId: args.sessionId,
        source: args.source,
        note: args.note,
        createdAt: new Date().toISOString(),
      };
      setReports((prev) => [...prev, record]);

      if (args.source === 'call' || args.source === 'reflection') {
        const room = currentCallRoom
          ? rooms.find((r) => r.id === currentCallRoom)
          : undefined;
        const isHostReporter = room?.hostId === CURRENT_USER_ID;
        const reason: StrikeReason =
          args.source === 'reflection'
            ? 'concern_reflection'
            : isHostReporter
              ? 'host_report'
              : 'peer_report';
        addStrike(args.subjectId, reason, {
          sessionId: args.sessionId,
          note: args.note,
        });
      }

      if (args.source === 'reflection' && args.sessionId) {
        const concernAsReflection: ReflectionRecord = {
          sessionId: args.sessionId,
          raterId: CURRENT_USER_ID,
          subjectId: args.subjectId,
          quick: 'concern',
          concernNote: args.note,
        };
        const forSignal = [
          ...reflections.filter(
            (r) =>
              !(
                r.sessionId === args.sessionId &&
                r.raterId === CURRENT_USER_ID &&
                r.subjectId === args.subjectId
              ),
          ),
          concernAsReflection,
        ];
        // Multi-concern is a review signal only — never an extra auto-strike.
        const signal = concernReflectionSignal({
          sessionId: args.sessionId,
          subjectId: args.subjectId,
          reflections: forSignal.map((r) => ({
            sessionId: r.sessionId,
            subjectId: r.subjectId,
            quick: r.quick,
            raterId: r.raterId,
          })),
        });
        if (signal.reviewNeeded) {
          setReviewSignals((prev) => [
            ...prev,
            {
              sessionId: args.sessionId!,
              subjectId: args.subjectId,
              concernCount: signal.concernCount,
              createdAt: new Date().toISOString(),
            },
          ]);
        }
      }
    },
    [addStrike, currentCallRoom, reflections, rooms],
  );

  const simulateAiModeratorStrike = useCallback(
    (userId?: string) => {
      const inCall = Boolean(activeCallSessionId && currentCallRoom);
      const target =
        userId ??
        (inCall
          ? (sessionParticipants.find((id) => id !== CURRENT_USER_ID) ?? 'u8')
          : 'u8');
      addStrike(target, 'simulated_ai', {
        sessionId: activeCallSessionId ?? pendingFeedbackSession ?? undefined,
        note: 'AI moderator demo',
      });
    },
    [
      activeCallSessionId,
      addStrike,
      currentCallRoom,
      pendingFeedbackSession,
      sessionParticipants,
    ],
  );

  const fireDemoWarning = useCallback(
    (level: 1 | 2 | 3, userId?: string) => {
      const target = userId ?? CURRENT_USER_ID;
      const sessionId =
        activeCallSessionId ?? pendingFeedbackSession ?? RIYA_POST_CALL_SESSION_ID;
      const base = Date.now();
      const entries: StrikeEntry[] = Array.from({ length: level }, (_, i) => ({
        id: newId('stk'),
        userId: target,
        reason: 'simulated_ai' as const,
        sessionId,
        note: 'AI moderator demo',
        createdAt: new Date(base + i).toISOString(),
      }));
      setStrikes((prev) => [...prev.filter((s) => s.userId !== target), ...entries]);
      const effect = evaluateStrikes(entries, target);
      const peerName =
        target === CURRENT_USER_ID
          ? displayName
          : (seedUsers.find((u) => u.id === target)?.name ?? 'A member');

      if (target === CURRENT_USER_ID) {
        if (effect.kind === 'warning') {
          setActiveWarning({
            userId: target,
            level: effect.level,
            reason: 'AI moderator demo',
            muteUntil: effect.muteMinutes
              ? Date.now() + effect.muteMinutes * 60 * 1000
              : undefined,
          });
          setRoomBanUntil(null);
          setRemovedMemberNotice(null);
        } else if (effect.kind === 'removed') {
          setActiveWarning({
            userId: target,
            level: 3,
            reason: 'AI moderator demo',
          });
          setRoomBanUntil(Date.now() + REMOVAL_BAN_HOURS * 60 * 60 * 1000);
        }
        setPeerSafetyNotice(null);
      } else {
        // Visible in-call peer moderation (Sam gets warning 1 → mute → removal).
        const noticeLevel: 1 | 2 | 3 =
          effect.kind === 'removed' ? 3 : effect.kind === 'warning' ? effect.level : level;
        setPeerSafetyNotice({
          userId: target,
          name: peerName,
          level: noticeLevel,
          muted: noticeLevel >= 2,
        });
        if (noticeLevel >= 2) {
          setSafetyMutedUserIds((prev) =>
            prev.includes(target) ? prev : [...prev, target],
          );
        }
      }
      if (effect.kind === 'removed') {
        removeParticipant(target);
        if (target === CURRENT_USER_ID) {
          setRemovedMemberNotice(`${peerName} was removed from the room`);
        } else {
          // Peer banner (level 3) is the single removal UI — no second toast/notice.
          setRemovedMemberNotice(null);
          setPeerSafetyNotice({
            userId: target,
            name: peerName,
            level: 3,
            muted: true,
          });
        }
      }
    },
    [activeCallSessionId, displayName, pendingFeedbackSession, removeParticipant],
  );

  const clearActiveWarning = useCallback(() => setActiveWarning(null), []);
  const dismissRemovedNotice = useCallback(() => setRemovedMemberNotice(null), []);

  const logMood = useCallback((mood: MoodValue) => {
    const createdAt = new Date().toISOString();
    const checkIn: MoodCheckIn = {
      id: newId('mood'),
      mood,
      createdAt,
    };
    const factText = memoryFromCheckIn(mood, createdAt);
    setMoodCheckIns((prev) => {
      const next = [...prev, checkIn];
      const suggestPriya = mood === 'low' && countMoodInWindow(next, 'low', COACH_WEEK_MS) >= 3;
      if (suggestPriya) {
        setCoachMessages((msgs) => {
          if (msgs.some((m) => m.body === PRIYA_LOW_MOOD_MESSAGE)) return msgs;
          return [
            ...msgs,
            {
              id: newId('coach'),
              role: 'coach',
              body: PRIYA_LOW_MOOD_MESSAGE,
              createdAt: new Date().toISOString(),
              practitionerId: 'pr-priya',
            },
          ];
        });
      }
      setCoachMemory((mem) => {
        let withFact = mem;
        // One memory line per mood per calendar day — avoid duplicate Low spam.
        const day = createdAt.slice(0, 10);
        const alreadyToday = mem.some(
          (m) => m.source === 'checkin' && m.text === factText && m.createdAt.slice(0, 10) === day,
        );
        if (!alreadyToday) {
          withFact = [
            ...mem,
            {
              id: newId('mem'),
              text: factText,
              source: 'checkin' as const,
              createdAt,
            },
          ];
        }
        if (
          suggestPriya &&
          !withFact.some((m) => m.text === 'Logged low mood 3+ times this week')
        ) {
          withFact = [
            ...withFact,
            {
              id: newId('mem'),
              text: 'Logged low mood 3+ times this week',
              source: 'checkin' as const,
              createdAt: new Date().toISOString(),
            },
          ];
        }
        return withFact;
      });
      return next;
    });
  }, []);

  const sendCoachMessage = useCallback(
    (text: string): { crisis: boolean } => {
      const trimmed = text.trim();
      if (!trimmed) return { crisis: false };
      const createdAt = new Date().toISOString();
      const userMsg: CoachMessage = {
        id: newId('coach'),
        role: 'user',
        body: trimmed,
        createdAt,
      };
      const reply = scriptedCoachReply({ userText: trimmed, checkIns: moodCheckIns });
      const coachMsg: CoachMessage = {
        id: newId('coach'),
        role: 'coach',
        body: reply.body,
        createdAt: new Date().toISOString(),
        crisis: reply.crisis,
        practitionerId: reply.practitionerId,
      };
      setCoachMessages((prev) => [...prev, userMsg, coachMsg]);
      if (reply.memoryFact) {
        setCoachMemory((prev) => {
          if (prev.some((m) => m.text === reply.memoryFact)) return prev;
          return [
            ...prev,
            {
              id: newId('mem'),
              text: reply.memoryFact!,
              source: 'chat',
              createdAt: new Date().toISOString(),
            },
          ];
        });
      }
      return { crisis: Boolean(reply.crisis) };
    },
    [moodCheckIns],
  );

  const deleteCoachMemory = useCallback((id: string) => {
    setCoachMemory((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const forgetAllCoachMemory = useCallback(() => {
    setCoachMemory([]);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      userId: 'u1',
      displayName,
      setDisplayName,
      onboardingDone,
      soulSyncAnswers,
      rooms,
      feeds,
      practices: seedPracticePrograms,
      courses: seedCourses,
      loading,
      fetchError,
      clearFetchError: () => setFetchError(null),
      lastSessionId,
      sessionParticipants,
      liveCallParticipantIds,
      pendingFeedbackSession,
      activeCallSessionId,
      ratings,
      reflections,
      connections,
      chatMessages,
      stayInTouchOpts,
      blockedUserIds,
      likedPosts,
      savedPosts,
      completedPracticeDays,
      completedLessons,
      practiceStreak,
      karmaLedger,
      roomsCompleted,
      feedbackSessionsCompleted,
      celebration,
      useDemoDataset,
      completeOnboarding: () => setOnboardingDone(true),
      logout,
      resetJourney,
      loadDemoDataset: applyDemoDataset,
      answerSoulSync: (questionId, val) =>
        setSoulSyncAnswers((prev) => ({ ...prev, [questionId]: val })),
      soulSyncPercent,
      soulSyncBlocked,
      coreSyncAnswers,
      roomMatches,
      matchForRoom,
      joinRoom: (roomId) => {
        if (soulSyncBlocked) return { ok: false, reason: 'soul_sync' };
        if (pendingFeedbackSession) {
          const karmaDone = isKarmaFeedbackComplete(
            sessionParticipants,
            ratings,
            'u1',
            pendingFeedbackSession,
          );
          const reflectionDone = isReflectionComplete({
            sessionId: pendingFeedbackSession,
            raterId: CURRENT_USER_ID,
            participantIds: sessionParticipants,
            reflections,
          });
          if (!karmaDone && !reflectionDone) return { ok: false, reason: 'karma' };
        }
        const gate = canJoinRoom({
          lastAttendedSessionId: pendingFeedbackSession,
          participantsBySession: pendingFeedbackSession
            ? { [pendingFeedbackSession]: sessionParticipants }
            : {},
          ratings,
          userId: 'u1',
          targetRoomSessionId: roomId,
        });
        if (!gate.allowed) return { ok: false, reason: gate.reason };
        return { ok: true };
      },
      startMockCall: (roomId, asHost) => {
        seatCall(roomId, asHost);
      },
      roomReminders,
      toggleRoomReminder: (roomId) => {
        let next = false;
        setRoomReminders((prev) => {
          const n = new Set(prev);
          if (n.has(roomId)) n.delete(roomId);
          else {
            n.add(roomId);
            next = true;
          }
          return n;
        });
        return next;
      },
      practitionerReminders,
      togglePractitionerReminder: (practitionerId) => {
        let next = false;
        setPractitionerReminders((prev) => {
          const n = new Set(prev);
          if (n.has(practitionerId)) n.delete(practitionerId);
          else {
            n.add(practitionerId);
            next = true;
          }
          return n;
        });
        return next;
      },
      isSupporter,
      setSupporterMock: (value) => {
        if (value === true) setIsSupporter(true);
      },
      getRoom: (roomId) => (roomId ? rooms.find((r) => r.id === roomId) : undefined),
      getUser: (userId) => {
        if (userId === CURRENT_USER_ID) {
          const seed = seedUsers.find((u) => u.id === userId);
          return { id: userId, name: displayName || seed?.name || 'Member', verified: seed?.verified };
        }
        return seedUsers.find((u) => u.id === userId) ?? { id: userId, name: 'Member' };
      },
      checkJoinGate: (roomId) => {
        const room = rooms.find((r) => r.id === roomId);
        if (!room) return { ok: false, reason: 'not_found' as const };
        if (roomBanUntil != null && roomBanUntil > Date.now()) {
          return { ok: false, reason: 'banned' as const };
        }
        if (soulSyncBlocked) return { ok: false, reason: 'soul_sync' as const };
        // Reflection gate (D12) — reason kept as 'karma' for UI compat
        if (pendingFeedbackSession) return { ok: false, reason: 'karma' as const };
        if (room.hostId === CURRENT_USER_ID) return { ok: true as const };
        const seat = canTakeSeat({
          capacity: clampRoomCapacity(room.capacity),
          participantIds: room.participantIds ?? [],
          hostId: room.hostId,
          userId: CURRENT_USER_ID,
          removedIds: removedFromSessions[roomId] ?? [],
        });
        if (!seat.ok) {
          if (seat.reason === 'already_seated') return { ok: true as const };
          return { ok: false, reason: 'full' as const };
        }
        return { ok: true as const };
      },
      removeParticipant,
      pendingFeedbackRoom:
        pendingFeedbackRoomId != null
          ? rooms.find((r) => r.id === pendingFeedbackRoomId) ?? null
          : null,
      activeCallRoom: currentCallRoom ? rooms.find((r) => r.id === currentCallRoom) ?? null : null,
      comments,
      addComment: (postId, body) => {
        const row: FeedComment = {
          id: `fc-${Date.now()}`,
          postId,
          authorId: CURRENT_USER_ID,
          body,
          createdAt: new Date().toISOString(),
        };
        setComments((prev) => ({ ...prev, [postId]: [...(prev[postId] ?? []), row] }));
        setFeeds((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, comments: p.comments + 1 } : p)),
        );
      },
      pollVotes,
      votePoll: (postId, optionIndex) => {
        setPollVotes((prev) => ({ ...prev, [postId]: optionIndex }));
      },
      bio,
      setBio: setBioState,
      memberSince,
      verificationStatus,
      startVerification: () => {
        setVerificationStatus('pending');
        setTimeout(() => setVerificationStatus('verified'), 2500);
      },
      notificationPrefs,
      setNotificationPref: (key, value) =>
        setNotificationPrefs((prev) => ({ ...prev, [key]: value })),
      activeProgram,
      lastPracticeAt,
      practicedToday: lastPracticeAt
        ? new Date(lastPracticeAt).toDateString() === new Date().toDateString()
        : false,
      peerComparison: (period) => {
        const cutoff = Date.now() - periodToMs(period);
        const inPeriod = ratings.filter((r) => r.createdAt.getTime() >= cutoff);
        const selfList = inPeriod.filter((r) => r.raterId === 'u1' && r.subjectId === 'u1');
        const received = inPeriod.filter((r) => r.subjectId === 'u1' && r.raterId !== 'u1');
        const givenList = inPeriod.filter((r) => r.raterId === 'u1' && r.subjectId !== 'u1');
        return {
          self: avgScores(selfList),
          peers: avgScores(received),
          given: avgScores(givenList),
          byDimension: Object.fromEntries(
            karmaDimensions.map((d) => [
              d,
              { self: dimAvg(selfList, d), peers: dimAvg(received, d) },
            ]),
          ) as Record<KarmaDimension, { self: number | null; peers: number | null }>,
        };
      },
      achievementProgress: {
        first_room: { current: roomsCompleted, target: 1 },
        streak_7: { current: practiceStreak, target: 7 },
        course_complete: { current: coursesCompleted, target: 1 },
        feedbacks_10: { current: feedbackSessionsCompleted, target: 10 },
        practice_complete: { current: practicesCompleted, target: 1 },
      },
      endCall: () => {
        const roomKey = currentCallRoom ?? 'room';
        const sessionId = `session-${roomKey}-${Date.now()}`;
        setLastSessionId(sessionId);
        setPendingFeedbackSession(sessionId);
        setPendingFeedbackRoomId(currentCallRoom);
        setActiveCallSessionId(sessionId);
        setCurrentCallRoom(null);
        setRemovedDuringCallIds([]);
        setRoomsCompleted((n) => n + 1);
        award('room_attended', sessionId);
      },
      submitKarma: (subjectId, scores) => {
        const sessionId = pendingFeedbackSession ?? 'session-mock';
        const next: Omit<KarmaRating, 'createdAt'> = {
          raterId: 'u1',
          subjectId,
          roomSessionId: sessionId,
          scores,
        };
        if (isSameRatingBlocked(ratings, next)) {
          return { ok: false, error: 'same_rating_blocked' };
        }
        const merged = [
          ...ratings.filter(
            (r) =>
              !(
                r.raterId === 'u1' &&
                r.subjectId === subjectId &&
                r.roomSessionId === sessionId
              ),
          ),
          { ...next, createdAt: new Date() },
        ];
        setRatings(merged);
        const sessionComplete = isKarmaFeedbackComplete(
          sessionParticipants,
          merged,
          'u1',
          sessionId,
        );
        return { ok: true, sessionComplete };
      },
      submitQuickReflection: (subjectId, quick, opts) => {
        const sessionId = pendingFeedbackSession ?? 'session-mock';
        const scores = mergeDetailScores(quickToScores(quick), opts?.detail);
        const next: Omit<KarmaRating, 'createdAt'> = {
          raterId: CURRENT_USER_ID,
          subjectId,
          roomSessionId: sessionId,
          scores,
        };
        if (isSameRatingBlocked(ratings, next)) {
          return { ok: false, error: 'same_rating_blocked' };
        }
        const reflection: ReflectionRecord = {
          sessionId,
          raterId: CURRENT_USER_ID,
          subjectId,
          quick,
          detail: opts?.detail,
          stayInTouch: opts?.stayInTouch,
          concernNote: opts?.concernNote,
        };
        const mergedReflections = [
          ...reflections.filter(
            (r) =>
              !(
                r.sessionId === sessionId &&
                r.raterId === CURRENT_USER_ID &&
                r.subjectId === subjectId
              ),
          ),
          reflection,
        ];
        setReflections(mergedReflections);
        const mergedRatings = [
          ...ratings.filter(
            (r) =>
              !(
                r.raterId === CURRENT_USER_ID &&
                r.subjectId === subjectId &&
                r.roomSessionId === sessionId
              ),
          ),
          { ...next, createdAt: new Date() },
        ];
        setRatings(mergedRatings);

        if (opts?.stayInTouch && subjectId !== CURRENT_USER_ID) {
          const mine: StayInTouchOpt = {
            sessionId,
            fromUserId: CURRENT_USER_ID,
            toUserId: subjectId,
          };
          // Demo: peers (including Sam / u4) auto-opt back so a connection forms
          const peerBack: StayInTouchOpt = {
            sessionId,
            fromUserId: subjectId,
            toUserId: CURRENT_USER_ID,
          };
          setStayInTouchOpts((prev) => {
            const without = prev.filter(
              (o) =>
                !(
                  o.sessionId === sessionId &&
                  ((o.fromUserId === CURRENT_USER_ID && o.toUserId === subjectId) ||
                    (o.fromUserId === subjectId && o.toUserId === CURRENT_USER_ID))
                ),
            );
            return [...without, mine, peerBack];
          });
          const gate = canChat({
            sharedSessionIds: [sessionId],
            aOptedIn: true,
            bOptedIn: true,
            aBlockedB: blockedUserIds.includes(subjectId),
            bBlockedA: blockedUserIds.includes(CURRENT_USER_ID),
            unmatched: unmatchedPairs.includes(pairKey(CURRENT_USER_ID, subjectId)),
          });
          if (gate.ok) {
            setConnections((conns) => {
              const exists = conns.some(
                (c) =>
                  c.userIds.includes(CURRENT_USER_ID) && c.userIds.includes(subjectId),
              );
              if (exists) return conns;
              const connection: Connection = {
                id: `conn-${CURRENT_USER_ID}-${subjectId}-${Date.now()}`,
                userIds: [CURRENT_USER_ID, subjectId],
                sharedSessionId: sessionId,
                createdAt: new Date().toISOString(),
              };
              return [...conns, connection];
            });
            setUnmatchedPairs((prevPairs) =>
              prevPairs.filter((k) => k !== pairKey(CURRENT_USER_ID, subjectId)),
            );
          }
        }

        if (quick === 'concern' && subjectId !== CURRENT_USER_ID) {
          fileReport({
            subjectId,
            sessionId,
            source: 'reflection',
            note: opts?.concernNote,
          });
        }

        const sessionComplete =
          isReflectionComplete({
            sessionId,
            raterId: CURRENT_USER_ID,
            participantIds: sessionParticipants,
            reflections: mergedReflections,
          }) ||
          isKarmaFeedbackComplete(sessionParticipants, mergedRatings, CURRENT_USER_ID, sessionId);
        return { ok: true, sessionComplete };
      },
      karmaCompleteForSession: (sessionId) =>
        isKarmaFeedbackComplete(sessionParticipants, ratings, 'u1', sessionId) ||
        isReflectionComplete({
          sessionId,
          raterId: CURRENT_USER_ID,
          participantIds: sessionParticipants,
          reflections,
        }),
      clearPendingKarma: () => {
        setPendingFeedbackSession(null);
        setPendingFeedbackRoomId(null);
      },
      // Caller (feedback screen) only invokes after sessionComplete from the last submit.
      // Do not re-check React state here — the last reflection is still flushing.
      finishFeedbackIfComplete: () => {
        if (!pendingFeedbackSession) return;
        completeFeedbackSession(pendingFeedbackSession);
      },
      finishReflectionIfComplete: () => {
        if (!pendingFeedbackSession) return;
        completeFeedbackSession(pendingFeedbackSession);
      },
      sendChatMessage: (connectionId, body) => {
        const trimmed = body.trim();
        if (!trimmed) return;
        const msg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          connectionId,
          fromUserId: CURRENT_USER_ID,
          body: trimmed,
          createdAt: new Date().toISOString(),
        };
        setChatMessages((prev) => [...prev, msg]);
      },
      blockUser: (userId) => {
        setBlockedUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
        setConnections((prev) =>
          prev.filter(
            (c) => !(c.userIds.includes(CURRENT_USER_ID) && c.userIds.includes(userId)),
          ),
        );
        setStayInTouchOpts((prev) =>
          prev.filter(
            (o) =>
              !(
                (o.fromUserId === CURRENT_USER_ID && o.toUserId === userId) ||
                (o.fromUserId === userId && o.toUserId === CURRENT_USER_ID)
              ),
          ),
        );
      },
      unmatchConnection: (connectionId) => {
        const conn = connections.find((c) => c.id === connectionId);
        if (!conn) return;
        const peerId = conn.userIds.find((id) => id !== CURRENT_USER_ID) ?? conn.userIds[1];
        setUnmatchedPairs((prev) => {
          const key = pairKey(CURRENT_USER_ID, peerId);
          return prev.includes(key) ? prev : [...prev, key];
        });
        setConnections((prev) => prev.filter((c) => c.id !== connectionId));
        setChatMessages((prev) => prev.filter((m) => m.connectionId !== connectionId));
        setStayInTouchOpts((prev) =>
          prev.filter(
            (o) =>
              !(
                (o.fromUserId === CURRENT_USER_ID && o.toUserId === peerId) ||
                (o.fromUserId === peerId && o.toUserId === CURRENT_USER_ID)
              ),
          ),
        );
      },
      getConnectionWith: (userId) =>
        connections.find(
          (c) => c.userIds.includes(CURRENT_USER_ID) && c.userIds.includes(userId),
        ),
      canMessageUser: (userId) => {
        if (userId === CURRENT_USER_ID) return false;
        if (blockedUserIds.includes(userId)) return false;
        const shared = stayInTouchOpts
          .filter(
            (o) =>
              (o.fromUserId === CURRENT_USER_ID && o.toUserId === userId) ||
              (o.fromUserId === userId && o.toUserId === CURRENT_USER_ID),
          )
          .map((o) => o.sessionId);
        const sharedSessionIds = Array.from(new Set(shared));
        const aOptedIn = stayInTouchOpts.some(
          (o) => o.fromUserId === CURRENT_USER_ID && o.toUserId === userId,
        );
        const bOptedIn = stayInTouchOpts.some(
          (o) => o.fromUserId === userId && o.toUserId === CURRENT_USER_ID,
        );
        return canChat({
          sharedSessionIds,
          aOptedIn,
          bOptedIn,
          aBlockedB: blockedUserIds.includes(userId),
          bBlockedA: blockedUserIds.includes(CURRENT_USER_ID),
          unmatched: unmatchedPairs.includes(pairKey(CURRENT_USER_ID, userId)),
        }).ok;
      },
      analysis: compareSelfVsOthers(ratings, 'u1', '7d'),
      toggleLike: (postId) =>
        setLikedPosts((prev) => {
          const n = new Set(prev);
          if (n.has(postId)) n.delete(postId);
          else n.add(postId);
          return n;
        }),
      toggleSave: (postId) =>
        setSavedPosts((prev) => {
          const n = new Set(prev);
          if (n.has(postId)) n.delete(postId);
          else n.add(postId);
          return n;
        }),
      addRoom: (room) => {
        const id = room.id ?? `r-${Date.now()}`;
        const created = { ...room, id, hostId: CURRENT_USER_ID };
        setRooms((prev) => [created, ...prev]);
        void coreApi.createRoom({ hostId: CURRENT_USER_ID, title: room.title, description: (room as any).description, category: (room as any).category });
        setCreatedRooms((prev) => [created, ...prev]);
        return id;
      },
      addMockRoom: (room) => {
        const id = room.id ?? `r-${Date.now()}`;
        setRooms((prev) => [{ ...room, id, hostId: CURRENT_USER_ID }, ...prev]);
      },
      addFeedPost: (body, opts) => {
        const id = `f-${Date.now()}`;
        const post: FeedPost = {
          id,
          type: opts?.type ?? 'text',
          author: displayName,
          authorId: CURRENT_USER_ID,
          body,
          likes: 0,
          saves: 0,
          comments: 0,
          pollOptions: opts?.pollOptions,
          mood: opts?.mood, topic: opts?.topic, photoUri: opts?.photoUri,
          voiceUri: opts?.voiceUri, voiceDurationSec: opts?.voiceDurationSec,
          coverVariant: opts?.type === 'image' ? 'dawn' : undefined,
          postedAt: new Date().toISOString(),
        };
        setFeeds((prev) => [post, ...prev]);
        void coreApi.createPost({ authorId: CURRENT_USER_ID, type: opts?.voiceUri ? 'voice' : post.type, body, mood: opts?.mood, topic: opts?.topic, mediaUrl: opts?.photoUri, voiceDurationSec: opts?.voiceDurationSec, pollOptions: opts?.pollOptions });
        return id;
      },
      addMockFeedPost: (body) => {
        const post: FeedPost = {
          id: `f-${Date.now()}`,
          type: 'text',
          author: displayName,
          body,
          likes: 0,
          saves: 0,
          comments: 0,
        };
        setFeeds((prev) => [post, ...prev]);
      },
      reportedPostIds,
      reportPost: (postId) => setReportedPostIds((prev) => (prev.includes(postId) ? prev : [...prev, postId])),
      deleteOwnPost: (postId) => setFeeds((prev) => prev.filter((x) => !(x.id === postId && x.authorId === CURRENT_USER_ID))),
      startCall: (roomId, asHost) => {
        seatCall(roomId, asHost);
      },
      refresh: async () => {
        setLoading(true);
        try {
          const base = process.env.EXPO_PUBLIC_API_URL;
          if (base) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 8000);
            try {
              const r = await fetch(`${base}/health`, { signal: ctrl.signal });
              if (!r.ok) throw new Error(String(r.status));
            } finally { clearTimeout(timer); }
          } else {
            await new Promise((r) => setTimeout(r, 600));
          }
          setFetchError(null);
        } catch {
          setFetchError('Could not reach iSangha. Your rooms and practice on this device still work.');
        } finally {
          setLoading(false);
        }
      },
      todaysPractice,
      completePracticeDay: (dayId, programId) => {
        if (completedPracticeDays.has(dayId)) return;
        setCompletedPracticeDays((prev) => new Set(prev).add(dayId));
        const today = new Date().toDateString();
        if (!lastPracticeAt || new Date(lastPracticeAt).toDateString() !== today) {
          setPracticeStreak((s) => s + 1);
        }
        setLastPracticeAt(new Date().toISOString());
        award('practice_day', dayId);
        const program = seedPracticePrograms.find((p) => p.id === programId);
        setActiveProgram(program ?? seedPracticePrograms[0]);
        if (program && program.days.every((d) => completedPracticeDays.has(d.id) || d.id === dayId)) {
          setCelebration({
            visible: true,
            title: 'Path complete',
            subtitle: `You finished ${program.title}.`,
          });
        }
      },
      completeLesson: (lessonId) => {
        const next = new Set(completedLessons).add(lessonId);
        setCompletedLessons(next);
        award('lesson_complete', lessonId);
        const course = seedCourses.find((c) => c.lessons.some((l) => l.id === lessonId));
        if (course && course.lessons.every((l) => next.has(l.id))) {
          setCelebration({
            visible: true,
            title: 'Course complete',
            subtitle: `You finished ${course.title}.`,
          });
        }
      },
      karmaBalance,
      achievementScore,
      earnedBadges,
      recordSos: (type, sessionId) => {
        void type;
        void sessionId;
      },
      dismissCelebration: () => setCelebration((c) => ({ ...c, visible: false })),
      practiceProgress: (programId) => {
        const p = seedPracticePrograms.find((x) => x.id === programId);
        if (!p) return 0;
        const done = p.days.filter((d) => completedPracticeDays.has(d.id)).length;
        return done / p.days.length;
      },
      courseProgress: (courseId) => {
        const c = seedCourses.find((x) => x.id === courseId);
        if (!c) return 0;
        const done = c.lessons.filter((l) => completedLessons.has(l.id)).length;
        return done / c.lessons.length;
      },
      strikes,
      reports,
      reviewSignals,
      activeWarning,
      peerSafetyNotice,
      safetyMutedUserIds,
      roomBanUntil,
      removedMemberNotice,
      fileReport,
      addStrike,
      simulateAiModeratorStrike,
      clearActiveWarning,
      dismissRemovedNotice,
      moodCheckIns,
      coachMessages,
      coachMemory,
      logMood,
      sendCoachMessage,
      deleteCoachMemory,
      forgetAllCoachMemory,
      demoSosForceAnswer,
      setDemoSosForceAnswer,
      loadRiyaDemo,
      jumpToPostCallDemo,
      fireDemoWarning,
    }),
    [
      hydrated,
      displayName,
      onboardingDone,
      soulSyncAnswers,
      soulSyncPercent,
      soulSyncBlocked,
      coreSyncAnswers,
      roomMatches,
      matchForRoom,
      rooms,
      feeds,
      loading,
      fetchError,
      lastSessionId,
      sessionParticipants,
      liveCallParticipantIds,
      pendingFeedbackSession,
      pendingFeedbackRoomId,
      activeCallSessionId,
      ratings,
      reflections,
      connections,
      chatMessages,
      stayInTouchOpts,
      blockedUserIds,
      unmatchedPairs,
      likedPosts,
      savedPosts,
      currentCallRoom,
      removedFromSessions,
      completedPracticeDays,
      completedLessons,
      practiceStreak,
      karmaLedger,
      roomsCompleted,
      feedbackSessionsCompleted,
      celebration,
      useDemoDataset,
      logout,
      resetJourney,
      applyDemoDataset,
      completeFeedbackSession,
      todaysPractice,
      karmaBalance,
      achievementScore,
      earnedBadges,
      seatCall,
      coursesCompleted,
      practicesCompleted,
      roomReminders,
      practitionerReminders,
      isSupporter,
      comments,
      reportedPostIds,
      pollVotes,
      bio,
      memberSince,
      verificationStatus,
      notificationPrefs,
      activeProgram,
      lastPracticeAt,
      createdRooms,
      strikes,
      reports,
      reviewSignals,
      activeWarning,
      peerSafetyNotice,
      safetyMutedUserIds,
      roomBanUntil,
      removedMemberNotice,
      fileReport,
      addStrike,
      simulateAiModeratorStrike,
      clearActiveWarning,
      dismissRemovedNotice,
      removeParticipant,
      moodCheckIns,
      coachMessages,
      coachMemory,
      logMood,
      sendCoachMessage,
      deleteCoachMemory,
      forgetAllCoachMemory,
      demoSosForceAnswer,
      loadRiyaDemo,
      jumpToPostCallDemo,
      fireDemoWarning,
    ],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const api = {
      fireDemoWarning,
      loadRiyaDemo,
      jumpToPostCallDemo,
      setDemoSosForceAnswer,
      resetJourney,
    };
    (window as unknown as { __isanghaDemo?: typeof api }).__isanghaDemo = api;
    return () => {
      delete (window as unknown as { __isanghaDemo?: typeof api }).__isanghaDemo;
    };
  }, [fireDemoWarning, loadRiyaDemo, jumpToPostCallDemo, setDemoSosForceAnswer, resetJourney]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside provider');
  return ctx;
}

export { karmaDimensionLabels, emptyKarma, seedUsers, CURRENT_USER_ID };
export type { KarmaDimension };