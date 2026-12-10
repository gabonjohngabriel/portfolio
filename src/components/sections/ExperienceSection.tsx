import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE, type ExperienceEntry } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import "@/styles/scenes.css";

function ExperiencePanel({ entry }: { entry: ExperienceEntry }) {
  const panelRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = panelRef.current;
    if (!el || typeof window === "undefined") return;

    if (reducedMotion) {
      el.style.setProperty("--exp-progress", "1");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 86%",
        end: "top 48%",
        scrub: true,
        onUpdate: (self) => {
          el.style.setProperty("--exp-progress", self.progress.toFixed(4));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <article
      ref={panelRef}
      className="experience-panel grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[var(--radius-lg)] border border-[var(--border-light)] bg-white p-6 sm:p-8"
    >
      <div className="lg:col-span-4">
        <p className="font-mono text-xs font-semibold text-[var(--accent-emerald-deep)]">
          {entry.period}
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink-dark)]">
          {entry.role}
        </h3>
        <p className="mt-1 text-sm font-medium text-[var(--ink-dark-muted)]">
          {entry.organization} · {entry.location}
        </p>
      </div>

      <div className="lg:col-span-8">
        <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-dark)]">
          {entry.summary}
        </p>

        <ul className="mt-4 space-y-2 text-sm text-[var(--ink-dark-muted)]">
          {entry.impact.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-emerald-deep)]"
                aria-hidden="true"
              />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-2">
          {entry.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--border-light)] bg-[var(--surface-cream)] px-3 py-1 font-mono text-xs text-[var(--ink-dark)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="bg-[var(--surface-cream)] text-[var(--ink-dark)] py-24 sm:py-32 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="max-w-2xl">
          <span className="font-mono-label text-[var(--accent-emerald-deep)]">
            05 · Experience Timeline
          </span>
          <h2
            id="experience-heading"
            className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08]"
          >
            Roles focused on{" "}
            <span className="font-display italic font-normal text-[var(--accent-emerald-deep)]">
              measurable
            </span>{" "}
            product outcomes.
          </h2>
        </div>

        <div className="mt-12 flex flex-col gap-5">
          {PROFILE.experience.map((entry) => (
            <ExperiencePanel key={entry.id} entry={entry} />
          ))}
        </div>
      </div>
    </section>
  );
}
