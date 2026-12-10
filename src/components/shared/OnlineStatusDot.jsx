"use client";

import { useState, useEffect, useCallback } from "react";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import { useLanguage } from "@/context/LanguageContext";

const SIZE_CLASSES = {
  xs: "w-2 h-2 border",
  sm: "w-2.5 h-2.5 border-2",
  md: "w-3 h-3 border-2",
  lg: "w-3.5 h-3.5 border-2",
};

/**
 * Live green online status badge for avatars and profile cards.
 */
export default function OnlineStatusDot({
  isOnline = false,
  size = "sm",
  showOffline = false,
  className = "",
}) {
  const { t } = useLanguage();
  if (!isOnline && !showOffline) return null;

  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const label = isOnline ? t("presence.online") : t("presence.offline");

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-block rounded-full border-white dark:border-[#0F1F3D] shadow-xs ${sizeCls} ${
        isOnline ? "bg-emerald-500" : "bg-slate-400 dark:bg-slate-600"
      } ${className}`}
    />
  );
}

/**
 * Lightweight hook polling GET /api/users/online-status every 30s while visible
 * so user lists & dashboards display live green presence dots.
 */
export function useOnlinePresence(enabled = true) {
  const [onlineSets, setOnlineSets] = useState({
    ids: new Set(),
    emails: new Set(),
    loaded: false,
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const loadPresence = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      try {
        const res = await fetch(buildApiUrl("/api/users/online-status"), {
          headers: buildClientAuthHeaders(),
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && data.success) {
          setOnlineSets({
            ids: new Set((data.onlineUserIds || []).map((x) => String(x))),
            emails: new Set(
              (data.onlineEmails || []).map((e) => String(e).toLowerCase().trim())
            ),
            loaded: true,
          });
        }
      } catch {
        // ignore transient network errors
      }
    };

    loadPresence();
    const interval = setInterval(loadPresence, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [enabled]);

  const isUserOnlineNow = useCallback(
    (user) => {
      if (!user) return false;
      const uid = String(user._id || user.id || user.userId || "");
      const email = String(user.email || user.userEmail || "").toLowerCase().trim();
      if (onlineSets.loaded) {
        return (
          (uid && onlineSets.ids.has(uid)) ||
          (email && onlineSets.emails.has(email))
        );
      }
      return Boolean(user.isOnline);
    },
    [onlineSets]
  );

  return {
    onlineIds: onlineSets.ids,
    onlineEmails: onlineSets.emails,
    onlineCount: onlineSets.ids.size,
    isUserOnlineNow,
  };
}
