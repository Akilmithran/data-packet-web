"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { label: "THE JOURNEY", id: "journey" },
  { label: "HOW IT WORKS", id: "network" },
  { label: "SIMULATION", id: "send" },
  { label: "ABOUT", id: "about" },
];

const TRACKED_IDS = ["top", "journey", "network", "about", "send"];

export default function Navigation() {
  const [activeId, setActiveId] = useState("top");
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const intersecting = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) intersecting.add(entry.target.id);
          else intersecting.delete(entry.target.id);
        });
        const priority = ["send", "about", "network", "journey", "top"];
        const next = priority.find((id) => intersecting.has(id));
        if (next) setActiveId(next);
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
    );
    TRACKED_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(
        d.toISOString().slice(11, 19) + " UTC"
      );
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="flex items-start justify-between px-4 py-4 sm:px-8 sm:py-6 pointer-events-none">
        <a
          href="#top"
          className="pointer-events-auto font-display text-[12px] sm:text-[13px] font-medium tick text-ink"
        >
          THE JOURNEY&nbsp;OF&nbsp;A&nbsp;PACKET
        </a>

        <nav className="pointer-events-auto hidden md:flex items-center gap-6">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className={`relative font-mono text-[10px] tick transition-colors ${
                activeId === l.id ? "text-ink" : "text-charcoal-soft hover:text-ink"
              }`}
            >
              {l.label}
              <span
                className={`absolute -bottom-1.5 left-0 h-[2px] bg-signal transition-all duration-300 ${
                  activeId === l.id ? "w-full" : "w-0"
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden sm:flex flex-col items-end font-mono text-[9px] tick text-charcoal-soft/70 leading-tight">
            <span>{clock || "--:--:-- UTC"}</span>
          </div>
          <div className="font-mono text-[10px] tick border hairline px-2 py-1 bg-paper/80 flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal animate-pulse" />
            SIMULATION&nbsp;/&nbsp;LIVE
          </div>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
            className="md:hidden font-mono text-[10px] tick border hairline px-2 py-1.5 bg-paper/80"
          >
            {menuOpen ? "CLOSE" : "INDEX"}
          </button>
        </div>
      </div>

      <div
        className={`md:hidden overflow-hidden transition-[max-height] duration-300 bg-paper border-b hairline pointer-events-auto ${
          menuOpen ? "max-h-60" : "max-h-0"
        }`}
      >
        <nav className="flex flex-col px-4 py-2">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={() => setMenuOpen(false)}
              className={`font-mono text-[11px] tick py-2.5 border-b hairline last:border-b-0 ${
                activeId === l.id ? "text-ink" : "text-charcoal-soft"
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
