"use client";
import { useState } from "react";
import { Download, Trash2, Sprout } from "lucide-react";
import { usePracticeEvents } from "@/hooks/usePracticeEvents";
import { TYPE_LABEL, clearEvents, dailyCounts, exportJson, streakDays } from "@/lib/practice";
import ConfirmDialog from "@/components/ConfirmDialog";
import Link from "next/link";

export default function ProfilePage() {
  const { events, ready } = usePracticeEvents();
  const [confirm, setConfirm] = useState(false);

  if (!ready) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8" aria-busy="true">
        <div className="h-24 animate-pulse rounded-md2 bg-goldsoft" />
        <div className="h-48 animate-pulse rounded-md2 bg-goldsoft" />
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <Sprout size={40} strokeWidth={1.2} className="text-jade" aria-hidden />
        <p className="text-ink2">还没有修行记录。静坐一会儿，或读一段经，这里就会有第一格足迹。</p>
        <Link href="/" className="btn btn-primary">去静坐</Link>
      </div>
    );
  }

  const count = (t: string) => events.filter((e) => e.type === t).length;
  const sitMinutes = Math.round(events.filter((e) => e.type === "sit").reduce((s, e) => s + e.durationSeconds, 0) / 60);
  const days = dailyCounts(events, 28);
  const stats = [
    { label: "总次数", value: events.length },
    { label: "连续天数", value: streakDays(events) },
    { label: "静坐分钟", value: sitMinutes },
    { label: "读经 / 抄经", value: `${count("sutra_read")} / ${count("sutra_copy")}` },
    { label: "木鱼", value: count("woodfish") },
    { label: "敬香", value: count("incense") }
  ];
  const recent = [...events].reverse().slice(0, 20);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="text-xs text-ink2">{s.label}</div>
            <div className="mt-1 text-2xl font-bold tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      <section className="card space-y-4 p-6">
        <h2 className="font-bold">近 28 日足迹</h2>
        <div className="grid grid-cols-7 gap-2">
          {days.map(([date, n]) => (
            <div
              key={date}
              title={`${date}：${n} 次`}
              className={`flex h-11 items-center justify-center rounded-sm2 border text-[11px] tabular-nums ${
                n === 0
                  ? "border-line text-ink2"
                  : n < 5
                  ? "border-transparent bg-jadesoft text-ink"
                  : "border-transparent bg-jade font-bold text-paper"
              }`}
            >
              {date.slice(8)}
            </div>
          ))}
        </div>
        <p className="text-xs text-ink2">深色格表示当日修习 5 次及以上。</p>
      </section>

      <section className="card space-y-3 p-6">
        <h2 className="font-bold">最近记录</h2>
        <ul className="space-y-2 text-sm">
          {recent.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3">
              <span className="chip">{TYPE_LABEL[e.type]}{e.type === "sit" ? ` ${Math.round(e.durationSeconds / 60)} 分钟` : ""}</span>
              <time className="text-ink2 tabular-nums" dateTime={new Date(e.timestamp).toISOString()}>
                {new Date(e.timestamp).toLocaleString("zh-CN", { hour12: false })}
              </time>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={() => exportJson(events)}>
          <Download size={16} aria-hidden /> 导出 JSON
        </button>
        <button className="btn" onClick={() => setConfirm(true)}>
          <Trash2 size={16} aria-hidden /> 清空记录
        </button>
      </div>

      {confirm && (
        <ConfirmDialog
          title="清空全部修行记录？"
          confirmLabel="清空"
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            clearEvents();
            setConfirm(false);
          }}
        />
      )}
    </div>
  );
}
