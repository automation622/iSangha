import { PrismaClient } from '@prisma/client';
import { seedContent } from '../src/content-seed';

const prisma = new PrismaClient();

async function main() {
  await prisma.sosEvent.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.karmaPointLedger.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.courseEnrollment.deleteMany();
  await prisma.practiceDayCompletion.deleteMany();
  await prisma.practiceEnrollment.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.postLike.deleteMany();
  await prisma.postSave.deleteMany();
  await prisma.feedPost.deleteMany();
  await prisma.karmaRating.deleteMany();
  await prisma.roomSessionParticipant.deleteMany();
  await prisma.roomSession.deleteMany();
  await prisma.room.deleteMany();
  await prisma.soulSyncAnswer.deleteMany();
  await prisma.courseLesson.deleteMany();
  await prisma.courseModule.deleteMany();
  await prisma.course.deleteMany();
  await prisma.practiceDay.deleteMany();
  await prisma.practiceProgram.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.user.deleteMany();

  const users = await Promise.all(
    ['Robert Fox', 'Wade Warren', 'Ava Chen', 'Sam Rivera'].map((name, i) =>
      prisma.user.create({
        data: {
          email: `user${i + 1}@isangha.local`,
          displayName: name,
          soulSyncAnswered: i === 0 ? 8 : 5,
        },
      }),
    ),
  );

  const host = users[0];
  const room = await prisma.room.create({
    data: {
      title: 'Evening Calm Circle',
      description: 'A space to breathe together',
      category: 'Anxiety',
      isLive: true,
      hostId: host.id,
    },
  });

  const session = await prisma.roomSession.create({
    data: {
      roomId: room.id,
      participants: {
        create: users.slice(0, 3).map((u, idx) => ({
          userId: u.id,
          role: idx === 0 ? 'host' : 'guest',
        })),
      },
    },
  });

  await prisma.feedPost.createMany({
    data: [
      {
        authorId: users[1].id,
        type: 'text',
        body: 'Grateful for tonight’s room — felt heard without judgment.',
      },
      {
        authorId: users[2].id,
        type: 'poll',
        body: 'What helps you ground before a session?',
        pollJson: JSON.stringify({
          options: ['Breath', 'Journaling', 'Movement', 'Silence'],
          votes: [12, 8, 5, 20],
        }),
      },
    ],
  });

  await seedContent(prisma);

  console.log('Seed complete:', { users: users.length, room: room.id, session: session.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());