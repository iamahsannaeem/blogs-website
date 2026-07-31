"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PenLine } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function Header() {
  const { user, clear } = useAuthStore();
  const router = useRouter();
  const logout = async () => { await api.post("/auth/logout"); clear(); router.push("/"); };
  return <header className="header"><Link href="/" className="brand"><PenLine size={22} /> Inkspace</Link><nav>
    <Link href="/">Stories</Link>
    {user && user.role !== "VIEWER" && <Link href="/dashboard">Dashboard</Link>}
    {user ? <><span className="user">{user.name} · {user.role.replace("_", " ")}</span><button className="linkButton" onClick={logout}>Log out</button></> : <Link href="/login">Sign in</Link>}
  </nav></header>;
}
