import { describe, expect, it } from "vitest";
import { PROFILE } from "@/data/profile";
import { CRAFT_CHAPTERS } from "@/data/chapters";
import { COLLAGE_FRAMES, FEATURED_PROJECTS, PROJECT_CATEGORIES } from "@/data/projects";

describe("portfolio placeholder data integrity", () => {
  it("provides complete profile metadata and required static contact links", () => {
    expect(PROFILE.name).toBe("John Gabriel Gabon");
    expect(PROFILE.heroLines.length).toBeGreaterThanOrEqual(2);
    expect(PROFILE.principles).toHaveLength(3);
    expect(PROFILE.experience).toHaveLength(4);
    expect(PROFILE.testimonials).toHaveLength(3);

    const linkIds = PROFILE.contactLinks.map((link) => link.id);
    expect(linkIds).toEqual(expect.arrayContaining(["email", "github", "linkedin", "resume"]));
    expect(PROFILE.contactLinks.find((l) => l.id === "email")?.href).toMatch(/^mailto:/);
  });

  it("defines 4 unique green-spectrum craft chapters", () => {
    expect(CRAFT_CHAPTERS).toHaveLength(4);
    const ids = new Set(CRAFT_CHAPTERS.map((c) => c.id));
    expect(ids.size).toBe(4);
    for (const chapter of CRAFT_CHAPTERS) {
      expect(chapter.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(chapter.deliverables.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("defines 6 unique featured projects across valid categories and 12 collage frames", () => {
    expect(FEATURED_PROJECTS).toHaveLength(6);
    const slugs = new Set(FEATURED_PROJECTS.map((p) => p.slug));
    expect(slugs.size).toBe(FEATURED_PROJECTS.length);

    for (const project of FEATURED_PROJECTS) {
      expect(PROJECT_CATEGORIES).toContain(project.category);
      expect(project.summary.length).toBeGreaterThan(20);
      expect(project.architectureNotes.length).toBeGreaterThanOrEqual(2);
      expect(project.stack.length).toBeGreaterThanOrEqual(2);
    }

    expect(COLLAGE_FRAMES).toHaveLength(12);
    const frameIds = new Set(COLLAGE_FRAMES.map((f) => f.id));
    expect(frameIds.size).toBe(12);
  });
});
