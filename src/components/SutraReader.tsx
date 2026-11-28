"use client";
import { useMemo, useState } from "react";
import { PenTool, Columns, BookOpenCheck, CheckCircle2 } from "lucide-react";
import type { Sutra } from "@/types";
import { GLOSSARY } from "@/data/sutras";
import { appendEvent } from "@/lib/practice";
import { playWoodfish, playBowl } from "@/lib/synth";

const PUNCT = /[，。、；：！？「」『』（）“”‘’\s]/g;

type Mode = "read" | "vertical" | "copy";

export default function SutraReader({ sutra }: { sutra: Sutra }) {
  const [mode, setMode] = useState<Mode>("read");
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState<{ text: string; hits: { term: string; note: string }[] } | null>(null);
  const [message, setMessage] = useState("");

  const full = useMemo(() => sutra.paragraphs.map((p) => p.original).join(""), [sutra]);
  const fullNorm = full.replace(PUNCT, "");
  const typedNorm = typed.replace(PUNCT, "");
  const matched = typedNorm === fullNorm && fullNorm.length > 0;

  function onSelect() {
    const s = window.getSelection()?.toString().trim() ?? "";
    if (s.length < 1 || s.length > 24) return;
    const hits = GLOSSARY.filter((g) => s.includes(g.term) || (s.length >= 2 && g.term.includes(s)));
    setNote({ text: s, hits });
  }

  function finishCopy() {
    playBowl(0.3);
    appendEvent({ type: "sutra_copy", sutraId: sutra.id, durationSeconds: 0 });
    setMessage(`已圆满抄写《${sutra.title}》，计入修行记录。`);
    setTyped("");
  }

  function finishRead() {
    playBowl(0.2);
    appendEvent({ type: "sutra_read", sutraId: sutra.id, durationSeconds: 0 });
    setMessage(`已记录读完《${sutra.title}》。`);
  }

  let cursor = 0;

  return (
    <div className="space-y-4" onMouseUp={onSelect} onTouchEnd={onSelect}>
      <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div>
          <h2 className="text-xl font-bold">{sutra.title}</h2>
          <p className="text-xs text-ink2">{sutra.translator} · 选中文字可查名相</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="阅读模式">
          <button className="btn" aria-pressed={mode === "read"} onClick={() => setMode("read")}>
            <Columns size={14} /> 对照
          </button>
          <button className="btn" aria-pressed={mode === "vertical"} onClick={() => setMode("vertical")}>
            竖排
          </button>
          <button className="btn" aria-pressed={mode === "copy"} onClick={() => { setMode("copy"); setMessage(""); }}>
            <PenTool size={14} /> 抄经
          </button>
        </div>
      </div>

      {note && (
        <div className="card space-y-2 border-accent p-4" role="status">
          <div className="flex items-center justify-between">
            <strong className="text-sm text-accent">「{note.text}」</strong>
            <button className="text-xs text-ink2 underline" onClick={() => setNote(null)}>关闭</button>
          </div>
          {note.hits.length > 0 ? (
            note.hits.map((h) => (
              <p key={h.term} className="text-sm leading-relaxed">
                <b>{h.term}</b>：{h.note}
              </p>
            ))
          ) : (
            <p className="text-sm text-ink2">词库里暂时没有这个词的释义。</p>
          )}
        </div>
      )}

      {message && (
        <p className="rounded-sm2 bg-jadesoft p-3 text-sm text-jade" role="status">{message}</p>
      )}

      {mode === "read" && (
        <>
          <div className="space-y-4">
            {sutra.paragraphs.map((p) => (
              <div key={p.id} className="card grid gap-6 p-6 md:grid-cols-2">
                <p className="text-xl leading-loose tracking-wide">{p.original}</p>
                <div className="space-y-1">
                  <span className="chip bg-jadesoft text-jade">白话释义</span>
                  <p className="text-sm leading-relaxed text-ink2">{p.plain}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={finishRead}>
            <BookOpenCheck size={16} /> 读完了，计入记录
          </button>
        </>
      )}

      {mode === "vertical" && (
        <div className="card overflow-x-auto bg-surface2 p-8">
          <div className="vertical h-[26rem] gap-6 text-2xl leading-loose tracking-widest" style={{ display: "flex", flexDirection: "row-reverse" }}>
            {sutra.paragraphs.map((p) => (
              <p key={p.id} className="border-l border-line pl-4">{p.original}</p>
            ))}
          </div>
        </div>
      )}

      {mode === "copy" && (
        <div className="card space-y-4 bg-surface2 p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-accent">逐字敲入经文，标点可省略</span>
            <span className="text-ink2 tabular-nums">{Math.min(typedNorm.length, fullNorm.length)} / {fullNorm.length} 字</span>
          </div>
          <div className="rounded-md2 border border-line bg-surface p-5 text-2xl leading-loose tracking-widest" aria-label="描红对照">
            {full.split("").map((ch, idx) => {
              if (PUNCT.test(ch)) { PUNCT.lastIndex = 0; return <span key={idx} className="text-ink2">{ch}</span>; }
              PUNCT.lastIndex = 0;
              const t = typedNorm[cursor];
              cursor++;
              const cls = t === undefined ? "text-ink2 opacity-40" : t === ch ? "font-bold text-ink" : "bg-accentsoft text-accent";
              return <span key={idx} className={cls}>{ch}</span>;
            })}
          </div>
          <textarea
            rows={3}
            className="input py-3"
            style={{ minHeight: 96 }}
            value={typed}
            onChange={(e) => { setTyped(e.target.value); playWoodfish(0.25); }}
            placeholder="在这里输入"
            aria-label="抄经输入框"
          />
          <div className="flex justify-end gap-3">
            <button className="btn" onClick={() => setTyped("")} disabled={!typed}>清空重抄</button>
            <button className="btn btn-primary" onClick={finishCopy} disabled={!matched}>
              <CheckCircle2 size={16} /> 完成抄经
            </button>
          </div>
          {!matched && typedNorm.length >= fullNorm.length && fullNorm.length > 0 && (
            <p className="text-sm text-accent" role="alert">有字与原文不一致，红色处需要修改。</p>
          )}
        </div>
      )}
    </div>
  );
}
