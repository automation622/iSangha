/**
 * Marketplace / consent / SOS / warnings routes (Atin vision).
 * Mock-safe: every handler tries Prisma, falls back to in-memory store
 * when DB/client unavailable, so demo never dead-ends. Donation-first:
 * amount 0 always allowed, no fixed price anywhere.
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { callerId, requireAdmin, requireAuth } from './auth';

type Row = Record<string, unknown> & { id: string };
const mem: Record<string, Row[]> = { practitioners: [], events: [], consents: [], gates: [], sos: [], warnings: [], donations: [], analytics: [], tokens: [] };
const uid = () => Math.random().toString(36).slice(2, 10);
async function safe<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  try { return await fn(); } catch { return fallback(); }
}

export function registerMarketplaceRoutes(app: FastifyInstance, prisma: any) {
  app.get('/marketplace/practitioners', async () =>
    safe(() => prisma.practitioner.findMany({ where: { status: 'approved' }, include: { events: true, videos: true } }),
      () => mem.practitioners));

  app.post('/marketplace/practitioners', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string().optional(), name: z.string().min(2), modality: z.string(), bio: z.string().min(10),
      languages: z.array(z.string()).default([]), locationLabel: z.string().optional() }).parse(req.body);
    b.userId = uidAuth; const data = { ...b, languages: JSON.stringify(b.languages), status: 'pending_review' };
    return safe(() => prisma.practitioner.create({ data }),
      () => { const r = { id: uid(), ...data }; mem.practitioners.push(r); return r; });
  });

  app.post('/marketplace/events', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ practitionerId: z.string(), kind: z.enum(['event','session','service']),
      title: z.string().min(3), whenLabel: z.string(), capacity: z.number().int().min(1).max(20).default(20) }).parse(req.body);
    return safe(() => prisma.practitionerEvent.create({ data: { ...b, donation: true } }),
      () => { const r = { id: uid(), ...b, donation: true }; mem.events.push(r); return r; });
  });

  app.post('/marketplace/donations', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string().optional(), eventId: z.string().optional(),
      amountCents: z.number().int().min(0).default(0), currency: z.string().default('USD') }).parse(req.body);
    // Payment provider seam: pledged until provider configured; $0 valid.
    b.userId = uidAuth; return safe(() => prisma.donation.create({ data: { ...b, status: 'pledged', truth:'Pledged only; no payment taken until provider configured.' } }),
      () => { const r = { id: uid(), ...b, status: 'pledged', persisted:false, source:'in-memory-fallback' }; mem.donations.push(r); return r; });
  });

  // History share consent: summary-only, per-section, 7-day expiry, revocable.
  app.post('/consent/history-share', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string(), practitionerId: z.string(),
      sections: z.array(z.string()).min(1), summaryJson: z.string() }).parse(req.body);
    b.userId = uidAuth; const data = { ...b, sections: JSON.stringify(b.sections),
      expiresAt: new Date(Date.now() + 7 * 864e5) };
    return safe(() => prisma.historyShareConsent.create({ data }),
      () => { const r = { id: uid(), ...data, grantedAt: new Date() }; mem.consents.push(r as Row); return r; });
  });
  app.post('/consent/history-share/:id/revoke', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    return safe(() => prisma.historyShareConsent.update({ where: { id }, data: { revokedAt: new Date() } }),
      () => { const r = mem.consents.find((c) => c.id === id); if (r) r.revokedAt = new Date(); return r ?? { id, revoked: true }; });
  });

  // 1-on-1 consent gate: both must open, after room connection.
  app.post('/consent/gate/open', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string(), otherId: z.string(), roomSessionId: z.string().optional() }).parse(req.body);
    b.userId = uidAuth; if (b.otherId===uidAuth) return reply.status(400).send({error:'cannot_open_with_self'}); const [a, bb] = [b.userId, b.otherId].sort();
    const isA = b.userId === a;
    return safe(async () => {
      const g = await prisma.consentGate.upsert({
        where: { userAId_userBId: { userAId: a, userBId: bb } },
        create: { userAId: a, userBId: bb, roomSessionId: b.roomSessionId, aOpened: isA, bOpened: !isA },
        update: isA ? { aOpened: true } : { bOpened: true } });
      if (g.aOpened && g.bOpened && !g.openedAt)
        return prisma.consentGate.update({ where: { id: g.id }, data: { openedAt: new Date() } });
      return g;
    }, () => {
      let g = mem.gates.find((x) => x.userAId === a && x.userBId === bb);
      if (!g) { g = { id: uid(), userAId: a, userBId: bb, aOpened: false, bOpened: false }; mem.gates.push(g); }
      if (isA) g.aOpened = true; else g.bOpened = true;
      if (g.aOpened && g.bOpened) g.openedAt = new Date();
      return g;
    });
  });

  // Local Community SOS
  app.post('/sos/alerts', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string().optional(), coarseArea: z.string().optional() }).parse(req.body);
    b.userId = uidAuth; return safe(() => prisma.sosAlert.create({ data: b }),
      () => { const r = { id: uid(), ...b, status: 'open', createdAt: new Date() }; mem.sos.push(r as Row); return r; });
  });
  app.post('/sos/alerts/:id/respond', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    const b = z.object({ helperId: z.string().optional(), action: z.enum(['call','step_in','message']) }).parse(req.body);
    b.helperId = uidAuth; return safe(() => prisma.sosResponse.create({ data: { alertId: id, ...b } }),
      () => ({ id: uid(), alertId: id, ...b }));
  });
  app.post('/sos/alerts/:id/resolve', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    return safe(() => prisma.sosAlert.update({ where: { id }, data: { status: 'resolved', resolvedAt: new Date() } }),
      () => { const r = mem.sos.find((s) => s.id === id); if (r) r.status = 'resolved'; return r ?? { id, status: 'resolved' }; });
  });

  // Warning cards: level from count, kick flag at >=3 (2-3 per vision).
  app.post('/safety/warnings', async (req, reply) => { const uidAuth=requireAdmin(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string(), reason: z.string(),
      source: z.enum(['ai_monitor','host','report']).default('ai_monitor'),
      roomSessionId: z.string().optional() }).parse(req.body);
    const level = await safe(async () => (await prisma.warningCard.count({ where: { userId: b.userId } })) + 1,
      () => mem.warnings.filter((w) => w.userId === b.userId).length + 1);
    const row = await safe(() => prisma.warningCard.create({ data: { ...b, level } }),
      () => { const r = { id: uid(), ...b, level }; mem.warnings.push(r); return r; });
    return { ...row, shouldRemove: level >= 3 };
  });
  app.get('/safety/warnings/:userId', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return; if((req.params as any).userId!==uidAuth && !(process.env.ADMIN_USER_IDS||'').split(',').includes(uidAuth)) return reply.status(403).send({error:'forbidden'});
    const { userId } = req.params as { userId: string };
    return safe(() => prisma.warningCard.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
      () => mem.warnings.filter((w) => w.userId === userId));
  });

  // Notifications + analytics ingestion seams (no PII).
  app.post('/notifications/token', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({ userId: z.string().optional(), token: z.string(), platform: z.string() }).parse(req.body);
    b.userId = uidAuth; return safe(() => prisma.notificationToken.upsert({ where: { token: b.token }, create: b, update: { userId: b.userId } }),
      () => { mem.tokens.push({ id: uid(), ...b }); return { ok: true }; });
  });
  app.post('/analytics/events', async (req) => {
    const b = z.object({ userId: z.string().optional(), name: z.string(),
      props: z.record(z.unknown()).default({}) }).parse(req.body);
    return safe(() => prisma.analyticsEvent.create({ data: { userId: callerId(req) ?? undefined, name: b.name, propsJson: JSON.stringify(b.props) } }),
      () => { mem.analytics.push({ id: uid(), name: b.name }); return { ok: true }; });
  });
}
