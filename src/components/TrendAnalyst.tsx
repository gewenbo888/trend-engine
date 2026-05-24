"use client";

import { useState, useEffect, useRef } from "react";
import { T, useLang, t, Bi } from "./lang";
import { ANALYST_QUESTIONS, ANALYST_LENSES } from "./content";

// ── 5×5 bilingual analysis matrix ────────────────────────────────────────────
// Rows: questions 0–4  (organic/engineered | threshold | pressure | fad/cycle/paradigm | who benefits)
// Cols: lenses   0–4  (systems | memetics | economist | network | civilization)

type Cell = { en: string; zh: string };

const MATRIX: Cell[][] = [
  // Q0: "Is this trend organic or engineered?"
  [
    // Systems theorist
    {
      en: "Map the feedback topology first: organic trends show distributed, multi-source positive feedback with natural saturation points. Engineered trends reveal asymmetric loops — an external actor continuously injecting signal to prevent decay.",
      zh: "首先绘制反馈拓扑：有机趋势呈现出分布式、多源的正反馈，具有自然的饱和点。工程化趋势则暴露出不对称回路——一个外部行为者持续注入信号以阻止衰减。",
    },
    // Memetics researcher
    {
      en: "Examine the mutation signature: organic memes accumulate variation as they copy — each retelling drifts. Engineered ones show template fidelity, coordinated timing, and suspiciously identical phrasing across carriers.",
      zh: "审视变异特征：有机模因在复制时积累变异——每次转述都会漂移。被工程化的模因则显示出模板忠实度、协调的时机，以及各传播者之间可疑的措辞一致性。",
    },
    // Economist
    {
      en: "Follow the capital trail. Organic trends don't have a budget line; engineered ones do. Look for paid amplification, coordinated purchasing of attention inventory, and ROI framing in the origin documents.",
      zh: "追踪资本踪迹。有机趋势没有预算项；工程化趋势有。寻找付费放大、协调购买注意力库存，以及原始文件中的投资回报率框架。",
    },
    // Network scientist
    {
      en: "Compute the seed topology. Organic adoption propagates through the existing social graph with heterogeneous timing. Engineered trends show synchronized seeding across topologically distant hubs — a signature of artificial injection.",
      zh: "计算播种拓扑。有机采用通过既有社会图谱传播，时机具有异质性。工程化趋势则显示出跨拓扑距离枢纽的同步播种——这是人为注入的特征。",
    },
    // Civilization strategist
    {
      en: "Ask who holds the steering wheel and what direction it points. Organic trends shift culture stochastically; engineered ones concentrate agency in a small actor and bend the trajectory toward a predetermined destination.",
      zh: "追问谁掌握方向盘，它指向何方。有机趋势随机性地移动文化；工程化趋势则把能动性集中在少数行为者身上，并把轨迹弯向一个预定的目的地。",
    },
  ],

  // Q1: "Has it crossed the adoption threshold yet?"
  [
    // Systems theorist
    {
      en: "Look for the inflection point in the cumulative adoption curve — the moment the growth rate itself begins to grow. Below threshold, the loop is negative-dominant and the trend self-extinguishes. Above it, positive feedback takes over.",
      zh: "寻找累积采用曲线上的拐点——增长率本身开始增长的那个时刻。低于阈值，回路以负反馈为主，趋势自我熄灭。超过阈值，正反馈接管。",
    },
    // Memetics researcher
    {
      en: "Threshold is crossed when the meme begins producing more copies than it loses to forgetting and competing variants. Watch for the moment secondary carriers — people who weren't early adopters — start spontaneously reproducing it.",
      zh: "当模因开始产生的复制品多于它因遗忘和竞争变体而失去的，阈值便被越过了。关注那个时刻：次级传播者——并非早期采用者的人——开始自发复制它。",
    },
    // Economist
    {
      en: "The threshold appears in the price signal. Pre-threshold, early movers bear full risk premium. Post-threshold, the narrative is priced as consensus and capital pours in at compressed spreads — which itself accelerates adoption.",
      zh: "阈值体现在价格信号中。阈值前，早期行动者承担全部风险溢价。阈值后，叙事被定价为共识，资本以压缩利差涌入——这本身又加速了采用。",
    },
    // Network scientist
    {
      en: "Threshold is a property of the network, not the idea. Measure the effective reproduction number R across the actual graph. R > 1 means each carrier seeds more than one new node — the trend is now sub-critical no more.",
      zh: "阈值是网络的属性，而非观念的属性。测量实际图谱上的有效再生数 R。R > 1 意味着每个携带者播种超过一个新节点——趋势不再处于亚临界状态。",
    },
    // Civilization strategist
    {
      en: "Civilizational threshold is structural, not statistical. A trend has crossed it when it reorganizes an institution — when behavior and expectation have shifted enough that reverting becomes costlier than continuing.",
      zh: "文明级阈值是结构性的，而非统计性的。一种趋势越过它的标志，是它重组了一个机构——当行为与预期的转变已足够深，使得逆转比继续代价更高。",
    },
  ],

  // Q2: "What pressure is it actually solving?"
  [
    // Systems theorist
    {
      en: "A durable trend is a system finding a lower-energy configuration. The underlying pressure is always a mismatch — between capability and constraint, between desire and supply, between a new environment and an old adaptation.",
      zh: "一种持久的趋势，是系统寻找到更低能量配置的过程。底层压力始终是一种不匹配——能力与约束之间，欲望与供给之间，新环境与旧适应之间。",
    },
    // Memetics researcher
    {
      en: "Memes that persist solve a psychological pressure — an explanation gap, an identity need, a narrative absence. The trend is the population's answer to a question it didn't know it was asking, expressed in the most transmissible available form.",
      zh: "持续存在的模因解决心理压力——一个解释的缺口、一种身份需求、一个叙事的空缺。趋势是群体对一个自己不知道自己在问的问题的回答，以最易传播的可用形式表达出来。",
    },
    // Economist
    {
      en: "Identify the friction the trend is monetizing. Durable economic trends remove a cost or unlock a supply constraint. Fleeting ones exploit an information asymmetry or a manufactured desire that erodes once it is satisfied.",
      zh: "识别趋势正在货币化的摩擦。持久的经济趋势消除一种成本，或解锁一种供给约束。短暂的趋势则利用一种信息不对称，或一种被制造出的欲望——一旦被满足，它便消解。",
    },
    // Network scientist
    {
      en: "Structural holes generate pressure. A trend often fills a coordination gap — it provides the shared protocol that was missing between clusters that wanted to connect but had no common vocabulary or mechanism.",
      zh: "结构洞产生压力。一种趋势往往填补协调缺口——它提供了那个缺失的共享协议，让那些想要联结但没有共同词汇或机制的集群得以连接。",
    },
    // Civilization strategist
    {
      en: "At the civilizational scale, every lasting trend resolves a contradiction between the previous order's promises and its actual outputs. It is the system's attempt to square a debt it accumulated when it solved the last crisis.",
      zh: "在文明尺度上，每一种持久的趋势都化解了上一种秩序的承诺与其实际产出之间的矛盾。它是系统试图偿还在解决上一次危机时积累的债务。",
    },
  ],

  // Q3: "Is it a fad, a cycle, or a paradigm shift?"
  [
    // Systems theorist
    {
      en: "Distinguish by feedback depth: fads run on surface-level positive feedback with no structural lock-in, so they spike and collapse. Cycles are governed by negative feedback that inverts momentum. Paradigm shifts restructure the attractor landscape itself.",
      zh: "按反馈深度区分：狂热运行于表层正反馈，无结构性锁定，因此骤升骤降。周期受负反馈支配，反转动量。范式转移则重构吸引子格局本身。",
    },
    // Memetics researcher
    {
      en: "Fads are memes with high virality but low depth — memorable, fast-spreading, forgotten equally fast. Cycles mutate but preserve a deep structure that resurfaces. Paradigms colonize the meta-level: they change what counts as a valid meme.",
      zh: "狂热是具有高病毒性但低深度的模因——易记、传播迅速，也遗忘同样迅速。周期变异，但保留一种会重新浮现的深层结构。范式则殖民元层面：它们改变什么算作有效的模因。",
    },
    // Economist
    {
      en: "Ask what happens to the capital allocated when the trend peaks. Fad capital is destroyed. Cycle capital rotates to the counter-position. Paradigm capital compounds — it becomes the infrastructure on which the next round of economic activity runs.",
      zh: "追问在趋势见顶时，所配置的资本发生了什么。狂热的资本被摧毁。周期的资本旋转到反向头寸。范式的资本以复利增长——它成为下一轮经济活动赖以运行的基础设施。",
    },
    // Network scientist
    {
      en: "Measure rewiring. Fads don't change the graph. Cycles bend edge weights without restructuring topology. Paradigm shifts add entirely new node classes and bridge previously disconnected components — the graph itself is different afterwards.",
      zh: "测量重新接线。狂热不改变图结构。周期弯折边权重而不重构拓扑。范式转移则增加全新的节点类别，并连接此前断开的组件——之后的图本身就是不同的。",
    },
    // Civilization strategist
    {
      en: "The simplest test: does it change what questions get asked, or only the answers? Fads and cycles change answers. Paradigm shifts change the question set — they make some problems disappear and make new ones visible for the first time.",
      zh: "最简单的检验：它改变了被提出的问题，还是只改变了答案？狂热与周期改变答案。范式转移改变问题集合——它让一些问题消失，并让全新的问题第一次变得可见。",
    },
  ],

  // Q4: "Who benefits if it keeps spreading?"
  [
    // Systems theorist
    {
      en: "Identify which actors are in a positive-feedback relationship with the trend's growth. Their incentive to sustain it scales with its spread — making them structural supporters of the loop, regardless of stated intentions.",
      zh: "识别哪些行为者与趋势增长处于正反馈关系中。他们维持趋势的激励随其传播而放大——使他们成为这个回路的结构性支撑者，无论其声明的意图如何。",
    },
    // Memetics researcher
    {
      en: "A meme is authored or amplified by whoever it makes powerful. Trace the variant selection: which versions of this idea spread fastest, and do those versions systematically serve the same interests? Convergence of variation is a fingerprint.",
      zh: "一个模因由它使之强大的人撰写或放大。追溯变体选择：这个观念的哪些版本传播最快，这些版本是否系统性地服务于同一种利益？变异的收敛是一个指纹。",
    },
    // Economist
    {
      en: "The beneficiary map is the revenue model. Identify whose assets appreciate, whose margins expand, and whose market position strengthens as adoption widens. Sustained trends almost always have a concentrated winner who has an incentive to invest in their continuation.",
      zh: "受益者地图即商业模式。识别谁的资产升值、谁的利润率扩大、谁的市场地位随采用扩大而增强。持续的趋势几乎总有一个集中的赢家，他有激励投资于其延续。",
    },
    // Network scientist
    {
      en: "Power concentrates at the nodes that become unavoidable in the trend's routing. As the trend scales, identify which hubs become mandatory connectors — brokers who extract rent from every transaction the trend produces.",
      zh: "权力集中于那些在趋势路由中变得不可绕过的节点。随着趋势扩大规模，识别哪些枢纽成为强制性连接器——那些从趋势产生的每笔交易中提取租金的中间商。",
    },
    // Civilization strategist
    {
      en: "At civilizational scale, a trend's long-run beneficiary is whoever's values get encoded into the new infrastructure. The question is not who profits in the short cycle, but whose conception of the good becomes the default setting of the next order.",
      zh: "在文明尺度上，一种趋势的长期受益者，是其价值观被编码进新基础设施的人。问题不在于谁在短周期中获利，而在于谁的「善」的概念，成为下一种秩序的默认设置。",
    },
  ],
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function TrendAnalyst() {
  const { lang } = useLang();
  const [activeQ, setActiveQ] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const prevQRef = useRef(0);
  const analyzeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // trigger "ANALYZING…" flash when switching questions
  useEffect(() => {
    if (prevQRef.current !== activeQ) {
      prevQRef.current = activeQ;
      setAnalyzing(true);
      if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
      analyzeTimerRef.current = setTimeout(() => setAnalyzing(false), 820);
    }
    return () => {
      if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
    };
  }, [activeQ]);

  return (
    <div className="holo rounded-2xl p-5 space-y-5 grid-bg">
      {/* header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="label-mono signal-text">
            <T v={{ en: "Section 10 · AI Trend Analyst", zh: "第10节 · AI 趋势分析师" }} />
          </div>
          <div className="mt-1 text-sm font-semibold tracking-tight text-ghost-100">
            <T v={{ en: "Structural Reading Console", zh: "结构性解读控制台" }} />
          </div>
        </div>
        <div className="mono text-xs text-ghost-500 flex items-center gap-1">
          <span style={{ color: "#22e6d6" }}>▶</span>
          <T v={{ en: "5 lenses · 5 questions", zh: "5种视角 · 5个问题" }} />
        </div>
      </div>

      {/* question chips */}
      <div>
        <div className="label-mono text-ghost-500 mb-2">
          <T v={{ en: "Select a question", zh: "选择一个问题" }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {ANALYST_QUESTIONS.map((aq, qi) => (
            <button
              key={qi}
              onClick={() => setActiveQ(qi)}
              className={`px-3 py-1.5 rounded-lg text-xs transition text-left leading-snug ${
                activeQ === qi
                  ? "bg-signal-500/15 border border-signal-500/50 text-signal-200"
                  : "border border-ghost-500/20 text-ghost-500 hover:border-ghost-500/40 hover:text-ghost-300"
              }`}
            >
              <span className="mono text-ghost-500/50 mr-1">Q{qi + 1}</span>
              <T v={aq.q} />
            </button>
          ))}
        </div>
      </div>

      {/* active question display */}
      <div className="rounded-lg border border-signal-500/20 bg-signal-500/05 px-4 py-3">
        <div className="label-mono text-ghost-500 mb-1">
          <T v={{ en: "Active question", zh: "当前问题" }} />
          {analyzing && (
            <span className="ml-3 text-signal-400">
              ANALYZING<span className="caret">█</span>
            </span>
          )}
        </div>
        <div className="text-ghost-100 text-sm font-medium">
          <T v={ANALYST_QUESTIONS[activeQ].q} />
        </div>
      </div>

      {/* lens cards grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 transition-opacity duration-300 ${analyzing ? "opacity-30" : "opacity-100"}`}>
        {ANALYST_LENSES.map((lens, li) => {
          const cell = MATRIX[activeQ][li];
          return (
            <div
              key={lens.name.en}
              className="rounded-xl border p-4 space-y-2 transition-all"
              style={{
                borderColor: `${lens.accent}28`,
                background: `${lens.accent}07`,
              }}
            >
              {/* lens header */}
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lens.accent }} />
                <div className="text-xs font-semibold tracking-wide" style={{ color: lens.accent }}>
                  <T v={lens.name} />
                </div>
              </div>

              {/* lens method */}
              <div className="label-mono text-ghost-500/60 text-[0.58rem] leading-tight">
                <T v={lens.reads} />
              </div>

              {/* reading — the actual analysis */}
              <div className="text-ghost-300 text-xs leading-relaxed pt-1 border-t border-ghost-500/10">
                {cell[lang]}
              </div>
            </div>
          );
        })}
      </div>

      {/* status bar */}
      <div className="flex items-center justify-between border-t border-ghost-500/10 pt-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-signal-400 pulse-anim" />
          <span className="mono text-ghost-500 text-xs">
            <T v={{ en: "Model online", zh: "模型在线" }} />
          </span>
          <span className="caret text-signal-400 text-xs">█</span>
        </div>
        <span className="mono text-ghost-500/50 text-xs">
          Q{activeQ + 1}/5 · {ANALYST_LENSES.length}{lang === "zh" ? "个视角" : " lenses"} ·{" "}
          {lang === "zh" ? "结构性读取" : "structural read"}
        </span>
      </div>

      {/* caption */}
      <p className="text-ghost-500 text-xs leading-relaxed">
        <T v={{
          en: "The AI reads trends structurally — loops, variants, capital, topology, and the long arc — not hype.",
          zh: "AI 以结构性方式解读趋势——回路、变体、资本、拓扑结构，以及长弧——而非炒作。",
        }} />
      </p>
    </div>
  );
}
