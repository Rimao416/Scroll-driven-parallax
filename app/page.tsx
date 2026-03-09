"use client";

import {
  useRef,
  useEffect,
  useState,
} from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
  MotionValue,
} from "framer-motion";

// ─── Parallax layer speeds ─────────────────────────────────────────────────────
const LAYERS = {
  dust:       0.15,
  bgText:     0.55,
  midText:    0.32,
  fgText:    -0.08,
  scanlines:  0.0,
  subtitle:   0.18,
  badge:      0.42,
};

// ─── useParallax ───────────────────────────────────────────────────────────────
function useParallax(
  scrollY: MotionValue<number>,
  speed: number,
  inputRange: [number, number] = [0, 1000]
) {
  const raw = useTransform(
    scrollY,
    inputRange,
    [0, -(inputRange[1] - inputRange[0]) * speed]
  );
  return useSpring(raw, { damping: 35, stiffness: 180, mass: 0.8 });
}

// ─── useParallaxSection ────────────────────────────────────────────────────────
function useParallaxSection(
  ref: React.RefObject<HTMLElement | null>,
  speed: number = 0.3,
  outputRange: [number, number] = [-80, 80]
) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const raw = useTransform(
    scrollYProgress,
    [0, 1],
    outputRange.map((v) => (v * speed) / 0.3) as [number, number]
  );
  return useSpring(raw, { damping: 30, stiffness: 150, mass: 1 });
}

// ─── Particle types ────────────────────────────────────────────────────────────
interface ParticleData {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

// ─── Particle ──────────────────────────────────────────────────────────────────
function Particle({ p, scrollY }: { p: ParticleData; scrollY: MotionValue<number> }) {
  const raw     = useTransform(scrollY, [0, 2000], [0, -2000 * p.speed]);
  const springY = useSpring(raw, { damping: 60, stiffness: 80 });
  return (
    <motion.div
      style={{
        position: "absolute",
        left: `${p.x}%`,
        top: `${p.y}vh`,
        width: p.size,
        height: p.size,
        borderRadius: "50%",
        background: "#c8bfaa",
        opacity: p.opacity,
        y: springY,
      }}
    />
  );
}

function DustParticles({ scrollY }: { scrollY: MotionValue<number> }) {
  const [particles] = useState<ParticleData[]>(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 300,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.4 + 0.05,
      opacity: Math.random() * 0.4 + 0.05,
    }))
  );

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {particles.map((p) => (
        <Particle key={p.id} p={p} scrollY={scrollY} />
      ))}
    </div>
  );
}

// ─── Scanlines overlay ─────────────────────────────────────────────────────────
function Scanlines() {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      pointerEvents: "none",
      zIndex: 80,
      backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
      mixBlendMode: "multiply",
    }} />
  );
}

// ─── Scroll progress bar ───────────────────────────────────────────────────────
function ScrollProgress({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const scaleX = useSpring(scrollYProgress, { damping: 30, stiffness: 200 });
  return (
    <motion.div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: "linear-gradient(90deg, #c8bfaa, #6b6358)",
        transformOrigin: "left",
        scaleX,
        zIndex: 200,
      }}
    />
  );
}

// ─── Hero Section ──────────────────────────────────────────────────────────────
function HeroSection({ scrollY }: { scrollY: MotionValue<number> }) {
  const bgY    = useParallax(scrollY, LAYERS.bgText,  [0, 800]);
  const midY   = useParallax(scrollY, LAYERS.midText, [0, 800]);
  const fgY    = useParallax(scrollY, LAYERS.fgText,  [0, 800]);
  const subY   = useParallax(scrollY, LAYERS.subtitle,[0, 800]);
  const badgeY = useParallax(scrollY, LAYERS.badge,   [0, 800]);

  const opacity = useTransform(scrollY, [0, 600], [1, 0]);
  const scale   = useTransform(scrollY, [0, 700], [1, 0.88]);

  return (
    <motion.section
      style={{
        position: "relative",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        opacity,
        scale,
      }}
    >
      <DustParticles scrollY={scrollY} />

      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          y: bgY,
          pointerEvents: "none",
        }}
      >
        <span style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "clamp(120px, 22vw, 280px)",
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: "1px rgba(200,191,170,0.06)",
          letterSpacing: "-0.02em",
          userSelect: "none",
          whiteSpace: "nowrap",
        }}>
          PARALLAX
        </span>
      </motion.div>

      <motion.div
        style={{
          position: "absolute",
          top: "18%",
          right: "8%",
          y: midY,
          pointerEvents: "none",
        }}
      >
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "clamp(60px, 8vw, 100px)",
          color: "rgba(200,191,170,0.07)",
          letterSpacing: "0.08em",
          lineHeight: 1,
        }}>
          2026
        </span>
      </motion.div>

      <motion.div
        style={{
          position: "absolute",
          bottom: "22%",
          left: "7%",
          y: badgeY,
        }}
      >
        <div style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 10,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.4)",
          border: "1px solid rgba(200,191,170,0.12)",
          padding: "8px 14px",
          display: "inline-block",
        }}>
          Scroll velocity · Spring physics
        </div>
      </motion.div>

      <motion.div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          y: fgY,
        }}
      >
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(64px, 12vw, 148px)",
            lineHeight: 0.9,
            letterSpacing: "0.02em",
            color: "#f0ece4",
          }}
        >
          DEPTH<br />
          <span style={{ color: "rgba(200,191,170,0.3)" }}>IN</span><br />
          MOTION
        </motion.h1>

        <motion.p
          style={{ y: subY }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <span style={{
            fontFamily: "'DM Serif Display', serif",
            fontStyle: "italic",
            fontSize: "clamp(14px, 1.6vw, 20px)",
            color: "rgba(200,191,170,0.45)",
            display: "block",
            marginTop: 24,
            letterSpacing: "0.01em",
          }}>
            Seven layers. Seven speeds. One scroll axis.
          </span>
        </motion.p>
      </motion.div>

      <motion.div
        style={{
          position: "absolute",
          bottom: "6%",
          left: "50%",
          translateX: "-50%",
        }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div style={{
          width: 1,
          height: 48,
          background: "linear-gradient(180deg, transparent, rgba(200,191,170,0.4))",
          margin: "0 auto",
        }} />
        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.25)",
          marginTop: 8,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}>
          Scroll
        </p>
      </motion.div>
    </motion.section>
  );
}

// ─── Parallax Card ─────────────────────────────────────────────────────────────
interface ParallaxCardProps {
  title: string;
  sub: string;
  index: number;
  speed: number;
  description: string;
  accent?: string; // optional — fixes the missing prop error
}

function ParallaxCard({ title, sub, index, speed, description, accent }: ParallaxCardProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-15%", once: false });

  const y    = useParallaxSection(ref, speed, [-60, 60]);
  const imgY = useParallaxSection(ref, speed * 1.6, [-90, 90]);

  return (
    <motion.article
      ref={ref}
      style={{
        y,
        border: "1px solid rgba(200,191,170,0.07)",
        background: "rgba(200,191,170,0.02)",
        overflow: "hidden",
        position: "relative",
      }}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.8, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div style={{ y: imgY }} aria-hidden="true">
        <span style={{
          position: "absolute",
          top: -20,
          right: 16,
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 120,
          lineHeight: 1,
          color: accent ?? "rgba(200,191,170,0.04)",
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 0,
        }}>
          {String(index + 1).padStart(2, "0")}
        </span>
      </motion.div>

      <div style={{ padding: "32px 28px", position: "relative", zIndex: 1 }}>
        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.3)",
          marginBottom: 14,
        }}>
          Layer speed · {speed > 0 ? "+" : ""}{speed.toFixed(2)}×
        </p>

        <h3 style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "clamp(28px, 3.5vw, 44px)",
          lineHeight: 1,
          color: "#f0ece4",
          letterSpacing: "0.02em",
          marginBottom: 8,
        }}>
          {title}
        </h3>

        <p style={{
          fontFamily: "'DM Serif Display', serif",
          fontStyle: "italic",
          fontSize: "clamp(13px, 1.3vw, 16px)",
          color: "rgba(200,191,170,0.4)",
          lineHeight: 1.7,
          marginBottom: 20,
        }}>
          {sub}
        </p>

        <p style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 11,
          lineHeight: 1.8,
          color: "rgba(200,191,170,0.28)",
          letterSpacing: "0.02em",
        }}>
          {description}
        </p>
      </div>
    </motion.article>
  );
}

// ─── Horizontal speed ruler ────────────────────────────────────────────────────
function SpeedRuler({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const x = useTransform(scrollYProgress, [0, 1], ["-2%", "-78%"]);
  const springX = useSpring(x, { damping: 30, stiffness: 120 });

  return (
    <div style={{
      overflow: "hidden",
      borderTop: "1px solid rgba(200,191,170,0.06)",
      borderBottom: "1px solid rgba(200,191,170,0.06)",
      padding: "18px 0",
      position: "relative",
    }}>
      <motion.div style={{ x: springX, display: "flex", gap: 64, whiteSpace: "nowrap" }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(32px, 5vw, 56px)",
            letterSpacing: "0.06em",
            color: i % 2 === 0
              ? "rgba(200,191,170,0.08)"
              : "rgba(200,191,170,0.04)",
          }}>
            SCROLL-DRIVEN PARALLAX ·
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Stat counter ──────────────────────────────────────────────────────────────
interface StatProps {
  value: string;
  unit: string;
  label: string;
  scrollY: MotionValue<number>;
  speed: number;
}

function Stat({ value, unit, label, scrollY, speed }: StatProps) {
  const y = useParallax(scrollY, speed, [800, 2400]);
  return (
    <motion.div style={{ y, textAlign: "center" }}>
      <div style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "clamp(48px, 7vw, 88px)",
        lineHeight: 1,
        color: "#f0ece4",
        letterSpacing: "0.02em",
      }}>
        {value}
        <span style={{ fontSize: "0.45em", color: "rgba(200,191,170,0.3)" }}>{unit}</span>
      </div>
      <p style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: 9,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "rgba(200,191,170,0.3)",
        marginTop: 6,
      }}>{label}</p>
    </motion.div>
  );
}

// ─── Closing full-bleed text section ──────────────────────────────────────────
function ClosingSection({ scrollY }: { scrollY: MotionValue<number> }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const leftX  = useTransform(scrollYProgress, [0, 1], ["8%", "-6%"]);
  const rightX = useTransform(scrollYProgress, [0, 1], ["-8%", "6%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0]);

  const springL = useSpring(leftX,  { damping: 28, stiffness: 100 });
  const springR = useSpring(rightX, { damping: 28, stiffness: 100 });

  return (
    <motion.section
      ref={ref}
      style={{
        padding: "160px 0",
        overflow: "hidden",
        opacity,
        borderTop: "1px solid rgba(200,191,170,0.06)",
      }}
    >
      <motion.div style={{ x: springL }}>
        <p style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "clamp(56px, 10vw, 128px)",
          lineHeight: 0.9,
          color: "#f0ece4",
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
          paddingLeft: "6vw",
        }}>
          SPRING PHYSICS
        </p>
      </motion.div>

      <motion.div style={{ x: springR }}>
        <p style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "clamp(56px, 10vw, 128px)",
          lineHeight: 0.9,
          color: "transparent",
          WebkitTextStroke: "1px rgba(200,191,170,0.25)",
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
          textAlign: "right",
          paddingRight: "6vw",
        }}>
          NOT KEYFRAMES
        </p>
      </motion.div>
    </motion.section>
  );
}

// ─── Card data type ────────────────────────────────────────────────────────────
interface CardData {
  title: string;
  sub: string;
  description: string;
  speed: number;
  accent?: string;
}

// ─── Main ──────────────────────────────────────────────────────────────────────
const CARDS: CardData[] = [
  {
    title: "Background Drift",
    sub: "The furthest layer. Barely perceptible, creates atmosphere.",
    description: "Speed 0.55 — covers the most distance per scroll unit. Used for ghost typography and ambient texture. Feels miles behind the content.",
    speed: 0.55,
  },
  {
    title: "Mid Plane",
    sub: "Secondary content. Floats with purpose.",
    description: "Speed 0.32 — a comfortable middle distance. Used for supporting visuals, year stamps, and decorative type. Anchors the composition.",
    speed: 0.32,
  },
  {
    title: "Counter Scroll",
    sub: "Moves against the direction of travel.",
    description: "Speed -0.08 — a subtle negative value creates mild resistance. The element appears to push back against gravity. Disorienting in the best way.",
    speed: -0.08,
  },
  {
    title: "Particle Field",
    sub: "Stochastic depth. Each particle has its own speed.",
    description: "40 particles with randomized speeds between 0.05–0.45. No two follow the same path. Produces organic depth without a 3D engine.",
    speed: 0.22,
  },
  {
    title: "Spring Damping",
    sub: "Physics-based lag, not CSS transitions.",
    description: "All transforms pipe through useSpring with damping: 35, stiffness: 180. The cursor leads; the layer follows. That delay is depth.",
    speed: 0.38,
  },
  {
    title: "Section Scope",
    sub: "Per-section scroll progress, not global.",
    description: "Each section uses useScroll with target + offset. Progress is [0→1] for that element only. Decoupled, composable, zero coupling between sections.",
    speed: 0.15,
  },
];

export default function ScrollParallax() {
  const { scrollY, scrollYProgress } = useScroll();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: auto; }
        body {
          background: #080706;
          color: #f0ece4;
          -webkit-font-smoothing: antialiased;
          overflow-x: hidden;
        }
        ::selection { background: #f0ece4; color: #080706; }
      `}</style>

      <Scanlines />
      <ScrollProgress scrollYProgress={scrollYProgress} />

      <nav style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 40px",
        background: "linear-gradient(180deg, rgba(8,7,6,0.9) 0%, transparent 100%)",
      }}>
        <span style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 20,
          letterSpacing: "0.08em",
          color: "#f0ece4",
        }}>
          PARALLAX
        </span>
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.3)",
        }}>
          Framer Motion · useScroll · useTransform
        </span>
      </nav>

      <HeroSection scrollY={scrollY} />

      <SpeedRuler scrollYProgress={scrollYProgress} />

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 1,
        background: "rgba(200,191,170,0.05)",
        padding: "80px 40px",
      }}>
        {[
          { value: "7",  unit: "×",   label: "Distinct layers",  speed: 0.12 },
          { value: "40", unit: "",     label: "Dust particles",   speed: -0.05 },
          { value: "0",  unit: "ms",   label: "JS layout cost",   speed: 0.20 },
          { value: "60", unit: "fps",  label: "Spring target",    speed: 0.08 },
        ].map((s, i) => (
          <Stat key={i} {...s} scrollY={scrollY} />
        ))}
      </section>

      <section style={{ padding: "100px 40px" }}>
        <div style={{ marginBottom: 64 }}>
          <p style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 9,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(200,191,170,0.3)",
            marginBottom: 16,
          }}>
            Technique breakdown
          </p>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(40px, 6vw, 72px)",
            lineHeight: 0.95,
            letterSpacing: "0.01em",
            color: "#f0ece4",
          }}>
            SIX LAYERS<br />
            <span style={{ color: "rgba(200,191,170,0.2)" }}>DISSECTED</span>
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1,
          background: "rgba(200,191,170,0.04)",
        }}>
          {CARDS.map((card, i) => (
            <ParallaxCard key={i} {...card} index={i} />
          ))}
        </div>
      </section>

      <ClosingSection scrollY={scrollY} />

      <footer style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "24px 40px",
        borderTop: "1px solid rgba(200,191,170,0.06)",
      }}>
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.2)",
        }}>
          useScroll · useTransform · useSpring
        </span>
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "rgba(200,191,170,0.2)",
        }}>
          Zero repaints · GPU composited
        </span>
      </footer>
    </>
  );
}