import { useState } from "react";
import { PhotoLightbox, type HydratedImage } from "./PhotoLightbox";

interface AlbumDetailGalleryProps {
  images: HydratedImage[];
  postTitle: string;
}

export function AlbumDetailGallery({ images, postTitle }: AlbumDetailGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  return (
    <section aria-label="Album photos" className="mt-8">
      <div
        className={`grid gap-3 ${
          images.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
        }`}
      >
        {images.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            aria-label={`Inspect photo ${idx + 1} of ${images.length}: ${img.alt || postTitle}`}
            className="group overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-card)] text-left focus-visible:outline-offset-[-3px]"
          >
            <img
              src={img.url}
              alt={img.alt || `${postTitle} — photo ${idx + 1}`}
              loading={idx < 2 ? "eager" : "lazy"}
              className={`w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                images.length === 1 ? "max-h-[70svh] object-contain bg-[var(--surface-night)]" : "aspect-[4/3]"
              }`}
            />
          </button>
        ))}
      </div>

      <PhotoLightbox
        images={images}
        activeIndex={lightboxIndex}
        postTitle={postTitle}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </section>
  );
}
