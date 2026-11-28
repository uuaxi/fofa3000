"use client";
import dynamic from "next/dynamic";

const TempleScene = dynamic(() => import("@/components/TempleScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] items-center justify-center text-sm text-ink2" aria-busy="true">
      正在进入云中寺…
    </div>
  )
});

export default function TemplePage() {
  return <TempleScene />;
}
