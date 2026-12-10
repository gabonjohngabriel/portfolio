import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X, BookOpen, ArrowUpRight } from "lucide-react";
import { scrollToTarget } from "@/hooks/useLenis";
import { PROFILE } from "@/data/profile";
import "@/styles/loader.css";

interface NavbarProps {
  activeRoute?: "home" | "blog" | "admin";
}

const SECTION_LINKS = [
  { label: "About", href: "#about" },
  { label: "Craft", href: "#craft" },
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

export function Navbar({ activeRoute = "home" }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const navProgress = Math.max(0, Math.min(1, scrollY / 280));
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const scrollProgress = Math.max(0, Math.min(1, scrollY / maxScroll));

      document.documentElement.style.setProperty("--nav-progress", navProgress.toFixed(4));
      document.documentElement.style.setProperty(
        "--scroll-progress",
        scrollProgress.toFixed(4),
      );
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (activeRoute === "home" && href.startsWith("#")) {
      event.preventDefault();
      setMobileOpen(false);
      scrollToTarget(href);
      window.history.replaceState(null, "", href);
    } else {
      setMobileOpen(false);
    }
  };

  return (
    <header className="nav-shell fixed top-0 inset-x-0 z-50">
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <a
          href={activeRoute === "home" ? "#top" : "/"}
          onClick={(e) => activeRoute === "home" && handleAnchorClick(e, "#top")}
          className="nav-ink inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight no-underline"
        >
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--surface-card)] border border-[var(--border-dark-strong)] font-mono text-xs text-[var(--accent-primary)]"
            aria-hidden="true"
          >
            JG
          </span>
          <span>{PROFILE.shortName}</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {SECTION_LINKS.map((item) => {
            const resolvedHref = activeRoute === "home" ? item.href : `/${item.href}`;
            return (
              <a
                key={item.href}
                href={resolvedHref}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="nav-ink rounded-full px-3.5 py-2 text-sm font-medium no-underline transition-colors hover:bg-white/10 hover:text-[var(--accent-primary)]"
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/blog"
            aria-current={activeRoute === "blog" ? "page" : undefined}
            className={`ml-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium no-underline transition-colors ${
              activeRoute === "blog"
                ? "bg-[var(--accent-primary)] text-[var(--surface-night)] font-semibold"
                : "border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Blog</span>
          </a>
        </nav>

        <div className="flex md:hidden items-center gap-2">
          <a
            href="/blog"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] px-3.5 text-xs font-medium text-[var(--ink-light)] no-underline"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Blog</span>
          </a>

          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)]"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col justify-between border-l border-[var(--border-dark)] bg-[var(--surface-night)] p-6 text-[var(--ink-light)] shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="font-mono-label text-[var(--accent-primary)]">
                      Navigation
                    </Dialog.Title>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)]"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav aria-label="Mobile navigation" className="mt-8 flex flex-col gap-2">
                    {SECTION_LINKS.map((item) => {
                      const resolvedHref = activeRoute === "home" ? item.href : `/${item.href}`;
                      return (
                        <a
                          key={item.href}
                          href={resolvedHref}
                          onClick={(e) => handleAnchorClick(e, item.href)}
                          className="flex min-h-[44px] items-center justify-between rounded-xl px-4 text-base font-medium text-[var(--ink-light)] no-underline hover:bg-[var(--surface-card)]"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight
                            className="h-4 w-4 text-[var(--ink-light-muted)]"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                    <a
                      href="/blog"
                      onClick={() => setMobileOpen(false)}
                      className="mt-2 flex min-h-[44px] items-center justify-between rounded-xl bg-[var(--accent-primary)] px-4 text-base font-semibold text-[var(--surface-night)] no-underline"
                    >
                      <span>Visual Blog</span>
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </nav>
                </div>

                <div className="border-t border-[var(--border-dark)] pt-4 text-xs text-[var(--ink-light-muted)]">
                  <p className="font-medium text-[var(--ink-light)]">{PROFILE.name}</p>
                  <p className="mt-1">{PROFILE.location}</p>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
