import { cosineSimilarity } from './math';
import {
  AI_DISCLAIMER,
  moderateUserText,
  stripMedicalClaims,
} from './guardrails';
import type {
  AiAdapter,
  GuideMessage,
  MatchRecommendation,
  MoodLevel,
} from './types';
import { SOUL_SYNC_MATCH_GATE } from './types';

export type AiServiceConfig = {
  adapter: AiAdapter;
};

export class AiService {
  constructor(private readonly config: AiServiceConfig) {}

  runGuardrails(text: string) {
    return moderateUserText(text);
  }

  async matchRooms(input: {
    answers: Record<string, string>;
    rooms: { id: string; title: string; category: string }[];
    profileCompletePercent: number;
  }): Promise<{ gated: boolean; recommendations: MatchRecommendation[] }> {
    if (input.profileCompletePercent < SOUL_SYNC_MATCH_GATE) {
      return { gated: true, recommendations: [] };
    }
    const profileText = Object.values(input.answers).join(' ');
    const [profileVec, ...roomVecs] = await this.config.adapter.embed([
      profileText,
      ...input.rooms.map((r) => `${r.title} ${r.category}`),
    ]);
    const recommendations = input.rooms.map((room, i) => {
      const sim = cosineSimilarity(profileVec, roomVecs[i]);
      const compatibilityPercent = Math.round(((sim + 1) / 2) * 100);
      return {
        roomId: room.id,
        title: room.title,
        compatibilityPercent,
        explanation: `Aligns with your focus on ${Object.values(input.answers)[0] ?? 'community'} and ${room.category} topics.`,
      };
    });
    recommendations.sort((a, b) => b.compatibilityPercent - a.compatibilityPercent);
    return { gated: false, recommendations };
  }

  async guideChat(input: {
    messages: GuideMessage[];
    mood?: MoodLevel;
    karmaSummary?: string;
  }): Promise<string> {
    const system = `You are a warm sangha guide for iSangha. Suggest rooms, practices, or courses. ${AI_DISCLAIMER}`;
    const user = JSON.stringify({
      mood: input.mood,
      karmaSummary: input.karmaSummary,
      lastMessage: input.messages.at(-1)?.content,
    });
    const reply = await this.config.adapter.chat(system, user);
    return stripMedicalClaims(reply);
  }

  async karmaReflection(input: {
    selfAvg: Record<string, number>;
    peersAvg: Record<string, number>;
  }): Promise<string[]> {
    const deltas = Object.keys(input.selfAvg).map((k) => ({
      k,
      d: (input.selfAvg[k] ?? 0) - (input.peersAvg[k] ?? 0),
    }));
    const high = deltas.filter((x) => x.d > 0.5).map((x) => x.k);
    const low = deltas.filter((x) => x.d < -0.5).map((x) => x.k);
    const tips: string[] = [];
    if (high.length)
      tips.push(`You rated yourself kindly on ${high.join(', ')} — notice what supported that.`);
    if (low.length)
      tips.push(`Peers saw more strength in ${low.join(', ')} than you credited yourself — carry that forward.`);
    tips.push('Pick one intention for your next room, not a verdict on yourself.');
    return tips.slice(0, 3).map(stripMedicalClaims);
  }

  feedbackCoach(ratingsUniform: boolean, allSame: boolean): string | null {
    if (allSame) return 'Try varying scores — each person shows up differently.';
    if (ratingsUniform) return 'Add a quick note in your mind for who listened most — it helps honest ratings.';
    return null;
  }

  async feedComposeSuggest(topic: string): Promise<string> {
    const mod = moderateUserText(topic);
    if (!mod.allowed) return 'Consider rephrasing with care for the community.';
    return stripMedicalClaims(
      await this.config.adapter.chat(
        `Suggest one short, kind feed post. ${AI_DISCLAIMER}`,
        topic,
      ),
    );
  }

  feedRankScore(postBody: string, userTopics: string[]): number {
    const overlap = userTopics.filter((t) => postBody.toLowerCase().includes(t.toLowerCase())).length;
    return 0.5 + overlap * 0.15;
  }

  async practiceScript(input: { mood?: MoodLevel; streak: number; baseGuidance: string }) {
    const text = stripMedicalClaims(
      await this.config.adapter.chat(
        `Write a 3-paragraph meditation script, calm tone. ${AI_DISCLAIMER}`,
        JSON.stringify(input),
      ),
    );
    return { script: text, audioUrl: null as string | null };
  }

  async courseSummary(lessonBody: string): Promise<string> {
    return stripMedicalClaims(
      await this.config.adapter.chat('Summarize in 3 bullets.', lessonBody.slice(0, 2000)),
    );
  }

  async roomSuggest(topic: string): Promise<{ title: string; description: string }> {
    const title = topic ? `${topic} Circle` : 'Open Sangha Room';
    const description = stripMedicalClaims(
      await this.config.adapter.chat(
        'One sentence room description, inclusive.',
        topic || 'evening calm',
      ),
    );
    return { title, description };
  }

  scheduleSuggestion(): string {
    const hours = [8, 12, 19];
    return `Members often join around ${hours.map((h) => `${h}:00`).join(', ')} local time.`;
  }

  transcriptStub(): { status: 'stub'; message: string } {
    return {
      status: 'stub',
      message: 'Live captions will attach when LiveKit is enabled.',
    };
  }
}