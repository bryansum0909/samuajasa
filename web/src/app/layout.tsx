import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSession } from "@/lib/session";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Samua Jasa — Cari Teknisi & Jasa Terpercaya di Manado",
    template: "%s | Samua Jasa",
  },
  description:
    "Butuh Teknisi? Cari jasa terpercaya di Manado. Mulai dari instalasi listrik hingga berbagai kebutuhan rumah dan bisnis. Pesan teknisi lokal dengan mudah — cepat, transparan, terverifikasi.",
  keywords: [
    "jasa listrik manado", "teknisi listrik manado", "tukang listrik manado",
    "instalasi listrik manado", "jasa manado", "teknisi manado",
  ],
  openGraph: {
    siteName: "Samua Jasa",
    locale: "id_ID",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar session={session} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
