"use client";
import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { playBowl } from "@/lib/synth";
import { appendEvent } from "@/lib/practice";

const OPTIONS = [1, 3, 5, 10];

export default function SitTimer() {
  const [minutes, setMinutes] = useState(3);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);
  const total = useRef(0);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const remain = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(remain);
      if (remain === 0) {
        playBowl(0.35);
        appendEvent({ type: "sit", durationSeconds: total.current });
        setEndAt(null);
        setDone(true);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [endAt]);

  function start() {
    total.current = minutes * 60;
    setDone(false);
    playBowl(0.3);
    setEndAt(Date.now() + minutes * 60_000);
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="card space-y-4 p-6">
      <div className="flex items-center gap-2 font-bold">
        <Timer size={18} className="text-jade" aria-hidden /> 静坐计时
      </div>
      {endAt === null ? (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="选择时长">
            {OPTIONS.map((m) => (
              <button
                key={m}
                onClick={() => setMinutes(m)}
                aria-pressed={minutes === m}
                className={`btn ${minutes === m ? "bg-ink text-paper hover:bg-ink" : ""}`}
              >
                {m} 分钟
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={start}>
            开始静坐
          </button>
          {done && (
            <p className="text-sm text-jade" role="status">
              已完成 {total.current / 60} 分钟静坐，已计入修行记录。
            </p>
          )}
        </>
      ) : (
        <>
          <div className="text-5xl font-bold tabular-nums tracking-widest" role="timer" aria-live="off">
            {mm}:{ss}
          </div>
          <button
            className="btn"
            onClick={() => {
              setEndAt(null);
              setDone(false);
            }}
          >
            提前结束（不计入记录）
          </button>
        </>
      )}
    </div>
  );
}
