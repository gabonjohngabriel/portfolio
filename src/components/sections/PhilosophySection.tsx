import { PROFILE } from "@/data/profile";

export function PhilosophySection() {
  return (
    <section
      id="about"
      aria-labelledby="philosophy-heading"
      className="bg-[var(--surface-cream)] text-[var(--ink-dark)] py-24 sm:py-32 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <span className="font-mono-label inline-flex items-center gap-2 text-[var(--accent-emerald-deep)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-emerald-deep)]" aria-hidden="true" />
              01 · Engineering Philosophy
            </span>
          </div>

          <div className="lg:col-span-8">
            <h2
              id="philosophy-heading"
              className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.12] text-[var(--ink-dark)]"
            >
              {PROFILE.philosophyLead}
            </h2>
            <p className="mt-6 max-w-2xl text-base sm:text-lg text-[var(--ink-dark-muted)] leading-relaxed">
              {PROFILE.philosophyBody}
            </p>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROFILE.principles.map((principle) => (
            <article
              key={principle.id}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-light)] bg-white/75 p-7 transition-colors hover:border-[var(--accent-emerald-deep)]"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--accent-emerald-deep)]">
                  {principle.index}
                </span>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-[var(--ink-dark)]">
                  {principle.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-dark-muted)]">
                  {principle.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
