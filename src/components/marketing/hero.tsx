import Link from "next/link";
import { ArrowRight, MessageCircle, Radio } from "lucide-react";

export function Hero() {
  return (
    <header className="relative overflow-hidden border-b border-ink-700">
      {/* Signature background mark — a faint radio-dispatch dial motif,
          reinforcing the "live wire" identity instead of a generic gradient blob. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-[36rem] w-[36rem] rounded-full border border-ink-700/60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-[26rem] w-[26rem] rounded-full border border-ink-700/40"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-start px-6 py-20 sm:px-10 sm:py-28">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-ink-600 bg-ink-900/60 px-3 py-1 text-xs font-medium text-signal-400">
          <Radio className="h-3.5 w-3.5" />
          Live now — real-time messaging, built for reliability
        </div>

        <h1 className="max-w-2xl font-display text-4xl leading-[1.1] text-paper-50 sm:text-6xl">
          Conversations that
          <br />
          never lose a beat.
        </h1>

        <p className="mt-6 max-w-lg text-base leading-relaxed text-paper-200/70 sm:text-lg">
          Pulse is a 1-to-1 and group chat built to feel instant — messages
          arrive the moment they&apos;re sent, typing shows up live, and nothing
          you write ever gets lost, even if your connection drops.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 rounded-xl bg-signal-500 px-5 py-3 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-400"
          >
            <MessageCircle className="h-4 w-4" />
            Try Pulse now
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 rounded-xl border border-ink-600 px-5 py-3 text-sm font-medium text-paper-100 transition-colors hover:bg-ink-800"
          >
            See how it works
          </a>
        </div>

        <p className="mt-5 text-xs text-paper-200/40">
          No download. New here? Just enter your phone number — we&apos;ll set
          you up automatically.
        </p>
      </div>
    </header>
  );
}
