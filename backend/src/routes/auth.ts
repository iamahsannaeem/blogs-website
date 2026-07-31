import argon2 from "argon2";
import { Router } from "express";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { refreshTokens, users } from "../db/schema.js";
import { env } from "../config.js";
import { authenticate } from "../middleware/auth.js";
import { createAccessToken, createRefreshToken, hashToken, verifyRefreshToken } from "../utils/tokens.js";

export const authRouter = Router();
const credentials = z.object({ email: z.string().email().transform(v => v.toLowerCase()), password: z.string().min(8) });
const cookieOptions = {
  httpOnly: true, sameSite: "lax" as const, secure: env.NODE_ENV === "production",
  maxAge: env.REFRESH_TOKEN_DAYS * 86_400_000, path: "/api/auth"
};

async function issueSession(res: Parameters<typeof authRouter.post>[1] extends never ? never : any, user: typeof users.$inferSelect) {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  await db.insert(refreshTokens).values({
    tokenHash: hashToken(refreshToken), userId: user.id,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86_400_000)
  });
  res.cookie("refreshToken", refreshToken, cookieOptions);
  return { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

authRouter.post("/register", async (req, res) => {
  const input = credentials.extend({ name: z.string().trim().min(2).max(100) }).parse(req.body);
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing) return res.status(409).json({ message: "Email already registered" });
  const [user] = await db.insert(users).values({ name: input.name, email: input.email, passwordHash: await argon2.hash(input.password) }).returning();
  res.status(201).json(await issueSession(res, user!));
});

authRouter.post("/login", async (req, res) => {
  const input = credentials.parse(req.body);
  const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
  if (!user || !user.isActive || !(await argon2.verify(user.passwordHash, input.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  res.json(await issueSession(res, user));
});

authRouter.post("/refresh", async (req, res) => {
  const token = req.cookies.refreshToken as string | undefined;
  if (!token) return res.status(401).json({ message: "Refresh token missing" });
  try {
    const claims = verifyRefreshToken(token);
    const [stored] = await db.select().from(refreshTokens).where(and(
      eq(refreshTokens.tokenHash, hashToken(token)), gt(refreshTokens.expiresAt, new Date())
    )).limit(1);
    if (!stored || claims.type !== "refresh") throw new Error();
    await db.delete(refreshTokens).where(eq(refreshTokens.id, stored.id));
    const [user] = await db.select().from(users).where(eq(users.id, claims.sub)).limit(1);
    if (!user?.isActive) throw new Error();
    res.json(await issueSession(res, user));
  } catch {
    res.clearCookie("refreshToken", { path: "/api/auth" });
    res.status(401).json({ message: "Session expired" });
  }
});

authRouter.post("/logout", async (req, res) => {
  const token = req.cookies.refreshToken as string | undefined;
  if (token) await db.delete(refreshTokens).where(eq(refreshTokens.tokenHash, hashToken(token)));
  res.clearCookie("refreshToken", { path: "/api/auth" }).status(204).send();
});

authRouter.get("/me", authenticate, async (req, res) => {
  const [user] = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role })
    .from(users).where(eq(users.id, req.user!.id)).limit(1);
  res.json({ user });
});
