//Added by Sumit K || 2026-12-06 || Access and SEO update
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/cart", "/checkout", "/order-success", "/track-order", "/cancel-order"] }],
    sitemap: "https://mehraaj.com/sitemap.xml",
  };
}
