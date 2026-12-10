import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COLLAGE_FRAMES } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "@/styles/scenes.css";

export function WorkCollageTunnel() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === "undefined") return;

    if (reducedMotion) {
      el.style.setProperty("--zoom-outro-progress", "1");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        end: "bottom 55%",
        scrub: true,
        onUpdate: (self) => {
          el.style.setProperty("--zoom-outro-progress", self.progress.toFixed(4));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-labelledby="gallery-heading"
      className="collage-tunnel-section bg-[var(--surface-night)] text-[var(--ink-light)] py-24 sm:py-32 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="max-w-2xl">
          <span className="font-mono-label text-[var(--accent-secondary)]">
            04 · Shipped Craft Atlas
          </span>
          <h2
            id="gallery-heading"
            className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08]"
          >
            Twelve engineering{" "}
            <span className="font-display italic font-normal text-[var(--accent-primary)]">
              primitives
            </span>{" "}
            in depth.
          </h2>
          <p className="mt-4 text-base text-[var(--ink-light-muted)]">
            Pure CSS Z-depth projection driven by a single scrubbed progress variable — zero WebGL,
            zero canvas overhead, and instant static fallback when Reduced Motion is active.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COLLAGE_FRAMES.map((frame, index) => (
            <article
              key={frame.id}
              style={{ "--tile-depth": frame.depth } as React.CSSProperties}
              className="collage-tile flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-dark)] bg-[var(--surface-card)] p-5 min-h-[10.5rem]"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-light-muted)]">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: `${frame.accent}20`,
                    color: frame.accent,
                  }}
                >
                  {frame.tag}
                </span>
              </div>

              <div className="my-4 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-night)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${42 + ((index * 17) % 52)}%`,
                    backgroundColor: frame.accent,
                  }}
                />
              </div>

              <div className="flex items-end justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight text-[var(--ink-light)]">
                  {frame.title}
                </h3>
                <span className="font-mono text-xs text-[var(--accent-primary)] shrink-0">
                  {frame.metric}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
