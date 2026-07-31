import { Router } from "express";
import { desc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { authenticate } from "../middleware/auth.js";
import { canAssignRole, canManageUsers, roles } from "../utils/permissions.js";

export const userRouter = Router();
userRouter.use(authenticate);
userRouter.get("/", async (req, res) => {
  if (!canManageUsers(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const items = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, isActive: users.isActive, createdAt: users.createdAt })
    .from(users).orderBy(desc(users.createdAt));
  res.json({ items });
});
userRouter.patch("/:id", async (req, res) => {
  if (!canManageUsers(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const input = z.object({ role: z.enum(roles).optional(), isActive: z.boolean().optional() }).parse(req.body);
  if (req.params.id === req.user!.id) return res.status(400).json({ message: "You cannot alter your own access" });
  if (input.role && !canAssignRole(req.user!.role, input.role)) return res.status(403).json({ message: "You cannot assign that role" });
  const [target] = await db.select().from(users).where(eq(users.id, req.params.id)).limit(1);
  if (!target) return res.status(404).json({ message: "User not found" });
  if (req.user!.role !== "SUPER_ADMIN" && target.role === "SUPER_ADMIN") return res.status(403).json({ message: "Only super admins manage super admins" });
  const [user] = await db.update(users).set({ ...input, updatedAt: new Date() }).where(eq(users.id, target.id))
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role, isActive: users.isActive });
  res.json({ user });
});
