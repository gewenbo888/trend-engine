"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { T, useLang } from "./lang";
import { ATTENTION_MECHANISMS, MEDIA_ERAS } from "./content";

// ── Attention Economy Sim ────────────────────────────────────────────────────
// Particles flow in from the left, route into 3 channels (content buckets).
// Without amplification → roughly even distribution.
// With algorithmic amplification → rich-get-richer: the leading channel
//   absorbs a disproportionate share (preferential attachment).
// ────────────────────────────────────────────────────────────────────────────

const N_CHANNELS = 3;

const CHANNEL_NAMES = {
  en: ["Channel A", "Channel B", "Channel C"],
  zh: ["频道 A", "频道 B", "频道 C"],
};

const CHANNEL_COLORS = ["#ff4d8d", "#22e6d6", "#ffb627"];

const MAX_CAPACITY = 1000; // reservoir cap before it wraps/resets
const PARTICLE_SPAWN_RATE = 2; // particles per frame

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetChannel: number;
  color: string;
  life: number; // 0..1
  size: number;
};

type ChannelState = {
  fill: number;   // 0..MAX_CAPACITY
  glow: number;   // animated glow intensity 0..1
};

export default function AttentionFlow() {
  const { lang } = useLang();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ampOn, setAmpOn] = useState(true);
  const [ampStrength, setAmpStrength] = useState(0.7);
  const [fills, setFills] = useState<number[]>([0, 0, 0]);
  const [viral, setViral] = useState(-1); // which channel is "viral"

  const ampOnRef = useRef(true);
  const ampStrRef = useRef(0.7);
  useEffect(() => { ampOnRef.current = ampOn; }, [ampOn]);
  useEffect(() => { ampStrRef.current = ampStrength; }, [ampStrength]);

  const channelsRef = useRef<ChannelState[]>([
    { fill: 0, glow: 0 },
    { fill: 0, glow: 0 },
    { fill: 0, glow: 0 },
  ]);
  const particlesRef = useRef<Particle[]>([]);

  const reset = useCallback(() => {
    channelsRef.current = [
      { fill: 0, glow: 0 },
      { fill: 0, glow: 0 },
      { fill: 0, glow: 0 },
    ];
    particlesRef.current = [];
    setFills([0, 0, 0]);
    setViral(-1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0, dpr = 1;

    // Channel bar positions (right side of canvas, vertical bars)
    function getChannelRect(ci: number) {
      const barW = Math.max(28, Math.min(52, w * 0.09));
      const spacing = barW + 14;
      const totalW = N_CHANNELS * spacing - 14;
      const startX = w - totalW - 24;
      const barH = h * 0.7;
      const barY = (h - barH) / 2;
      return {
        x: startX + ci * spacing,
        y: barY,
        w: barW,
        h: barH,
        cx: startX + ci * spacing + barW / 2,
        cy: barY + barH / 2,
      };
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Spawn a particle from the left edge, targeting a channel
    function spawnParticle() {
      const channels = channelsRef.current;
      const totalFill = channels.reduce((a, c) => a + c.fill, 0);

      // Routing weights: with amplification, heavier weight to bigger channel
      let weights = [1, 1, 1];
      if (ampOnRef.current && totalFill > 10) {
        const str = ampStrRef.current;
        weights = channels.map((c) => {
          const base = 1;
          const advantage = (c.fill / Math.max(totalFill, 1)) * N_CHANNELS;
          return base + advantage * str * 2.5;
        });
      }

      const totalW = weights.reduce((a, b) => a + b, 0);
      let rand = Math.random() * totalW;
      let target = 0;
      for (let ci = 0; ci < N_CHANNELS; ci++) {
        rand -= weights[ci];
        if (rand <= 0) { target = ci; break; }
      }

      const rect = getChannelRect(target);
      const spawnY = h * 0.1 + Math.random() * h * 0.8;
      const targetY = rect.y + Math.random() * rect.h;

      particlesRef.current.push({
        x: 0,
        y: spawnY,
        vx: (rect.cx - 0) / 60 + Math.random() * 0.5,
        vy: (targetY - spawnY) / 60,
        targetChannel: target,
        color: CHANNEL_COLORS[target],
        life: 1,
        size: 2.5 + Math.random() * 1.5,
      });
    }

    let frameCount = 0;

    function frame() {
      frameCount++;
      ctx!.clearRect(0, 0, w, h);

      // ── Draw background grid ─────────────────────────────────────────────
      ctx!.strokeStyle = "rgba(100,108,146,0.05)";
      ctx!.lineWidth = 1;
      const cols = 8, rows = 5;
      for (let i = 1; i < cols; i++) {
        ctx!.beginPath(); ctx!.moveTo((w * i) / cols, 0); ctx!.lineTo((w * i) / cols, h); ctx!.stroke();
      }
      for (let j = 1; j < rows; j++) {
        ctx!.beginPath(); ctx!.moveTo(0, (h * j) / rows); ctx!.lineTo(w, (h * j) / rows); ctx!.stroke();
      }

      // ── Spawn particles ──────────────────────────────────────────────────
      for (let i = 0; i < PARTICLE_SPAWN_RATE; i++) {
        spawnParticle();
      }

      // ── Update & draw particles ──────────────────────────────────────────
      const particles = particlesRef.current;
      const channels = channelsRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.012;

        const rect = getChannelRect(p.targetChannel);
        // Particle absorbed into channel when it reaches the bar
        if (p.x >= rect.x) {
          channels[p.targetChannel].fill = Math.min(
            MAX_CAPACITY,
            channels[p.targetChannel].fill + 1
          );
          particles.splice(i, 1);
          continue;
        }

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, p.life * 2) * 0.85;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        const hex = p.color;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        ctx!.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx!.fill();
      }

      // Drain channels slowly so they don't just fill up
      const maxFill = channels.reduce((a, c) => Math.max(a, c.fill), 0);
      for (const ch of channels) {
        ch.fill = Math.max(0, ch.fill - 0.15);
        // glow intensity: smoothly approach target
        const targetGlow = ch.fill / MAX_CAPACITY;
        ch.glow += (targetGlow - ch.glow) * 0.05;
      }

      // Detect viral channel (highest fill ratio with some lead)
      const totalFill = channels.reduce((a, c) => a + c.fill, 0);
      let viralCh = -1;
      if (ampOnRef.current && totalFill > 50) {
        const maxIdx = channels.reduce((best, c, ci) => c.fill > channels[best].fill ? ci : best, 0);
        if (channels[maxIdx].fill / Math.max(totalFill, 1) > 0.5) {
          viralCh = maxIdx;
        }
      }

      // ── Draw channel reservoirs ─────────────────────────────────────────
      for (let ci = 0; ci < N_CHANNELS; ci++) {
        const rect = getChannelRect(ci);
        const ch = channels[ci];
        const fillFrac = Math.min(1, ch.fill / MAX_CAPACITY);
        const color = CHANNEL_COLORS[ci];
        const isViral = ci === viralCh;

        // Container outline
        ctx!.strokeStyle = isViral ? `${color}90` : `${color}35`;
        ctx!.lineWidth = isViral ? 2 : 1;
        ctx!.strokeRect(rect.x, rect.y, rect.w, rect.h);

        // Fill bar (from bottom)
        const fillH = rect.h * fillFrac;
        const fillY = rect.y + rect.h - fillH;

        const fillGrad = ctx!.createLinearGradient(0, fillY, 0, rect.y + rect.h);
        const hexR = parseInt(color.slice(1, 3), 16);
        const hexG = parseInt(color.slice(3, 5), 16);
        const hexB = parseInt(color.slice(5, 7), 16);
        fillGrad.addColorStop(0, `rgba(${hexR},${hexG},${hexB},0.7)`);
        fillGrad.addColorStop(1, `rgba(${hexR},${hexG},${hexB},0.2)`);
        ctx!.fillStyle = fillGrad;
        ctx!.fillRect(rect.x, fillY, rect.w, fillH);

        // Glow overlay for viral channel
        if (isViral) {
          ctx!.shadowColor = color;
          ctx!.shadowBlur = 18 * ch.glow;
          ctx!.strokeStyle = color;
          ctx!.lineWidth = 2;
          ctx!.strokeRect(rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4);
          ctx!.shadowBlur = 0;
        }

        // Channel label
        ctx!.font = `600 10px 'JetBrains Mono', monospace`;
        ctx!.fillStyle = isViral ? color : `rgba(${hexR},${hexG},${hexB},0.65)`;
        ctx!.textAlign = "center";
        const labelY = rect.y + rect.h + 14;
        ctx!.fillText(lang === "zh" ? CHANNEL_NAMES.zh[ci] : CHANNEL_NAMES.en[ci], rect.cx, labelY);

        // Percentage readout
        ctx!.font = `500 9px 'JetBrains Mono', monospace`;
        ctx!.fillStyle = isViral ? color : "rgba(150,158,192,0.5)";
        ctx!.fillText(`${Math.round(fillFrac * 100)}%`, rect.cx, rect.y - 6);

        // Viral badge
        if (isViral) {
          ctx!.font = `700 9px 'JetBrains Mono', monospace`;
          ctx!.fillStyle = color;
          ctx!.textAlign = "center";
          ctx!.fillText(lang === "zh" ? "▲ 病毒" : "▲ VIRAL", rect.cx, rect.y - 18);
        }
      }

      // ── Amplifier label (center) ─────────────────────────────────────────
      if (ampOnRef.current) {
        const ampX = w * 0.55;
        const ampY = h * 0.5;
        ctx!.font = `700 9px 'JetBrains Mono', monospace`;
        ctx!.fillStyle = "rgba(255,182,39,0.7)";
        ctx!.textAlign = "center";
        ctx!.fillText(lang === "zh" ? "⚡ 算法放大器" : "⚡ ALGO AMP", ampX, ampY);

        // Subtle funnel visual
        const funnelX = ampX;
        ctx!.beginPath();
        ctx!.moveTo(funnelX - 30, ampY - 24);
        ctx!.lineTo(funnelX + 30, ampY - 24);
        ctx!.lineTo(funnelX + 10, ampY + 10);
        ctx!.lineTo(funnelX - 10, ampY + 10);
        ctx!.closePath();
        ctx!.strokeStyle = "rgba(255,182,39,0.2)";
        ctx!.lineWidth = 1;
        ctx!.stroke();
        ctx!.fillStyle = "rgba(255,182,39,0.05)";
        ctx!.fill();
      }

      // Emit state to React every 6 frames
      if (frameCount % 6 === 0) {
        setFills(channels.map((c) => c.fill));
        setViral(viralCh);
      }

      // Trim particle list
      if (particles.length > 400) particles.splice(0, particles.length - 400);

      raf = requestAnimationFrame(frame);
    }

    resize();
    frame();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [lang]);

  const totalFill = fills.reduce((a, b) => a + b, 0);
  const sliderClass = "w-full cursor-pointer h-1 rounded-full appearance-none bg-void-700";

  return (
    <div className="holo rounded-2xl p-5 md:p-7">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="label-mono">
            {lang === "zh" ? "注意力流 · 推荐引擎经济学" : "attention flow · recommendation engine economics"}
          </div>
          <h3 className={`mt-1 display text-xl text-pulse-300 ${lang === "zh" ? "zh" : ""}`}>
            <T v={{ en: "Attention is civilization's new energy", zh: "注意力是文明的新能量" }} />
          </h3>
          <p className="mt-1.5 max-w-prose text-[0.8rem] leading-relaxed text-ghost-400">
            <T v={{
              en: "Particles of attention stream in from the left. Toggle algorithmic amplification to watch rich-get-richer routing run away — one channel goes viral while the others starve.",
              zh: "注意力粒子从左侧涌入。切换算法放大，观看「赢者愈赢」的路由失控——一个频道病毒式扩散，而其他频道则趋于枯竭。",
            }} />
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            onClick={reset}
            className="rounded-full border border-ghost-500/30 px-3.5 py-1.5 mono text-[0.62rem] uppercase tracking-wider text-ghost-300 transition hover:border-pulse-400"
          >
            {lang === "zh" ? "重置 ↺" : "reset ↺"}
          </button>
        </div>
      </div>

      {/* ── Controls ─────────────────────────────────────────────────────────── */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Toggle */}
        <div className="flex items-center justify-between rounded-xl border border-ghost-500/10 bg-void-900/50 px-4 py-3">
          <div>
            <div className="mono text-[0.68rem] uppercase tracking-wider text-ghost-500">
              <T v={{ en: "Algorithmic amplification", zh: "算法放大" }} />
            </div>
            <div
              className="mt-0.5 mono text-xs"
              style={{ color: ampOn ? "#ffb627" : "rgba(100,108,146,0.6)" }}
            >
              {ampOn
                ? (lang === "zh" ? "开启 — 赢者愈赢" : "ON — rich-get-richer")
                : (lang === "zh" ? "关闭 — 均匀分配" : "OFF — even distribution")}
            </div>
          </div>
          <button
            onClick={() => setAmpOn((v) => !v)}
            className="relative h-7 w-12 rounded-full transition-all duration-300"
            style={{
              background: ampOn ? "#ffb62750" : "rgba(50,54,80,0.7)",
              border: `1px solid ${ampOn ? "#ffb627" : "rgba(100,108,146,0.3)"}`,
            }}
            aria-pressed={ampOn}
          >
            <span
              className="absolute top-1 h-5 w-5 rounded-full transition-all duration-300"
              style={{
                left: ampOn ? "calc(100% - 22px)" : "4px",
                background: ampOn ? "#ffb627" : "rgba(100,108,146,0.5)",
                boxShadow: ampOn ? "0 0 8px #ffb627" : "none",
              }}
            />
          </button>
        </div>

        {/* Amp strength slider */}
        <div className="rounded-xl border border-ghost-500/10 bg-void-900/50 px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="mono text-[0.68rem] uppercase tracking-wider text-ghost-500">
              <T v={{ en: "amplification strength", zh: "放大强度" }} />
            </span>
            <span
              className="mono text-sm"
              style={{ color: ampOn ? "#ffb627" : "rgba(100,108,146,0.4)" }}
            >
              {Math.round(ampStrength * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1.0}
            step={0.05}
            value={ampStrength}
            onChange={(e) => setAmpStrength(parseFloat(e.target.value))}
            disabled={!ampOn}
            className={`${sliderClass} mt-2`}
            style={{ accentColor: "#ffb627", opacity: ampOn ? 1 : 0.35 }}
          />
        </div>
      </div>

      {/* ── Canvas ───────────────────────────────────────────────────────────── */}
      <div className="mt-5 overflow-hidden rounded-xl border border-pulse-500/15 bg-void-950">
        <canvas
          ref={canvasRef}
          className="block h-[260px] w-full md:h-[300px]"
        />
      </div>

      {/* ── Channel fill bars (React-rendered) ──────────────────────────────── */}
      <div className="mt-4 space-y-2">
        <div className="label-mono">{lang === "zh" ? "频道占有率" : "channel share"}</div>
        {CHANNEL_COLORS.map((color, ci) => {
          const frac = totalFill > 0 ? fills[ci] / Math.max(totalFill, 1) : 1 / N_CHANNELS;
          const isViral = ci === viral;
          return (
            <div key={ci} className="flex items-center gap-3">
              <span
                className="mono shrink-0 text-[0.68rem] w-16"
                style={{ color: isViral ? color : "rgba(150,158,192,0.6)" }}
              >
                {lang === "zh" ? CHANNEL_NAMES.zh[ci] : CHANNEL_NAMES.en[ci]}
                {isViral && " ▲"}
              </span>
              <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-void-700">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.round(frac * 100)}%`,
                    background: `linear-gradient(90deg, ${color}90, ${color})`,
                    boxShadow: isViral ? `0 0 10px ${color}80` : "none",
                  }}
                />
              </div>
              <span
                className="mono shrink-0 text-[0.72rem] w-10 text-right"
                style={{ color: isViral ? color : "rgba(150,158,192,0.5)" }}
              >
                {Math.round(frac * 100)}%
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Attention mechanisms legend ───────────────────────────────────── */}
      <div className="mt-7">
        <div className="label-mono">
          {lang === "zh" ? "四种注意力机制" : "four mechanisms of attention"}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ATTENTION_MECHANISMS.map((m, i) => (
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

      {/* ── Media eras evolution strip ───────────────────────────────────── */}
      <div className="mt-7">
        <div className="label-mono">
          {lang === "zh" ? "媒介演化 · 传播速度加速" : "media evolution · propagation speed accelerates"}
        </div>
        <p className="mt-1.5 text-[0.76rem] text-ghost-500">
          <T v={{
            en: "Each era increases the speed at which a trend can travel — from footsteps to milliseconds.",
            zh: "每个时代都提升了趋势旅行的速度——从脚步到毫秒。",
          }} />
        </p>

        {/* Horizontal strip — wraps on mobile */}
        <div className="mt-4 flex flex-wrap gap-2 md:flex-nowrap md:items-stretch">
          {MEDIA_ERAS.map((era, i) => {
            const isLast = i === MEDIA_ERAS.length - 1;
            const speedW = 20 + (i / (MEDIA_ERAS.length - 1)) * 80; // grows from 20% to 100%
            return (
              <div key={i} className="flex items-stretch" style={{ flex: "1 1 0", minWidth: "80px" }}>
                <div
                  className="group relative flex-1 rounded-xl p-3 transition hover:bg-void-900/70"
                  style={{
                    background: "rgba(8,9,15,0.5)",
                    borderTop: `2px solid ${era.accent}`,
                    border: `1px solid ${era.accent}25`,
                    borderTopColor: era.accent,
                  }}
                >
                  <div
                    className={`display text-[0.85rem] leading-tight ${lang === "zh" ? "zh" : ""}`}
                    style={{ color: era.accent }}
                  >
                    <T v={era.name} />
                  </div>
                  <div className="mono text-[0.6rem] mt-0.5 text-ghost-500">
                    <T v={era.year} />
                  </div>
                  <p className="mt-1.5 text-[0.66rem] leading-snug text-ghost-400 hidden md:block">
                    <T v={era.note} />
                  </p>

                  {/* Speed indicator bar at bottom */}
                  <div className="mt-2 h-1 w-full rounded-full bg-void-700 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${speedW}%`,
                        background: era.accent,
                        boxShadow: `0 0 6px ${era.accent}`,
                      }}
                    />
                  </div>
                  <div className="mono text-[0.55rem] mt-1 text-ghost-600">
                    {lang === "zh" ? "传播速度" : "speed"}
                  </div>
                </div>

                {/* Connector arrow */}
                {!isLast && (
                  <div className="flex items-center px-1">
                    <svg width="12" height="12" viewBox="0 0 12 12" className="shrink-0" aria-hidden>
                      <path d="M1 6 L8 6 M6 3 L11 6 L6 9" stroke={era.accent} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Caption ─────────────────────────────────────────────────────────── */}
      <p className="mt-6 text-sm leading-relaxed text-ghost-300">
        <T v={{
          en: "Attention is civilization's new energy system: finite, rivalrous, and increasingly routed by machines that optimize ruthlessly for engagement. Whoever controls the routing — the recommendation engine, the feed, the algorithm — controls which trends get oxygen and which die in the dark. The features that engage are not the features that inform, and the gap between them is the defining political fact of the algorithmic era.",
          zh: "注意力是文明的新能量系统：有限、竞争性强，且日益由无情地为「参与度」而优化的机器来路由。谁掌控了路由——推荐引擎、信息流、算法——谁就掌控了哪些趋势得到氧气，哪些在黑暗中消亡。那些能勾住人的特征，并不是那些能告知人的特征，而两者之间的差距，正是算法时代决定性的政治事实。",
        }} />
      </p>
    </div>
  );
}
