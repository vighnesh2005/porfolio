"use client";
import { useEffect } from "react";
import Lenis from "lenis";

let lenis = null;

// Scroll through Lenis when it is running; the browser's own smooth scroll would fight it.
export const scrollToY = (top, immediate = false) => (lenis ? lenis.scrollTo(top, { immediate }) : window.scrollTo({ top }));

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    return () => {
      lenis.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
