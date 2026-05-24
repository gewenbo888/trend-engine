"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { BUBBLES } from "./content";

// ── Bubble / herding sentiment model ────────────────────────────────────────
//
// State per tick:
//   F  = fundamental value  (slowly rising log-trend)
//   P  = market price       (driven by sentiment)
//   S  = sentiment          (herding feedback variable, –1..+1)
//   M  = momentum           (recent price velocity)
//
// Equations:
//   M(t) = α · M(t-1)  +  (1−α) · (P(t-1) − P(t-2)) / F(t-1)
//   S(t) = β · S(t-1)  +  γ · M(t)  +  noise
//   P(t) = P(t-1) · (1 + δ · S(t) + ε · noise)
//   F(t) = F₀ · exp(g · t)
//
// Herding coeff h (slider 0..1):
//   β = 0.85 + 0.1·h     (sentiment persistence)
//   γ = 0.3 + 1.2·h      (momentum feed-through into sentiment)
//   δ = 0.03 + 0.06·h    (sentiment feed-through into price)
//   noise amplitude ε = 0.008 + 0.006·h
//
// ────────────────────────────────────────────────────────────────────────────

const TICKS         = 500;   // total simulation length
const HISTORY_MAX   = TICKS; // we keep the full run

type SimState = {
  prices:      Float32Array; // market price at each tick
  fundamental: Float32Array; // fundamental value at each tick
};

function seededRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s >>> 0) / 4294967296;
  };
}

function runSim(herding: number, bubbleBoost: number, seed: number): SimState {
  const prices      = new Float32Array(TICKS);
  const fundamental = new Float32Array(TICKS);
  const rng         = seededRng(seed);

  // params derived from herding
  const beta  = 0.85 + 0.10 * herding;
  const gamma = 0.30 + 1.20 * herding;
  const delta = 0.03 + 0.06 * herding;
  const eps   = 0.008 + 0.006 * herding;

  const F0 = 100;
  const g  = 0.0015; // growth rate of fundamental

  let P   = F0;
  let S   = 0.02 + bubbleBoost * 0.12; // small positive seed for the bubble
  let M   = 0;
  let Pprev = P;

  for (let t = 0; t < TICKS; t++) {
    const Fval = F0 * Math.exp(g * t);
    fundamental[t] = Fval;

    // momentum = smoothed normalised price velocity
    const vel = (P - Pprev) / Math.max(Fval, 0.1);
    M = 0.82 * M + 0.18 * vel;

    // sentiment update with noise
    const noise1 = (rng() - 0.5) * 2 * eps * 3;
    S = beta * S + gamma * M + noise1;
    // clamp sentiment to prevent blow-up
    S = Math.max(-3, Math.min(3, S));

    // price update
    const noise2 = (rng() - 0.5) * 2 * eps;
    Pprev = P;
    P = P * (1 + delta * S + noise2);
    P = Math.max(1, P); // price can't go below 1

    prices[t] = P;
  }

  return { prices, fundamental };
}

// Phase labels based on price vs. fundamental ratio and direction
type PhaseKey = "accumulation" | "mania" | "blowoff" | "crash" | "capitulation";
const PHASE_LABELS: Record<PhaseKey, { en: string; zh: string }> = {
  accumulation: { en: "Accumulation",     zh: "积累期" },
  mania:        { en: "Mania",            zh: "狂热期" },
  blowoff:      { en: "Blow-off top",     zh: "顶部出逃" },
  crash:        { en: "Crash",            zh: "崩盘" },
  capitulation: { en: "Capitulation",     zh: "投降期" },
};

function getPhase(
  prices: Float32Array,
  fundamental: Float32Array,
  tick: number
): PhaseKey {
  const p = prices[tick]    ?? 100;
  const f = fundamental[tick] ?? 100;
  const ratio = p / f;

  // Need derivative — look back
  const prevP = tick > 5 ? prices[tick - 5] : p;
  const dir   = p - prevP; // positive = rising

  // Find the peak
  let peakTick = 0;
  let peakP    = 0;
  for (let i = 0; i <= tick; i++) {
    if (prices[i] > peakP) { peakP = prices[i]; peakTick = i; }
  }

  if (ratio < 1.15 && dir >= 0)  return "accumulation";
  if (ratio >= 1.15 && dir > 0)  return "mania";
  if (tick === peakTick && ratio > 1.5) return "blowoff";
  if (ratio >= 1.15 && dir < 0)  return "crash";
  return "capitulation";
}

const PHASE_COLORS: Record<PhaseKey, string> = {
  accumulation: "#22e6d6",
  mania:        "#ff4d8d",
  blowoff:      "#ffb627",
  crash:        "#8b6dff",
  capitulation: "#9bfaf1",
};

export default function BubbleSim() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sim config
  const [herding, setHerding] = useState(0.55);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick]       = useState(0);
  const [activeBubble, setActiveBubble] = useState<number | null>(null);

  // Mutable refs for RAF loop
  const playRef    = useRef(true);
  const tickRef    = useRef(0);
  const rafRef     = useRef<number>(0);
  const simRef     = useRef<SimState>(runSim(0.55, 0, 42));
  const herdingRef = useRef(0.55);
  const bubbleSeedRef = useRef(0);

  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { herdingRef.current = herding; }, [herding]);

  // Recompute sim when herding changes
  useEffect(() => {
    simRef.current = runSim(herding, bubbleSeedRef.current, 42);
    tickRef.current = 0;
    setTick(0);
  }, [herding]);

  // Bubble card click — bias toward bigger bubble via bubbleBoost
  const handleBubbleClick = useCallback((idx: number) => {
    setActiveBubble((prev) => (prev === idx ? null : idx));
    bubbleSeedRef.current = idx * 7;
    simRef.current = runSim(herdingRef.current, idx * 0.18, 42 + idx * 13);
    tickRef.current = 0;
    setTick(0);
    setPlaying(true);
    playRef.current = true;
  }, []);

  // Reset
  const handleReset = useCallback(() => {
    simRef.current = runSim(herdingRef.current, bubbleSeedRef.current, 42);
    tickRef.current = 0;
    setTick(0);
    setPlaying(true);
    playRef.current = true;
  }, []);

  // Animation loop
  useEffect(() => {
    const SPEED = 2;
    function loop() {
      if (playRef.current) {
        const next = Math.min(tickRef.current + SPEED, TICKS - 1);
        tickRef.current = next;
        setTick(next);
        if (next >= TICKS - 1) {
          // Auto-loop after pause
          playRef.current = false;
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // ── Canvas chart ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr  = Math.min(window.devicePixelRatio || 1, 2);
    const rect  = canvas.getBoundingClientRect();
    const W     = rect.width;
    const H     = rect.height;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = { top: 20, right: 28, bottom: 36, left: 58 };
    const L = pad.left, R = W - pad.right, T = pad.top, B = H - pad.bottom;
    const cW = R - L, cH = B - T;

    const { prices, fundamental } = simRef.current;

    // Find y-range across the visible portion
    const maxP = Math.max(...Array.from(prices.slice(0, tick + 1)), ...Array.from(fundamental)) * 1.08;
    const minP = Math.min(...Array.from(fundamental)) * 0.85;
    const range = maxP - minP;

    const toX = (t: number) => L + (t / (TICKS - 1)) * cW;
    const toY = (v: number) => B - ((v - minP) / range) * cH;

    // Clear
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = T + (cH * i) / 4;
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke();
    }
    for (let i = 1; i <= 5; i++) {
      const x = L + (cW * i) / 5;
      ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke();
    }

    // ── Fundamental value fill area ────────────────────────────────────────
    ctx.beginPath();
    ctx.moveTo(L, toY(fundamental[0]));
    for (let i = 0; i <= tick; i++) {
      ctx.lineTo(toX(i), toY(fundamental[i]));
    }
    ctx.lineTo(toX(tick), B);
    ctx.lineTo(L, B);
    ctx.closePath();
    ctx.fillStyle = "rgba(155,250,241,0.04)";
    ctx.fill();

    // Fundamental line
    ctx.beginPath();
    for (let i = 0; i <= tick; i++) {
      i === 0 ? ctx.moveTo(toX(i), toY(fundamental[i])) : ctx.lineTo(toX(i), toY(fundamental[i]));
    }
    ctx.strokeStyle = "rgba(34,230,214,0.4)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // ── Market price — colored by phase ──────────────────────────────────
    // Draw price line in segments colored by phase
    if (tick > 0) {
      for (let i = 1; i <= tick; i++) {
        const phase = getPhase(prices, fundamental, i);
        const col   = PHASE_COLORS[phase];

        ctx.beginPath();
        ctx.moveTo(toX(i - 1), toY(prices[i - 1]));
        ctx.lineTo(toX(i), toY(prices[i]));
        ctx.strokeStyle = col;
        ctx.lineWidth   = 2;
        ctx.stroke();
      }

      // Glow on price line (redraw wider, low opacity)
      ctx.beginPath();
      for (let i = 0; i <= tick; i++) {
        i === 0 ? ctx.moveTo(toX(i), toY(prices[i])) : ctx.lineTo(toX(i), toY(prices[i]));
      }
      ctx.strokeStyle = "rgba(255,77,141,0.15)";
      ctx.lineWidth   = 5;
      ctx.stroke();
    }

    // ── Dot at current tick ────────────────────────────────────────────────
    if (tick > 0) {
      const px = toX(tick);
      const py = toY(prices[tick]);
      const phase = getPhase(prices, fundamental, tick);
      const col   = PHASE_COLORS[phase];

      // Glow
      const grd = ctx.createRadialGradient(px, py, 0, px, py, 12);
      grd.addColorStop(0, col + "aa");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = "#06070f";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dot on fundamental
      const fpx = toX(tick);
      const fpy = toY(fundamental[tick]);
      ctx.beginPath();
      ctx.arc(fpx, fpy, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#22e6d6";
      ctx.fill();
    }

    // ── Y-axis labels ─────────────────────────────────────────────────────
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    for (let i = 0; i <= 4; i++) {
      const v = minP + (range * i) / 4;
      const y = toY(v);
      ctx.fillText(Math.round(v).toString(), L - 6, y + 3);
    }

    // ── X-axis label ──────────────────────────────────────────────────────
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillText(lang === "zh" ? "时间 →" : "time →", L + cW / 2, B + 28);

    // ── Y-axis label (rotated) ─────────────────────────────────────────────
    ctx.save();
    ctx.translate(14, T + cH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(lang === "zh" ? "价格" : "price", 0, 0);
    ctx.restore();

  }, [tick, lang]);

  // ── Derived readouts ──────────────────────────────────────────────────────
  const { prices, fundamental } = simRef.current;
  const curPrice    = prices[tick]      ?? 100;
  const curFund     = fundamental[tick] ?? 100;
  const pctAbove    = ((curPrice - curFund) / curFund) * 100;
  const phase       = getPhase(prices, fundamental, tick);
  const phaseLabel  = PHASE_LABELS[phase];
  const phaseColor  = PHASE_COLORS[phase];
  const pctSign     = pctAbove >= 0 ? "+" : "";

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">
            {lang === "zh" ? "泡沫模拟器 · 第 04 节" : "bubble simulator · section 04"}
          </div>
          <h3 className={`mt-1 display text-xl text-pulse-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "Boom, overshoot, crash", zh: "繁荣、过冲、崩盘" }} />
          </h3>
          <p className="mt-1.5 max-w-prose text-[0.8rem] leading-relaxed text-ghost-400">
            <T v={{
              en: "A hype cycle is human imitation leveraged with capital and accelerated by fear of missing out.",
              zh: "炒作周期，是被资本加了杠杆、又被害怕掉队的恐惧所加速的、人类的模仿。",
            }} />
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => {
              setPlaying((v) => !v);
            }}
            className="rounded-full border border-pulse-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-pulse-300 transition hover:border-pulse-400"
          >
            {playing
              ? (lang === "zh" ? "暂停" : "pause")
              : (lang === "zh" ? "播放" : "play")}
          </button>
          <button
            onClick={handleReset}
            className="rounded-full border border-ghost-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-300 transition hover:border-pulse-400"
          >
            {lang === "zh" ? "重置 ↺" : "reset ↺"}
          </button>
        </div>
      </div>

      {/* Herding slider */}
      <div className="mt-5 rounded-xl border border-ghost-500/10 bg-void-900/50 p-4">
        <div className="flex items-center justify-between">
          <span className="mono text-[0.68rem] uppercase tracking-wider text-ghost-500">
            <T v={{ en: "herding / animal spirits", zh: "从众 / 动物精神" }} />
          </span>
          <span className="mono text-sm text-pulse-300">{herding.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={herding}
          onChange={(e) => setHerding(parseFloat(e.target.value))}
          className="w-full mt-2 cursor-pointer h-1 rounded-full appearance-none bg-void-700"
          style={{ accentColor: "#ffb627" }}
        />
        <p className="mt-1.5 text-[0.73rem] text-ghost-500">
          <T v={{
            en: "Stronger herding ⇒ larger overshoot and deeper crash. Low herding ⇒ prices barely depart from fundamentals.",
            zh: "从众越强 ⇒ 过冲越大、崩盘越深。从众越弱 ⇒ 价格几乎不偏离基本面。",
          }} />
        </p>
      </div>

      {/* Canvas */}
      <div className="mt-4 overflow-hidden rounded-xl border border-pulse-500/12 bg-void-950">
        <canvas
          ref={canvasRef}
          className="block h-[280px] w-full md:h-[320px]"
        />
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-5 items-center">
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-8 rounded" style={{ background: "#22e6d6", opacity: 0.5 }} />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Fundamental value", zh: "基本面价值" }} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-8 rounded" style={{ background: "#ff4d8d" }} />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Market price (colored by phase)", zh: "市场价格（按阶段着色）" }} />
          </span>
        </div>
      </div>

      {/* Terminal readout */}
      <div className="mt-4 rounded-xl border border-ghost-500/15 bg-void-950 px-5 py-4 mono text-[0.78rem]">
        <div className="flex flex-wrap gap-x-8 gap-y-2 items-start">
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "当前价格" : "price"}
            </span>
            <div className="mt-0.5 text-base text-pulse-300">
              {curPrice.toFixed(1)}<span className="caret ml-0.5">▊</span>
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "相对基本面" : "vs fundamental"}
            </span>
            <div
              className="mt-0.5 text-base font-bold"
              style={{ color: pctAbove >= 0 ? "#ff4d8d" : "#22e6d6" }}
            >
              {pctSign}{pctAbove.toFixed(1)}%
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "市场阶段" : "phase"}
            </span>
            <div
              className="mt-0.5 text-base font-bold"
              style={{ color: phaseColor }}
            >
              {lang === "zh" ? phaseLabel.zh : phaseLabel.en}
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "进度" : "progress"}
            </span>
            <div className="mt-0.5 text-ghost-300 text-base">
              {Math.round((tick / (TICKS - 1)) * 100)}%
            </div>
          </div>
        </div>

        {/* Phase legend row */}
        <div className="mt-3 pt-2 border-t border-ghost-500/10 flex flex-wrap gap-3">
          {(Object.keys(PHASE_LABELS) as PhaseKey[]).map((k) => (
            <div key={k} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: PHASE_COLORS[k] }}
              />
              <span
                className="text-[0.65rem]"
                style={{ color: phase === k ? PHASE_COLORS[k] : "rgba(150,158,192,0.45)" }}
              >
                {lang === "zh" ? PHASE_LABELS[k].zh : PHASE_LABELS[k].en}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Historical bubbles — clickable */}
      <div className="mt-5">
        <div className="label-mono">
          {lang === "zh" ? "历史泡沫 — 点击加载" : "historical bubbles — click to load"}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {BUBBLES.map((bub, bi) => {
            const isActive = bi === activeBubble;
            return (
              <button
                key={bi}
                onClick={() => handleBubbleClick(bi)}
                className="group rounded-xl border p-3 text-left transition hover:brightness-110"
                style={{
                  borderColor: isActive ? "#ffb627" : "rgba(255,182,39,0.15)",
                  background:  isActive ? "rgba(255,182,39,0.08)" : "rgba(8,10,18,0.6)",
                }}
              >
                <div
                  className="h-1 w-5 rounded-full mb-2"
                  style={{ background: isActive ? "#ffb627" : "rgba(255,182,39,0.4)" }}
                />
                <div
                  className={`text-[0.72rem] font-semibold leading-snug ${lang === "zh" ? "zh" : "mono"}`}
                  style={{ color: isActive ? "#ffb627" : "#ffe0a0" }}
                >
                  <T v={bub.name} />
                </div>
                <div className="mt-1 text-[0.64rem] text-ghost-600">
                  <T v={bub.era} />
                  {" · "}
                  <span className="text-pulse-400">
                    <T v={bub.peak} />
                  </span>
                </div>
                <p className="mt-1.5 text-[0.66rem] leading-relaxed text-ghost-500 group-hover:text-ghost-300 transition">
                  <T v={bub.gloss} />
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="my-6 h-px rule-trend opacity-40" />

      <p className="text-[0.8rem] leading-relaxed text-ghost-400">
        <T v={{
          en: "The shape repeats across centuries because the wiring repeats: genuine idea + cheap money + compelling story ⇒ belief feeds price, price validates belief, until the story cracks and the loop runs in reverse.",
          zh: "形状跨越数个世纪一再重复，因为接线一再重复：真实的想法 + 廉价的资金 + 引人入胜的故事 ⇒ 信念以价格为食，价格验证信念，直到故事破裂，回路反向运行。",
        }} />
      </p>
    </div>
  );
}
