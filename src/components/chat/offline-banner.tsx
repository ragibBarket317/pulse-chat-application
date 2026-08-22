"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import { useOutboxStore } from "@/lib/store/outbox-store";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  const queuedCount = useOutboxStore((s) => s.entries.length);

  if (isOnline && queuedCount === 0) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-signal-500/30 bg-signal-500/10 px-4 py-2 text-xs font-medium text-signal-400">
      <WifiOff className="h-3.5 w-3.5" />
      {!isOnline
        ? "You're offline. Messages you send will go out automatically once you're back."
        : `Sending ${queuedCount} queued message${queuedCount === 1 ? "" : "s"}…`}
    </div>
  );
}
