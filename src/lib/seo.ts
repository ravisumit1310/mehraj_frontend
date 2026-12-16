//Added by Sumit K || 2026-12-06 || Access and SEO update
import "server-only";

export type SeoEntry = {
  path: string;
  title: string;
  description: string;
  canonicalPath: string | null;
  imageUrl: string | null;
  focusKeywords: string | null;
  indexable: boolean;
  published: boolean;
  updatedAt: string;
};

const api = process.env.INTERNAL_API_URL || "http://127.0.0.1:8080";

export async function getSeo(path: string): Promise<SeoEntry | null> {
  try {
    const response = await fetch(`${api}/api/seo?path=${encodeURIComponent(path)}`, { cache: "no-store" });
    return response.ok ? response.json() : null;
  } catch {
    return null;
  }
}

export async function getSitemapPaths(): Promise<string[]> {
  try {
    const response = await fetch(`${api}/api/seo/sitemap`, { cache: "no-store" });
    return response.ok ? response.json() : [];
  } catch {
    return [];
  }
}
