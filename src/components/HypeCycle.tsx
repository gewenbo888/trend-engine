"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { HYPE_PHASES } from "./content";

// ── Hype-cycle curve geometry ────────────────────────────────────────────────
// Five control points define the canonical curve shape.
// We build a smooth path using cubic Bézier segments and sample it at fine
// resolution so we can place a travelling dot at any arc-length position.
//
// Normalised coordinate space: x ∈ [0,1], y ∈ [0,1] where 1 = top.
// The five phases sit at these approximate positions along the arc:
//   0  Trigger                   x≈0.08  y≈0.22
//   1  Peak of inflated exp.     x≈0.28  y≈0.95
//   2  Trough of disillusionment x≈0.50  y≈0.12
//   3  Slope of enlightenment    x≈0.72  y≈0.52
//   4  Plateau of productivity   x≈0.92  y≈0.42
//
// ────────────────────────────────────────────────────────────────────────────

// Bezier control points — [x,y] in 0..1 space
// Path: start → trigger → peak → trough → slope → plateau → end
const PATH_BEZIER: [number, number][] = [
  // M  start
  [0.02, 0.20],
  // cubic to trigger region
  [0.08, 0.22],
  // cubic to peak  — rises steeply
  [0.15, 0.85], [0.22, 0.96], [0.28, 0.96],
  // cubic to trough — sharp drop
  [0.34, 0.96], [0.40, 0.08], [0.50, 0.10],
  // cubic to slope  — gentle ascent
  [0.60, 0.12], [0.66, 0.50], [0.72, 0.52],
  // cubic to plateau — moderate level
  [0.78, 0.54], [0.86, 0.43], [0.95, 0.43],
];

// Pre-sample the cubic Bézier path into N points for arc-length param
const SAMPLES = 600;

type Pt = { x: number; y: number };

function cubicBezier(
  p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number
): Pt {
  const mt = 1 - t;
  return {
    x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
    y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
  };
}

// Build the full path as an array of {x,y} in 0..1 space
function buildCurvePts(): Pt[] {
  // We define 4 cubic bezier segments connecting the 5 phases
  // Segment control points (in 0..1 space):
  const segments: [Pt, Pt, Pt, Pt][] = [
    // 0: start → trigger slope beginning
    [
      { x: 0.02, y: 0.20 },
      { x: 0.05, y: 0.22 },
      { x: 0.06, y: 0.24 },
      { x: 0.08, y: 0.27 },
    ],
    // 1: gentle rise → peak
    [
      { x: 0.08, y: 0.27 },
      { x: 0.14, y: 0.80 },
      { x: 0.22, y: 0.98 },
      { x: 0.28, y: 0.97 },
    ],
    // 2: crash into trough
    [
      { x: 0.28, y: 0.97 },
      { x: 0.36, y: 0.96 },
      { x: 0.42, y: 0.06 },
      { x: 0.50, y: 0.08 },
    ],
    // 3: trough → slope of enlightenment → plateau
    [
      { x: 0.50, y: 0.08 },
      { x: 0.60, y: 0.10 },
      { x: 0.68, y: 0.52 },
      { x: 0.78, y: 0.52 },
    ],
    // 4: slope → plateau
    [
      { x: 0.78, y: 0.52 },
      { x: 0.86, y: 0.52 },
      { x: 0.90, y: 0.42 },
      { x: 0.96, y: 0.42 },
    ],
  ];

  const pts: Pt[] = [];
  const perSeg = Math.ceil(SAMPLES / segments.length);
  for (const [p0, p1, p2, p3] of segments) {
    for (let i = 0; i <= perSeg; i++) {
      pts.push(cubicBezier(p0, p1, p2, p3, i / perSeg));
    }
  }
  return pts;
}

// Arc-length parameter: curvePts[i] → cumulative distance
function buildArcLen(pts: Pt[]): number[] {
  const arcs: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    arcs.push(arcs[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  return arcs;
}

// Normalised arc-length (0..1) → index into pts
function arcLenToIndex(arcLens: number[], t: number): number {
  const total = arcLens[arcLens.length - 1];
  const target = t * total;
  let lo = 0, hi = arcLens.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arcLens[mid] < target) lo = mid + 1; else hi = mid;
  }
  return lo;
}

// The arc-length positions of the 5 phase markers along the curve (0..1)
const PHASE_T: number[] = [0.06, 0.30, 0.52, 0.74, 0.94];

// Determine which phase region the dot is currently in
function currentPhaseIdx(dotT: number): number {
  for (let i = PHASE_T.length - 1; i >= 0; i--) {
    if (dotT >= PHASE_T[i] - 0.05) return i;
  }
  return 0;
}

const CURVE_PTS = buildCurvePts();
const ARC_LENS  = buildArcLen(CURVE_PTS);

// Speed: dot completes the loop in ~8 seconds at 60fps
const LOOP_DURATION = 480; // frames

export default function HypeCycle() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animation state
  const [playing, setPlaying] = useState(true);
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null);
  const [activePhase, setActivePhase] = useState(0);
  const [dotT, setDotT] = useState(0); // 0..1 arc-length position

  const playRef   = useRef(true);
  const frameRef  = useRef(0);       // frame count
  const dotTRef   = useRef(0);
  const selRef    = useRef<number | null>(null);
  const rafRef    = useRef<number>(0);

  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { selRef.current = selectedPhase; }, [selectedPhase]);

  // ── Draw on state changes ────────────────────────────────────────────────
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

    // Chart area padding
    const pad = { top: 24, right: 24, bottom: 40, left: 56 };
    const L = pad.left, R = W - pad.right, T = pad.top, B = H - pad.bottom;
    const cW = R - L, cH = B - T;

    // Map normalised 0..1 → canvas px
    const toX = (nx: number) => L + nx * cW;
    const toY = (ny: number) => B - ny * cH; // y=1 = top

    // ── Background grid ────────────────────────────────────────────────────
    ctx.clearRect(0, 0, W, H);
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

    // ── Phase region shading ───────────────────────────────────────────────
    // Each phase spans from its T to the next
    const boundaries = [...PHASE_T, 1.0];
    for (let pi = 0; pi < HYPE_PHASES.length; pi++) {
      const x0 = toX(boundaries[pi] - 0.03);
      const x1 = toX(boundaries[pi + 1] - 0.03);
      const hex = HYPE_PHASES[pi].accent.replace("#", "");
      const r   = parseInt(hex.slice(0, 2), 16);
      const g   = parseInt(hex.slice(2, 4), 16);
      const b   = parseInt(hex.slice(4, 6), 16);
      const isActive = pi === activePhase;
      ctx.fillStyle = `rgba(${r},${g},${b},${isActive ? 0.07 : 0.025})`;
      ctx.fillRect(x0, T, x1 - x0, cH);
    }

    // ── Y-axis labels ──────────────────────────────────────────────────────
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    const yLabels =
      lang === "zh"
        ? ["低", "", "中", "", "高"]
        : ["low", "", "mid", "", "high"];
    yLabels.forEach((lbl, i) => {
      const y = B - (i / (yLabels.length - 1)) * cH;
      ctx.fillText(lbl, L - 6, y + 3);
    });

    // ── X-axis label ───────────────────────────────────────────────────────
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    const xLbl = lang === "zh" ? "时间 / 成熟度 →" : "time / maturity →";
    ctx.fillText(xLbl, L + cW / 2, B + 28);

    // ── Y-axis label (rotated) ─────────────────────────────────────────────
    ctx.save();
    ctx.translate(14, T + cH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const yAxisLbl = lang === "zh" ? "预期 / 关注度" : "expectations / visibility";
    ctx.fillText(yAxisLbl, 0, 0);
    ctx.restore();

    // ── Main hype curve ────────────────────────────────────────────────────
    // Draw glow first (wider, low opacity)
    ctx.beginPath();
    CURVE_PTS.forEach((p, i) => {
      const px = toX(p.x), py = toY(p.y);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    });
    ctx.strokeStyle = "rgba(34,230,214,0.18)";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Bright curve
    ctx.beginPath();
    CURVE_PTS.forEach((p, i) => {
      const px = toX(p.x), py = toY(p.y);
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    });
    ctx.strokeStyle = "#22e6d6";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ── Phase marker dots ──────────────────────────────────────────────────
    HYPE_PHASES.forEach((phase, pi) => {
      const idx = arcLenToIndex(ARC_LENS, PHASE_T[pi]);
      const p   = CURVE_PTS[Math.min(idx, CURVE_PTS.length - 1)];
      const px  = toX(p.x);
      const py  = toY(p.y);
      const isActive = pi === activePhase;
      const hex = phase.accent.replace("#", "");
      const r   = parseInt(hex.slice(0, 2), 16);
      const g   = parseInt(hex.slice(2, 4), 16);
      const b   = parseInt(hex.slice(4, 6), 16);

      // Glow halo
      if (isActive) {
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 20);
        grd.addColorStop(0, `rgba(${r},${g},${b},0.4)`);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(px, py, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer ring
      ctx.beginPath();
      ctx.arc(px, py, isActive ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},0.15)`;
      ctx.fill();
      ctx.strokeStyle = phase.accent;
      ctx.lineWidth   = isActive ? 2 : 1.5;
      ctx.stroke();

      // Inner dot
      ctx.beginPath();
      ctx.arc(px, py, isActive ? 4 : 3, 0, Math.PI * 2);
      ctx.fillStyle = phase.accent;
      ctx.fill();

      // Phase label — positioned above or below the curve
      const above = p.y > 0.45; // if high on chart, label below
      const labelY = above ? py + 22 : py - 16;
      const labelX = px;

      ctx.font = `bold 9px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = isActive ? phase.accent : `rgba(${r},${g},${b},0.65)`;

      const nameStr = lang === "zh"
        ? phase.name.zh
        : phase.name.en;

      // Wrap long names for en
      if (lang === "en" && nameStr.length > 12) {
        const words = nameStr.split(" ");
        const mid   = Math.ceil(words.length / 2);
        const line1 = words.slice(0, mid).join(" ");
        const line2 = words.slice(mid).join(" ");
        ctx.fillText(line1, labelX, labelY);
        ctx.fillText(line2, labelX, labelY + 12);
      } else {
        ctx.fillText(nameStr, labelX, labelY);
      }
    });

    // ── Travelling dot ─────────────────────────────────────────────────────
    const dotIdx = arcLenToIndex(ARC_LENS, dotT);
    const dp = CURVE_PTS[Math.min(dotIdx, CURVE_PTS.length - 1)];
    const dpx = toX(dp.x);
    const dpy = toY(dp.y);

    // Trail glow
    const grd = ctx.createRadialGradient(dpx, dpy, 0, dpx, dpy, 14);
    grd.addColorStop(0, "rgba(255,255,255,0.7)");
    grd.addColorStop(0.4, "rgba(255,200,100,0.4)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(dpx, dpy, 14, 0, Math.PI * 2);
    ctx.fill();

    // Dot
    ctx.beginPath();
    ctx.arc(dpx, dpy, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#ffb627";
    ctx.lineWidth   = 2;
    ctx.stroke();

  }, [dotT, activePhase, lang]);

  // ── Animation loop ───────────────────────────────────────────────────────
  useEffect(() => {
    function loop() {
      if (playRef.current && selRef.current === null) {
        frameRef.current = (frameRef.current + 1) % LOOP_DURATION;
        const newT = frameRef.current / LOOP_DURATION;
        dotTRef.current = newT;
        setDotT(newT);
        setActivePhase(currentPhaseIdx(newT));
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // ── Click a phase ────────────────────────────────────────────────────────
  const handlePhaseClick = useCallback((idx: number) => {
    if (selectedPhase === idx) {
      // deselect = resume
      setSelectedPhase(null);
      setPlaying(true);
    } else {
      setSelectedPhase(idx);
      setPlaying(false);
      playRef.current = false;
      // Jump dot to phase position
      const t = PHASE_T[idx];
      dotTRef.current = t;
      frameRef.current = Math.round(t * LOOP_DURATION);
      setDotT(t);
      setActivePhase(idx);
    }
  }, [selectedPhase]);

  const handlePlayPause = useCallback(() => {
    if (!playing) {
      setSelectedPhase(null);
      selRef.current = null;
    }
    setPlaying((v) => !v);
  }, [playing]);

  const activePhaseData = HYPE_PHASES[activePhase];

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">
            {lang === "zh" ? "炒作周期 · 第 04 节" : "hype cycle · section 04"}
          </div>
          <h3 className={`mt-1 display text-xl text-surge-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "The anatomy of hype", zh: "炒作的解剖" }} />
          </h3>
          <p className="mt-1.5 max-w-prose text-[0.8rem] leading-relaxed text-ghost-400">
            <T v={{
              en: "Every technology trend climbs hype, crashes into disillusionment, then quietly matures.",
              zh: "每一种技术趋势都会攀升炒作，坠入幻灭，然后悄然成熟。",
            }} />
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={handlePlayPause}
            className="rounded-full border border-surge-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-surge-300 transition hover:border-surge-400"
          >
            {playing
              ? (lang === "zh" ? "暂停" : "pause")
              : (lang === "zh" ? "播放" : "play")}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="mt-5 overflow-hidden rounded-xl border border-surge-500/12 bg-void-950">
        <canvas
          ref={canvasRef}
          className="block h-[300px] w-full md:h-[340px]"
        />
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-8 rounded" style={{ background: "#22e6d6" }} />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Expectation curve", zh: "预期曲线" }} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-full border-2"
            style={{ borderColor: "#ffffff", background: "#ffb62740" }}
          />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Current position (auto-travels)", zh: "当前位置（自动行进）" }} />
          </span>
        </div>
      </div>

      {/* Active phase readout */}
      <div className="mt-4 rounded-xl border border-ghost-500/15 bg-void-950 px-5 py-4 mono text-[0.78rem]">
        <div className="flex flex-wrap gap-x-8 gap-y-2 items-start">
          <div className="min-w-[120px]">
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "当前阶段" : "active phase"}
            </span>
            <div
              className="mt-0.5 text-base font-bold"
              style={{ color: activePhaseData.accent }}
            >
              <T v={activePhaseData.name} />
              <span className="caret ml-0.5" style={{ color: activePhaseData.accent }}>▊</span>
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "注解" : "gloss"}
            </span>
            <p className="mt-0.5 text-ghost-300 text-[0.76rem] leading-relaxed">
              <T v={activePhaseData.gloss} />
            </p>
          </div>
        </div>
      </div>

      {/* Phase cards — clickable */}
      <div className="mt-5">
        <div className="label-mono">
          {lang === "zh" ? "五个阶段 — 点击跳转" : "five phases — click to jump"}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-5">
          {HYPE_PHASES.map((phase, pi) => {
            const isActive   = pi === activePhase;
            const isSelected = pi === selectedPhase;
            const hex = phase.accent.replace("#", "");
            const r   = parseInt(hex.slice(0, 2), 16);
            const g   = parseInt(hex.slice(2, 4), 16);
            const b   = parseInt(hex.slice(4, 6), 16);
            return (
              <button
                key={pi}
                onClick={() => handlePhaseClick(pi)}
                className="group rounded-xl border p-3 text-left transition hover:brightness-110"
                style={{
                  borderColor: isActive || isSelected
                    ? phase.accent
                    : `rgba(${r},${g},${b},0.2)`,
                  background: isActive
                    ? `rgba(${r},${g},${b},0.12)`
                    : "rgba(8,10,18,0.6)",
                }}
              >
                <div
                  className="h-1 w-6 rounded-full mb-2"
                  style={{ background: phase.accent }}
                />
                <div
                  className={`text-[0.72rem] font-semibold leading-snug ${lang === "zh" ? "zh" : "mono"}`}
                  style={{ color: phase.accent }}
                >
                  <T v={phase.name} />
                </div>
                <p className="mt-1.5 text-[0.68rem] leading-relaxed text-ghost-500 group-hover:text-ghost-300 transition">
                  <T v={phase.gloss} />
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="my-6 h-px rule-trend opacity-40" />

      <p className="text-[0.8rem] leading-relaxed text-ghost-400">
        <T v={{
          en: "From Dutch tulips to dot-com to AI: the shape repeats because the wiring repeats. Expectations inflate faster than reality, then crash harder, then the genuinely useful survivors quietly compound.",
          zh: "从荷兰郁金香到互联网，再到人工智能：形状一再重复，因为接线一再重复。预期比现实膨胀得更快，然后崩得更猛，然后真正有用的幸存者悄然复利。",
        }} />
      </p>
    </div>
  );
}
