"use client";

import { useInView } from "@/lib/useInView";
import { TOTAL_LATENCY_MS } from "@/data/routes";

export default function WaitSection() {
  const [ref, inView] = useInView<HTMLDivElement>(0.6);

  return (
    <section
      ref={ref}
      className="relative min-h-[100vh] flex items-center justify-center bg-ink"
    >
      <div className="font-mono text-[10px] tick text-paper/30 absolute top-8 left-4 sm:left-8">
        SECTION 05 — THE WAIT
      </div>

      <span
        aria-hidden
        className="absolute left-0 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-signal motion-reduce:hidden"
        style={{
          animation: inView ? "drift 4.5s linear infinite" : "none",
          boxShadow: "0 0 6px rgba(255,74,28,0.8)",
        }}
      />

      <p
        className={`font-mono text-[13px] tick text-paper transition-opacity duration-[1400ms] ${
          inView ? "opacity-90" : "opacity-0"
        }`}
      >
        {TOTAL_LATENCY_MS} milliseconds.
      </p>
    </section>
  );
}
