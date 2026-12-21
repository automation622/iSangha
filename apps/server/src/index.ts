import Fastify from 'fastify';
import cors from '@fastify/cors';
import { PrismaClient } from '@prisma/client';
import {
  canJoinRoom,
  isSameRatingBlocked,
  validateKarmaScores,
  type KarmaScores,
} from '@isangha/shared';
import { z } from 'zod';
import { awardKarmaPoints } from './karma-ledger';
import { registerAiRoutes } from './ai/routes';
import { registerMarketplaceRoutes } from './marketplace';
import { registerCoreRoutes } from './core';
import { seedContent } from './content-seed';
import { callerId, requireAdmin, requireAuth, signToken } from './auth';
import {
  isKarmaFeedbackComplete,
  evaluateAchievements,
  achievementScoreFromPeerRatings,
} from '@isangha/shared';
const prisma = new PrismaClient();
const app = Fastify({ logger: true });

async function buildServer() {
await app.register(cors, { origin: true });

const karmaSchema = z.object({
  sessionId: z.string(),
  raterId: z.string(),
  subjectId: z.string(),
  scores: z.object({
    understanding: z.number().int().min(0).max(5),
    expressive: z.number().int().min(0).max(5),
    participation: z.number().int().min(0).max(5),
    effort: z.number().int().min(0).max(5),
    awareness: z.number().int().min(0).max(5),
  }),
});

app.get('/health', async () => ({ ok: true }));
registerAiRoutes(app);
registerMarketplaceRoutes(app, prisma);
registerCoreRoutes(app, prisma);

app.post('/auth/login', async (_req, reply) => reply.status(501).send({ error:'password_login_not_enabled', truth:'Use OTP sign-in; password is never ignored.' }));

app.get('/rooms', async () => {
  return prisma.room.findMany({ orderBy: { createdAt: 'desc' } });
});

app.get('/feeds', async () => {
  return prisma.feedPost.findMany({
    include: { author: true },
    orderBy: { createdAt: 'desc' },
  });
});

app.post('/karma', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const input = { ...karmaSchema.parse(req.body), raterId: uidAuth };
  if (!validateKarmaScores(input.scores as KarmaScores)) {
    return reply.status(400).send({ error: 'Invalid scores' });
  }

  const existing = await prisma.karmaRating.findMany({
    where: { sessionId: input.sessionId, raterId: input.raterId },
  });
  const blocked = isSameRatingBlocked(
    existing.map((r) => ({
      raterId: r.raterId,
      subjectId: r.subjectId,
      roomSessionId: r.sessionId,
      scores: {
        understanding: r.understanding,
        expressive: r.expressive,
        participation: r.participation,
        effort: r.effort,
        awareness: r.awareness,
      } as KarmaScores,
      createdAt: r.createdAt,
    })),
    {
      raterId: input.raterId,
      subjectId: input.subjectId,
      roomSessionId: input.sessionId,
      scores: input.scores as KarmaScores,
    },
  );
  if (blocked) {
    return reply.status(409).send({ error: 'same_rating_blocked' });
  }

  const created = await prisma.karmaRating.upsert({
    where: {
      sessionId_raterId_subjectId: {
        sessionId: input.sessionId,
        raterId: input.raterId,
        subjectId: input.subjectId,
      },
    },
    create: {
      sessionId: input.sessionId,
      raterId: input.raterId,
      subjectId: input.subjectId,
      ...input.scores,
    },
    update: { ...input.scores },
  });
  return created;
});

app.get('/karma/can-join', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const q = z
    .object({
      userId: z.string(),
      lastSessionId: z.string().optional(),
      targetRoomId: z.string(),
    })
    .parse(req.query);

  const ratings = await prisma.karmaRating.findMany({
    where: { raterId: uidAuth },
  });
  const lastSession = q.lastSessionId
    ? await prisma.roomSession.findUnique({
        where: { id: q.lastSessionId },
        include: { participants: true },
      })
    : null;

  const participantsBySession: Record<string, string[]> = {};
  if (lastSession) {
    participantsBySession[lastSession.id] = lastSession.participants
      .map((p) => p.userId)
      .filter((id) => id !== uidAuth);
  }

  const result = canJoinRoom({
    lastAttendedSessionId: q.lastSessionId ?? null,
    participantsBySession,
    ratings: ratings.map((r) => ({
      raterId: r.raterId,
      subjectId: r.subjectId,
      roomSessionId: r.sessionId,
      scores: {
        understanding: r.understanding,
        expressive: r.expressive,
        participation: r.participation,
        effort: r.effort,
        awareness: r.awareness,
      },
      createdAt: r.createdAt,
    })),
    userId: uidAuth,
    targetRoomSessionId: q.targetRoomId,
  });
  return result;
});

app.post('/karma/session-complete', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const body = z
    .object({
      userId: z.string().optional(),
      sessionId: z.string(),
      participantIds: z.array(z.string()),
    })
    .parse(req.body);
  const complete = isKarmaFeedbackComplete(
    body.participantIds,
    await prisma.karmaRating.findMany({ where: { sessionId: body.sessionId } }).then((rows) =>
      rows.map((r) => ({
        raterId: r.raterId,
        subjectId: r.subjectId,
        roomSessionId: r.sessionId,
        scores: {
          understanding: r.understanding,
          expressive: r.expressive,
          participation: r.participation,
          effort: r.effort,
          awareness: r.awareness,
        } as KarmaScores,
        createdAt: r.createdAt,
      })),
    ),
    uidAuth,
    body.sessionId,
  );
  if (!complete) return { awarded: false };
  await awardKarmaPoints(prisma, uidAuth, 'feedback_complete', body.sessionId);
  return { awarded: true };
});

app.get('/practices', async () =>
  prisma.practiceProgram.findMany({ include: { days: { orderBy: { dayIndex: 'asc' } } } }),
);

app.post('/practices/:slug/enroll', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const { slug } = req.params as { slug: string };
  const userId = uidAuth;
  const program = await prisma.practiceProgram.findUnique({ where: { slug } });
  if (!program) return { error: 'not_found' };
  return prisma.practiceEnrollment.upsert({
    where: { userId_programId: { userId, programId: program.id } },
    create: { userId, programId: program.id },
    update: {},
  });
});

app.post('/practices/days/:dayId/complete', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const { dayId } = req.params as { dayId: string };
  const userId = uidAuth;
  const day = await prisma.practiceDay.findUnique({ where: { id: dayId } });
  if (!day) return { error: 'not_found' };
  const enrollment = await prisma.practiceEnrollment.findFirst({
    where: { userId, programId: day.programId },
  });
  if (!enrollment) return { error: 'not_enrolled' };
  await prisma.practiceDayCompletion.upsert({
    where: { enrollmentId_dayId: { enrollmentId: enrollment.id, dayId } },
    create: { enrollmentId: enrollment.id, dayId },
    update: {},
  });
  await awardKarmaPoints(prisma, userId, 'practice_day', dayId);
  await prisma.user.update({
    where: { id: userId },
    data: { practiceStreak: { increment: 1 } },
  });
  return { ok: true };
});

app.get('/courses', async () =>
  prisma.course.findMany({
    include: { modules: { include: { lessons: { orderBy: { order: 'asc' } } }, orderBy: { order: 'asc' } } },
  }),
);

app.post('/courses/:slug/enroll', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const { slug } = req.params as { slug: string };
  const userId = uidAuth;
  const course = await prisma.course.findUnique({ where: { slug } });
  if (!course) return { error: 'not_found' };
  return prisma.courseEnrollment.upsert({
    where: { userId_courseId: { userId, courseId: course.id } },
    create: { userId, courseId: course.id },
    update: {},
  });
});

app.post('/courses/lessons/:lessonId/complete', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const { lessonId } = req.params as { lessonId: string };
  const userId = uidAuth;
  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId },
    update: { completedAt: new Date() },
  });
  await awardKarmaPoints(prisma, userId, 'lesson_complete', lessonId);
  return { ok: true };
});

app.get('/users/:userId/karma-ledger', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return; if((req.params as any).userId!==uidAuth) return reply.status(403).send({error:'forbidden'});
  const { userId } = req.params as { userId: string };
  return prisma.karmaPointLedger.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
});

app.get('/users/:userId/achievements', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return; if((req.params as any).userId!==uidAuth) return reply.status(403).send({error:'forbidden'});
  const { userId } = req.params as { userId: string };
  const ratings = await prisma.karmaRating.findMany({ where: { subjectId: userId } });
  const mapped = ratings.map((r) => ({
    raterId: r.raterId,
    subjectId: r.subjectId,
    roomSessionId: r.sessionId,
    scores: {
      understanding: r.understanding,
      expressive: r.expressive,
      participation: r.participation,
      effort: r.effort,
      awareness: r.awareness,
    } as KarmaScores,
    createdAt: r.createdAt,
  }));
  const roomsCompleted = await prisma.roomSessionParticipant.count({ where: { userId } });
  const feedbackCount = await prisma.karmaRating.groupBy({
    by: ['sessionId'],
    where: { raterId: userId },
  });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const coursesDone = await prisma.courseEnrollment.count({
    where: { userId, completedAt: { not: null } },
  });
  const practicesDone = await prisma.practiceEnrollment.count({
    where: { userId, completedAt: { not: null } },
  });
  const earned = evaluateAchievements({
    roomsCompleted,
    practiceStreak: user?.practiceStreak ?? 0,
    coursesCompleted: coursesDone,
    feedbackSessionsCompleted: feedbackCount.length,
    practicesCompleted: practicesDone,
  });
  return {
    badges: earned,
    achievementScore: achievementScoreFromPeerRatings(mapped, userId, '7d'),
  };
});

app.post('/sos', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const body = z
    .object({
      userId: z.string().optional(),
      type: z.enum(['breathing', 'helpline', 'alert_host']),
      roomSessionId: z.string().optional(),
      countryCode: z.string().optional(),
      meta: z.string().optional(),
    })
    .parse(req.body);
  const event = await prisma.sosEvent.create({ data: { ...body, userId: uidAuth } });
  if (body.type === 'alert_host' && body.roomSessionId) {
    req.log.warn({ event }, 'SOS host alert');
  }
  return event;
});

app.get('/sos/recent', async (req, reply) => { if(!requireAdmin(req,reply)) return;
  return prisma.sosEvent.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
});

app.post('/admin/seed-content', async (req, reply) => { if(!requireAdmin(req,reply)) return;
  await seedContent(prisma);
  return { ok: true };
});

app.post('/rooms/sessions/:sessionId/complete', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
  const { sessionId } = req.params as { sessionId: string };
  const userId = uidAuth;
  await prisma.roomSession.update({
    where: { id: sessionId },
    data: { endedAt: new Date() },
  });
  await awardKarmaPoints(prisma, userId, 'room_attended', sessionId);
  return { ok: true };
});

const port = Number(process.env.PORT ?? 43121);
const host = process.env.HOST ?? '0.0.0.0';

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
}

buildServer();