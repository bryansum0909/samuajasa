import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, getBlogPost } from "@/lib/content/blog";
import { tanggalID } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Artikel tidak ditemukan" };
  return {
    title: `${post.title} — Blog Samua Jasa`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const others = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    inLanguage: "id-ID",
    url: `${SITE_URL}/blog/${post.slug}`,
    author: { "@type": "Organization", name: "Samua Jasa" },
    publisher: { "@type": "Organization", name: "Samua Jasa", url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-xs text-muted">
        <Link href="/blog" className="hover:text-primary">
          ← Kembali ke Blog
        </Link>
      </nav>

      <header className="mt-5">
        <Badge variant="primary">{post.category}</Badge>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {post.title}
        </h1>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <span>{tanggalID(post.publishedAt)}</span>
          <span aria-hidden>•</span>
          <span>{post.readMinutes} menit baca</span>
        </div>
      </header>

      <article className="mt-8 space-y-8">
        {post.sections.map((section) => (
          <section key={section.h2}>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              {section.h2}
            </h2>
            {section.paragraphs.map((p, i) => (
              <p key={i} className="mt-3 text-base leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>

      {/* CTA akhir */}
      <Card className="mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h2 className="text-lg font-bold">Butuh teknisi listrik?</h2>
          <p className="mt-1 text-sm text-muted">
            Cari teknisi terverifikasi di Samua Jasa — harga transparan, ulasan
            asli, teknisi datang ke lokasi Anda di Manado.
          </p>
        </div>
        <Button href="/services/listrik" size="lg" className="shrink-0">
          ⚡ Cari Teknisi
        </Button>
      </Card>

      {/* Artikel lain */}
      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">
            Baca Juga
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {others.map((other) => (
              <Link key={other.slug} href={`/blog/${other.slug}`} className="group">
                <Card hover className="flex h-full flex-col p-5">
                  <div>
                    <Badge variant="muted">{other.category}</Badge>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold leading-snug group-hover:text-primary">
                    {other.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {other.excerpt.length > 110
                      ? `${other.excerpt.slice(0, 110).trimEnd()}…`
                      : other.excerpt}
                  </p>
                  <p className="mt-3 text-xs text-muted">
                    {other.readMinutes} menit baca
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
