export type Role = "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "WRITER" | "VIEWER";
export type User = { id: string; name: string; email: string; role: Role; isActive?: boolean; createdAt?: string };
export type Post = {
  id: string; title: string; slug: string; excerpt: string; content?: string; coverImage?: string | null;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED"; author?: string; authorId?: string;
  publishedAt?: string | null; updatedAt?: string; comments?: Comment[];
};
export type Comment = { id: string; content: string; author: string; createdAt: string };
