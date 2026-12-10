import { useEffect, useState } from "react";
import { ArrowRight, Images, BookOpen } from "lucide-react";

interface PreviewImageItem {
  id: string;
  key: string;
  alt: string;
  url: string;
}

interface PreviewPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  imageCount: number;
  previewImages: PreviewImageItem[];
  createdAt: string;
}

export function LatestPostsStrip() {
  const [posts, setPosts] = useState<PreviewPostItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/posts?limit=3");
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as { posts?: PreviewPostItem[] };
          if (active && Array.isArray(data.posts)) {
            setPosts(data.posts);
          }
        }
      } catch {
        // Degrade gracefully when offline or empty
      } finally {
        if (active) setLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (loaded && posts.length === 0) {
    return (
      <section
        id="writing"
        aria-labelledby="writing-heading"
        className="bg-[var(--surface-card)] text-[var(--ink-light)] py-16 border-t border-[var(--border-dark)]"
      >
        <div className="site-container flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <span className="font-mono-label text-[var(--accent-primary)]">
              06 · Visual Engineering Log
            </span>
            <h2
              id="writing-heading"
              className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight"
            >
              Field notes, builds & photo albums on R2.
            </h2>
          </div>
          <a
            href="/blog"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-5 py-2.5 text-sm font-medium text-[var(--ink-light)] no-underline hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Open Visual Blog</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      id="writing"
      aria-labelledby="writing-heading"
      className="bg-[var(--surface-card)] text-[var(--ink-light)] py-20 sm:py-24 border-t border-[var(--border-dark)]"
    >
      <div className="site-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono-label text-[var(--accent-primary)]">
              06 · Latest Visual Posts
            </span>
            <h2
              id="writing-heading"
              className="mt-2 text-2xl sm:text-4xl font-semibold tracking-tight"
            >
              Recent albums from the feed.
            </h2>
          </div>
          <a
            href="/blog"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--accent-primary)] no-underline hover:text-[var(--accent-secondary)]"
          >
            <span>Browse all posts</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {!loaded
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="h-72 rounded-[var(--radius-md)] border border-[var(--border-dark)] bg-[var(--surface-night)]/70 animate-pulse"
                />
              ))
            : posts.map((post) => {
                const cover = post.previewImages[0];
                return (
                  <a
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-dark)] bg-[var(--surface-night)] no-underline transition-transform hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-card)]">
                      {cover ? (
                        <img
                          src={cover.url}
                          alt={cover.alt || post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--ink-light-muted)]">
                          <Images className="h-7 w-7 opacity-40" aria-hidden="true" />
                        </div>
                      )}
                      {post.imageCount > 0 && (
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--surface-night)]/85 px-2.5 py-1 font-mono text-[11px] text-[var(--ink-light)] backdrop-blur-sm">
                          <Images className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
                          {post.imageCount}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <time
                          dateTime={post.createdAt}
                          className="font-mono text-[11px] text-[var(--ink-light-muted)]"
                        >
                          {new Date(post.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </time>
                        <h3 className="mt-2 text-lg font-semibold text-[var(--ink-light)] group-hover:text-[var(--accent-primary)]">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-light-muted)]">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                    </div>
                  </a>
                );
              })}
        </div>
      </div>
    </section>
  );
}
