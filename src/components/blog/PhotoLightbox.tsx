import { useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface HydratedImage {
  id: string;
  key: string;
  alt: string;
  url: string;
}

interface PhotoLightboxProps {
  images: HydratedImage[];
  activeIndex: number | null;
  postTitle: string;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
}

export function PhotoLightbox({
  images,
  activeIndex,
  postTitle,
  onClose,
  onIndexChange,
}: PhotoLightboxProps) {
  const isOpen = activeIndex !== null && images.length > 0;
  const safeIndex =
    activeIndex !== null && images.length > 0
      ? ((activeIndex % images.length) + images.length) % images.length
      : 0;
  const current = isOpen ? images[safeIndex] : null;

  useEffect(() => {
    if (!isOpen || images.length <= 1) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndexChange((safeIndex + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndexChange((safeIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, images.length, safeIndex, onIndexChange]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-6 text-[var(--ink-light)]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="truncate text-sm sm:text-base font-semibold text-[var(--ink-light)]">
                {postTitle}
              </Dialog.Title>
              <p className="font-mono text-xs text-[var(--ink-light-muted)]">
                Photo {safeIndex + 1} of {images.length}
              </p>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close photo lightbox"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-card)] text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
            {images.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => onIndexChange((safeIndex - 1 + images.length) % images.length)}
                className="absolute left-1 sm:left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)]/85 text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            {current && (
              <img
                src={current.url}
                alt={current.alt || `${postTitle} — photo ${safeIndex + 1}`}
                className="max-h-[76svh] max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}

            {images.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => onIndexChange((safeIndex + 1) % images.length)}
                className="absolute right-1 sm:right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-dark-strong)] bg-[var(--surface-night)]/85 text-[var(--ink-light)] hover:border-[var(--accent-primary)]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mx-auto max-w-2xl text-center text-xs sm:text-sm text-[var(--ink-light-muted)]">
            {current?.alt ? current.alt : "Use Left/Right arrow keys or Escape to close."}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
