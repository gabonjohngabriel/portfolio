import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, Quote } from "lucide-react";
import {
  FEATURED_PROJECTS,
  PROJECT_CATEGORIES,
  type FeaturedProject,
  type ProjectCategory,
} from "@/data/projects";
import { PROFILE } from "@/data/profile";
import { usePointerVars } from "@/hooks/usePointerVars";
import { ProjectModal } from "@/components/ui/ProjectModal";
import "@/styles/deck.css";

function ProjectArtboard({ project }: { project: FeaturedProject }) {
  return (
    <div
      className="relative h-56 sm:h-64 w-full overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)] p-5 flex flex-col justify-between"
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `radial-gradient(circle at 82% 20%, ${project.accent}44 0%, transparent 58%)`,
        }}
      />

      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-[var(--ink-light-muted)]">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: project.accent }}
          />
          {project.slug}
        </span>
        <span>{project.year}</span>
      </div>

      {/* Bespoke geometric architecture diagram per variant */}
      <svg
        viewBox="0 0 360 120"
        className="relative z-10 my-2 h-28 w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="8" y="16" width="96" height="88" rx="10" stroke={project.accent} strokeOpacity="0.65" strokeWidth="1.5" />
        <rect x="132" y="16" width="96" height="40" rx="8" fill={project.accent} fillOpacity="0.14" stroke={project.accent} strokeWidth="1.5" />
        <rect x="132" y="64" width="96" height="40" rx="8" stroke="rgba(237,245,239,0.25)" strokeWidth="1.2" />
        <rect x="256" y="16" width="96" height="88" rx="10" stroke="rgba(237,245,239,0.32)" strokeWidth="1.5" />
        <path d="M104 60H132M228 36H256M228 84H256" stroke={project.accent} strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="56" cy="56" r="16" fill={project.accent} fillOpacity="0.18" stroke={project.accent} />
        <rect x="272" y="34" width="64" height="10" rx="4" fill={project.accent} fillOpacity="0.55" />
        <rect x="272" y="54" width="48" height="8" rx="4" fill="rgba(237,245,239,0.22)" />
        <rect x="272" y="70" width="56" height="8" rx="4" fill="rgba(237,245,239,0.16)" />
      </svg>

      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-[var(--ink-light-muted)]">
        <span>{project.outcomes[0]}</span>
        <span style={{ color: project.accent }}>{project.artboardVariant.toUpperCase()}</span>
      </div>
    </div>
  );
}

export function ProjectsShowcase() {
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [modalProject, setModalProject] = useState<FeaturedProject | null>(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const deckRef = useRef<HTMLDivElement>(null);
  usePointerVars(deckRef, { xVar: "--card-x", yVar: "--card-y" });

  const filtered =
    category === "All"
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((project) => project.category === category);

  const safeIndex = filtered.length > 0 ? activeIndex % filtered.length : 0;
  const activeProject = filtered[safeIndex] ?? null;
  const nextPreview =
    filtered.length > 1 ? filtered[(safeIndex + 1) % filtered.length] : null;
  const activeTestimonial = PROFILE.testimonials[testimonialIdx] ?? PROFILE.testimonials[0];

  const handleCategoryChange = (nextCategory: "All" | ProjectCategory) => {
    setCategory(nextCategory);
    setActiveIndex(0);
    setDirection("next");
  };

  const handleStep = (step: "next" | "prev") => {
    if (filtered.length <= 1) return;
    setDirection(step);
    setActiveIndex((prev) =>
      step === "next"
        ? (prev + 1) % filtered.length
        : (prev - 1 + filtered.length) % filtered.length,
    );
  };

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--surface-card)] text-[var(--ink-light)] py-24 sm:py-32 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="font-mono-label text-[var(--accent-primary)]">
              03 · Featured Work Deck
            </span>
            <h2
              id="work-heading"
              className="mt-3 text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08]"
            >
              Shipped systems &{" "}
              <span className="font-display italic font-normal text-[var(--accent-secondary)]">
                case studies
              </span>
              .
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {PROJECT_CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? FEATURED_PROJECTS.length
                  : FEATURED_PROJECTS.filter((p) => p.category === cat).length;
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleCategoryChange(cat)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-[var(--accent-primary)] text-[var(--surface-night)] font-semibold"
                      : "border border-[var(--border-dark-strong)] bg-[var(--surface-night)] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-[11px] opacity-80">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Card Deck */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div ref={deckRef} className="deck-stage lg:col-span-8 relative">
            {nextPreview && (
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-x-4 -bottom-3 h-full rounded-[var(--radius-lg)] border border-[var(--border-dark)] bg-[var(--surface-night)]/65"
              />
            )}

            {activeProject && (
              <article
                key={`${category}-${activeProject.id}`}
                className={`deck-active-card ${
                  direction === "next" ? "deck-active-card--next" : "deck-active-card--prev"
                } relative z-10 flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-dark-strong)] bg-[var(--surface-night)] p-6 sm:p-8 shadow-2xl`}
              >
                <div>
                  <ProjectArtboard project={activeProject} />

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-label text-[var(--accent-primary)]">
                      {activeProject.category} · {safeIndex + 1} / {filtered.length}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[var(--border-dark)] bg-[var(--surface-card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-light-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-light)]">
                    {activeProject.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--ink-light-muted)]">
                    {activeProject.summary}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-dark)] pt-5">
                  <button
                    type="button"
                    onClick={() => setModalProject(activeProject)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--surface-night)] transition-colors hover:bg-[var(--accent-secondary)]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Inspect Case Study</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStep("prev")}
                      aria-label="Previous project"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep("next")}
                      aria-label="Next project"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>

          {/* Right rail: Deck Queue + 1/3 Peer Testimonial Switcher */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            <div className="rounded-[var(--radius-lg)] border border-[var(--border-dark)] bg-[var(--surface-night)] p-5">
              <span className="font-mono-label text-[var(--ink-light-muted)]">
                Deck Index ({filtered.length})
              </span>
              <ul className="mt-4 space-y-1.5">
                {filtered.map((project, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setDirection(idx >= safeIndex ? "next" : "prev");
                          setActiveIndex(idx);
                        }}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                          isCurrent
                            ? "bg-[var(--surface-card-elevated)] text-[var(--ink-light)] font-medium border border-[var(--accent-primary)]/40"
                            : "text-[var(--ink-light-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-light)]"
                        }`}
                      >
                        <span className="truncate">{project.title}</span>
                        <span className="ml-3 font-mono text-[11px] opacity-75">
                          {project.category}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {activeTestimonial && (
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-dark)] bg-[var(--surface-night)] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono-label inline-flex items-center gap-2 text-[var(--accent-secondary)]">
                    <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                    Peer Note {testimonialIdx + 1} / {PROFILE.testimonials.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Previous testimonial"
                      onClick={() =>
                        setTestimonialIdx(
                          (prev) =>
                            (prev - 1 + PROFILE.testimonials.length) %
                            PROFILE.testimonials.length,
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-dark)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next testimonial"
                      onClick={() =>
                        setTestimonialIdx((prev) => (prev + 1) % PROFILE.testimonials.length)
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-dark)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <blockquote className="mt-4 text-sm leading-relaxed text-[var(--ink-light)]">
                  “{activeTestimonial.quote}”
                </blockquote>
                <p className="mt-4 text-xs text-[var(--ink-light-muted)]">
                  <strong className="font-semibold text-[var(--ink-light)]">
                    {activeTestimonial.author}
                  </strong>{" "}
                  · {activeTestimonial.role}, {activeTestimonial.organization}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProjectModal project={modalProject} onClose={() => setModalProject(null)} />
    </section>
  );
}
