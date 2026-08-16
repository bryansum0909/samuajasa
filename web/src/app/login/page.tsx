import type { Metadata } from "next";
import LoginForm from "@/components/account/LoginForm";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke akun Samua Jasa Anda untuk memesan jasa, memantau booking, dan mengelola kebutuhan Anda di Manado.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <LoginForm next={next} />
    </div>
  );
}
