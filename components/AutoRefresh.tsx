"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Keeps the price and top spot live while a visitor has the page open. */
export default function AutoRefresh({ everyMs = 20000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => clearInterval(id);
  }, [router, everyMs]);
  return null;
}
