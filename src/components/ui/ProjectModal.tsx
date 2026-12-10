import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, CheckCircle2, Code2, X } from "lucide-react";
import type { FeaturedProject } from "@/data/projects";

interface ProjectModalProps {
  project: FeaturedProject | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  return (
    <Dialog.Root open={project !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border-dark-strong)] bg-[var(--surface-night)] p-6 sm:p-8 text-[var(--ink-light)] shadow-2xl">
          {project && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-dark)] pb-5">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-primary)]">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                  </div>
                  <Dialog.Title className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-light)]">
                    {project.title}
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 text-sm text-[var(--ink-light-muted)]">
                    {project.tagline}
                  </Dialog.Description>
                </div>

                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close case study"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="mt-6 space-y-6">
                <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-light)]">
                  {project.summary}
                </p>

                <div>
                  <h3 className="font-mono-label text-[var(--accent-secondary)]">
                    Architecture Decisions
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {project.architectureNotes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2.5 text-sm text-[var(--ink-light-muted)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[var(--border-dark)] bg-[var(--surface-card)] p-4">
                  <h3 className="font-mono-label text-[var(--accent-primary)]">Measured Outcomes</h3>
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {project.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="rounded-lg bg-[var(--surface-night)] px-3 py-2.5 text-xs font-medium text-[var(--ink-light)]"
                      >
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono-label text-[var(--ink-light-muted)]">Stack</h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-3 py-1 font-mono text-xs text-[var(--ink-light)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-dark)] pt-5">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--surface-night)] no-underline hover:bg-[var(--accent-secondary)]"
                  >
                    <span>Visit Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-5 py-2.5 text-sm font-medium text-[var(--ink-light)] no-underline hover:border-[var(--accent-primary)]"
                  >
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                    <span>Source Code</span>
                  </a>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
