"use client";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { api, assetUrl } from "@/lib/api";
import type { Post } from "@/types";

export default function Home() {
  const { data, isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: () => api.get<{ items: Post[] }>("/posts").then(r => r.data)
  });
  return <main className="container"><section className="hero"><span className="eyebrow">A thoughtful publishing space</span><h1>Ideas grow when they’re shared.</h1><p className="muted">Read practical stories, lessons, and perspectives from our community.</p></section>
    <h2>Latest stories</h2>
    {isLoading ? <div className="empty">Loading stories…</div> : !data?.items.length ? <div className="empty">No published stories yet.</div> :
      <div className="grid">{data.items.map(post => <Link className="card" href={`/blog/${post.slug}`} key={post.id}>
        {post.coverImage ? <Image className="cover" src={assetUrl(post.coverImage)} alt="" width={640} height={360} /> : <div className="cover" />}
        <div className="cardBody"><span className="meta">{post.author} · {post.publishedAt && new Date(post.publishedAt).toLocaleDateString()}</span><h3>{post.title}</h3><p className="muted">{post.excerpt}</p></div>
      </Link>)}</div>}
  </main>;
}
