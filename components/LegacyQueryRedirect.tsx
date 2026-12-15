"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LegacyQueryRedirect() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("p");
    if (p) {
      const clean = p.trim();
      if (clean === "World'slargestDNAscan") {
        router.replace("/WorldslargestDNAscan/");
      } else if (clean) {
        router.replace(`/${encodeURIComponent(clean)}/`);
      }
    }
  }, [router]);

  return null;
}
