import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PostFeedCard } from "@/components/blog/PostFeedCard";
import type { HydratedImage } from "@/components/blog/PhotoLightbox";

function makeImages(count: number): HydratedImage[] {
  return Array.from({ length: count }).map((_, idx) => ({
    id: `img-${idx + 1}`,
    key: `media/p1/img-${idx + 1}.png`,
    alt: `Photo ${idx + 1}`,
    url: `/api/media/media/p1/img-${idx + 1}.png`,
  }));
}

describe("Facebook-style PostFeedCard, PhotoCollageGrid & PhotoLightbox", () => {
  it("renders a 4+ collage with +N overflow badge and opens keyboard-navigable lightbox", () => {
    render(
      <PostFeedCard
        post={{
          id: "post-1",
          slug: "studio-snapshots",
          title: "Studio Snapshots",
          description: "Testing a 6-photo album collage.",
          tags: ["studio", "r2"],
          imageCount: 6,
          previewImages: makeImages(4),
          createdAt: "2026-12-10T10:00:00.000Z",
        }}
      />,
    );

    expect(screen.getByText("+2")).toBeVisible();
    expect(screen.getByRole("link", { name: "Studio Snapshots" })).toHaveAttribute(
      "href",
      "/blog/studio-snapshots",
    );

    fireEvent.click(screen.getByRole("button", { name: /Open photo 1 of 6/i }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(screen.getByText("Photo 1 of 4")).toBeVisible();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("Photo 2 of 4")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close photo lightbox" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
