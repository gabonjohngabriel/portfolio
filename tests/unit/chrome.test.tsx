import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MotionPrefsProvider } from "@/hooks/useReducedMotion";
import { Navbar } from "@/components/chrome/Navbar";
import { UtilityDock } from "@/components/chrome/UtilityDock";
import { PageLoader } from "@/components/chrome/PageLoader";

describe("global chrome components", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.documentElement.dataset.reducedMotion = "false";
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  it("renders navbar section links plus Blog link and updates --nav-progress on scroll", () => {
    render(
      <MotionPrefsProvider>
        <Navbar activeRoute="home" />
      </MotionPrefsProvider>,
    );

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "#about");
    expect(screen.getByRole("link", { name: "Craft" })).toHaveAttribute("href", "#craft");
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("href", "#work");
    const blogLinks = screen.getAllByRole("link", { name: /Blog/i });
    expect(blogLinks.some((link) => link.getAttribute("href") === "/blog")).toBe(true);
    expect(document.documentElement.style.getPropertyValue("--nav-progress")).toBe("0.0000");
  });

  it("toggles Reduced Motion with aria-pressed in UtilityDock", () => {
    render(
      <MotionPrefsProvider>
        <UtilityDock />
      </MotionPrefsProvider>,
    );

    const button = screen.getByRole("button", { name: /Reduce Motion/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(button);
    expect(screen.getByRole("button", { name: /Motion Reduced/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(document.documentElement.dataset.reducedMotion).toBe("true");
  });

  it("skips PageLoader immediately when session already saw it", () => {
    window.sessionStorage.setItem("jgg:loader-seen", "1");
    const onComplete = vi.fn();

    render(
      <MotionPrefsProvider>
        <PageLoader onComplete={onComplete} />
      </MotionPrefsProvider>,
    );

    expect(screen.queryByTestId("page-loader")).toBeNull();
    expect(onComplete).toHaveBeenCalled();
  });
});
