import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "./useReducedMotion";

declare global {
  interface Window {
    __jggLenis?: Lenis | null;
  }
}

export function useLenis(enabled = true): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || !enabled || reducedMotion) {
      if (typeof window !== "undefined") {
        window.__jggLenis = null;
      }
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    window.__jggLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      window.__jggLenis = null;
    };
  }, [enabled, reducedMotion]);
}

export function scrollToTarget(target: string | number): void {
  if (typeof window === "undefined") return;
  const lenis = window.__jggLenis;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "auto" });
    return;
  }
  const el = document.querySelector(target);
  el?.scrollIntoView({ behavior: "auto" });
}
