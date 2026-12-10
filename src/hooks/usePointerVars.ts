import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "./useReducedMotion";

interface PointerVarOptions {
  xVar: string;
  yVar: string;
  enabled?: boolean;
}

export function usePointerVars<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { xVar, yVar, enabled = true }: PointerVarOptions,
): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const reset = () => {
      el.style.setProperty(xVar, "0");
      el.style.setProperty(yVar, "0");
    };

    if (!enabled || reducedMotion) {
      reset();
      return;
    }

    const supportsFinePointer =
      typeof window.matchMedia !== "function" || window.matchMedia("(pointer: fine)").matches;
    if (!supportsFinePointer) {
      reset();
      return;
    }

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const flush = () => {
      rafId = 0;
      el.style.setProperty(xVar, nextX.toFixed(4));
      el.style.setProperty(yVar, nextY.toFixed(4));
    };

    const handleMove = (event: PointerEvent) => {
      if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const relX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const relY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      nextX = Math.max(-1, Math.min(1, relX));
      nextY = Math.max(-1, Math.min(1, relY));
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const handleLeave = () => {
      nextX = 0;
      nextY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    el.addEventListener("pointermove", handleMove, { passive: true });
    el.addEventListener("pointerleave", handleLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      reset();
    };
  }, [ref, xVar, yVar, enabled, reducedMotion]);
}
