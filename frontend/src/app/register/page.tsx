"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const setSession = useAuthStore(s => s.setSession); const router = useRouter();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try { const { data } = await api.post("/auth/register", form); setSession(data.user, data.accessToken); toast.success("Account created"); router.push("/"); }
    catch (e) { toast.error(errorMessage(e)); }
  };
  return <main className="container"><form className="form" onSubmit={submit}><h2>Create your account</h2><p className="muted">New accounts start as viewers and can comment on stories.</p>
    <label className="field">Name<input required minLength={2} value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></label>
    <label className="field">Email<input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label>
    <label className="field">Password<input type="password" required minLength={8} value={form.password} onChange={e => setForm({...form,password:e.target.value})}/></label>
    <button className="button">Create account</button><p>Already registered? <Link href="/login">Sign in</Link></p>
  </form></main>;
}
