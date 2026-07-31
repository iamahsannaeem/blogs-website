"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Role, User } from "@/types";

export default function UsersPage() {
  const actor = useAuthStore(s => s.user)!; const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["users"], queryFn: () => api.get<{ items: User[] }>("/users").then(r => r.data) });
  const update = useMutation({ mutationFn: ({ id, ...body }: { id: string; role?: Role; isActive?: boolean }) => api.patch(`/users/${id}`, body), onSuccess: () => { toast.success("User updated"); qc.invalidateQueries({ queryKey: ["users"] }); }, onError: e => toast.error(errorMessage(e)) });
  const roles: Role[] = actor.role === "SUPER_ADMIN" ? ["SUPER_ADMIN", "ADMIN", "EDITOR", "WRITER", "VIEWER"] : ["EDITOR", "WRITER", "VIEWER"];
  return <div className="mx-auto max-w-6xl space-y-6"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Access control</p><h1 className="mt-1 text-3xl font-semibold">People & roles</h1><p className="mt-1 text-sm text-muted-foreground">Control publishing permissions and account access.</p></div>
    {isLoading ? <Card><CardContent className="flex min-h-52 items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" />Loading people…</CardContent></Card> : !data?.items.length ? <Card><CardContent className="flex min-h-52 flex-col items-center justify-center gap-2 text-muted-foreground"><UsersRound className="size-8" />No users found.</CardContent></Card> : <Card className="overflow-hidden py-0"><Table><TableHeader><TableRow><TableHead>Person</TableHead><TableHead>Role</TableHead><TableHead>Active</TableHead></TableRow></TableHeader><TableBody>{data.items.map(user => { const disabled = user.id === actor.id || (actor.role !== "SUPER_ADMIN" && user.role === "SUPER_ADMIN"); return <TableRow key={user.id}><TableCell><div className="flex items-center gap-3"><Avatar><AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><div><p className="font-medium">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></div></div></TableCell><TableCell><Select disabled={disabled} value={user.role} onValueChange={role => update.mutate({ id: user.id, role: role as Role })}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent>{roles.includes(user.role) && roles.map(role => <SelectItem value={role} key={role}>{role.replace("_", " ")}</SelectItem>)}{!roles.includes(user.role) && <SelectItem value={user.role}>{user.role.replace("_", " ")}</SelectItem>}</SelectContent></Select></TableCell><TableCell><div className="flex items-center gap-2"><Checkbox id={`active-${user.id}`} checked={user.isActive} disabled={user.id === actor.id} onCheckedChange={checked => update.mutate({ id: user.id, isActive: checked === true })} /><label htmlFor={`active-${user.id}`} className="text-sm">{user.isActive ? "Active" : "Inactive"}</label></div></TableCell></TableRow>; })}</TableBody></Table></Card>}
  </div>;
}
