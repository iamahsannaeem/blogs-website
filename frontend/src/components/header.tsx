"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronDown, LayoutDashboard, LogIn, LogOut, PenLine, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export function Header() {
  const { user, clear } = useAuthStore();
  const router = useRouter();
  const logout = async () => { await api.post("/auth/logout"); clear(); router.push("/"); };
  const initials = user?.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
  return <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
      <Button variant="ghost" className="gap-2 px-2 font-heading text-xl" asChild><Link href="/"><PenLine className="size-5 text-primary" />Inkspace</Link></Button>
      <nav className="flex items-center gap-1 sm:gap-2">
        <Button variant="ghost" asChild><Link href="/"><BookOpen className="size-4" /><span className="hidden sm:inline">Stories</span></Link></Button>
        {user && user.role !== "VIEWER" && <Button variant="ghost" asChild><Link href="/dashboard"><LayoutDashboard className="size-4" /><span className="hidden sm:inline">Dashboard</span></Link></Button>}
        {user ? <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2"><Avatar className="size-6"><AvatarFallback className="text-[10px]">{initials}</AvatarFallback></Avatar><span className="hidden max-w-32 truncate sm:inline">{user.name}</span><ChevronDown className="size-3.5" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56"><DropdownMenuLabel><span className="block truncate">{user.name}</span><span className="font-normal text-muted-foreground">{user.role.replace("_", " ")}</span></DropdownMenuLabel><DropdownMenuSeparator />{user.role !== "VIEWER" && <DropdownMenuItem asChild><Link href="/dashboard"><LayoutDashboard />Dashboard</Link></DropdownMenuItem>}<DropdownMenuItem onClick={logout} variant="destructive"><LogOut />Log out</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu> : <><Button variant="ghost" asChild><Link href="/register"><UserRound className="size-4" /><span className="hidden sm:inline">Register</span></Link></Button><Button asChild><Link href="/login"><LogIn className="size-4" />Sign in</Link></Button></>}
      </nav>
    </div>
  </header>;
}
