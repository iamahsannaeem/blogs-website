"use client";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Feather } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, assetUrl } from "@/lib/api";
import type { Post } from "@/types";

export default function Home() {
  const { data, isLoading } = useQuery({ queryKey: ["posts"], queryFn: () => api.get<{ items: Post[] }>("/posts").then(r => r.data) });
  return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20"><section className="max-w-3xl py-10 sm:py-20"><Badge variant="secondary" className="gap-1.5"><Feather className="size-3.5" />A thoughtful publishing space</Badge><h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-7xl">Ideas grow when they’re shared.</h1><p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">Read practical stories, lessons, and perspectives from our community.</p><Button className="mt-8" asChild><a href="#latest">Explore stories<ArrowRight /></a></Button></section>
    <section id="latest" className="scroll-mt-24"><div className="mb-7 flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Fresh perspectives</p><h2 className="mt-1 text-3xl font-semibold">Latest stories</h2></div></div>
      {isLoading ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map(i => <Card key={i} className="overflow-hidden pt-0"><Skeleton className="aspect-video w-full rounded-none" /><CardHeader><Skeleton className="h-4 w-1/2" /><Skeleton className="h-7 w-4/5" /></CardHeader><CardContent><Skeleton className="h-16 w-full" /></CardContent></Card>)}</div> : !data?.items.length ? <Card><CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center"><div className="rounded-full bg-muted p-4"><BookOpen className="size-8 text-muted-foreground" /></div><CardTitle>No published stories yet</CardTitle><CardDescription>Fresh ideas will appear here as soon as they are published.</CardDescription></CardContent></Card> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.items.map(post => <Card key={post.id} className="group overflow-hidden pt-0 transition-shadow hover:shadow-lg"><Link href={`/blog/${post.slug}`} className="block overflow-hidden">{post.coverImage ? <Image className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105" src={assetUrl(post.coverImage)} alt={post.title} width={640} height={360} /> : <div className="flex aspect-video items-center justify-center bg-muted"><BookOpen className="size-10 text-muted-foreground/50" /></div>}</Link><CardHeader><CardDescription className="flex items-center gap-2"><span>{post.author}</span><span>·</span><span className="flex items-center gap-1"><CalendarDays className="size-3.5" />{post.publishedAt && new Date(post.publishedAt).toLocaleDateString()}</span></CardDescription><CardTitle className="text-2xl"><Link href={`/blog/${post.slug}`}>{post.title}</Link></CardTitle></CardHeader><CardContent><p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p></CardContent><CardFooter><Button variant="link" className="px-0" asChild><Link href={`/blog/${post.slug}`}>Read story<ArrowRight /></Link></Button></CardFooter></Card>)}</div>}
    </section>
  </main>;
}
