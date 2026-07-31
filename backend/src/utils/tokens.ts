import crypto from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config.js";
import type { Role } from "./permissions.js";

type Claims = { sub: string; email: string; role: Role; type: "access" | "refresh" };
const sign = (claims: Claims, secret: string, expiresIn: SignOptions["expiresIn"]) =>
  jwt.sign(claims, secret, { expiresIn });

export const createAccessToken = (user: { id: string; email: string; role: Role }) =>
  sign({ sub: user.id, email: user.email, role: user.role, type: "access" }, env.JWT_ACCESS_SECRET, env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"]);
export const createRefreshToken = (user: { id: string; email: string; role: Role }) =>
  sign({ sub: user.id, email: user.email, role: user.role, type: "refresh" }, env.JWT_REFRESH_SECRET, `${env.REFRESH_TOKEN_DAYS}d`);
export const verifyAccessToken = (token: string) => jwt.verify(token, env.JWT_ACCESS_SECRET) as Claims;
export const verifyRefreshToken = (token: string) => jwt.verify(token, env.JWT_REFRESH_SECRET) as Claims;
export const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
