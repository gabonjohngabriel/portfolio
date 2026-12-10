import type { HydratedImage } from "./PhotoLightbox";

interface PhotoCollageGridProps {
  images: HydratedImage[];
  totalCount?: number;
  postTitle: string;
  onSelectPhoto: (index: number) => void;
}

export function PhotoCollageGrid({
  images,
  totalCount,
  postTitle,
  onSelectPhoto,
}: PhotoCollageGridProps) {
  if (images.length === 0) return null;

  const visible = images.slice(0, 4);
  const total = Math.max(totalCount ?? images.length, images.length);
  const overflowCount = Math.max(0, total - 4);

  if (visible.length === 1) {
    const img = visible[0]!;
    return (
      <div className="overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)]">
        <button
          type="button"
          onClick={() => onSelectPhoto(0)}
          aria-label={`Open photo 1 of ${total}: ${img.alt || postTitle}`}
          className="group block w-full overflow-hidden focus-visible:outline-offset-[-3px]"
        >
          <img
            src={img.url}
            alt={img.alt || postTitle}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>
      </div>
    );
  }

  if (visible.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)]">
        {visible.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => onSelectPhoto(idx)}
            aria-label={`Open photo ${idx + 1} of ${total}: ${img.alt || postTitle}`}
            className="group relative block overflow-hidden focus-visible:outline-offset-[-3px]"
          >
            <img
              src={img.url}
              alt={img.alt || `${postTitle} — photo ${idx + 1}`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
            />
          </button>
        ))}
      </div>
    );
  }

  if (visible.length === 3) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)] h-[22rem] sm:h-[26rem]">
        <button
          type="button"
          onClick={() => onSelectPhoto(0)}
          aria-label={`Open photo 1 of ${total}: ${visible[0]!.alt || postTitle}`}
          className="group row-span-2 block h-full w-full overflow-hidden focus-visible:outline-offset-[-3px]"
        >
          <img
            src={visible[0]!.url}
            alt={visible[0]!.alt || `${postTitle} — photo 1`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
          />
        </button>
        {visible.slice(1).map((img, offset) => {
          const idx = offset + 1;
          return (
            <button
              key={img.id}
              type="button"
              onClick={() => onSelectPhoto(idx)}
              aria-label={`Open photo ${idx + 1} of ${total}: ${img.alt || postTitle}`}
              className="group block h-full w-full overflow-hidden focus-visible:outline-offset-[-3px]"
            >
              <img
                src={img.url}
                alt={img.alt || `${postTitle} — photo ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
              />
            </button>
          );
        })}
      </div>
    );
  }

  // 4 or 4+ photos with "+N" overflow overlay on the 4th tile
  return (
    <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-xl border border-[var(--border-dark)] bg-[var(--surface-night)]">
      {visible.map((img, idx) => {
        const showOverflow = idx === 3 && overflowCount > 0;
        return (
          <button
            key={img.id}
            type="button"
            onClick={() => onSelectPhoto(idx)}
            aria-label={
              showOverflow
                ? `Open photo ${idx + 1} of ${total} (${overflowCount} more photos)`
                : `Open photo ${idx + 1} of ${total}: ${img.alt || postTitle}`
            }
            className="group relative block overflow-hidden focus-visible:outline-offset-[-3px]"
          >
            <img
              src={img.url}
              alt={img.alt || `${postTitle} — photo ${idx + 1}`}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
            />
            {showOverflow && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/62 text-2xl sm:text-3xl font-semibold text-[var(--ink-light)] backdrop-blur-[2px]">
                +{overflowCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
