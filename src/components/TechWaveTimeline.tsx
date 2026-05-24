"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { TECH_WAVES, TechWave } from "./content";

/* ============================================================
   Non-linear x-mapping: 8 waves rendered at equal spacing
   left→right but with visual compression labels showing deep
   history. The visual metaphor is acceleration — the waves
   pile up toward the present.
   ============================================================ */

const W_CANVAS = 900;
const H_CANVAS = 340;
const PAD_L = 20;
const PAD_R = 20;
const PAD_T = 52;
const PAD_B = 80;
const DRAW_W = W_CANVAS - PAD_L - PAD_R;
const DRAW_H = H_CANVAS - PAD_T - PAD_B;

/* Each wave occupies one "slot" evenly. Within each slot the
   curve rises, plateaus, and fades into the next wave. */
function waveY(
  xNorm: number,   // 0..1 across the full canvas draw area
  slotStart: number, // 0..1 where this wave's "center" sits
  amplitude: number, // height fraction of DRAW_H
  width: number      // how wide the hump is (in xNorm units)
): number {
  const dx = (xNorm - slotStart) / width;
  // Asymmetric Gaussian: rises fast, plateaus, fades slower
  if (dx < 0) return Math.exp(-dx * dx * 6) * amplitude;
  return Math.exp(-dx * dx * 2.5) * amplitude;
}

// Cubic bezier easing for the sweep reveal
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function TechWaveTimeline() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const sweepRef = useRef<number>(0); // 0..1 left-to-right reveal progress
  const activeRef = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  // Memoized slot centers (0..1 in x-norm space). 8 waves.
  const N = TECH_WAVES.length; // 8
  // We use non-uniform spacing — older waves get more compression
  // i=0 (agri ~10000 BCE) → i=7 (AI 2022). Space them so the
  // last three (elec/compute/net/ai) crowd together visually.
  const SLOT_CENTERS: number[] = [0.07, 0.17, 0.28, 0.40, 0.52, 0.65, 0.79, 0.93];
  const AMPLITUDES: number[] = [0.58, 0.52, 0.60, 0.65, 0.70, 0.72, 0.78, 0.90]; // AI tallest
  const WIDTHS: number[] = [0.14, 0.13, 0.12, 0.11, 0.10, 0.09, 0.08, 0.07]; // narrow→faster

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const pw = canvas.width / dpr;
    const ph = canvas.height / dpr;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const sw = sweepRef.current; // 0..1
    const currentLang = langRef.current;
    const sel = activeRef.current;

    // Grid lines (faint horizontal)
    ctx.strokeStyle = "rgba(155,250,241,0.055)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gy = PAD_T + DRAW_H - (DRAW_H * i) / 4;
      ctx.beginPath();
      ctx.moveTo(PAD_L, gy);
      ctx.lineTo(PAD_L + DRAW_W, gy);
      ctx.stroke();
    }

    // Baseline
    const baseY = PAD_T + DRAW_H;
    ctx.strokeStyle = "rgba(155,250,241,0.18)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD_L, baseY);
    ctx.lineTo(PAD_L + DRAW_W, baseY);
    ctx.stroke();

    // Draw each wave as a filled curve
    TECH_WAVES.forEach((wave: TechWave, i: number) => {
      const slotCenter = SLOT_CENTERS[i];
      const amp = AMPLITUDES[i];
      const wid = WIDTHS[i];
      const isSelected = sel === i;
      const isHovered = activeRef.current === null && hovered === i;
      const accent = wave.accent;

      // Determine alpha based on sweep progress
      // A wave becomes visible as the sweep passes its slot
      const revealThreshold = slotCenter - wid * 0.5;
      const fullThreshold = slotCenter;
      let revealT = 0;
      if (sw >= revealThreshold) {
        revealT = Math.min(1, (sw - revealThreshold) / Math.max(fullThreshold - revealThreshold, 0.01));
        revealT = easeInOut(revealT);
      }

      if (revealT <= 0) return;

      // Build curve points
      const steps = 120;
      const points: [number, number][] = [];
      for (let s = 0; s <= steps; s++) {
        const xNorm = s / steps;
        const xPx = PAD_L + xNorm * DRAW_W;
        const y = waveY(xNorm, slotCenter, amp, wid);
        // Clip to reveal: only draw up to sweepX
        const sweepX = PAD_L + sw * DRAW_W;
        if (xPx > sweepX) {
          // Clamp at sweep frontier
          const prevXNorm = (s - 1) / steps;
          const prevXPx = PAD_L + prevXNorm * DRAW_W;
          const prevY = waveY(prevXNorm, slotCenter, amp, wid);
          points.push([sweepX, baseY - prevY * DRAW_H]);
          break;
        }
        points.push([xPx, baseY - y * DRAW_H]);
      }
      if (points.length < 2) return;

      const alpha = isSelected ? 1 : revealT * (isHovered ? 0.9 : 0.7);
      const glowAlpha = isSelected ? 0.55 : revealT * 0.3;

      // Filled gradient under curve
      const grad = ctx.createLinearGradient(0, PAD_T, 0, baseY);
      grad.addColorStop(0, accent + Math.round(alpha * 80).toString(16).padStart(2, "0"));
      grad.addColorStop(1, accent + "00");

      ctx.beginPath();
      ctx.moveTo(points[0][0], baseY);
      for (const [px, py] of points) ctx.lineTo(px, py);
      ctx.lineTo(points[points.length - 1][0], baseY);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Stroke the top curve
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let k = 1; k < points.length; k++) ctx.lineTo(points[k][0], points[k][1]);
      ctx.strokeStyle = accent + Math.round(alpha * 255).toString(16).padStart(2, "0");
      ctx.lineWidth = isSelected ? 2.5 : 1.8;
      if (isSelected || isHovered) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = isSelected ? 18 : 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Peak dot
      const peakXPx = PAD_L + slotCenter * DRAW_W;
      const peakY = baseY - amp * DRAW_H;
      if (peakXPx <= PAD_L + sw * DRAW_W) {
        ctx.beginPath();
        ctx.arc(peakXPx, peakY, isSelected ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = isSelected ? 20 : 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Label below baseline
      if (revealT > 0.3 && peakXPx <= PAD_L + sw * DRAW_W) {
        const labelAlpha = Math.min(1, (revealT - 0.3) / 0.4);
        ctx.save();
        ctx.globalAlpha = labelAlpha;
        ctx.fillStyle = isSelected ? accent : "rgba(200,210,230,0.85)";
        ctx.font = `${isSelected ? 700 : 500} ${pw < 500 ? 9 : 10}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        // Wave name
        const waveName = t(wave.name, currentLang);
        ctx.fillText(waveName, peakXPx, baseY + 18);
        // Year below name
        ctx.fillStyle = accent + "cc";
        ctx.font = `400 ${pw < 500 ? 7.5 : 8.5}px "JetBrains Mono", monospace`;
        ctx.fillText(t(wave.year, currentLang), peakXPx, baseY + 30);
        ctx.restore();
      }
    });

    // Sweep "now" line
    const sweepXPx = PAD_L + sw * DRAW_W;
    if (sw > 0 && sw < 1) {
      const sweepGrad = ctx.createLinearGradient(sweepXPx - 3, 0, sweepXPx + 1, 0);
      sweepGrad.addColorStop(0, "rgba(34,230,214,0)");
      sweepGrad.addColorStop(1, "rgba(34,230,214,0.7)");
      ctx.beginPath();
      ctx.moveTo(sweepXPx, PAD_T - 8);
      ctx.lineTo(sweepXPx, baseY + 4);
      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 2;
      ctx.shadowColor = "#22e6d6";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // "Y-axis" label
    ctx.fillStyle = "rgba(155,250,241,0.45)";
    ctx.font = `400 8px "JetBrains Mono", monospace`;
    ctx.textAlign = "left";
    const axisLabel = currentLang === "zh" ? "影响力" : "IMPACT";
    ctx.save();
    ctx.translate(PAD_L - 4, PAD_T + DRAW_H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText(axisLabel, 0, 0);
    ctx.restore();
  }, [hovered]);

  // RAF animation loop
  useEffect(() => {
    let lastTime = 0;
    const DURATION = 3000; // ms for full sweep

    function tick(time: number) {
      if (!lastTime) lastTime = time;
      const dt = time - lastTime;
      lastTime = time;
      sweepRef.current = Math.min(1, sweepRef.current + dt / DURATION);
      draw();
      if (sweepRef.current < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        draw(); // final frame
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [draw]);

  // Re-draw on lang change or selection change
  useEffect(() => {
    draw();
  }, [lang, selected, hovered, draw]);

  // Resize handling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    function resize() {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const container = canvas.parentElement;
      const cw = container ? container.clientWidth : W_CANVAS;
      canvas.width = cw * dpr;
      canvas.height = H_CANVAS * dpr;
      canvas.style.width = cw + "px";
      canvas.style.height = H_CANVAS + "px";
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
      draw();
    }
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => ro.disconnect();
  }, [draw]);

  // Hit-test: which wave slot is the pointer in?
  function waveAtX(clientX: number): number | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const xPx = clientX - rect.left;
    const xNorm = (xPx - PAD_L) / DRAW_W;
    if (xNorm < 0 || xNorm > 1) return null;
    // Find closest slot center
    let best = -1;
    let bestDist = Infinity;
    SLOT_CENTERS.forEach((sc, i) => {
      const d = Math.abs(xNorm - sc);
      if (d < bestDist && d < WIDTHS[i] * 1.8) {
        bestDist = d;
        best = i;
      }
    });
    return best >= 0 ? best : null;
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    const idx = waveAtX(e.clientX);
    setHovered(idx);
  }
  function handleMouseLeave() {
    setHovered(null);
  }
  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const idx = waveAtX(e.clientX);
    const next = idx !== null ? (selected === idx ? null : idx) : null;
    setSelected(next);
    activeRef.current = next;
    draw();
  }

  const selectedWave = selected !== null ? TECH_WAVES[selected] : null;

  const bi = {
    caption: {
      en: "Technology as accelerated trend amplification — waves get closer together and rise faster toward today. Each one rewrites the substrate that all others run on.",
      zh: "技术，是被加速的趋势放大——浪潮越靠近当代越密集、越陡峭。每一浪都改写了其余一切赖以运行的底层。",
    },
    clickHint: { en: "Click a wave to inspect its civilizational reorg", zh: "点击浪潮以查看其文明级重组" },
    reorgLabel: { en: "Civilizational reorg", zh: "文明级重组" },
  };

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">Technology Waves · 技术浪潮</div>
          <h3 className="display mt-1 text-lg text-ghost-50">
            <T v={{ en: "Eight Waves of Civilizational Acceleration", zh: "八浪文明加速" }} />
          </h3>
        </div>
        {/* Wave legend pills */}
        <div className="flex flex-wrap gap-1.5">
          {TECH_WAVES.map((w, i) => (
            <button
              key={w.key}
              onClick={() => {
                const next = selected === i ? null : i;
                setSelected(next);
                activeRef.current = next;
                draw();
              }}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-wider transition-all"
              style={{
                color: w.accent,
                background: selected === i ? w.accent + "28" : "rgba(20,24,41,0.5)",
                border: `1px solid ${w.accent}${selected === i ? "66" : "30"}`,
                boxShadow: selected === i ? `0 0 14px -4px ${w.accent}` : "none",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: w.accent }} />
              <T v={w.name} />
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative w-full overflow-hidden rounded-xl grid-bg" style={{ minHeight: H_CANVAS }}>
        <canvas
          ref={canvasRef}
          className="block cursor-crosshair"
          style={{ display: "block" }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        />
        {!selectedWave && (
          <div className="pointer-events-none absolute bottom-3 right-3 mono text-[0.6rem] text-ghost-500">
            <T v={bi.clickHint} />
          </div>
        )}
      </div>

      {/* Readout panel */}
      {selectedWave && (
        <div
          className="mt-4 rounded-xl p-4 lang-fade"
          style={{
            background: `${selectedWave.accent}0f`,
            border: `1px solid ${selectedWave.accent}30`,
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="mono text-sm font-bold"
              style={{ color: selectedWave.accent }}
            >
              <T v={selectedWave.year} />
            </span>
            <span
              className="display text-base text-ghost-50"
              style={{ color: selectedWave.accent }}
            >
              <T v={selectedWave.name} />
            </span>
          </div>
          <div className="mt-1 label-mono" style={{ color: selectedWave.accent + "aa" }}>
            <T v={bi.reorgLabel} />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ghost-200">
            <T v={selectedWave.reorg} />
          </p>
          <button
            onClick={() => { setSelected(null); activeRef.current = null; draw(); }}
            className="mt-2 mono text-[0.65rem] text-ghost-500 hover:text-ghost-300 transition-colors"
          >
            <T v={{ en: "[ dismiss ]", zh: "[ 关闭 ]" }} />
          </button>
        </div>
      )}

      {/* Divider */}
      <div className="rule-trend my-5 h-px w-full" />

      {/* Caption */}
      <p className="text-[0.72rem] leading-relaxed text-ghost-500">
        <T v={bi.caption} />
      </p>
    </div>
  );
}
