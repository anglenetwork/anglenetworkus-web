"use client";

import { useSyncExternalStore } from "react";
import { formatSectionDate } from "@/app/lib/format-section-date";

function subscribe(): () => void {
  return () => {};
}

function getDateLabel(): string {
  return formatSectionDate(new Date());
}

/**
 * Client leaf for "today" labels. useSyncExternalStore keeps the server
 * snapshot and the first client render aligned (no post-paint flash).
 */
export function SectionDate({ className }: { className?: string }) {
  const label = useSyncExternalStore(subscribe, getDateLabel, getDateLabel);
  return <p className={className}>{label}</p>;
}
