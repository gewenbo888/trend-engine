"use client";

import { useEffect, useRef } from "react";

/**
 * Hero background — a living trend network.
 * ~50 drifting nodes connected by faint edges; periodic contagion pulses travel
 * along edges node-by-node. A handful of faint rising S-curves drift in the deep
 * background. Atmospheric, low-opacity, slow — lives behind hero text.
 */
export default function TrendField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0, dpr = 1;

    // Node colors: signal-cyan dominant, occasional surge / synth / pulse
    const COLORS = [
      { r: 34,  g: 230, b: 214 }, // signal cyan — most common
      { r: 34,  g: 230, b: 214 },
      { r: 34,  g: 230, b: 214 },
      { r: 255, g: 77,  b: 141 }, // surge magenta
      { r: 139, g: 109, b: 255 }, // synth violet
      { r: 255, g: 182, b: 39  }, // pulse amber
    ];

    type Node = {
      x: number; y: number;
      vx: number; vy: number;
      r: number;
      ci: number;       // color index
      lit: number;      // 0 = dark, 1 = glowing — decays over time
      litDecay: number; // per-frame decay rate
    };

    type SCurve = {
      x: number; y: number;     // anchor bottom-left of this ghost curve
      vx: number; vy: number;   // drift velocity
      w: number; h: number;     // width / height of the S envelope
      ph: number;               // phase for gentle oscillation
      alpha: number;
    };

    let nodes: Node[] = [];
    let curves: SCurve[] = [];

    // Adjacency: edges[i] = list of j where |dist(i,j)| < threshold
    let edges: [number, number][] = [];
    const LINK_DIST = 160;

    function buildEdges() {
      edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          if (dx * dx + dy * dy < LINK_DIST * LINK_DIST) {
            edges.push([i, j]);
          }
        }
      }
    }

    // ── Pulse system ─────────────────────────────────────────────────────────
    // A pulse is a chain of activations traveling hop by hop
    type Pulse = {
      src: number;      // current lit node
      targets: number[]; // neighbors not yet visited in this wave
      delay: number;    // frames before activating the next hop
      timer: number;
      visited: Set<number>;
    };
    let pulses: Pulse[] = [];
    let pulseTimer = 0;
    const PULSE_INTERVAL = 90; // frames between new pulses

    function launchPulse() {
      const src = Math.floor(Math.random() * nodes.length);
      const visited = new Set<number>([src]);
      nodes[src].lit = 1.0;
      const targets = edges
        .filter(([a, b]) => a === src || b === src)
        .map(([a, b]) => (a === src ? b : a))
        .filter((n) => !visited.has(n));
      pulses.push({ src, targets, delay: 10, timer: 0, visited });
    }

    function stepPulses() {
      const next: Pulse[] = [];
      for (const p of pulses) {
        p.timer++;
        if (p.timer >= p.delay && p.targets.length > 0) {
          // activate each target in this hop
          const nextTargets: number[] = [];
          for (const t of p.targets) {
            if (!p.visited.has(t)) {
              p.visited.add(t);
              nodes[t].lit = 0.9;
              // gather the next hop's targets
              edges
                .filter(([a, b]) => a === t || b === t)
                .map(([a, b]) => (a === t ? b : a))
                .filter((n) => !p.visited.has(n))
                .forEach((n) => nextTargets.push(n));
            }
          }
          p.targets = nextTargets;
          p.timer = 0;
          if (p.targets.length > 0) next.push(p);
          // else pulse terminates
        } else {
          next.push(p);
        }
      }
      pulses = next;
    }
    // ─────────────────────────────────────────────────────────────────────────

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width  = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(60, Math.max(30, Math.floor((w * h) / 14000)));
      nodes = Array.from({ length: count }, () => {
        const ci = Math.floor(Math.random() * COLORS.length);
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.5 + Math.random() * 2.5,
          ci,
          lit: 0,
          litDecay: 0.008 + Math.random() * 0.006,
        };
      });

      curves = Array.from({ length: 6 }, () => ({
        x: Math.random() * w,
        y: h * (0.3 + Math.random() * 0.55),
        vx: (Math.random() - 0.5) * 0.15,
        vy: -(0.05 + Math.random() * 0.08),
        w: 120 + Math.random() * 200,
        h: 60 + Math.random() * 80,
        ph: Math.random() * Math.PI * 2,
        alpha: 0.025 + Math.random() * 0.025,
      }));

      buildEdges();
      pulses = [];
      pulseTimer = 0;
    }

    let tick = 0;

    function drawSCurve(c: SCurve) {
      if (!ctx) return;
      // Draw a faint logistic-style S curve using bezier approximation
      ctx.beginPath();
      const x0 = c.x;
      const y0 = c.y;
      const x1 = x0 + c.w;
      const y1 = y0 - c.h;
      // inflection point roughly in the middle
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(
        x0 + c.w * 0.3, y0,
        x0 + c.w * 0.3, y1,
        x0 + c.w * 0.5, (y0 + y1) / 2
      );
      ctx.bezierCurveTo(
        x0 + c.w * 0.7, y1,
        x0 + c.w * 0.7, y1,
        x1, y1
      );
      ctx.strokeStyle = `rgba(34,230,214,${c.alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function frame() {
      if (!ctx) return;
      tick++;
      ctx.clearRect(0, 0, w, h);

      // ── S-curve drift ──────────────────────────────────────────────────────
      for (const c of curves) {
        c.x += c.vx;
        c.y += c.vy;
        c.ph += 0.004;
        // wrap
        if (c.x > w + 50) c.x = -c.w - 50;
        if (c.x < -c.w - 50) c.x = w + 50;
        if (c.y < -c.h - 50) { c.y = h + 50; c.x = Math.random() * w; }
        if (c.y > h + 50) c.y = -c.h - 50;
        drawSCurve(c);
      }

      // ── Rebuild edges occasionally (nodes drift) ───────────────────────────
      if (tick % 120 === 0) buildEdges();

      // ── Draw edges ─────────────────────────────────────────────────────────
      for (const [i, j] of edges) {
        const ni = nodes[i], nj = nodes[j];
        const dx = ni.x - nj.x, dy = ni.y - nj.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const fade = 1 - dist / LINK_DIST;
        const glow = Math.max(ni.lit, nj.lit);
        const baseAlpha = fade * 0.07;
        const pulseAlpha = glow * fade * 0.25;
        ctx.beginPath();
        ctx.moveTo(ni.x, ni.y);
        ctx.lineTo(nj.x, nj.y);
        ctx.strokeStyle = `rgba(34,230,214,${baseAlpha + pulseAlpha})`;
        ctx.lineWidth = 0.6 + glow * 0.8;
        ctx.stroke();
      }

      // ── Move & draw nodes ──────────────────────────────────────────────────
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0) { n.x = 0; n.vx = Math.abs(n.vx); }
        if (n.x > w) { n.x = w; n.vx = -Math.abs(n.vx); }
        if (n.y < 0) { n.y = 0; n.vy = Math.abs(n.vy); }
        if (n.y > h) { n.y = h; n.vy = -Math.abs(n.vy); }
        n.lit = Math.max(0, n.lit - n.litDecay);

        const c = COLORS[n.ci];
        const base = 0.18 + n.lit * 0.7;

        // glow halo when lit
        if (n.lit > 0.1) {
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 6);
          g.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${n.lit * 0.35})`);
          g.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 6, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${base})`;
        ctx.fill();
      }

      // ── Pulse engine ───────────────────────────────────────────────────────
      pulseTimer++;
      if (pulseTimer >= PULSE_INTERVAL) {
        launchPulse();
        pulseTimer = 0;
      }
      stepPulses();

      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="h-full w-full" />;
}
