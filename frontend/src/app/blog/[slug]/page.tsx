"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays, LoaderCircle, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, assetUrl, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Post } from "@/types";

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>(); const [content, setContent] = useState(""); const user = useAuthStore(s => s.user); const queryClient = useQueryClient();
  const { data: post, isLoading } = useQuery({ queryKey: ["post", slug], queryFn: () => api.get<Post>(`/posts/${slug}`).then(r => r.data) });
  const comment = useMutation({ mutationFn: () => api.post(`/posts/${post!.id}/comments`, { content }), onSuccess: () => { setContent(""); toast.success("Comment posted"); queryClient.invalidateQueries({ queryKey: ["post", slug] }); }, onError: e => toast.error(errorMessage(e)) });
  if (isLoading) return <main className="mx-auto max-w-3xl space-y-5 px-4 py-16"><Skeleton className="h-6 w-24" /><Skeleton className="h-16 w-full" /><Skeleton className="aspect-video w-full" /><Skeleton className="h-64 w-full" /></main>;
  if (!post) return <main className="mx-auto max-w-3xl px-4 py-20"><Card><CardContent className="flex min-h-52 flex-col items-center justify-center gap-3"><CardTitle>Story not found</CardTitle><Button asChild><Link href="/">Return to stories</Link></Button></CardContent></Card></main>;
  return <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-20"><article><Badge variant="secondary">Story</Badge><h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">{post.title}</h1><div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground"><span>{post.author}</span><span>·</span><span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{post.publishedAt && new Date(post.publishedAt).toLocaleDateString()}</span></div>{post.coverImage && <Image className="mt-10 max-h-[520px] w-full rounded-xl border object-cover" src={assetUrl(post.coverImage)} alt={post.title} width={1100} height={620} priority />}<div className="my-12 whitespace-pre-wrap font-heading text-lg leading-8 sm:text-xl">{post.content}</div>
    <Separator /><section className="mt-10"><div className="mb-6 flex items-center gap-2"><MessageCircle className="size-5 text-primary" /><h2 className="text-2xl font-semibold">Conversation</h2><Badge variant="outline">{post.comments?.length ?? 0}</Badge></div>{user ? <Card className="mb-8"><CardHeader><CardTitle className="text-lg">Join the conversation</CardTitle><CardDescription>Share a thoughtful response to this story.</CardDescription></CardHeader><CardContent><form className="grid gap-3" onSubmit={e => { e.preventDefault(); comment.mutate(); }}><Label htmlFor="comment">Comment</Label><Textarea id="comment" required minLength={2} rows={4} placeholder="What are your thoughts?" value={content} onChange={e => setContent(e.target.value)} /><Button className="justify-self-end" disabled={comment.isPending}>{comment.isPending ? <LoaderCircle className="animate-spin" /> : <Send />}{comment.isPending ? "Posting…" : "Post comment"}</Button></form></CardContent></Card> : <Card className="mb-8"><CardContent className="flex items-center justify-between gap-4"><p className="text-sm text-muted-foreground">Sign in to join the conversation.</p><Button asChild><Link href="/login">Sign in</Link></Button></CardContent></Card>}
      <div className="space-y-4">{post.comments?.map(item => <Card key={item.id}><CardContent className="flex gap-3"><Avatar><AvatarFallback>{item.author.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{item.author}</p><time className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.content}</p></div></CardContent></Card>)}</div>
    </section></article></main>;
}
