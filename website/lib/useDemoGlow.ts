"use client";

import { useEffect } from "react";

let activeSubscribers = 0;
let rafId: number | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let lastX = 0;
let lastY = 0;

function flushPointer() {
  rafId = null;
  const root = document.documentElement;
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const pctX = Math.max(0, Math.min(100, (lastX / vw) * 100));
  const pctY = Math.max(0, Math.min(100, (lastY / vh) * 100));
  const pctXStr = `${pctX.toFixed(1)}%`;
  root.style.setProperty("--demo-mx", pctXStr);
  root.style.setProperty("--demo-my", `${pctY.toFixed(1)}%`);
  root.style.setProperty("--demo-mx-pct", pctXStr);
  root.style.setProperty("--demo-glow", "1");

  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    document.documentElement.style.setProperty("--demo-glow", "0.25");
  }, 450);
}

function handleMouseMove(e: MouseEvent) {
  lastX = e.clientX;
  lastY = e.clientY;
  if (rafId === null) {
    rafId = window.requestAnimationFrame(flushPointer);
  }
}

/**
 * Tracks mouse pointer once per animation frame (only on fine-pointer,
 * non-reduced-motion devices) and exposes --demo-mx / --demo-my / --demo-glow
 * on :root for all `.st-demo-glow-btn` elements to inherit via CSS.
 */
export function useDemoGlow(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    if (
      window.matchMedia("(pointer: fine)").matches === false ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    activeSubscribers += 1;
    if (activeSubscribers === 1) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    return () => {
      activeSubscribers = Math.max(0, activeSubscribers - 1);
      if (activeSubscribers === 0) {
        window.removeEventListener("mousemove", handleMouseMove);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (idleTimer) {
          clearTimeout(idleTimer);
          idleTimer = null;
        }
      }
    };
  }, [enabled]);
}
