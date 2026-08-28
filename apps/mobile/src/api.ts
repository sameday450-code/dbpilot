import * as SecureStore from "expo-secure-store";
const apiBase = process.env.EXPO_PUBLIC_API_URL;
if (!apiBase) console.warn("EXPO_PUBLIC_API_URL is required to connect the Parcel API.");
export type Session = { accessToken: string; refreshToken: string };
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> { const token = await SecureStore.getItemAsync("access_token"); const response = await fetch(`${apiBase}/api/v1${path}`, { ...init, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers } }); if (!response.ok) { const body = await response.json().catch(() => null); throw new Error(body?.error?.message ?? "Request failed"); } return response.status === 204 ? undefined as T : response.json() as Promise<T>; }
export async function saveSession(session: Session) { await Promise.all([SecureStore.setItemAsync("access_token", session.accessToken), SecureStore.setItemAsync("refresh_token", session.refreshToken)]); }
export async function clearSession() { await Promise.all([SecureStore.deleteItemAsync("access_token"), SecureStore.deleteItemAsync("refresh_token")]); }
