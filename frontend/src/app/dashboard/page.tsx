"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { Post } from "@/types";

export default function Dashboard() {
  const qc=useQueryClient(); const {data,isLoading}=useQuery({queryKey:["managed-posts"],queryFn:()=>api.get<{items:Post[]}>("/posts/manage").then(r=>r.data)});
  const remove=useMutation({mutationFn:(id:string)=>api.delete(`/posts/${id}`),onSuccess:()=>{toast.success("Post deleted");qc.invalidateQueries({queryKey:["managed-posts"]})},onError:e=>toast.error(errorMessage(e))});
  return <div><div className="toolbar"><div><span className="eyebrow">Dashboard</span><h2>Your stories</h2></div><Link className="button" href="/dashboard/posts/new">New post</Link></div>
    {isLoading?<div className="empty">Loading…</div>:!data?.items.length?<div className="empty">You have no stories yet.</div>:<table className="table"><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{data.items.map(p=><tr key={p.id}><td>{p.title}</td><td>{p.status}</td><td>{p.updatedAt&&new Date(p.updatedAt).toLocaleDateString()}</td><td className="actions"><Link className="button secondary" href={`/dashboard/posts/${p.id}`}>Edit</Link><button className="button danger" onClick={()=>confirm("Delete this post?")&&remove.mutate(p.id)}>Delete</button></td></tr>)}</tbody></table>}
  </div>;
}
