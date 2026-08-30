"use client";

import { useState } from "react";
import WorldMap, { HopInfo } from "./WorldMap";
import Frame from "./Frame";
import { DEMO_ROUTE, TOTAL_LATENCY_MS } from "@/data/routes";
import { usePacket, useActiveProfile } from "./PacketContext";
import { PACKET_ORDER, PACKET_PROFILES } from "@/lib/packetTypes";

export default function Hero() {
  const { variant, setVariant, packetId } = usePacket();
  const profile = useActiveProfile();
  const [hop, setHop] = useState<HopInfo | null>(null);

  return (
    <section id="top" className="relative min-h-[100svh] flex flex-col">
      <div className="flex-1 flex flex-col justify-center px-4 pt-24 pb-8 sm:px-8 sm:pt-28 max-w-[1400px] mx-auto w-full">
        <div className="grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-16 items-end">
          <div>
            <div className="mb-3 font-mono text-[10px] tick text-charcoal-soft">
              FIG.&nbsp;01 — SIMULATED PACKET TRACE
            </div>
            <h1 className="font-display font-medium text-[clamp(2.6rem,12vw,6.4rem)] leading-[0.92] tracking-tight text-ink max-w-5xl text-balance">
              WHERE DOES
              <br />A MESSAGE GO?
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-6 text-charcoal-soft">
              Every photo, search, voice note and video becomes packets of
              data. Follow one — from Coimbatore to Amsterdam.
            </p>
          </div>

          <dl className="hidden lg:grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-[10px] tick border-l hairline pl-6 pb-1 shrink-0">
            <div>
              <dt className="text-charcoal-soft/70">ORIGIN</dt>
              <dd className="mt-0.5">11.01°N 76.96°E</dd>
            </div>
            <div>
              <dt className="text-charcoal-soft/70">DESTINATION</dt>
              <dd className="mt-0.5">52.37°N 4.90°E</dd>
            </div>
            <div>
              <dt className="text-charcoal-soft/70">DISTANCE</dt>
              <dd className="mt-0.5">≈ 7,410 KM</dd>
            </div>
            <div>
              <dt className="text-charcoal-soft/70">HOPS</dt>
              <dd className="mt-0.5">{DEMO_ROUTE.length - 1} SIMULATED</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="relative border-t hairline px-4 sm:px-8 pb-14 sm:pb-16">
        <div className="max-w-[1400px] mx-auto w-full">
          <div className="flex items-center justify-between pt-3 pb-2">
            <span className="font-mono text-[10px] tick text-charcoal-soft">
              SIMULATED ROUTE
            </span>
            <span className="font-mono text-[10px] tick text-charcoal-soft text-right">
              {hop ? `${hop.name} · ${hop.latencyMs} MS HOP` : "IN TRANSIT"}
            </span>
          </div>

          <Frame>
            <div className="relative border hairline bg-paper-alt/40">
              <WorldMap
                mode="hero"
                route={DEMO_ROUTE}
                variant={variant}
                onHopChange={setHop}
                heightClass="h-[280px] sm:h-[380px] lg:h-[440px]"
              />

              <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 font-mono text-[9px] sm:text-[10px] leading-tight tick text-charcoal-soft">
                <div>PACKET {packetId}</div>
                <div>SIZE {profile.sizeKb} KB</div>
                <div>LATENCY {hop ? hop.cumulativeMs : TOTAL_LATENCY_MS} MS</div>
              </div>

              <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 font-mono text-[9px] sm:text-[10px] tick text-charcoal-soft">
                SCROLL TO EXPLORE ↓
              </div>
            </div>
          </Frame>

          <div
            id="send"
            className="mt-8 flex flex-col gap-5 border-t hairline pt-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tick text-charcoal-soft mb-1.5">
                  SEND SOMETHING
                </div>
                <p className="text-[13px] text-charcoal-soft max-w-xs">
                  {profile.description}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {PACKET_ORDER.map((key) => {
                  const p = PACKET_PROFILES[key];
                  const active = key === variant;
                  return (
                    <button
                      key={key}
                      onClick={() => setVariant(key)}
                      aria-pressed={active}
                      className={`group relative font-mono text-[11px] tick px-3.5 py-2.5 border transition-all duration-200 ${
                        active
                          ? "bg-ink text-paper border-ink"
                          : "border-ink/25 text-charcoal hover:border-ink hover:-translate-y-0.5"
                      }`}
                    >
                      {p.label}
                      <span
                        className={`absolute -bottom-px left-0 h-[2px] bg-signal transition-all duration-200 ${
                          active ? "w-0" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 max-w-sm font-mono text-[10px] tick text-charcoal-soft border hairline divide-x divide-ink/10">
              <div className="px-3 py-2">
                <div className="text-charcoal-soft/60">PACKETS</div>
                <div className="text-ink mt-0.5">{profile.count}</div>
              </div>
              <div className="px-3 py-2">
                <div className="text-charcoal-soft/60">SIZE</div>
                <div className="text-ink mt-0.5">{profile.sizeKb} KB</div>
              </div>
              <div className="px-3 py-2">
                <div className="text-charcoal-soft/60">MODE</div>
                <div className="text-ink mt-0.5">
                  {profile.streaming ? "STREAM" : "BURST"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
