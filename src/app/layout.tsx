import "./globals.css";
import type { Metadata } from "next";
import Nav from "@/components/Nav";
import SoundDock from "@/components/SoundDock";

export const metadata: Metadata = {
  title: "佛法三千·太虚境",
  description: "读经、抄经、静坐与 3D 云中寺共修。修行记录仅保存在本机。"
};

const themeScript = `try{var t=localStorage.getItem('zen_theme');if(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)t='dark';document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <footer className="px-4 py-6 text-center text-xs text-ink2">
          经文来源 CBETA 与公版译本 · 白话为示例释义，非权威译本 · 修行记录仅存于本机浏览器
        </footer>
        <SoundDock />
      </body>
    </html>
  );
}
