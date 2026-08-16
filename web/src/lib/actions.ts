"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, ApiError } from "./api";
import type { Booking, Job, Quote, Review, Role, ScheduleType, User } from "./types";

export type FormState = { error?: string } | null;

async function setToken(token: string) {
  (await cookies()).set("sj_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 3600,
    path: "/",
  });
}

function dashboardFor(role: Role): string {
  return role === "admin" ? "/admin" : role === "technician" ? "/mitra" : "/akun";
}

function pesanError(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  return "Tidak dapat terhubung ke server. Coba lagi sebentar lagi.";
}

// ---------------- AUTH ----------------

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");
  if (!email || !password) return { error: "Email dan password wajib diisi." };
  let role: Role;
  try {
    const res = await api<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    await setToken(res.token);
    role = res.user.role;
  } catch (e) {
    return { error: pesanError(e) };
  }
  redirect(next || dashboardFor(role));
}

/** Quick login akun demo (tombol di /login). */
export async function loginDemo(role: Role): Promise<void> {
  const creds: Record<Role, { email: string; password: string }> = {
    customer: { email: "customer@demo.samuajasa.id", password: "demo1234" },
    technician: { email: "teknisi@demo.samuajasa.id", password: "demo1234" },
    admin: { email: "admin@samuajasa.id", password: "admin1234" },
  };
  const res = await api<{ token: string; user: User }>("/auth/login", {
    method: "POST",
    body: creds[role],
    auth: false,
  });
  await setToken(res.token);
  redirect(dashboardFor(role));
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const body = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
  if (!body.name || !body.email || !body.password)
    return { error: "Nama, email, dan password wajib diisi." };
  if (body.password.length < 8) return { error: "Password minimal 8 karakter." };
  try {
    const res = await api<{ token: string }>("/auth/register", {
      method: "POST",
      body,
      auth: false,
    });
    await setToken(res.token);
  } catch (e) {
    return { error: pesanError(e) };
  }
  redirect("/akun");
}

export async function registerTechnician(_prev: FormState, formData: FormData): Promise<FormState> {
  const specialties = String(formData.get("specialties") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const body = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    businessName: String(formData.get("businessName") ?? "").trim(),
    bio: String(formData.get("bio") ?? "").trim(),
    specialties,
    startingPrice: Number(formData.get("startingPrice") ?? 0) || null,
    whatsapp: String(formData.get("whatsapp") ?? "").trim(),
    areaIds: formData.getAll("areaIds").map(String),
    serviceIds: formData.getAll("serviceIds").map(String),
    experienceYears: Number(formData.get("experienceYears") ?? 1) || 1,
  };
  if (!body.name || !body.email || !body.password || !body.businessName || !body.whatsapp)
    return { error: "Lengkapi nama, email, password, nama usaha, dan nomor WhatsApp." };
  if (body.password.length < 8) return { error: "Password minimal 8 karakter." };
  if (body.areaIds.length === 0) return { error: "Pilih minimal satu area layanan." };
  try {
    const res = await api<{ token: string }>("/auth/register-technician", {
      method: "POST",
      body,
      auth: false,
    });
    await setToken(res.token);
  } catch (e) {
    return { error: pesanError(e) };
  }
  redirect("/mitra?baru=1");
}

export async function logout(): Promise<void> {
  (await cookies()).delete("sj_token");
  redirect("/");
}

// ---------------- BOOKING ----------------

export interface BookingInput {
  customerName: string;
  customerPhone: string;
  technicianId?: string | null;
  categoryId: string;
  serviceId?: string | null;
  need: string;
  description: string;
  address: string;
  areaId: string;
  landmark?: string;
  scheduleType: ScheduleType;
  scheduleDate?: string | null;
  scheduleTime?: string | null;
  emergency?: boolean;
  photoLabels?: string[];
}

export async function createBooking(input: BookingInput): Promise<{ error: string } | never> {
  let id: string;
  try {
    const res = await api<{ booking: Booking }>("/bookings", { method: "POST", body: input });
    id = res.booking.id;
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/booking/${id}?baru=1`);
}

export async function cancelBooking(id: string, reason?: string): Promise<{ error: string } | undefined> {
  try {
    await api(`/bookings/${id}/cancel`, { method: "POST", body: { reason } });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
}

export async function submitReview(bookingId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const num = (k: string) => Number(formData.get(k) ?? 0) || 0;
  const body = {
    rating: num("rating"),
    punctuality: num("punctuality") || num("rating"),
    quality: num("quality") || num("rating"),
    priceFairness: num("priceFairness") || num("rating"),
    attitude: num("attitude") || num("rating"),
    comment: String(formData.get("comment") ?? "").trim(),
  };
  if (body.rating < 1) return { error: "Pilih rating bintang terlebih dahulu." };
  try {
    await api<{ review: Review }>(`/bookings/${bookingId}/review`, { method: "POST", body });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/booking/${bookingId}?ulasan=1`);
}

/** Cari teknisi darurat terdekat (fitur "Butuh Teknisi Sekarang"). */
export async function findEmergency(
  areaId: string,
  need: string
): Promise<{ matches: import("./types").TechCard[] } | { error: string }> {
  try {
    return await api<{ matches: import("./types").TechCard[] }>("/emergency", {
      method: "POST",
      body: { areaId, need },
    });
  } catch (e) {
    return { error: pesanError(e) };
  }
}

// ---------------- JOBS & QUOTES ----------------

export async function createJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const body = {
    customerName: String(formData.get("customerName") ?? "").trim(),
    title: String(formData.get("title") ?? "").trim(),
    categoryId: String(formData.get("categoryId") ?? ""),
    description: String(formData.get("description") ?? "").trim(),
    areaId: String(formData.get("areaId") ?? ""),
    address: String(formData.get("address") ?? "").trim() || null,
    budgetMin: Number(formData.get("budgetMin") ?? 0) || null,
    budgetMax: Number(formData.get("budgetMax") ?? 0) || null,
    scheduleType: (String(formData.get("scheduleType") ?? "asap") || "asap") as ScheduleType,
    scheduleDate: String(formData.get("scheduleDate") ?? "") || null,
    photosCount: Number(formData.get("photosCount") ?? 0) || 0,
  };
  if (!body.title || !body.categoryId || !body.areaId)
    return { error: "Judul, kategori, dan lokasi wajib diisi." };
  let id: string;
  try {
    const res = await api<{ job: Job }>("/jobs", { method: "POST", body });
    id = res.job.id;
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/jobs");
  redirect(`/jobs/${id}?baru=1`);
}

export async function submitQuote(jobId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const body = {
    price: Number(formData.get("price") ?? 0),
    durationEstimate: String(formData.get("durationEstimate") ?? "").trim(),
    message: String(formData.get("message") ?? "").trim(),
  };
  if (!body.price || body.price < 1000) return { error: "Masukkan harga penawaran yang valid." };
  try {
    await api<{ quote: Quote }>(`/tech/jobs/${jobId}/quotes`, { method: "POST", body });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/mitra/jobs?tawar=1`);
}

export async function acceptQuote(quoteId: string): Promise<{ error: string } | undefined> {
  try {
    await api(`/quotes/${quoteId}/accept`, { method: "POST", body: {} });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
}

// ---------------- TEKNISI ----------------

export async function toggleAvailability(available: boolean): Promise<void> {
  await api("/tech/availability", { method: "POST", body: { available } });
  revalidatePath("/mitra", "layout");
}

export async function updateBookingStatus(
  bookingId: string,
  status: string,
  note?: string
): Promise<{ error: string } | undefined> {
  try {
    await api(`/tech/bookings/${bookingId}/status`, { method: "PATCH", body: { status, note } });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/", "layout");
}

export async function updateTechProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const specialties = String(formData.get("specialties") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const body = {
    bio: String(formData.get("bio") ?? "").trim(),
    specialties,
    startingPrice: Number(formData.get("startingPrice") ?? 0) || null,
    workHours: String(formData.get("workHours") ?? "").trim(),
    emergency: formData.get("emergency") === "on",
    areaIds: formData.getAll("areaIds").map(String),
    serviceIds: formData.getAll("serviceIds").map(String),
  };
  try {
    await api("/tech/profile", { method: "PATCH", body });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/mitra", "layout");
  return null;
}

// ---------------- CUSTOMER ----------------

export async function toggleFavorite(techId: string, isFav: boolean): Promise<void> {
  await api(`/me/favorites/${techId}`, { method: isFav ? "DELETE" : "PUT" });
  revalidatePath("/akun", "layout");
}

export async function markNotificationsRead(): Promise<void> {
  await api("/me/notifications/read", { method: "POST", body: {} });
  revalidatePath("/akun", "layout");
}

// ---------------- ADMIN ----------------

export async function adminPatchTechnician(
  id: string,
  patch: { status?: string; verified?: boolean; featured?: boolean; plan?: string }
): Promise<{ error: string } | undefined> {
  try {
    await api(`/admin/technicians/${id}`, { method: "PATCH", body: patch });
  } catch (e) {
    return { error: pesanError(e) };
  }
  revalidatePath("/admin", "layout");
}

export async function adminDeleteReview(id: string): Promise<void> {
  await api(`/admin/reviews/${id}`, { method: "DELETE" });
  revalidatePath("/admin", "layout");
}

export async function adminSaveSetting(key: string, value: unknown): Promise<void> {
  await api("/admin/settings", { method: "PUT", body: { key, value } });
  revalidatePath("/admin", "layout");
}

export async function adminPatchCategory(id: string, patch: { active?: boolean }): Promise<void> {
  await api(`/admin/categories/${id}`, { method: "PATCH", body: patch });
  revalidatePath("/admin", "layout");
}

export async function adminPatchService(
  id: string,
  patch: { active?: boolean; price?: number | null; name?: string }
): Promise<void> {
  await api(`/admin/services/${id}`, { method: "PATCH", body: patch });
  revalidatePath("/admin", "layout");
}
