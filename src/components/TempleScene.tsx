"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { Flame, Flower2, Moon, Sun, Users } from "lucide-react";
import type { Lamp } from "@/types";
import { appendEvent } from "@/lib/practice";
import { playBowl, playWoodfish } from "@/lib/synth";
import { localKey } from "@/lib/date";
import { usePracticeEvents } from "@/hooks/usePracticeEvents";

const LAMP_KEY = "zen_lamps_v1";
const MAX_LAMPS = 30;

function loadLamps(): Lamp[] {
  try {
    const raw = localStorage.getItem(LAMP_KEY);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? (v as Lamp[]).filter((l) => typeof l?.wish === "string") : [];
  } catch {
    return [];
  }
}

function Buddha() {
  return (
    <group position={[0, 1.1, -3]}>
      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[1.5, 1.9, 0.5, 24]} />
        <meshStandardMaterial color="#B8860B" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <coneGeometry args={[1.1, 1.8, 16]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>
      <Float speed={1.2} floatIntensity={0.15}>
        <mesh position={[0, 1.1, -0.35]}>
          <torusGeometry args={[1.3, 0.05, 16, 64]} />
          <meshStandardMaterial color="#FFF3B0" emissive="#D4AF37" emissiveIntensity={1.2} />
        </mesh>
      </Float>
    </group>
  );
}

function Woodfish({ pulseKey, onStrike }: { pulseKey: number; onStrike: () => void }) {
  const ref = useRef<Group>(null);
  const scale = useRef(1);
  useEffect(() => {
    scale.current = 1.2;
  }, [pulseKey]);
  useFrame(() => {
    scale.current += (1 - scale.current) * 0.2;
    ref.current?.scale.setScalar(scale.current);
  });
  return (
    <group ref={ref} position={[1.6, 0.18, 1.2]} onClick={onStrike}>
      <mesh>
        <sphereGeometry args={[0.32, 20, 20]} />
        <meshStandardMaterial color="#8B4513" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Burner({ sticks }: { sticks: number }) {
  const smoke = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (smoke.current) {
      smoke.current.position.y = 0.95 + Math.sin(clock.elapsedTime * 1.8) * 0.12;
      smoke.current.rotation.y += 0.008;
    }
  });
  return (
    <group position={[0, 0.2, -0.2]}>
      <mesh>
        <cylinderGeometry args={[0.55, 0.45, 0.5, 20]} />
        <meshStandardMaterial color="#5C4033" metalness={0.6} roughness={0.4} />
      </mesh>
      {Array.from({ length: Math.min(9, sticks) }).map((_, i) => (
        <mesh key={i} position={[(i - 4) * 0.07, 0.6, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.5]} />
          <meshStandardMaterial color="#8B0000" emissive="#FF4500" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <mesh ref={smoke} position={[0, 0.95, 0]}>
        <torusKnotGeometry args={[0.16, 0.025, 64, 8]} />
        <meshStandardMaterial color="#E5E5E5" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function Ghost({ position, self }: { position: [number, number, number]; self?: boolean }) {
  return (
    <Float speed={2} floatIntensity={0.12}>
      <group position={position}>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.42, 0.45, 0.12, 16]} />
          <meshStandardMaterial color="#9E2A2B" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.3, 0.65, 12]} />
          <meshStandardMaterial color={self ? "#FFE9A8" : "#FFF8DC"} transparent opacity={self ? 0.7 : 0.4} emissive="#C5A059" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#FFF8DC" transparent opacity={self ? 0.8 : 0.5} />
        </mesh>
      </group>
    </Float>
  );
}

function LotusLamp({ lamp }: { lamp: Lamp }) {
  return (
    <Float speed={1.8} floatIntensity={0.1}>
      <mesh position={[lamp.x, -0.1, lamp.z]}>
        <cylinderGeometry args={[0.22, 0.14, 0.12, 8]} />
        <meshStandardMaterial color="#FFB7C5" emissive="#FF69B4" emissiveIntensity={0.9} />
      </mesh>
    </Float>
  );
}

export default function TempleScene() {
  const { events } = usePracticeEvents();
  const [night, setNight] = useState(() => {
    const h = new Date().getHours();
    return h < 6 || h >= 18;
  });
  const [pulse, setPulse] = useState(0);
  const [wish, setWish] = useState("");
  const [lamps, setLamps] = useState<Lamp[]>([]);
  const [peers, setPeers] = useState(0);

  useEffect(() => setLamps(loadLamps()), []);

  // 同一浏览器内多个标签页互相可见（BroadcastChannel），不依赖服务器
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const me = Math.random().toString(36).slice(2);
    const seen = new Map<string, number>();
    const ch = new BroadcastChannel("zen-temple");
    const ping = () => ch.postMessage({ id: me, t: "hi" });
    ch.onmessage = (m: MessageEvent<{ id: string; t: string }>) => {
      if (m.data.t === "bye") seen.delete(m.data.id);
      else seen.set(m.data.id, Date.now());
    };
    const id = setInterval(() => {
      ping();
      const now = Date.now();
      seen.forEach((ts, k) => now - ts > 8000 && seen.delete(k));
      setPeers(seen.size);
    }, 3000);
    ping();
    return () => {
      clearInterval(id);
      ch.postMessage({ id: me, t: "bye" });
      ch.close();
    };
  }, []);

  const todayKey = localKey(new Date());
  const sticksToday = useMemo(
    () => events.filter((e) => e.type === "incense" && localKey(new Date(e.timestamp)) === todayKey).length,
    [events, todayKey]
  );

  function strike() {
    playWoodfish(0.55);
    appendEvent({ type: "woodfish", durationSeconds: 0 });
    setPulse((p) => p + 1);
  }

  function offer() {
    playBowl(0.3);
    appendEvent({ type: "incense", durationSeconds: 0 });
  }

  function release() {
    const text = wish.trim().slice(0, 30);
    if (!text) return;
    const lamp: Lamp = {
      id: `${Date.now()}`,
      wish: text,
      x: (Math.random() - 0.5) * 4.5,
      z: 2.4 + Math.random() * 1.1,
      ts: Date.now()
    };
    const next = [...lamps, lamp].slice(-MAX_LAMPS);
    setLamps(next);
    setWish("");
    playBowl(0.2);
    try {
      localStorage.setItem(LAMP_KEY, JSON.stringify(next));
    } catch {
      /* 存储不可用时，莲花灯仅在本次页面内保留 */
    }
  }

  const ghosts = Array.from({ length: Math.min(peers, 9) });

  return (
    <div className="relative h-[calc(100vh-130px)] min-h-[480px] w-full overflow-hidden bg-[#12131A]">
      <div className="absolute left-4 right-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-h-[44px] items-center gap-2 rounded-full bg-black/65 px-4 text-xs text-white backdrop-blur">
          <Users size={14} aria-hidden /> 本机同时打开的共修者：{peers + 1} 人
        </div>
        <button
          onClick={() => setNight(!night)}
          className="flex min-h-[44px] items-center gap-2 rounded-full bg-black/65 px-4 text-xs text-white backdrop-blur"
        >
          {night ? <Sun size={14} /> : <Moon size={14} />} {night ? "切换晨曦" : "切换星夜"}
        </button>
      </div>

      <Canvas camera={{ position: [0, 3, 6], fov: 50 }} aria-label="3D 禅堂">
        <color attach="background" args={[night ? "#12131A" : "#D9E4EC"]} />
        <ambientLight intensity={night ? 0.7 : 1.2} />
        <pointLight position={[0, 4, -1]} intensity={2} color="#FFD700" />
        <directionalLight position={[5, 8, 5]} intensity={night ? 0.4 : 1.2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
          <planeGeometry args={[24, 24]} />
          <meshStandardMaterial color={night ? "#1E222A" : "#C2B280"} roughness={0.6} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 3]}>
          <circleGeometry args={[2.8, 40]} />
          <meshStandardMaterial color={night ? "#1B3A4B" : "#7FB2C9"} roughness={0.2} metalness={0.3} />
        </mesh>
        <Buddha />
        <Woodfish pulseKey={pulse} onStrike={strike} />
        <Burner sticks={sticksToday + 1} />
        <Ghost position={[0, 0, 1.2]} self />
        {ghosts.map((_, i) => (
          <Ghost key={i} position={[((i % 4) - 1.5) * 1.3 + (i % 2 ? 0.4 : -0.4), 0, 1.9 + Math.floor(i / 4) * 0.8]} />
        ))}
        {lamps.map((l) => (
          <LotusLamp key={l.id} lamp={l} />
        ))}
        <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.1} minDistance={3.5} maxDistance={9} />
      </Canvas>

      <div className="absolute bottom-4 left-1/2 z-10 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-lg2 bg-black/75 p-4 backdrop-blur">
        <button className="btn border-transparent bg-gold text-[#2C2A29]" onClick={strike}>
          敲木鱼
        </button>
        <button className="btn btn-primary" onClick={offer}>
          <Flame size={16} aria-hidden /> 敬香（今日 {sticksToday} 炷）
        </button>
        <form
          className="flex flex-1 items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            release();
          }}
        >
          <input
            className="input min-w-[10rem] border-white/30 bg-white/10 text-white placeholder:text-white/60"
            value={wish}
            maxLength={30}
            onChange={(e) => setWish(e.target.value)}
            placeholder="写下心愿（30 字内）"
            aria-label="莲花灯心愿"
          />
          <button className="btn border-white/40 text-white" disabled={!wish.trim()}>
            <Flower2 size={16} aria-hidden /> 放灯
          </button>
        </form>
      </div>

      {lamps.length > 0 && (
        <ul className="absolute right-4 top-20 z-10 max-h-52 w-56 space-y-1 overflow-y-auto rounded-md2 bg-black/60 p-3 text-xs text-white backdrop-blur" aria-label="莲花灯心愿">
          {[...lamps].reverse().map((l) => (
            <li key={l.id} className="truncate" title={l.wish}>🪷 {l.wish}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
