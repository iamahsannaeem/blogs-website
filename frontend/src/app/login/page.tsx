"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const setSession = useAuthStore(s => s.setSession);
  const router = useRouter();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true);
    try { const { data } = await api.post("/auth/login", form); setSession(data.user, data.accessToken); toast.success("Welcome back"); router.push(data.user.role === "VIEWER" ? "/" : "/dashboard"); }
    catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };
  return <main className="container"><form className="form" onSubmit={submit}><h2>Welcome back</h2><p className="muted">Sign in to write, manage, or comment.</p>
    <label className="field">Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email:e.target.value })} /></label>
    <label className="field">Password<input type="password" required minLength={8} value={form.password} onChange={e => setForm({ ...form, password:e.target.value })} /></label>
    <button className="button" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><p>New here? <Link href="/register">Create an account</Link></p>
  </form></main>;
}
