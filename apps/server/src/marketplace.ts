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
const mem: Record<string, Row[]> = { practitioners: [], events: [], consents: [], gates: [], sos: [], sosPresence: [], warnings: [], donations: [], analytics: [], tokens: [] };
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

  // Local Community SOS — nearest opted-in helper matching.
  // Privacy: coarse cell/area only, presence expires, helpers are anonymized
  // until first accept + requester confirmation. Exact location is never
  // accepted by these routes. Production: PostGIS/H3 + push + Redis waves.
  const sosWaves = [
    { wave: 1, maxMinutes: 5, maxHelpers: 3, waitSeconds: 45 },
    { wave: 2, maxMinutes: 15, maxHelpers: 7, waitSeconds: 90 },
    { wave: 3, maxMinutes: 30, maxHelpers: 12, waitSeconds: 300 },
  ];
  const parseCell = (cell?: string) => {
    const m = /^cell:(-?\d+\.\d{2}),(-?\d+\.\d{2})$/.exec(cell ?? '');
    return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
  };
  const approxMinutes = (a: Row, b: Row) => {
    const ca = parseCell(a.coarseCell as string); const cb = parseCell(b.coarseCell as string);
    if (ca && cb) {
      const km = Math.hypot((ca.lat - cb.lat) * 111, (ca.lng - cb.lng) * 96);
      return Math.max(2, Math.round(km * 2)); // ~30km/h urban estimate, band only
    }
    if (a.coarseArea && b.coarseArea && String(a.coarseArea).toLowerCase() === String(b.coarseArea).toLowerCase()) return 8;
    return 20;
  };
  const publicAlert = (alert: Row) => ({
    id: alert.id, status: alert.status, wave: alert.wave, need: alert.need,
    language: alert.language, expiresAt: alert.expiresAt,
    matches: ((alert.matches as Row[]) ?? [])
      .filter((m) => (m.wave as number) <= (alert.wave as number))
      .map((m) => ({ matchId: m.matchId, wave: m.wave, distanceBand: m.distanceBand, reasons: m.reasons, state: m.state })),
    matched: alert.status === 'matched',
    truth: 'Coarse area only. Names/contact unlock after accept + requester confirmation.',
  });
  const advanceWave = (alert: Row) => {
    if (alert.status !== 'matching') return;
    const elapsed = (Date.now() - new Date(alert.createdAt as string).getTime()) / 1000;
    alert.wave = elapsed >= 135 ? 3 : elapsed >= 45 ? 2 : Math.max(1, Number(alert.wave ?? 1));
  };

  app.post('/sos/presence', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({
      coarseArea: z.string().max(80).optional(), coarseCell: z.string().max(32).optional(),
      capabilities: z.array(z.enum(['talk_now','stay_on_phone','step_in_nearby'])).default(['talk_now']),
      languages: z.array(z.string()).default([]), stepInConsent: z.boolean().default(false),
      bypassQuietHours: z.boolean().default(false), availableMinutes: z.number().int().min(5).max(60).default(15),
    }).parse(req.body);
    if (b.coarseCell && !parseCell(b.coarseCell)) return reply.status(400).send({ error: 'coarse_cell_only' });
    const row: Row = { id: uidAuth, userId: uidAuth, ...b, expiresAt: new Date(Date.now() + b.availableMinutes * 60000), lastSeenAt: new Date() };
    mem.sosPresence = mem.sosPresence.filter((p) => p.userId !== uidAuth); mem.sosPresence.push(row);
    await safe(() => prisma.sosPresence.upsert({ where: { userId: uidAuth }, create: { userId: uidAuth, coarseArea: b.coarseArea, coarseCell: b.coarseCell, capabilitiesJson: JSON.stringify(b.capabilities), languagesJson: JSON.stringify(b.languages), stepInConsent: b.stepInConsent, bypassQuietHours: b.bypassQuietHours, expiresAt: row.expiresAt }, update: { coarseArea: b.coarseArea, coarseCell: b.coarseCell, capabilitiesJson: JSON.stringify(b.capabilities), languagesJson: JSON.stringify(b.languages), stepInConsent: b.stepInConsent, bypassQuietHours: b.bypassQuietHours, expiresAt: row.expiresAt } }), () => null);
    return { ok: true, expiresAt: row.expiresAt, truth: 'Coarse presence only; expires automatically.' };
  });
  app.post('/sos/presence/off', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    mem.sosPresence = mem.sosPresence.filter((p) => p.userId !== uidAuth);
    await safe(() => prisma.sosPresence.delete({ where: { userId: uidAuth } }), () => null);
    return { ok: true };
  });

  app.post('/sos/alerts', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const b = z.object({
      scope: z.string().optional(), coarseArea: z.string().max(80).optional(), coarseCell: z.string().max(32).optional(),
      need: z.enum(['talk_now','stay_on_phone','step_in_nearby']).default('talk_now'),
      language: z.string().optional(), shareScope: z.literal('coarse_only').default('coarse_only'),
      consent: z.object({ coarseArea: z.literal(true), exactLocation: z.literal(false) }).optional(),
    }).parse(req.body);
    if (b.coarseCell && !parseCell(b.coarseCell)) return reply.status(400).send({ error: 'coarse_cell_only' });
    const now = Date.now();
    const requester: Row = { id: uidAuth, coarseArea: b.coarseArea, coarseCell: b.coarseCell };
    const ranked = mem.sosPresence
      .filter((p) => p.userId !== uidAuth && new Date(p.expiresAt as string).getTime() > now)
      .filter((p) => b.need !== 'step_in_nearby' || p.stepInConsent)
      .map((p) => {
        const minutes = approxMinutes(requester, p);
        const reasons = [minutes <= 5 ? 'within ~5 min' : minutes <= 15 ? 'within ~15 min' : 'within ~30 min'];
        let score = Math.max(0, 100 - minutes * 3);
        if ((p.capabilities as string[]).includes(b.need)) { score += 25; reasons.push('can help the way you asked'); }
        if (b.language && (p.languages as string[]).includes(b.language)) { score += 15; reasons.push(`speaks ${b.language}`); }
        return { helperId: p.userId, minutes, score, reasons };
      })
      .sort((x, y) => y.score - x.score || x.minutes - y.minutes)
      .slice(0, 12);
    const alert: Row = {
      id: uid(), userId: uidAuth, kind: 'local_community', coarseArea: b.coarseArea, coarseCell: b.coarseCell,
      need: b.need, language: b.language, status: 'matching', wave: 1, createdAt: new Date(),
      expiresAt: new Date(now + 15 * 60000),
      matches: ranked.map((m, i) => ({
        matchId: `m_${i + 1}`, helperId: m.helperId, state: 'invited',
        wave: m.minutes <= 5 ? 1 : m.minutes <= 15 ? 2 : 3,
        distanceBand: m.reasons[0], reasons: m.reasons.slice(1),
      })),
    };
    mem.sos.push(alert);
    await safe(() => prisma.sosAlert.create({ data: { id: alert.id, userId: uidAuth, kind: 'local_community', coarseArea: b.coarseArea, status: 'matching' } }), () => null);
    return { ...publicAlert(alert), waves: sosWaves };
  });
  app.get('/sos/alerts/:id', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const alert = mem.sos.find((s) => s.id === (req.params as { id: string }).id);
    if (!alert) return reply.status(404).send({ error: 'not_found' });
    const invited = ((alert.matches as Row[]) ?? []).some((m) => m.helperId === uidAuth);
    if (alert.userId !== uidAuth && !invited) return reply.status(403).send({ error: 'forbidden' });
    advanceWave(alert); return publicAlert(alert);
  });
  app.post('/sos/alerts/:id/escalate', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const alert = mem.sos.find((s) => s.id === (req.params as { id: string }).id);
    if (!alert || alert.userId !== uidAuth) return reply.status(404).send({ error: 'not_found' });
    if (alert.status === 'matching') alert.wave = Math.min(3, Number(alert.wave ?? 1) + 1);
    return publicAlert(alert);
  });
  app.post('/sos/alerts/:id/respond', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    const b = z.object({ action: z.enum(['accept','decline','call','step_in','message']) }).parse(req.body);
    const alert = mem.sos.find((s) => s.id === id);
    if (!alert) return reply.status(404).send({ error: 'not_found' });
    advanceWave(alert);
    const match = ((alert.matches as Row[]) ?? []).find((m) => m.helperId === uidAuth && (m.wave as number) <= (alert.wave as number));
    if (!match) return reply.status(403).send({ error: 'not_invited_in_current_wave' });
    if (b.action === 'decline') { match.state = 'declined'; return { ok: true, state: 'declined', truth: 'Thank you. No explanation needed.' }; }
    if (alert.status === 'matched') return { ok: true, state: 'released', truth: 'Someone closer already accepted. Thank you for being willing.' };
    match.state = 'accepted'; alert.status = 'matched'; alert.matchedHelperId = uidAuth;
    ((alert.matches as Row[]) ?? []).forEach((m) => { if (m !== match && m.state === 'invited') m.state = 'released'; });
    await safe(() => prisma.sosResponse.create({ data: { alertId: id, helperId: uidAuth, action: b.action } }), () => null);
    return { ok: true, state: 'matched', truth: 'Matched. Contact details unlock after requester confirmation.' };
  });
  const finishSos = (status: string) => async (req: any, reply: any) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const alert = mem.sos.find((s) => s.id === (req.params as { id: string }).id);
    if (!alert || alert.userId !== uidAuth) return reply.status(404).send({ error: 'not_found' });
    alert.status = status; alert.resolvedAt = new Date();
    await safe(() => prisma.sosAlert.update({ where: { id: alert.id }, data: { status, resolvedAt: alert.resolvedAt } }), () => null);
    return publicAlert(alert);
  };
  app.post('/sos/alerts/:id/resolve', finishSos('resolved'));
  app.post('/sos/alerts/:id/cancel', finishSos('cancelled'));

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
