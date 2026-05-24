"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang, t } from "./lang";
import { FUTURES } from "./content";

// ── Deterministic pseudo-noise ────────────────────────────────────────────────
function pnoise(x: number, seed: number): number {
  const s = Math.sin(x * 91.37 + seed * 217.93) * 43758.5453;
  return s - Math.floor(s);
}

// Smoothed noise by averaging neighbors
function snoise(x: number, seed: number): number {
  return (pnoise(x - 1, seed) + pnoise(x, seed) * 2 + pnoise(x + 1, seed)) / 4 - 0.5;
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface Branch {
  idx: number;         // index into FUTURES
  points: [number, number][];  // [x, y] normalized 0..1
  drawProgress: number; // 0..1 how far the drawing has advanced
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function TrajectorySim() {
  const { lang } = useLang();

  // scenario sliders: 0..100
  const [coordination, setCoordination] = useState(50); // 0=fragmentation, 100=coordination
  const [acceleration, setAcceleration] = useState(50); // 0=slow, 100=fast

  // hovered/selected branch
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const tickRef   = useRef(0);

  // ── Branch path generation ─────────────────────────────────────────────────
  // Each branch fans from a start point (left-center) to an end point (right, spread by index).
  // Wander is applied between them using snoise.
  const buildBranches = useCallback((
    W: number, H: number, coord: number, accel: number
  ): Branch[] => {
    const n = FUTURES.length; // 6
    return FUTURES.map((_, idx) => {
      // end-point: spread vertically across canvas
      const endFrac = (idx + 0.5) / n;  // 0..1 top to bottom
      const endY = H * (0.08 + endFrac * 0.84);

      // coordination shifts branches: higher coordination = tighter cluster in middle
      const coordFactor = (coord - 50) / 100;   // -0.5..+0.5
      const targetY = endY + coordFactor * H * 0.12 * (idx < n / 2 ? -1 : 1);

      // acceleration affects path curvature seed
      const accelSeed = idx * 100 + Math.floor(accel / 10);

      const STEPS = 64;
      const startX = W * 0.10;
      const startY = H * 0.5;
      const endX   = W * 0.88;

      const pts: [number, number][] = [];
      for (let s = 0; s <= STEPS; s++) {
        const fx = s / STEPS;
        const x = startX + fx * (endX - startX);
        // lerp from start Y to target Y, then add wander
        const baseY = startY + fx * (targetY - startY);
        const wander = snoise(s * 0.18 + accelSeed, idx + 3) * H * 0.07 * fx;
        pts.push([x, baseY + wander]);
      }

      return { idx, points: pts, drawProgress: 1 };
    });
  }, []);

  // ── Canvas draw ────────────────────────────────────────────────────────────
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let W = 0, H = 0;
    let dpr = 1;
    let branches: Branch[] = [];

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas!.width = W * dpr; canvas!.height = H * dpr;
      const ctx = canvas!.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      branches = buildBranches(W, H, coordination, acceleration);
    }

    function draw() {
      const ctx = canvas!.getContext("2d");
      if (!ctx || W === 0) return;

      const tick = tickRef.current;
      // Animate draw progress: branches draw themselves in gradually
      for (const br of branches) {
        const speed = 0.008 + (acceleration / 100) * 0.012;
        br.drawProgress = Math.min(1, br.drawProgress + speed);
      }

      ctx.clearRect(0, 0, W, H);

      // ── faint grid ────────────────────────────────────────────────────────
      ctx.strokeStyle = "rgba(155,250,241,0.04)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= 4; i++) {
        const y = (i / 4) * H;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // ── divergence zone glow ──────────────────────────────────────────────
      const grd = ctx.createLinearGradient(W * 0.08, 0, W * 0.92, 0);
      grd.addColorStop(0, "rgba(34,230,214,0.0)");
      grd.addColorStop(0.2, "rgba(34,230,214,0.04)");
      grd.addColorStop(1, "rgba(34,230,214,0.0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // ── origin pulse ─────────────────────────────────────────────────────
      const ox = W * 0.10;
      const oy = H * 0.5;
      const pulse = 0.6 + Math.sin(tick * 0.07) * 0.4;
      const oGrd = ctx.createRadialGradient(ox, oy, 0, ox, oy, 18);
      oGrd.addColorStop(0, `rgba(34,230,214,${0.7 * pulse})`);
      oGrd.addColorStop(1, "rgba(34,230,214,0)");
      ctx.fillStyle = oGrd;
      ctx.beginPath(); ctx.arc(ox, oy, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#22e6d6";
      ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.fill();

      // ── "PRESENT" label ────────────────────────────────────────────────────
      ctx.fillStyle = "rgba(34,230,214,0.6)";
      ctx.font = "8px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("PRESENT", ox, oy - 22);

      // ── branches ──────────────────────────────────────────────────────────
      for (const br of branches) {
        const future = FUTURES[br.idx];
        const accent = future.accent;
        const isActive = hovered === br.idx || selected === br.idx;

        // prominence: based on coordination/acceleration affecting certain futures
        // Future 0 (AI civilizations) = boosted by high acceleration
        // Future 1 (Planetary coord) = boosted by high coordination
        // Future 4 (Virtual societies) = boosted by acceleration
        // Future 5 (Consciousness) = boosted by both
        const prominence = getBranchProminence(br.idx, coordination, acceleration);

        const drawPts = Math.floor(br.drawProgress * br.points.length);
        if (drawPts < 2) continue;

        // glow pass for active/prominent
        if (isActive || prominence > 0.65) {
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = isActive ? 5 : 3.5;
          ctx.globalAlpha = (isActive ? 0.22 : 0.12) * (0.5 + prominence * 0.5);
          ctx.shadowColor = accent;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(br.points[0][0], br.points[0][1]);
          for (let i = 1; i < drawPts; i++) ctx.lineTo(br.points[i][0], br.points[i][1]);
          ctx.stroke();
          ctx.restore();
        }

        // main line
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.lineWidth = isActive ? 2.5 : 0.8 + prominence * 2.0;
        ctx.globalAlpha = isActive ? 0.95 : 0.28 + prominence * 0.65;
        ctx.shadowColor = accent;
        ctx.shadowBlur = isActive ? 10 : 4;

        // animated dash for fading branches
        if (prominence < 0.35 && !isActive) {
          ctx.setLineDash([4, 6]);
          ctx.globalAlpha = 0.18;
        }

        ctx.beginPath();
        ctx.moveTo(br.points[0][0], br.points[0][1]);
        for (let i = 1; i < drawPts; i++) {
          ctx.lineTo(br.points[i][0], br.points[i][1]);
        }
        ctx.stroke();
        ctx.restore();

        // ── terminus node & label ───────────────────────────────────────────
        if (br.drawProgress >= 0.98) {
          const [ex, ey] = br.points[br.points.length - 1];
          const nodePulse = 0.7 + Math.sin(tick * 0.05 + br.idx * 1.1) * 0.3;
          const nodeR = isActive ? 7 : 4 + prominence * 3;

          // node glow
          const nGrd = ctx.createRadialGradient(ex, ey, 0, ex, ey, nodeR * 2.5);
          nGrd.addColorStop(0, accent + "cc");
          nGrd.addColorStop(1, accent + "00");
          ctx.globalAlpha = nodePulse * (0.4 + prominence * 0.5);
          ctx.fillStyle = nGrd;
          ctx.beginPath(); ctx.arc(ex, ey, nodeR * 2.5, 0, Math.PI * 2); ctx.fill();

          // node dot
          ctx.globalAlpha = 0.6 + prominence * 0.4;
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.arc(ex, ey, nodeR, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;

          // name label
          const labelX = ex + 9;
          ctx.save();
          ctx.globalAlpha = 0.35 + prominence * 0.65;
          ctx.fillStyle = accent;
          ctx.font = `bold 10px 'Sora', sans-serif`;
          ctx.textAlign = "left";
          ctx.fillText(t(future.name, lang), labelX, ey - 3);

          ctx.fillStyle = "rgba(233,237,247,0.45)";
          ctx.font = `9px 'JetBrains Mono', monospace`;
          ctx.fillText(t(future.horizon, lang), labelX, ey + 9);
          ctx.restore();
        }
      }

      // ── vertical "time" arrow ─────────────────────────────────────────────
      ctx.save();
      ctx.strokeStyle = "rgba(155,250,241,0.18)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(W * 0.10, H * 0.12);
      ctx.lineTo(W * 0.88, H * 0.12);
      ctx.stroke();
      ctx.fillStyle = "rgba(34,230,214,0.35)";
      ctx.font = "8px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText("→", W * 0.88 - 12, H * 0.12 + 3);
      ctx.fillText(lang === "zh" ? "时间轴" : "TIME", W * 0.11, H * 0.10);
      ctx.restore();
    }

    drawRef.current = draw;

    // initial
    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      branches = buildBranches(W, H, coordination, acceleration);
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, coordination, acceleration, hovered, selected, buildBranches]);

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    let live = true;
    function loop() {
      if (!live) return;
      tickRef.current++;
      if (drawRef.current) drawRef.current();
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { live = false; cancelAnimationFrame(rafRef.current); };
  }, []);

  // ── Mouse interaction ───────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const W = rect.width, H = rect.height;
    const n = FUTURES.length;

    // find nearest branch terminus
    let best = -1, bestD = 60;
    FUTURES.forEach((_, idx) => {
      const endFrac = (idx + 0.5) / n;
      const endX = W * 0.88;
      const endY = H * (0.08 + endFrac * 0.84);
      const d = Math.hypot(mx - endX, my - endY);
      if (d < bestD) { bestD = d; best = idx; }
    });
    setHovered(best);
  }, []);

  const handleMouseLeave = useCallback(() => setHovered(null), []);
  const handleClick = useCallback(() => {
    setSelected(prev => prev === hovered ? null : hovered);
  }, [hovered]);

  const activeIdx = selected !== null ? selected : hovered;

  return (
    <div className="holo rounded-2xl p-5 space-y-4 grid-bg">
      {/* header */}
      <div>
        <div className="label-mono signal-text">
          <T v={{ en: "Section 09 · Civilization Trajectories", zh: "第09节 · 文明轨迹" }} />
        </div>
        <div className="mt-1 text-sm font-semibold tracking-tight text-ghost-100">
          <T v={{ en: "Trajectory Divergence Fan Chart", zh: "轨迹发散扇形图" }} />
        </div>
      </div>

      {/* canvas */}
      <canvas
        ref={canvasRef}
        className="w-full rounded-lg cursor-crosshair"
        style={{ height: "300px", display: "block" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      />

      {/* scenario sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="label-mono text-ghost-500">
              <T v={{ en: "Fragmentation ↔ Coordination", zh: "碎裂化 ↔ 协调" }} />
            </span>
            <span className="mono text-xs text-signal-300">{coordination}</span>
          </div>
          <input
            type="range" min={0} max={100} value={coordination}
            onChange={e => setCoordination(Number(e.target.value))}
            className="w-full accent-signal-400 cursor-pointer"
          />
          <div className="flex justify-between mt-0.5">
            <span className="text-surge-400/70 text-xs mono"><T v={{ en: "Fragmented", zh: "碎裂" }} /></span>
            <span className="text-signal-400/70 text-xs mono"><T v={{ en: "Coordinated", zh: "协调" }} /></span>
          </div>
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="label-mono text-ghost-500">
              <T v={{ en: "Acceleration", zh: "加速度" }} />
            </span>
            <span className="mono text-xs text-pulse-300">{acceleration}</span>
          </div>
          <input
            type="range" min={0} max={100} value={acceleration}
            onChange={e => setAcceleration(Number(e.target.value))}
            className="w-full accent-yellow-400 cursor-pointer"
          />
          <div className="flex justify-between mt-0.5">
            <span className="text-ghost-500/60 text-xs mono"><T v={{ en: "Slow", zh: "缓慢" }} /></span>
            <span className="text-pulse-400/80 text-xs mono"><T v={{ en: "Fast", zh: "急速" }} /></span>
          </div>
        </div>
      </div>

      {/* hovered future detail */}
      {activeIdx !== null && (
        <div
          className="rounded-lg border px-4 py-3 transition-all"
          style={{
            borderColor: `${FUTURES[activeIdx].accent}40`,
            background: `${FUTURES[activeIdx].accent}0d`,
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: FUTURES[activeIdx].accent }} />
            <span className="text-sm font-semibold" style={{ color: FUTURES[activeIdx].accent }}>
              <T v={FUTURES[activeIdx].name} />
            </span>
            <span className="label-mono text-ghost-500 text-[0.6rem]">
              · <T v={FUTURES[activeIdx].horizon} />
            </span>
          </div>
          <p className="text-ghost-300 text-xs leading-relaxed">
            <T v={FUTURES[activeIdx].desc} />
          </p>
        </div>
      )}

      {/* tip */}
      {activeIdx === null && (
        <div className="text-ghost-500 text-xs text-center py-1">
          <T v={{ en: "hover or click a branch terminus to surface a future", zh: "悬停或点击分支终点以展开一种未来" }} />
        </div>
      )}

      {/* caption */}
      <p className="text-ghost-500 text-xs leading-relaxed border-t border-ghost-500/10 pt-3">
        <T v={{
          en: "A trajectory is the current sum of the trends — and trends can be bent.",
          zh: "轨迹，不过是当下诸趋势的总和——而趋势，是可以被弯折的。",
        }} />
      </p>
    </div>
  );
}

// ── Branch prominence calculation ─────────────────────────────────────────────
// Returns 0..1 indicating how "prominent" (thick/bright) a branch should be
// based on the current scenario sliders.
function getBranchProminence(idx: number, coordination: number, acceleration: number): number {
  const c = coordination / 100;  // 0=frag, 1=coord
  const a = acceleration / 100;  // 0=slow, 1=fast

  // 0: AI civilizations      — high accel
  // 1: Planetary coordination — high coord
  // 2: Digital economies     — moderate both
  // 3: Post-scarcity         — high accel + moderate coord
  // 4: Virtual societies     — high accel, any coord
  // 5: Consciousness networks — high both

  const weights: [number, number][] = [
    [a,                        0],   // 0: pure accel
    [0,                        c],   // 1: pure coord
    [(a + c) / 2,              0],   // 2: both moderate
    [a * 0.65 + c * 0.35,     0],   // 3: accel-leaning
    [a,                        0],   // 4: pure accel
    [(a + c) / 2,              0],   // 5: both high
  ];

  const [w] = weights[idx] ?? [0.5, 0];
  return Math.max(0.12, Math.min(1, w));
}
