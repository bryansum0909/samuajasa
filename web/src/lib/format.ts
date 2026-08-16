import type { BookingStatus, PriceModel, ScheduleType } from "./types";

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function rupiah(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return "Rp" + new Intl.NumberFormat("id-ID").format(n);
}

export function priceLabel(model: PriceModel, price: number | null, unit?: string | null): string {
  if (model === "quote") return "Harga survei / penawaran";
  const base = model === "starting" ? `Mulai ${rupiah(price)}` : rupiah(price);
  return unit ? `${base} ${unit}` : base;
}

export function inisial(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function waLink(number: string, text: string): string {
  const clean = number.replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function tanggalID(iso: string | null | undefined, withTime = false): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  const date = d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  });
  if (!withTime) return date;
  const time = d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Makassar",
  });
  return `${date} ${time} WITA`;
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} hari lalu`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo} bulan lalu`;
  return `${Math.floor(mo / 12)} tahun lalu`;
}

export const STATUS_META: Record<BookingStatus, { label: string; cls: string; desc: string }> = {
  requested:        { label: "Menunggu Teknisi",  cls: "bg-primary/15 text-primary border-primary/30",  desc: "Permintaan Anda sudah masuk dan menunggu konfirmasi teknisi." },
  technician_found: { label: "Teknisi Ditemukan", cls: "bg-primary/15 text-primary border-primary/30",  desc: "Kami menemukan teknisi yang cocok untuk kebutuhan Anda." },
  accepted:         { label: "Diterima Teknisi",  cls: "bg-sky-400/15 text-sky-300 border-sky-400/30",  desc: "Teknisi menerima pesanan Anda." },
  scheduled:        { label: "Terjadwal",         cls: "bg-sky-400/15 text-sky-300 border-sky-400/30",  desc: "Kunjungan sudah dijadwalkan." },
  on_the_way:       { label: "Menuju Lokasi",     cls: "bg-accent/15 text-accent border-accent/30",     desc: "Teknisi sedang dalam perjalanan ke lokasi Anda." },
  arrived:          { label: "Tiba di Lokasi",    cls: "bg-accent/15 text-accent border-accent/30",     desc: "Teknisi sudah tiba di lokasi." },
  working:          { label: "Sedang Dikerjakan", cls: "bg-accent/15 text-accent border-accent/30",     desc: "Pekerjaan sedang berlangsung." },
  completed:        { label: "Selesai",           cls: "bg-success/15 text-success border-success/30",  desc: "Pekerjaan selesai. Silakan konfirmasi dan beri ulasan." },
  confirmed:        { label: "Dikonfirmasi",      cls: "bg-success/15 text-success border-success/30",  desc: "Anda sudah mengonfirmasi hasil pekerjaan." },
  reviewed:         { label: "Selesai & Diulas",  cls: "bg-success/15 text-success border-success/30",  desc: "Terima kasih atas ulasan Anda!" },
  cancelled:        { label: "Dibatalkan",        cls: "bg-danger/15 text-danger border-danger/30",     desc: "Booking ini dibatalkan." },
};

// Urutan progres normal untuk timeline booking
export const STATUS_FLOW: BookingStatus[] = [
  "requested", "accepted", "scheduled", "on_the_way", "arrived", "working", "completed", "reviewed",
];

export function scheduleLabel(type: ScheduleType, date?: string | null, time?: string | null): string {
  const t = time ? ` pukul ${time}` : "";
  switch (type) {
    case "asap": return "Secepatnya";
    case "today": return `Hari ini${t}`;
    case "tomorrow": return `Besok${t}`;
    case "date": return `${tanggalID(date)}${t}`;
  }
}

export function buildWaBookingText(opts: {
  nama: string; layanan: string; area?: string | null; kode?: string;
}): string {
  const lokasi = opts.area ? ` di ${opts.area}` : "";
  const kode = opts.kode ? ` Kode booking: ${opts.kode}.` : "";
  return `Halo, saya ${opts.nama} dari Samua Jasa. Saya membutuhkan ${opts.layanan}${lokasi}.${kode}`;
}
