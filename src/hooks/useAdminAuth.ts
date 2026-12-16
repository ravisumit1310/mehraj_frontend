"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/src/lib/api-client";
import { requestAPI } from "@/src/lib/api-client";

const TOKEN_KEY = "admin_token";
const EMAIL_KEY = "admin_email";

//Added by Sumit K || 2026-12-16 || Check cookie session
export function useRequireAdminAuth() {
  const router = useRouter();

  useEffect(() => {
    requestAPI("/auth/me").catch((err: unknown) => {
      if (err instanceof ApiError && err.status === 401) router.replace("/admin/login");
    });
  }, [router]);
}

//Added by Sumit K || 2026-12-16 || Redirect expired sessions
export function useAdminAuthErrorHandler() {
  const router = useRouter();

  return (err: unknown): boolean => {
    const status = err instanceof ApiError ? err.status : undefined;
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EMAIL_KEY);
      router.replace("/admin/login");
      return true;
    }
    return false;
  };
}
