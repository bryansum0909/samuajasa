import "server-only";
import { cookies } from "next/headers";
import type { SessionUser } from "./types";

/**
 * Baca sesi dari cookie sj_token (JWT dari API).
 * Payload hanya di-decode untuk kebutuhan UI — verifikasi tanda tangan
 * tetap dilakukan API pada setiap request.
 */
export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get("sj_token")?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8")
    ) as { uid?: string; role?: SessionUser["role"]; name?: string; exp?: number };
    if (!payload.uid || !payload.role) return null;
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return { uid: payload.uid, role: payload.role, name: payload.name ?? "" };
  } catch {
    return null;
  }
}
