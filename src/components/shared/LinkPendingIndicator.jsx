"use client";

import { useLinkStatus } from "next/link";
import { Loader2 } from "lucide-react";

/**
 * Zero-layout-shift inline pending indicator for Next.js <Link> items.
 * Must be rendered inside a <Link> component. Inherits colors from globals.css.
 */
export default function LinkPendingIndicator({ inverse = false, className = "" }) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden={!pending}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 shrink-0 pointer-events-none transition-opacity duration-150 ${
        pending ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      <Loader2
        className={`w-3.5 h-3.5 animate-spin ${
          inverse ? "link-pending-icon-inverse" : "link-pending-icon"
        }`}
      />
    </span>
  );
}
