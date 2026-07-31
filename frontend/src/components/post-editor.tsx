"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Post } from "@/types";

export function PostEditor({ post }: { post?: Post }) {
  const user=useAuthStore(s=>s.user)!; const router=useRouter(); const qc=useQueryClient();
  const [form,setForm]=useState({title:post?.title??"",excerpt:post?.excerpt??"",content:post?.content??"",coverImage:post?.coverImage??"",status:post?.status??"DRAFT"});
  const [uploading,setUploading]=useState(false);
  const save=useMutation({mutationFn:()=>post?api.patch(`/posts/${post.id}`,form):api.post("/posts",form),onSuccess:()=>{toast.success(post?"Post updated":"Post created");qc.invalidateQueries({queryKey:["managed-posts"]});router.push("/dashboard")},onError:e=>toast.error(errorMessage(e))});
  const upload=async(file?:File)=>{if(!file)return;setUploading(true);try{const body=new FormData();body.append("image",file);const {data}=await api.post("/uploads",body);setForm(v=>({...v,coverImage:data.url}));toast.success("Image uploaded")}catch(e){toast.error(errorMessage(e))}finally{setUploading(false)}};
  const mayPublish=["SUPER_ADMIN","ADMIN","EDITOR"].includes(user.role);
  return <form className="form editor" onSubmit={e=>{e.preventDefault();save.mutate()}}><span className="eyebrow">{post?"Edit story":"New story"}</span><h2>{post?"Refine your draft":"Share an idea"}</h2>
    <label className="field">Title<input required minLength={3} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
    <label className="field">Short excerpt<textarea required minLength={10} value={form.excerpt} onChange={e=>setForm({...form,excerpt:e.target.value})}/></label>
    <label className="field">Story content<textarea required minLength={20} value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/></label>
    <label className="field">Cover image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e=>upload(e.target.files?.[0])}/><small>{uploading?"Uploading…":form.coverImage||"Maximum 5 MB"}</small></label>
    <label className="field">Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value as typeof form.status})}><option value="DRAFT">Draft</option>{mayPublish&&<option value="PUBLISHED">Published</option>}<option value="ARCHIVED">Archived</option></select></label>
    <button className="button" disabled={save.isPending||uploading}>{save.isPending?"Saving…":"Save story"}</button>
  </form>;
}
