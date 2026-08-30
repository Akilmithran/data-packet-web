"use client";

import { useState } from "react";
import WorldMap, { HoveredNode } from "./WorldMap";
import Frame from "./Frame";
import { useInView } from "@/lib/useInView";
import { DEMO_ROUTE } from "@/data/routes";
import { CITIES, NETWORK_NODE_IDS } from "@/data/cities";
import { AMBIENT_ROUTES } from "@/data/routes";

export default function NetworkSection() {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  const [hoverNode, setHoverNode] = useState<HoveredNode | null>(null);

  return (
    <section
      id="network"
      ref={ref}
      className="relative min-h-[100vh] flex flex-col justify-center px-4 sm:px-8 py-20 border-t hairline"
    >
      <div className="grid lg:grid-cols-[1fr_auto] gap-6 lg:gap-16 items-end">
        <div>
          <div className="font-mono text-[10px] tick text-charcoal-soft mb-4">
            SECTION 03 — THE NETWORK
          </div>
          <h2
            className={`font-display font-medium text-[clamp(2.1rem,9vw,4.2rem)] leading-[0.98] max-w-3xl transition-all duration-700 ${
              inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            THE INTERNET HAS NO SINGLE ROAD.
          </h2>
          <p className="mt-4 max-w-md text-[13px] text-charcoal-soft">
            Move your cursor over the map. Each point is a simulated exchange —
            a place where your packet could have gone next.
          </p>
        </div>

        <dl className="hidden lg:grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-[10px] tick border-l hairline pl-6 pb-1 shrink-0">
          <div>
            <dt className="text-charcoal-soft/70">NODES</dt>
            <dd className="mt-0.5">{NETWORK_NODE_IDS.length} SIMULATED</dd>
          </div>
          <div>
            <dt className="text-charcoal-soft/70">ROUTES</dt>
            <dd className="mt-0.5">{AMBIENT_ROUTES.length} AMBIENT</dd>
          </div>
          <div>
            <dt className="text-charcoal-soft/70">TRAFFIC</dt>
            <dd className="mt-0.5">SIMULATED</dd>
          </div>
          <div>
            <dt className="text-charcoal-soft/70">CURSOR</dt>
            <dd className="mt-0.5">{hoverNode ? hoverNode.name : "— NONE —"}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-10 grid lg:grid-cols-[1fr_220px] gap-4">
        <Frame label="EXCHANGE MAP — GLOBAL">
          <div className="border hairline bg-paper-alt/40">
            <WorldMap
              mode="network"
              route={DEMO_ROUTE}
              extraNodeIds={NETWORK_NODE_IDS}
              ambientRoutes={AMBIENT_ROUTES}
              interactiveHover
              onHoverNode={setHoverNode}
              heightClass="h-[340px] sm:h-[460px] lg:h-[560px]"
            />
          </div>
        </Frame>

        <div className="border hairline p-4 font-mono text-[10px] tick text-charcoal-soft flex flex-col justify-between min-h-[160px] lg:min-h-0">
          <div>
            <div className="text-charcoal-soft/60 mb-2">NODE INSPECTOR</div>
            {hoverNode ? (
              <div className="text-ink space-y-1.5">
                <div className="text-signal">{hoverNode.name}</div>
                <div>LAT {hoverNode.latencyMs} MS</div>
                <div>TRAFFIC SIMULATED</div>
              </div>
            ) : (
              <div className="text-charcoal-soft/50 leading-relaxed normal-case">
                Hover a point on the map to inspect it.
              </div>
            )}
          </div>
          <div className="mt-6 pt-3 border-t hairline text-charcoal-soft/50">
            {Object.keys(CITIES).length} REFERENCE CITIES LOADED
          </div>
        </div>
      </div>

      <div className="mt-2 font-mono text-[10px] tick text-charcoal-soft self-end">
        SIMULATED ROUTE — NOT LIVE TELEMETRY
      </div>
    </section>
  );
}
