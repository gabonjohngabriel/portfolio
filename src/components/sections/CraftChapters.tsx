import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
import { CRAFT_CHAPTERS, type CraftChapterItem } from "@/data/chapters";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "@/styles/scenes.css";

function CraftChapterCard({
  chapter,
  onActivate,
}: {
  chapter: CraftChapterItem;
  onActivate: (id: string) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === "undefined") return;

    if (reducedMotion) {
      el.style.setProperty("--chapter-progress", "1");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 82%",
        end: "center 42%",
        scrub: true,
        onEnter: () => onActivate(chapter.id),
        onEnterBack: () => onActivate(chapter.id),
        onUpdate: (self) => {
          el.style.setProperty("--chapter-progress", self.progress.toFixed(4));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [chapter.id, onActivate, reducedMotion]);

  return (
    <article
      ref={cardRef}
      id={chapter.id}
      style={{ "--chapter-accent": chapter.accent } as React.CSSProperties}
      className="portfolio-chapter rounded-[var(--radius-lg)] border bg-white p-7 sm:p-9 shadow-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono-label inline-flex items-center gap-2 text-[var(--ink-dark)]">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: chapter.accent }}
            aria-hidden="true"
          />
          {chapter.index} · {chapter.discipline}
        </span>
        <div className="text-right">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-dark-muted)]">
            {chapter.metricLabel}
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--ink-dark)]">
            {chapter.metricValue}
          </span>
        </div>
      </div>

      <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-[var(--surface-cream-muted)]">
        <div className="chapter-progress-bar h-full w-full" />
      </div>

      <h3 className="mt-6 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-dark)]">
        {chapter.headline}
      </h3>
      <p className="mt-4 text-base leading-relaxed text-[var(--ink-dark-muted)]">
        {chapter.summary}
      </p>

      <ul className="mt-6 space-y-2.5 border-t border-[var(--border-light)] pt-5">
        {chapter.deliverables.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--ink-dark)]">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: chapter.accent }}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function CraftChapters() {
  const [activeId, setActiveId] = useState<string>(CRAFT_CHAPTERS[0]?.id ?? "");

  return (
    <section
      id="craft"
      aria-labelledby="craft-heading"
      className="bg-[var(--surface-cream)] text-[var(--ink-dark)] py-20 sm:py-28 border-t border-[var(--border-light)]"
    >
      <div className="site-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Sticky Left Narrative Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <span className="font-mono-label text-[var(--accent-emerald-deep)]">
            02 · Craft Disciplines
          </span>
          <h2
            id="craft-heading"
            className="mt-4 text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08]"
          >
            Four layers of{" "}
            <span className="font-display italic font-normal text-[var(--accent-emerald-deep)]">
              execution
            </span>{" "}
            from pixel to Worker.
          </h2>
          <p className="mt-5 text-base text-[var(--ink-dark-muted)] leading-relaxed">
            Each discipline owns its contract cleanly — CSS variables drive compositor motion,
            TypeScript schemas validate every request, and automated tests verify every slice.
          </p>

          <ol className="mt-8 space-y-2 border-t border-[var(--border-light)] pt-6">
            {CRAFT_CHAPTERS.map((chapter) => {
              const isActive = activeId === chapter.id;
              return (
                <li key={chapter.id}>
                  <a
                    href={`#${chapter.id}`}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm no-underline transition-colors ${
                      isActive
                        ? "bg-[var(--ink-dark)] text-[var(--ink-light)] font-medium"
                        : "text-[var(--ink-dark-muted)] hover:bg-[var(--surface-cream-muted)] hover:text-[var(--ink-dark)]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: chapter.accent }}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs opacity-75">{chapter.index}</span>
                      <span>{chapter.discipline}</span>
                    </span>
                    <span className="font-mono text-[11px] opacity-80">
                      {chapter.metricValue}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Scrolling Discipline Chapters */}
        <div className="lg:col-span-7 flex flex-col gap-7">
          {CRAFT_CHAPTERS.map((chapter) => (
            <CraftChapterCard
              key={chapter.id}
              chapter={chapter}
              onActivate={setActiveId}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
