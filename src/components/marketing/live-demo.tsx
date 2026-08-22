"use client";

import { useEffect, useState } from "react";
import { Wifi } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

interface DemoMessage {
  from: "me" | "other";
  text: string;
}

interface DemoStep {
  messages: DemoMessage[];
  typing: "me" | "other" | null;
  duration: number;
}

const M1: DemoMessage = { from: "other", text: "Hey! Still on for the match tonight? ⚽" };
const M2: DemoMessage = { from: "me", text: "Yep — kickoff's at 8, right?" };
const M3: DemoMessage = { from: "other", text: "8 sharp. I'll grab the tickets." };

const STEPS: DemoStep[] = [
  { messages: [], typing: null, duration: 500 },
  { messages: [], typing: "other", duration: 1500 },
  { messages: [M1], typing: null, duration: 1300 },
  { messages: [M1], typing: "me", duration: 1400 },
  { messages: [M1, M2], typing: null, duration: 1600 },
  { messages: [M1, M2], typing: "other", duration: 1300 },
  { messages: [M1, M2, M3], typing: null, duration: 2600 },
];

/**
 * BONUS FEATURE — a live, self-playing recreation of the actual chat panel
 * right on the landing page. Rather than a static screenshot, visitors see
 * exactly what "typing indicator" and "message arrives live" feel like
 * before ever logging in. Pure CSS transitions (no video/gif, no extra
 * dependency), and it fully respects prefers-reduced-motion via the same
 * global rule the rest of the app uses.
 */
export function LiveDemo() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex] ?? STEPS[0]!;

  useEffect(() => {
    const timer = setTimeout(() => {
      setStepIndex((i) => (i + 1) % STEPS.length);
    }, step.duration);
    return () => clearTimeout(timer);
  }, [stepIndex, step.duration]);

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl shadow-black/40">
      <div className="flex items-center gap-3 border-b border-ink-700 px-4 py-3">
        <Avatar name="Suvo" size="sm" />
        <div className="flex-1">
          <p className="text-sm font-medium text-paper-50">Suvo</p>
          <p className="flex items-center gap-1 text-[11px] text-paper-200/50">
            <Wifi className="h-3 w-3 text-signal-400" /> Live
          </p>
        </div>
      </div>

      <div className="flex h-72 flex-col justify-end gap-2.5 overflow-hidden px-4 py-4">
        {step.messages.map((m, i) => (
          <div
            key={i}
            className={`flex animate-slide-up ${m.from === "me" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-chat px-3.5 py-2 text-sm leading-relaxed ${
                m.from === "me"
                  ? "rounded-br-sm bg-signal-500 text-ink-950"
                  : "rounded-bl-sm bg-ink-800 text-paper-50"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        <div
          className={`flex transition-opacity duration-300 ${
            step.typing ? "opacity-100" : "pointer-events-none opacity-0"
          } ${step.typing === "me" ? "justify-end" : "justify-start"}`}
        >
          <div className="flex items-center gap-1 rounded-chat bg-ink-800 px-3.5 py-2.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-paper-200/60"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-ink-700 px-4 py-3">
        <div className="h-9 rounded-xl border border-ink-600 bg-ink-950/60" />
      </div>
    </div>
  );
}
