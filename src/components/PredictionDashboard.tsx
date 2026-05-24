"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { PREDICTION_CONCEPTS, ORGANIC_VS_ENGINEERED } from "./content";

// ── Helpers ──────────────────────────────────────────────────────────────────

function noise(x: number, seed: number) {
  // simple deterministic pseudo-random for reproducible wander
  const s = Math.sin(x * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function buildSignal(
  steps: number,
  seed: number,
  engineered: boolean,
  targetBend: number  // 0..1, target value engineered trend steers toward
): Float32Array {
  const out = new Float32Array(steps);
  let v = 0.5 + (noise(0, seed) - 0.5) * 0.15;
  const amplitude = engineered ? 0.018 : 0.042;
  for (let i = 0; i < steps; i++) {
    const n = (noise(i * 0.14, seed) - 0.5) * amplitude * 2;
    if (engineered) {
      // gently steer toward targetBend
      v += (targetBend - v) * 0.04 + n * 0.4;
    } else {
      v += n;
    }
    v = Math.max(0.06, Math.min(0.94, v));
    out[i] = v;
  }
  return out;
}

// ── Main component ────────────────────────────────────────────────────────────

export default function PredictionDashboard() {
  const { lang } = useLang();

  // mode
  const [engineered, setEngineered] = useState(false);
  const [horizon, setHorizon] = useState(30); // % of width used for forecast

  // animation tick — oscillates to make the cone breathe & signal advance
  const tickRef = useRef(0);
  const rafRef  = useRef<number>(0);
  const [, forceRender] = useState(0);

  // canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // derived readouts
  const confidence = engineered ? Math.min(97, 72 + horizon * 0.7) : Math.max(31, 68 - horizon * 0.9);
  const botMeter   = engineered ? Math.min(94, 45 + horizon * 1.1) : 6;

  // ── Draw ──────────────────────────────────────────────────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const W = rect.width, H = rect.height;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const PAD = { l: 44, r: 16, t: 14, b: 30 };
    const cW = W - PAD.l - PAD.r;
    const cH = H - PAD.t - PAD.b;
    const tick = tickRef.current;

    // ── Background grid lines ──────────────────────────────────────────────
    ctx.strokeStyle = "rgba(155,250,241,0.05)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = PAD.t + (i / 4) * cH;
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + cW, y); ctx.stroke();
    }
    for (let i = 0; i <= 6; i++) {
      const x = PAD.l + (i / 6) * cW;
      ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, PAD.t + cH); ctx.stroke();
    }

    // ── Y-axis labels ──────────────────────────────────────────────────────
    ctx.fillStyle = "rgba(155,250,241,0.35)";
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const y = PAD.t + ((4 - i) / 4) * cH;
      ctx.fillText(`${i * 25}`, PAD.l - 6, y + 3);
    }

    // ── Split point (history/forecast) ────────────────────────────────────
    const histFrac = 1 - horizon / 100;
    const splitX = PAD.l + cW * histFrac;

    // ── Generate signals ──────────────────────────────────────────────────
    const HIST_STEPS = 120;
    const FORE_STEPS = 80;
    const SEED = 42;
    const hist = buildSignal(HIST_STEPS, SEED, false, 0.5); // history always organic
    const fore = buildSignal(FORE_STEPS, SEED + 7, engineered, engineered ? 0.78 : 0.5);

    // animate: slide offset for living signal
    const slideOff = (tick * 0.3) % 1;

    // val → y
    const vy = (v: number) => PAD.t + cH * (1 - v);

    // ── Forecast cone fill ─────────────────────────────────────────────────
    const coneSpread = engineered ? 0.06 : 0.18;
    const breathe    = Math.sin(tick * 0.04) * 0.012 * (engineered ? 0.3 : 1);
    const CONE_STEPS = 60;

    ctx.save();
    // upper edge
    const upperPts: [number, number][] = [];
    const lowerPts: [number, number][] = [];
    for (let i = 0; i <= CONE_STEPS; i++) {
      const fx = i / CONE_STEPS;
      const spread = coneSpread * fx + breathe * fx;
      const fi = Math.min(FORE_STEPS - 1, Math.floor(fx * FORE_STEPS));
      const fv = fore[fi];
      const x = splitX + (cW * (horizon / 100)) * fx;
      upperPts.push([x, vy(Math.min(0.97, fv + spread))]);
      lowerPts.push([x, vy(Math.max(0.03, fv - spread))]);
    }

    // gradient for cone
    const grd = ctx.createLinearGradient(splitX, 0, splitX + cW * (horizon / 100), 0);
    const coneColor = engineered ? "rgba(255,77,141," : "rgba(34,230,214,";
    grd.addColorStop(0, coneColor + "0.22)");
    grd.addColorStop(1, coneColor + "0.04)");
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.moveTo(upperPts[0][0], upperPts[0][1]);
    for (const [x, y] of upperPts) ctx.lineTo(x, y);
    for (let i = lowerPts.length - 1; i >= 0; i--) ctx.lineTo(lowerPts[i][0], lowerPts[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // ── History line ──────────────────────────────────────────────────────
    ctx.save();
    ctx.strokeStyle = "#22e6d6";
    ctx.lineWidth = 1.8;
    ctx.shadowColor = "#22e6d6";
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i < HIST_STEPS; i++) {
      // add tiny real-time oscillation
      const jitter = Math.sin(tick * 0.06 + i * 0.3) * 0.004;
      const x = PAD.l + (i / (HIST_STEPS - 1)) * cW * histFrac;
      const y = vy(hist[i] + jitter);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    // connect to forecast start
    ctx.lineTo(splitX, vy(fore[0]));
    ctx.stroke();
    ctx.restore();

    // ── Forecast line (dashed) ────────────────────────────────────────────
    ctx.save();
    const foreColor = engineered ? "#ff4d8d" : "#22e6d6";
    ctx.strokeStyle = foreColor;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = foreColor;
    ctx.shadowBlur = 5;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -slideOff * 10;
    ctx.beginPath();
    const fxSteps = Math.max(2, Math.floor(FORE_STEPS * (horizon / 100)));
    for (let i = 0; i < fxSteps; i++) {
      const x = splitX + (i / (fxSteps - 1)) * cW * (horizon / 100);
      const y = vy(fore[i]);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // ── Split line ────────────────────────────────────────────────────────
    ctx.save();
    ctx.strokeStyle = "rgba(255,182,39,0.4)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(splitX, PAD.t - 4); ctx.lineTo(splitX, PAD.t + cH + 4);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,182,39,0.7)";
    ctx.font = "8px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("NOW", splitX, PAD.t - 6);
    ctx.restore();

    // ── X-axis labels ──────────────────────────────────────────────────────
    ctx.fillStyle = "rgba(155,250,241,0.28)";
    ctx.font = "8px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    const xLabels = ["T-6", "T-4", "T-2", "T", "T+2", "T+4"];
    for (let i = 0; i < 6; i++) {
      const x = PAD.l + (i / 5) * cW;
      ctx.fillText(xLabels[i], x, PAD.t + cH + 14);
    }
  }, [engineered, horizon]);

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    let live = true;
    function loop() {
      if (!live) return;
      tickRef.current++;
      draw();
      if (tickRef.current % 3 === 0) forceRender(n => n + 1);
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { live = false; cancelAnimationFrame(rafRef.current); };
  }, [draw]);

  // ── Resize ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [draw]);

  const tick = tickRef.current;
  const blinkOn = Math.floor(tick / 30) % 2 === 0;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="holo rounded-2xl p-5 space-y-4 grid-bg">
      {/* header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="label-mono signal-text">
            <T v={{ en: "Section 08 · AI Prediction Engine", zh: "第08节 · AI 预测引擎" }} />
          </div>
          <div className="mt-1 text-sm font-semibold tracking-tight text-ghost-100">
            <T v={{ en: "AI Forecast Dashboard", zh: "AI 预测仪表盘" }} />
          </div>
        </div>
        {/* mode toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEngineered(false)}
            className={`px-3 py-1 rounded-full text-xs mono transition ${
              !engineered
                ? "bg-signal-500/20 text-signal-300 border border-signal-500/40"
                : "text-ghost-500 border border-ghost-500/20 hover:text-ghost-200"
            }`}
          >
            <T v={{ en: "Organic", zh: "有机" }} />
          </button>
          <span className="text-ghost-500/40 text-xs">↔</span>
          <button
            onClick={() => setEngineered(true)}
            className={`px-3 py-1 rounded-full text-xs mono transition ${
              engineered
                ? "bg-surge-500/20 text-surge-300 border border-surge-500/40"
                : "text-ghost-500 border border-ghost-500/20 hover:text-ghost-200"
            }`}
          >
            <T v={{ en: "Engineered", zh: "工程化" }} />
          </button>
        </div>
      </div>

      {/* ⚠ steered indicator */}
      {engineered && (
        <div className="flex items-center gap-2 rounded-lg border border-surge-500/40 bg-surge-500/10 px-3 py-1.5">
          <span className="text-surge-400 text-sm">⚠</span>
          <span className="label-mono surge-text">
            <T v={{ en: "STEERED SIGNAL DETECTED", zh: "检测到被操控信号" }} />
          </span>
          <span className="caret text-surge-400 text-xs ml-1">█</span>
        </div>
      )}

      {/* canvas */}
      <canvas
        ref={canvasRef}
        className="w-full rounded-lg"
        style={{ height: "220px", display: "block" }}
      />

      {/* forecast horizon slider */}
      <div className="flex items-center gap-3">
        <span className="label-mono text-ghost-500 whitespace-nowrap">
          <T v={{ en: "Forecast horizon", zh: "预测跨度" }} />
        </span>
        <input
          type="range" min={10} max={65} value={horizon}
          onChange={e => setHorizon(Number(e.target.value))}
          className="flex-1 accent-signal-400 cursor-pointer"
        />
        <span className="mono text-xs text-signal-300 w-10 text-right">{horizon}%</span>
      </div>

      {/* readouts row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-ghost-500/10 bg-void-950/60 px-3 py-2">
          <div className="label-mono text-ghost-500">
            <T v={{ en: "Confidence", zh: "置信度" }} />
          </div>
          <div className={`mono text-xl font-bold mt-1 ${engineered ? "surge-text" : "signal-text"}`}>
            {confidence.toFixed(0)}%
          </div>
        </div>
        <div className="rounded-lg border border-ghost-500/10 bg-void-950/60 px-3 py-2">
          <div className="label-mono text-ghost-500">
            <T v={{ en: "Bot amplification", zh: "机器人放大" }} />
          </div>
          <div className={`mono text-xl font-bold mt-1 ${engineered ? "surge-text" : "text-ghost-500"}`}>
            {botMeter.toFixed(0)}%
          </div>
          {/* mini bar */}
          <div className="mt-1 h-1 rounded-full bg-void-900 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${engineered ? "bg-surge-400" : "bg-ghost-500/30"}`}
              style={{ width: `${botMeter}%` }}
            />
          </div>
        </div>
        <div className="rounded-lg border border-ghost-500/10 bg-void-950/60 px-3 py-2">
          <div className="label-mono text-ghost-500">
            <T v={{ en: "Model status", zh: "模型状态" }} />
          </div>
          <div className="mono text-xs text-signal-300 mt-1 leading-tight">
            {engineered
              ? <><span className="surge-text">STEER</span><span className="text-ghost-500">/</span>TARGET</>
              : <><span className="signal-text">ONLINE</span><span className="text-ghost-500">/</span>SCAN</>
            }
            {blinkOn && <span className="caret text-signal-400 ml-1">█</span>}
          </div>
        </div>
      </div>

      {/* concept chips */}
      <div>
        <div className="label-mono text-ghost-500 mb-2">
          <T v={{ en: "AI forecast mechanisms", zh: "AI 预测机制" }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {PREDICTION_CONCEPTS.map((c) => (
            <div
              key={c.name.en}
              className="flex items-start gap-2 rounded-lg border px-3 py-2 flex-1 min-w-[160px]"
              style={{ borderColor: `${c.accent}30`, background: `${c.accent}0a` }}
            >
              <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: c.accent }} />
              <div>
                <div className="text-xs font-semibold" style={{ color: c.accent }}>
                  <T v={c.name} />
                </div>
                <div className="text-ghost-500 text-xs leading-snug mt-0.5">
                  <T v={c.gloss} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* comparison table */}
      <div>
        <div className="label-mono text-ghost-500 mb-2">
          <T v={{ en: "Organic vs Engineered", zh: "有机 vs 工程化" }} />
        </div>
        <div className="rounded-lg border border-ghost-500/10 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-ghost-500/10">
                <th className="px-3 py-2 text-left label-mono text-ghost-500 w-24">
                  <T v={{ en: "Dimension", zh: "维度" }} />
                </th>
                <th className={`px-3 py-2 text-left label-mono w-1/2 ${!engineered ? "signal-text" : "text-ghost-500/40"}`}>
                  <T v={{ en: "Organic", zh: "有机" }} />
                </th>
                <th className={`px-3 py-2 text-left label-mono w-1/2 ${engineered ? "surge-text" : "text-ghost-500/40"}`}>
                  <T v={{ en: "Engineered", zh: "工程化" }} />
                </th>
              </tr>
            </thead>
            <tbody>
              {ORGANIC_VS_ENGINEERED.map((row, i) => (
                <tr key={row.label.en} className={i < ORGANIC_VS_ENGINEERED.length - 1 ? "border-b border-ghost-500/08" : ""}>
                  <td className="px-3 py-2 label-mono text-ghost-500">
                    <T v={row.label} />
                  </td>
                  <td className={`px-3 py-2 leading-snug transition-colors ${!engineered ? "text-signal-200" : "text-ghost-500/50"}`}>
                    <T v={row.organic} />
                  </td>
                  <td className={`px-3 py-2 leading-snug transition-colors ${engineered ? "text-surge-200" : "text-ghost-500/50"}`}>
                    <T v={row.engineered} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* caption */}
      <p className="text-ghost-500 text-xs leading-relaxed border-t border-ghost-500/10 pt-3">
        <T v={{
          en: "The system that predicts a trend can be turned around to manufacture one.",
          zh: "那个预测趋势的系统，反过来可以被用于制造趋势。",
        }} />
      </p>
    </div>
  );
}
