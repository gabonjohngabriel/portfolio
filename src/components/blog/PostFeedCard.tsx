import { useState } from "react";
import { ArrowUpRight, Calendar, Images } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { PhotoCollageGrid } from "./PhotoCollageGrid";
import { PhotoLightbox, type HydratedImage } from "./PhotoLightbox";

export interface FeedPostView {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  imageCount: number;
  previewImages: HydratedImage[];
  createdAt: string;
}

export function PostFeedCard({ post }: { post: FeedPostView }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [fullImages, setFullImages] = useState<HydratedImage[] | null>(null);

  const activeImages = fullImages ?? post.previewImages;

  const handleOpenPhoto = (index: number) => {
    setLightboxIndex(index);
    if (!fullImages && post.imageCount > post.previewImages.length) {
      void (async () => {
        try {
          const res = await fetch(`/api/posts/${encodeURIComponent(post.slug)}`);
          if (!res.ok) return;
          const data = (await res.json()) as {
            post?: { images?: HydratedImage[] };
          };
          if (data.post?.images && data.post.images.length > 0) {
            setFullImages(data.post.images);
          }
        } catch {
          // Keep preview images if fetch fails
        }
      })();
    }
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="rounded-[var(--radius-lg)] border border-[var(--border-dark)] bg-[var(--surface-card)] p-5 sm:p-6 shadow-lg">
      {/* Facebook-style author & timestamp header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-primary)]/40 bg-[var(--surface-night)] font-mono text-xs font-semibold text-[var(--accent-primary)]"
          >
            JG
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--ink-light)]">{PROFILE.name}</p>
            <div className="flex items-center gap-2 text-xs text-[var(--ink-light-muted)]">
              <Calendar className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
              <time dateTime={post.createdAt}>{formattedDate}</time>
              {post.imageCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Images className="h-3 w-3" aria-hidden="true" />
                    {post.imageCount} {post.imageCount === 1 ? "photo" : "photos"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <a
          href={`/blog/${post.slug}`}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-3.5 text-xs font-medium text-[var(--ink-light)] no-underline transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <span>Open album</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Title & Description */}
      <div className="mt-4">
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--ink-light)]">
          <a
            href={`/blog/${post.slug}`}
            className="no-underline text-inherit hover:text-[var(--accent-primary)]"
          >
            {post.title}
          </a>
        </h2>
        {post.description && (
          <p className="mt-2.5 whitespace-pre-line text-sm sm:text-base leading-relaxed text-[var(--ink-light-muted)]">
            {post.description}
          </p>
        )}
      </div>

      {post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <a
              key={tag}
              href={`/blog?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-[var(--border-dark)] bg-[var(--surface-night)] px-3 py-1 font-mono text-[11px] text-[var(--accent-primary)] no-underline hover:border-[var(--accent-primary)]"
            >
              #{tag}
            </a>
          ))}
        </div>
      )}

      {/* Smart inline multi-photo collage */}
      {post.previewImages.length > 0 && (
        <div className="mt-5">
          <PhotoCollageGrid
            images={post.previewImages}
            totalCount={post.imageCount}
            postTitle={post.title}
            onSelectPhoto={handleOpenPhoto}
          />
        </div>
      )}

      <PhotoLightbox
        images={activeImages}
        activeIndex={lightboxIndex}
        postTitle={post.title}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </article>
  );
}
