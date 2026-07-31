import argon2 from "argon2";
import { eq } from "drizzle-orm";
import { env } from "../config.js";
import { db, pool } from "./index.js";
import { users } from "./schema.js";

if (!env.SUPER_ADMIN_EMAIL || !env.SUPER_ADMIN_PASSWORD) throw new Error("Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD");
const email = env.SUPER_ADMIN_EMAIL.toLowerCase();
const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
if (existing) {
  console.log(`Super admin already exists: ${email}`);
} else {
  await db.insert(users).values({ name: "Super Admin", email, passwordHash: await argon2.hash(env.SUPER_ADMIN_PASSWORD), role: "SUPER_ADMIN" });
  console.log(`Created super admin: ${email}`);
}
await pool.end();
