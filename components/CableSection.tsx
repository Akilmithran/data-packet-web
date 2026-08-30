"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function CableSection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [depth, setDepth] = useState(2100);
  const [progress, setProgress] = useState(0);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const w = wrap.clientWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(progressRef.current);
    };

    const progressRef = { current: 0 };

    function draw(p: number) {
      const w = wrap!.clientWidth;
      const h = window.innerHeight;
      ctx!.clearRect(0, 0, w, h);

      // seabed floor, curving slightly
      ctx!.fillStyle = "#141310";
      ctx!.fillRect(0, 0, w, h);

      // depth contour lines, drifting upward as "p" increases (descent)
      ctx!.strokeStyle = "rgba(241,236,224,0.06)";
      ctx!.lineWidth = 1;
      const lineSpacing = 46;
      const offset = (p * h * 1.4) % lineSpacing;
      for (let y = -lineSpacing; y < h + lineSpacing; y += lineSpacing) {
        const yy = y + offset;
        ctx!.beginPath();
        ctx!.moveTo(0, yy);
        ctx!.lineTo(w, yy);
        ctx!.stroke();
      }

      // seabed contour at bottom
      const floorY = h * 0.82;
      ctx!.strokeStyle = "rgba(241,236,224,0.25)";
      ctx!.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = floorY + Math.sin((x + p * 240) * 0.01) * 8;
        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();

      // the cable, resting on the seabed
      const cableY = floorY - 2;
      ctx!.strokeStyle = "rgba(241,236,224,0.55)";
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = cableY + Math.sin((x + p * 240) * 0.01) * 8;
        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();

      // packet travelling along the cable
      const px = w * p;
      const py = cableY + Math.sin((px + p * 240) * 0.01) * 8;
      ctx!.save();
      ctx!.shadowColor = "rgba(255,74,28,0.9)";
      ctx!.shadowBlur = 10;
      ctx!.fillStyle = "#ff4a1c";
      ctx!.fillRect(px - 4, py - 12, 8, 8);
      ctx!.restore();

      // depth ruler on the left
      ctx!.strokeStyle = "rgba(241,236,224,0.3)";
      ctx!.fillStyle = "rgba(241,236,224,0.55)";
      ctx!.font = "10px var(--font-jetbrains-mono), monospace";
      for (let i = 0; i <= 4; i++) {
        const y = (h / 4) * i;
        ctx!.beginPath();
        ctx!.moveTo(16, y);
        ctx!.lineTo(28, y);
        ctx!.stroke();
        const d = Math.round(200 + p * 3800 + i * 250);
        ctx!.fillText(`-${d}M`, 32, y + 3);
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    let st: ScrollTrigger | undefined;
    if (!reducedMotion) {
      st = ScrollTrigger.create({
        trigger: wrap,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          setProgress(self.progress);
          setDepth(Math.round(200 + self.progress * 3800));
          draw(self.progress);
        },
      });
    } else {
      progressRef.current = 0.5;
      draw(0.5);
    }

    return () => {
      ro.disconnect();
      st?.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={wrapRef} className="relative" style={{ height: "220vh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 block" />
        <div className="relative z-10 h-full flex flex-col justify-between px-4 sm:px-8 py-8 sm:py-10 text-paper">
          <div className="font-mono text-[10px] tick text-paper/50">
            SECTION 04 — UNDER THE OCEAN
          </div>
          <div className="max-w-lg">
            <h2 className="font-display font-medium text-[clamp(2.1rem,9vw,4rem)] leading-[0.98]">
              IT CROSSES AN OCEAN.
            </h2>
            <p className="mt-3 max-w-sm text-[13px] text-paper/60">
              Most intercontinental internet traffic crosses oceans through
              fiber — bundles of glass thinner than a hair, laid along the
              seabed.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1 font-mono text-[9px] sm:text-[10px] tick text-paper/50">
            <span>SUBMARINE FIBER CABLE</span>
            <span>DEPTH −{depth.toLocaleString()} M · {Math.round(progress * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
