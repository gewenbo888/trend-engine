"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { MOMENTUM_TERMS, TREND_ARCHETYPES } from "./content";

/* ─── types ─── */
type ArchetypeKey = "fad" | "fashion" | "paradigm";
type HoveredAxis = { idx: number; x: number; y: number } | null;

/* ─── radar drawing helper ─── */
function polarToXY(cx: number, cy: number, r: number, angleRad: number): [number, number] {
  return [cx + r * Math.cos(angleRad), cy + r * Math.sin(angleRad)];
}

export default function TrendMomentumModel() {
  const { lang } = useLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [visible, setVisible] = useState<Record<ArchetypeKey, boolean>>({
    fad: true,
    fashion: true,
    paradigm: true,
  });
  const [hovered, setHovered] = useState<HoveredAxis>(null);
  // animated radii: 0→actual, one entry per archetype per axis
  const animRef = useRef<{ fad: number[]; fashion: number[]; paradigm: number[] }>({
    fad: MOMENTUM_TERMS.map((t) => t.fad),
    fashion: MOMENTUM_TERMS.map((t) => t.fashion),
    paradigm: MOMENTUM_TERMS.map((t) => t.paradigm),
  });
  const targetRef = useRef<{ fad: number[]; fashion: number[]; paradigm: number[] }>({
    fad: MOMENTUM_TERMS.map((t) => t.fad),
    fashion: MOMENTUM_TERMS.map((t) => t.fashion),
    paradigm: MOMENTUM_TERMS.map((t) => t.paradigm),
  });
  const rafRef = useRef<number | null>(null);

  /* update targets when visibility changes */
  useEffect(() => {
    const keys: ArchetypeKey[] = ["fad", "fashion", "paradigm"];
    keys.forEach((k) => {
      targetRef.current[k] = MOMENTUM_TERMS.map((t, i) =>
        visible[k] ? t[k] : 0
      );
    });
  }, [visible]);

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
    const maxR = Math.min(W, H) * 0.36;
    const n = MOMENTUM_TERMS.length;
    const step = (Math.PI * 2) / n;
    const startAngle = -Math.PI / 2;

    ctx.clearRect(0, 0, W, H);

    /* ── web rings ── */
    const rings = [20, 40, 60, 80, 100];
    rings.forEach((v) => {
      const r = (v / 100) * maxR;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * step;
        const [x, y] = polarToXY(cx, cy, r, a);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = v === 100
        ? "rgba(155,250,241,0.14)"
        : "rgba(155,250,241,0.06)";
      ctx.lineWidth = v === 100 ? 1 : 0.6;
      ctx.stroke();
    });

    /* ── axis spokes ── */
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * step;
      const [tx, ty] = polarToXY(cx, cy, maxR, a);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = "rgba(155,250,241,0.10)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    /* ── animate current → target ── */
    const keys: ArchetypeKey[] = ["fad", "fashion", "paradigm"];
    let needsMore = false;
    keys.forEach((k) => {
      animRef.current[k] = animRef.current[k].map((cur, i) => {
        const tgt = targetRef.current[k][i];
        const diff = tgt - cur;
        if (Math.abs(diff) < 0.4) return tgt;
        needsMore = true;
        return cur + diff * 0.12;
      });
    });

    /* ── archetype polygons ── */
    TREND_ARCHETYPES.slice().reverse().forEach(({ key, accent }) => {
      const vals = animRef.current[key];
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * step;
        const r = (vals[i] / 100) * maxR;
        const [x, y] = polarToXY(cx, cy, r, a);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = accent + "28";
      ctx.fill();
      ctx.strokeStyle = accent + "cc";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      /* dots on vertices */
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * step;
        const r = (vals[i] / 100) * maxR;
        const [x, y] = polarToXY(cx, cy, r, a);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();
      }
    });

    /* ── axis labels (sym) ── */
    const labelR = maxR + 18;
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * step;
      const [lx, ly] = polarToXY(cx, cy, labelR, a);
      const isHov = hovered?.idx === i;

      ctx.font = isHov
        ? `bold 11px "JetBrains Mono", monospace`
        : `10px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHov ? "#9bfaf1" : "rgba(155,250,241,0.7)";
      ctx.fillText(MOMENTUM_TERMS[i].sym, lx, ly);
    }

    if (needsMore) {
      rafRef.current = requestAnimationFrame(draw);
    }
  }, [hovered]);

  /* resize handler */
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
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    return () => ro.disconnect();
  }, [draw]);

  /* animation loop trigger */
  useEffect(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [draw, visible]);

  /* mouse over: detect nearest axis */
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const maxR = Math.min(rect.width, rect.height) * 0.36;
      const n = MOMENTUM_TERMS.length;
      const step = (Math.PI * 2) / n;
      const startAngle = -Math.PI / 2;

      let best: HoveredAxis = null;
      let bestDist = 32;
      for (let i = 0; i < n; i++) {
        const a = startAngle + i * step;
        const [tx, ty] = polarToXY(cx, cy, maxR + 18, a);
        const dist = Math.hypot(mx - tx, my - ty);
        if (dist < bestDist) {
          bestDist = dist;
          best = { idx: i, x: mx, y: my };
        }
      }
      setHovered(best);
    },
    []
  );

  const handleMouseLeave = useCallback(() => setHovered(null), []);

  const toggleArchetype = (key: ArchetypeKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hoveredTerm = hovered !== null ? MOMENTUM_TERMS[hovered.idx] : null;

  return (
    <div className="holo rounded-2xl p-5 md:p-8">
      {/* title */}
      <div className="label-mono">meta-model · 元模型</div>
      <h3 className={`mt-1 display text-2xl text-ghost-50 ${lang === "zh" ? "zh" : ""}`}>
        <T v={{ en: "Trend Momentum Model", zh: "趋势动量模型" }} />
      </h3>

      {/* equation */}
      <p className={`mt-3 text-xs leading-relaxed text-ghost-500 ${lang === "zh" ? "zh" : ""}`}>
        <T v={{
          en: "Trend Momentum = Attention + Information + Imitation + Tech Leverage + Resources + Network + Adaptive Advantage + Narrative",
          zh: "趋势动量 = 注意力 + 信息传播 + 社会模仿 + 技术杠杆 + 资源配置 + 网络效应 + 适应优势 + 叙事力量",
        }} />
      </p>

      <div className="mt-5 h-px rule-trend opacity-40" />

      {/* toggle chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        {TREND_ARCHETYPES.map(({ key, name, tag, accent }) => (
          <button
            key={key}
            onClick={() => toggleArchetype(key)}
            className="flex items-center gap-2 rounded-full border px-3 py-1.5 transition-all duration-200"
            style={{
              borderColor: visible[key] ? accent + "88" : "rgba(155,250,241,0.10)",
              background: visible[key] ? accent + "18" : "transparent",
              opacity: visible[key] ? 1 : 0.45,
            }}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: visible[key] ? accent : "transparent", border: `2px solid ${accent}` }} />
            <span className={`text-sm ${lang === "zh" ? "zh" : "display"}`} style={{ color: visible[key] ? accent : "#736d61" }}>
              <T v={name} />
            </span>
            <span className="mono text-[0.55rem] text-ghost-500">
              <T v={tag} />
            </span>
          </button>
        ))}
      </div>

      {/* canvas radar */}
      <div className="relative mt-6 w-full" style={{ paddingBottom: "min(100%, 420px)" }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />

        {/* tooltip */}
        {hoveredTerm && (
          <div
            className="pointer-events-none absolute z-10 rounded-lg border border-signal-500/30 bg-void-900/95 p-3 text-xs shadow-xl"
            style={{
              left: hovered !== null ? `${(hovered.x / (canvasRef.current?.getBoundingClientRect().width ?? 1)) * 100}%` : "50%",
              top: hovered !== null ? `${(hovered.y / (canvasRef.current?.getBoundingClientRect().height ?? 1)) * 100}%` : "50%",
              transform: "translate(-50%, calc(-100% - 8px))",
              maxWidth: "220px",
            }}
          >
            <div className="flex items-baseline gap-2">
              <span className="mono text-signal-400">{hoveredTerm.sym}</span>
              <span className={`text-ghost-100 ${lang === "zh" ? "zh" : "display"} text-sm`}>
                {hoveredTerm.name[lang]}
              </span>
            </div>
            <p className={`mt-1.5 text-ghost-400 leading-snug ${lang === "zh" ? "zh" : ""}`}>
              {hoveredTerm.gloss[lang]}
            </p>
            <div className="mt-2 flex gap-3">
              {TREND_ARCHETYPES.map(({ key, name, accent }) => (
                <div key={key} className="flex flex-col items-center gap-0.5">
                  <span className="mono text-[0.6rem]" style={{ color: accent }}>{hoveredTerm[key]}</span>
                  <span className="mono text-[0.52rem] text-ghost-500">{name.en.split(" ")[1] ?? name.en}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* axis legend table */}
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-4">
        {MOMENTUM_TERMS.map((term) => (
          <div key={term.sym} className="flex items-baseline gap-1.5">
            <span className="mono text-[0.62rem] text-signal-400">{term.sym}</span>
            <span className={`text-[0.68rem] text-ghost-400 ${lang === "zh" ? "zh" : ""}`}>
              {term.name[lang]}
            </span>
          </div>
        ))}
      </div>

      {/* caption */}
      <p className={`mt-5 text-xs leading-relaxed text-ghost-500 ${lang === "zh" ? "zh" : ""}`}>
        <T v={{
          en: "A fad, a fashion cycle, and a paradigm shift are different weightings of the same eight terms. Hover an axis to inspect each term.",
          zh: "一时狂热、时尚周期与范式转移，不过是同样八个项的不同加权。悬停在轴上，可查看每个项的详情。",
        }} />
      </p>
    </div>
  );
}
