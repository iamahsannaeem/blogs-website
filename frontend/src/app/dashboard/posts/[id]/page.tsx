"use client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { PostEditor } from "@/components/post-editor";
import { api } from "@/lib/api";
import type { Post } from "@/types";

export default function EditPost(){
  const {id}=useParams<{id:string}>();
  const {data,isLoading}=useQuery({queryKey:["managed-posts"],queryFn:()=>api.get<{items:Post[]}>("/posts/manage").then(r=>r.data)});
  if(isLoading)return <div className="empty">Loading…</div>;
  const post=data?.items.find(item=>item.id===id);
  return post?<PostEditor post={post}/>:<div className="empty">Post not found.</div>;
}
