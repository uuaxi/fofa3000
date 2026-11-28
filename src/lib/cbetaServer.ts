export const SEARCH_BASE = process.env.CBETA_SEARCH_BASE || "https://api.cbetaonline.cn";
export const API_BASE = process.env.CBETA_API_BASE || "https://cbdata.dila.edu.tw/stable";

export const WORK_RE = /^[A-Z]{1,2}\d{1,4}[A-Za-z]?$/;

export async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 86400 }
  });
  if (!res.ok) throw new Error(`上游返回 ${res.status}`);
  return res.json();
}

export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
