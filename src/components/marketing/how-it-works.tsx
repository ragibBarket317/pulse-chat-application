import { LiveDemo } from "@/components/marketing/live-demo";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-ink-700 bg-ink-900/40">
      <div className="mx-auto grid max-w-5xl gap-12 px-6 py-20 sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-signal-400">
            Watch it work
          </p>
          <h2 className="mt-3 font-display text-3xl text-paper-50 sm:text-4xl">
            This is the actual chat panel — not a mockup.
          </h2>
          <p className="mt-4 max-w-md text-paper-200/70">
            What you&apos;re watching on the right runs on the same components as
            the real app: the typing indicator, the message bubbles, the
            timestamps. Log in and it&apos;s the exact same experience, just with
            your own conversations.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-paper-200/70">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-400" />
              See someone typing before their message even arrives
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-400" />
              Messages land instantly — no refresh, no polling delay
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-400" />
              Scrolling up to read history never gets yanked back down
            </li>
          </ul>
        </div>

        <LiveDemo />
      </div>
    </section>
  );
}
