"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Edit3, FilePlus2, FileText, LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import type { Post } from "@/types";

export default function Dashboard() {
  const qc = useQueryClient(); const { data, isLoading } = useQuery({ queryKey: ["managed-posts"], queryFn: () => api.get<{ items: Post[] }>("/posts/manage").then(r => r.data) });
  const remove = useMutation({ mutationFn: (id: string) => api.delete(`/posts/${id}`), onSuccess: () => { toast.success("Post deleted"); qc.invalidateQueries({ queryKey: ["managed-posts"] }); }, onError: e => toast.error(errorMessage(e)) });
  return <div className="mx-auto max-w-6xl space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Dashboard</p><h1 className="mt-1 text-3xl font-semibold">Your stories</h1><p className="mt-1 text-sm text-muted-foreground">Draft, publish, and manage your writing.</p></div><Button asChild><Link href="/dashboard/posts/new"><FilePlus2 />New post</Link></Button></div>
    {isLoading ? <Card><CardContent className="flex min-h-52 items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" />Loading stories…</CardContent></Card> : !data?.items.length ? <Card><CardContent className="flex min-h-64 flex-col items-center justify-center gap-4 text-center"><div className="rounded-full bg-muted p-4"><FileText className="size-7 text-muted-foreground" /></div><div><h2 className="text-xl font-semibold">No stories yet</h2><p className="text-sm text-muted-foreground">Create your first post to get started.</p></div><Button asChild><Link href="/dashboard/posts/new"><FilePlus2 />Write a story</Link></Button></CardContent></Card> : <Card className="overflow-hidden py-0"><Table><TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{data.items.map(p => <TableRow key={p.id}><TableCell className="max-w-72 font-medium">{p.title}</TableCell><TableCell><Badge variant={p.status === "PUBLISHED" ? "default" : p.status === "ARCHIVED" ? "secondary" : "outline"}>{(p.status ?? "DRAFT").toLowerCase()}</Badge></TableCell><TableCell className="text-muted-foreground">{p.updatedAt && new Date(p.updatedAt).toLocaleDateString()}</TableCell><TableCell><div className="flex justify-end gap-2"><Button size="sm" variant="outline" asChild><Link href={`/dashboard/posts/${p.id}`}><Edit3 />Edit</Link></Button><AlertDialog><AlertDialogTrigger asChild><Button size="sm" variant="destructive"><Trash2 />Delete</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete “{p.title}”?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. The story and its comments will be permanently removed.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={() => remove.mutate(p.id)}>Delete story</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></TableCell></TableRow>)}</TableBody></Table></Card>}
  </div>;
}
