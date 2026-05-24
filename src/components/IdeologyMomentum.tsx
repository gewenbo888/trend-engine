"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { IDEOLOGY_POLES } from "./content";

/* ============================================================
   Ideological pendulums — each pole-pair swings between A (left)
   and B (right). Sine-wave oscillation, each with unique period
   and phase. Perturb button jolts all pendulums.
   A fading trail shows history. The system is damped so perturbs
   settle back into natural oscillation.
   ============================================================ */

// Natural periods (in "decade" units) — large systems swing slowly
const BASE_PERIODS: number[] = [6.3, 8.1, 5.5, 9.7]; // decades per full cycle
// Initial phases so they start desynchronized
const PHASES: number[] = [0.0, 1.2, 2.6, 4.1];
// Trail length in time-steps
const TRAIL_LEN = 60;

export default function IdeologyMomentum() {
  const { lang } = useLang();

  // Simulation time in decades
  const timeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const playingRef = useRef<boolean>(true);
  const speedRef = useRef<number>(1.0); // multiplier

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  // Per-pendulum state for perturbation damping
  const perturbRef = useRef<{ offset: number; vel: number }[]>(
    IDEOLOGY_POLES.map(() => ({ offset: 0, vel: 0 }))
  );

  // Trail storage: array per pole-pair, each entry is [time, pos]
  const trailsRef = useRef<[number, number][][]>(
    IDEOLOGY_POLES.map(() => [])
  );

  // Canvas refs — one per pole-pair
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([null, null, null, null]);
  const setCanvasRef = (i: number) => (el: HTMLCanvasElement | null) => {
    canvasRefs.current[i] = el;
  };

  // Compute natural position for pole i at time t
  function naturalPos(i: number, t: number): number {
    const period = BASE_PERIODS[i];
    const omega = (2 * Math.PI) / period;
    return Math.sin(omega * t + PHASES[i]);
  }

  const drawRow = useCallback(
    (i: number, simTime: number) => {
      const canvas = canvasRefs.current[i];
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pole = IDEOLOGY_POLES[i];
      const accent = pole.accent;
      const trackY = H / 2;
      const trackW = W;

      // Perturb damping (spring-like)
      const p = perturbRef.current[i];
      const DAMP = 0.92;
      const SPRING = 0.18;
      p.vel = p.vel * DAMP - p.offset * SPRING;
      p.offset = (p.offset + p.vel) * DAMP;
      if (Math.abs(p.offset) < 0.001 && Math.abs(p.vel) < 0.001) {
        p.offset = 0; p.vel = 0;
      }

      const basePos = naturalPos(i, simTime);
      const pos = Math.max(-1, Math.min(1, basePos + p.offset));

      // Update trail
      const trail = trailsRef.current[i];
      trail.push([simTime, pos]);
      if (trail.length > TRAIL_LEN) trail.splice(0, trail.length - TRAIL_LEN);

      // ---- Draw track ----
      const trackLeft = 8;
      const trackRight = W - 8;
      const trackLen = trackRight - trackLeft;

      // Track background
      ctx.beginPath();
      ctx.moveTo(trackLeft, trackY);
      ctx.lineTo(trackRight, trackY);
      ctx.strokeStyle = "rgba(155,250,241,0.10)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.stroke();

      // Filled track from center to marker (shows lean)
      const centerX = trackLeft + trackLen / 2;
      const markerX = trackLeft + ((pos + 1) / 2) * trackLen;
      const fillGrad = ctx.createLinearGradient(
        Math.min(centerX, markerX), 0, Math.max(centerX, markerX), 0
      );
      fillGrad.addColorStop(0, accent + "44");
      fillGrad.addColorStop(1, accent + "cc");
      ctx.beginPath();
      ctx.moveTo(centerX, trackY);
      ctx.lineTo(markerX, trackY);
      ctx.strokeStyle = fillGrad;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Center tick
      ctx.beginPath();
      ctx.moveTo(centerX, trackY - 6);
      ctx.lineTo(centerX, trackY + 6);
      ctx.strokeStyle = "rgba(155,250,241,0.25)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // ---- Trail ----
      if (trail.length > 2) {
        ctx.beginPath();
        for (let k = 0; k < trail.length; k++) {
          const tx = trackLeft + ((trail[k][1] + 1) / 2) * trackLen;
          const age = (trail.length - 1 - k) / TRAIL_LEN; // 0=fresh 1=oldest
          const trailY = trackY - 10 - age * 12;
          if (k === 0) ctx.moveTo(tx, trailY);
          else ctx.lineTo(tx, trailY);
          // Fade by age handled via gradient stop
        }
        // Build trail gradient by alpha
        const trailGrad = ctx.createLinearGradient(trackLeft, 0, trackRight, 0);
        trailGrad.addColorStop(0, accent + "00");
        trailGrad.addColorStop(0.5, accent + "55");
        trailGrad.addColorStop(1, accent + "00");
        ctx.strokeStyle = accent + "40";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Add individual dots along trail
        for (let k = 0; k < trail.length; k += 4) {
          const tx = trackLeft + ((trail[k][1] + 1) / 2) * trackLen;
          const age = (trail.length - 1 - k) / TRAIL_LEN;
          const trailY = trackY - 10 - age * 12;
          const alpha = (1 - age) * 0.5;
          ctx.beginPath();
          ctx.arc(tx, trailY, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = accent + Math.round(alpha * 255).toString(16).padStart(2, "0");
          ctx.fill();
        }
      }

      // ---- Marker (pendulum bob) ----
      ctx.beginPath();
      ctx.arc(markerX, trackY, 9, 0, Math.PI * 2);
      const bobGrad = ctx.createRadialGradient(markerX, trackY - 2, 1, markerX, trackY, 9);
      bobGrad.addColorStop(0, accent + "ff");
      bobGrad.addColorStop(1, accent + "88");
      ctx.fillStyle = bobGrad;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      // Bob ring
      ctx.strokeStyle = accent + "cc";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // ---- Pole labels ----
      const currentLang = langRef.current;
      const labelA = t(pole.a, currentLang);
      const labelB = t(pole.b, currentLang);
      const isCJK = currentLang === "zh";
      const fontSize = isCJK ? 11 : 10;
      ctx.font = `${isCJK ? 500 : 600} ${fontSize}px "${isCJK ? "Noto Sans SC" : "JetBrains Mono"}", monospace`;
      ctx.textAlign = "left";
      const leanA = Math.max(0, -pos); // 0..1 leaning toward A
      const leanB = Math.max(0, pos);
      // A label (left)
      ctx.fillStyle = `rgba(200,210,230,${0.5 + leanA * 0.5})`;
      if (leanA > 0.1) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = leanA * 10;
      }
      ctx.fillText(labelA, trackLeft, trackY + 22);
      ctx.shadowBlur = 0;
      // B label (right)
      ctx.textAlign = "right";
      ctx.fillStyle = `rgba(200,210,230,${0.5 + leanB * 0.5})`;
      if (leanB > 0.1) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = leanB * 10;
      }
      ctx.fillText(labelB, trackRight, trackY + 22);
      ctx.shadowBlur = 0;
    },
    // langRef is a ref so no dep needed; empty deps = stable callback
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Animation loop
  useEffect(() => {
    let stopped = false;
    function tick(ts: number) {
      if (stopped) return;
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.05); // cap at 50ms
      lastTsRef.current = ts;
      if (playingRef.current) {
        // dt in real seconds → decades (1 decade = ~4 real seconds at speed=1)
        timeRef.current += dt * speedRef.current * 0.25;
      }
      const t = timeRef.current;
      IDEOLOGY_POLES.forEach((_, i) => drawRow(i, t));
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawRow]);

  // Resize each canvas row
  useEffect(() => {
    function resize() {
      canvasRefs.current.forEach((canvas) => {
        if (!canvas) return;
        const dpr = window.devicePixelRatio || 1;
        const cw = canvas.parentElement ? canvas.parentElement.clientWidth : 500;
        canvas.width = cw * dpr;
        canvas.height = 72 * dpr;
        canvas.style.width = cw + "px";
        canvas.style.height = "72px";
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.scale(dpr, dpr);
      });
    }
    resize();
    const ro = new ResizeObserver(resize);
    canvasRefs.current.forEach((canvas) => {
      if (canvas?.parentElement) ro.observe(canvas.parentElement);
    });
    return () => ro.disconnect();
  }, []);

  function handlePerturb() {
    perturbRef.current.forEach((p, i) => {
      // Jolt magnitude proportional to period (heavier systems get a bigger kick)
      const magnitude = 0.35 + (BASE_PERIODS[i] / 12) * 0.45;
      const sign = Math.random() > 0.5 ? 1 : -1;
      p.vel += sign * magnitude;
    });
  }

  function togglePlay() {
    playingRef.current = !playingRef.current;
    if (playingRef.current) lastTsRef.current = null;
    setPlaying(playingRef.current);
  }

  function handleSpeed(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseFloat(e.target.value);
    speedRef.current = v;
    setSpeed(v);
  }

  const bi = {
    caption: {
      en: "Ideological trends as damped pendulums — the larger the system, the longer the period and the more violent the eventual reversal. History rhymes because the underlying dynamic never stops.",
      zh: "意识形态趋势如阻尼钟摆——系统越大，周期越长，最终的反转也越剧烈。历史之所以押韵，是因为底层的动力学从未停歇。",
    },
    play: { en: "PLAY", zh: "播放" },
    pause: { en: "PAUSE", zh: "暂停" },
    perturb: { en: "PERTURB / SHOCK ⚡", zh: "施加冲击 ⚡" },
    speed: { en: "Speed", zh: "速度" },
    decades: { en: "decades/s", zh: "十年/秒" },
    period: { en: "Period", zh: "周期" },
    decadesUnit: { en: "dec.", zh: "十年" },
    glossLabel: { en: "Dialectic", zh: "辩证关系" },
  };

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* Header */}
      <div className="mb-5">
        <div className="label-mono">Ideological Momentum · 意识形态动量</div>
        <h3 className="display mt-1 text-lg text-ghost-50">
          <T v={{ en: "Four Pendulums of Political History", zh: "政治历史的四座钟摆" }} />
        </h3>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <button
          onClick={togglePlay}
          className="mono rounded-full border px-4 py-1.5 text-[0.65rem] uppercase tracking-widest transition-all"
          style={{
            borderColor: playing ? "#22e6d6aa" : "#ff4d8daa",
            color: playing ? "#22e6d6" : "#ff4d8d",
            background: playing ? "rgba(34,230,214,0.08)" : "rgba(255,77,141,0.08)",
          }}
        >
          <T v={playing ? bi.pause : bi.play} />
        </button>

        <button
          onClick={handlePerturb}
          className="mono rounded-full border border-pulse-500/40 bg-pulse-500/08 px-4 py-1.5 text-[0.65rem] uppercase tracking-widest text-pulse-400 transition-all hover:border-pulse-400/70 hover:bg-pulse-500/15"
        >
          <T v={bi.perturb} />
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <span className="mono text-[0.62rem] text-ghost-500 uppercase tracking-wider">
            <T v={bi.speed} /> ×{speed.toFixed(1)}
          </span>
          <input
            type="range"
            min="0.2"
            max="5"
            step="0.1"
            value={speed}
            onChange={handleSpeed}
            className="w-24 accent-signal-500 cursor-pointer"
            style={{ accentColor: "#22e6d6" }}
          />
        </div>
      </div>

      {/* Pendulum rows */}
      <div className="space-y-3">
        {IDEOLOGY_POLES.map((pole, i) => {
          const isOpen = expanded === i;
          return (
            <div
              key={i}
              className="rounded-xl overflow-hidden transition-all"
              style={{
                background: `${pole.accent}09`,
                border: `1px solid ${pole.accent}${isOpen ? "44" : "22"}`,
              }}
            >
              {/* Row header + canvas */}
              <button
                className="w-full px-4 pt-3 pb-1 text-left transition-colors hover:bg-white/[0.02]"
                onClick={() => setExpanded(isOpen ? null : i)}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full pulse-anim"
                      style={{ background: pole.accent, boxShadow: `0 0 8px ${pole.accent}` }}
                    />
                    <span
                      className="mono text-[0.62rem] uppercase tracking-widest"
                      style={{ color: pole.accent }}
                    >
                      <T v={bi.period} />
                      {" "}
                      {BASE_PERIODS[i]}
                      {" "}
                      <T v={bi.decadesUnit} />
                    </span>
                  </div>
                  <span className="mono text-[0.58rem] text-ghost-500 uppercase tracking-wider">
                    {isOpen ? "▲" : "▼"}
                  </span>
                </div>
              </button>

              {/* Canvas track */}
              <div className="px-4 pb-1">
                <div className="w-full">
                  <canvas
                    ref={setCanvasRef(i)}
                    className="block w-full"
                    style={{ height: 72, cursor: "crosshair" }}
                  />
                </div>
              </div>

              {/* Expanded gloss */}
              {isOpen && (
                <div
                  className="px-4 pb-3 lang-fade"
                  style={{ borderTop: `1px solid ${pole.accent}22` }}
                >
                  <div className="mt-2 label-mono" style={{ color: pole.accent + "99" }}>
                    <T v={bi.glossLabel} />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ghost-200">
                    <T v={pole.gloss} />
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div className="rule-trend my-5 h-px w-full" />

      {/* Caption */}
      <p className="text-[0.72rem] leading-relaxed text-ghost-500">
        <T v={bi.caption} />
      </p>
    </div>
  );
}
