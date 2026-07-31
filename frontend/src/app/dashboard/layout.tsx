"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthStore } from "@/store/auth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, ready } = useAuthStore(); const router = useRouter();
  useEffect(()=>{if(ready && (!user || user.role==="VIEWER")) router.replace("/login")},[ready,user,router]);
  if (!ready || !user || user.role === "VIEWER") return <main className="container empty">Checking access…</main>;
  return <main className="container dashboard"><aside className="sidebar"><h3>Workspace</h3><Link href="/dashboard">Posts</Link><Link href="/dashboard/posts/new">Write a story</Link>{["SUPER_ADMIN","ADMIN"].includes(user.role)&&<Link href="/dashboard/users">People & roles</Link>}</aside><section>{children}</section></main>;
}
