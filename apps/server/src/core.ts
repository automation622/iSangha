/**
 * Real-layer B core APIs: OTP auth seam, rooms + feeds/reflection CRUD,
 * LiveKit token minting, signed media-upload seam.
 * Mock-safe like marketplace.ts: Prisma first, in-memory fallback, so
 * demo never dead-ends without DB. Secrets only from server env.
 * No fixed prices / clout counts exposed (Atin vision).
 */
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { randomBytes, randomInt } from 'node:crypto';
import { authSecret, callerId, fallbackMeta, hmac, requireAuth, signToken } from './auth';
export { signToken };

type Row = Record<string, any> & { id: string };
const mem = {
  users: [] as Row[], otps: [] as Row[], rooms: [] as Row[], members: [] as Row[],
  posts: [] as Row[], replies: [] as Row[], appreciations: [] as Row[], saves: [] as Row[],
  reports: [] as Row[], media: [] as Row[],
};
const uid = () => randomBytes(9).toString('base64url');
async function safe<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  try { return await fn(); } catch { return fallback(); }
}
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

/** SMS provider seam: set SMS_PROVIDER_URL + SMS_PROVIDER_KEY to send real OTP. */
async function sendOtp(destination: string, code: string): Promise<boolean> {
  const url = process.env.SMS_PROVIDER_URL, key = process.env.SMS_PROVIDER_KEY;
  if (!url || !key) return false;
  try {
    const r = await fetch(url, { method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ to: destination, text: `Your iSangha code is ${code}. It expires in 10 minutes.` }) });
    return r.ok;
  } catch { return false; }
}

export function registerCoreRoutes(app: FastifyInstance, prisma: any) {
  // ---------- Auth OTP ----------
  app.post('/auth/otp/request', async (req, reply) => {
    const b = z.object({ destination: z.string().min(5), displayName: z.string().optional() }).parse(req.body);
    const recent = mem.otps.filter((o) => o.destination === b.destination && Date.now() - o.createdAt < 60_000);
    if (recent.length >= 3) return reply.status(429).send({ error: 'too_many_requests' });
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const row: Row = { id: uid(), destination: b.destination, displayName: b.displayName,
      codeHash: hmac(authSecret(), code), attempts: 0, createdAt: Date.now(),
      expiresAt: Date.now() + 10 * 60_000 };
    mem.otps.push(row);
    await safe(() => prisma.otpChallenge.create({ data: { destination: b.destination,
      codeHash: row.codeHash, expiresAt: new Date(row.expiresAt) } }), () => null);
    const sent = await sendOtp(b.destination, code);
    // Dev code only when explicitly enabled and no provider sent it.
    const devCode = !sent && process.env.AUTH_DEV_OTP === '1' ? code : undefined;
    return { ok: true, sent, expiresInSec: 600, ...(devCode ? { devCode } : {}) };
  });

  app.post('/auth/otp/verify', async (req, reply) => {
    const b = z.object({ destination: z.string(), code: z.string().length(6),
      displayName: z.string().min(1).default('Friend') }).parse(req.body);
    const row = [...mem.otps].reverse().find((o) => o.destination === b.destination && !o.usedAt);
    if (!row || row.expiresAt < Date.now()) return reply.status(401).send({ error: 'code_expired' });
    row.attempts += 1;
    if (row.attempts > 5) return reply.status(429).send({ error: 'too_many_attempts' });
    if (hmac(authSecret(), b.code) !== row.codeHash) return reply.status(401).send({ error: 'invalid_code' });
    row.usedAt = Date.now();
    const isEmail = b.destination.includes('@');
    const user = await safe(async () => {
      const where = isEmail ? { email: b.destination } : { phone: b.destination };
      return prisma.user.upsert({ where, create: { ...where, displayName: b.displayName }, update: {} });
    }, () => {
      let u = mem.users.find((x) => x.destination === b.destination);
      if (!u) { u = { id: uid(), destination: b.destination, displayName: b.displayName }; mem.users.push(u); }
      return u;
    });
    return { token: signToken(user.id), user: { id: user.id, displayName: user.displayName } };
  });

  app.get('/auth/me', async (req, reply) => {
    const id = callerId(req);
    if (!id) return reply.status(401).send({ error: 'unauthorized' });
    return safe(() => prisma.user.findUnique({ where: { id } }),
      () => mem.users.find((u) => u.id === id) ?? { id });
  });

  // ---------- Rooms CRUD ----------
  const roomBody = z.object({ hostId: z.string().optional(), title: z.string().min(3),
    description: z.string().optional(), category: z.string().default('reflection'),
    language: z.string().default('English'), mode: z.enum(['video', 'audio']).default('video'),
    capacity: z.number().int().min(2).max(20).default(8), scheduledAt: z.string().optional() });
  app.post('/rooms', async (req, reply) => {
    const b = roomBody.parse(req.body);
    const hostId = requireAuth(req, reply);
    if (!hostId) return reply.status(401).send({ error: 'unauthorized' });
    const data = { title: b.title, description: b.description, category: b.category,
      hostId, scheduledAt: b.scheduledAt ? new Date(b.scheduledAt) : undefined };
    const room = await safe(() => prisma.room.create({ data }),
      () => { const r = { id: uid(), ...data, language: b.language, mode: b.mode,
        capacity: b.capacity, isLive: false, createdAt: new Date() }; mem.rooms.push(r); return r; });
    mem.members.push({ id: uid(), roomId: room.id, userId: hostId, role: 'host' });
    return { ...room, language: b.language, mode: b.mode, capacity: b.capacity, ...(mem.rooms.some(r=>r.id===room.id)?fallbackMeta:{persisted:true,source:'database'}) };
  });
  app.get('/rooms/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const room = await safe(() => prisma.room.findUnique({ where: { id } }),
      () => mem.rooms.find((r) => r.id === id) ?? null);
    if (!room) return reply.status(404).send({ error: 'not_found' });
    return { ...room, members: mem.members.filter((m) => m.roomId === id) };
  });
  app.patch('/rooms/:id', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    const b = roomBody.partial().extend({ isLive: z.boolean().optional() }).parse(req.body);
    const existing:any=await safe(()=>prisma.room.findUnique({where:{id}}),()=>mem.rooms.find(x=>x.id===id)??null); if(existing&&existing.hostId&&existing.hostId!==uidAuth) return reply.status(403).send({error:'not_owner'}); const room = await safe(() => prisma.room.update({ where: { id }, data: b }),
      () => { const r = mem.rooms.find((x) => x.id === id); if (r) Object.assign(r, b); return r ?? null; });
    if (!room) return reply.status(404).send({ error: 'not_found' });
    return room;
  });
  app.delete('/rooms/:id', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    await safe(() => prisma.room.delete({ where: { id } }), () => null);
    mem.rooms = mem.rooms.filter((r) => r.id !== id);
    return { ok: true };
  });
  app.post('/rooms/:id/join', async (req, reply) => {
    const { id } = req.params as { id: string };
    const b = z.object({ userId: z.string().optional() }).parse(req.body ?? {});
    const userId = requireAuth(req, reply);
    if (!userId) return reply.status(401).send({ error: 'unauthorized' });
    const room = mem.rooms.find((r) => r.id === id);
    const joined = mem.members.filter((m) => m.roomId === id && m.role !== 'waitlist');
    const waitlisted = room && joined.length >= (room.capacity ?? 8);
    const member = { id: uid(), roomId: id, userId, role: waitlisted ? 'waitlist' : 'guest' };
    if (!mem.members.some((m) => m.roomId === id && m.userId === userId)) mem.members.push(member);
    return { ok: true, waitlisted: Boolean(waitlisted), member };
  });
  app.post('/rooms/:id/leave', async (req, reply) => {
    const { id } = req.params as { id: string };
    const b = z.object({ userId: z.string().optional() }).parse(req.body ?? {});
    const userId = requireAuth(req, reply);
    mem.members = mem.members.filter((m) => !(m.roomId === id && m.userId === userId));
    return { ok: true };
  });

  // ---------- LiveKit token ----------
  app.post('/rooms/:roomId/livekit-token', async (req, reply) => {
    const { roomId } = req.params as { roomId: string };
    const identity = requireAuth(req, reply); if (!identity) return;
    const b = z.object({ identity: z.string().optional(), name: z.string().optional(),
      canPublish: z.boolean().default(true) }).parse(req.body ?? {});
    const known = mem.rooms.find((r) => r.id === roomId);
    if (known && !mem.members.some((m) => m.roomId === roomId && m.userId === identity && m.role !== 'waitlist'))
      return reply.status(403).send({ error: 'not_room_member', truth: 'Join the room before requesting a call token.' });
    const key = process.env.LIVEKIT_API_KEY, secret = process.env.LIVEKIT_API_SECRET;
    const url = process.env.LIVEKIT_URL || process.env.EXPO_PUBLIC_LIVEKIT_URL;
    if (!key || !secret || !url)
      return reply.status(503).send({ error: 'livekit_not_configured',
        hint: 'Set LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET on server' });
    const now = Math.floor(Date.now() / 1000);
    const head = b64({ alg: 'HS256', typ: 'JWT' });
    const body = b64({ iss: key, sub: identity, name: b.name, nbf: now, exp: now + 3600,
      video: { room: roomId, roomJoin: true, canPublish: b.canPublish, canSubscribe: true,
        canPublishData: true } });
    return { token: `${head}.${body}.${hmac(secret, `${head}.${body}`)}`, url, room: roomId,
      identity, expiresInSec: 3600 };
  });

  // ---------- Feeds / reflection CRUD ----------
  const postBody = z.object({ authorId: z.string().optional(),
    type: z.enum(['text', 'poll', 'image', 'voice']).default('text'),
    body: z.string().max(4000).optional(), mood: z.string().optional(),
    topic: z.string().optional(), mediaUrl: z.string().optional(),
    voiceDurationSec: z.number().optional(), pollOptions: z.array(z.string()).optional() });
  app.post('/feeds/posts', async (req, reply) => {
    const b = postBody.parse(req.body);
    const authorId = requireAuth(req, reply);
    if (!authorId) return reply.status(401).send({ error: 'unauthorized' });
    const data = { authorId, type: b.type, body: b.body, mediaUrl: b.mediaUrl,
      pollJson: b.pollOptions ? JSON.stringify(b.pollOptions) : undefined };
    const post = await safe(() => prisma.feedPost.create({ data }),
      () => { const r = { id: uid(), ...data, mood: b.mood, topic: b.topic,
        voiceDurationSec: b.voiceDurationSec, createdAt: new Date() }; mem.posts.push(r); return r; });
    return { ...post, mood: b.mood, topic: b.topic, voiceDurationSec: b.voiceDurationSec };
  });
  app.get('/feeds/posts', async (req) => {
    const q = z.object({ topic: z.string().optional(), limit: z.coerce.number().max(100).default(50) }).parse(req.query);
    const rows = await safe(() => prisma.feedPost.findMany({ orderBy: { createdAt: 'desc' }, take: q.limit }),
      () => [...mem.posts].reverse().slice(0, q.limit));
    return q.topic ? rows.filter((p: any) => p.topic === q.topic) : rows;
  });
  app.patch('/feeds/posts/:id', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    const b = postBody.partial().parse(req.body);
    const existing:any=await safe(()=>prisma.feedPost.findUnique({where:{id}}),()=>mem.posts.find(x=>x.id===id)??null); if(existing&&existing.authorId&&existing.authorId!==uidAuth) return reply.status(403).send({error:'not_owner'}); const post = await safe(() => prisma.feedPost.update({ where: { id }, data: b }),
      () => { const r = mem.posts.find((x) => x.id === id); if (r) Object.assign(r, b); return r ?? null; });
    if (!post) return reply.status(404).send({ error: 'not_found' });
    return post;
  });
  app.delete('/feeds/posts/:id', async (req, reply) => { const uidAuth=requireAuth(req,reply); if(!uidAuth) return;
    const { id } = req.params as { id: string };
    await safe(() => prisma.feedPost.delete({ where: { id } }), () => null);
    mem.posts = mem.posts.filter((p) => p.id !== id);
    return { ok: true };
  });
  const toggle = (list: Row[], postId: string, userId: string) => {
    const i = list.findIndex((x) => x.postId === postId && x.userId === userId);
    if (i >= 0) { list.splice(i, 1); return false; }
    list.push({ id: uid(), postId, userId }); return true;
  };
  app.post('/feeds/posts/:id/appreciate', async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = requireAuth(req, reply);
    if (!userId) return reply.status(401).send({ error: 'unauthorized' });
    await safe(() => prisma.postLike.upsert({ where: { postId_userId: { postId: id, userId } },
      create: { postId: id, userId }, update: {} }), () => null);
    return { appreciated: toggle(mem.appreciations, id, userId) }; // no counts, ever
  });
  app.post('/feeds/posts/:id/save', async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = requireAuth(req, reply);
    if (!userId) return reply.status(401).send({ error: 'unauthorized' });
    return { saved: toggle(mem.saves, id, userId) };
  });
  app.post('/feeds/posts/:id/replies', async (req, reply) => {
    const { id } = req.params as { id: string };
    const b = z.object({ authorId: z.string().optional(), body: z.string().min(1).max(2000) }).parse(req.body);
    const authorId = requireAuth(req, reply);
    if (!authorId) return reply.status(401).send({ error: 'unauthorized' });
    return safe(() => prisma.comment.create({ data: { postId: id, authorId, body: b.body } }),
      () => { const r = { id: uid(), postId: id, authorId, body: b.body, createdAt: new Date() };
        mem.replies.push(r); return r; });
  });
  app.get('/feeds/posts/:id/replies', async (req) => {
    const { id } = req.params as { id: string };
    return safe(() => prisma.comment.findMany({ where: { postId: id }, orderBy: { createdAt: 'asc' } }),
      () => mem.replies.filter((r) => r.postId === id));
  });
  app.post('/feeds/posts/:id/report', async (req, reply) => {
    const { id } = req.params as { id: string };
    const b = z.object({ userId: z.string().optional(), reason: z.string().default('concern') }).parse(req.body ?? {});
    const r = { id: uid(), postId: id, userId: requireAuth(req, reply), reason: b.reason, status: 'open' };
    mem.reports.push(r);
    await safe(() => prisma.feedReport.create({ data: r }), () => null);
    return { ok: true, reportId: r.id };
  });

  // ---------- Signed media upload seam ----------
  // Real path: set MEDIA_S3_BUCKET + MEDIA_PUBLIC_BASE_URL (+ provider
  // presigner in deployment) — response shape stays identical.
  app.post('/media/sign-upload', async (req, reply) => {
    const b = z.object({ filename: z.string().min(1), contentType: z.string().min(3),
      kind: z.enum(['photo', 'voice', 'video']).default('photo') }).parse(req.body);
    const userId = requireAuth(req, reply); if (!userId) return;
    const ext = b.filename.split('.').pop()?.slice(0, 8) || 'bin';
    const key = `${b.kind}/${userId}/${uid()}.${ext}`;
    const expiresAt = Date.now() + 15 * 60_000;
    const signature = hmac(authSecret(), `${key}.${expiresAt}`);
    const base = process.env.MEDIA_PUBLIC_BASE_URL?.replace(/\/$/, '');
    const asset = { id: uid(), key, contentType: b.contentType, ownerId: userId, status: 'pending' };
    mem.media.push(asset);
    await safe(() => prisma.mediaAsset.create({ data: asset }), () => null);
    return { assetId: asset.id, key, expiresAt,
      uploadUrl: base ? `${base}/${key}?signature=${signature}&expires=${expiresAt}`
        : `/media/upload/${encodeURIComponent(key)}?signature=${signature}&expires=${expiresAt}`,
      publicUrl: base ? `${base}/${key}` : `/media/files/${encodeURIComponent(key)}`,
      method: 'PUT', headers: { 'content-type': b.contentType },
      provider: base ? 's3-compatible' : 'local-seam' };
  });
  app.put('/media/upload/:key', async (req, reply) => {
    const { key } = req.params as { key: string };
    const q = req.query as { signature?: string; expires?: string };
    const decoded = decodeURIComponent(key);
    if (!q.expires || Number(q.expires) < Date.now() ||
        q.signature !== hmac(authSecret(), `${decoded}.${q.expires}`))
      return reply.status(403).send({ error: 'invalid_signature' });
    const asset = mem.media.find((m) => m.key === decoded);
    if (asset) { asset.status = 'uploaded'; asset.bytes = (req.body as any)?.length ?? 0; }
    return { ok: true, key: decoded, publicUrl: `/media/files/${encodeURIComponent(decoded)}` };
  });
}
