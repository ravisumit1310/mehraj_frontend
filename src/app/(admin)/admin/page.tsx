"use client";
//Added by Sumit K || 2026-12-06 || Access and SEO update

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { requestAPI } from "@/src/lib/api-client";

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    requestAPI<{ allowedPages: string[] }>("/auth/me")
      .then(user => router.replace(user.allowedPages.includes("/admin/dashboard") ? "/admin/dashboard" : user.allowedPages[0] || "/"))
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  return null;
}
