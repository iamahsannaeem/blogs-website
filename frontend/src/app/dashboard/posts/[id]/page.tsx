"use client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { PostEditor } from "@/components/post-editor";
import { api } from "@/lib/api";
import type { Post } from "@/types";

export default function EditPost() {
  const { id } = useParams<{ id: string }>(); const { data, isLoading } = useQuery({ queryKey: ["managed-posts"], queryFn: () => api.get<{ items: Post[] }>("/posts/manage").then(r => r.data) });
  if (isLoading) return <Card><CardContent className="flex min-h-52 items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" />Loading story…</CardContent></Card>;
  const post = data?.items.find(item => item.id === id);
  return post ? <PostEditor post={post} /> : <Card><CardContent className="flex min-h-52 items-center justify-center"><CardTitle>Post not found.</CardTitle></CardContent></Card>;
}
