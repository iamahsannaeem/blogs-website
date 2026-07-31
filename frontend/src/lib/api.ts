import axios from "axios";
import { useAuthStore } from "@/store/auth";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api",
  withCredentials: true,
});
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
let refreshing: Promise<string> | null = null;
api.interceptors.response.use(undefined, async (error) => {
  const original = error.config;
  if (
    error.response?.status !== 401 ||
    original?._retry ||
    original?.url?.includes("/auth/")
  )
    throw error;
  original._retry = true;
  refreshing ??= api
    .post("/auth/refresh")
    .then(({ data }) => {
      useAuthStore.getState().setSession(data.user, data.accessToken);
      return data.accessToken;
    })
    .finally(() => {
      refreshing = null;
    });
  try {
    original.headers.Authorization = `Bearer ${await refreshing}`;
    return api(original);
  } catch (refreshError) {
    useAuthStore.getState().clear();
    throw refreshError;
  }
});
export const assetUrl = (path?: string | null) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_ASSET_URL ?? "http://localhost:4000"}${path}`;
};
export const errorMessage = (error: unknown) =>
  axios.isAxiosError(error)
    ? (error.response?.data?.message ?? error.message)
    : "Something went wrong";
