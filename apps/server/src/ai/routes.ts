import type { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { createAiServiceFromEnv } from '@isangha/ai';
import { createHash } from 'node:crypto';

function hashInput(s: string) {
  return createHash('sha256').update(s).digest('hex').slice(0, 16);
}

export async function registerAiRoutes(app: FastifyInstance, prisma: PrismaClient) {
  const ai = createAiServiceFromEnv();

  const audit = async (feature: string, input: string, ok = true) => {
    await prisma.aiAuditLog.create({
      data: { feature, inputHash: hashInput(input), ok },
    });
  };

  app.post('/ai/guardrails', async (req) => {
    const { text } = z.object({ text: z.string().max(8000) }).parse(req.body);
    const result = ai.runGuardrails(text);
    await audit('guardrails', text);
    return result;
  });

  app.post('/ai/match/rooms', async (req) => {
    const body = z
      .object({
        answers: z.record(z.string()),
        profileCompletePercent: z.number(),
      })
      .parse(req.body);
    const rooms = await prisma.room.findMany({ take: 20 });
    const result = await ai.matchRooms({
      answers: body.answers,
      profileCompletePercent: body.profileCompletePercent,
      rooms: rooms.map((r: { id: string; title: string; category: string }) => ({
        id: r.id,
        title: r.title,
        category: r.category,
      })),
    });
    await audit('match_rooms', JSON.stringify(body.answers));
    return result;
  });

  app.post('/ai/guide', async (req) => {
    const body = z
      .object({
        messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })),
        mood: z.enum(['calm', 'okay', 'stressed', 'low', 'energized']).optional(),
        karmaSummary: z.string().optional(),
      })
      .parse(req.body);
    const reply = await ai.guideChat(body);
    await audit('guide', body.messages.at(-1)?.content ?? '');
    return { reply };
  });

  app.post('/ai/karma/reflection', async (req) => {
    const body = z
      .object({
        selfAvg: z.record(z.number()),
        peersAvg: z.record(z.number()),
      })
      .parse(req.body);
    const tips = await ai.karmaReflection(body);
    return { tips };
  });

  app.get('/ai/karma/digest', async (req) => {
    const q = z.object({ period: z.enum(['7d', '30d', '1y']).default('7d') }).parse(req.query);
    const since = new Date();
    if (q.period === '7d') since.setDate(since.getDate() - 7);
    else if (q.period === '30d') since.setDate(since.getDate() - 30);
    else since.setFullYear(since.getFullYear() - 1);
    const count = await prisma.karmaRating.count({ where: { createdAt: { gte: since } } });
    return {
      period: q.period,
      summary: `You participated in ${count} peer ratings. Keep showing up consistently — reflection beats perfection.`,
    };
  });

  app.post('/ai/feedback/coach', async (req) => {
    const body = z
      .object({ ratingsUniform: z.boolean(), allSame: z.boolean() })
      .parse(req.body);
    return { nudge: ai.feedbackCoach(body.ratingsUniform, body.allSame) };
  });

  app.post('/ai/feed/moderate', async (req, reply) => {
    const { text } = z.object({ text: z.string() }).parse(req.body);
    const mod = ai.runGuardrails(text);
    if (!mod.allowed) await audit('feed_moderate', text, false);
    return mod;
  });

  app.post('/ai/feed/compose', async (req) => {
    const { topic } = z.object({ topic: z.string() }).parse(req.body);
    return { suggestion: await ai.feedComposeSuggest(topic) };
  });

  app.post('/ai/feed/rank', async (req) => {
    const body = z.object({ posts: z.array(z.object({ id: z.string(), body: z.string() })), topics: z.array(z.string()) }).parse(req.body);
    return {
      scores: body.posts.map((p) => ({
        id: p.id,
        score: ai.feedRankScore(p.body, body.topics),
      })),
    };
  });

  app.post('/ai/practices/script', async (req) => {
    const body = z
      .object({
        mood: z.enum(['calm', 'okay', 'stressed', 'low', 'energized']).optional(),
        streak: z.number().int(),
        baseGuidance: z.string(),
      })
      .parse(req.body);
    return ai.practiceScript(body);
  });

  app.post('/ai/courses/summary', async (req) => {
    const { lessonBody } = z.object({ lessonBody: z.string() }).parse(req.body);
    return { summary: await ai.courseSummary(lessonBody) };
  });

  app.post('/ai/courses/qa', async (req) => {
    const { lessonBody, question } = z.object({ lessonBody: z.string(), question: z.string() }).parse(req.body);
    const guard = ai.runGuardrails(question);
    if (guard.crisisDetected) return { answer: '', crisisDetected: true };
    const answer = await ai.guideChat({
      messages: [{ role: 'user', content: `Lesson: ${lessonBody.slice(0, 1500)}\nQ: ${question}` }],
    });
    return { answer, crisisDetected: false };
  });

  app.post('/ai/courses/quiz', async (req) => {
    const { lessonBody } = z.object({ lessonBody: z.string() }).parse(req.body);
    const raw = await ai.guideChat({
      messages: [
        {
          role: 'user',
          content: `Create 3 multiple-choice quiz questions (JSON array with question, options, correctIndex) for: ${lessonBody.slice(0, 1200)}`,
        },
      ],
    });
    return { quizText: raw };
  });

  app.post('/ai/rooms/suggest', async (req) => {
    const { topic } = z.object({ topic: z.string().default('') }).parse(req.body);
    return ai.roomSuggest(topic);
  });

  app.get('/ai/rooms/schedule', async () => ({ suggestion: ai.scheduleSuggestion() }));

  app.get('/ai/rooms/transcript-stub', async () => ai.transcriptStub());

  app.post('/ai/mood', async (req) => {
    const body = z
      .object({
        userId: z.string(),
        mood: z.enum(['calm', 'okay', 'stressed', 'low', 'energized']),
        note: z.string().max(500).optional(),
      })
      .parse(req.body);
    if (body.note) {
      const g = ai.runGuardrails(body.note);
      if (g.crisisDetected) return { saved: false, crisisDetected: true };
    }
    const row = await prisma.moodCheckIn.create({
      data: { userId: body.userId, mood: body.mood, note: body.note },
    });
    await audit('mood', `${body.mood}:${body.note ?? ''}`);
    return { saved: true, checkIn: row, crisisDetected: false };
  });

  app.get('/ai/mood/latest', async (req) => {
    const { userId } = z.object({ userId: z.string() }).parse(req.query);
    const latest = await prisma.moodCheckIn.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return latest;
  });
}