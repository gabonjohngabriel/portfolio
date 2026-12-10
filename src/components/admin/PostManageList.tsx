import { useState } from "react";
import { ArrowUpRight, Edit3, Images, Trash2, Check, Globe, FileEdit } from "lucide-react";
import type { PostStatus } from "@/lib/blog/types";

export interface AdminPostListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  status: PostStatus;
  imageCount: number;
  previewImages: Array<{ id: string; url: string; alt: string }>;
  createdAt: string;
  updatedAt: string;
}

interface PostManageListProps {
  posts: AdminPostListItem[];
  onEdit: (id: string) => void;
  onToggleStatus: (post: AdminPostListItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PostManageList({
  posts,
  onEdit,
  onToggleStatus,
  onDelete,
}: PostManageListProps) {
  const [filter, setFilter] = useState<"all" | PostStatus>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = filter === "all" ? posts : posts.filter((p) => p.status === filter);

  return (
    <section aria-labelledby="manage-posts-heading" className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono-label text-[var(--accent-secondary)]">R2 Library</span>
          <h2 id="manage-posts-heading" className="mt-1 text-2xl font-semibold text-[var(--ink-light)]">
            Your Album Posts ({posts.length})
          </h2>
        </div>

        <div role="group" aria-label="Filter posts by status" className="flex items-center gap-2">
          {(["all", "published", "draft"] as const).map((statusOption) => (
            <button
              key={statusOption}
              type="button"
              aria-pressed={filter === statusOption}
              onClick={() => setFilter(statusOption)}
              className={`inline-flex min-h-[38px] items-center rounded-full px-3.5 text-xs font-medium capitalize transition-colors ${
                filter === statusOption
                  ? "bg-[var(--accent-primary)] text-[var(--surface-night)] font-semibold"
                  : "border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
              }`}
            >
              {statusOption}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div
          role="status"
          className="mt-6 rounded-[var(--radius-lg)] border border-[var(--border-dark)] bg-[var(--surface-card)] p-8 text-center text-sm text-[var(--ink-light-muted)]"
        >
          No {filter === "all" ? "" : `${filter} `}posts yet. Use the composer above to publish your
          first visual album.
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-4">
          {visible.map((post) => {
            const cover = post.previewImages[0];
            const isConfirming = confirmDeleteId === post.id;
            const isBusy = busyId === post.id;

            return (
              <li
                key={post.id}
                className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-dark)] bg-[var(--surface-card)] p-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--border-dark)] bg-[var(--surface-night)]">
                    {cover ? (
                      <img
                        src={cover.url}
                        alt={cover.alt || post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--ink-light-muted)]">
                        <Images className="h-5 w-5 opacity-45" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                          post.status === "published"
                            ? "bg-[var(--accent-primary)]/18 text-[var(--accent-primary)]"
                            : "bg-amber-400/15 text-amber-300"
                        }`}
                      >
                        {post.status === "published" ? (
                          <Globe className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <FileEdit className="h-3 w-3" aria-hidden="true" />
                        )}
                        {post.status}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--ink-light-muted)]">
                        {post.imageCount} {post.imageCount === 1 ? "photo" : "photos"}
                      </span>
                      <time
                        dateTime={post.createdAt}
                        className="font-mono text-[11px] text-[var(--ink-light-muted)]"
                      >
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </time>
                    </div>

                    <h3 className="mt-1.5 truncate text-base font-semibold text-[var(--ink-light)]">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-1 line-clamp-1 text-xs text-[var(--ink-light-muted)]">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`/blog/${post.slug}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[var(--border-dark)] bg-[var(--surface-night)] px-3 text-xs font-medium text-[var(--ink-light)] no-underline hover:border-[var(--accent-primary)]"
                  >
                    <span>{post.status === "draft" ? "Preview" : "View"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onEdit(post.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[var(--border-dark)] bg-[var(--surface-night)] px-3 text-xs font-medium text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setBusyId(post.id);
                      void onToggleStatus(post).finally(() => setBusyId(null));
                    }}
                    className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--border-dark)] bg-[var(--surface-night)] px-3 text-xs font-medium text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                  >
                    {post.status === "published" ? "Unpublish" : "Publish"}
                  </button>

                  {isConfirming ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setBusyId(post.id);
                        void onDelete(post.id).finally(() => {
                          setBusyId(null);
                          setConfirmDeleteId(null);
                        });
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-red-600 px-3.5 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirm Delete</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Delete ${post.title}`}
                      onClick={() => setConfirmDeleteId(post.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-400/30 text-red-300 hover:bg-red-950/60"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
