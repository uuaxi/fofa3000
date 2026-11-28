import { NextRequest, NextResponse } from "next/server";
import { SEARCH_BASE, WORK_RE, getJson } from "@/lib/cbetaServer";
import type { CbetaSearchItem } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 40);
  if (!q) return NextResponse.json({ results: [] });
  try {
    const data = (await getJson(`${SEARCH_BASE}/search/toc?q=${encodeURIComponent(q)}`)) as {
      results?: Record<string, unknown>[];
    };
    const rows = Array.isArray(data?.results) ? data.results : [];
    const results: CbetaSearchItem[] = rows.slice(0, 50).map((r) => {
      const n = String(r.n ?? r.work ?? "");
      const label = String(r.label ?? r.title ?? r.name ?? n);
      const candidate = String(r.work ?? "") || (label.match(/[A-Z]{1,2}\d{1,4}[A-Za-z]?/)?.[0] ?? "");
      return { n, label, work: WORK_RE.test(candidate) ? candidate : null };
    });
    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json(
      { error: `无法连接 CBETA：${e instanceof Error ? e.message : "未知错误"}` },
      { status: 502 }
    );
  }
}
