import { useRef } from "react";
import { ArrowDownRight, BookOpen, MapPin, Terminal } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { usePointerVars } from "@/hooks/usePointerVars";
import { scrollToTarget } from "@/hooks/useLenis";
import "@/styles/opening.css";

export function OpeningHero() {
  const sectionRef = useRef<HTMLElement>(null);
  usePointerVars(sectionRef, { xVar: "--opening-x", yVar: "--opening-y" });

  let wordCursor = 0;

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative min-h-[100svh] flex items-center bg-[var(--surface-night)] text-[var(--ink-light)] pt-24 pb-16 overflow-x-clip opening-grid-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(62% 52% at 78% 24%, rgba(52, 211, 153, 0.14) 0%, rgba(11, 19, 15, 0) 70%)",
        }}
      />

      <div className="site-container relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--ink-light-muted)]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-3.5 py-1.5 text-[var(--ink-light)]">
              <span
                className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]"
                aria-hidden="true"
              />
              {PROFILE.availability}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              {PROFILE.location}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.03em] leading-[1.04]">
            {PROFILE.heroLines.map((line, lineIdx) => {
              const words = line.split(" ");
              return (
                <span key={line} className="block">
                  {words.map((word) => {
                    const idx = wordCursor++;
                    const isAccentWord = lineIdx === 2;
                    return (
                      <span key={`${lineIdx}-${idx}`} className="opening-word-mask mr-[0.26em]">
                        <span
                          className={`opening-word ${
                            isAccentWord
                              ? "font-display italic font-normal text-[var(--accent-primary)]"
                              : ""
                          }`}
                          style={{ "--word-index": idx } as React.CSSProperties}
                        >
                          {word}
                        </span>
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-[var(--ink-light-muted)] leading-relaxed">
            {PROFILE.heroSubline}
          </p>

          <p className="font-mono text-xs sm:text-sm text-[var(--accent-secondary)]">
            {PROFILE.heroFact}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#work");
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--surface-night)] no-underline transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent-secondary)]"
            >
              <span>Inspect Featured Work</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/blog"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-6 py-3 text-sm font-medium text-[var(--ink-light)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Browse Visual Blog</span>
            </a>
          </div>
        </div>

        {/* Architectural Blueprint Telemetry Visual — pointer-reactive stage */}
        <div className="lg:col-span-5">
          <div className="opening-parallax-stage rounded-[var(--radius-lg)] border border-[var(--border-dark-strong)] bg-[var(--surface-card)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-dark)] pb-4">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="font-mono text-xs text-[var(--ink-light)]">
                  architecture.blueprint
                </span>
              </div>
              <span className="rounded-full bg-[var(--surface-night)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-secondary)]">
                Astro + Workers + R2
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)] p-4">
                <span className="font-mono-label text-[var(--ink-light-muted)]">Portfolio</span>
                <p className="mt-2 text-2xl font-semibold text-[var(--ink-light)]">Static</p>
                <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
                  Workers Static Assets · 0ms origin hop
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)] p-4">
                <span className="font-mono-label text-[var(--ink-light-muted)]">Album Blog</span>
                <p className="mt-2 text-2xl font-semibold text-[var(--accent-primary)]">R2-Only</p>
                <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
                  ETag locked JSON + immutable media
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)] p-4 font-mono text-xs leading-relaxed">
              <div className="flex items-center justify-between text-[var(--ink-light-muted)]">
                <span>Surface Rhythm</span>
                <span className="text-[var(--accent-secondary)]">AA 11.4:1+</span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2" aria-hidden="true">
                <span className="h-7 rounded-md bg-[#0b130f] border border-white/15" />
                <span className="h-7 rounded-md bg-[#131f19] border border-white/15" />
                <span className="h-7 rounded-md bg-[#f5f7f2]" />
                <span className="h-7 rounded-md bg-[#34d399]" />
                <span className="h-7 rounded-md bg-[#a3e635]" />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-dark)] pt-3 text-[11px] text-[var(--ink-light-muted)]">
                <span>Author · {PROFILE.name}</span>
                <span className="text-[var(--accent-primary)]">Reduced-Motion Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
