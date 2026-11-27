import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  achievementScoreFromPeerRatings,
  canJoinRoom,
  compareSelfVsOthers,
  evaluateAchievements,
  isKarmaFeedbackComplete,
  isSameRatingBlocked,
  isSoulSyncBlocker,
  KARMA_POINT_VALUES,
  ledgerBalance,
  soulSyncCompletionPercent,
  type AchievementId,
  type KarmaLedgerEntry,
  type KarmaPointReason,
  type KarmaRating,
  type KarmaScores,
} from '@isangha/shared';
import { karmaDimensionLabels, type KarmaDimension } from '@isangha/design-tokens';
import { seedCourses, seedPracticePrograms, type Course, type PracticeProgram } from './content';
import {
  seedFeeds,
  seedRooms,
  seedUsers,
  soulSyncQuestions,
  emptyKarma,
  type FeedPost,
  type Room,
} from './seed';
import {
  buildDemoKarmaLedger,
  buildDemoRatings,
  DEMO_COMPLETED_LESSONS,
  DEMO_COMPLETED_PRACTICE_DAYS,
  DEMO_PRACTICE_STREAK,
} from './demoSeed';
import { clearMockSession, loadMockSession, saveMockSession } from './mockSession';

type Celebration = { visible: boolean; title: string; subtitle?: string };

type AppContextValue = {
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
  lastSessionId: string | null;
  sessionParticipants: string[];
  pendingFeedbackSession: string | null;
  activeCallSessionId: string | null;
  ratings: KarmaRating[];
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
  joinRoom: (roomId: string) => { ok: boolean; reason?: string };
  startMockCall: (roomId: string, asHost: boolean) => void;
  endCall: () => void;
  submitKarma: (subjectId: string, scores: KarmaScores) => {
    ok: boolean;
    error?: string;
    sessionComplete?: boolean;
  };
  karmaCompleteForSession: (sessionId: string) => boolean;
  clearPendingKarma: () => void;
  finishFeedbackIfComplete: () => void;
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
  recordSos: (type: string, sessionId?: string) => void;
  dismissCelebration: () => void;
  practiceProgress: (programId: string) => number;
  courseProgress: (courseId: string) => number;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [useDemoDataset, setUseDemoDataset] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [soulSyncAnswers, setSoulSyncAnswers] = useState<Record<string, string>>({});
  const [displayName, setDisplayName] = useState(seedUsers[0].name);
  const [rooms, setRooms] = useState<Room[]>(seedRooms);
  const [feeds, setFeeds] = useState<FeedPost[]>(seedFeeds);
  const [lastSessionId, setLastSessionId] = useState<string | null>(null);
  const [sessionParticipants] = useState<string[]>(['u2', 'u3']);
  const [pendingFeedbackSession, setPendingFeedbackSession] = useState<string | null>(null);
  const [activeCallSessionId, setActiveCallSessionId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<KarmaRating[]>([]);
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
  const [celebration, setCelebration] = useState<Celebration>({ visible: false, title: '' });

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
    void loadMockSession().then((session) => {
      setOnboardingDone(session.onboardingDone);
      setSoulSyncAnswers(session.soulSyncAnswers);
      if (session.useDemoDataset) applyDemoDataset();
      setUseDemoDataset(session.useDemoDataset);
      setHydrated(true);
    });
  }, [applyDemoDataset]);

  useEffect(() => {
    if (!hydrated) return;
    void saveMockSession({ onboardingDone, soulSyncAnswers, useDemoDataset });
  }, [hydrated, onboardingDone, soulSyncAnswers, useDemoDataset]);

  const soulSyncPercent = soulSyncCompletionPercent(
    Object.keys(soulSyncAnswers).length,
    soulSyncQuestions.length,
  );
  const soulSyncBlocked = isSoulSyncBlocker(Object.keys(soulSyncAnswers).length, 3);

  const award = (reason: KarmaPointReason, referenceId?: string) => {
    setKarmaLedger((prev) => [...prev, makeLedger('u1', reason, referenceId)]);
  };

  const todaysPractice = useMemo(() => {
    const program = seedPracticePrograms[0];
    const next = program.days.find((d) => !completedPracticeDays.has(d.id)) ?? program.days[0];
    return { program, day: next };
  }, [completedPracticeDays]);

  const karmaBalance = ledgerBalance(karmaLedger);
  const achievementScore = achievementScoreFromPeerRatings(ratings, 'u1', '7d');
  const earnedBadges = evaluateAchievements({
    roomsCompleted,
    practiceStreak,
    coursesCompleted: seedCourses.filter((c) =>
      c.lessons.every((l) => completedLessons.has(l.id)),
    ).length,
    feedbackSessionsCompleted,
    practicesCompleted: seedPracticePrograms.filter((p) =>
      p.days.every((d) => completedPracticeDays.has(d.id)),
    ).length,
  });

  const resetJourney = useCallback(async () => {
    const fresh = freshProgressState();
    setOnboardingDone(false);
    setSoulSyncAnswers({});
    setUseDemoDataset(false);
    setRatings(fresh.ratings);
    setCompletedPracticeDays(fresh.completedPracticeDays);
    setCompletedLessons(fresh.completedLessons);
    setPracticeStreak(fresh.practiceStreak);
    setKarmaLedger(fresh.karmaLedger);
    setRoomsCompleted(fresh.roomsCompleted);
    setFeedbackSessionsCompleted(fresh.feedbackSessionsCompleted);
    setPendingFeedbackSession(null);
    setLikedPosts(new Set());
    setSavedPosts(new Set());
    setRooms(seedRooms);
    setFeeds(seedFeeds);
    await clearMockSession();
  }, []);

  const logout = useCallback(async () => {
    await resetJourney();
  }, [resetJourney]);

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
      lastSessionId,
      sessionParticipants,
      pendingFeedbackSession,
      activeCallSessionId,
      ratings,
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
      joinRoom: (roomId) => {
        if (soulSyncBlocked) return { ok: false, reason: 'soul_sync' };
        if (pendingFeedbackSession) {
          const complete = isKarmaFeedbackComplete(
            sessionParticipants,
            ratings,
            'u1',
            pendingFeedbackSession,
          );
          if (!complete) return { ok: false, reason: 'karma' };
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
        setCurrentCallRoom(roomId);
        const sid = `session-${roomId}`;
        setActiveCallSessionId(sid);
        void asHost;
      },
      endCall: () => {
        const sessionId = `session-${currentCallRoom ?? 'mock'}`;
        setLastSessionId(sessionId);
        setPendingFeedbackSession(sessionId);
        setActiveCallSessionId(sessionId);
        setCurrentCallRoom(null);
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
      karmaCompleteForSession: (sessionId) =>
        isKarmaFeedbackComplete(sessionParticipants, ratings, 'u1', sessionId),
      clearPendingKarma: () => setPendingFeedbackSession(null),
      finishFeedbackIfComplete: () => {
        if (!pendingFeedbackSession) return;
        if (!isKarmaFeedbackComplete(sessionParticipants, ratings, 'u1', pendingFeedbackSession)) {
          return;
        }
        award('feedback_complete', pendingFeedbackSession);
        setFeedbackSessionsCompleted((n) => n + 1);
        setCelebration({
          visible: true,
          title: '+25 Karma',
          subtitle: 'Thank you for thoughtful feedback',
        });
        setPendingFeedbackSession(null);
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
      addMockRoom: (room) => {
        const id = room.id ?? `r-${Date.now()}`;
        setRooms((prev) => [{ ...room, id, hostId: 'u1' }, ...prev]);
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
      refresh: async () => {
        setLoading(true);
        await new Promise((r) => setTimeout(r, 600));
        setLoading(false);
      },
      todaysPractice,
      completePracticeDay: (dayId, programId) => {
        setCompletedPracticeDays((prev) => new Set(prev).add(dayId));
        setPracticeStreak((s) => s + 1);
        award('practice_day', dayId);
        const program = seedPracticePrograms.find((p) => p.id === programId);
        if (program && program.days.every((d) => completedPracticeDays.has(d.id) || d.id === dayId)) {
          setCelebration({ visible: true, title: 'Practice complete', subtitle: program.title });
        }
      },
      completeLesson: (lessonId) => {
        setCompletedLessons((prev) => new Set(prev).add(lessonId));
        award('lesson_complete', lessonId);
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
    }),
    [
      hydrated,
      displayName,
      onboardingDone,
      soulSyncAnswers,
      soulSyncPercent,
      soulSyncBlocked,
      rooms,
      feeds,
      loading,
      lastSessionId,
      sessionParticipants,
      pendingFeedbackSession,
      activeCallSessionId,
      ratings,
      likedPosts,
      savedPosts,
      currentCallRoom,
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
      todaysPractice,
      karmaBalance,
      achievementScore,
      earnedBadges,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp outside provider');
  return ctx;
}

export { karmaDimensionLabels, emptyKarma, seedUsers };
export type { KarmaDimension };