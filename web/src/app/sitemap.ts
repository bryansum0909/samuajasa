import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/content/blog";
import { seoPages } from "@/lib/content/seo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Slug teknisi dari seed — profil publik yang layak diindeks. */
const TECH_SLUGS = [
  "andi-electrical",
  "manado-electric",
  "john-teknik",
  "kawanua-listrik",
  "torang-listrik",
  "berkat-jaya-elektrik",
  "sulut-power-teknik",
  "cahaya-manado-teknik",
  "elektrik-mapanget-jaya",
  "nyala-terang-service",
];

/** Route statis publik (tanpa area privat /akun, /mitra, /admin). */
const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/jasainstalasilistrikmanado", priority: 1 },
  { path: "/cari", priority: 0.7 },
  { path: "/services", priority: 0.9 },
  { path: "/services/listrik", priority: 0.9 },
  { path: "/darurat", priority: 0.8 },
  { path: "/jobs", priority: 0.6 },
  { path: "/jobs/new", priority: 0.5 },
  { path: "/blog", priority: 0.7 },
  { path: "/login", priority: 0.3 },
  { path: "/daftar", priority: 0.4 },
  { path: "/daftar-teknisi", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const statics: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.priority,
  }));

  const seo: MetadataRoute.Sitemap = seoPages.map((p) => ({
    url: `${SITE_URL}/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blog: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const teknisi: MetadataRoute.Sitemap = TECH_SLUGS.map((slug) => ({
    url: `${SITE_URL}/teknisi/${slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...statics, ...seo, ...blog, ...teknisi];
}
