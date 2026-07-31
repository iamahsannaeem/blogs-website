"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { FileImage, ImagePlus, LoaderCircle, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, assetUrl, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Post } from "@/types";

const MAX_IMAGE_SIZE = 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg"]);

export function PostEditor({ post }: { post?: Post }) {
  const user = useAuthStore(s => s.user)!; const router = useRouter(); const qc = useQueryClient(); const fileId = useId();
  const [form, setForm] = useState({ title: post?.title ?? "", excerpt: post?.excerpt ?? "", content: post?.content ?? "", coverImage: post?.coverImage ?? "", status: post?.status ?? "DRAFT" });
  const [previewUrl, setPreviewUrl] = useState(() => assetUrl(post?.coverImage));
  const [uploading, setUploading] = useState(false);
  useEffect(() => () => { if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  const save = useMutation({ mutationFn: () => post ? api.patch(`/posts/${post.id}`, form) : api.post("/posts", form), onSuccess: () => { toast.success(post ? "Post updated" : "Post created"); qc.invalidateQueries({ queryKey: ["managed-posts"] }); router.push("/dashboard"); }, onError: e => toast.error(errorMessage(e)) });
  const upload = async (file?: File) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) { toast.error("Only PNG, JPG, and JPEG images are accepted"); return; }
    if (file.size >= MAX_IMAGE_SIZE) { toast.error("Image must be smaller than 1 MB"); return; }
    const localUrl = URL.createObjectURL(file); setPreviewUrl(localUrl); setUploading(true);
    try { const body = new FormData(); body.append("image", file); const { data } = await api.post<{ url: string }>("/uploads", body); setForm(v => ({ ...v, coverImage: data.url })); setPreviewUrl(data.url); toast.success("Image uploaded"); }
    catch (e) { setPreviewUrl(assetUrl(form.coverImage)); toast.error(errorMessage(e)); }
    finally { setUploading(false); }
  };
  const removeCover = () => { setForm(v => ({ ...v, coverImage: "" })); setPreviewUrl(""); };
  const mayPublish = ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(user.role);
  return <Card className="mx-auto w-full max-w-4xl"><CardHeader><CardDescription className="font-semibold uppercase tracking-[.18em] text-primary">{post ? "Edit story" : "New story"}</CardDescription><CardTitle className="text-3xl">{post ? "Refine your draft" : "Share an idea"}</CardTitle></CardHeader>
    <CardContent><form className="grid gap-6" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
      <div className="grid gap-2"><Label htmlFor="title">Title</Label><Input id="title" required minLength={3} placeholder="A title readers will remember" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
      <div className="grid gap-2"><Label htmlFor="excerpt">Short excerpt</Label><Textarea id="excerpt" required minLength={10} rows={3} placeholder="Summarize the story in a sentence or two" value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} /></div>
      <div className="grid gap-2"><Label htmlFor="content">Story content</Label><Textarea id="content" required minLength={20} className="min-h-80 resize-y" placeholder="Tell your story…" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></div>
      <div className="grid gap-2"><Label htmlFor={fileId}>Cover image</Label><div className="overflow-hidden rounded-xl border border-dashed bg-muted/20">{previewUrl && <div className="relative aspect-video w-full border-b bg-muted"><Image src={previewUrl} alt="Cover image preview" fill className="object-cover" unoptimized={previewUrl.startsWith("blob:")} /><Button type="button" size="icon" variant="destructive" className="absolute right-3 top-3" onClick={removeCover} disabled={uploading} aria-label="Remove cover image"><X /></Button>{uploading && <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/70 font-medium"><LoaderCircle className="animate-spin" />Uploading…</div>}</div>}<div className="p-4"><div className="flex items-center gap-3"><Input id={fileId} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" className="file:text-foreground" disabled={uploading} onChange={e => { void upload(e.target.files?.[0]); e.currentTarget.value = ""; }} /><ImagePlus className="hidden size-5 shrink-0 text-muted-foreground sm:block" /></div><p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><FileImage className="size-3.5" />PNG, JPG or JPEG · smaller than 1 MB</p></div></div></div>
      <div className="grid gap-2"><Label>Status</Label><Select value={form.status} onValueChange={status => setForm({ ...form, status: status as typeof form.status })}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="DRAFT">Draft</SelectItem>{mayPublish && <SelectItem value="PUBLISHED">Published</SelectItem>}<SelectItem value="ARCHIVED">Archived</SelectItem></SelectContent></Select></div>
      <div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button><Button disabled={save.isPending || uploading}>{save.isPending ? <LoaderCircle className="animate-spin" /> : <Save />}{save.isPending ? "Saving…" : "Save story"}</Button></div>
    </form></CardContent>
  </Card>;
}
