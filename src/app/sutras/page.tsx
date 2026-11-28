"use client";
import { useState } from "react";
import { SUTRAS } from "@/data/sutras";
import SutraReader from "@/components/SutraReader";
import CbetaBrowser from "@/components/CbetaBrowser";

type Tab = "local" | "cbeta";

export default function SutrasPage() {
  const [tab, setTab] = useState<Tab>("local");
  const [id, setId] = useState(SUTRAS[0].id);
  const sutra = SUTRAS.find((s) => s.id === id) ?? SUTRAS[0];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex gap-2" role="tablist" aria-label="经藏来源">
        {([["local", "本地经藏"], ["cbeta", "CBETA 检索"]] as [Tab, string][]).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`btn ${tab === k ? "bg-ink text-paper hover:bg-ink" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "local" ? (
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <aside className="space-y-2" aria-label="经目">
            {SUTRAS.map((s) => (
              <button
                key={s.id}
                onClick={() => setId(s.id)}
                aria-pressed={s.id === id}
                className={`card block min-h-[44px] w-full p-3 text-left ${s.id === id ? "bg-ink text-paper" : "hover:bg-goldsoft"}`}
              >
                <div className="text-xs opacity-75">{s.id} · {s.category}</div>
                <div className="text-sm font-bold">{s.title}</div>
              </button>
            ))}
          </aside>
          <SutraReader key={sutra.id} sutra={sutra} />
        </div>
      ) : (
        <CbetaBrowser />
      )}
    </div>
  );
}
