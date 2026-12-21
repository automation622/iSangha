/**
 * AI coach seam.
 *
 * Typed interface + deterministic mock implementation. Swap `mockAiCoach`
 * for a real API client later without touching screens: every method is
 * async, takes plain context, and returns plain data. The mock never
 * diagnoses, never invents medical claims, and routes crisis language to
 * safety resources instead of counselling.
 */

export type MoodValue = 'low' | 'okay' | 'good';

export interface CoachContext {
  displayName: string;
  mood: MoodValue | null;
  practiceStreak: number;
  completedPracticeDays: number;
  completedLessons: number;
  karmaBalance: number;
  /** Recent coach/user messages, oldest first. */
  recentMessages: { role: 'user' | 'coach'; body: string }[];
}

export interface CoachMemoryItem {
  id: string;
  label: string;
  detail: string;
}

export interface DailyPractice {
  id: string;
  title: string;
  minutes: number;
  kind: 'breathing' | 'meditation' | 'sleep' | 'reflection';
  guidance: string;
  route: string;
}

export interface ReflectionInsight {
  headline: string;
  body: string;
  /** Gentle next step, never a diagnosis. */
  nextStep: string;
}

export interface LiveSummary {
  headline: string;
  keyTeaching: string;
  followUpPractice: DailyPractice;
}

export interface AiCoach {
  memory(ctx: CoachContext): Promise<CoachMemoryItem[]>;
  dailyPractice(ctx: CoachContext): Promise<DailyPractice>;
  reflectionInsight(ctx: CoachContext): Promise<ReflectionInsight>;
  liveSummary(input: { roomTitle: string; minutes: number }): Promise<LiveSummary>;
  reply(ctx: CoachContext, message: string): Promise<{ body: string; crisis: boolean }>;
}

const CRISIS = /\b(suicid|kill myself|end my life|self.?harm|hurt myself)\b/i;

function practiceFor(ctx: CoachContext): DailyPractice {
  if (ctx.mood === 'low') {
    return {
      id: 'daily-breath-446',
      title: 'Two-minute calm',
      minutes: 2,
      kind: 'breathing',
      guidance: 'Inhale 4, hold 4, exhale 6. Longer out than in.',
      route: '/breathing',
    };
  }
  const hour = new Date().getHours();
  if (hour >= 20 || hour < 5) {
    return {
      id: 'daily-sleep-release',
      title: 'Release the day',
      minutes: 12,
      kind: 'sleep',
      guidance: 'Let each exhale put one thing down.',
      route: '/sleep',
    };
  }
  return {
    id: 'daily-sunrise-sit',
    title: ctx.practiceStreak > 0 ? 'Keep the thread' : 'Begin gently',
    minutes: 10,
    kind: 'meditation',
    guidance: 'Follow the breath. Return kindly when the mind wanders.',
    route: '/player?title=Morning%20sitting&minutes=10&kind=meditation',
  };
}

export const mockAiCoach: AiCoach = {
  async memory(ctx) {
    const items: CoachMemoryItem[] = [];
    if (ctx.mood) items.push({ id: 'mood', label: "Today's mood", detail: ctx.mood });
    items.push({
      id: 'streak',
      label: 'Practice rhythm',
      detail:
        ctx.practiceStreak > 0
          ? `${ctx.practiceStreak}-day streak, ${ctx.completedPracticeDays} sessions total`
          : 'No streak yet — beginnings count',
    });
    if (ctx.completedLessons > 0) {
      items.push({ id: 'lessons', label: 'Learning', detail: `${ctx.completedLessons} lessons complete` });
    }
    items.push({ id: 'karma', label: 'Karma', detail: `${ctx.karmaBalance} points given and received` });
    return items;
  },

  async dailyPractice(ctx) {
    return practiceFor(ctx);
  },

  async reflectionInsight(ctx) {
    if (ctx.mood === 'low') {
      return {
        headline: 'A heavy day is still a day you showed up',
        body: 'Low mood plus any practice at all is the practice working, not failing.',
        nextStep: 'Two minutes of slow exhale, then rest without fixing anything.',
      };
    }
    if (ctx.practiceStreak >= 3) {
      return {
        headline: 'Consistency is becoming identity',
        body: `${ctx.practiceStreak} days in a row. The sangha notices steadiness more than intensity.`,
        nextStep: 'Offer one kind reply in a room today.',
      };
    }
    return {
      headline: 'Small sits, honestly done',
      body: 'You do not need a perfect session. You need a real one.',
      nextStep: 'Sit for two minutes before the next screen.',
    };
  },

  async liveSummary({ roomTitle, minutes }) {
    return {
      headline: `${roomTitle} · ${minutes} min together`,
      keyTeaching: 'Presence is the practice; everything else is commentary.',
      followUpPractice: {
        id: 'live-follow-up',
        title: 'Carry it with you',
        minutes: 5,
        kind: 'reflection',
        guidance: 'Write one sentence you want to remember tomorrow.',
        route: '/karma/feedback',
      },
    };
  },

  async reply(ctx, message) {
    if (CRISIS.test(message)) {
      return {
        crisis: true,
        body: 'I am really glad you told me. Please reach out to crisis support now — you deserve a person, not just an app.',
      };
    }
    const practice = practiceFor(ctx);
    return {
      crisis: false,
      body: `I hear you, ${ctx.displayName.split(' ')[0]}. Shall we begin with ${practice.title.toLowerCase()} — ${practice.minutes} minutes, together?`,
    };
  },
};

/** Active implementation. Replace with API client when backend lands. */
export const aiCoach: AiCoach = mockAiCoach;
