import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";

const TITLE_EN =
  "Trend Engine · The Nature of Trends, Evolutionary Dynamics, Collective Behavior & Civilizational Trajectories";
const TITLE_ZH = "趋势引擎 · 趋势的本质、演化动力学、集体行为与文明轨迹";
const DESC =
  "A civilization-scale, bilingual exploration of trends — how patterns of behavior, belief and technology emerge, diffuse, compete and amplify across biology, culture, markets, networks and minds. Trends are not noise; they are directional flows revealing where attention, energy, technology, belief and collective consciousness are moving.";

export const metadata: Metadata = {
  metadataBase: new URL("https://trend-engine.psyverse.fun"),
  title: `${TITLE_EN} | ${TITLE_ZH}`,
  description: DESC,
  keywords: [
    "trends", "trend analysis", "diffusion of innovations", "Bass model", "S-curve adoption",
    "memetics", "memes", "social contagion", "information cascade", "virality", "network effects",
    "technology adoption", "Kondratiev waves", "hype cycle", "Gartner hype cycle", "economic cycles",
    "bubbles", "market psychology", "social imitation", "status signaling", "prestige bias",
    "attention economy", "recommendation algorithms", "engagement loops", "ideology diffusion",
    "cultural evolution", "complexity theory", "collective behavior", "emergence", "self-organization",
    "AI prediction", "synthetic trends", "civilization trajectories", "evolutionary dynamics",
    "SIR model", "epidemic threshold", "tipping point", "momentum", "fashion cycle",
    "趋势", "趋势分析", "创新扩散", "巴斯模型", "采用曲线", "模因学", "模因", "社会传染",
    "信息级联", "病毒式传播", "网络效应", "技术采用", "康德拉季耶夫长波", "炒作周期", "经济周期",
    "泡沫", "市场心理", "社会模仿", "地位信号", "声望偏好", "注意力经济", "推荐算法",
    "意识形态扩散", "文化演化", "复杂性理论", "集体行为", "涌现", "自组织",
    "AI 预测", "合成趋势", "文明轨迹", "演化动力学", "临界点", "动量", "时尚周期",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/", "x-default": "/" } },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Trend Engine · 趋势引擎 — The Nature of Trends" }],
    title: TITLE_EN,
    description:
      "From biology to memetics to markets to AI. A bilingual atlas of how trends emerge, diffuse, compete and amplify — diffusion simulations, contagion networks, technology waves, hype cycles, attention flows, and the unified model of civilizational momentum.",
    url: "https://trend-engine.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: TITLE_EN,
    description: "Trends are not hype. A bilingual exploration of the directional flows through which ideas, technologies and behaviors spread, compete and reshape civilization.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#06070f" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Manrope:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500&family=Noto+Sans+SC:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TITLE_EN,
              alternateName: TITLE_ZH,
              description: DESC,
              url: "https://trend-engine.psyverse.fun/",
              inLanguage: ["en", "zh-CN"],
              author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
              publisher: { "@type": "Organization", name: "Psyverse", url: "https://psyverse.fun/" },
            }),
          }}
        />
      </head>
      <body className="bg-void-950 text-ghost-100 antialiased">
        {children}
        <Script src="https://analytics-dashboard-two-blue.vercel.app/tracker.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
