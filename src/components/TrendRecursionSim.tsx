"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { RECURSION_LAYERS } from "./content";

/* ─── 4-step loop labels ─── */
const LOOP_STEPS = [
  { en: "Variation", zh: "变异" },
  { en: "Selection", zh: "选择" },
  { en: "Amplification", zh: "放大" },
  { en: "Imitation", zh: "模仿" },
] as const;

/* ─── ring diagram canvas ─── */
function LoopRing({ color, activeStep, running }: { color: string; activeStep: number; running: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const angleRef = useRef(0);
  const { lang } = useLang();

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.32;
    const n = 4;

    ctx.clearRect(0, 0, W, H);

    /* ring arc */
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = color + "22";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* rotating sweep */
    if (running) {
      angleRef.current += 0.025;
    }

    for (let i = 0; i < n; i++) {
      const baseAngle = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const nx = cx + R * Math.cos(baseAngle);
      const ny = cy + R * Math.sin(baseAngle);

      const isActive = i === activeStep;

      /* connector arc segment */
      const arcStart = baseAngle - Math.PI / n + 0.15;
      const arcEnd = baseAngle + Math.PI / n - 0.15;
      ctx.beginPath();
      ctx.arc(cx, cy, R, arcStart, arcEnd);
      ctx.strokeStyle = isActive ? color + "cc" : color + "33";
      ctx.lineWidth = isActive ? 2.4 : 1;
      ctx.stroke();

      /* arrowhead on arc midpoint */
      const midAngle = (arcStart + arcEnd) / 2 + 0.12;
      const ax = cx + R * Math.cos(midAngle);
      const ay = cy + R * Math.sin(midAngle);
      const tangentAngle = midAngle + Math.PI / 2;
      const arrowSize = isActive ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(ax + arrowSize * Math.cos(tangentAngle), ay + arrowSize * Math.sin(tangentAngle));
      ctx.lineTo(ax - arrowSize * 0.7 * Math.cos(tangentAngle - 0.5), ay - arrowSize * 0.7 * Math.sin(tangentAngle - 0.5));
      ctx.lineTo(ax - arrowSize * 0.7 * Math.cos(tangentAngle + 0.5), ay - arrowSize * 0.7 * Math.sin(tangentAngle + 0.5));
      ctx.closePath();
      ctx.fillStyle = isActive ? color + "ee" : color + "44";
      ctx.fill();

      /* node circle */
      ctx.beginPath();
      ctx.arc(nx, ny, isActive ? 6.5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? color : color + "44";
      if (isActive) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      /* label */
      const labelR = R + 16;
      const lx = cx + labelR * Math.cos(baseAngle);
      const ly = cy + labelR * Math.sin(baseAngle);
      const label = LOOP_STEPS[i][lang];
      ctx.font = isActive
        ? `bold 8px "JetBrains Mono", monospace`
        : `7px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isActive ? color : color + "77";
      ctx.fillText(label, lx, ly);
    }

    if (running) {
      rafRef.current = requestAnimationFrame(draw);
    }
  }, [color, activeStep, running, lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.scale(dpr, dpr);
    };
    const ro = new ResizeObserver(() => { resize(); draw(); });
    ro.observe(canvas);
    resize();
    return () => ro.disconnect();
  }, [draw]);

  useEffect(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(draw);
    return () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      style={{ display: "block" }}
    />
  );
}

/* ─── momentum meter ─── */
function MomentumMeter({ step, total, color }: { step: number; total: number; color: string }) {
  const pct = total === 0 ? 0 : Math.round((step / total) * 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-32 w-3 overflow-hidden rounded-full bg-void-800">
        <div
          className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-500"
          style={{ height: `${pct}%`, background: color, boxShadow: `0 0 10px ${color}88` }}
        />
      </div>
      <span className="mono text-[0.55rem] text-ghost-500">{pct}%</span>
    </div>
  );
}

/* ─── speed options ─── */
const SPEEDS: { label: string; ms: number }[] = [
  { label: "0.5×", ms: 1900 },
  { label: "1×", ms: 950 },
  { label: "2×", ms: 475 },
];

export default function TrendRecursionSim() {
  const { lang } = useLang();
  const n = RECURSION_LAYERS.length;

  /* step: 0 = none lit, 1..n = layers 0..n-1 lit */
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);

  /* which step in the 4-loop is active for the current layer */
  const [loopStep, setLoopStep] = useState(0);
  const loopIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mainIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const advance = useCallback(() => {
    setStep((s) => {
      if (s >= n) return 0;
      return s + 1;
    });
    setLoopStep(0);
  }, [n]);

  /* main stepping interval */
  useEffect(() => {
    if (!play) {
      if (mainIntervalRef.current) clearInterval(mainIntervalRef.current);
      return;
    }
    mainIntervalRef.current = setInterval(advance, SPEEDS[speedIdx].ms);
    return () => { if (mainIntervalRef.current) clearInterval(mainIntervalRef.current); };
  }, [play, speedIdx, advance]);

  /* loop ring animation — cycles 4 steps while layer is active */
  useEffect(() => {
    if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    if (step === 0) return;
    const stepMs = Math.max(100, SPEEDS[speedIdx].ms / 5);
    loopIntervalRef.current = setInterval(() => {
      setLoopStep((s) => (s + 1) % 4);
    }, stepMs);
    return () => { if (loopIntervalRef.current) clearInterval(loopIntervalRef.current); };
  }, [step, speedIdx]);

  const handlePlayPause = () => setPlay((p) => !p);

  const handleStep = () => {
    setPlay(false);
    setStep((s) => {
      if (s >= n) return 0;
      return s + 1;
    });
    setLoopStep(0);
  };

  const handleReset = () => {
    setPlay(false);
    setStep(0);
    setLoopStep(0);
  };

  const currentLayer = step > 0 ? RECURSION_LAYERS[step - 1] : null;

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="label-mono">{lang === "zh" ? "递归趋势引擎" : "recursive trend engine"}</div>
          <h3 className={`mt-1 display text-2xl text-signal-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "The same loop, every scale", zh: "同一个回路，每一种尺度" }} />
          </h3>
        </div>

        {/* controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* speed picker */}
          <div className="flex overflow-hidden rounded-full border border-signal-500/20">
            {SPEEDS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setSpeedIdx(i)}
                className="mono px-2.5 py-1 text-[0.55rem] transition"
                style={{
                  background: speedIdx === i ? "rgba(34,230,214,0.15)" : "transparent",
                  color: speedIdx === i ? "#9bfaf1" : "#736d61",
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            onClick={handlePlayPause}
            className="rounded-full border border-signal-500/40 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-signal-300 transition hover:border-signal-400"
          >
            {play
              ? (lang === "zh" ? "暂停" : "pause")
              : (lang === "zh" ? "运行" : "run")}
          </button>
          <button
            onClick={handleStep}
            className="rounded-full border border-synth-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-synth-300 transition hover:border-synth-400"
          >
            {lang === "zh" ? "单步 ▸" : "step ▸"}
          </button>
          <button
            onClick={handleReset}
            className="rounded-full border border-ghost-500/20 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-500 transition hover:border-ghost-400"
          >
            {lang === "zh" ? "重置" : "reset"}
          </button>
        </div>
      </div>

      <div className="mt-5 h-px rule-trend opacity-40" />

      {/* main body: ladder + momentum + loop ring */}
      <div className="mt-5 grid grid-cols-[1fr_auto_auto] gap-4 sm:gap-6">
        {/* layer ladder */}
        <div className="space-y-2">
          {RECURSION_LAYERS.map((layer, i) => {
            const lit = i < step;
            const cur = i === step - 1;
            return (
              <div
                key={layer.k}
                className="grid grid-cols-[28px_1fr] items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-all duration-500"
                style={{
                  borderColor: lit ? layer.color + "55" : "rgba(155,250,241,0.07)",
                  background: cur ? layer.color + "14" : lit ? "rgba(155,250,241,0.02)" : "transparent",
                  opacity: lit ? 1 : 0.3,
                }}
              >
                {/* index + indicator */}
                <div className="flex flex-col items-center gap-1 pt-0.5">
                  <span className="mono text-[0.55rem] text-ghost-500">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-300"
                    style={{
                      background: lit ? layer.color : "transparent",
                      border: `2px solid ${layer.color}`,
                      boxShadow: cur ? `0 0 10px ${layer.color}` : "none",
                    }}
                  />
                </div>

                {/* text */}
                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span
                      className={`display text-sm ${lang === "zh" ? "zh" : ""}`}
                      style={{ color: lit ? layer.color : "#736d61" }}
                    >
                      <T v={layer.name} />
                    </span>
                    <span className="mono text-[0.58rem] text-ghost-500">
                      <T v={layer.scale} />
                    </span>
                  </div>
                  {cur && (
                    <p className={`mt-1 text-xs leading-snug text-ghost-200 ${lang === "zh" ? "zh" : ""}`}>
                      <T v={layer.move} />
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* momentum meter */}
        <div className="hidden sm:flex flex-col items-center gap-2 pt-1">
          <span className="mono text-[0.52rem] uppercase tracking-wider text-ghost-500" style={{ writingMode: "vertical-lr", transform: "rotate(180deg)" }}>
            {lang === "zh" ? "动量" : "momentum"}
          </span>
          <MomentumMeter
            step={step}
            total={n}
            color={currentLayer?.color ?? "#22e6d6"}
          />
        </div>

        {/* loop ring */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <span className="mono text-[0.52rem] uppercase tracking-wider text-ghost-500">
            {lang === "zh" ? "回路" : "loop"}
          </span>
          <div className="h-28 w-28 shrink-0">
            <LoopRing
              color={currentLayer?.color ?? "#22e6d620"}
              activeStep={step > 0 ? loopStep : -1}
              running={play && step > 0}
            />
          </div>
        </div>
      </div>

      {/* caption */}
      <p className={`mt-6 text-sm leading-relaxed text-ghost-300 ${lang === "zh" ? "zh" : ""}`}>
        <T v={{
          en: "The same loop, every scale — copy, select, amplify, repeat.",
          zh: "同一个回路，每一种尺度——复制、选择、放大、重复。",
        }} />
      </p>
    </div>
  );
}
