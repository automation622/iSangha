import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../auth';
import { coachContextSchema, createGateway, type AiGateway } from './gateway';

const replyBody = z.object({ userId: z.string().max(128).optional(), context: coachContextSchema, message: z.string().min(1).max(4000) });

/** AI routes: REST + SSE-ready stream. Auth/rate-limit middleware mounts here later. */
export function registerAiRoutes(app: FastifyInstance, gateway: AiGateway = createGateway()) {
  app.post('/ai/coach/reply', async (req, reply) => {
    const parsed = replyBody.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'invalid_body' });
    const userId=requireAuth(req,reply); if(!userId) return; const { context, message } = parsed.data;
    return gateway.reply(userId, context, message);
  });

  app.post('/ai/coach/reply/stream', async (req, reply) => {
    const parsed = replyBody.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'invalid_body' });
    const userId=requireAuth(req,reply); if(!userId) return; const { context, message } = parsed.data;
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    for await (const chunk of gateway.stream(userId, context, message)) {
      reply.raw.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }
    reply.raw.write('data: [DONE]\n\n');
    reply.raw.end();
    return reply;
  });

  app.get('/ai/health', async () => ({ ok: true, provider: gateway.providerName }));
}
