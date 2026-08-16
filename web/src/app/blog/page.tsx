import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/lib/content/blog";
import { tanggalID } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Blog & Tips Listrik — Samua Jasa",
  description:
    "Artikel seputar kelistrikan rumah di Manado: kisaran biaya jujur, tips memilih teknisi, penyebab listrik jeglek, dan panduan keamanan instalasi dari Samua Jasa.",
};

export default function BlogIndexPage() {
  const posts = [...blogPosts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="py-4 sm:py-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Blog & Tips Listrik
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          Panduan kelistrikan rumah untuk warga Manado — kisaran biaya yang
          jujur, tips memilih teknisi, sampai cara mengenali instalasi yang
          berbahaya. Ditulis singkat, langsung ke intinya.
        </p>
      </header>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
            <Card hover className="flex h-full flex-col p-5">
              <div>
                <Badge variant="primary">{post.category}</Badge>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug group-hover:text-primary">
                {post.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                {post.excerpt}
              </p>
              <div className="mt-4 flex items-center gap-2 border-t border-line pt-3.5 text-xs text-muted">
                <span>{tanggalID(post.publishedAt)}</span>
                <span aria-hidden>•</span>
                <span>{post.readMinutes} menit baca</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
