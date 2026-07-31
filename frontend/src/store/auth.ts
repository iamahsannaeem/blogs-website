"use client";
import { create } from "zustand";
import type { User } from "@/types";

type AuthState = {
  user: User | null; accessToken: string | null; ready: boolean;
  setSession: (user: User, accessToken: string) => void;
  setToken: (accessToken: string) => void;
  clear: () => void; setReady: (ready: boolean) => void;
};
export const useAuthStore = create<AuthState>((set) => ({
  user: null, accessToken: null, ready: false,
  setSession: (user, accessToken) => set({ user, accessToken, ready: true }),
  setToken: (accessToken) => set({ accessToken }),
  clear: () => set({ user: null, accessToken: null, ready: true }),
  setReady: (ready) => set({ ready })
}));
