"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export const dynamic = "force-dynamic";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // supabase-js automatically parses the access token from the URL hash.
    // We just wait for the session to be available, then go home.
    supabase.auth.getSession().then(() => {
      router.replace("/");
    });
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="font-mono text-sm text-muted">signing you in…</span>
    </div>
  );
}
