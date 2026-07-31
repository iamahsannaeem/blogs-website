"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" }); const [busy, setBusy] = useState(false); const setSession = useAuthStore(s => s.setSession); const router = useRouter();
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setBusy(true); try { const { data } = await api.post("/auth/register", form); setSession(data.user, data.accessToken); toast.success("Account created"); router.push("/"); } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); } };
  return <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center justify-center p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle className="text-3xl">Create your account</CardTitle><CardDescription>New accounts start as viewers and can comment on stories.</CardDescription></CardHeader><CardContent><form className="grid gap-5" onSubmit={submit}><div className="grid gap-2"><Label htmlFor="name">Name</Label><Input id="name" autoComplete="name" required minLength={2} placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div><div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div><div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><p className="text-xs text-muted-foreground">Use at least 8 characters.</p></div><Button className="w-full" disabled={busy}><UserPlus />{busy ? "Creating account…" : "Create account"}</Button></form></CardContent><CardFooter className="justify-center text-sm text-muted-foreground">Already registered? <Button variant="link" className="px-1" asChild><Link href="/login">Sign in</Link></Button></CardFooter></Card></main>;
}
