export type ProjectCategory = "Web" | "Systems" | "OSS";

export interface FeaturedProject {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  year: string;
  tagline: string;
  summary: string;
  architectureNotes: string[];
  outcomes: string[];
  stack: string[];
  accent: string;
  artboardVariant: "grid" | "pipeline" | "telemetry" | "mesh" | "terminal" | "vault";
  liveUrl: string;
  repoUrl: string;
}

export interface CollageFrame {
  id: string;
  title: string;
  tag: string;
  accent: string;
  metric: string;
  column: 1 | 2 | 3 | 4;
  depth: number;
}

export const PROJECT_CATEGORIES: readonly ("All" | ProjectCategory)[] = [
  "All",
  "Web",
  "Systems",
  "OSS",
] as const;

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: "proj-canopy-edge",
    slug: "canopy-edge-storefront",
    title: "Canopy Edge Storefront",
    category: "Web",
    year: "2026",
    tagline: "Sub-second hybrid Astro storefront running on Cloudflare Workers Static Assets.",
    summary:
      "Rebuilt a slow monolithic retail storefront into a static-first Astro + React islands experience with selective edge SSR for live inventory and regional pricing.",
    architectureNotes: [
      "Prerendered 94% of catalog routes as static assets while isolating cart and stock checks into lightweight Worker endpoints.",
      "Eliminated layout shifts using build-time self-hosted variable fonts and aspect-ratio reserved media frames.",
      "Enforced keyboard-accessible checkout drawers via Radix primitives and automated Playwright checks.",
    ],
    outcomes: [
      "0.78s median LCP on 4G mobile devices",
      "54% reduction in shipped client JavaScript",
      "+21% mobile checkout completion",
    ],
    stack: ["Astro", "React", "TypeScript", "Cloudflare Workers", "Tailwind v4"],
    accent: "#34d399",
    artboardVariant: "grid",
    liveUrl: "https://example.com/canopy-edge",
    repoUrl: "https://github.com/gabonjohngabriel/canopy-edge",
  },
  {
    id: "proj-r2-chronicle",
    slug: "r2-chronicle-engine",
    title: "R2 Chronicle Engine",
    category: "Systems",
    year: "2026",
    tagline: "Zero-database visual album CMS powered exclusively by Cloudflare R2 & ETag locking.",
    summary:
      "Designed an object-storage-native publishing engine storing post JSON, sorted index manifests, and magic-byte validated media inside a single R2 bucket with optimistic concurrency.",
    architectureNotes: [
      "Guarded index manifest mutations with R2 conditional put (onlyIf.etagMatches) and bounded read-modify-write retries.",
      "Verified uploaded JPEG, PNG, WebP, and AVIF binaries at the byte level before streaming directly to R2.",
      "Implemented stateless HMAC-SHA256 HttpOnly cookie sessions using Web Crypto with zero external auth dependencies.",
    ],
    outcomes: [
      "$0 database overhead for solo publishing workloads",
      "100% orphan-free R2 media cleanup on edit & delete",
      "Immutable 1-year edge caching with 304 ETag revalidation",
    ],
    stack: ["Cloudflare R2", "Workers", "TypeScript", "Zod", "Web Crypto"],
    accent: "#a3e635",
    artboardVariant: "vault",
    liveUrl: "https://example.com/r2-chronicle",
    repoUrl: "https://github.com/gabonjohngabriel/r2-chronicle",
  },
  {
    id: "proj-veridian-trace",
    slug: "veridian-trace-workbench",
    title: "Veridian Trace Workbench",
    category: "Systems",
    year: "2025",
    tagline: "High-density distributed trace & log inspector built for 60fps streaming telemetry.",
    summary:
      "Engineered a flamegraph and structured-log inspection workspace capable of filtering 50,000+ live spans smoothly in the browser.",
    architectureNotes: [
      "Virtualised trace waterfall rows and moved highlight scrubbers onto CSS transforms to avoid style recalculations.",
      "Added deterministic URL-synced filter expressions so engineers can share exact incident views in one link.",
      "Built accessible keyboard shortcuts across timeline zoom, span selection, and payload drawers.",
    ],
    outcomes: [
      "Sustained 60fps scroll on 50k+ trace rows",
      "38% faster mean-time-to-diagnosis reported by SRE teams",
      "Zero critical WCAG audit findings",
    ],
    stack: ["React", "TypeScript", "Radix UI", "Web Workers", "Vitest"],
    accent: "#10b981",
    artboardVariant: "telemetry",
    liveUrl: "https://example.com/veridian-trace",
    repoUrl: "https://github.com/gabonjohngabriel/veridian-trace",
  },
  {
    id: "proj-scrollvar-kit",
    slug: "scrollvar-css-kit",
    title: "ScrollVar CSS Choreography",
    category: "OSS",
    year: "2025",
    tagline: "Tiny headless scroll-to-CSS-variable adapter with first-class reduced motion.",
    summary:
      "Open-source utility bridging GSAP ScrollTrigger and Lenis into normalized CSS custom properties so visual motion stays declarative in stylesheets.",
    architectureNotes: [
      "Zero runtime style-object allocations; writes 4-decimal normalized progress strings directly to element custom properties.",
      "Automatically locks all variables to terminal visible states under prefers-reduced-motion or manual override.",
      "Ships dual ESM/CJS builds under 2.4 kB gzipped with full TypeScript declarations.",
    ],
    outcomes: [
      "2.4 kB gzipped zero-dependency core",
      "100% unit test coverage in jsdom + Playwright",
      "Adopted across 10+ studio production builds",
    ],
    stack: ["TypeScript", "CSS @property", "GSAP", "Lenis", "Vitest"],
    accent: "#2dd4bf",
    artboardVariant: "pipeline",
    liveUrl: "https://example.com/scrollvar-kit",
    repoUrl: "https://github.com/gabonjohngabriel/scrollvar-kit",
  },
  {
    id: "proj-fieldnotes-atlas",
    slug: "fieldnotes-visual-atlas",
    title: "Fieldnotes Visual Atlas",
    category: "Web",
    year: "2024",
    tagline: "Editorial photo-journal platform with adaptive multi-photo collage layouts.",
    summary:
      "Created a responsive publishing experience for architecture photographers featuring smart 1/2/3/4+ image mosaics and keyboard-driven lightboxes.",
    architectureNotes: [
      "Computed aspect-balanced mosaic grids for 1–4+ photos so every feed card aligns symmetrically without cropping subjects.",
      "Preloaded adjacent lightbox images lazily on hover/focus to eliminate transition flicker.",
      "Built full Open Graph dynamic cover selection per album permalink.",
    ],
    outcomes: [
      "CLS 0.00 across desktop and mobile feeds",
      "Keyboard-only gallery traversal verified in Playwright",
      "3.2× longer average session engagement",
    ],
    stack: ["Astro", "React", "Tailwind CSS", "Radix Dialog", "Playwright"],
    accent: "#84cc16",
    artboardVariant: "mesh",
    liveUrl: "https://example.com/fieldnotes-atlas",
    repoUrl: "https://github.com/gabonjohngabriel/fieldnotes-atlas",
  },
  {
    id: "proj-edge-guard-cli",
    slug: "edge-guard-cli",
    title: "EdgeGuard Contract CLI",
    category: "OSS",
    year: "2024",
    tagline: "CI verification CLI that audits Cloudflare Worker bindings, headers, and CSP.",
    summary:
      "Open-source CLI tool that runs against local workerd previews to verify security headers, caching policies, and binding hygiene before deployment.",
    architectureNotes: [
      "Parses wrangler.jsonc to ensure every referenced binding has generated TypeScript coverage and observability enabled.",
      "Asserts X-Content-Type-Options, HttpOnly cookies, and SameSite flags against automated route probes.",
      "Outputs concise JSON and GitHub Actions annotations in under 4 seconds.",
    ],
    outcomes: [
      "Catches missing security headers in CI before deploy",
      "Sub-4s full route audit against local wrangler preview",
      "Zero external runtime dependencies",
    ],
    stack: ["TypeScript", "Node.js", "Cloudflare Workers", "Zod", "CI/CD"],
    accent: "#34d399",
    artboardVariant: "terminal",
    liveUrl: "https://example.com/edge-guard-cli",
    repoUrl: "https://github.com/gabonjohngabriel/edge-guard-cli",
  },
];

export const COLLAGE_FRAMES: CollageFrame[] = [
  { id: "cf-01", title: "Edge Asset Graph", tag: "Workers", accent: "#34d399", metric: "42ms p95", column: 1, depth: 0.12 },
  { id: "cf-02", title: "Token Matrix", tag: "Design System", accent: "#a3e635", metric: "AA 11.4:1", column: 2, depth: 0.22 },
  { id: "cf-03", title: "R2 Media Proxy", tag: "Storage", accent: "#10b981", metric: "304 Hit", column: 3, depth: 0.16 },
  { id: "cf-04", title: "Sticky Chapter Rail", tag: "Motion", accent: "#2dd4bf", metric: "60 fps", column: 4, depth: 0.28 },
  { id: "cf-05", title: "ETag Lock Loop", tag: "Concurrency", accent: "#84cc16", metric: "3x Retry", column: 1, depth: 0.36 },
  { id: "cf-06", title: "Album Mosaic", tag: "Blog UI", accent: "#34d399", metric: "1–24 imgs", column: 2, depth: 0.44 },
  { id: "cf-07", title: "Radix Focus Trap", tag: "A11y", accent: "#10b981", metric: "WCAG AA", column: 3, depth: 0.32 },
  { id: "cf-08", title: "HMAC Session", tag: "Security", accent: "#a3e635", metric: "SHA-256", column: 4, depth: 0.48 },
  { id: "cf-09", title: "Trace Flamegraph", tag: "Telemetry", accent: "#2dd4bf", metric: "50k spans", column: 1, depth: 0.56 },
  { id: "cf-10", title: "Magic-Byte Sniffer", tag: "Validation", accent: "#34d399", metric: "0 SVG XSS", column: 2, depth: 0.62 },
  { id: "cf-11", title: "Playwright Gate", tag: "E2E", accent: "#84cc16", metric: "0 overflow", column: 3, depth: 0.52 },
  { id: "cf-12", title: "Reduced Motion", tag: "Inclusive", accent: "#10b981", metric: "100% vis", column: 4, depth: 0.68 },
];
