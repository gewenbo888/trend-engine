import { Bi } from "./lang";

/* ============================================================
   THE TEN SYSTEMS
   ============================================================ */
export type Section = { num: string; id: string; title: Bi; sub: Bi; body: Bi };

export const SECTIONS: Section[] = [
  {
    num: "01", id: "origin",
    title: { en: "The Origin of Trends", zh: "趋势的起源" },
    sub: { en: "How collective patterns are born from imitation, selection and feedback", zh: "集体模式如何从模仿、选择与反馈中诞生" },
    body: {
      en: "A trend is what a population's choices look like when they stop being independent. The moment one agent copies another, decisions become correlated — and correlation, compounded across millions of agents, becomes a wave. The same machinery runs everywhere a thing can be copied: genes copy through reproduction, behaviors copy through social learning, ideas copy through speech and screens. In each case the recipe is identical — variation throws up alternatives, some pressure selects among them, and the winners are amplified by being imitated, which raises the odds they are imitated again. A trend is not a thing that exists; it is a feedback loop caught in the act of running. Understand the loop and the rest of this engine is commentary.",
      zh: "趋势，是当一个群体的选择不再彼此独立时所呈现的样子。当一个个体开始模仿另一个个体的那一刻，决策便相互关联——而这种关联，在千百万个体之间层层叠加，就成了一道浪。同一套机制，在任何可以被复制的东西上运行：基因经由繁殖而复制，行为经由社会学习而复制，观念经由言语与屏幕而复制。在每一种情形下，配方都完全相同——变异抛出种种备选，某种压力在其中加以选择，而胜出者因被模仿而被放大，这又抬高了它再次被模仿的概率。趋势不是一种存在之物；它是一个被逮个正着、正在运行的反馈回路。理解了这个回路，这台引擎余下的一切都不过是注脚。",
    },
  },
  {
    num: "02", id: "memetics",
    title: { en: "Memetics & Information Propagation", zh: "模因学与信息传播" },
    sub: { en: "Ideas, symbols and narratives spreading like epidemics", zh: "观念、符号与叙事像流行病一样扩散" },
    body: {
      en: "If genes are replicators carried by bodies, memes are replicators carried by minds — a tune, a slogan, a recipe, a god, a conspiracy. They spread by the same mathematics that governs disease: each carrier exposes some number of others, and whether the idea explodes or fizzles turns on a single threshold. Below it the idea dies out; above it, it sweeps the population. But unlike a virus, a meme is edited every time it is copied, so what spreads is rarely what began — narratives mutate toward whatever is more memorable, more emotional, more shareable, regardless of whether it is more true. Civilizations may be best understood as ecosystems of competing information structures, where the fittest belief is not the most accurate but the most transmissible.",
      zh: "如果说基因是由身体携带的复制者，那么模因便是由心智携带的复制者——一段旋律、一句口号、一份食谱、一位神、一桩阴谋论。它们以支配疾病的同一套数学扩散：每一个携带者都会暴露给若干他者，而一个观念究竟是爆发还是熄灭，取决于一道单一的阈值。在阈值之下，观念消亡；在阈值之上，它席卷整个群体。但与病毒不同，模因每被复制一次就被编辑一次，所以扩散开来的，很少是最初的那个——叙事朝着更易记、更动情、更易分享的方向变异，而无关它是否更真。文明，或许最好被理解为相互竞争的信息结构所组成的生态系统，在其中，最适者的信念并非最准确的，而是最易传播的。",
    },
  },
  {
    num: "03", id: "technology",
    title: { en: "Technology Waves & Civilization Shifts", zh: "技术浪潮与文明转变" },
    sub: { en: "When a trend rewrites the substrate that all other trends run on", zh: "当一种趋势改写了其余一切趋势赖以运行的底层" },
    body: {
      en: "Most trends ride on top of a society; a few rewrite the society itself. Agriculture, writing, the printing press, steam, electricity, the computer, the internet, and now artificial intelligence are general-purpose technologies — and each followed the same S-shaped life: a long, almost invisible incubation, then an explosive climb as adoption feeds on itself, then saturation as a new normal sets in. What makes them civilizational rather than merely popular is that they reorganize the fundamentals: who works and at what, how far a thought can travel and how fast, what a single person can coordinate, where power pools. A technology wave is trend amplification with the brakes removed — it does not just spread through the existing order, it manufactures the next one.",
      zh: "大多数趋势骑在一个社会之上；少数几种则改写社会本身。农业、文字、印刷术、蒸汽、电力、计算机、互联网，以及如今的人工智能，都是通用技术——而每一种都走过同样的 S 形生命：先是漫长而近乎不可见的孕育，然后是采用以自身为食的爆发式攀升，最后是新常态确立后的饱和。使它们成为文明级而非仅仅流行的，是它们重组了根本：谁在工作、做什么工作，一个念头能走多远、走多快，一个人能协调多少，权力又汇聚于何处。技术浪潮，是被卸掉了刹车的趋势放大——它不只是穿过既有秩序而扩散，它制造出下一种秩序。",
    },
  },
  {
    num: "04", id: "economic",
    title: { en: "Cycles, Bubbles & Market Psychology", zh: "周期、泡沫与市场心理" },
    sub: { en: "Collective belief priced in real time, and the feedback that overshoots", zh: "被实时定价的集体信念，以及那总会过冲的反馈" },
    body: {
      en: "Markets are the fastest trend-measuring instruments ever built: every price is a real-time vote on a story about the future. That makes them exquisitely vulnerable to the oldest social loop of all — I buy because you bought, you bought because they bought. When a genuinely good idea meets cheap money and a compelling narrative, belief feeds on price and price feeds on belief, and the result overshoots wildly past any sober value. Then the story cracks, the loop runs in reverse, and the crash is as social as the boom. From Dutch tulips to railway mania to the dot-com and crypto eras, the shape repeats because the wiring repeats: a hype cycle is human imitation, leveraged with capital and accelerated by the fear of being left behind.",
      zh: "市场是人类建造过的最快的趋势测量仪：每一个价格，都是对一个关于未来的故事的实时投票。这使它们极易受到那个最古老的社会回路所伤——我买，因为你买了；你买，因为他们买了。当一个真正不错的点子，遇上廉价的资金与一个引人入胜的叙事，信念便以价格为食，价格又以信念为食，结果便疯狂地过冲，远超任何清醒的价值。然后故事破裂，回路反向运行，崩盘与繁荣同样是一桩社会事件。从荷兰郁金香，到铁路狂热，再到互联网与加密的年代，形状一再重复，因为接线一再重复：炒作周期，是被资本加了杠杆、又被害怕掉队的恐惧所加速的、人类的模仿。",
    },
  },
  {
    num: "05", id: "culture",
    title: { en: "Culture, Status & Social Imitation", zh: "文化、地位与社会模仿" },
    sub: { en: "Why taste flows downhill, and why it never stops moving", zh: "为何品味向下流淌，又为何它永不停歇" },
    body: {
      en: "Beneath fashion, music, slang and taste runs a quieter engine: the human compulsion to read and signal status. We copy upward — toward the prestigious, the admired, the few — because imitation is a cheap shortcut to learning what is worth wanting. But this creates a paradox that guarantees perpetual motion: the moment a high-status marker is widely copied, it stops signaling status, and the elite must abandon it for something new. Taste therefore behaves like a wave that breaks and reforms forever — adopted at the top, diffused to the middle, discarded as it reaches the bottom. Whether humans are fundamentally trend-following organisms is not quite a metaphor: conformity is so deeply wired that we will deny the evidence of our own eyes to agree with a group.",
      zh: "在时尚、音乐、俚语与品味之下，运行着一台更安静的引擎：人类阅读并发出地位信号的强迫冲动。我们向上模仿——朝向有声望者、被仰慕者、少数者——因为模仿是一条廉价的捷径，让人学到什么才值得想要。但这制造出一个保证永动的悖论：一个高地位的标记一旦被广泛复制，就不再昭示地位，精英便必须抛弃它，转向某种新东西。于是品味的行为像一道永远破碎又重组的浪——在顶端被采用，向中层扩散，抵达底层时被丢弃。人类是否从根本上是一种追逐趋势的生物，这几乎不只是个比喻：从众，被刻进我们如此之深，以至于我们会否认自己亲眼所见，只为与一个群体保持一致。",
    },
  },
  {
    num: "06", id: "media",
    title: { en: "Media, Attention & Amplification", zh: "媒介、注意力与放大" },
    sub: { en: "Attention as the scarce energy that every trend must capture", zh: "注意力——每一种趋势都必须捕获的稀缺能量" },
    body: {
      en: "Every trend is, in the end, a competition for the same scarce resource: attention. And the channels through which attention flows have been rebuilt three times in a century — from broadcast (one voice to millions) to social (millions of voices to each other) to algorithmic (a machine deciding, per person, what to amplify). The recommendation engine is the single most powerful trend-shaping device ever deployed, because it closes the loop in milliseconds: it measures what holds you, then gives you more of it, then measures again. This optimizes ruthlessly for engagement, and the features that engage — novelty, outrage, tribal conflict, the sublime — are not the features that inform. Attention has become civilization's new energy system, and whoever controls its routing controls which trends get to live.",
      zh: "每一种趋势，归根结底，都是对同一种稀缺资源的争夺：注意力。而注意力赖以流动的渠道，在一个世纪里被重建了三次——从广播（一个声音传向千百万人），到社交（千百万个声音彼此传递），再到算法（一台机器，逐人决定该放大什么）。推荐引擎，是有史以来部署过的、最强大的趋势塑造装置，因为它在毫秒间闭合了回路：它测量什么留住了你，然后给你更多，然后再测量。这无情地为「参与度」而优化，而那些能勾住人的特征——新奇、愤怒、部落式的冲突、崇高——并不是那些能告知人的特征。注意力，已成为文明的新能量系统，而谁掌控了它的路由，谁就掌控了哪些趋势得以存活。",
    },
  },
  {
    num: "07", id: "political",
    title: { en: "Political & Ideological Momentum", zh: "政治与意识形态的动量" },
    sub: { en: "How belief systems rise, swing, and exhaust themselves at the scale of nations", zh: "信念体系如何在国族尺度上崛起、摆荡，并耗尽自身" },
    body: {
      en: "The slowest and heaviest trends are political. Ideologies — nationalism, liberalism, socialism, theocracy, technocracy — spread through the same imitation and contagion that move fashions, but with enormous inertia and stakes, and so they swing rather than flicker. History rhymes because the underlying dynamic is a pendulum: every order solves the problems of the last by creating its own, which the next movement promises to fix. Centralization breeds a hunger for autonomy; the chaos of decentralization breeds a hunger for order; openness invites a backlash toward identity; stagnation invites a hunger for disruption. What looks like the permanent triumph of an idea is usually the top of a swing — and the larger the system, the longer the period and the more violent the eventual reversal.",
      zh: "最慢、最沉重的趋势是政治性的。意识形态——民族主义、自由主义、社会主义、神权、技术官僚制——经由推动时尚的同一种模仿与传染而扩散，但带着巨大的惯性与赌注，因此它们是摆荡，而非闪烁。历史之所以押韵，是因为底层的动力学是一座钟摆：每一种秩序都通过制造自己的问题，来解决上一种秩序的问题，而下一场运动则承诺去修复它。中央集权孕育出对自治的渴望；去中心化的混乱孕育出对秩序的渴望；开放招致一场转向身份认同的反扑；停滞招致一种对颠覆的饥渴。看起来像是某个观念永久胜利的东西，通常不过是一次摆荡的顶点——而系统越大，周期越长，最终的反转也越剧烈。",
    },
  },
  {
    num: "08", id: "ai",
    title: { en: "AI, Prediction & Engineered Trends", zh: "AI、预测与被工程化的趋势" },
    sub: { en: "When the system that watches trends begins to author them", zh: "当那个观测趋势的系统，开始撰写趋势" },
    body: {
      en: "For all of history, trends were emergent — no one designed them, they happened to populations. Artificial intelligence is quietly ending that era. The same models that forecast a trend can be turned around to manufacture one: a recommendation system does not merely predict what will spread, it decides, and in deciding, creates. As generative models flood the channels with synthetic culture — images, voices, articles, personalities that never existed — the line between an organic groundswell and an engineered campaign dissolves. We are entering a regime where trends are increasingly authored rather than discovered, where a feedback loop can be designed, seeded, and steered, and where the scarce skill is no longer predicting the wave but recognizing whether anyone is riding it or it was built to carry you somewhere.",
      zh: "纵观全部历史，趋势都是涌现的——无人设计它们，它们只是发生在群体身上。人工智能正悄悄终结那个时代。同样能预测一种趋势的模型，反过来就能用于制造一种趋势：推荐系统并不只是预测什么会扩散，它在做决定，而在做决定之时，它在创造。当生成式模型以合成文化淹没各个渠道——从未存在过的图像、声音、文章、人格——有机的民意浪潮与被工程化的造势之间的界线，便溶解了。我们正进入一个新格局，在其中，趋势越来越多地是被撰写、而非被发现的；一个反馈回路可以被设计、被播种、被操控；而那门稀缺的本领，不再是预测浪潮，而是辨认出究竟有没有人在冲浪，抑或这道浪本就是被造出来，要把你载往某处的。",
    },
  },
  {
    num: "09", id: "trajectories",
    title: { en: "Civilization Trajectories", zh: "文明轨迹" },
    sub: { en: "Where the accelerating trends might be carrying us", zh: "这些加速的趋势，可能正把我们载往何处" },
    body: {
      en: "Zoom out far enough and individual trends blur into a trajectory — a direction the whole system is drifting, set by which trends compound and which cancel. The deep signals are unmistakable and accelerating: more energy commanded, more information stored and moved, more of the planet woven into a single feedback system, more cognition manufactured rather than born. Project them and the branch points sharpen: a planetary coordination layer or a fragmentation into walled networks; digital economies that route value like packets; post-scarcity for some goods beside engineered scarcity for others; virtual societies as real as physical ones; perhaps a planetary-scale cognition no single mind can see whole. None of these is fated. A trajectory is just the current sum of the trends — and trends, by their nature, can be bent.",
      zh: "把镜头拉得足够远，一个个趋势便模糊成一条轨迹——整个系统正在漂移的方向，由哪些趋势叠加、哪些相消所设定。那些深层信号清晰可辨，且正在加速：被调遣的能量更多，被储存与搬运的信息更多，行星被编织进单一反馈系统的部分更多，被制造而非天生的认知更多。把它们向前延伸，分岔点便愈发尖锐：一个行星级的协调层，抑或碎裂成一座座有围墙的网络；像路由数据包那样路由价值的数字经济；某些物品的后稀缺，与另一些物品被工程化的稀缺并存；与物理社会同样真实的虚拟社会；或许，还有一个没有任何单一心智能看其全貌的、行星尺度的认知。这些都不是注定的。一条轨迹，不过是当下诸趋势的总和——而趋势，就其本性而言，是可以被弯折的。",
    },
  },
  {
    num: "10", id: "unified",
    title: { en: "The Unified Trend Model", zh: "统一趋势模型" },
    sub: { en: "One framework beneath biology, markets, networks and minds", zh: "生物、市场、网络与心智之下的同一个框架" },
    body: {
      en: "Strip every example down and the same skeleton remains. A trend, anywhere, is a replicator caught in a feedback loop: something is copied, copies are selected by some pressure, selected copies are amplified, and amplification reshapes the field that decides the next round. Complexity theory supplies the loop, information theory the copying, psychology the imitation, economics the selection, network science the topology, memetics the variants, and AI the new authorship. Stack them and a single claim falls out: a trend is a directional flow of adaptation through an evolving system that can carry information forward in time. The fashions and the paradigm shifts differ not in kind but in depth, speed, and reach — different settings of one engine. The remaining question is whether that engine, running in conscious systems, is the very mechanism by which civilizations think.",
      zh: "把每一个例子都剥到底，剩下的是同一副骨架。任何地方的趋势，都是一个被困在反馈回路里的复制者：某物被复制，复制品被某种压力选择，被选中的复制品被放大，而放大又重塑了那个决定下一轮的场域。复杂性理论提供了回路，信息理论提供了复制，心理学提供了模仿，经济学提供了选择，网络科学提供了拓扑，模因学提供了变体，而 AI 提供了新的作者身份。把它们叠起来，一个单一的论断便掉落出来：趋势，是适应性穿过一个能把信息向时间前方携带的演化系统时，所形成的一道有方向的流。时尚与范式转移，差别不在种类，而在深度、速度与触及范围——同一台引擎的不同设定。余下的问题是：那台引擎，当它在有意识的系统中运行时，是否正是文明用以思考的那个机制本身。",
    },
  },
];

/* ============================================================
   SECTION 1 — DIFFUSION LAB (Bass / S-curve)
   ============================================================ */
// the five mechanisms by which a copy becomes a trend
export type Mechanism = { key: string; name: Bi; gloss: Bi; accent: string };
export const TREND_MECHANISMS: Mechanism[] = [
  { key: "imit", name: { en: "Imitation", zh: "模仿" }, gloss: { en: "The base move — copy what others do, because it is cheaper than figuring it out yourself.", zh: "最基本的动作——复制他人所为，因为这比自己想明白要便宜。" }, accent: "#22e6d6" },
  { key: "adapt", name: { en: "Adaptation", zh: "适应" }, gloss: { en: "Each copy is edited a little to fit local conditions; the trend mutates as it travels.", zh: "每一份复制品都被稍稍改写以适配本地条件；趋势在旅行途中不断变异。" }, accent: "#5cf2e6" },
  { key: "select", name: { en: "Selection", zh: "选择" }, gloss: { en: "Some variants spread better than others — a pressure quietly culls the field.", zh: "有些变体比另一些扩散得更好——一种压力悄悄地淘汰着竞技场。" }, accent: "#ff4d8d" },
  { key: "network", name: { en: "Network effects", zh: "网络效应" }, gloss: { en: "Each new adopter raises the value (or pressure) to adopt for everyone still outside.", zh: "每一个新的采用者，都为所有仍在场外者抬高了采用的价值（或压力）。" }, accent: "#ffb627" },
  { key: "learn", name: { en: "Social learning", zh: "社会学习" }, gloss: { en: "We weight evidence by who holds it — the prestigious and the many both pull hardest.", zh: "我们按持有者来为证据加权——有声望者与多数者，都拉得最用力。" }, accent: "#8b6dff" },
];

// Rogers' adoption curve — the population a trend must cross
export type AdoptionStage = { name: Bi; pct: number; gloss: Bi; accent: string };
export const ADOPTION_STAGES: AdoptionStage[] = [
  { name: { en: "Innovators", zh: "创新者" }, pct: 2.5, gloss: { en: "Risk-seekers who try the unproven for its own sake.", zh: "为冒险本身而尝试未经验证之物的人。" }, accent: "#8b6dff" },
  { name: { en: "Early adopters", zh: "早期采用者" }, pct: 13.5, gloss: { en: "Opinion leaders whose endorsement makes a thing safe to copy.", zh: "意见领袖，他们的背书让一样东西变得可以安心复制。" }, accent: "#22e6d6" },
  { name: { en: "Early majority", zh: "早期大众" }, pct: 34, gloss: { en: "The pragmatic middle — they adopt once the risk is gone.", zh: "务实的中段——风险消失后他们才采用。" }, accent: "#5cf2e6" },
  { name: { en: "Late majority", zh: "后期大众" }, pct: 34, gloss: { en: "Skeptics who join only when not joining becomes costly.", zh: "怀疑者，唯有当「不加入」变得有代价时才加入。" }, accent: "#ffb627" },
  { name: { en: "Laggards", zh: "落后者" }, pct: 16, gloss: { en: "The last holdouts, adopting only under saturation or compulsion.", zh: "最后的坚守者，唯有在饱和或被迫之下才采用。" }, accent: "#ff4d8d" },
];

// the same loop seen in four domains
export type Domain = { name: Bi; line: Bi; accent: string };
export const DIFFUSION_DOMAINS: Domain[] = [
  { name: { en: "Biology", zh: "生物" }, line: { en: "A favorable gene spreads through a gene pool by differential reproduction — the original S-curve.", zh: "一个有利基因经由差异化繁殖在基因库中扩散——最初的那条 S 曲线。" }, accent: "#22e6d6" },
  { name: { en: "Animal groups", zh: "动物群体" }, line: { en: "A new foraging trick or birdsong dialect spreads by observation, with no genes involved.", zh: "一种新的觅食窍门或鸟鸣方言经由观察而扩散，全程不涉及基因。" }, accent: "#5cf2e6" },
  { name: { en: "Human societies", zh: "人类社会" }, line: { en: "Language, tools, customs and beliefs ratchet up through cumulative cultural learning.", zh: "语言、工具、习俗与信念，经由累积性的文化学习而层层抬升。" }, accent: "#ff4d8d" },
  { name: { en: "Digital networks", zh: "数字网络" }, line: { en: "A meme crosses a planet in hours; the loop now runs at the speed of the feed.", zh: "一个模因在数小时内跨越行星；回路如今以信息流的速度运行。" }, accent: "#ffb627" },
];

/* ============================================================
   SECTION 2 — MEMETICS / CONTAGION NETWORK
   ============================================================ */
export type PropMode = { name: Bi; gloss: Bi; accent: string };
export const PROPAGATION_MODES: PropMode[] = [
  { name: { en: "Viral diffusion", zh: "病毒式扩散" }, gloss: { en: "Person-to-person spread where each carrier infects a few more — growth set by the reproduction number R.", zh: "人传人的扩散，每个携带者再感染若干人——增长由再生数 R 决定。" }, accent: "#ff4d8d" },
  { name: { en: "Information cascade", zh: "信息级联" }, gloss: { en: "People copy the choices of those before them, so a few early moves can stampede the rest.", zh: "人们复制前人的选择，于是少数早期动作就能让其余人群踩踏式跟进。" }, accent: "#ffb627" },
  { name: { en: "Narrative competition", zh: "叙事竞争" }, gloss: { en: "Rival stories fight for the same minds; the more transmissible one wins, not the truer.", zh: "对立的故事争夺同一批心智；胜出的是更易传播者，而非更真者。" }, accent: "#22e6d6" },
  { name: { en: "Memetic evolution", zh: "模因演化" }, gloss: { en: "Each retelling mutates the meme; selection favors whatever is stickier, simpler, more shareable.", zh: "每一次转述都使模因变异；选择偏爱更黏、更简、更易分享者。" }, accent: "#8b6dff" },
];

// illustrative spread intensity (R0-like) for the network sim's presets
export type ContagionEx = { name: Bi; r0: number; gloss: Bi };
export const CONTAGION_EXAMPLES: ContagionEx[] = [
  { name: { en: "A niche idea", zh: "一个小众观念" }, r0: 0.8, gloss: { en: "Below threshold — it dies out before crossing the room.", zh: "低于阈值——它还没穿过房间就熄灭了。" } },
  { name: { en: "A catchy slogan", zh: "一句朗朗上口的口号" }, r0: 1.6, gloss: { en: "Just above threshold — slow burn, then a steady climb.", zh: "刚过阈值——慢热，然后稳步攀升。" } },
  { name: { en: "A viral meme", zh: "一个爆款模因" }, r0: 3.5, gloss: { en: "Well above threshold — explosive, saturates fast, burns out.", zh: "远超阈值——爆发式，迅速饱和，旋即烧尽。" } },
  { name: { en: "A founding religion", zh: "一种立教信仰" }, r0: 2.2, gloss: { en: "Moderate R but immune to forgetting — it compounds for centuries.", zh: "R 中等，却对遗忘免疫——它复利累积达数百年。" } },
];

/* ============================================================
   SECTION 3 — TECHNOLOGY WAVES
   ============================================================ */
export type TechWave = { key: string; year: Bi; start: number; name: Bi; reorg: Bi; accent: string };
export const TECH_WAVES: TechWave[] = [
  { key: "agri", year: { en: "~10,000 BCE", zh: "约公元前1万年" }, start: -10000, name: { en: "Agriculture", zh: "农业" }, reorg: { en: "Settles nomads, invents surplus, property, cities and the state.", zh: "让游牧者定居，发明了剩余、财产、城市与国家。" }, accent: "#22e6d6" },
  { key: "metal", year: { en: "~3300 BCE", zh: "约公元前3300年" }, start: -3300, name: { en: "Metallurgy", zh: "冶金" }, reorg: { en: "Bronze then iron remake tools, weapons, and the balance of power.", zh: "先青铜后铁，重塑了工具、武器与权力的天平。" }, accent: "#5cf2e6" },
  { key: "print", year: { en: "1440", zh: "1440年" }, start: 1440, name: { en: "Printing press", zh: "印刷术" }, reorg: { en: "Cheap copies of ideas — literacy, science, reformation, the public.", zh: "观念的廉价复制——识字、科学、宗教改革，与「公众」。" }, accent: "#ff4d8d" },
  { key: "steam", year: { en: "1712", zh: "1712年" }, start: 1712, name: { en: "Steam engine", zh: "蒸汽机" }, reorg: { en: "Unchains power from muscle and place; factories, railways, industry.", zh: "把动力从肌肉与地点中解放；工厂、铁路、工业。" }, accent: "#ffb627" },
  { key: "elec", year: { en: "1882", zh: "1882年" }, start: 1882, name: { en: "Electricity", zh: "电力" }, reorg: { en: "Power and light on tap, instantly, anywhere — the lit modern world.", zh: "随时随地、瞬时可取的动力与光明——被点亮的现代世界。" }, accent: "#8b6dff" },
  { key: "compute", year: { en: "1946", zh: "1946年" }, start: 1946, name: { en: "Computing", zh: "计算" }, reorg: { en: "Logic becomes a machine; information itself becomes manipulable.", zh: "逻辑成为机器；信息本身变得可被操纵。" }, accent: "#22e6d6" },
  { key: "net", year: { en: "1991", zh: "1991年" }, start: 1991, name: { en: "Internet", zh: "互联网" }, reorg: { en: "Every node connected; distance and copying cost fall to near zero.", zh: "每个节点相连；距离与复制成本跌至近乎为零。" }, accent: "#ff4d8d" },
  { key: "ai", year: { en: "2022 →", zh: "2022年 →" }, start: 2022, name: { en: "Artificial intelligence", zh: "人工智能" }, reorg: { en: "Cognition itself becomes a manufactured, scalable industrial product.", zh: "认知本身，成为一种可被制造、可被规模化的工业产品。" }, accent: "#ffb627" },
];

/* ============================================================
   SECTION 4 — HYPE CYCLE + BUBBLES
   ============================================================ */
export type HypePhase = { name: Bi; gloss: Bi; accent: string };
export const HYPE_PHASES: HypePhase[] = [
  { name: { en: "Trigger", zh: "触发" }, gloss: { en: "A breakthrough or a demo lights the fuse; the story begins to spread.", zh: "一项突破或一次演示点燃了引线；故事开始扩散。" }, accent: "#22e6d6" },
  { name: { en: "Peak of inflated expectations", zh: "期望膨胀的顶峰" }, gloss: { en: "Hype outruns reality; everyone is certain, capital floods in, prices overshoot.", zh: "炒作跑赢现实；人人笃定，资本涌入，价格过冲。" }, accent: "#ff4d8d" },
  { name: { en: "Trough of disillusionment", zh: "幻灭的低谷" }, gloss: { en: "The technology fails to instantly deliver; the story cracks, the crowd flees.", zh: "技术未能即刻兑现；故事破裂，人群逃散。" }, accent: "#8b6dff" },
  { name: { en: "Slope of enlightenment", zh: "启蒙的爬坡" }, gloss: { en: "Survivors quietly find real uses; understanding replaces excitement.", zh: "幸存者悄然找到真实用途；理解取代了兴奋。" }, accent: "#ffb627" },
  { name: { en: "Plateau of productivity", zh: "生产力的高原" }, gloss: { en: "It becomes ordinary infrastructure — invisible because it finally works.", zh: "它成为寻常的基础设施——因为终于奏效而隐于无形。" }, accent: "#5cf2e6" },
];

export type Bubble = { name: Bi; era: Bi; peak: Bi; gloss: Bi };
export const BUBBLES: Bubble[] = [
  { name: { en: "Tulip mania", zh: "郁金香狂热" }, era: { en: "1637", zh: "1637年" }, peak: { en: "a bulb = a house", zh: "一颗球茎=一栋房" }, gloss: { en: "The archetype: a single tulip bulb traded for the price of a canal house, then collapsed in weeks.", zh: "原型：一颗郁金香球茎卖到一栋运河别墅的价钱，然后在数周内崩塌。" } },
  { name: { en: "South Sea Bubble", zh: "南海泡沫" }, era: { en: "1720", zh: "1720年" }, peak: { en: "×8 in months", zh: "数月涨8倍" }, gloss: { en: "A trading-monopoly story inflated the stock eightfold; Newton lost a fortune buying back in at the top.", zh: "一个贸易垄断的故事把股价吹高八倍；牛顿在顶部追回时损失惨重。" } },
  { name: { en: "Railway mania", zh: "铁路狂热" }, era: { en: "1840s", zh: "1840年代" }, peak: { en: "real tech, bad timing", zh: "真技术，错时机" }, gloss: { en: "The technology was genuinely revolutionary — and still the financing overshot and crashed.", zh: "技术确实是革命性的——而融资仍然过冲并崩盘。" } },
  { name: { en: "Dot-com bubble", zh: "互联网泡沫" }, era: { en: "1995–2000", zh: "1995–2000年" }, peak: { en: "Nasdaq ×5", zh: "纳指涨5倍" }, gloss: { en: "The internet was real; the valuations were not. The web survived, the prices did not.", zh: "互联网是真的；估值不是。网络活了下来，价格没有。" } },
  { name: { en: "Crypto cycles", zh: "加密周期" }, era: { en: "2017 · 2021", zh: "2017 · 2021年" }, peak: { en: "boom–bust ×N", zh: "暴涨暴跌×N" }, gloss: { en: "A new asset class running the oldest loop, now at internet speed and global scale.", zh: "一种新资产类别在跑最古老的回路，如今以互联网的速度与全球的规模。" } },
];

/* ============================================================
   SECTION 5 — STATUS CASCADE / FASHION CYCLE
   ============================================================ */
export type StatusMech = { name: Bi; gloss: Bi; accent: string };
export const STATUS_MECHANISMS: StatusMech[] = [
  { name: { en: "Prestige imitation", zh: "声望模仿" }, gloss: { en: "We copy the admired as a shortcut to whatever made them admired.", zh: "我们模仿被仰慕者，把这当作通往「使他们被仰慕之物」的捷径。" }, accent: "#ffb627" },
  { name: { en: "Status signaling", zh: "地位信号" }, gloss: { en: "Consumption broadcasts rank; the costlier the signal, the harder it is to fake.", zh: "消费昭示等级；信号越昂贵，就越难伪造。" }, accent: "#ff4d8d" },
  { name: { en: "Conspicuous scarcity", zh: "炫耀性稀缺" }, gloss: { en: "A marker is valuable only while rare; mass adoption destroys the very thing it signaled.", zh: "一个标记唯有稀有时才有价值；大众化恰恰摧毁了它所昭示之物。" }, accent: "#22e6d6" },
  { name: { en: "Belonging & identity", zh: "归属与身份" }, gloss: { en: "We adopt to join a tribe and to become a self; taste is a passport and a mirror.", zh: "我们采用，为了加入一个部落，也为了成为一个自我；品味既是护照，也是镜子。" }, accent: "#8b6dff" },
];

export type FashionPhase = { phase: Bi; gloss: Bi };
export const FASHION_PHASES: FashionPhase[] = [
  { phase: { en: "Introduction", zh: "引入" }, gloss: { en: "A marker appears among innovators and the avant-garde.", zh: "一个标记在创新者与先锋中出现。" } },
  { phase: { en: "Rise", zh: "上升" }, gloss: { en: "Adopted by the prestigious; the wider world starts to notice.", zh: "被有声望者采用；更广的世界开始注意。" } },
  { phase: { en: "Peak", zh: "顶峰" }, gloss: { en: "Mass adoption — the marker is everywhere and at maximum visibility.", zh: "大众采用——标记无处不在，能见度达到最高。" } },
  { phase: { en: "Decline", zh: "衰退" }, gloss: { en: "Ubiquity kills the signal; the elite have already moved on.", zh: "无处不在杀死了信号；精英早已转向别处。" } },
  { phase: { en: "Obsolescence", zh: "过时" }, gloss: { en: "It becomes dated, then — decades later — a candidate for revival.", zh: "它变得过时，然后——数十年后——成为复古的候选。" } },
];

/* ============================================================
   SECTION 6 — ATTENTION / MEDIA
   ============================================================ */
export type AttentionMech = { name: Bi; gloss: Bi; accent: string };
export const ATTENTION_MECHANISMS: AttentionMech[] = [
  { name: { en: "Virality", zh: "病毒性" }, gloss: { en: "Content engineered for sharing — each view manufactures the next.", zh: "为分享而被设计的内容——每一次观看都制造下一次。" }, accent: "#ff4d8d" },
  { name: { en: "Outrage amplification", zh: "愤怒放大" }, gloss: { en: "Anger spreads faster than joy; the feed learns this and feeds it back.", zh: "愤怒比喜悦扩散得更快；信息流学会了这点，并把它喂回来。" }, accent: "#ffb627" },
  { name: { en: "Engagement loops", zh: "参与回路" }, gloss: { en: "Variable rewards and infinite scroll keep the eyes on the surface.", zh: "可变奖励与无限滚动，把眼睛留在表面。" }, accent: "#22e6d6" },
  { name: { en: "Attention markets", zh: "注意力市场" }, gloss: { en: "Every platform auctions your gaze; trends are what the auction selects for.", zh: "每个平台都在拍卖你的目光；趋势，就是这场拍卖所筛选出的东西。" }, accent: "#8b6dff" },
];

export type MediaEra = { name: Bi; year: Bi; note: Bi; accent: string };
export const MEDIA_ERAS: MediaEra[] = [
  { name: { en: "Oral", zh: "口传" }, year: { en: "prehistory", zh: "史前" }, note: { en: "Trends travel at the speed of footsteps and memory.", zh: "趋势以脚步与记忆的速度旅行。" }, accent: "#8b6dff" },
  { name: { en: "Print", zh: "印刷" }, year: { en: "1440 →", zh: "1440年 →" }, note: { en: "Identical copies; an idea can outlive and out-travel its author.", zh: "完全相同的复制品；一个观念能比它的作者活得更久、走得更远。" }, accent: "#22e6d6" },
  { name: { en: "Broadcast", zh: "广播" }, year: { en: "1920 →", zh: "1920年 →" }, note: { en: "One voice to millions; mass culture and the synchronized nation.", zh: "一个声音传向千百万人；大众文化与同步化的国族。" }, accent: "#5cf2e6" },
  { name: { en: "Social", zh: "社交" }, year: { en: "2004 →", zh: "2004年 →" }, note: { en: "Millions of voices to each other; everyone a potential broadcaster.", zh: "千百万声音彼此传递；人人都是潜在的广播者。" }, accent: "#ffb627" },
  { name: { en: "Algorithmic", zh: "算法" }, year: { en: "2012 →", zh: "2012年 →" }, note: { en: "A machine decides, per person, what to amplify — the loop closes.", zh: "一台机器逐人决定放大什么——回路就此闭合。" }, accent: "#ff4d8d" },
  { name: { en: "Generative", zh: "生成式" }, year: { en: "2022 →", zh: "2022年 →" }, note: { en: "The content itself is synthetic; supply of culture becomes infinite.", zh: "内容本身是合成的；文化的供给变得无限。" }, accent: "#8b6dff" },
];

/* ============================================================
   SECTION 7 — IDEOLOGICAL PENDULUMS
   ============================================================ */
export type Pole = { a: Bi; b: Bi; gloss: Bi; accent: string };
export const IDEOLOGY_POLES: Pole[] = [
  { a: { en: "Centralization", zh: "中央集权" }, b: { en: "Decentralization", zh: "去中心化" }, gloss: { en: "Order and scale vs autonomy and resilience — the swing never settles.", zh: "秩序与规模，对阵自治与韧性——这摆荡从不停歇。" }, accent: "#22e6d6" },
  { a: { en: "Nationalism", zh: "民族主义" }, b: { en: "Globalization", zh: "全球化" }, gloss: { en: "Belonging and borders vs openness and exchange.", zh: "归属与边界，对阵开放与交换。" }, accent: "#ff4d8d" },
  { a: { en: "Tradition", zh: "传统" }, b: { en: "Progress", zh: "进步" }, gloss: { en: "The wisdom of the past vs the promise of the future.", zh: "过往的智慧，对阵未来的允诺。" }, accent: "#ffb627" },
  { a: { en: "Collective", zh: "集体" }, b: { en: "Individual", zh: "个人" }, gloss: { en: "The good of the group vs the freedom of the person.", zh: "群体之善，对阵个人之自由。" }, accent: "#8b6dff" },
];

/* ============================================================
   SECTION 8 — AI PREDICTION
   ============================================================ */
export type PredConcept = { name: Bi; gloss: Bi; accent: string };
export const PREDICTION_CONCEPTS: PredConcept[] = [
  { name: { en: "Forecasting", zh: "预测" }, gloss: { en: "Models read weak early signals to estimate which trend will cross threshold.", zh: "模型读取微弱的早期信号，估计哪种趋势将越过阈值。" }, accent: "#22e6d6" },
  { name: { en: "Recommendation", zh: "推荐" }, gloss: { en: "The system that predicts what you'll want is also the one that decides what you'll see.", zh: "那个预测你会想要什么的系统，也正是那个决定你会看到什么的系统。" }, accent: "#ff4d8d" },
  { name: { en: "Personalization", zh: "个性化" }, gloss: { en: "One mass trend fractures into a billion private micro-trends, each a feed of one.", zh: "一个大众趋势碎裂成十亿个私人的微趋势，每一个都是「一人份」的信息流。" }, accent: "#ffb627" },
  { name: { en: "Synthetic culture", zh: "合成文化" }, gloss: { en: "Generative models manufacture the artifacts a trend is made of — at zero marginal cost.", zh: "生成式模型制造出构成趋势的那些产物——边际成本为零。" }, accent: "#8b6dff" },
];

export type Versus = { label: Bi; organic: Bi; engineered: Bi };
export const ORGANIC_VS_ENGINEERED: Versus[] = [
  { label: { en: "Origin", zh: "起源" }, organic: { en: "Emerges from a population, unplanned.", zh: "从群体中涌现，无人计划。" }, engineered: { en: "Designed, seeded, and triggered on purpose.", zh: "被有意地设计、播种与触发。" } },
  { label: { en: "Pacing", zh: "节奏" }, organic: { en: "Set by real social contagion and friction.", zh: "由真实的社会传染与摩擦设定。" }, engineered: { en: "Accelerated by paid amplification and bots.", zh: "被付费放大与机器人所加速。" } },
  { label: { en: "Steering", zh: "操控" }, organic: { en: "No one is at the wheel; direction is emergent.", zh: "无人掌舵；方向是涌现的。" }, engineered: { en: "Steered in real time toward a goal.", zh: "被实时操控，朝向一个目标。" } },
];

/* ============================================================
   SECTION 9 — FUTURE TRAJECTORIES
   ============================================================ */
export type Future = { name: Bi; horizon: Bi; desc: Bi; accent: string };
export const FUTURES: Future[] = [
  { name: { en: "AI civilizations", zh: "AI 文明" }, horizon: { en: "synthetic actors", zh: "合成行动者" }, desc: { en: "Autonomous agents that originate, spread and consume their own trends, faster than humans can track.", zh: "自主智能体，发起、扩散并消费它们自己的趋势，快到人类无法追踪。" }, accent: "#8b6dff" },
  { name: { en: "Planetary coordination", zh: "行星级协调" }, horizon: { en: "one feedback system", zh: "单一反馈系统" }, desc: { en: "A global layer that senses and steers shared trends — climate, finance, disease — as one organism.", zh: "一个全球层，把气候、金融、疫病等共享趋势作为一个有机体来感知并操控。" }, accent: "#22e6d6" },
  { name: { en: "Digital economies", zh: "数字经济" }, horizon: { en: "value as packets", zh: "价值即数据包" }, desc: { en: "Programmable money and assets that route value the way the internet routes information.", zh: "可编程的货币与资产，像互联网路由信息那样路由价值。" }, accent: "#ffb627" },
  { name: { en: "Post-scarcity", zh: "后稀缺" }, horizon: { en: "abundance + design", zh: "丰裕+设计" }, desc: { en: "For information goods, supply goes to infinity — and engineered scarcity becomes the new luxury.", zh: "对信息商品而言，供给趋于无限——而被工程化的稀缺，成为新的奢侈。" }, accent: "#5cf2e6" },
  { name: { en: "Virtual societies", zh: "虚拟社会" }, horizon: { en: "real second worlds", zh: "真实的第二世界" }, desc: { en: "Persistent shared spaces where status, trends and economies are as consequential as offline.", zh: "持续存在的共享空间，其中地位、趋势与经济，与线下同样举足轻重。" }, accent: "#ff4d8d" },
  { name: { en: "Consciousness networks", zh: "意识网络" }, horizon: { en: "planetary mind", zh: "行星心智" }, desc: { en: "Tight human–machine feedback so dense that collective cognition behaves like a single mind.", zh: "人机反馈紧密到如此稠密，以至于集体认知表现得像一个单一的心智。" }, accent: "#cabfff" },
];

/* ============================================================
   SECTION 10 — UNIFIED MODEL: DISCIPLINES + BIG QUESTIONS
   ============================================================ */
export type Discipline = { name: Bi; gives: Bi; accent: string };
export const UNIFIED_DISCIPLINES: Discipline[] = [
  { name: { en: "Complexity theory", zh: "复杂性理论" }, gives: { en: "the feedback loop & emergence", zh: "反馈回路与涌现" }, accent: "#22e6d6" },
  { name: { en: "Information theory", zh: "信息理论" }, gives: { en: "what is being copied", zh: "被复制的究竟是什么" }, accent: "#5cf2e6" },
  { name: { en: "Psychology", zh: "心理学" }, gives: { en: "the drive to imitate", zh: "模仿的内驱力" }, accent: "#ff4d8d" },
  { name: { en: "Economics", zh: "经济学" }, gives: { en: "the selection pressure", zh: "选择压力" }, accent: "#ffb627" },
  { name: { en: "Network science", zh: "网络科学" }, gives: { en: "the topology of spread", zh: "扩散的拓扑结构" }, accent: "#8b6dff" },
  { name: { en: "Memetics", zh: "模因学" }, gives: { en: "the variants & mutation", zh: "变体与变异" }, accent: "#ffcb5c" },
  { name: { en: "AI systems", zh: "AI 系统" }, gives: { en: "the new authorship", zh: "新的作者身份" }, accent: "#aa93ff" },
  { name: { en: "Civilization theory", zh: "文明理论" }, gives: { en: "the long trajectory", zh: "长程轨迹" }, accent: "#9bfaf1" },
];

export type BigQ = { q: Bi; lens: Bi };
export const BIG_QUESTIONS: BigQ[] = [
  { q: { en: "Are trends signal or noise?", zh: "趋势是信号，还是噪声？" }, lens: { en: "Most are noise; a few are the system telling you where it is going.", zh: "多数是噪声；少数，是系统在告诉你它要往哪去。" } },
  { q: { en: "Do we follow trends or do they follow us?", zh: "是我们追逐趋势，还是趋势追逐我们？" }, lens: { en: "Both — preference shapes the feed, and the feed reshapes preference.", zh: "两者皆是——偏好塑造信息流，信息流又重塑偏好。" } },
  { q: { en: "Can a trend be truly original?", zh: "一种趋势能否真正原创？" }, lens: { en: "Every variant is a remix of priors; novelty is recombination.", zh: "每个变体都是先验的混音；新奇，是重新组合。" } },
  { q: { en: "Is virality a property of content or of networks?", zh: "病毒性是内容的属性，还是网络的属性？" }, lens: { en: "Mostly the network — structure decides which seeds catch fire.", zh: "主要是网络——结构决定哪些种子能着火。" } },
  { q: { en: "Will engineered trends crowd out organic ones?", zh: "被工程化的趋势会挤掉有机趋势吗？" }, lens: { en: "As synthesis gets cheap, authenticity becomes the scarce good.", zh: "当合成变得廉价，真实，便成了稀缺品。" } },
  { q: { en: "Is civilization itself one long trend?", zh: "文明本身，是否就是一道漫长的趋势？" }, lens: { en: "A directional flow of accumulating, self-amplifying adaptation.", zh: "一道有方向的流——不断累积、自我放大的适应。" } },
];

/* ============================================================
   META-MODEL — CIVILIZATIONAL TREND MOMENTUM
   Momentum = Attention + Information + Imitation + Tech Leverage
            + Resources + Network Effects + Adaptive Advantage + Narrative
   Compared across three trend archetypes.
   ============================================================ */
export type MomentumTerm = { sym: string; name: Bi; gloss: Bi; fad: number; fashion: number; paradigm: number };
export const MOMENTUM_TERMS: MomentumTerm[] = [
  { sym: "A", name: { en: "Attention flow", zh: "注意力流" }, gloss: { en: "How much of the collective gaze the trend captures, and how fast.", zh: "趋势捕获了多少集体目光，又有多快。" }, fad: 90, fashion: 60, paradigm: 55 },
  { sym: "I", name: { en: "Information propagation", zh: "信息传播" }, gloss: { en: "How readily it copies and crosses from mind to mind.", zh: "它复制、并从心智跨向心智的难易程度。" }, fad: 85, fashion: 55, paradigm: 80 },
  { sym: "M", name: { en: "Social imitation", zh: "社会模仿" }, gloss: { en: "How strongly people adopt it because others already have.", zh: "人们因他人已采用而采用它的强度。" }, fad: 80, fashion: 88, paradigm: 70 },
  { sym: "L", name: { en: "Technological leverage", zh: "技术杠杆" }, gloss: { en: "How much new capability amplifies and locks it in.", zh: "新能力对它的放大与锁定有多少。" }, fad: 25, fashion: 20, paradigm: 95 },
  { sym: "R", name: { en: "Resource allocation", zh: "资源配置" }, gloss: { en: "How much capital, labor and energy it pulls in.", zh: "它吸入了多少资本、劳动与能量。" }, fad: 30, fashion: 45, paradigm: 90 },
  { sym: "N", name: { en: "Network effects", zh: "网络效应" }, gloss: { en: "How much each new adopter raises the value for the next.", zh: "每一个新采用者为下一个抬高了多少价值。" }, fad: 55, fashion: 40, paradigm: 92 },
  { sym: "D", name: { en: "Adaptive advantage", zh: "适应优势" }, gloss: { en: "How much real pressure it actually solves — its survival value.", zh: "它真正解决了多少真实压力——它的生存价值。" }, fad: 15, fashion: 25, paradigm: 95 },
  { sym: "P", name: { en: "Narrative power", zh: "叙事力量" }, gloss: { en: "How compelling the story that carries it is.", zh: "承载它的那个故事有多引人入胜。" }, fad: 60, fashion: 75, paradigm: 85 },
];

export type Archetype = { key: "fad" | "fashion" | "paradigm"; name: Bi; tag: Bi; accent: string };
export const TREND_ARCHETYPES: Archetype[] = [
  { key: "fad", name: { en: "The Fad", zh: "一时狂热" }, tag: { en: "spikes and dies", zh: "骤起骤灭" }, accent: "#ff4d8d" },
  { key: "fashion", name: { en: "The Fashion Cycle", zh: "时尚周期" }, tag: { en: "oscillates by status", zh: "随地位而振荡" }, accent: "#ffb627" },
  { key: "paradigm", name: { en: "The Paradigm Shift", zh: "范式转移" }, tag: { en: "slow, deep, irreversible", zh: "缓慢、深刻、不可逆" }, accent: "#22e6d6" },
];

/* ============================================================
   RECURSIVE TREND ENGINE — one loop, every scale
   variation → selection → amplification → imitation, repeating
   from biology up to planetary-scale consciousness.
   ============================================================ */
export type RecursionLayer = { k: string; name: Bi; scale: Bi; move: Bi; color: string };
export const RECURSION_LAYERS: RecursionLayer[] = [
  { k: "bio", name: { en: "Biological evolution", zh: "生物演化" }, scale: { en: "10⁹ yr · genes", zh: "10⁹ 年 · 基因" }, move: { en: "Mutation varies, survival selects, reproduction copies the winners — the first trend engine.", zh: "突变带来变异，存活进行选择，繁殖复制胜出者——第一台趋势引擎。" }, color: "#22e6d6" },
  { k: "behav", name: { en: "Behavioral learning", zh: "行为学习" }, scale: { en: "lifetimes · brains", zh: "一生 · 大脑" }, move: { en: "Animals copy a successful trick by watching; culture begins without a single gene changing.", zh: "动物通过观察复制一个成功的窍门；文化开始了，而没有一个基因改变。" }, color: "#5cf2e6" },
  { k: "social", name: { en: "Social imitation", zh: "社会模仿" }, scale: { en: "generations · custom", zh: "世代 · 习俗" }, move: { en: "Humans ratchet copies up over generations — language, tools, beliefs accumulate.", zh: "人类跨世代地把复制层层抬升——语言、工具、信念不断累积。" }, color: "#ff79ab" },
  { k: "market", name: { en: "Economic systems", zh: "经济系统" }, scale: { en: "years · prices", zh: "年 · 价格" }, move: { en: "Capital flows to what spreads; price is a real-time vote that selects and amplifies.", zh: "资本流向扩散之物；价格是一场实时投票，进行选择与放大。" }, color: "#ff4d8d" },
  { k: "info", name: { en: "Information networks", zh: "信息网络" }, scale: { en: "hours · the feed", zh: "小时 · 信息流" }, move: { en: "Copying cost falls to zero; a variant can cross the planet between heartbeats.", zh: "复制成本跌至为零；一个变体能在两次心跳之间跨越行星。" }, color: "#ffb627" },
  { k: "tech", name: { en: "Technological revolutions", zh: "技术革命" }, scale: { en: "decades · platforms", zh: "数十年 · 平台" }, move: { en: "A general-purpose technology rewrites the field on which all other trends compete.", zh: "一项通用技术，改写了其余一切趋势赖以竞争的那片场域。" }, color: "#ffcb5c" },
  { k: "aigen", name: { en: "AI-generated cultures", zh: "AI 生成的文化" }, scale: { en: "seconds · synthesis", zh: "秒 · 合成" }, move: { en: "Machines author the variants; selection and amplification can be automated end to end.", zh: "机器撰写变体；选择与放大可被端到端地自动化。" }, color: "#8b6dff" },
  { k: "dao", name: { en: "Decentralized civilizations", zh: "去中心化文明" }, scale: { en: "global · protocols", zh: "全球 · 协议" }, move: { en: "Trends become self-governing systems — tokens, protocols and incentives that propagate themselves.", zh: "趋势成为自治系统——自我传播的代币、协议与激励。" }, color: "#aa93ff" },
  { k: "planet", name: { en: "Planetary coordination", zh: "行星级协调" }, scale: { en: "civilizational · one loop", zh: "文明级 · 单一回路" }, move: { en: "The whole species' trends couple into a single, sensed, steerable feedback system.", zh: "整个物种的趋势，耦合成一个可被感知、可被操控的单一反馈系统。" }, color: "#cabfff" },
  { k: "mind", name: { en: "Planetary consciousness", zh: "行星意识" }, scale: { en: "speculative · meta-mind", zh: "推想 · 元心智" }, move: { en: "Feedback so dense that the trend engine becomes the mechanism by which a civilization thinks.", zh: "反馈稠密到，趋势引擎本身成为一个文明用以思考的机制。" }, color: "#9bfaf1" },
];

/* ============================================================
   AI TREND ANALYST — questions × analytical lenses
   ============================================================ */
export type AnalystQ = { q: Bi };
export const ANALYST_QUESTIONS: AnalystQ[] = [
  { q: { en: "Is this trend organic or engineered?", zh: "这是一种有机趋势，还是被工程化的趋势？" } },
  { q: { en: "Has it crossed the adoption threshold yet?", zh: "它越过采用阈值了吗？" } },
  { q: { en: "What pressure is it actually solving?", zh: "它实际上在解决什么压力？" } },
  { q: { en: "Is it a fad, a cycle, or a paradigm shift?", zh: "它是一时狂热、一个周期，还是范式转移？" } },
  { q: { en: "Who benefits if it keeps spreading?", zh: "如果它持续扩散，谁会获益？" } },
];

export type Lens = { name: Bi; reads: Bi; accent: string };
export const ANALYST_LENSES: Lens[] = [
  { name: { en: "Systems theorist", zh: "系统理论家" }, reads: { en: "Maps the feedback loops and where they saturate.", zh: "绘制反馈回路，及它们饱和之处。" }, accent: "#22e6d6" },
  { name: { en: "Memetics researcher", zh: "模因学研究者" }, reads: { en: "Tracks how the variant mutates as it copies.", zh: "追踪变体在复制时如何变异。" }, accent: "#ff4d8d" },
  { name: { en: "Economist", zh: "经济学家" }, reads: { en: "Asks who pays, who profits, and where capital flows.", zh: "追问谁付钱、谁获利、资本流向何处。" }, accent: "#ffb627" },
  { name: { en: "Network scientist", zh: "网络科学家" }, reads: { en: "Looks at the topology — hubs, bridges, and clusters.", zh: "审视拓扑——枢纽、桥梁与集群。" }, accent: "#8b6dff" },
  { name: { en: "Civilization strategist", zh: "文明战略家" }, reads: { en: "Places the trend on the long arc of where we are going.", zh: "把趋势安放在「我们要往哪去」的长弧之上。" }, accent: "#9bfaf1" },
];
