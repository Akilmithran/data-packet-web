export interface RouteHop {
  cityId: string;
  /** simulated one-way latency added by this hop, in ms */
  latencyMs: number;
}

// COIMBATORE → MUMBAI → DUBAI → FRANKFURT-07 → AMSTERDAM
// Hop latencies are simulated for narrative purposes; they sum to 82ms,
// the figure used throughout the piece.
export const DEMO_ROUTE: RouteHop[] = [
  { cityId: "coimbatore", latencyMs: 0 },
  { cityId: "mumbai", latencyMs: 12 },
  { cityId: "dubai", latencyMs: 19 },
  { cityId: "frankfurt", latencyMs: 34 },
  { cityId: "amsterdam", latencyMs: 17 },
];

export const TOTAL_LATENCY_MS = DEMO_ROUTE.reduce((sum, hop) => sum + hop.latencyMs, 0);

// A handful of secondary simulated routes used to populate the network section
// so it reads as "a network," not a single line.
export const AMBIENT_ROUTES: string[][] = [
  ["sanfrancisco", "newyork", "reykjavik", "london"],
  ["singapore", "chennai", "mumbai"],
  ["tokyo", "singapore", "sydney"],
  ["london", "marseille", "cairo"],
  ["saopaulo", "capetown"],
  ["moscow", "frankfurt", "amsterdam"],
  ["newyork", "amsterdam", "frankfurt"],
  ["dubai", "cairo", "marseille"],
];
