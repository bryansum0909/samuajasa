// Tipe domain Samua Jasa — cermin kontrak API (docs/SPEC.md)

export type Role = "customer" | "technician" | "admin";

export interface SessionUser {
  uid: string;
  role: Role;
  name: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string | null;
  phone: string | null;
  avatarColor: string;
  createdAt: string;
}

export interface Area {
  id: string;
  slug: string;
  name: string;
  city: string;
  lat: number | null;
  lng: number | null;
  active: boolean;
  sort: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
  description: string;
  active: boolean;
  sort: number;
}

export type PriceModel = "fixed" | "starting" | "quote";

export interface Service {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  priceModel: PriceModel;
  price: number | null;
  unit: string | null;
  emergency: boolean;
  active: boolean;
  sort: number;
}

export type TechnicianStatus = "pending" | "verified" | "suspended";
export type Plan = "free" | "pro" | "premium";

export interface TechCard {
  id: string;
  slug: string;
  businessName: string;
  ownerName: string | null;
  avatarColor: string;
  rating: number;
  reviewCount: number;
  jobsDone: number;
  verified: boolean;
  available: boolean;
  emergency: boolean;
  featured: boolean;
  plan: Plan;
  startingPrice: number | null;
  responseTimeMin: number;
  specialties: string[];
  areas: { slug: string; name: string }[];
  distanceKm?: number;
  etaMin?: number;
}

export interface TechnicianFull extends TechCard {
  userId: string | null;
  bio: string;
  workHours: string;
  whatsapp: string;
  baseAreaId: string | null;
  status: TechnicianStatus;
  experienceYears: number;
  joinedAt: string;
}

export interface GalleryItem {
  id: string;
  label: string | null;
  color: string | null;
}

export interface Review {
  id: string;
  bookingId: string | null;
  technicianId: string;
  customerName: string;
  rating: number;
  punctuality: number | null;
  quality: number | null;
  priceFairness: number | null;
  attitude: number | null;
  comment: string;
  serviceName: string | null;
  createdAt: string;
  technicianName?: string;
}

export type BookingStatus =
  | "requested" | "technician_found" | "accepted" | "scheduled"
  | "on_the_way" | "arrived" | "working" | "completed"
  | "confirmed" | "reviewed" | "cancelled";

export type ScheduleType = "asap" | "today" | "tomorrow" | "date";
export type PaymentMethod = "cash" | "transfer" | "qris";

export interface Booking {
  id: string;
  code: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  technicianId: string | null;
  categoryId: string;
  serviceId: string | null;
  need: string;
  description: string;
  address: string;
  areaId: string | null;
  landmark: string | null;
  scheduleType: ScheduleType;
  scheduleDate: string | null;
  scheduleTime: string | null;
  status: BookingStatus;
  emergency: boolean;
  priceEstimate: number | null;
  finalPrice: number | null;
  paymentMethod: PaymentMethod | null;
  createdAt: string;
  updatedAt: string;
  // enrich opsional dari API
  serviceName?: string | null;
  areaName?: string | null;
  technicianName?: string | null;
  technicianSlug?: string | null;
  technicianWhatsapp?: string | null;
}

export interface BookingHistoryItem {
  id: string;
  bookingId: string;
  status: BookingStatus;
  note: string | null;
  createdAt: string;
}

export type JobStatus = "open" | "assigned" | "done" | "cancelled";

export interface Job {
  id: string;
  customerId: string | null;
  customerName: string;
  title: string;
  categoryId: string;
  description: string;
  areaId: string | null;
  address: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  scheduleType: ScheduleType;
  scheduleDate: string | null;
  photosCount: number;
  status: JobStatus;
  createdAt: string;
  quotesCount?: number;
  areaName?: string | null;
  categoryName?: string | null;
}

export type QuoteStatus = "pending" | "accepted" | "rejected";

export interface Quote {
  id: string;
  jobId: string;
  technicianId: string;
  price: number;
  durationEstimate: string;
  message: string;
  status: QuoteStatus;
  createdAt: string;
  technician?: TechCard;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  href: string | null;
  read: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: PaymentMethod;
  status: "pending" | "paid" | "refunded" | "failed";
  commissionPercent: number;
  commissionAmount: number;
  createdAt: string;
  bookingCode?: string;
}

export interface Meta {
  categories: Category[];
  areas: Area[];
  settings: {
    commissionPercent: number;
    whatsappAdmin: string;
    emergencyEnabled: boolean;
  };
  promo: { id: string; title: string; description: string } | null;
}

export interface AdminStats {
  customers: number;
  technicians: number;
  techPending: number;
  orders: number;
  ordersToday: number;
  revenue: number;
  commission: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  topServices: { name: string; count: number }[];
  topAreas: { name: string; count: number }[];
  topTechnicians: { businessName: string; slug: string; jobsDone: number; rating: number }[];
  recentReviews: Review[];
  ordersByDay: { date: string; count: number }[];
}

export interface TechOverview {
  profile: TechnicianFull;
  stats: {
    jobsDone: number;
    rating: number;
    reviewCount: number;
    earningsMonth: number;
    activeBookings: number;
    openJobs: number;
  };
  recentReviews: Review[];
  notifications: Notification[];
}
