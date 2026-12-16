//Added by Sumit K || 2026-12-06 || Access and SEO update
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminPagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
