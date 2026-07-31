"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FileText, LoaderCircle, PenSquare, UsersRound } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useAuthStore } from "@/store/auth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, ready } = useAuthStore(); const router = useRouter(); const pathname = usePathname();
  useEffect(() => { if (ready && (!user || user.role === "VIEWER")) router.replace("/login"); }, [ready, user, router]);
  if (!ready || !user || user.role === "VIEWER") return <main className="flex min-h-[60vh] items-center justify-center gap-2 text-muted-foreground"><LoaderCircle className="animate-spin" />Checking access…</main>;
  const items = [{ label: "Posts", href: "/dashboard", icon: FileText, exact: true }, { label: "Write a story", href: "/dashboard/posts/new", icon: PenSquare }, ...(["SUPER_ADMIN", "ADMIN"].includes(user.role) ? [{ label: "People & roles", href: "/dashboard/users", icon: UsersRound }] : [])];
  return <SidebarProvider><Sidebar collapsible="icon"><SidebarHeader className="p-4"><span className="font-heading text-lg font-semibold group-data-[collapsible=icon]:hidden">Workspace</span></SidebarHeader><Separator /><SidebarContent><SidebarGroup><SidebarGroupLabel>Manage</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>{items.map(item => { const active = item.exact ? pathname === item.href : pathname.startsWith(item.href); return <SidebarMenuItem key={item.href}><SidebarMenuButton asChild isActive={active} tooltip={item.label}><Link href={item.href}><item.icon /><span>{item.label}</span></Link></SidebarMenuButton></SidebarMenuItem>; })}</SidebarMenu></SidebarGroupContent></SidebarGroup></SidebarContent></Sidebar><SidebarInset><div className="flex h-12 items-center border-b px-4 md:hidden"><SidebarTrigger /></div><main className="w-full p-4 sm:p-6 lg:p-10">{children}</main></SidebarInset></SidebarProvider>;
}
