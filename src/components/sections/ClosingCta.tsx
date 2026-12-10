import { ArrowUpRight, Mail, Code2, Briefcase, FileText } from "lucide-react";
import { PROFILE, type StaticContactLink } from "@/data/profile";

function ContactIcon({ id }: { id: StaticContactLink["id"] }) {
  switch (id) {
    case "email":
      return <Mail className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />;
    case "github":
      return <Code2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />;
    case "linkedin":
      return <Briefcase className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />;
    case "resume":
      return <FileText className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />;
  }
}

export function ClosingCta() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[var(--surface-night)] text-[var(--ink-light)] pt-24 pb-12 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="max-w-3xl">
          <span className="font-mono-label text-[var(--accent-secondary)]">
            07 · Get in Touch
          </span>
          <h2
            id="contact-heading"
            className="mt-4 text-4xl sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.06]"
          >
            {PROFILE.closingHeadline}
          </h2>
          <p className="mt-5 max-w-xl text-base sm:text-lg text-[var(--ink-light-muted)]">
            {PROFILE.closingSubline}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROFILE.contactLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-dark)] bg-[var(--surface-card)] p-5 no-underline transition-colors hover:border-[var(--accent-primary)]"
            >
              <div className="flex items-center justify-between">
                <ContactIcon id={link.id} />
                <ArrowUpRight
                  className="h-4 w-4 text-[var(--ink-light-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-6">
                <span className="block font-mono-label text-[var(--ink-light-muted)]">
                  {link.label}
                </span>
                <span className="mt-1 block truncate text-sm font-medium text-[var(--ink-light)]">
                  {link.handle}
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--border-dark)] pt-8 text-xs text-[var(--ink-light-muted)]">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}. Built with Astro, Cloudflare Workers & R2.
          </p>
          <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-5">
            <a href="#top" className="no-underline hover:text-[var(--ink-light)]">
              Top
            </a>
            <a href="#work" className="no-underline hover:text-[var(--ink-light)]">
              Work
            </a>
            <a href="/blog" className="no-underline hover:text-[var(--accent-primary)]">
              Visual Blog
            </a>
            <a href="/admin" className="no-underline hover:text-[var(--ink-light)]">
              Admin
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
