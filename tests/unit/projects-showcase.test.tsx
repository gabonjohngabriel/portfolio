import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MotionPrefsProvider } from "@/hooks/useReducedMotion";
import { ProjectsShowcase } from "@/components/sections/ProjectsShowcase";

describe("ProjectsShowcase interactive deck, filters, modal & testimonials", () => {
  it("filters projects by category and advances/wraps through the deck", () => {
    render(
      <MotionPrefsProvider>
        <ProjectsShowcase />
      </MotionPrefsProvider>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Canopy Edge Storefront" })).toBeVisible();

    const filterGroup = screen.getByRole("group", { name: /Filter projects by category/i });
    fireEvent.click(within(filterGroup).getByRole("button", { name: /Systems/i }));
    expect(screen.getByRole("heading", { level: 3, name: "R2 Chronicle Engine" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(
      screen.getByRole("heading", { level: 3, name: "Veridian Trace Workbench" }),
    ).toBeVisible();

    // Wraps around back to first Systems project
    fireEvent.click(screen.getByRole("button", { name: "Next project" }));
    expect(screen.getByRole("heading", { level: 3, name: "R2 Chronicle Engine" })).toBeVisible();
  });

  it("opens and closes the Radix case-study modal and cycles testimonials", () => {
    render(
      <MotionPrefsProvider>
        <ProjectsShowcase />
      </MotionPrefsProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Inspect Case Study/i }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(screen.getByText("Architecture Decisions")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close case study" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    expect(screen.getByText(/Peer Note 1 \/ 3/i)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
    expect(screen.getByText(/Peer Note 2 \/ 3/i)).toBeVisible();
  });
});
