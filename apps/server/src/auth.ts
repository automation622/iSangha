import { createHmac, timingSafeEqual } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
export const authSecret = () => process.env.AUTH_SECRET || 'dev-only-change-me';
const b64=(o:object)=>Buffer.from(JSON.stringify(o)).toString('base64url');
export const hmac=(s:string,d:string)=>createHmac('sha256',s).update(d).digest('base64url');
export function signToken(userId:string,ttlSec=7*86400){const now=Math.floor(Date.now()/1000);const h=b64({alg:'HS256',typ:'JWT'});const b=b64({sub:userId,iat:now,exp:now+ttlSec});return `${h}.${b}.${hmac(authSecret(),`${h}.${b}`)}`}
export function verifyToken(token?:string):string|null{if(!token)return null;const[h,b,s]=token.split('.');if(!h||!b||!s)return null;const e=hmac(authSecret(),`${h}.${b}`);if(s.length!==e.length||!timingSafeEqual(Buffer.from(s),Buffer.from(e)))return null;try{const p=JSON.parse(Buffer.from(b,'base64url').toString());return p.exp>Date.now()/1000?String(p.sub):null}catch{return null}}
/** Identity ONLY from verified Bearer token. Body userId is never trusted. */
export const callerId=(req:FastifyRequest)=>verifyToken((req.headers.authorization||'').replace(/^Bearer /,''));
export function requireAuth(req:FastifyRequest,reply:FastifyReply):string|null{const id=callerId(req);if(!id){reply.status(401).send({error:'unauthorized',truth:'Sign in required; identity is never taken from request body.'});return null}return id}
export const isAdmin=(req:FastifyRequest)=>{const id=callerId(req);return !!id&&(process.env.ADMIN_USER_IDS||'').split(',').includes(id)};
export function requireAdmin(req:FastifyRequest,reply:FastifyReply):string|null{const id=requireAuth(req,reply);if(!id)return null;if(!isAdmin(req)){reply.status(403).send({error:'admin_required'});return null}return id}
/** Label in-memory fallback honestly instead of false success. */
export const fallbackMeta={persisted:false,source:'in-memory-fallback',truth:'Database unavailable; not persisted. Retry when server is configured.'};
