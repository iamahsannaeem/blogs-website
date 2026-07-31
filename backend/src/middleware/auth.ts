import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/tokens.js";
import type { Role } from "../utils/permissions.js";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const claims = verifyAccessToken(token);
    if (claims.type !== "access") throw new Error("Wrong token type");
    req.user = { id: claims.sub, email: claims.email, role: claims.role };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired access token" });
  }
}

export const authorize = (...allowed: Role[]) => (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || !allowed.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission" });
  next();
};
