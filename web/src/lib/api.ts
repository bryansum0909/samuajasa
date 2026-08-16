import "server-only";
import { cookies } from "next/headers";

const API = process.env.API_URL ?? "http://127.0.0.1:4001/api/v1";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type ApiInit = Omit<RequestInit, "body"> & { body?: unknown; auth?: boolean };

/** Fetch server-side ke API Samua Jasa. Bearer diambil dari cookie sj_token. */
export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { body, auth = true, ...rest } = init;
  const headers = new Headers(rest.headers);
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (auth) {
    const token = (await cookies()).get("sj_token")?.value;
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${API}${path}`, {
    cache: "no-store",
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      (data as { error?: string }).error ?? `Terjadi kesalahan (${res.status})`,
      res.status
    );
  }
  return data as T;
}

/** Seperti api() tapi mengembalikan null bila gagal — untuk data opsional. */
export async function apiOrNull<T>(path: string, init: ApiInit = {}): Promise<T | null> {
  try {
    return await api<T>(path, init);
  } catch {
    return null;
  }
}
