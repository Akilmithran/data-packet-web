import { RouteHop } from "@/data/routes";

export type SegmentPhase = "move" | "pause" | "gap";

export interface Segment {
  type: SegmentPhase;
  legIndex: number; // index of the hop being travelled to / paused at
  duration: number; // ms
}

export interface CycleConfig {
  moveDurationMs: number;
  pauseDurationMs: number;
  gapDurationMs: number;
}

export function buildSegments(hops: RouteHop[], cfg: CycleConfig): Segment[] {
  const segments: Segment[] = [];
  for (let i = 1; i < hops.length; i++) {
    segments.push({ type: "move", legIndex: i, duration: cfg.moveDurationMs });
    const isLast = i === hops.length - 1;
    segments.push({
      type: "pause",
      legIndex: i,
      duration: isLast ? cfg.pauseDurationMs * 1.6 : cfg.pauseDurationMs,
    });
  }
  segments.push({ type: "gap", legIndex: hops.length - 1, duration: cfg.gapDurationMs });
  return segments;
}

export function totalDuration(segments: Segment[]): number {
  return segments.reduce((sum, s) => sum + s.duration, 0);
}

export interface CycleState {
  legIndex: number; // current destination leg (1-based into hops array)
  localT: number; // 0-1 progress within a "move" segment, 1 during pause/gap
  phase: SegmentPhase;
}

export function stateAtTime(segments: Segment[], cycleMs: number, tMs: number): CycleState {
  let t = ((tMs % cycleMs) + cycleMs) % cycleMs;
  for (const seg of segments) {
    if (t <= seg.duration) {
      const localT = seg.type === "move" ? seg.duration === 0 ? 1 : t / seg.duration : 1;
      return { legIndex: seg.legIndex, localT, phase: seg.type };
    }
    t -= seg.duration;
  }
  const last = segments[segments.length - 1];
  return { legIndex: last.legIndex, localT: 1, phase: last.type };
}
