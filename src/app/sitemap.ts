import type { MetadataRoute } from "next";
import { getSiteBundle } from "@/lib/content-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://rampal.dev").replace(
    /\/+$/,
    ""
  );
  const { projects, config } = await getSiteBundle();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: config.updatedAt, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/projects`, lastModified: config.updatedAt, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: config.updatedAt, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/contact`, lastModified: config.updatedAt, changeFrequency: "monthly", priority: 0.8 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${baseUrl}/projects/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...projectRoutes];
}
