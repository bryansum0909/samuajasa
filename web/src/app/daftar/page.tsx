import type { Metadata } from "next";
import RegisterForm from "@/components/account/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar",
  description:
    "Buat akun Samua Jasa gratis untuk memesan teknisi dan jasa terpercaya di Manado dengan mudah.",
};

export default function DaftarPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <RegisterForm />
    </div>
  );
}
