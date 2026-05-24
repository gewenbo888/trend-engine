"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import {
  TREND_MECHANISMS,
  ADOPTION_STAGES,
  DIFFUSION_DOMAINS,
} from "./content";

// ── Bass diffusion model ────────────────────────────────────────────────────
// F(t)  = cumulative fraction adopted (0 → 1)
// dF/dt = (p + q·F) · (1 − F)
//
// We compute discrete time-series up front and render from that array.
// dt = 1 time-unit per step; T_MAX steps total.
// ────────────────────────────────────────────────────────────────────────────

const T_MAX   = 400;  // total simulation steps
const DT      = 0.08; // delta-t per step

type Series = {
  cumulative: Float32Array; // F(t)   length = T_MAX
  rate:       Float32Array; // dF     length = T_MAX
  peakStep:   number;       // argmax of rate
};

function computeSeries(p: number, q: number): Series {
  const cumulative = new Float32Array(T_MAX);
  const rate       = new Float32Array(T_MAX);
  let F = 0.00001; // seed
  let peakStep = 0;
  let peakRate = 0;
  for (let i = 0; i < T_MAX; i++) {
    cumulative[i] = F;
    const dF = (p + q * F) * (1 - F) * DT;
    rate[i] = dF / DT; // instantaneous adoption rate (per unit time)
    if (rate[i] > peakRate) { peakRate = rate[i]; peakStep = i; }
    F = Math.min(1, F + dF);
  }
  return { cumulative, rate, peakStep };
}

// Cumulative stage boundaries: [0, 2.5, 16, 50, 84, 100] in %
function stageForPct(pct: number): number {
  let cum = 0;
  for (let i = 0; i < ADOPTION_STAGES.length; i++) {
    cum += ADOPTION_STAGES[i].pct;
    if (pct <= cum) return i;
  }
  return ADOPTION_STAGES.length - 1;
}

// x pixel for step index within chart area [left, right]
function stepToX(step: number, left: number, right: number) {
  return left + (step / (T_MAX - 1)) * (right - left);
}
// y pixel for a value in [0, maxVal] within chart area [top, bottom]
function valToY(v: number, maxVal: number, top: number, bottom: number) {
  return bottom - (v / maxVal) * (bottom - top);
}

export default function DiffusionLab() {
  const { lang } = useLang();

  // ── slider state ──────────────────────────────────────────────────────────
  const [p, setP] = useState(0.03);  // innovation coeff
  const [q, setQ] = useState(0.38);  // imitation coeff
  const [playing, setPlaying] = useState(true);

  // ── simulation state ──────────────────────────────────────────────────────
  const [series, setSeries]   = useState<Series>(() => computeSeries(0.03, 0.38));
  const [step, setStep]       = useState(0);
  const stepRef               = useRef(0);
  const playRef               = useRef(true);
  const seriesRef             = useRef(series);
  const rafRef                = useRef<number>(0);

  // keep refs in sync
  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { seriesRef.current = series; }, [series]);

  // recompute series when p/q change
  useEffect(() => {
    const s = computeSeries(p, q);
    setSeries(s);
    seriesRef.current = s;
    setStep(0);
    stepRef.current = 0;
  }, [p, q]);

  // animation loop
  useEffect(() => {
    let last = 0;
    const SPEED = 2; // steps per frame
    function loop(ts: number) {
      if (playRef.current && ts - last > 16) {
        last = ts;
        const next = stepRef.current + SPEED;
        if (next < T_MAX) {
          stepRef.current = next;
          setStep(next);
        } else {
          stepRef.current = T_MAX - 1;
          setStep(T_MAX - 1);
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []); // intentionally no deps — stepRef + playRef keep it in sync

  const reset = useCallback(() => {
    setStep(0);
    stepRef.current = 0;
  }, []);

  // ── canvas chart ──────────────────────────────────────────────────────────
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // layout constants
    const pad = { top: 18, right: 22, bottom: 36, left: 48 };
    const left   = pad.left;
    const right  = W - pad.right;
    const top    = pad.top;
    const bottom = H - pad.bottom;
    const cw     = right - left;
    const ch     = bottom - top;

    const { cumulative, rate } = series;
    const maxRate = Math.max(...Array.from(rate)) * 1.15 || 0.01;
    // cumulative goes 0→1; rate goes 0→maxRate

    // ── clear ────────────────────────────────────────────────────────────────
    ctx.clearRect(0, 0, W, H);

    // ── grid ─────────────────────────────────────────────────────────────────
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = top + (ch * i) / 4;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
    }
    for (let i = 1; i <= 6; i++) {
      const x = left + (cw * i) / 6;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
    }

    // ── adoption stage bands (cumulative % on left y-axis = 0..1) ────────────
    let cumBandPct = 0;
    for (const stage of ADOPTION_STAGES) {
      const y1 = valToY((cumBandPct + stage.pct) / 100, 1, top, bottom);
      const y2 = valToY(cumBandPct / 100, 1, top, bottom);
      // parse hex accent to rgba
      const hex = stage.accent.replace("#", "");
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      ctx.fillStyle = `rgba(${r},${g},${b},0.06)`;
      ctx.fillRect(left, y1, cw, y2 - y1);
      // small label at the right edge
      ctx.fillStyle = `rgba(${r},${g},${b},0.55)`;
      ctx.font = `10px 'JetBrains Mono', monospace`;
      ctx.textAlign = "right";
      ctx.fillText(
        lang === "zh" ? t(stage.name, "zh") : t(stage.name, "en"),
        right - 4,
        (y1 + y2) / 2 + 4
      );
      cumBandPct += stage.pct;
    }

    // ── cumulative S-curve fill gradient ─────────────────────────────────────
    const fillGrad = ctx.createLinearGradient(0, top, 0, bottom);
    fillGrad.addColorStop(0, "rgba(34,230,214,0.18)");
    fillGrad.addColorStop(1, "rgba(34,230,214,0.01)");

    ctx.beginPath();
    ctx.moveTo(left, bottom);
    for (let i = 0; i < T_MAX; i++) {
      const x = stepToX(i, left, right);
      const y = valToY(cumulative[i], 1, top, bottom);
      i === 0 ? ctx.moveTo(x, bottom) : ctx.lineTo(x, y);
    }
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // cumulative line
    ctx.beginPath();
    for (let i = 0; i < T_MAX; i++) {
      const x = stepToX(i, left, right);
      const y = valToY(cumulative[i], 1, top, bottom);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "#22e6d6";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ── rate bell curve ───────────────────────────────────────────────────────
    ctx.beginPath();
    for (let i = 0; i < T_MAX; i++) {
      const x = stepToX(i, left, right);
      const y = valToY(rate[i], maxRate, top, bottom);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,77,141,0.75)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // ── sweep marker (current step) ───────────────────────────────────────────
    const sx = stepToX(step, left, right);
    ctx.beginPath();
    ctx.moveTo(sx, top);
    ctx.lineTo(sx, bottom);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // dot on S-curve at current step
    const cy_dot = valToY(cumulative[step] ?? 0, 1, top, bottom);
    ctx.beginPath();
    ctx.arc(sx, cy_dot, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#22e6d6";
    ctx.fill();
    ctx.strokeStyle = "#0a0a0c";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // dot on rate curve
    const ry_dot = valToY(rate[step] ?? 0, maxRate, top, bottom);
    ctx.beginPath();
    ctx.arc(sx, ry_dot, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff4d8d";
    ctx.fill();
    ctx.strokeStyle = "#0a0a0c";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // ── y-axis labels ─────────────────────────────────────────────────────────
    ctx.font = `9px 'JetBrains Mono', monospace`;
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    for (let v = 0; v <= 4; v++) {
      const pct = (v / 4) * 100;
      const y = valToY(pct / 100, 1, top, bottom);
      ctx.fillText(`${Math.round(pct)}%`, left - 5, y + 3);
    }

    // ── x-axis label ─────────────────────────────────────────────────────────
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = `9px 'JetBrains Mono', monospace`;
    const timeLabel = lang === "zh" ? "时间 →" : "time →";
    ctx.fillText(timeLabel, left + cw / 2, H - 6);

  }, [series, step, lang]);

  // ── derived readouts ──────────────────────────────────────────────────────
  const adoptedPct   = Math.round((series.cumulative[step] ?? 0) * 1000) / 10;
  const currentStage = stageForPct(adoptedPct);
  const stage        = ADOPTION_STAGES[currentStage];
  const timeToPeak   = series.peakStep; // in model-time units

  // ── Slider component helper ───────────────────────────────────────────────
  // Inline for type safety
  const sliderClass =
    "w-full accent-signal-400 cursor-pointer h-1 rounded-full appearance-none bg-void-700";

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">
            {lang === "zh" ? "扩散实验室 · Bass 采用模型" : "diffusion lab · bass adoption model"}
          </div>
          <h3 className={`mt-1 display text-xl text-signal-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "The S-curve every trend must climb", zh: "每一种趋势都必须攀登的 S 曲线" }} />
          </h3>
          <p className="mt-1.5 max-w-prose text-[0.8rem] leading-relaxed text-ghost-400">
            <T v={{
              en: "Adoption spreads by two forces: external triggers (p) and word-of-mouth imitation (q). Their interplay traces a universal S-curve — slow at first, then explosive, then saturating.",
              zh: "采用由两种力量推动：外部触发（p）与口耳相传的模仿（q）。两者的交互，勾勒出一条普适的 S 曲线——起初迟缓，继而爆发，最终饱和。",
            }} />
          </p>
        </div>

        {/* play/pause + reset */}
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setPlaying((v) => !v)}
            className="rounded-full border border-signal-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-signal-300 transition hover:border-signal-400"
          >
            {playing
              ? (lang === "zh" ? "暂停" : "pause")
              : (lang === "zh" ? "播放" : "play")}
          </button>
          <button
            onClick={reset}
            className="rounded-full border border-ghost-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-300 transition hover:border-signal-400"
          >
            {lang === "zh" ? "重置 ↺" : "reset ↺"}
          </button>
        </div>
      </div>

      {/* ── Sliders ─────────────────────────────────────────────────────────── */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* p slider */}
        <div className="rounded-xl border border-ghost-500/10 bg-void-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="mono text-[0.68rem] uppercase tracking-wider text-ghost-500">
              p —&nbsp;
              <T v={{ en: "innovation / external", zh: "创新 / 外部影响" }} />
            </span>
            <span className="mono text-sm text-signal-300">{p.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min={0.001}
            max={0.05}
            step={0.001}
            value={p}
            onChange={(e) => { setP(parseFloat(e.target.value)); reset(); }}
            className={`${sliderClass} mt-2`}
          />
          <p className="mt-1.5 text-[0.73rem] text-ghost-500">
            <T v={{
              en: "Ads, press, inherent novelty — early adopters arrive even without seeing others do it.",
              zh: "广告、媒体、内在新奇感——早期采用者即便未见他人采用，也会到来。",
            }} />
          </p>
        </div>

        {/* q slider */}
        <div className="rounded-xl border border-ghost-500/10 bg-void-900/50 p-4">
          <div className="flex items-center justify-between">
            <span className="mono text-[0.68rem] uppercase tracking-wider text-ghost-500">
              q —&nbsp;
              <T v={{ en: "imitation / word-of-mouth", zh: "模仿 / 口耳相传" }} />
            </span>
            <span className="mono text-sm text-surge-300">{q.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.8}
            step={0.01}
            value={q}
            onChange={(e) => { setQ(parseFloat(e.target.value)); reset(); }}
            className={`${sliderClass} mt-2`}
            style={{ accentColor: "#ff4d8d" }}
          />
          <p className="mt-1.5 text-[0.73rem] text-ghost-500">
            <T v={{
              en: "Social proof and contagion — each adopter makes the next more likely. Drives the explosive phase.",
              zh: "社会认同与传染——每一位采用者都使下一位更有可能采用。驱动爆发阶段。",
            }} />
          </p>
        </div>
      </div>

      {/* ── Chart canvas ────────────────────────────────────────────────────── */}
      <div className="mt-5 overflow-hidden rounded-xl border border-signal-500/12 bg-void-950">
        <canvas
          ref={canvasRef}
          className="block h-[280px] w-full md:h-[320px]"
        />
      </div>

      {/* legend row */}
      <div className="mt-3 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-8 rounded" style={{ background: "#22e6d6" }} />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Cumulative adoption", zh: "累计采用率" }} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-8 rounded" style={{ background: "#ff4d8d" }} />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Adoption rate (per period)", zh: "单期采用速率" }} />
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-[2px] w-3 rounded border-dashed border-t border-white/30" />
          <span className="mono text-[0.68rem] text-ghost-400">
            <T v={{ en: "Current time", zh: "当前时刻" }} />
          </span>
        </div>
      </div>

      {/* ── Terminal readout ─────────────────────────────────────────────────── */}
      <div className="mt-4 rounded-xl border border-ghost-500/15 bg-void-950 px-5 py-4 mono text-[0.78rem]">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "当前采用率" : "adopted"}
            </span>
            <div className="mt-0.5 text-signal-300 text-base">
              {adoptedPct.toFixed(1)}%
              <span className="caret" />
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "当前阶段" : "stage"}
            </span>
            <div
              className="mt-0.5 text-base"
              style={{ color: stage.accent }}
            >
              <T v={stage.name} />
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "达峰步数" : "time to peak rate"}
            </span>
            <div className="mt-0.5 text-pulse-300 text-base">
              {lang === "zh"
                ? `第 ${timeToPeak} 步`
                : `step ${timeToPeak}`}
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "p · q" : "p · q"}
            </span>
            <div className="mt-0.5 text-ghost-300 text-base">
              {p.toFixed(3)} · {q.toFixed(2)}
            </div>
          </div>
        </div>
        {/* stage gloss */}
        <p className="mt-3 text-ghost-500 text-[0.72rem] leading-relaxed border-t border-ghost-500/10 pt-2">
          <T v={stage.gloss} />
        </p>
      </div>

      {/* ── Trend mechanisms legend ──────────────────────────────────────────── */}
      <div className="mt-7">
        <div className="label-mono">
          {lang === "zh" ? "五种传播机制" : "five mechanisms of spread"}
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {TREND_MECHANISMS.map((m) => (
            <div
              key={m.key}
              className="group flex items-start gap-3 rounded-xl border border-ghost-500/10 bg-void-900/40 px-4 py-3 transition hover:bg-void-900/80"
            >
              <span
                className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: m.accent, boxShadow: `0 0 8px ${m.accent}80` }}
              />
              <div>
                <span
                  className={`mono text-[0.78rem] font-semibold ${lang === "zh" ? "zh" : ""}`}
                  style={{ color: m.accent }}
                >
                  <T v={m.name} />
                </span>
                <span className="ml-2 text-[0.75rem] text-ghost-500">
                  <T v={m.gloss} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Diffusion domains ────────────────────────────────────────────────── */}
      <div className="mt-7">
        <div className="label-mono">
          {lang === "zh" ? "同一回路，四个领域" : "the same loop — four domains"}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DIFFUSION_DOMAINS.map((d, i) => (
            <div
              key={i}
              className="rounded-xl p-4"
              style={{
                background: "rgba(8,9,15,0.6)",
                borderTop: `2px solid ${d.accent}`,
                border: `1px solid rgba(255,255,255,0.06)`,
                borderTopColor: d.accent,
              }}
            >
              <div
                className={`display text-base ${lang === "zh" ? "zh" : ""}`}
                style={{ color: d.accent }}
              >
                <T v={d.name} />
              </div>
              <p className="mt-2 text-[0.76rem] leading-relaxed text-ghost-400">
                <T v={d.line} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
