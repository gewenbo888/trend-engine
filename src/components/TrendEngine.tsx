"use client";

import { ReactNode } from "react";
import { LangProvider, LangToggle, T, useLang } from "./lang";
import { SECTIONS, FUTURES, BIG_QUESTIONS, UNIFIED_DISCIPLINES } from "./content";
import TrendField from "./TrendField";
import DiffusionLab from "./DiffusionLab";
import ContagionNetwork from "./ContagionNetwork";
import TechWaveTimeline from "./TechWaveTimeline";
import HypeCycle from "./HypeCycle";
import BubbleSim from "./BubbleSim";
import StatusCascade from "./StatusCascade";
import AttentionFlow from "./AttentionFlow";
import IdeologyMomentum from "./IdeologyMomentum";
import PredictionDashboard from "./PredictionDashboard";
import TrajectorySim from "./TrajectorySim";
import TrendAnalyst from "./TrendAnalyst";
import TrendMomentumModel from "./TrendMomentumModel";
import TrendRecursionSim from "./TrendRecursionSim";

const VIS: Record<string, ReactNode> = {
  origin: <DiffusionLab />,
  memetics: <ContagionNetwork />,
  technology: <TechWaveTimeline />,
  economic: (
    <div className="space-y-8">
      <HypeCycle />
      <BubbleSim />
    </div>
  ),
  culture: <StatusCascade />,
  media: <AttentionFlow />,
  political: <IdeologyMomentum />,
  ai: <PredictionDashboard />,
  trajectories: (
    <div className="space-y-8">
      <TrajectorySim />
      <FuturesGrid />
    </div>
  ),
  unified: (
    <div className="space-y-8">
      <DisciplinesGrid />
      <TrendAnalyst />
      <QuestionsGrid />
    </div>
  ),
};

function Header() {
  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-signal-500/12 bg-void-950/80 px-5 py-3 backdrop-blur md:px-9">
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 32 32" className="h-8 w-8">
          <path d="M3 26 C 9 25, 11 17, 16 13 S 24 5, 29 5" fill="none" stroke="#22e6d6" strokeWidth="2" strokeLinecap="round" />
          <circle cx="9" cy="24" r="1.6" fill="#8b6dff" />
          <circle cx="16" cy="13" r="2.1" fill="#ff4d8d" />
          <circle cx="29" cy="5" r="2.3" fill="#ffb627" />
        </svg>
        <div className="leading-tight">
          <div className="display text-base text-ghost-50">Trend Engine</div>
          <div className="zh text-[0.6rem] text-ghost-500">趋势引擎</div>
        </div>
      </div>
      <nav className="hidden gap-5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ghost-500 xl:flex">
        <a href="#origin" className="hover:text-signal-400">Origin</a>
        <a href="#memetics" className="hover:text-signal-400">Memetics</a>
        <a href="#technology" className="hover:text-signal-400">Tech</a>
        <a href="#economic" className="hover:text-signal-400">Cycles</a>
        <a href="#culture" className="hover:text-signal-400">Culture</a>
        <a href="#media" className="hover:text-signal-400">Attention</a>
        <a href="#ai" className="hover:text-signal-400">AI</a>
        <a href="#unified" className="hover:text-signal-400">Model</a>
      </nav>
      <div className="flex items-center gap-3">
        <LangToggle />
        <a href="https://psyverse.fun" className="hidden font-mono text-[0.58rem] uppercase tracking-[0.18em] text-synth-400 hover:text-signal-400 sm:block">← Psyverse</a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <div className="absolute inset-0 z-0 opacity-90"><TrendField /></div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-void-950/30 via-transparent to-void-950" />
      <div className="relative z-20 mx-auto w-full max-w-6xl px-6 md:px-12">
        <div className="label-mono">Psyverse · An atlas of trends</div>
        <div className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-ghost-500">
          EN · 中文 · biology → imitation → markets → networks → AI → planetary minds
        </div>
        <h1 className="display mt-6 text-6xl leading-[0.95] text-ghost-50 md:text-8xl">
          Trend <span className="signal-text">Engine</span>
        </h1>
        <h2 className="zh mt-3 text-3xl text-ghost-200 md:text-5xl">趋势引擎</h2>

        <p className="mt-9 max-w-2xl text-lg leading-relaxed text-ghost-100 md:text-xl">
          <T v={{
            en: "A trend is what a population's choices look like when they stop being independent. The same loop runs everywhere a thing can be copied — genes, behaviors, ideas, prices, code. This is the engine beneath all of them: how patterns are born, how they spread and compete and amplify, and how the deep momentum of civilization emerges from countless trends racing to shape reality.",
            zh: "趋势，是当一个群体的选择不再彼此独立时所呈现的样子。同一个回路，在任何可被复制之处运行——基因、行为、观念、价格、代码。这，是它们底下的那台引擎：模式如何诞生，如何扩散、竞争与放大，以及文明的深层动量，如何从无数趋势争相塑造现实之中涌现。",
          }} />
        </p>

        <div className="mt-10 max-w-2xl holo rounded-lg p-6">
          <div className="label-mono">Central thesis · 核心论点</div>
          <p className="mt-3 text-xl leading-relaxed text-ghost-50 md:text-2xl">
            <T v={{
              en: "Trends are not random noise. They are directional flows of adaptation — signals revealing where attention, energy, technology, belief and collective consciousness are moving.",
              zh: "趋势不是随机的噪声。它们是适应性的有方向之流——是信号，揭示着注意力、能量、技术、信念与集体意识，正在流向何方。",
            }} />
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-ghost-500">
          <span>10 systems · 十大系统</span>
          <span>live diffusion + contagion sims · 实时扩散与传染模拟</span>
          <span>8-term momentum model · 8项动量模型</span>
        </div>
      </div>
    </section>
  );
}

function SectionBlock({ num, id, title, sub, body, vis }: { num: string; id: string; title: any; sub: any; body: any; vis?: ReactNode }) {
  return (
    <section id={id} className="relative border-t border-signal-500/8 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-baseline gap-4">
          <span className="display text-5xl text-signal-500/25">{num}</span>
          <div>
            <h2 className="display text-4xl text-ghost-50 md:text-5xl"><T v={title} /></h2>
            <h3 className="mt-1 text-lg text-surge-400"><T v={sub} /></h3>
          </div>
        </div>
        <div className="mt-5 h-px rule-trend opacity-50" />
        <p className="mt-8 max-w-3xl text-lg leading-relaxed text-ghost-200"><T v={body} /></p>
        {vis && <div className="mt-12">{vis}</div>}
      </div>
    </section>
  );
}

function sectionProps(id: string) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return { num: s.num, id: s.id, title: s.title, sub: s.sub, body: s.body };
}

/* ---- Section 9 : future trajectories grid ---- */
function FuturesGrid() {
  const { lang } = useLang();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FUTURES.map((f, i) => (
        <div key={i} className="holo rounded-xl p-5" style={{ borderTopColor: f.accent, borderTopWidth: 2 }}>
          <div className="flex items-center justify-between">
            <span className={`display text-lg text-ghost-50 ${lang === "zh" ? "zh" : ""}`}><T v={f.name} /></span>
            <span className="font-mono text-[0.55rem] uppercase tracking-wider" style={{ color: f.accent }}><T v={f.horizon} /></span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ghost-300"><T v={f.desc} /></p>
        </div>
      ))}
    </div>
  );
}

/* ---- Section 10 : disciplines that compose the unified model ---- */
function DisciplinesGrid() {
  const { lang } = useLang();
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {UNIFIED_DISCIPLINES.map((d, i) => (
        <div key={i} className="holo rounded-xl p-4">
          <div className={`text-sm text-ghost-50 ${lang === "zh" ? "zh" : "display"}`}><T v={d.name} /></div>
          <div className="mt-2 h-px w-8" style={{ background: d.accent }} />
          <p className="mt-2 font-mono text-[0.6rem] leading-relaxed" style={{ color: d.accent }}>→ <T v={d.gives} /></p>
        </div>
      ))}
    </div>
  );
}

/* ---- Section 10 : big questions ---- */
function QuestionsGrid() {
  const { lang } = useLang();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {BIG_QUESTIONS.map((q, i) => (
        <div key={i} className="holo flex gap-4 rounded-xl p-5">
          <span className="mono shrink-0 text-2xl text-synth-400/60">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <div className={`text-base leading-snug text-ghost-50 ${lang === "zh" ? "zh" : "display"}`}><T v={q.q} /></div>
            <p className="mt-2 font-mono text-[0.68rem] leading-relaxed text-signal-400/80"><T v={q.lens} /></p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Body() {
  const { lang } = useLang();
  return (
    <main className="relative bg-void-950 text-ghost-100">
      <Header />
      <Hero />

      <div className="grid-bg border-y border-signal-500/12 bg-void-900/60 py-2.5 overflow-hidden">
        <div className="whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.3em] text-signal-400/70 ticker inline-block">
          {(lang === "zh"
            ? "模仿 · 扩散 · 传染 · 级联 · 涌现 · 网络效应 · 临界点 · 病毒性 · 炒作周期 · 泡沫 · 范式转移 · 注意力 · 合成趋势 · 动量 · "
            : "IMITATION · DIFFUSION · CONTAGION · CASCADE · EMERGENCE · NETWORK EFFECTS · TIPPING POINT · VIRALITY · HYPE CYCLE · BUBBLE · PARADIGM SHIFT · ATTENTION · SYNTHETIC TRENDS · MOMENTUM · ").repeat(2)}
        </div>
      </div>

      {SECTIONS.map((s) => (
        <SectionBlock key={s.id} {...sectionProps(s.id)} vis={VIS[s.id]} />
      ))}

      {/* Meta-model */}
      <section id="model" className="relative border-t border-signal-500/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">Meta-model · 元模型</div>
          <h2 className="display mt-3 text-4xl text-ghost-50 md:text-5xl">
            <T v={{ en: "The anatomy of trend momentum", zh: "趋势动量的解剖" }} />
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ghost-200">
            <T v={{
              en: "If a trend's force is the product of how it captures attention, copies, imitates, leverages technology, pulls resources, compounds through networks, solves real pressure, and tells a story — then a passing fad, a fashion cycle and a civilizational paradigm shift are simply different weightings of the same eight terms. Compare their profiles and the depth of a trend resolves into something you can read.",
              zh: "如果一种趋势的力量，是它如何捕获注意力、复制、模仿、撬动技术、吸入资源、经由网络复利、解决真实压力、并讲述一个故事的乘积——那么一时的狂热、一个时尚周期，与一场文明级的范式转移，都不过是同样八个项的不同加权。比较它们的剖面，一种趋势的深度，便消解为某种你可以读懂之物。",
            }} />
          </p>
          <div className="mt-12"><TrendMomentumModel /></div>
        </div>
      </section>

      {/* Recursive engine */}
      <section id="recursion" className="relative border-t border-signal-500/8 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="label-mono">Recursive engine · 递归引擎</div>
          <h2 className="display mt-3 text-4xl text-ghost-50 md:text-5xl">
            <T v={{ en: "Run the engine, scale by scale", zh: "逐尺度地，运行这台引擎" }} />
          </h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ghost-200">
            <T v={{
              en: "The same loop repeats from the first replicating molecule to a planetary mind: a variant appears, a pressure selects it, the winner is amplified by being copied, and amplification resets the field for the next round. Let it run, layer by layer.",
              zh: "同一个回路，从第一个自我复制的分子，一直重复到一个行星级的心智：一个变体出现，一种压力将它选中，胜出者因被复制而被放大，而放大又为下一轮重置了场域。让它运行起来，一层接着一层。",
            }} />
          </p>
          <div className="mt-12"><TrendRecursionSim /></div>
        </div>
      </section>

      {/* Closing */}
      <section className="relative border-t border-signal-500/8 px-6 py-32 md:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="display text-4xl leading-snug text-ghost-50 md:text-6xl">
            <T v={{ en: "History may be the interaction of countless accelerating trends, competing to shape reality itself.", zh: "历史，也许就是无数加速的趋势之间的相互作用，争相塑造着现实本身。" }} />
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ghost-300">
            <T v={{
              en: "From a gene spreading through a population to a meme crossing the planet in an afternoon, the same loop is running: copy, select, amplify, repeat. Trends are not fashion or hype — they are the directional flows along which attention, energy, technology, belief and resources move through an evolving system. The future may belong not to those who resist trends, but to those who understand how deep civilizational momentum emerges, amplifies, and bends the structure of the world.",
              zh: "从一个基因在群体中扩散，到一个模因在一个下午里跨越行星，运行的是同一个回路：复制、选择、放大、重复。趋势不是时尚，也不是炒作——它们是有方向的流，注意力、能量、技术、信念与资源，正沿着它们穿过一个不断演化的系统。未来，也许不属于那些抵抗趋势的人，而属于那些理解「深层文明动量如何涌现、放大，并弯折世界结构」的人。",
            }} />
          </p>
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-synth-500/25 bg-void-900/60 p-5">
            <p className="text-xs leading-relaxed text-ghost-500">
              <T v={{
                en: "An educational synthesis of complexity theory, network science, memetics, economics, psychology and the history of technology. Simulations are illustrative simplifications, not forecasts; figures are illustrative. It states open questions as open.",
                zh: "一份融合复杂性理论、网络科学、模因学、经济学、心理学与技术史的教育性综述。文中的模拟为示意性的简化，并非预测；数字仅作示意。它把悬而未决的问题，如实陈述为悬而未决。",
              }} />
            </p>
          </div>
          <div className="mx-auto mt-12 h-px w-40 rule-trend" />
          <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.4em] text-signal-400/70">
            Trend Engine · 趋势引擎 · Psyverse · 2026
          </p>
        </div>
      </section>

              <div id="psyverse-sovereign-funnel" className="mx-auto max-w-5xl px-4 md:px-8 py-8 border-t border-current/15 text-left">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70 mb-2">
            {lang === "zh" ? "主权架构 · 零抽成直结收银台" : "SOVEREIGN STACK · ZERO-FEE DIRECT CHECKOUT"}
          </div>
          <h3 className="text-lg md:text-2xl font-semibold mb-2">
            {lang === "zh" ? "别再让 12% 平台抽成吞噬你的现金流" : "Stop Losing $400+/mo on 12% Platform Fees"}
          </h3>
          <p className="text-xs md:text-sm opacity-80 max-w-3xl mb-4 leading-relaxed">
            {lang === "zh" ? "经过 29 天 180 轮实测 83 款在线工具，所以第 1 步是把收银台收归自有：83 个 MCP/x402 接口与 81 套自托管源码包（$59 立省 $1,680，单买 $1,739）加《现实主权》数字版（¥99 / $29），利润 100% 归你。" : "After 29 days testing 83 live x402 APIs, however, step 1 is owning checkout: 81 self-hosted kits ($59 vs $1,739 — save $1,680) + 180k-word Reality Sovereignty OS ($29), 0% platform cut."}
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-3">
            <a href="https://psyverse.fun/pay?src=trend-engine&sku=master" target="_blank" rel="noopener noreferrer" className="block rounded-xl p-4 border border-current/25 hover:opacity-90 transition-opacity">
              <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">{lang === "zh" ? "旗舰著作 · ¥99 / $29" : "FLAGSHIP TREATISE · $29 / ¥99"}</div>
              <div className="text-sm md:text-base font-semibold mt-1">{lang === "zh" ? "《现实主权》五卷本数字自贩机 →" : "Reality Sovereignty Digital Edition →"}</div>
            </a>
            <a href="https://sovereign-ai.psyverse.fun/?src=trend-engine" target="_blank" rel="noopener noreferrer" className="block rounded-xl p-4 border border-current/25 hover:opacity-90 transition-opacity">
              <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">{lang === "zh" ? "生产源码合辑 · $59 对比 $1,739" : "PRODUCTION BUNDLE · $59 VS $1,739"}</div>
              <div className="text-sm md:text-base font-semibold mt-1">{lang === "zh" ? "Sovereign AI Hub（83 工具 · 81 源码包）→" : "Sovereign AI Hub (83 Tools · 81 Kits) →"}</div>
            </a>
          </div>
          <div className="flex flex-wrap gap-5 font-mono text-xs opacity-75">
            <a href="https://psyverse.fun/pay?src=trend-engine&sku=sovereign-ai#arsenal" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{lang === "zh" ? "自贩机 81 件套 ($59) →" : "Unlock 81-Kit ($59) →"}</a>
            <a href="https://ai-for-money.psyverse.fun/?src=trend-engine" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{lang === "zh" ? "AI 搞钱实战配方库 ↗" : "AI for Money Playbooks ↗"}</a>
            <a href="https://psyverse.fun/payment?src=trend-engine" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{lang === "zh" ? "官方收款通道（微信 · 支付宝 · USDC · PayPal）↗" : "Official Settlement (WeChat · Alipay · USDC · PayPal) ↗"}</a>
          </div>
        </div>
<footer className="border-t border-signal-500/12 bg-void-950 px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <div className="display text-xl text-ghost-50">Trend Engine</div>
            <div className="zh mt-1 text-sm text-ghost-300">趋势引擎</div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ghost-500">
              <T v={{ en: "The nature of trends, evolutionary dynamics, collective behavior, and civilizational trajectories.", zh: "趋势的本质、演化动力学、集体行为与文明轨迹。" }} />
            </p>
          </div>
          <div>
            <div className="label-mono">Systems · 系统</div>
            <ul className="mt-4 space-y-1.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] text-ghost-500">
              {SECTIONS.slice(0, 6).map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="hover:text-signal-400">{s.num} · <T v={s.title} /></a></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label-mono">Companion archives</div>
            <ul className="mt-4 space-y-1.5 text-sm text-ghost-300">
              <li><a href="https://information-engine.psyverse.fun" className="hover:text-signal-300">Information Engine · 信息引擎</a></li>
              <li><a href="https://energy-engine.psyverse.fun" className="hover:text-signal-300">Energy Engine · 能量引擎</a></li>
              <li><a href="https://wealth-engine.psyverse.fun" className="hover:text-signal-300">Wealth Engine · 财富引擎</a></li>
              <li className="pt-3"><a href="https://psyverse.fun" className="text-synth-400 hover:text-signal-300">↩ All Psyverse archives</a></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-12 h-px max-w-7xl rule-trend" />
        <div className="mx-auto mt-6 flex max-w-7xl items-center justify-between text-[0.58rem] uppercase tracking-[0.3em] text-ghost-500">
          <div>© 2026 Gewenbo · Psyverse</div>
          <div>EN · 中文 · educational</div>
        </div>
      </footer>
    </main>
  );
}

export default function TrendEngine() {
  return (
    <LangProvider>
      <Body />
    </LangProvider>
  );
}
