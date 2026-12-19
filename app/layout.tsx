import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "MeterLine — LLM Cost Optimization Dashboard",
  description:
    "Optimize your LLM spending with deterministic cost analysis across 18 models from 6 providers. Model downgrades, prompt caching, batch pricing, routing, and committed capacity — with exportable reports.",
  openGraph: {
    title: "MeterLine — LLM Cost Optimization Dashboard",
    description:
      "Deterministic LLM cost optimization across 18 models from 6 providers, with workload persistence, shareable configs, and Markdown/JSON/CSV report exports.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MeterLine — LLM Cost Optimization Dashboard",
    description:
      "Deterministic LLM cost optimization across 18 models from 6 providers.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
