import {
  Users,
  Search,
  WifiOff,
  MousePointerClick,
  ShieldCheck,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";

const FEATURES: { icon: ReactNode; title: string; description: string }[] = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: "Real-time, always",
    description:
      "Messages and typing status arrive over a live socket connection — no manual refresh, ever.",
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: "Direct & group chats",
    description:
      "Start a 1-to-1 conversation or spin up a group with admins, member management, and renaming.",
  },
  {
    icon: <WifiOff className="h-5 w-5" />,
    title: "Offline-safe sending",
    description:
      "Lose your connection mid-message? It's queued locally and sent automatically the moment you're back.",
  },
  {
    icon: <Search className="h-5 w-5" />,
    title: "Search within a chat",
    description:
      "Jump straight to the line someone sent last week — no scrolling through hundreds of messages.",
  },
  {
    icon: <MousePointerClick className="h-5 w-5" />,
    title: "Scrolling that respects you",
    description:
      "New messages auto-scroll only when you're already at the bottom — reading history is never interrupted.",
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: "Built to fail gracefully",
    description:
      "Every screen has a real loading, empty, and error state — a flaky network never means a blank page.",
  },
];

export function FeatureGrid() {
  return (
    <section className="border-b border-ink-700">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-signal-400">
          What&apos;s inside
        </p>
        <h2 className="mt-3 max-w-lg font-display text-3xl text-paper-50 sm:text-4xl">
          Everything a chat app should have — and the parts most skip.
        </h2>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-ink-700 bg-ink-900/50 p-5 transition-colors hover:border-ink-600"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-signal-500/10 text-signal-400">
                {feature.icon}
              </div>
              <h3 className="text-sm font-semibold text-paper-50">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-paper-200/60">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
