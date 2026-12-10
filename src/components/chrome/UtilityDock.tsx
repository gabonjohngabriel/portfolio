import { useEffect, useState } from "react";
import { ArrowUp, Sparkles, PauseCircle } from "lucide-react";
import { useMotionPrefs } from "@/hooks/useReducedMotion";
import { scrollToTarget } from "@/hooks/useLenis";

export function UtilityDock() {
  const { reducedMotion, toggleReducedMotion } = useMotionPrefs();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      setShowTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <aside
      aria-label="Page controls"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)]/92 p-1.5 shadow-xl backdrop-blur-md"
    >
      <button
        type="button"
        onClick={toggleReducedMotion}
        aria-pressed={reducedMotion}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-colors ${
          reducedMotion
            ? "bg-[var(--accent-secondary)] text-[var(--surface-night)] font-semibold"
            : "bg-[var(--surface-card)] text-[var(--ink-light)] hover:text-[var(--accent-primary)]"
        }`}
      >
        {reducedMotion ? (
          <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
        )}
        <span>{reducedMotion ? "Motion Reduced" : "Reduce Motion"}</span>
      </button>

      {showTop && (
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label="Scroll back to top"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-card)] text-[var(--ink-light)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--surface-night)]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </aside>
  );
}
