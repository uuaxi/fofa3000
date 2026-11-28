"use client";
import { useState } from "react";
import { Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import type { CbetaSearchItem } from "@/types";
import { appendEvent } from "@/lib/practice";

export default function CbetaBrowser() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<CbetaSearchItem[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [work, setWork] = useState<CbetaSearchItem | null>(null);
  const [juan, setJuan] = useState(1);
  const [paras, setParas] = useState<string[]>([]);
  const [loadingText, setLoadingText] = useState(false);
  const [error, setError] = useState("");

  async function search() {
    if (!q.trim()) return;
    setSearching(true);
    setError("");
    setWork(null);
    setParas([]);
    try {
      const res = await fetch(`/api/cbeta/search?q=${encodeURIComponent(q.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "搜索失败");
      setItems(data.results);
    } catch (e) {
      setItems(null);
      setError(e instanceof Error ? e.message : "搜索失败");
    } finally {
      setSearching(false);
    }
  }

  async function open(item: CbetaSearchItem, j: number) {
    if (!item.work) return;
    setWork(item);
    setJuan(j);
    setLoadingText(true);
    setError("");
    try {
      const res = await fetch(`/api/cbeta/juan?work=${item.work}&juan=${j}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "读取失败");
      setParas(data.paragraphs);
    } catch (e) {
      setParas([]);
      setError(e instanceof Error ? e.message : "读取失败");
    } finally {
      setLoadingText(false);
    }
  }

  return (
    <div className="space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <input
          className="input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="输入经名，如：心经、阿含、法华"
          aria-label="搜索 CBETA 经名"
        />
        <button className="btn btn-primary shrink-0" disabled={searching || !q.trim()}>
          {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          搜索
        </button>
      </form>

      {error && (
        <p className="rounded-sm2 bg-accentsoft p-3 text-sm text-accent" role="alert">
          {error}。可先使用「本地经藏」，或在 .env 中调整 CBETA 接口地址。
        </p>
      )}

      {items && items.length === 0 && !error && (
        <p className="py-8 text-center text-sm text-ink2">没有找到「{q}」相关的经名，换个关键词试试。</p>
      )}

      {!work && items && items.length > 0 && (
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.n + it.label}>
              <button
                disabled={!it.work}
                onClick={() => void open(it, 1)}
                className="card flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm hover:bg-goldsoft disabled:cursor-default disabled:hover:bg-surface"
              >
                <span className="truncate" title={it.label}>{it.label}</span>
                <span className="chip shrink-0">{it.work ?? "目录"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {work && (
        <article className="card space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{work.label}</h2>
            <div className="flex items-center gap-2">
              <button className="btn" disabled={juan <= 1 || loadingText} onClick={() => void open(work, juan - 1)} aria-label="上一卷">
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm tabular-nums">第 {juan} 卷</span>
              <button className="btn" disabled={loadingText} onClick={() => void open(work, juan + 1)} aria-label="下一卷">
                <ChevronRight size={16} />
              </button>
              <button className="btn" onClick={() => { setWork(null); setParas([]); }}>返回结果</button>
            </div>
          </div>
          {loadingText ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="h-5 animate-pulse rounded bg-goldsoft" />
              ))}
            </div>
          ) : (
            <>
              <div className="max-w-prose space-y-4 leading-loose">
                {paras.map((p, k) => (
                  <p key={k}>{p}</p>
                ))}
              </div>
              {paras.length > 0 && (
                <button
                  className="btn btn-primary"
                  onClick={() => appendEvent({ type: "sutra_read", sutraId: work.work ?? undefined, durationSeconds: 0 })}
                >
                  读完此卷，计入记录
                </button>
              )}
            </>
          )}
        </article>
      )}
    </div>
  );
}
