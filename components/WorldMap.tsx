"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CONTINENTS } from "@/data/continents";
import { CITIES } from "@/data/cities";
import { RouteHop } from "@/data/routes";
import { project } from "@/lib/projection";
import { easeInOutCubic } from "@/lib/easing";
import { buildSegments, stateAtTime, totalDuration, Segment } from "@/lib/cycle";
import { PacketVariant, PACKET_PROFILES } from "@/lib/packetTypes";

export interface HopInfo {
  cityId: string;
  name: string;
  latencyMs: number;
  cumulativeMs: number;
  index: number;
}

interface WorldMapProps {
  mode: "hero" | "network";
  route: RouteHop[];
  variant?: PacketVariant;
  ambientRoutes?: string[][];
  extraNodeIds?: string[];
  interactiveHover?: boolean;
  onHopChange?: (hop: HopInfo | null) => void;
  onHoverNode?: (node: HoveredNode | null) => void;
  className?: string;
  heightClass?: string;
}

export interface HoveredNode {
  id: string;
  name: string;
  x: number;
  y: number;
  latencyMs: number;
}

function seededJitter(seed: number): number {
  const x = Math.sin(seed * 999.7) * 43758.5453;
  return x - Math.floor(x);
}

export default function WorldMap({
  mode,
  route,
  variant = "message",
  ambientRoutes = [],
  extraNodeIds = [],
  interactiveHover = false,
  onHopChange,
  onHoverNode,
  className = "",
  heightClass = "h-[420px]",
}: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 800, height: 420 });
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<HoveredNode | null>(null);
  const [cursorMapPos, setCursorMapPos] = useState<{ x: number; y: number } | null>(null);

  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const profile = PACKET_PROFILES[variant];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({ width: Math.max(1, width), height: Math.max(1, height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const routeCities = useMemo(
    () => route.map((h) => CITIES[h.cityId]).filter(Boolean),
    [route]
  );

  const cumulativeLatency = useMemo(() => {
    const out: number[] = [];
    let sum = 0;
    for (const hop of route) {
      sum += hop.latencyMs;
      out.push(sum);
    }
    return out;
  }, [route]);

  const cycle = useMemo(() => {
    const moveDurationMs = 1500 / profile.speed;
    const pauseDurationMs = 480;
    const gapDurationMs = 900;
    const segments: Segment[] = buildSegments(route, {
      moveDurationMs,
      pauseDurationMs,
      gapDurationMs,
    });
    return { segments, cycleMs: totalDuration(segments) };
  }, [route, profile.speed]);

  const packetOffsets = useMemo(() => {
    const count = mode === "hero" ? profile.count : 1;
    const offsets: number[] = [];
    if (profile.streaming) {
      for (let i = 0; i < count; i++) {
        offsets.push((i / count) * cycle.cycleMs);
      }
    } else {
      for (let i = 0; i < count; i++) {
        offsets.push(i * 140);
      }
    }
    return offsets;
  }, [mode, profile.count, profile.streaming, cycle.cycleMs]);

  const extraCities = useMemo(
    () =>
      mode === "network"
        ? extraNodeIds.map((id) => CITIES[id]).filter(Boolean)
        : [],
    [mode, extraNodeIds]
  );

  const lastFiredLeg = useRef(-1);
  const onHopChangeRef = useRef(onHopChange);
  useEffect(() => {
    onHopChangeRef.current = onHopChange;
  }, [onHopChange]);

  const drawStatic = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      drawBase(ctx, w, h, mode, ambientRoutes, extraCities, null);
      // full route drawn, packet parked at destination
      const pts = routeCities.map((c) => project(c.lon, c.lat, w, h));
      ctx.save();
      ctx.strokeStyle = "rgba(23,20,15,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      pts.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === pts.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = i === pts.length - 1 ? "#ff4a1c" : "rgba(23,20,15,0.6)";
        ctx.fill();
      });
      ctx.restore();
    },
    [mode, ambientRoutes, extraCities, routeCities]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size.width * dpr;
    canvas.height = size.height * dpr;
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (reducedMotion) {
      drawStatic(ctx, size.width, size.height);
      return;
    }

    if (!visible) return;

    let raf = 0;
    let start = performance.now();
    let pausedAt = 0;

    const loop = (now: number) => {
      if (pausedRef.current) {
        pausedAt = now;
        raf = requestAnimationFrame(loop);
        return;
      }
      if (pausedAt) {
        start += now - pausedAt;
        pausedAt = 0;
      }
      const elapsed = now - start;
      ctx.clearRect(0, 0, size.width, size.height);
      drawBase(ctx, size.width, size.height, mode, ambientRoutes, extraCities, cursorMapPos);

      // progressive route line: reveal up to the furthest primary packet has reached this cycle
      const primaryState = stateAtTime(cycle.segments, cycle.cycleMs, elapsed + packetOffsets[0]);
      drawRouteProgress(ctx, size.width, size.height, routeCities, primaryState);

      // fire hop-change callback on the primary packet's pause transitions
      if (
        primaryState.phase === "pause" &&
        primaryState.legIndex !== lastFiredLeg.current
      ) {
        lastFiredLeg.current = primaryState.legIndex;
        const hop = route[primaryState.legIndex];
        const city = CITIES[hop.cityId];
        onHopChangeRef.current?.({
          cityId: hop.cityId,
          name: city.name,
          latencyMs: hop.latencyMs,
          cumulativeMs: cumulativeLatency[primaryState.legIndex],
          index: primaryState.legIndex,
        });
      }
      if (primaryState.phase === "gap") {
        if (lastFiredLeg.current !== -2) {
          lastFiredLeg.current = -2;
          onHopChangeRef.current?.(null);
        }
      } else if (primaryState.phase === "move" && lastFiredLeg.current === -2) {
        lastFiredLeg.current = -1;
      }

      // draw packets
      packetOffsets.forEach((offset, i) => {
        const st = stateAtTime(cycle.segments, cycle.cycleMs, elapsed + offset);
        const from = routeCities[st.legIndex - 1];
        const to = routeCities[st.legIndex];
        if (!from || !to) return;
        const p0 = project(from.lon, from.lat, size.width, size.height);
        const p1 = project(to.lon, to.lat, size.width, size.height);
        const eased = easeInOutCubic(st.localT);
        let x = p0.x + (p1.x - p0.x) * eased;
        let y = p0.y + (p1.y - p0.y) * eased;

        if (profile.id === "video" || profile.id === "voice") {
          const jx = (seededJitter(i * 3.1 + 1) - 0.5) * 10;
          const jy = (seededJitter(i * 7.7 + 2) - 0.5) * 10;
          x += jx;
          y += jy;
        } else if (profile.id === "photo" && i > 0) {
          const jx = (seededJitter(i * 5.3) - 0.5) * 6;
          const jy = (seededJitter(i * 2.1) - 0.5) * 6;
          x += jx;
          y += jy;
        }

        const isPaused = st.phase === "pause" || st.phase === "gap";
        drawPacket(ctx, x, y, isPaused, i === 0);

        if (isPaused && i === 0) {
          drawPulse(ctx, x, y);
        }
      });

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size, visible, reducedMotion, cycle, packetOffsets, route, routeCities, mode, ambientRoutes, extraCities, cumulativeLatency, drawStatic, profile.id, cursorMapPos]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!interactiveHover) return;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      setCursorMapPos({ x: mx, y: my });

      let closest: HoveredNode | null = null;
      let closestDist = 18;
      for (const city of extraCities) {
        const p = project(city.lon, city.lat, size.width, size.height);
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < closestDist) {
          closestDist = d;
          closest = {
            id: city.id,
            name: city.name,
            x: p.x,
            y: p.y,
            latencyMs: 20 + Math.round(seededJitter(city.lat + city.lon) * 140),
          };
        }
      }
      setHovered(closest);
    },
    [interactiveHover, extraCities, size]
  );

  const onHoverNodeRef = useRef(onHoverNode);
  useEffect(() => {
    onHoverNodeRef.current = onHoverNode;
  }, [onHoverNode]);
  useEffect(() => {
    onHoverNodeRef.current?.(hovered);
  }, [hovered]);

  const handleClick = useCallback(() => {
    setPaused((p) => !p);
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full ${heightClass} ${className}`}>
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setHovered(null);
          setCursorMapPos(null);
        }}
        onClick={handleClick}
        className="block w-full h-full cursor-crosshair"
        aria-label="Simulated packet route visualization"
        role="img"
      />
      {hovered && (
        <div
          className="pointer-events-none absolute z-10 font-mono text-[10px] leading-tight tick border border-ink/70 bg-paper px-2 py-1.5"
          style={{
            left: Math.min(hovered.x + 12, size.width - 130),
            top: Math.max(hovered.y - 46, 4),
          }}
        >
          <div className="text-charcoal-soft">NODE</div>
          <div className="mb-1 font-semibold">{hovered.name}</div>
          <div className="text-charcoal-soft">LATENCY</div>
          <div className="mb-1">{hovered.latencyMs} ms</div>
          <div className="text-charcoal-soft">TRAFFIC</div>
          <div>SIMULATED</div>
        </div>
      )}
      {paused && (
        <div className="absolute top-2 left-2 font-mono text-[10px] tick text-signal border border-signal px-1.5 py-0.5">
          PAUSED
        </div>
      )}
    </div>
  );
}

function drawBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mode: "hero" | "network",
  ambientRoutes: string[][],
  extraCities: { id: string; name: string; lat: number; lon: number }[],
  cursorMapPos: { x: number; y: number } | null
) {
  // graticule
  ctx.save();
  ctx.strokeStyle = "rgba(23,20,15,0.06)";
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) {
    const p0 = project(lon, 78, w, h);
    const p1 = project(lon, -58, w, h);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 80; lat += 20) {
    const p0 = project(-180, lat, w, h);
    const p1 = project(180, lat, w, h);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  // coastlines
  ctx.strokeStyle = "rgba(23,20,15,0.32)";
  ctx.lineWidth = 1;
  for (const poly of CONTINENTS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const p = project(lon, lat, w, h);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }

  if (mode === "network") {
    ctx.strokeStyle = "rgba(23,20,15,0.1)";
    ctx.setLineDash([2, 4]);
    ctx.lineWidth = 1;
    for (const idArr of ambientRoutes) {
      ctx.beginPath();
      idArr.forEach((id, i) => {
        const c = CITIES[id];
        if (!c) return;
        const p = project(c.lon, c.lat, w, h);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }
    ctx.setLineDash([]);

    for (const city of extraCities) {
      const p = project(city.lon, city.lat, w, h);
      const dist = cursorMapPos ? Math.hypot(cursorMapPos.x - p.x, cursorMapPos.y - p.y) : 999;
      const near = dist < 90;
      ctx.beginPath();
      ctx.arc(p.x, p.y, near ? 3 : 1.8, 0, Math.PI * 2);
      ctx.fillStyle = near ? "rgba(23,20,15,0.85)" : "rgba(23,20,15,0.4)";
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRouteProgress(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  routeCities: { lon: number; lat: number }[],
  state: { legIndex: number; localT: number; phase: string }
) {
  ctx.save();
  ctx.strokeStyle = "rgba(23,20,15,0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < state.legIndex; i++) {
    const a = routeCities[i];
    const b = routeCities[i + 1];
    if (!a || !b) continue;
    const p0 = project(a.lon, a.lat, w, h);
    const p1 = project(b.lon, b.lat, w, h);
    if (i === 0) ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
  }
  if (state.phase === "move") {
    const a = routeCities[state.legIndex - 1];
    const b = routeCities[state.legIndex];
    if (a && b) {
      const p0 = project(a.lon, a.lat, w, h);
      const p1 = project(b.lon, b.lat, w, h);
      const eased = easeInOutCubic(state.localT);
      ctx.lineTo(p0.x + (p1.x - p0.x) * eased, p0.y + (p1.y - p0.y) * eased);
    }
  }
  ctx.stroke();

  // static markers for nodes already reached
  for (let i = 0; i <= state.legIndex && i < routeCities.length; i++) {
    if (i === state.legIndex && state.phase === "move") continue;
    const c = routeCities[i];
    const p = project(c.lon, c.lat, w, h);
    ctx.beginPath();
    ctx.arc(p.x, p.y, i === 0 ? 2.5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(23,20,15,0.55)";
    ctx.fill();
  }
  ctx.restore();
}

function drawPacket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  paused: boolean,
  primary: boolean
) {
  ctx.save();
  const size = primary ? 5 : 3.4;
  ctx.fillStyle = "#ff4a1c";
  ctx.beginPath();
  ctx.rect(x - size / 2, y - size / 2, size, size);
  ctx.fill();
  if (primary) {
    ctx.strokeStyle = "rgba(255,74,28,0.4)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x - size, y - size, size * 2, size * 2);
  }
  ctx.restore();
}

function drawPulse(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,74,28,0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
