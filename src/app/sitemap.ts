//Added by Sumit K || 2026-12-06 || Access and SEO update
import type { MetadataRoute } from "next";
import { getSitemapPaths } from "@/src/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = await getSitemapPaths();
  return paths.map(path => ({ url: new URL(path, "https://mehraaj.com").toString() }));
}
