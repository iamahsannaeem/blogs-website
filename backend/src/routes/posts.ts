import { Router } from "express";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import slugify from "slugify";
import { z } from "zod";
import { db } from "../db/index.js";
import { comments, posts, users } from "../db/schema.js";
import { authenticate } from "../middleware/auth.js";
import { canPublish, canWrite } from "../utils/permissions.js";

export const postRouter = Router();
const postInput = z.object({
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().min(10).max(320),
  content: z.string().trim().min(20),
  coverImage: z.string().trim().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT")
});

postRouter.get("/", async (req, res) => {
  const query = z.object({ page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().min(1).max(50).default(9), search: z.string().default("") }).parse(req.query);
  const where = and(eq(posts.status, "PUBLISHED"), query.search ? or(ilike(posts.title, `%${query.search}%`), ilike(posts.excerpt, `%${query.search}%`)) : undefined);
  const [items, count] = await Promise.all([
    db.select({ id: posts.id, title: posts.title, slug: posts.slug, excerpt: posts.excerpt, coverImage: posts.coverImage, publishedAt: posts.publishedAt, author: users.name })
      .from(posts).innerJoin(users, eq(posts.authorId, users.id)).where(where).orderBy(desc(posts.publishedAt)).limit(query.limit).offset((query.page - 1) * query.limit),
    db.select({ value: sql<number>`count(*)::int` }).from(posts).where(where)
  ]);
  res.json({ items, total: count[0]?.value ?? 0, page: query.page, limit: query.limit });
});

postRouter.get("/manage", authenticate, async (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const where = req.user!.role === "WRITER" ? eq(posts.authorId, req.user!.id) : undefined;
  const items = await db.select().from(posts).where(where).orderBy(desc(posts.updatedAt));
  res.json({ items });
});

postRouter.get("/:slug", async (req, res) => {
  const [post] = await db.select({
    id: posts.id, title: posts.title, slug: posts.slug, excerpt: posts.excerpt, content: posts.content,
    coverImage: posts.coverImage, publishedAt: posts.publishedAt, author: users.name
  }).from(posts).innerJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.slug, req.params.slug), eq(posts.status, "PUBLISHED"))).limit(1);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const postComments = await db.select({ id: comments.id, content: comments.content, createdAt: comments.createdAt, author: users.name })
    .from(comments).innerJoin(users, eq(comments.authorId, users.id)).where(eq(comments.postId, post.id)).orderBy(desc(comments.createdAt));
  res.json({ ...post, comments: postComments });
});

postRouter.post("/", authenticate, async (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const input = postInput.parse(req.body);
  if (input.status === "PUBLISHED" && !canPublish(req.user!.role)) return res.status(403).json({ message: "Writers cannot publish directly" });
  const slug = `${slugify(input.title, { lower: true, strict: true })}-${Date.now().toString(36)}`;
  const [post] = await db.insert(posts).values({ ...input, slug, authorId: req.user!.id, publishedAt: input.status === "PUBLISHED" ? new Date() : null }).returning();
  res.status(201).json({ post });
});

postRouter.patch("/:id", authenticate, async (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const input = postInput.partial().parse(req.body);
  const [existing] = await db.select().from(posts).where(eq(posts.id, String(req.params.id))).limit(1);
  if (!existing) return res.status(404).json({ message: "Post not found" });
  if (req.user!.role === "WRITER" && existing.authorId !== req.user!.id) return res.status(403).json({ message: "Writers can edit only their posts" });
  if (input.status === "PUBLISHED" && !canPublish(req.user!.role)) return res.status(403).json({ message: "Writers cannot publish directly" });
  const [post] = await db.update(posts).set({
    ...input, updatedAt: new Date(),
    publishedAt: input.status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt
  }).where(eq(posts.id, existing.id)).returning();
  res.json({ post });
});

postRouter.delete("/:id", authenticate, async (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  const [existing] = await db.select().from(posts).where(eq(posts.id, String(req.params.id))).limit(1);
  if (!existing) return res.status(404).json({ message: "Post not found" });
  if (req.user!.role === "WRITER" && existing.authorId !== req.user!.id) return res.status(403).json({ message: "Not permitted" });
  await db.delete(posts).where(eq(posts.id, existing.id));
  res.status(204).send();
});

postRouter.post("/:id/comments", authenticate, async (req, res) => {
  const { content } = z.object({ content: z.string().trim().min(2).max(1000) }).parse(req.body);
  const [post] = await db.select({ id: posts.id }).from(posts).where(and(eq(posts.id, String(req.params.id)), eq(posts.status, "PUBLISHED"))).limit(1);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const [comment] = await db.insert(comments).values({ content, postId: post.id, authorId: req.user!.id }).returning();
  res.status(201).json({ comment });
});
