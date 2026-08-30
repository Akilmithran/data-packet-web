"use client";

import { useEffect, useMemo, useState } from "react";
import { useInView } from "@/lib/useInView";
import Frame from "./Frame";

const DEFAULT_MESSAGE = "meet at the harbor, 6pm";
const MIN_PACKETS = 8;
const MAX_PACKETS = 42;

function seededRand(seed: number): number {
  const x = Math.sin(seed * 999.7) * 43758.5453;
  return x - Math.floor(x);
}

function packetMeta(i: number, seedBase: number) {
  const seed = seedBase + i * 37 + 11;
  const size = 220 + Math.floor(seededRand(seed) * 9) * 40;
  const t = i * 3 + Math.floor(seededRand(seed + 1) * 5);
  return { seq: String(i + 1).padStart(3, "0"), size, t };
}

export default function BreakApartSection() {
  const [sendRef, sendInView] = useInView<HTMLDivElement>(0.5);
  const [scatterRef, scatterInView] = useInView<HTMLDivElement>(0.3);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [revealed, setRevealed] = useState(0);

  const byteSize = Math.max(1, message.length) * 8 + 12;
  const packetCount = Math.min(
    MAX_PACKETS,
    Math.max(MIN_PACKETS, Math.round(byteSize / 14))
  );
  const seedBase = useMemo(
    () => Array.from(message).reduce((s, c) => s + c.charCodeAt(0), 0),
    [message]
  );

  const packets = useMemo(
    () => Array.from({ length: packetCount }, (_, i) => packetMeta(i, seedBase)),
    [packetCount, seedBase]
  );

  useEffect(() => {
    if (!scatterInView) return;
    const iv = setInterval(() => {
      setRevealed((n) => Math.min(packets.length, n + 1));
    }, 26);
    return () => {
      clearInterval(iv);
      setRevealed(0);
    };
  }, [scatterInView, packets.length]);

  return (
    <section id="journey" className="relative">
      <div
        ref={sendRef}
        className="min-h-[82vh] flex flex-col items-center justify-center px-4 sm:px-8 border-t hairline"
      >
        <div className="font-mono text-[10px] tick text-charcoal-soft mb-4">
          SECTION 01 — THE MESSAGE
        </div>
        <h2
          className={`font-display font-medium text-[clamp(2.4rem,12vw,6.5rem)] leading-[0.95] text-center transition-all duration-700 ${
            sendInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          YOU PRESS SEND.
        </h2>

        <div
          className={`mt-10 w-full max-w-md flex flex-col items-center gap-2.5 transition-opacity duration-700 delay-300 ${
            sendInView ? "opacity-100" : "opacity-0"
          }`}
        >
          <label
            htmlFor="packet-message"
            className="font-mono text-[9px] tick text-charcoal-soft/60"
          >
            TYPE YOUR OWN MESSAGE
          </label>
          <input
            id="packet-message"
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 140))}
            placeholder={DEFAULT_MESSAGE}
            className="w-full bg-transparent border-b hairline text-center font-mono text-[14px] py-2 text-ink placeholder:text-charcoal-soft/40 focus:outline-none focus:border-ink transition-colors"
          />
          <div className="font-mono text-[10px] tick text-charcoal-soft">
            {byteSize} BYTES → {packetCount} PACKETS QUEUED
          </div>
        </div>
      </div>

      <div
        ref={scatterRef}
        className="min-h-[100vh] flex flex-col items-center justify-center px-4 sm:px-8 py-16 sm:py-20 border-t hairline"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="font-mono text-[10px] tick text-charcoal-soft">
            SECTION 02 — THE BREAKING APART
          </div>
          <div className="font-mono text-[10px] tick text-signal">
            {revealed}/{packets.length} RECONSTRUCTED
          </div>
        </div>
        <h2 className="font-display font-medium text-[clamp(1.9rem,9vw,4.2rem)] leading-[0.98] text-center max-w-4xl">
          IT DOESN&rsquo;T TRAVEL AS ONE THING.
        </h2>
        <p className="mt-4 max-w-md text-center text-[13px] text-charcoal-soft">
          Your message is split into packets. Each finds its own way,
          independently, and not always by the same route.
        </p>

        <Frame label={`SEQ 001–${String(packets.length).padStart(3, "0")}`} className="mt-12 w-full max-w-3xl">
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 p-1">
            {packets.map((p, i) => (
              <div
                key={p.seq}
                className="group font-mono text-[9px] leading-tight border hairline px-1.5 py-1.5 transition-all hover:border-signal hover:-translate-y-0.5 cursor-default"
                style={{
                  opacity: i < revealed ? 1 : 0,
                  transform: i < revealed ? "translateY(0)" : "translateY(6px)",
                  transitionDuration: "500ms",
                }}
              >
                <div className="text-signal">SEQ {p.seq}</div>
                <div className="text-charcoal-soft group-hover:text-ink transition-colors">
                  {p.size} B
                </div>
                <div className="text-charcoal-soft group-hover:text-ink transition-colors">
                  T+{p.t}MS
                </div>
              </div>
            ))}
          </div>
        </Frame>
      </div>
    </section>
  );
}
