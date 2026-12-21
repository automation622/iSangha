"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedContent = seedContent;
const shared_1 = require("@isangha/shared");
async function seedContent(prisma) {
    for (const [key, def] of Object.entries(shared_1.ACHIEVEMENT_DEFINITIONS)) {
        await prisma.achievement.upsert({
            where: { key },
            create: { key, title: def.title, description: def.description },
            update: { title: def.title, description: def.description },
        });
    }
    const practices = [
        {
            slug: '7-day-meditation',
            title: '7-Day Meditation',
            subtitle: 'Daily sits for beginners',
            days: [
                { dayIndex: 1, title: 'Anchor the breath', durationMinutes: 10, guidanceText: 'Sit comfortably. Follow the inhale for 4 counts, exhale for 6.' },
                { dayIndex: 2, title: 'Body scan', durationMinutes: 12, guidanceText: 'Move attention from feet to crown, noting sensation without judgment.' },
                { dayIndex: 3, title: 'Sounds', durationMinutes: 10, guidanceText: 'Let sounds arise and pass without following stories.' },
                { dayIndex: 4, title: 'Kindness', durationMinutes: 12, guidanceText: 'Offer a phrase of goodwill to yourself, then someone you appreciate.' },
                { dayIndex: 5, title: 'Open awareness', durationMinutes: 15, guidanceText: 'Rest in wide, choiceless awareness.' },
                { dayIndex: 6, title: 'Walking', durationMinutes: 12, guidanceText: 'Slow steps. Feel heel, ball, toe. Sync with breath.' },
                { dayIndex: 7, title: 'Integration', durationMinutes: 15, guidanceText: 'Blend breath, body, and kindness into one sit.' },
            ],
        },
        {
            slug: 'startup-practice',
            title: 'Startup Practice',
            subtitle: 'For founders under pressure',
            days: [
                { dayIndex: 1, title: 'Reset', durationMinutes: 8, guidanceText: 'Three deep breaths before opening email.' },
                { dayIndex: 2, title: 'Priority clarity', durationMinutes: 10, guidanceText: 'Name one must-do; let secondary tasks wait.' },
                { dayIndex: 3, title: 'Stress surf', durationMinutes: 10, guidanceText: 'Locate stress in the body; breathe into that area.' },
                { dayIndex: 4, title: 'Compassionate CEO', durationMinutes: 12, guidanceText: 'Reflect on team humanity before hard conversations.' },
                { dayIndex: 5, title: 'Shutdown ritual', durationMinutes: 8, guidanceText: 'Close the laptop with three grateful notes.' },
            ],
        },
        {
            slug: 'breath-basics',
            title: 'Breath Basics',
            subtitle: '5-day breath training',
            days: [
                { dayIndex: 1, title: 'Counting', durationMinutes: 8, guidanceText: 'Count breaths to ten, restart gently when distracted.' },
                { dayIndex: 2, title: 'Box breath', durationMinutes: 10, guidanceText: 'In 4, hold 4, out 4, hold 4.' },
                { dayIndex: 3, title: 'Extended exhale', durationMinutes: 10, guidanceText: 'Exhale longer than inhale to calm the nervous system.' },
                { dayIndex: 4, title: 'Nostril balance', durationMinutes: 12, guidanceText: 'Alternate nostrils slowly (visualized if needed).' },
                { dayIndex: 5, title: 'Daily carry', durationMinutes: 8, guidanceText: 'Pick one technique to use before meetings.' },
            ],
        },
        {
            slug: 'evening-wind-down',
            title: 'Evening Wind-Down',
            subtitle: '3 nights of release',
            days: [
                { dayIndex: 1, title: 'Unload', durationMinutes: 10, guidanceText: 'Write worries on paper, then return to breath.' },
                { dayIndex: 2, title: 'Progressive relax', durationMinutes: 12, guidanceText: 'Tense and release each muscle group.' },
                { dayIndex: 3, title: 'Sleep gate', durationMinutes: 15, guidanceText: 'Dim light; follow breath until drowsy.' },
            ],
        },
    ];
    for (const p of practices) {
        const program = await prisma.practiceProgram.upsert({
            where: { slug: p.slug },
            create: {
                slug: p.slug,
                title: p.title,
                subtitle: p.subtitle,
                totalDays: p.days.length,
            },
            update: { title: p.title, subtitle: p.subtitle, totalDays: p.days.length },
        });
        for (const d of p.days) {
            await prisma.practiceDay.upsert({
                where: { programId_dayIndex: { programId: program.id, dayIndex: d.dayIndex } },
                create: { ...d, programId: program.id },
                update: { ...d, programId: program.id },
            });
        }
    }
    const courses = [
        {
            slug: 'mindful-communication',
            title: 'Mindful Communication',
            summary: 'Listen deeply and speak with clarity.',
            lessons: [
                { module: 'Foundations', title: 'Pause before speaking', contentType: 'text', body: 'Take one breath before you respond.' },
                { module: 'Foundations', title: 'Reflective listening', contentType: 'text', body: 'Mirror the speaker’s emotion in one sentence.' },
                { module: 'Practice', title: 'Difficult conversations', contentType: 'text', body: 'Name shared intent before disagreement.' },
            ],
        },
        {
            slug: 'founders-calm',
            title: "Founder's Calm",
            summary: 'Regulate under startup load.',
            lessons: [
                { module: 'Nervous system', title: 'Window of tolerance', contentType: 'text', body: 'Notice hyper- or hypo-arousal signs early.' },
                { module: 'Nervous system', title: 'Micro-resets', contentType: 'text', body: '60-second breath between meetings.' },
                { module: 'Team', title: 'Modeling calm', contentType: 'text', body: 'Your state is contagious — reset visibly.' },
            ],
        },
        {
            slug: 'community-facilitation',
            title: 'Community Facilitation',
            summary: 'Hold space in sangha rooms.',
            lessons: [
                { module: 'Hosting', title: 'Welcome script', contentType: 'text', body: 'Open with safety, confidentiality, and timing.' },
                { module: 'Hosting', title: 'Balancing voices', contentType: 'text', body: 'Invite quiet members without pressuring.' },
                { module: 'Closure', title: 'Gratitude close', contentType: 'text', body: 'End with shared appreciation.' },
            ],
        },
    ];
    for (const c of courses) {
        const course = await prisma.course.upsert({
            where: { slug: c.slug },
            create: { slug: c.slug, title: c.title, summary: c.summary },
            update: { title: c.title, summary: c.summary },
        });
        const modules = [...new Set(c.lessons.map((l) => l.module))];
        for (let mi = 0; mi < modules.length; mi++) {
            const modTitle = modules[mi];
            let mod = await prisma.courseModule.findFirst({
                where: { courseId: course.id, title: modTitle },
            });
            if (!mod) {
                mod = await prisma.courseModule.create({
                    data: { courseId: course.id, title: modTitle, order: mi + 1 },
                });
            }
            const modLessons = c.lessons.filter((l) => l.module === modTitle);
            for (let li = 0; li < modLessons.length; li++) {
                const ls = modLessons[li];
                const existing = await prisma.courseLesson.findFirst({
                    where: { moduleId: mod.id, title: ls.title },
                });
                if (!existing) {
                    await prisma.courseLesson.create({
                        data: {
                            moduleId: mod.id,
                            title: ls.title,
                            order: li + 1,
                            contentType: ls.contentType,
                            body: ls.body,
                        },
                    });
                }
            }
        }
    }
}
