import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { and, eq, gt, isNull } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "./config.js";
import { db } from "./db/client.js";
import { refreshTokens, users } from "./db/schema.js";

export type AuthUser = { id: string; role: "customer" | "business_owner" | "courier" | "van_driver" | "super_admin" };
declare global { namespace Express { interface Request { auth?: AuthUser } } }
const accessClaims = z.object({ sub: z.string().uuid(), role: z.enum(["customer", "business_owner", "courier", "van_driver", "super_admin"]), type: z.literal("access") });
const refreshClaims = z.object({ sub: z.string().uuid(), jti: z.string().uuid(), type: z.literal("refresh") });
const hash = (value: string) => crypto.createHash("sha256").update(value).digest("hex");
export const signAccess = (user: AuthUser) => jwt.sign({ role: user.role, type: "access" }, env.JWT_ACCESS_SECRET, { subject: user.id, expiresIn: env.ACCESS_TOKEN_TTL });
export async function issueSession(user: AuthUser, req: Request) {
  const id = crypto.randomUUID(); const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  const refreshToken = jwt.sign({ type: "refresh", jti: id }, env.JWT_REFRESH_SECRET, { subject: user.id, expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d` });
  await db.insert(refreshTokens).values({ id, userId: user.id, tokenHash: hash(refreshToken), expiresAt, ip: req.ip, userAgent: req.get("user-agent") });
  return { accessToken: signAccess(user), refreshToken };
}
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try { const token = req.header("authorization")?.replace(/^Bearer\s+/i, ""); if (!token) throw new Error(); const claims = accessClaims.parse(jwt.verify(token, env.JWT_ACCESS_SECRET)); req.auth = { id: claims.sub, role: claims.role }; next(); }
  catch { res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "A valid access token is required." } }); }
}
export const allowRoles = (...roles: AuthUser["role"][]) => (req: Request, res: Response, next: NextFunction) => !req.auth || !roles.includes(req.auth.role) ? res.status(403).json({ error: { code: "FORBIDDEN", message: "Insufficient role." } }) : next();
export async function rotateSession(token: string, req: Request) {
  const claims = refreshClaims.parse(jwt.verify(token, env.JWT_REFRESH_SECRET));
  const [stored] = await db.select().from(refreshTokens).where(and(eq(refreshTokens.id, claims.jti), eq(refreshTokens.tokenHash, hash(token)), isNull(refreshTokens.revokedAt), gt(refreshTokens.expiresAt, new Date()))).limit(1);
  if (!stored) throw new Error("Refresh token is revoked or expired");
  const [user] = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.id, claims.sub)).limit(1);
  if (!user || !user.isActive) throw new Error("Account unavailable");
  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, stored.id));
  return issueSession(user, req);
}
