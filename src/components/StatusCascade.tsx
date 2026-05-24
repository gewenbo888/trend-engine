"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { STATUS_MECHANISMS, FASHION_PHASES } from "./content";

// ── Palette of trend-marker colors, cycling through the fashion loop ─────────
const MARKER_COLORS = [
  "#ff4d8d", // surge
  "#22e6d6", // signal
  "#ffb627", // pulse
  "#8b6dff", // synth
  "#5cf2e6",
  "#ffa9c8",
  "#aa93ff",
  "#ffcb5c",
];

const TIER_LABELS = {
  en: ["Elite", "Upper", "Middle", "Mass"],
  zh: ["精英", "上层", "中层", "大众"],
};

// How many dots per row per tier
const TIER_SIZES = [5, 10, 18, 28];

// How many phases total
const N_PHASES = 5;

type Dot = {
  x: number;
  y: number;
  adopted: boolean;
  lit: boolean; // false means "elite abandoned it"
};

type SimState = {
  markerIdx: number;          // which color in palette
  phaseIdx: number;           // 0..N_PHASES-1
  // dots[tierIdx][dotIdx] = {adopted, lit}
  tiers: { adopted: boolean; lit: boolean }[][];
  tick: number;               // frame counter within current cycle
};

const CYCLE_TICKS = 180;      // total ticks for a full cascade cycle at speed=1

export default function StatusCascade() {
  const { lang } = useLang();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);

  const playRef = useRef(true);
  const speedRef = useRef(1.0);
  useEffect(() => { playRef.current = playing; }, [playing]);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  // Sim state in a ref so the RAF loop always sees fresh values
  const simRef = useRef<SimState>({
    markerIdx: 0,
    phaseIdx: 0,
    tiers: TIER_SIZES.map((n) => Array.from({ length: n }, () => ({ adopted: false, lit: true }))),
    tick: 0,
  });

  // Reactive phase readout for the UI
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [markerIdx, setMarkerIdx] = useState(0);

  const resetSim = useCallback(() => {
    simRef.current = {
      markerIdx: (simRef.current.markerIdx + 1) % MARKER_COLORS.length,
      phaseIdx: 0,
      tiers: TIER_SIZES.map((n) => Array.from({ length: n }, () => ({ adopted: false, lit: true }))),
      tick: 0,
    };
    setPhaseIdx(0);
    setMarkerIdx(simRef.current.markerIdx);
  }, []);

  // Canvas geometry helper: returns positions for dots
  function buildLayout(w: number, h: number) {
    // 4 tiers, vertical stacking
    const margin = { top: 24, bottom: 16, left: 20, right: 20 };
    const tierH = (h - margin.top - margin.bottom) / 4;
    const tiers = TIER_SIZES.map((count, ti) => {
      const cy = margin.top + ti * tierH + tierH / 2;
      const dots: { x: number; y: number }[] = [];
      const spacing = Math.min(22, (w - margin.left - margin.right) / count);
      const totalW = (count - 1) * spacing;
      const startX = (w - totalW) / 2;
      for (let i = 0; i < count; i++) {
        dots.push({ x: startX + i * spacing, y: cy });
      }
      return { cy, dots };
    });
    return tiers;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0;
    let dpr = 1;
    let layout: ReturnType<typeof buildLayout> = [];

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout = buildLayout(w, h);
    }

    let subTick = 0; // fractional accumulator for speed

    function frame() {
      // ── Update sim ──────────────────────────────────────────────────────────
      if (playRef.current) {
        subTick += speedRef.current;
        if (subTick >= 1) {
          subTick -= 1;
          const sim = simRef.current;
          sim.tick++;

          // Phase progression: divide cycle into N_PHASES equal segments
          const segLen = CYCLE_TICKS / N_PHASES;
          const newPhase = Math.min(N_PHASES - 1, Math.floor(sim.tick / segLen));
          if (newPhase !== sim.phaseIdx) {
            sim.phaseIdx = newPhase;
            setPhaseIdx(newPhase);
          }

          // Adoption cascade: each tier adopts based on how far through its phase we are
          // Tier 0 (Elite): adopts in phase 0
          // Tier 1 (Upper): adopts in phase 1
          // Tier 2 (Middle): adopts in phase 2
          // Tier 3 (Mass): adopts in phase 3-4
          // When Mass reaches phase 3 (Decline), Elite abandons (lit = false) and new marker begins

          for (let ti = 0; ti < 4; ti++) {
            const adoptPhase = ti; // tier i adopts starting at phase i
            if (sim.phaseIdx >= adoptPhase) {
              const phaseProgress = (sim.tick - adoptPhase * segLen) / segLen;
              const targetAdopted = Math.floor(phaseProgress * TIER_SIZES[ti]);
              const tier = sim.tiers[ti];
              for (let di = 0; di < Math.min(targetAdopted, TIER_SIZES[ti]); di++) {
                tier[di].adopted = true;
              }
            }
          }

          // Elite abandons at phase 3 (Decline), when mass is saturating
          if (sim.phaseIdx >= 3) {
            sim.tiers[0].forEach((d) => { d.lit = false; });
          }

          // Full cycle ends → restart with new color
          if (sim.tick >= CYCLE_TICKS) {
            const nextMarker = (sim.markerIdx + 1) % MARKER_COLORS.length;
            simRef.current = {
              markerIdx: nextMarker,
              phaseIdx: 0,
              tiers: TIER_SIZES.map((n) => Array.from({ length: n }, () => ({ adopted: false, lit: true }))),
              tick: 0,
            };
            setPhaseIdx(0);
            setMarkerIdx(nextMarker);
          }
        }
      }

      // ── Draw ────────────────────────────────────────────────────────────────
      if (!ctx || !canvas) { raf = requestAnimationFrame(frame); return; }

      ctx.clearRect(0, 0, w, h);

      // subtle grid backdrop
      ctx.strokeStyle = "rgba(100,108,146,0.08)";
      ctx.lineWidth = 1;
      const rowH = h / 4;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * rowH);
        ctx.lineTo(w, i * rowH);
        ctx.stroke();
      }

      const sim = simRef.current;
      const markerColor = MARKER_COLORS[sim.markerIdx];

      layout.forEach((tier, ti) => {
        const tierData = sim.tiers[ti];

        // Row label (right side)
        const tierLabelText = TIER_LABELS[lang][ti];
        ctx.font = `600 10px 'JetBrains Mono', monospace`;
        ctx.fillStyle = "rgba(150,158,192,0.5)";
        ctx.textAlign = "right";
        ctx.fillText(tierLabelText, w - 6, tier.cy + 4);

        // Tier row background strip
        const rowY = tier.cy - rowH * 0.4;
        const strip = ctx.createLinearGradient(0, rowY, w, rowY);
        strip.addColorStop(0, "transparent");
        strip.addColorStop(0.5, `${markerColor}08`);
        strip.addColorStop(1, "transparent");
        ctx.fillStyle = strip;
        ctx.fillRect(0, rowY, w, rowH * 0.8);

        tier.dots.forEach((dot, di) => {
          const d = tierData[di];
          const adopted = d?.adopted ?? false;
          const lit = d?.lit ?? true;

          // Base dot
          const r = ti === 0 ? 5 : ti === 1 ? 4.5 : ti === 2 ? 4 : 3.5;

          if (adopted && lit) {
            // Glowing adopted dot
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, r + 3, 0, Math.PI * 2);
            ctx.fillStyle = `${markerColor}22`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
            ctx.fillStyle = markerColor;
            ctx.shadowColor = markerColor;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          } else if (adopted && !lit) {
            // Elite abandoned: gray/dark dot
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(50,54,80,0.7)";
            ctx.fill();
            ctx.strokeStyle = "rgba(100,108,146,0.25)";
            ctx.lineWidth = 1;
            ctx.stroke();
          } else {
            // Unadopted dot
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
            ctx.fillStyle = ti === 0 ? "rgba(255,255,255,0.12)" : "rgba(100,108,146,0.2)";
            ctx.fill();
          }
        });
      });

      // Cascade flow arrows between tiers (drawn after dots)
      if (sim.phaseIdx > 0) {
        for (let ti = 0; ti < 3; ti++) {
          if (sim.phaseIdx > ti) {
            const fromY = layout[ti].cy;
            const toY = layout[ti + 1].cy;
            const arrowX = 14;

            const grad = ctx.createLinearGradient(0, fromY, 0, toY);
            grad.addColorStop(0, `${markerColor}80`);
            grad.addColorStop(1, `${markerColor}20`);

            ctx.beginPath();
            ctx.moveTo(arrowX, fromY + 6);
            ctx.lineTo(arrowX, toY - 6);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);

            // arrowhead
            ctx.beginPath();
            ctx.moveTo(arrowX - 4, toY - 10);
            ctx.lineTo(arrowX, toY - 4);
            ctx.lineTo(arrowX + 4, toY - 10);
            ctx.strokeStyle = `${markerColor}80`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [lang]); // re-run when lang changes (for tier labels)

  const currentPhase = FASHION_PHASES[phaseIdx];
  const currentColor = MARKER_COLORS[markerIdx];
  const sliderClass = "w-full cursor-pointer h-1 rounded-full appearance-none bg-void-700";

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">
            {lang === "zh" ? "地位级联 · 时尚循环" : "status cascade · fashion cycle"}
          </div>
          <h3 className={`mt-1 display text-xl text-surge-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "Taste flows downhill — and never stops", zh: "品味向下流淌，永不停歇" }} />
          </h3>
          <p className="mt-1.5 max-w-prose text-[0.8rem] leading-relaxed text-ghost-400">
            <T v={{
              en: "A status marker is adopted at the top, cascades tier by tier, and is abandoned the moment it reaches the masses. Then a new one begins.",
              zh: "一个地位标记在顶端被采用，逐层向下级联，而一旦抵达大众便遭抛弃。然后，一个新的开始。",
            }} />
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setPlaying((v) => !v)}
            className="rounded-full border border-surge-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-surge-300 transition hover:border-surge-400"
          >
            {playing
              ? (lang === "zh" ? "暂停" : "pause")
              : (lang === "zh" ? "播放" : "play")}
          </button>
          <button
            onClick={resetSim}
            className="rounded-full border border-ghost-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-300 transition hover:border-surge-400"
          >
            {lang === "zh" ? "跳过 →" : "skip →"}
          </button>
        </div>
      </div>

      {/* ── Speed slider ─────────────────────────────────────────────────────── */}
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-ghost-500/10 bg-void-900/50 px-4 py-3">
        <span className="mono shrink-0 text-[0.68rem] uppercase tracking-wider text-ghost-500">
          <T v={{ en: "diffusion speed", zh: "扩散速度" }} />
        </span>
        <input
          type="range"
          min={0.3}
          max={3.0}
          step={0.1}
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className={sliderClass}
          style={{ accentColor: "#ff4d8d" }}
        />
        <span className="mono shrink-0 w-10 text-right text-sm text-surge-300">{speed.toFixed(1)}×</span>
      </div>

      {/* ── Canvas ───────────────────────────────────────────────────────────── */}
      <div className="mt-5 overflow-hidden rounded-xl border border-surge-500/15 bg-void-950 relative">
        <canvas
          ref={canvasRef}
          className="block h-[240px] w-full md:h-[280px]"
        />
        {/* Tier labels overlay (left side) */}
        <div className="pointer-events-none absolute inset-y-0 left-0 flex flex-col justify-around py-5 pl-3">
          {TIER_SIZES.map((_, ti) => (
            <span
              key={ti}
              className="mono text-[0.55rem] uppercase tracking-widest"
              style={{ color: ti === 0 ? currentColor : "rgba(100,108,146,0.5)" }}
            >
              {ti === 0 ? "▲ " : ""}
              {TIER_LABELS[lang][ti]}
            </span>
          ))}
        </div>
      </div>

      {/* ── Phase readout terminal ──────────────────────────────────────────── */}
      <div className="mt-4 rounded-xl border border-ghost-500/15 bg-void-950 px-5 py-4 mono text-[0.78rem]">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "当前标记" : "active marker"}
            </span>
            <div className="mt-0.5 text-base flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ background: currentColor, boxShadow: `0 0 8px ${currentColor}` }}
              />
              <span style={{ color: currentColor }}>
                #{(markerIdx % MARKER_COLORS.length) + 1}
                <span className="caret" />
              </span>
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "周期阶段" : "cycle phase"}
            </span>
            <div className="mt-0.5 text-base text-surge-300">
              {currentPhase ? <T v={currentPhase.phase} /> : "—"}
            </div>
          </div>
          <div>
            <span className="text-ghost-600 uppercase tracking-wider text-[0.62rem]">
              {lang === "zh" ? "阶段序号" : "phase"}
            </span>
            <div className="mt-0.5 text-pulse-300 text-base">
              {phaseIdx + 1} / {N_PHASES}
            </div>
          </div>
        </div>
        {currentPhase && (
          <p className="mt-3 text-ghost-500 text-[0.72rem] leading-relaxed border-t border-ghost-500/10 pt-2">
            <T v={currentPhase.gloss} />
          </p>
        )}
      </div>

      {/* ── Fashion phase timeline ──────────────────────────────────────────── */}
      <div className="mt-5">
        <div className="label-mono">{lang === "zh" ? "时尚五阶段" : "five phases of fashion"}</div>
        <div className="mt-3 flex gap-1 items-stretch">
          {FASHION_PHASES.map((fp, i) => (
            <div
              key={i}
              className="flex-1 rounded-lg p-2 transition-all duration-300"
              style={{
                background: i === phaseIdx
                  ? `${currentColor}18`
                  : "rgba(8,9,15,0.4)",
                borderTop: `2px solid ${i === phaseIdx ? currentColor : "rgba(100,108,146,0.15)"}`,
                border: `1px solid ${i === phaseIdx ? `${currentColor}40` : "rgba(100,108,146,0.1)"}`,
                borderTopColor: i === phaseIdx ? currentColor : "rgba(100,108,146,0.15)",
              }}
            >
              <div
                className={`mono text-[0.62rem] font-semibold uppercase tracking-wide ${lang === "zh" ? "zh" : ""}`}
                style={{ color: i === phaseIdx ? currentColor : "rgba(100,108,146,0.5)" }}
              >
                <T v={fp.phase} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Status mechanisms legend ─────────────────────────────────────────── */}
      <div className="mt-7">
        <div className="label-mono">
          {lang === "zh" ? "四种地位机制" : "four mechanisms of status"}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {STATUS_MECHANISMS.map((m, i) => (
            <div
              key={i}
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
                <p className="mt-0.5 text-[0.74rem] leading-snug text-ghost-500">
                  <T v={m.gloss} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Caption ─────────────────────────────────────────────────────────── */}
      <p className="mt-6 text-sm leading-relaxed text-ghost-300">
        <T v={{
          en: "The elite adopt to distinguish themselves; the masses adopt to belong; and by the time the masses arrive, the signal is dead. Taste is a perpetual-motion machine powered by the gap between aspiration and ubiquity — and it never runs out of fuel because the gap is self-replenishing.",
          zh: "精英采用，是为了凸显自我；大众采用，是为了融入归属；而当大众到来之时，信号已然消亡。品味是一台以「渴望」与「无处不在」之间的落差为燃料的永动机——它从不耗尽，因为这道落差会自我补充。",
        }} />
      </p>
    </div>
  );
}
