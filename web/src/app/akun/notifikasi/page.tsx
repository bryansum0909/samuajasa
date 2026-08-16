import type { Metadata } from "next";
import Link from "next/link";
import { apiOrNull } from "@/lib/api";
import { markNotificationsRead } from "@/lib/actions";
import type { Notification } from "@/lib/types";
import { cn, timeAgo } from "@/lib/format";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Notifikasi",
  description: "Semua pemberitahuan terbaru seputar booking dan aktivitas akun Samua Jasa Anda.",
};

function NotifBody({ notif }: { notif: Notification }) {
  return (
    <>
      <span
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          notif.read ? "bg-line" : "bg-primary"
        )}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm", !notif.read && "font-semibold")}>{notif.title}</p>
        {notif.body && <p className="mt-0.5 text-sm text-muted">{notif.body}</p>}
        <p className="mt-1 text-xs text-muted/70">{timeAgo(notif.createdAt)}</p>
      </div>
      {notif.href && (
        <span className="mt-1 text-muted" aria-hidden>
          →
        </span>
      )}
    </>
  );
}

export default async function AkunNotifikasiPage() {
  const res = await apiOrNull<{ items: Notification[]; unread: number }>("/me/notifications");
  const notifications = res?.items ?? [];
  const unread = res?.unread ?? 0;

  return (
    <div>
      <SectionHeading
        title="Notifikasi"
        sub={unread > 0 ? `${unread} notifikasi belum dibaca.` : "Semua notifikasi sudah dibaca."}
        action={
          notifications.length > 0 ? (
            <form action={markNotificationsRead}>
              <Button type="submit" variant="secondary" size="sm" disabled={unread === 0}>
                Tandai semua dibaca
              </Button>
            </form>
          ) : undefined
        }
      />

      {res === null ? (
        <EmptyState
          icon="📡"
          title="Data belum dapat dimuat"
          desc="Kami tidak dapat terhubung ke server. Coba muat ulang halaman sebentar lagi."
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="Belum ada notifikasi"
          desc="Pemberitahuan status booking dan penawaran teknisi akan muncul di sini."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) =>
            n.href ? (
              <Link
                key={n.id}
                href={n.href}
                className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-primary/40"
              >
                <NotifBody notif={n} />
              </Link>
            ) : (
              <div
                key={n.id}
                className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4"
              >
                <NotifBody notif={n} />
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
