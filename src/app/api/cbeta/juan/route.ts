import { NextRequest, NextResponse } from "next/server";
import { API_BASE, WORK_RE, getJson, htmlToText } from "@/lib/cbetaServer";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const work = req.nextUrl.searchParams.get("work") || "";
  const juan = Number(req.nextUrl.searchParams.get("juan") || "1");
  if (!WORK_RE.test(work) || !Number.isInteger(juan) || juan < 1 || juan > 999) {
    return NextResponse.json({ error: "参数不合法" }, { status: 400 });
  }
  try {
    const data = (await getJson(
      `${API_BASE}/juans?edition=CBETA&work=${work}&juan=${juan}`
    )) as { results?: unknown[] };
    const rows = Array.isArray(data?.results) ? data.results : [];
    const html = rows
      .map((r) => {
        if (typeof r === "string") return r;
        const o = r as Record<string, unknown>;
        return String(o.html ?? o.content ?? o.text ?? "");
      })
      .join("\n");
    const text = htmlToText(html).slice(0, 60000);
    if (!text) return NextResponse.json({ error: "该卷没有返回正文" }, { status: 404 });
    return NextResponse.json({ work, juan, paragraphs: text.split("\n").filter(Boolean) });
  } catch (e) {
    return NextResponse.json(
      { error: `无法读取经文：${e instanceof Error ? e.message : "未知错误"}` },
      { status: 502 }
    );
  }
}
