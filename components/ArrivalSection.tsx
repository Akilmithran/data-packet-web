"use client";

import { useMemo } from "react";
import { useInView } from "@/lib/useInView";

const DOTS = 24;

export default function ArrivalSection() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);

  const positions = useMemo(
    () =>
      Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * Math.PI * 2;
        const radius = 90 + (i % 3) * 18;
        return {
          x: Math.round(Math.cos(angle) * radius * 100) / 100,
          y: Math.round(Math.sin(angle) * radius * 100) / 100,
          delay: (i % 8) * 60,
        };
      }),
    []
  );

  return (
    <section
      id="about"
      ref={ref}
      className="relative min-h-[110vh] flex flex-col items-center justify-center px-4 sm:px-8 border-t hairline overflow-hidden"
    >
      <div className="font-mono text-[10px] tick text-charcoal-soft mb-8">
        SECTION 06 — ARRIVAL
      </div>

      <div className="relative h-[260px] w-full max-w-md flex items-center justify-center mb-10">
        {positions.map((p, i) => (
          <span
            key={i}
            className="absolute h-1.5 w-1.5 bg-signal transition-all ease-out"
            style={{
              transform: inView ? "translate(0,0)" : `translate(${p.x}px, ${p.y}px)`,
              opacity: inView ? 1 : 0.9,
              transitionDuration: "900ms",
              transitionDelay: `${p.delay}ms`,
            }}
          />
        ))}
        <div className="relative z-10 h-3 w-3 border border-ink bg-paper" />
      </div>

      <h2
        className={`font-display font-medium text-[clamp(2.6rem,14vw,6rem)] leading-none transition-all duration-700 delay-500 ${
          inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        DELIVERED.
      </h2>
      <p
        className={`mt-4 font-mono text-[11px] tick text-charcoal-soft transition-opacity duration-700 delay-[900ms] ${
          inView ? "opacity-100" : "opacity-0"
        }`}
      >
        YOU NEVER SAW ANY OF THIS.
      </p>

      <div className="mt-20 w-full max-w-2xl border-t hairline pt-6 text-center">
        <p className="font-mono text-[10px] tick text-charcoal-soft mb-2">ABOUT</p>
        <p className="text-[13px] text-charcoal-soft max-w-md mx-auto leading-6">
          A simulated visualization of one packet&rsquo;s route, built to make
          an everyday, invisible process feel physical. Routes, latencies and
          node names are illustrative, not live network telemetry.
        </p>
      </div>
    </section>
  );
}
