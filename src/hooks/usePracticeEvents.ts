"use client";
import { useEffect, useState } from "react";
import type { PracticeEvent } from "@/types";
import { loadEvents, PRACTICE_EVENT } from "@/lib/practice";

export function usePracticeEvents() {
  const [events, setEvents] = useState<PracticeEvent[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setEvents(loadEvents());
    sync();
    setReady(true);
    window.addEventListener(PRACTICE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PRACTICE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return { events, ready };
}
