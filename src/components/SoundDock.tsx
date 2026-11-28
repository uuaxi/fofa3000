"use client";
import { useEffect, useState } from "react";
import { Volume2, VolumeX, CloudRain } from "lucide-react";
import { isSoundOn, setSoundOn, startRain, stopRain, playBowl } from "@/lib/synth";

export default function SoundDock() {
  const [on, setOn] = useState(true);
  const [rain, setRain] = useState(false);

  useEffect(() => {
    setOn(isSoundOn());
    return () => stopRain();
  }, []);

  function toggleSound() {
    const next = !on;
    setOn(next);
    setSoundOn(next);
    if (!next) setRain(false);
    else playBowl(0.2);
  }

  function toggleRain() {
    if (rain) {
      stopRain();
      setRain(false);
    } else {
      if (!on) {
        setSoundOn(true);
        setOn(true);
      }
      startRain();
      setRain(true);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex gap-2">
      <button
        onClick={toggleRain}
        aria-pressed={rain}
        aria-label="雨声"
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-line shadow-lg ${
          rain ? "bg-jade text-paper" : "bg-surface text-ink"
        }`}
      >
        <CloudRain size={18} />
      </button>
      <button
        onClick={toggleSound}
        aria-pressed={on}
        aria-label={on ? "关闭音效" : "开启音效"}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ink text-paper shadow-lg"
      >
        {on ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
    </div>
  );
}
