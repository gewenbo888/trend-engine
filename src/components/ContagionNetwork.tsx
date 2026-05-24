"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { PROPAGATION_MODES, CONTAGION_EXAMPLES } from "./content";

/* ─── SIR Node-Link Network Simulation ─────────────────────────── */

type NodeState = "S" | "I" | "R";

interface SimNode {
  id: number;
  x: number;
  y: number;
  state: NodeState;
  ticksInfected: number;
  hub: boolean;
}

interface Edge {
  a: number;
  b: number;
}

interface Pulse {
  a: number;   // from node
  b: number;   // to node
  progress: number; // 0→1
  life: number;
}

const NODE_COUNT = 88;
const CONNECT_RADIUS_FACTOR = 0.22; // fraction of min(w,h)
const HUB_COUNT = 8;
const RECOVER_TICKS = 90;   // how many sim-ticks before I→R
const TICK_EVERY = 2;       // frame interval between sim steps
const FOUNDING_RELIGION_IDX = 3; // index in CONTAGION_EXAMPLES

// State colors (hex)
const COLOR_S  = "#2a3155"; // dim ghost-blue susceptible
const COLOR_I  = "#ff4d8d"; // surge magenta infected
const COLOR_R  = "#8b6dff"; // synth violet recovered
const COLOR_I_GLOW = "rgba(255,77,141,0.35)";
const COLOR_EDGE = "rgba(155,165,210,0.10)";
const COLOR_EDGE_ACTIVE = "rgba(255,77,141,0.7)";

function buildGraph(w: number, h: number): { nodes: SimNode[]; edges: Edge[] } {
  const nodes: SimNode[] = [];
  const pad = 32;
  const uw = w - pad * 2;
  const uh = h - pad * 2;

  // Place hub nodes first (evenly spread)
  const hubAngles = Array.from({ length: HUB_COUNT }, (_, i) => (i / HUB_COUNT) * Math.PI * 2);
  for (let i = 0; i < HUB_COUNT; i++) {
    const cx = w / 2 + Math.cos(hubAngles[i]) * uw * 0.33;
    const cy = h / 2 + Math.sin(hubAngles[i]) * uh * 0.33;
    nodes.push({
      id: i,
      x: cx + (Math.random() - 0.5) * 30,
      y: cy + (Math.random() - 0.5) * 30,
      state: "S",
      ticksInfected: 0,
      hub: true,
    });
  }
  // Fill remaining with random
  for (let i = HUB_COUNT; i < NODE_COUNT; i++) {
    nodes.push({
      id: i,
      x: pad + Math.random() * uw,
      y: pad + Math.random() * uh,
      state: "S",
      ticksInfected: 0,
      hub: false,
    });
  }

  // Proximity edges
  const connectRadius = Math.min(w, h) * CONNECT_RADIUS_FACTOR;
  const edges: Edge[] = [];
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const dx = nodes[a].x - nodes[b].x;
      const dy = nodes[a].y - nodes[b].y;
      const dist = Math.hypot(dx, dy);
      // hubs connect more generously
      const threshold = (nodes[a].hub || nodes[b].hub)
        ? connectRadius * 1.5
        : connectRadius;
      if (dist < threshold) {
        edges.push({ a, b });
      }
    }
  }
  return { nodes, edges };
}

function r0ToProb(r0: number, avgDegree: number): number {
  // prob per edge per tick so that effective R0 ≈ r0
  // R0 = prob * avgDegree * RECOVER_TICKS
  const p = r0 / (avgDegree * RECOVER_TICKS);
  return Math.min(0.99, Math.max(0, p));
}

export default function ContagionNetwork() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sim state (mutable, lives in refs for rAF loop)
  const nodesRef   = useRef<SimNode[]>([]);
  const edgesRef   = useRef<Edge[]>([]);
  const pulsesRef  = useRef<Pulse[]>([]);
  const playRef    = useRef(true);
  const r0Ref      = useRef(1.6);
  const foundingRef = useRef(false); // disable R→ when founding religion preset
  const frameRef   = useRef(0);
  const dimRef     = useRef({ w: 0, h: 0 });

  // React state for UI
  const [playing,   setPlaying]   = useState(true);
  const [r0,        setR0]        = useState(1.6);
  const [founding,  setFounding]  = useState(false);
  const [counts,    setCounts]    = useState({ S: NODE_COUNT - 1, I: 1, R: 0 });
  const [activeEx,  setActiveEx]  = useState<number | null>(1); // default catchy slogan
  const [exGloss,   setExGloss]   = useState<number | null>(1);

  // Sync play/r0/founding into refs
  useEffect(() => { playRef.current = playing; },   [playing]);
  useEffect(() => { r0Ref.current   = r0; },        [r0]);
  useEffect(() => { foundingRef.current = founding; }, [founding]);

  // Seed / reset helper (called inside rAF context)
  const doReset = useCallback(() => {
    const { w, h } = dimRef.current;
    if (w === 0) return;
    const { nodes, edges } = buildGraph(w, h);
    // Patient zero: pick a hub node
    const hubIdx = Math.floor(Math.random() * HUB_COUNT);
    nodes[hubIdx].state = "I";
    nodes[hubIdx].ticksInfected = 1;
    nodesRef.current  = nodes;
    edgesRef.current  = edges;
    pulsesRef.current = [];
    setCounts({ S: NODE_COUNT - 1, I: 1, R: 0 });
  }, []);

  // Expose reset to button handler
  const resetRef = useRef(doReset);
  useEffect(() => { resetRef.current = doReset; }, [doReset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctxOrNull = canvas.getContext("2d");
    if (!ctxOrNull) return;
    const ctx: CanvasRenderingContext2D = ctxOrNull;

    let raf = 0;
    let localFrame = 0;

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr  = Math.min(window.devicePixelRatio || 1, 2);
      const w    = rect.width;
      const h    = rect.height;
      canvas.width  = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dimRef.current = { w, h };
      resetRef.current();
    }

    function simTick() {
      const nodes  = nodesRef.current;
      const edges  = edgesRef.current;
      const pulses = pulsesRef.current;
      const prob   = r0ToProb(r0Ref.current, edges.length / Math.max(1, nodes.length));
      const noRecover = foundingRef.current;

      // Adjacency: for each Infected node, try to infect Susceptible neighbors
      const newInfected: number[] = [];
      for (const edge of edges) {
        const { a, b } = edge;
        const na = nodes[a], nb = nodes[b];
        if (na.state === "I" && nb.state === "S" && Math.random() < prob) {
          newInfected.push(b);
          pulses.push({ a, b, progress: 0, life: 1 });
        }
        if (nb.state === "I" && na.state === "S" && Math.random() < prob) {
          newInfected.push(a);
          pulses.push({ a: b, b: a, progress: 0, life: 1 });
        }
      }
      for (const id of newInfected) {
        nodes[id].state = "I";
        nodes[id].ticksInfected = 1;
      }

      // Age infected nodes → recovery
      let S = 0, I = 0, R = 0;
      for (const n of nodes) {
        if (n.state === "I") {
          n.ticksInfected++;
          if (!noRecover && n.ticksInfected > RECOVER_TICKS) {
            n.state = "R";
            n.ticksInfected = 0;
          }
        }
        if (n.state === "S") S++;
        else if (n.state === "I") I++;
        else R++;
      }
      setCounts({ S, I, R });
    }

    function draw() {
      const { w, h } = dimRef.current;
      if (!canvas || w === 0) return;
      const nodes  = nodesRef.current;
      const edges  = edgesRef.current;
      const pulses = pulsesRef.current;

      ctx.clearRect(0, 0, w, h);

      // Background grid dots
      ctx.fillStyle = "rgba(34,230,214,0.04)";
      for (let gx = 20; gx < w; gx += 28) {
        for (let gy = 20; gy < h; gy += 28) {
          ctx.beginPath();
          ctx.arc(gx, gy, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Edges
      for (const e of edges) {
        const na = nodes[e.a], nb = nodes[e.b];
        if (!na || !nb) continue;
        const active = na.state === "I" || nb.state === "I";
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.strokeStyle = active ? "rgba(255,77,141,0.18)" : COLOR_EDGE;
        ctx.lineWidth   = active ? 0.8 : 0.5;
        ctx.stroke();
      }

      // Transmission pulses
      const alivePulses: Pulse[] = [];
      for (const p of pulses) {
        p.progress += 0.055;
        if (p.progress >= 1) continue;
        const na = nodes[p.a], nb = nodes[p.b];
        if (!na || !nb) continue;
        const px = na.x + (nb.x - na.x) * p.progress;
        const py = na.y + (nb.y - na.y) * p.progress;
        const alpha = Math.sin(p.progress * Math.PI) * 0.9;
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,77,141,${alpha})`;
        ctx.fill();
        // bright edge segment
        ctx.beginPath();
        ctx.moveTo(na.x + (nb.x - na.x) * Math.max(0, p.progress - 0.15),
                   na.y + (nb.y - na.y) * Math.max(0, p.progress - 0.15));
        ctx.lineTo(px, py);
        ctx.strokeStyle = `rgba(255,77,141,${alpha * 0.6})`;
        ctx.lineWidth   = 1.5;
        ctx.stroke();
        alivePulses.push(p);
      }
      pulsesRef.current = alivePulses;

      // Nodes
      for (const n of nodes) {
        if (!n) continue;
        const r = n.hub ? 7 : 4.5;

        if (n.state === "I") {
          // outer glow
          const grd = ctx.createRadialGradient(n.x, n.y, r * 0.5, n.x, n.y, r * 3.5);
          grd.addColorStop(0, COLOR_I_GLOW);
          grd.addColorStop(1, "rgba(255,77,141,0)");
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        if (n.state === "S") {
          ctx.fillStyle = n.hub ? "#3a4570" : COLOR_S;
        } else if (n.state === "I") {
          ctx.fillStyle = COLOR_I;
        } else {
          ctx.fillStyle = COLOR_R;
        }
        ctx.fill();

        // hub ring
        if (n.hub) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 2, 0, Math.PI * 2);
          ctx.strokeStyle = n.state === "I" ? "rgba(255,77,141,0.7)"
                          : n.state === "R" ? "rgba(139,109,255,0.5)"
                          : "rgba(92,242,230,0.25)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    function frame() {
      localFrame++;
      frameRef.current = localFrame;
      if (playRef.current && localFrame % TICK_EVERY === 0) {
        simTick();
      }
      draw();
      raf = requestAnimationFrame(frame);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    frame();

    // Expose reset
    (canvas as HTMLCanvasElement & { _reset: () => void })._reset = () => resetRef.current();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── UI Handlers ────────────────────────────────────────────────

  function handleReset() {
    resetRef.current();
  }

  function handlePreset(idx: number) {
    const ex = CONTAGION_EXAMPLES[idx];
    setR0(ex.r0);
    r0Ref.current = ex.r0;
    setActiveEx(idx);
    setExGloss(idx);
    const isFounding = idx === FOUNDING_RELIGION_IDX;
    setFounding(isFounding);
    foundingRef.current = isFounding;
    resetRef.current();
  }

  const total = Math.max(1, counts.S + counts.I + counts.R);
  const sPct  = (counts.S / total) * 100;
  const iPct  = (counts.I / total) * 100;
  const rPct  = (counts.R / total) * 100;

  const isAboveThreshold = r0 >= 1.0;
  const verdictEn = isAboveThreshold
    ? `R₀ = ${r0.toFixed(1)} — above threshold · sweeps the population`
    : `R₀ = ${r0.toFixed(1)} — below threshold · dies out`;
  const verdictZh = isAboveThreshold
    ? `R₀ = ${r0.toFixed(1)} — 超过阈值 · 席卷全网`
    : `R₀ = ${r0.toFixed(1)} — 低于阈值 · 自行熄灭`;

  const bi = {
    title:    { en: "Contagion Network", zh: "传染网络" },
    caption:  { en: "Ideas spread like epidemics — one threshold decides explode vs fizzle.", zh: "观念如疫病蔓延——一条阈值，决定爆发还是熄灭。" },
    suscept:  { en: "Susceptible", zh: "易感" },
    infected: { en: "Infected", zh: "已感染" },
    recovered:{ en: "Recovered", zh: "已恢复" },
    play:     { en: "Play", zh: "运行" },
    pause:    { en: "Pause", zh: "暂停" },
    reset:    { en: "Reset ↺", zh: "重置 ↺" },
    transLabel:{ en: "Transmissibility", zh: "传播力" },
    presets:  { en: "Presets", zh: "预设场景" },
    propagation: { en: "Propagation Modes", zh: "传播模式" },
    foundNote: { en: "Recovery disabled — belief compounds indefinitely.", zh: "遗忘已禁用——信仰无限复利累积。" },
  } as const;

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="label-mono">
            <T v={bi.title} /> · section 2
          </div>
          <p className="mt-1 text-sm leading-relaxed text-ghost-300">
            <T v={bi.caption} />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="rounded-full border border-surge-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-surge-300 transition hover:border-surge-400"
          >
            {playing ? t(bi.pause, lang) : t(bi.play, lang)}
          </button>
          <button
            onClick={handleReset}
            className="rounded-full border border-ghost-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-300 transition hover:border-signal-400"
          >
            {t(bi.reset, lang)}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="mt-4 overflow-hidden rounded-xl border border-surge-500/15 bg-void-950">
        <canvas ref={canvasRef} className="block h-[300px] w-full md:h-[360px]" />
      </div>

      {/* R0 verdict */}
      <div className="mt-4 flex items-center gap-3">
        <span
          className="mono text-[0.72rem] font-bold tracking-wider"
          style={{ color: isAboveThreshold ? "#ff4d8d" : "#5cf2e6" }}
        >
          {lang === "zh" ? verdictZh : verdictEn}
        </span>
        {founding && (
          <span className="mono text-[0.62rem] text-synth-400">
            {t(bi.foundNote, lang)}
          </span>
        )}
      </div>

      {/* S/I/R stacked bar */}
      <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${sPct}%`, background: "#2a3155" }}
        />
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${iPct}%`, background: "#ff4d8d", boxShadow: "0 0 10px rgba(255,77,141,0.7)" }}
        />
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${rPct}%`, background: "#8b6dff" }}
        />
      </div>

      {/* S/I/R Counts */}
      <div className="mt-2 flex gap-5">
        <span className="mono text-[0.66rem] text-ghost-500 uppercase tracking-wider">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: "#3a4570" }} />
          <T v={bi.suscept} /> <span className="text-ghost-200">{counts.S}</span>
        </span>
        <span className="mono text-[0.66rem] text-ghost-500 uppercase tracking-wider">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: "#ff4d8d" }} />
          <T v={bi.infected} /> <span className="surge-text">{counts.I}</span>
        </span>
        <span className="mono text-[0.66rem] text-ghost-500 uppercase tracking-wider">
          <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: "#8b6dff" }} />
          <T v={bi.recovered} /> <span className="synth-text">{counts.R}</span>
        </span>
      </div>

      {/* Controls: transmissibility slider */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="label-mono">{t(bi.transLabel, lang)}</span>
          <span
            className="mono text-sm font-bold"
            style={{ color: isAboveThreshold ? "#ff4d8d" : "#5cf2e6" }}
          >
            R₀ = {r0.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={0.3}
          max={4.5}
          step={0.05}
          value={r0}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            setR0(val);
            r0Ref.current = val;
            setActiveEx(null);
          }}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ff4d8d ${((r0 - 0.3) / 4.2) * 100}%, #1c2139 ${((r0 - 0.3) / 4.2) * 100}%)`,
            accentColor: "#ff4d8d",
          }}
        />
        <div className="flex justify-between mono text-[0.6rem] text-ghost-500">
          <span>0.3</span>
          <span className="text-ghost-300">threshold R₀=1</span>
          <span>4.5</span>
        </div>
      </div>

      {/* Preset buttons */}
      <div className="mt-4">
        <div className="label-mono mb-2">{t(bi.presets, lang)}</div>
        <div className="flex flex-wrap gap-2">
          {CONTAGION_EXAMPLES.map((ex, idx) => {
            const isActive = activeEx === idx;
            return (
              <button
                key={idx}
                onClick={() => handlePreset(idx)}
                className={`rounded-lg border px-3 py-1.5 mono text-[0.65rem] transition ${
                  isActive
                    ? "border-surge-500/60 bg-surge-500/10 text-surge-300"
                    : "border-ghost-500/20 text-ghost-400 hover:border-surge-500/40 hover:text-surge-300"
                }`}
              >
                <T v={ex.name} />
                <span className="ml-1.5 text-ghost-500">R₀={ex.r0}</span>
              </button>
            );
          })}
        </div>
        {/* Active preset gloss */}
        {exGloss !== null && (
          <p className="mt-2 mono text-[0.72rem] leading-relaxed text-ghost-300 border-l-2 border-surge-500/30 pl-3">
            <T v={CONTAGION_EXAMPLES[exGloss].gloss} />
          </p>
        )}
      </div>

      {/* Propagation modes legend */}
      <div className="mt-6">
        <div className="label-mono mb-3">{t(bi.propagation, lang)}</div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PROPAGATION_MODES.map((mode, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl border border-ghost-500/10 bg-void-900/60 p-3"
              style={{ borderLeft: `2px solid ${mode.accent}` }}
            >
              <div
                className="mt-0.5 h-2 w-2 shrink-0 rounded-full"
                style={{ background: mode.accent, boxShadow: `0 0 6px ${mode.accent}` }}
              />
              <div>
                <div
                  className={`mono text-[0.75rem] font-bold ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: mode.accent }}
                >
                  <T v={mode.name} />
                </div>
                <p className={`mt-0.5 text-[0.72rem] leading-relaxed text-ghost-300 ${lang === "zh" ? "zh" : ""}`}>
                  <T v={mode.gloss} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
