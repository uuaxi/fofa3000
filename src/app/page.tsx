"use client";
import Link from "next/link";
import { useState } from "react";
import { RefreshCw, ArrowRight } from "lucide-react";
import { QUOTES } from "@/data/sutras";
import { playBowl } from "@/lib/synth";
import SitTimer from "@/components/SitTimer";

const ENTRIES = [
  { href: "/sutras", title: "藏经阁", desc: "读心经、金刚经，对照白话，划词查名相；也可检索 CBETA 全藏。" },
  { href: "/temple", title: "云中寺", desc: "进入 3D 禅堂，敲木鱼、敬香、放莲花灯。" },
  { href: "/profile", title: "菩提道场", desc: "回看修行记录、连续天数与近 28 日足迹。" }
];

export default function HomePage() {
  const [i, setI] = useState(0);
  const q = QUOTES[i];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section className="card grid gap-8 bg-surface2 p-6 md:grid-cols-[1fr_auto] md:p-12">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold leading-snug tracking-wider md:text-5xl">「{q.text}」</h1>
          <p className="text-sm text-accent">{q.source}</p>
          <p className="max-w-xl text-base leading-relaxed text-ink2">{q.plain}</p>
          <button
            className="btn"
            onClick={() => {
              playBowl(0.25);
              setI((p) => (p + 1) % QUOTES.length);
            }}
          >
            <RefreshCw size={14} aria-hidden /> 换一句
          </button>
        </div>
        <div
          className="vertical hidden h-64 rounded-md2 border border-line px-6 py-4 text-lg tracking-[0.4em] text-ink2 md:block"
          aria-hidden
        >
          一期一会
        </div>
      </section>

      <SitTimer />

      <section className="grid gap-6 md:grid-cols-3">
        {ENTRIES.map((e) => (
          <Link
            key={e.href}
            href={e.href}
            className="card group space-y-2 p-6 transition-transform hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{e.title}</h2>
              <ArrowRight size={18} className="text-ink2 transition-transform group-hover:translate-x-1" aria-hidden />
            </div>
            <p className="text-sm text-ink2">{e.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
