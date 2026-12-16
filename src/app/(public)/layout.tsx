//Added by Sumit K || 2026-12-06 || Access and SEO update
import Navbar from "@/src/components/common/Navbar";
import Footer from "@/src/components/common/Footer";
import { CartProvider } from "@/src/context/CartContext";
import CartDrawer from "@/src/components/cart/CartDrawer";
import FloatingCartButton from "@/src/components/cart/FloatingCartButton";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getSeo } from "@/src/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const path = (await headers()).get("x-mehraaj-path") || "/";
  const entry = await getSeo(path);
  const canonical = entry?.canonicalPath || (path === "/home" ? "/" : path);
  if (!entry) return {
    alternates: { canonical },
    robots: { index: !["/home", "/cart", "/checkout", "/order-success", "/track-order", "/cancel-order"].includes(path) },
  };
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical },
    robots: { index: entry.indexable, follow: entry.indexable },
    openGraph: { title: entry.title, description: entry.description, url: canonical,
      images: entry.imageUrl ? [entry.imageUrl] : [] },
  };
}

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <CartProvider>
      <Navbar />
      {children}
      <Footer />
      <CartDrawer />
      <FloatingCartButton />
    </CartProvider>
  );
}
