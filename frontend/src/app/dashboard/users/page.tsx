"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { Role, User } from "@/types";

export default function UsersPage(){
  const actor=useAuthStore(s=>s.user)!;const qc=useQueryClient();
  const {data}=useQuery({queryKey:["users"],queryFn:()=>api.get<{items:User[]}>("/users").then(r=>r.data)});
  const update=useMutation({mutationFn:({id,...body}:{id:string;role?:Role;isActive?:boolean})=>api.patch(`/users/${id}`,body),onSuccess:()=>{toast.success("User updated");qc.invalidateQueries({queryKey:["users"]})},onError:e=>toast.error(errorMessage(e))});
  const roles:Role[]=actor.role==="SUPER_ADMIN"?["SUPER_ADMIN","ADMIN","EDITOR","WRITER","VIEWER"]:["EDITOR","WRITER","VIEWER"];
  return <div><div className="toolbar"><div><span className="eyebrow">Access control</span><h2>People & roles</h2></div></div><table className="table"><thead><tr><th>Person</th><th>Role</th><th>Active</th></tr></thead><tbody>{data?.items.map(user=><tr key={user.id}><td><strong>{user.name}</strong><br/><span className="meta">{user.email}</span></td><td><select disabled={user.id===actor.id||(actor.role!=="SUPER_ADMIN"&&user.role==="SUPER_ADMIN")} value={user.role} onChange={e=>update.mutate({id:user.id,role:e.target.value as Role})}>{roles.includes(user.role)&&roles.map(role=><option key={role}>{role}</option>)}{!roles.includes(user.role)&&<option>{user.role}</option>}</select></td><td><input type="checkbox" checked={user.isActive} disabled={user.id===actor.id} onChange={e=>update.mutate({id:user.id,isActive:e.target.checked})}/></td></tr>)}</tbody></table></div>;
}
