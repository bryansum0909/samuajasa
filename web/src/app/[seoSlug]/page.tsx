import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiOrNull } from "@/lib/api";
import { priceLabel } from "@/lib/format";
import type { Service, TechCard } from "@/lib/types";
import { getSeoPage, seoPages, seoPageLabel } from "@/lib/content/seo";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import FaqAccordion from "@/components/FaqAccordion";
import TechnicianCard from "@/components/TechnicianCard";
import WhatsAppButton from "@/components/WhatsAppButton";

const WA_ADMIN = "6281244000100";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const TRUST_CHIPS = [
  "✓ Teknisi terverifikasi",
  "🏠 Bisa panggilan ke lokasi",
  "📍 Area Manado",
  "📱 Booking mudah",
  "⭐ Rating asli customer",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}): Promise<Metadata> {
  const { seoSlug } = await params;
  const page = getSeoPage(seoSlug);
  if (!page) return { title: "Halaman tidak ditemukan" };
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: `/${page.slug}`,
    },
  };
}

export default async function SeoLandingPage({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}) {
  const { seoSlug } = await params;
  const page = getSeoPage(seoSlug);
  if (!page) notFound();

  const techPath = `/technicians?category=listrik&limit=6${
    page.areaSlug ? `&area=${page.areaSlug}` : ""
  }`;
  const [techData, serviceData] = await Promise.all([
    apiOrNull<{ items: TechCard[]; total: number }>(techPath),
    apiOrNull<{ items: Service[] }>("/services?category=listrik"),
  ]);
  const technicians = techData?.items ?? [];
  const services = (serviceData?.items ?? []).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        name: "Samua Jasa",
        description: page.metaDescription,
        url: `${SITE_URL}/${page.slug}`,
        areaServed: { "@type": "City", name: "Manado" },
        telephone: `+${WA_ADMIN}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Manado",
          addressRegion: "Sulawesi Utara",
          addressCountry: "ID",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const waText = `Halo Admin Samua Jasa, saya mau konsultasi soal ${seoPageLabel(
    page.slug
  ).toLowerCase().replace(" ac ", " AC ")} — bisa dibantu?`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="py-4 sm:py-8">
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {page.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
          {page.intro}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {TRUST_CHIPS.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-medium text-ink"
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button href="/services/listrik" size="lg">
            ⚡ Cari Teknisi Listrik
          </Button>
          <WhatsAppButton number={WA_ADMIN} text={waText} size="lg">
            Konsultasi via WhatsApp
          </WhatsAppButton>
        </div>
      </section>

      {/* Teknisi */}
      <section className="mt-10">
        <SectionHeading
          title="Teknisi Listrik Pilihan"
          sub={
            page.areaSlug
              ? "Teknisi terverifikasi yang melayani area ini."
              : "Teknisi terverifikasi dengan rating terbaik di Manado."
          }
          action={
            <Link
              href="/services/listrik"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Lihat semua →
            </Link>
          }
        />
        {technicians.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {technicians.map((tech) => (
              <TechnicianCard key={tech.id} tech={tech} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="⚡"
            title="Daftar teknisi belum bisa dimuat"
            desc="Coba muat ulang halaman, atau langsung buka halaman pencarian teknisi."
            action={
              <Button href="/services/listrik" variant="secondary">
                Buka Pencarian Teknisi
              </Button>
            }
          />
        )}
      </section>

      {/* Harga ringkas */}
      <section className="mt-12">
        <SectionHeading
          title="Perkiraan Harga Layanan Listrik"
          sub="Harga mulai dari — tarif final disepakati dengan teknisi sebelum pekerjaan dimulai."
        />
        {services.length > 0 ? (
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface text-left">
                  <th className="px-5 py-3 font-semibold">Layanan</th>
                  <th className="px-5 py-3 text-right font-semibold">Harga</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5">{s.name}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-primary">
                      {priceLabel(s.priceModel, s.price, s.unit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ) : (
          <EmptyState
            icon="💰"
            title="Daftar harga belum bisa dimuat"
            desc="Silakan muat ulang halaman atau tanyakan langsung lewat WhatsApp admin."
            action={
              <WhatsAppButton number={WA_ADMIN} text={waText} size="sm">
                Tanya Harga via WA
              </WhatsAppButton>
            }
          />
        )}
      </section>

      {/* FAQ */}
      <section className="mt-12">
        <SectionHeading
          title="Pertanyaan yang Sering Diajukan"
          sub="Jawaban jujur seputar biaya dan cara kerja layanan."
        />
        <FaqAccordion items={page.faqs} />
      </section>

      {/* CTA akhir */}
      <section className="mt-12">
        <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-xl font-bold">Butuh Jasa? Tinggal Pesan.</h2>
            <p className="mt-1 text-sm text-muted">
              Bandingkan teknisi terverifikasi, lihat ulasan asli, lalu pesan
              dalam hitungan menit.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href="/services/listrik" size="lg">
              Cari Teknisi
            </Button>
            <WhatsAppButton number={WA_ADMIN} text={waText} size="lg">
              Chat Admin
            </WhatsAppButton>
          </div>
        </Card>
      </section>

      {/* Internal links */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
          Layanan Terkait
        </h2>
        <div className="flex flex-wrap gap-2">
          {seoPages
            .filter((p) => p.slug !== page.slug)
            .map((p) => (
              <Link
                key={p.slug}
                href={`/${p.slug}`}
                className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-primary/50 hover:text-primary"
              >
                {seoPageLabel(p.slug)}
              </Link>
            ))}
          <Link
            href="/blog"
            className="rounded-full border border-line bg-card px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-primary/50 hover:text-primary"
          >
            Blog & Tips Listrik
          </Link>
        </div>
      </section>
    </div>
  );
}
