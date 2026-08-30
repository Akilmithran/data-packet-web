# The Journey of a Packet

An interactive, editorial-style website that visualizes what happens when
you send a message, photo, voice note, or video across the internet —
followed as one simulated packet travelling from Coimbatore to Amsterdam.

Built as a scroll-driven narrative rather than a conventional landing page:
a live canvas world map, a network of simulated exchange points, a
cross-section of a submarine cable, and a moment of stillness before
delivery.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

## How it's put together

- **`app/`** — Next.js App Router entry point (`layout.tsx`, `page.tsx`,
  `globals.css`) that assembles the page from the sections below inside a
  `PacketProvider`.
- **`components/`**
  - `Navigation.tsx` — fixed header with a scrollspy nav and a live clock.
  - `Hero.tsx` — the opening screen: headline, route readout, the live
    `WorldMap`, and the "send something" panel (message / photo / voice /
    video) that drives packet behavior everywhere else.
  - `WorldMap.tsx` — the core canvas simulation. Renders a stylized
    coastline map, animates a packet (or swarm of packets) along a route
    with progressive line drawing, node pulses, and hop callbacks. Reused
    in both "hero" (single route) and "network" (many nodes, hoverable)
    modes.
  - `BreakApartSection.tsx` — the message fragmenting into packets; type
    your own message and watch the packet count/grid react.
  - `NetworkSection.tsx` — the wider simulated exchange network with a
    hover-driven node inspector.
  - `CableSection.tsx` — a scroll-scrubbed (GSAP `ScrollTrigger`) descent
    into a stylized submarine-cable cross-section.
  - `WaitSection.tsx` / `ArrivalSection.tsx` — the latency pause and the
    delivery/reconstruction payoff.
  - `PacketContext.tsx` — shares the selected packet type (and its id)
    across sections.
  - `Frame.tsx` — small decorative corner-tick/reference-label wrapper
    used around bordered panels.
- **`lib/`** — pure helpers: map projection, easing, the packet-type
  profiles (`packetTypes.ts`), the route timing state machine
  (`cycle.ts`), and the `useInView` scroll-reveal hook.
- **`data/`** — city coordinates, simplified continent outlines, and the
  simulated routes (`routes.ts`, including the demo Coimbatore → Amsterdam
  hop sequence and its latencies).

All routes, latencies, and traffic shown are **simulated** for narrative
purposes, not live network telemetry — this is called out in the UI.

## Design notes

- Warm paper background, black/charcoal ink, one signal color (electric
  orange) reserved for active data — no gradients, glassmorphism, or
  glow-heavy "AI dashboard" styling.
- Typography: Space Grotesk (display), Inter (body), JetBrains Mono
  (data/annotations).
- Respects `prefers-reduced-motion` (the map falls back to a static,
  fully-drawn route; the cable section skips scroll-scrubbing).
- The full creative brief this was built from lives at the repo root:
  `The Journey of a Packet.pdf`.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · GSAP
(`ScrollTrigger`) · Canvas 2D for the simulation.
