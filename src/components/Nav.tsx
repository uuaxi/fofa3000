"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, BookOpen, Landmark, TreePine, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "日日禅", icon: Sparkles },
  { href: "/sutras", label: "藏经阁", icon: BookOpen },
  { href: "/temple", label: "云中寺", icon: Landmark },
  { href: "/profile", label: "菩提道场", icon: TreePine }
];

export default function Nav() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.getAttribute("data-theme") === "dark");
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    try {
      localStorage.setItem("zen_theme", next ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link href="/" className="flex min-h-[44px] items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm2 bg-accent text-base font-bold text-onaccent">
            禅
          </span>
          <span className="text-lg font-bold tracking-widest">佛法三千·太虚境</span>
        </Link>
        <nav className="flex items-center gap-1" aria-label="主导航">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm transition-colors ${
                  active ? "bg-ink text-paper" : "text-ink hover:bg-goldsoft"
                }`}
              >
                <Icon size={16} aria-hidden />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={toggle}
            aria-label={dark ? "切换为浅色模式" : "切换为深色模式"}
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-goldsoft"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
