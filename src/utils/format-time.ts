import { format, isToday, isYesterday, isValid } from "date-fns";

/**
 * Never trust that a timestamp coming off the network parses cleanly —
 * an unexpected null/undefined/malformed value here used to crash the
 * whole screen with date-fns's "Invalid time value" RangeError. Every
 * formatter below degrades to a placeholder instead of throwing.
 */
function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return isValid(date) ? date : null;
}

export function formatMessageTime(iso: string | null | undefined): string {
  const date = parseDate(iso);
  return date ? format(date, "h:mm a") : "";
}

export function formatConversationTimestamp(
  iso: string | null | undefined,
): string {
  const date = parseDate(iso);
  if (!date) return "";
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

export function formatDayDivider(iso: string | null | undefined): string {
  const date = parseDate(iso);
  if (!date) return "";
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMMM d, yyyy");
}

export function isSameDay(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const dateA = parseDate(a);
  const dateB = parseDate(b);
  if (!dateA || !dateB) return false;
  return dateA.toDateString() === dateB.toDateString();
}
