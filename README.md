# ScrollParallax

A Next.js / React component showcasing multi-layer scroll-driven parallax with spring physics, built entirely on **Framer Motion** — no custom scroll listeners, no `requestAnimationFrame`, no layout repaints.

---

## Stack

| Tool | Role |
|---|---|
| Next.js (App Router) | Framework (`"use client"`) |
| Framer Motion | `useScroll`, `useTransform`, `useSpring` |
| TypeScript | Fully typed (no implicit `any`) |
| Google Fonts | Bebas Neue · DM Serif Display · DM Mono |

---

## Architecture

### Layer system

Seven named parallax layers, each with its own speed multiplier:

```ts
const LAYERS = {
  dust:      0.15,   // particle field
  bgText:    0.55,   // ghost typography — fastest
  midText:   0.32,   // year stamp
  fgText:   -0.08,   // counter-scroll headline
  scanlines:  0.0,   // locked (no parallax)
  subtitle:  0.18,
  badge:     0.42,
};
```

- **Positive speed** → element drifts upward as you scroll down (floats away)
- **Negative speed** → element resists scroll (counter-parallax)
- **Zero** → locked to viewport (e.g. scanlines overlay)

### Two parallax hooks

```ts
// Global — driven by window scroll position
useParallax(scrollY, speed, inputRange)

// Per-section — driven by that element's scroll progress [0 → 1]
useParallaxSection(ref, speed, outputRange)
```

All `useTransform` values are piped through `useSpring` before being applied, giving every layer a physics-based lag instead of instant tracking.

### Particle field

40 dust particles, each with individually randomised position, size, opacity and speed. Each particle is its own component so React hooks are never called inside a loop. Randomisation runs inside `useState(() => ...)` to avoid SSR hydration mismatches.

---

## Components

| Component | Description |
|---|---|
| `HeroSection` | Full-viewport hero with 5 independent parallax layers + fade/scale on scroll-out |
| `DustParticles` | 40-particle ambient field, each with independent spring |
| `Particle` | Single particle — isolated so hooks are legal |
| `Scanlines` | Fixed CRT scanline overlay, `mix-blend-mode: multiply` |
| `ScrollProgress` | Thin spring-animated progress bar fixed to top of viewport |
| `SpeedRuler` | Horizontal ticker driven by global `scrollYProgress` |
| `ParallaxCard` | Card with per-section parallax + background number counter-layer |
| `Stat` | Large number stat with individual parallax offset |
| `ClosingSection` | Horizontal split text with opposing X directions on scroll |

---

## TypeScript

All props are explicitly typed — no implicit `any`. Key interfaces:

```ts
interface ParticleData { id, x, y, size, speed, opacity }
interface ParallaxCardProps { title, sub, index, speed, description, accent? }
interface StatProps { value, unit, label, scrollY: MotionValue<number>, speed }
interface CardData { title, sub, description, speed, accent? }
```

`MotionValue<number>` from `framer-motion` is used for all scroll value props.

---

## Performance

- All transforms run on the **compositor thread** (GPU) — `transform: translateY/X` only
- Zero JS layout cost — no `getBoundingClientRect`, no scroll event listeners
- `useSpring` replaces CSS `transition` for physics-accurate easing
- `useInView` (with margin) triggers card animations slightly before they enter the viewport

---

## Setup

```bash
npm install framer-motion
```

Add to your Next.js page (must be a Client Component):

```tsx
import ScrollParallax from "@/components/ScrollParallax";

export default function Page() {
  return <ScrollParallax />;
}
```

Google Fonts are loaded via `<style>` tag inside the component — no `next/font` required, though migrating to it is recommended for production.

---

## Customisation

**Change layer speeds** — edit the `LAYERS` constant at the top of the file.

**Add/remove cards** — edit the `CARDS` array. Each entry accepts:

```ts
{
  title: string;
  sub: string;
  description: string;
  speed: number;   // parallax speed for that card's section
  accent?: string; // optional CSS color for the background number
}
```

**Tune spring feel** — find the `useSpring` calls and adjust:
- `damping` ↑ → less oscillation, snappier stop
- `stiffness` ↑ → faster response to scroll
- `mass` ↑ → heavier, slower momentum

---

## File

```
ScrollParallax.tsx   ← single self-contained component
```