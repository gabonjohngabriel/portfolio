import { useRef } from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  MotionPrefsProvider,
  REDUCED_MOTION_STORAGE_KEY,
  useMotionPrefs,
} from "@/hooks/useReducedMotion";
import { usePointerVars } from "@/hooks/usePointerVars";

function MotionHarness() {
  const { reducedMotion, toggleReducedMotion, resetReducedMotion } = useMotionPrefs();
  const boxRef = useRef<HTMLDivElement>(null);
  usePointerVars(boxRef, { xVar: "--test-x", yVar: "--test-y" });

  return (
    <div>
      <span data-testid="motion-state">{reducedMotion ? "reduced" : "full"}</span>
      <button type="button" onClick={toggleReducedMotion}>
        Toggle Motion
      </button>
      <button type="button" onClick={resetReducedMotion}>
        Reset Motion
      </button>
      <div ref={boxRef} data-testid="pointer-target" />
    </div>
  );
}

describe("motion & reduced-motion hooks", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.reducedMotion = "false";
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query === "(pointer: fine)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  it("toggles reduced motion, persists to localStorage, and updates html dataset", () => {
    render(
      <MotionPrefsProvider>
        <MotionHarness />
      </MotionPrefsProvider>,
    );

    expect(screen.getByTestId("motion-state")).toHaveTextContent("full");
    expect(document.documentElement.dataset.reducedMotion).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: "Toggle Motion" }));

    expect(screen.getByTestId("motion-state")).toHaveTextContent("reduced");
    expect(window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY)).toBe("true");
    expect(document.documentElement.dataset.reducedMotion).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Reset Motion" }));
    expect(screen.getByTestId("motion-state")).toHaveTextContent("full");
    expect(window.localStorage.getItem(REDUCED_MOTION_STORAGE_KEY)).toBeNull();
  });

  it("writes normalized pointer CSS variables via rAF and resets under reduced motion", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(16);
      return 1;
    });

    render(
      <MotionPrefsProvider>
        <MotionHarness />
      </MotionPrefsProvider>,
    );

    const target = screen.getByTestId("pointer-target");
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const moveEvent = new MouseEvent("pointermove", { bubbles: true, clientX: 200, clientY: 0 });
    fireEvent(target, moveEvent);
    expect(target.style.getPropertyValue("--test-x")).toBe("1.0000");
    expect(target.style.getPropertyValue("--test-y")).toBe("-1.0000");

    fireEvent.click(screen.getByRole("button", { name: "Toggle Motion" }));
    expect(target.style.getPropertyValue("--test-x")).toBe("0");
    expect(target.style.getPropertyValue("--test-y")).toBe("0");
  });
});
