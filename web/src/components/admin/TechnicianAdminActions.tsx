"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { adminPatchTechnician } from "@/lib/actions";
import type { Plan, TechnicianStatus } from "@/lib/types";
import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/Form";

type Patch = { status?: string; verified?: boolean; featured?: boolean; plan?: string };

/** Aksi moderasi teknisi untuk admin — tombol menyesuaikan status saat ini. */
export default function TechnicianAdminActions({
  technicianId,
  status,
  featured,
  plan,
}: {
  technicianId: string;
  status: TechnicianStatus;
  featured: boolean;
  plan: Plan;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function patch(p: Patch, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    startTransition(async () => {
      const res = await adminPatchTechnician(technicianId, p);
      if (res?.error) {
        alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {status === "pending" && (
        <>
          <Button
            full
            disabled={isPending}
            onClick={() =>
              patch(
                { status: "verified", verified: true },
                "Approve teknisi ini? Profil akan tampil di listing publik dan dokumen pending otomatis disetujui."
              )
            }
          >
            ✓ Approve &amp; Verifikasi
          </Button>
          <Button
            full
            variant="danger"
            disabled={isPending}
            onClick={() =>
              patch(
                { status: "suspended" },
                "Tolak / suspend teknisi ini? Profil tidak akan tampil di listing publik."
              )
            }
          >
            Tolak / Suspend
          </Button>
        </>
      )}

      {status === "verified" && (
        <>
          <Button
            full
            variant="secondary"
            disabled={isPending}
            onClick={() => patch({ featured: !featured })}
          >
            {featured ? "★ Hapus dari Featured" : "☆ Jadikan Featured"}
          </Button>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Plan Berlangganan</span>
            <Select
              defaultValue={plan}
              disabled={isPending}
              onChange={(e) => patch({ plan: e.target.value })}
            >
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="premium">Premium</option>
            </Select>
          </label>
          <Button
            full
            variant="danger"
            disabled={isPending}
            onClick={() =>
              patch(
                { status: "suspended" },
                "Suspend teknisi ini? Profil akan disembunyikan dari listing publik."
              )
            }
          >
            Suspend
          </Button>
        </>
      )}

      {status === "suspended" && (
        <Button
          full
          disabled={isPending}
          onClick={() =>
            patch(
              { status: "verified", verified: true },
              "Aktifkan kembali teknisi ini? Profil akan tampil lagi di listing publik."
            )
          }
        >
          Aktifkan Kembali
        </Button>
      )}

      {isPending && <p className="text-center text-xs text-muted">Memproses…</p>}
    </div>
  );
}
