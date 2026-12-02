"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const GrainGradient = dynamic(() => import("@paper-design/shaders-react").then((m) => m.GrainGradient), { ssr: false });

export function HeroGlow() {
  const [show, setShow] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read();
    window.addEventListener("themechange", read);
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout?: number }) => number };
    let t: ReturnType<typeof setTimeout> | undefined;
    if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(() => setShow(true), { timeout: 2000 });
    else t = setTimeout(() => setShow(true), 350);
    return () => { window.removeEventListener("themechange", read); if (t) clearTimeout(t); };
  }, []);

  if (!show) return null;
  return (
    <GrainGradient
      className="absolute inset-0 z-0 animate-fade-in-delayed"
      colors={dark ? ["#00C7E8", "#083A4A", "#080C1800"] : ["#A5F0FB", "#00C7E8", "#00C7E800"]}
      colorBack="#00000000"
      softness={1}
      intensity={dark ? 0.38 : 0.30}
      noise={0.28}
      speed={0.45}
      shape="corners"
      minPixelRatio={1}
      maxPixelCount={1920 * 1080}
    />
  );
}
