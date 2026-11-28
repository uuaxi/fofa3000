import type { PracticeEvent, PracticeType } from "@/types";
import { localKey } from "./date";

const KEY = "zen_practice_events_v2";
export const PRACTICE_EVENT = "zen:practice-updated";
const MAX_EVENTS = 5000;
const TYPES: PracticeType[] = ["woodfish", "incense", "sutra_copy", "sutra_read", "sit"];

export const TYPE_LABEL: Record<PracticeType, string> = {
  woodfish: "敲木鱼",
  incense: "敬香",
  sutra_copy: "抄经",
  sutra_read: "读经",
  sit: "静坐"
};

function isEvent(v: unknown): v is PracticeEvent {
  if (!v || typeof v !== "object") return false;
  const e = v as PracticeEvent;
  return (
    typeof e.id === "string" &&
    TYPES.includes(e.type) &&
    typeof e.timestamp === "number" &&
    typeof e.durationSeconds === "number"
  );
}

export function loadEvents(): PracticeEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isEvent) : [];
  } catch {
    return [];
  }
}

function save(events: PracticeEvent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch {
    /* 存储已满或被禁用：本次记录丢失，不影响页面使用 */
  }
  window.dispatchEvent(new CustomEvent(PRACTICE_EVENT));
}

export function appendEvent(
  e: Omit<PracticeEvent, "id" | "timestamp">
): void {
  const full: PracticeEvent = {
    ...e,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    timestamp: Date.now()
  };
  save([...loadEvents(), full]);
}

export function clearEvents(): void {
  save([]);
}

export function exportJson(events: PracticeEvent[]): void {
  const blob = new Blob([JSON.stringify(events, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `zen-practice-${localKey(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function dailyCounts(events: PracticeEvent[], days: number): [string, number][] {
  const map = new Map<string, number>();
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    map.set(localKey(d), 0);
  }
  for (const e of events) {
    const k = localKey(new Date(e.timestamp));
    if (map.has(k)) map.set(k, (map.get(k) ?? 0) + 1);
  }
  return Array.from(map.entries());
}

export function streakDays(events: PracticeEvent[]): number {
  const days = new Set(events.map((e) => localKey(new Date(e.timestamp))));
  const d = new Date();
  if (!days.has(localKey(d))) d.setDate(d.getDate() - 1); // 今天还没修，不算断
  let n = 0;
  while (days.has(localKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
