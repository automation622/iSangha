import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { aiService, type MatchRecommendation, type MoodLevel } from './aiClient';
import { guardUserText } from './guardedText';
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

type Celebration = { visible: boolean; title: string; subtitle?: string };

type AppContextValue = {
  userId: string;
  displayName: string;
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
  completeOnboarding: () => void;
  answerSoulSync: (q: string, v: string) => void;
  soulSyncPercent: number;
  soulSyncBlocked: boolean;
  joinRoom: (roomId: string) => { ok: boolean; reason?: string };
  startMockCall: (roomId: string, asHost: boolean) => void;
  endCall: () => void;
  submitKarma: (subjectId: string, scores: KarmaScores) => { ok: boolean; error?: string };
  karmaCompleteForSession: (sessionId: string) => boolean;
  clearPendingKarma: () => void;
  finishFeedbackIfComplete: () => void;
  analysis: ReturnType<typeof compareSelfVsOthers>;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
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
  moodToday: MoodLevel | null;
  moodNote: string;
  setMood: (m: MoodLevel) => void;
  setMoodNote: (note: string) => void;
  roomMatches: MatchRecommendation[];
  reflectionTips: string[];
  karmaDigest: string;
  sosVisible: boolean;
  openSos: () => void;
  closeSos: () => void;
  rankedFeeds: FeedPost[];
  publishFeed: (body: string) => { ok: boolean; held?: boolean };
  feedbackCoachNudge: string | null;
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

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [soulSyncAnswers, setSoulSyncAnswers] = useState<Record<string, string>>({});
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
  const [practiceStreak, setPracticeStreak] = useState(2);
  const [karmaLedger, setKarmaLedger] = useState<KarmaLedgerEntry[]>([]);
  const [roomsCompleted, setRoomsCompleted] = useState(0);
  const [feedbackSessionsCompleted, setFeedbackSessionsCompleted] = useState(0);
  const [loading, setLoading] = useState(false);
  const [celebration, setCelebration] = useState<Celebration>({ visible: false, title: '' });
  const [moodToday, setMoodToday] = useState<MoodLevel | null>(null);
  const [moodNote, setMoodNoteState] = useState('');
  const [roomMatches, setRoomMatches] = useState<MatchRecommendation[]>([]);
  const [reflectionTips, setReflectionTips] = useState<string[]>([]);
  const [karmaDigest, setKarmaDigest] = useState('');
  const [sosVisible, setSosVisible] = useState(false);
  const [localFeeds, setLocalFeeds] = useState<FeedPost[]>(seedFeeds);
  const [feedbackCoachNudge, setFeedbackCoachNudge] = useState<string | null>(null);

  const soulSyncPercent = soulSyncCompletionPercent(Object.keys(soulSyncAnswers).length, soulSyncQuestions.length);
  const soulSyncBlocked = isSoulSyncBlocker(Object.keys(soulSyncAnswers).length, 3);

  const openSos = () => setSosVisible(true);
  const closeSos = () => setSosVisible(false);

  const feedTopics = useMemo(
    () => Object.values(soulSyncAnswers).filter(Boolean),
    [soulSyncAnswers],
  );

  const rankedFeeds = useMemo(() => {
    return [...localFeeds].sort((a, b) => {
      const sa = aiService.feedRankScore(a.body ?? '', feedTopics);
      const sb = aiService.feedRankScore(b.body ?? '', feedTopics);
      return sb - sa;
    });
  }, [localFeeds, feedTopics]);

  useEffect(() => {
    void (async () => {
      if (soulSyncPercent < 60) {
        setRoomMatches([]);
        return;
      }
      const result = await aiService.matchRooms({
        answers: soulSyncAnswers,
        profileCompletePercent: soulSyncPercent,
        rooms: seedRooms.map((r) => ({ id: r.id, title: r.title, category: r.category })),
      });
      setRoomMatches(result.recommendations);
    })();
  }, [soulSyncAnswers, soulSyncPercent]);

  useEffect(() => {
    const stats = compareSelfVsOthers(ratings, 'u1', '7d');
    void (async () => {
      const tips = await aiService.karmaReflection({
        selfAvg: stats.selfAverage as Record<string, number>,
        peersAvg: stats.othersAverage as Record<string, number>,
      });
      setReflectionTips(tips);
      setKarmaDigest(
        `Over 7 days, your self-ratings and peer ratings are closest on effort and awareness. ${tips[0] ?? ''}`,
      );
    })();
  }, [ratings]);

  const setMoodNote = (note: string) => {
    setMoodNoteState(note);
    if (note.length > 8) guardUserText(note, openSos);
  };

  const publishFeed = (body: string) => {
    const mod = aiService.runGuardrails(body);
    if (mod.crisisDetected) {
      openSos();
      return { ok: false };
    }
    if (!mod.allowed || mod.holdForReview) {
      return { ok: false, held: true };
    }
    setLocalFeeds((prev) => [
      {
        id: `local-${Date.now()}`,
        author: seedUsers[0].name,
        body,
        type: 'text',
        likes: 0,
        saves: 0,
        comments: 0,
      },
      ...prev,
    ]);
    return { ok: true };
  };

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

  const value = useMemo<AppContextValue>(
    () => ({
      userId: 'u1',
      displayName: seedUsers[0].name,
      onboardingDone,
      soulSyncAnswers,
      rooms: seedRooms,
      feeds: rankedFeeds,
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
      completeOnboarding: () => setOnboardingDone(true),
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
        const vals = Object.values(scores);
        const allSame = vals.every((v) => v === vals[0]);
        const uniform = new Set(vals).size <= 2;
        setFeedbackCoachNudge(aiService.feedbackCoach(uniform, allSame));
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
        setRatings((prev) => [
          ...prev.filter(
            (r) =>
              !(
                r.raterId === 'u1' &&
                r.subjectId === subjectId &&
                r.roomSessionId === sessionId
              ),
          ),
          { ...next, createdAt: new Date() },
        ]);
        return { ok: true };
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
      moodToday,
      moodNote,
      setMood: setMoodToday,
      setMoodNote,
      roomMatches,
      reflectionTips,
      karmaDigest,
      sosVisible,
      openSos,
      closeSos,
      rankedFeeds,
      publishFeed,
      feedbackCoachNudge,
    }),
    [
      onboardingDone,
      soulSyncAnswers,
      soulSyncPercent,
      soulSyncBlocked,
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
      todaysPractice,
      karmaBalance,
      achievementScore,
      earnedBadges,
      moodToday,
      moodNote,
      roomMatches,
      reflectionTips,
      karmaDigest,
      sosVisible,
      localFeeds,
      feedTopics,
      rankedFeeds,
      feedbackCoachNudge,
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