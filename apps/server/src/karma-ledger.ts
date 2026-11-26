import type { PrismaClient } from '@prisma/client';
import {
  KARMA_POINT_VALUES,
  peerAverageScore,
  qualifiesHighPeerRating,
  type KarmaPointReason,
} from '@isangha/shared';

export async function awardKarmaPoints(
  prisma: PrismaClient,
  userId: string,
  reason: KarmaPointReason,
  referenceId?: string,
) {
  return prisma.karmaPointLedger.create({
    data: {
      userId,
      reason,
      referenceId,
      delta: KARMA_POINT_VALUES[reason],
    },
  });
}

export async function maybeAwardHighPeerRating(
  prisma: PrismaClient,
  subjectId: string,
  sessionId: string,
) {
  const ratings = await prisma.karmaRating.findMany({
    where: { sessionId, subjectId, raterId: { not: subjectId } },
  });
  if (ratings.length === 0) return null;
  const sample = ratings[0];
  const avg = peerAverageScore({
    understanding: sample.understanding,
    expressive: sample.expressive,
    participation: sample.participation,
    effort: sample.effort,
    awareness: sample.awareness,
  });
  const allHigh = ratings.every((r) =>
    qualifiesHighPeerRating(
      peerAverageScore({
        understanding: r.understanding,
        expressive: r.expressive,
        participation: r.participation,
        effort: r.effort,
        awareness: r.awareness,
      }),
    ),
  );
  if (allHigh && qualifiesHighPeerRating(avg)) {
    return awardKarmaPoints(prisma, subjectId, 'high_peer_rating', sessionId);
  }
  return null;
}