import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Send,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { MAX_IMAGES_PER_POST, type AllowedImageMime, type PostStatus } from "@/lib/blog/types";

export interface ComposerImageItem {
  id: string;
  key: string;
  alt: string;
  contentType: AllowedImageMime;
  size: number;
  url: string;
}

export interface EditablePost {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  status: PostStatus;
  coverImageId: string | null;
  images: ComposerImageItem[];
}

interface PostComposerProps {
  editingPost: EditablePost | null;
  onCancelEdit: () => void;
  onSaved: (message: string) => Promise<void> | void;
}

function generateDraftPostId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `post_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
}

export function PostComposer({ editingPost, onCancelEdit, onSaved }: PostComposerProps) {
  const [draftPostId, setDraftPostId] = useState<string>(
    () => editingPost?.id ?? generateDraftPostId(),
  );
  const [title, setTitle] = useState(editingPost?.title ?? "");
  const [description, setDescription] = useState(editingPost?.description ?? "");
  const [tagsInput, setTagsInput] = useState(editingPost?.tags.join(", ") ?? "");
  const [images, setImages] = useState<ComposerImageItem[]>(editingPost?.images ?? []);
  const [coverImageId, setCoverImageId] = useState<string | null>(
    editingPost?.coverImageId ?? editingPost?.images[0]?.id ?? null,
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const resetComposer = () => {
    setDraftPostId(generateDraftPostId());
    setTitle("");
    setDescription("");
    setTagsInput("");
    setImages([]);
    setCoverImageId(null);
    setError(null);
  };

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remainingSlots = MAX_IMAGES_PER_POST - images.length;
    if (remainingSlots <= 0) {
      setError(`Maximum of ${MAX_IMAGES_PER_POST} photos per album reached.`);
      return;
    }

    setError(null);
    setUploading(true);
    const activePostId = editingPost?.id ?? draftPostId;
    const uploaded: ComposerImageItem[] = [];

    try {
      for (const file of files.slice(0, remainingSlots)) {
        const form = new FormData();
        form.append("postId", activePostId);
        form.append("file", file);
        form.append("alt", file.name.replace(/\.[^/.]+$/, ""));

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: form,
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          setError(data?.error ?? `Failed to upload ${file.name}.`);
          continue;
        }

        const data = (await res.json()) as { image: ComposerImageItem };
        uploaded.push(data.image);
      }

      if (uploaded.length > 0) {
        setImages((prev) => {
          const next = [...prev, ...uploaded];
          if (!coverImageId && next[0]) {
            setCoverImageId(next[0].id);
          }
          return next;
        });
      }
    } catch {
      setError("Network error while uploading image(s) to R2.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      if (moved) next.splice(target, 0, moved);
      return next;
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      if (coverImageId === id) {
        setCoverImageId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const updateAlt = (id: string, alt: string) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, alt } : img)));
  };

  const handleSave = async (status: PostStatus) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please add a title before saving.");
      return;
    }

    setError(null);
    setSaving(true);

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const imagePayload = images.map(({ id, key, alt, contentType, size }) => ({
      id,
      key,
      alt,
      contentType,
      size,
    }));

    try {
      const isEditing = editingPost !== null;
      const endpoint = isEditing
        ? `/api/admin/posts/${encodeURIComponent(editingPost.id)}`
        : "/api/admin/posts";

      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                title: cleanTitle,
                description,
                tags: parsedTags,
                status,
                coverImageId,
                images: imagePayload,
              }
            : {
                id: draftPostId,
                title: cleanTitle,
                description,
                tags: parsedTags,
                status,
                coverImageId,
                images: imagePayload,
              },
        ),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Failed to save album post.");
        setSaving(false);
        return;
      }

      const actionLabel = isEditing
        ? `Updated "${cleanTitle}" (${status}).`
        : status === "published"
          ? `Published "${cleanTitle}" to the live R2 feed.`
          : `Saved draft "${cleanTitle}".`;

      if (isEditing) {
        onCancelEdit();
      } else {
        resetComposer();
      }

      await onSaved(actionLabel);
    } catch {
      setError("Network error while saving post.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="composer-heading"
      data-hydrated={hydrated ? "true" : "false"}
      className="rounded-[var(--radius-lg)] border border-[var(--border-dark-strong)] bg-[var(--surface-card)] p-5 sm:p-7 shadow-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-dark)] pb-4">
        <div>
          <span className="font-mono-label text-[var(--accent-primary)]">
            {editingPost ? "Edit Existing Album" : "Create Album Post"}
          </span>
          <h2 id="composer-heading" className="mt-1 text-xl font-semibold text-[var(--ink-light)]">
            {editingPost ? `Editing: ${editingPost.title}` : "What did you ship or capture today?"}
          </h2>
        </div>

        {editingPost && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-3.5 text-xs font-medium text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel Edit</span>
          </button>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="post-title" className="block text-sm font-medium text-[var(--ink-light)]">
            Title
          </label>
          <input
            id="post-title"
            type="text"
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Shipping Astro 7 + R2 visual albums"
            className="mt-1.5 block w-full rounded-xl border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-4 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)] focus:border-[var(--accent-primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="post-description"
            className="block text-sm font-medium text-[var(--ink-light)]"
          >
            Description / Caption
          </label>
          <textarea
            id="post-description"
            rows={4}
            maxLength={10000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write the story, build notes, or context behind these photos..."
            className="mt-1.5 block w-full rounded-xl border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-4 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)] focus:border-[var(--accent-primary)]"
          />
        </div>

        <div>
          <label htmlFor="post-tags" className="block text-sm font-medium text-[var(--ink-light)]">
            Tags (comma-separated, optional)
          </label>
          <input
            id="post-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="cloudflare, astro, design, studio"
            className="mt-1.5 block w-full rounded-xl border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-4 py-2.5 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)] focus:border-[var(--accent-primary)]"
          />
        </div>

        {/* Drag-and-drop multi-image R2 upload zone */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--ink-light)]">
              Album Photos ({images.length} / {MAX_IMAGES_PER_POST})
            </span>
            <span className="font-mono text-[11px] text-[var(--ink-light-muted)]">
              JPEG, PNG, WebP, AVIF · max 10 MB each
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void uploadFiles(e.dataTransfer.files);
            }}
            className={`mt-2 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging
                ? "border-[var(--accent-secondary)] bg-[var(--accent-primary)]/10"
                : "border-[var(--border-dark-strong)] bg-[var(--surface-night)]/70"
            }`}
          >
            <input
              ref={fileInputRef}
              id="album-photo-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={(e) => {
                if (e.target.files) {
                  void uploadFiles(e.target.files);
                }
              }}
              className="sr-only"
            />
            {uploading ? (
              <div className="flex items-center gap-2 text-sm text-[var(--accent-primary)]">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Uploading directly to Cloudflare R2...</span>
              </div>
            ) : (
              <>
                <ImagePlus className="h-7 w-7 text-[var(--accent-primary)]" aria-hidden="true" />
                <p className="mt-2 text-sm text-[var(--ink-light)]">
                  Drop photos here or{" "}
                  <label
                    htmlFor="album-photo-upload"
                    className="cursor-pointer font-semibold text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-secondary)]"
                  >
                    choose files
                  </label>
                </p>
                <p className="mt-1 text-xs text-[var(--ink-light-muted)]">
                  Magic-byte verified on the Worker before writing to R2.
                </p>
              </>
            )}
          </div>

          {/* Reorderable uploaded images grid */}
          {images.length > 0 && (
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {images.map((img, idx) => {
                const isCover = coverImageId === img.id;
                return (
                  <li
                    key={img.id}
                    className={`overflow-hidden rounded-xl border bg-[var(--surface-night)] ${
                      isCover
                        ? "border-[var(--accent-primary)]"
                        : "border-[var(--border-dark)]"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/40">
                      <img
                        src={img.url}
                        alt={img.alt || `Upload ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {isCover && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--surface-night)]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          Cover
                        </span>
                      )}
                    </div>

                    <div className="p-3 space-y-2">
                      <input
                        type="text"
                        aria-label={`Alt text for photo ${idx + 1}`}
                        value={img.alt}
                        onChange={(e) => updateAlt(img.id, e.target.value)}
                        placeholder="Photo caption / alt text"
                        className="w-full rounded-lg border border-[var(--border-dark)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]"
                      />
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            aria-label={`Move photo ${idx + 1} left`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-dark)] text-[var(--ink-light)] hover:border-[var(--accent-primary)] disabled:opacity-35"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            aria-label={`Move photo ${idx + 1} right`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-dark)] text-[var(--ink-light)] hover:border-[var(--accent-primary)] disabled:opacity-35"
                          >
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCoverImageId(img.id)}
                            className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-medium ${
                              isCover
                                ? "bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                                : "border border-[var(--border-dark)] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
                            }`}
                          >
                            <Star className="h-3 w-3" aria-hidden="true" />
                            <span>Cover</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeImage(img.id)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-950/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-dark)] pt-4">
          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleSave("draft")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-5 py-2.5 text-sm font-medium text-[var(--ink-light)] hover:border-[var(--accent-primary)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleSave("published")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--surface-night)] hover:bg-[var(--accent-secondary)] disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{editingPost ? "Save & Publish" : "Publish Post"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
