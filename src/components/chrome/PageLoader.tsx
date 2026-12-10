import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "@/styles/loader.css";

const LOADER_SEEN_KEY = "jgg:loader-seen";

interface PageLoaderProps {
  onComplete?: () => void;
}

export function PageLoader({ onComplete }: PageLoaderProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "peeling" | "done">("done");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (reducedMotion) {
      document.documentElement.style.setProperty("--opening-reveal-delay", "0ms");
      setPhase("done");
      onComplete?.();
      return;
    }

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(LOADER_SEEN_KEY) === "1";
    } catch {
      alreadySeen = true;
    }

    if (alreadySeen) {
      document.documentElement.style.setProperty("--opening-reveal-delay", "0ms");
      setPhase("done");
      onComplete?.();
      return;
    }

    document.documentElement.style.setProperty("--opening-reveal-delay", "320ms");
    setPhase("idle");

    const startPeelTimer = window.setTimeout(() => {
      setPhase("peeling");
    }, 260);

    const finishTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(LOADER_SEEN_KEY, "1");
      } catch {
        // Ignore storage restriction
      }
      setPhase("done");
      onComplete?.();
    }, 1000);

    return () => {
      window.clearTimeout(startPeelTimer);
      window.clearTimeout(finishTimer);
    };
  }, [reducedMotion, onComplete]);

  if (phase === "done") return null;

  return (
    <div
      className={`page-loader ${phase === "peeling" ? "page-loader--peeling" : ""}`}
      role="status"
      aria-label="Loading portfolio"
      data-testid="page-loader"
    >
      <div className="flex flex-col items-center gap-4 text-center px-6">
        <span className="font-mono-label text-[var(--accent-secondary)]">
          John Gabriel Gabon · Portfolio
        </span>
        <div className="h-[2px] w-40 overflow-hidden rounded-full bg-[var(--border-dark)]">
          <div className="h-full w-full bg-[var(--accent-primary)] origin-left transition-transform duration-300" />
        </div>
      </div>
    </div>
  );
}
