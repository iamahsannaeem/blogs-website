"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, assetUrl, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Post } from "@/types";

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>(); const [content, setContent] = useState("");
  const user = useAuthStore(s => s.user); const queryClient = useQueryClient();
  const { data: post, isLoading } = useQuery({ queryKey:["post",slug], queryFn:()=>api.get<Post>(`/posts/${slug}`).then(r=>r.data) });
  const comment = useMutation({
    mutationFn:()=>api.post(`/posts/${post!.id}/comments`,{content}),
    onSuccess:()=>{setContent("");toast.success("Comment posted");queryClient.invalidateQueries({queryKey:["post",slug]});},
    onError:e=>toast.error(errorMessage(e))
  });
  if (isLoading) return <main className="container empty">Loading…</main>;
  if (!post) return <main className="container empty">Story not found.</main>;
  return <main className="container"><article className="article"><span className="eyebrow">Story</span><h1>{post.title}</h1><p className="muted">{post.author} · {post.publishedAt && new Date(post.publishedAt).toLocaleDateString()}</p>
    {post.coverImage && <Image className="articleCover" src={assetUrl(post.coverImage)} alt="" width={1100} height={620}/>}<div className="content">{post.content}</div>
    <section className="comments"><h2>Conversation</h2>{user ? <form onSubmit={e=>{e.preventDefault();comment.mutate()}}><label className="field">Add a comment<textarea required minLength={2} value={content} onChange={e=>setContent(e.target.value)}/></label><button className="button">Post comment</button></form> : <p><Link href="/login">Sign in</Link> to join the conversation.</p>}
      {post.comments?.map(item=><div className="comment" key={item.id}><strong>{item.author}</strong><p>{item.content}</p><span className="meta">{new Date(item.createdAt).toLocaleString()}</span></div>)}
    </section></article></main>;
}
