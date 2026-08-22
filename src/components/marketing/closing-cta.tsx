import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 text-center sm:px-10">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-signal-500 text-ink-950">
        <MessageCircle className="h-6 w-6" />
      </div>
      <h2 className="mx-auto max-w-lg font-display text-3xl text-paper-50 sm:text-4xl">
        Your first conversation is thirty seconds away.
      </h2>
      <p className="mx-auto mt-3 max-w-sm text-paper-200/60">
        Phone number, a name, and you&apos;re in. No password to remember.
      </p>
      <Link
        href="/login"
        className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-signal-500 px-6 py-3.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-400"
      >
        Try Pulse now
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-700">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-paper-200/40 sm:flex-row sm:px-10">
        <p>Pulse — built for the take-home assignment.</p>
        <p>Next.js · TanStack Query · Socket.IO · Zustand</p>
      </div>
    </footer>
  );
}
