# Spec: Personal Developer Portfolio & R2 Album Blog (Astro + Cloudflare Workers)

> **Status:** Approved (v2.0 — Astro 6 + Cloudflare Workers + R2-only Facebook-style Album Blog & Solo CMS; Worker `gabonjohngabriel-portfolio`, R2 bucket `gabonjohngabriel-blog-media`, authenticated admin draft preview at `/blog/[slug]`).  
> **Source Teardown (Motion Rhythm):** Inspired by CSS-variable scroll choreography (`awsc-alpha.cloud`), rebuilt from scratch with an original green palette, copy, and architecture.

---

## Capability Map

This project spans three independently testable modules with one-way dependencies:

| Module ID | Responsibility | Depends On |
|---|---|---|
| `r2-album-store` | Typed album post schema, single-bucket Cloudflare R2 storage (`posts/index.json` with ETag optimistic locking, `posts/<id>.json`, `media/<postId>/*`), magic-byte image validation, `/api/media/[...key]` streaming proxy, and public `/api/posts` read endpoints | — |
| `portfolio-showcase` | Prerendered `/` single-page storytelling portfolio (green palette, Global Chrome, 7 scroll-choreographed sections, Radix case-study modal, Reduced Motion, and client-hydrated "Latest Posts" teaser strip) + shared layout/navigation | `r2-album-store` (read contract for teaser strip) |
| `blog-admin-cms` | SSR `/blog` Facebook-style vertical post feed (inline 1/2/3/4+ photo collages + lightbox), `/blog/[slug]` permalink album page, `/admin/login` auth (`ADMIN_PASSWORD` + HMAC-signed `HttpOnly` cookie), `src/middleware.ts` route/CSRF guard, `/admin` top composer + post CRUD + drag-and-drop multi-image upload & cleanup | `r2-album-store`, `portfolio-showcase` (shared chrome & design tokens) |

**Build Order:** `r2-album-store` + `portfolio-showcase` (foundation/sections in parallel) → `blog-admin-cms` → end-to-end integration & Playwright verification.

---

## Confirmed Decisions & Assumptions

1. **Astro 6 on Cloudflare Workers (Hybrid Rendering):**
   - `/` is prerendered as static HTML served via Cloudflare Workers Static Assets for instant TTFB; its compact "Latest Posts" teaser fetches `GET /api/posts?limit=3` client-side and hides/degrades cleanly when R2 has zero posts.
   - `/blog`, `/blog/[slug]`, `/admin`, `/admin/login`, and `/api/*` opt into on-demand SSR (`export const prerender = false;`) running on the Cloudflare Worker with direct `import { env } from "cloudflare:workers"` bindings (verified against Astro 6 + `@astrojs/cloudflare` v13+ docs).
2. **100% Cloudflare R2 Storage (Zero Database):**
   - A single R2 bucket (`BLOG_BUCKET`) stores post JSON files, a sorted manifest (`posts/index.json`), and uploaded album images. No D1, Postgres, or Supabase.
   - Solo-author writes only; visitors have a read-only feed (no public likes, reactions, or comments).
3. **Facebook-Style Album Blog & Solo `/admin` CMS:**
   - `/blog` renders a vertical post stream where each post shows author metadata, timestamp, title, description, optional tags, and a smart inline photo collage (1 full, 2 split, 3 mosaic, 4+ grid with `+N` overflow badge). Clicking any photo opens a full-screen keyboard-accessible lightbox; each post also has a shareable `/blog/[slug]` permalink page.
   - `/admin` features a top "Create Post" composer (title, description, optional tags, drag-and-drop multi-image upload, reorder, cover selection, Draft/Publish toggle) above the existing posts manager (Edit / Toggle Status / Delete with automatic R2 media cleanup).
4. **Admin Authentication:**
   - Single-admin login at `/admin/login` using Worker secrets `ADMIN_PASSWORD` and `SESSION_SECRET` (`.dev.vars` locally, `wrangler secret put` in production).
   - Constant-time password verification + HMAC-SHA256 signed `HttpOnly` session cookie via Web Crypto (`crypto.subtle`), enforced by `src/middleware.ts` across `/admin` and `/api/admin/*`, plus same-origin `Origin` checks on mutating API routes.
5. **Green-Led Visual Identity & Motion Authority:**
   - Palette tokens shared across `/`, `/blog`, and `/admin`:
     - `--surface-night: #0b130f` (deep forest-obsidian canvas)
     - `--surface-card: #131f19` (dark elevated surface)
     - `--surface-cream: #f5f7f2` (crisp warm sage-ivory light surface)
     - `--ink-dark: #14221b` (primary dark ink on light surface)
     - `--ink-light: #edf5ef` (primary light ink on dark surface)
     - `--accent-primary: #34d399` (emerald mint accent)
     - `--accent-secondary: #a3e635` (electric moss/lime highlight & scroll progress edge)
   - **Motion vs. anti-slop resolution:** This spec governs `/` motion choreography (session-gated `@property --sticker-edge` loader, Lenis smooth scroll, GSAP ScrollTrigger sticky craft chapters, interactive project card deck with hover tilt, 3D Z-depth collage tunnel, pointer parallax) with full dual-layer Reduced Motion support. `frontend-ui-engineering` and anti-slop craft principles govern layout discipline, equal content edges, typography hierarchy, zero generic AI-slop styling, and WCAG 2.1 AA accessibility across every route.
6. **Portfolio Content Scope:**
   - Portfolio sections (bio, craft chapters, featured projects, experience, testimonials, static links) live in typed `src/data/*.ts` files with realistic placeholder data personalized for **John Gabriel Gabon** (not managed in `/admin`).
7. **React Islands for Interactive UI:**
   - Static markup/sections use `.astro` components; interactive widgets (Radix `<dialog>` case-study modal & mobile nav drawer, project deck, lightbox, `/admin` composer & uploader) use `@astrojs/react` islands (`client:load` / `client:visible`).
8. **Modern Evergreen Browsers:**
   - Chromium, Firefox, and Safari supporting CSS `@property`, `color-mix()`, `svh`, and `prefers-reduced-motion`.

---

## Objective

Build a high-craft **personal developer portfolio + visual album blog** for **John Gabriel Gabon** on Astro 6 and Cloudflare Workers:

- **Who it's for:**
  - *Visitors* (recruiters, engineering managers, freelance clients, developer peers) exploring shipped work on `/` and browsing visual project-log / photo-album updates on `/blog`.
  - *Author (John Gabriel Gabon)* publishing and managing photo-album posts straight to Cloudflare R2 via `/admin` with zero database and zero redeploys.
- **Core Routes:**

| Route | Render Mode | Surface Rhythm | Purpose |
|---|---|---|---|
| `/` | Prerendered static (`Workers Static Assets`) | Night → Cream → Card Dark → Night → Cream → Night | All 7 scroll-choreographed portfolio sections + Global Chrome + compact "Latest Posts" teaser strip (hydrated from `/api/posts?limit=3`) |
| `/blog` | SSR (`prerender = false`) | Night (`#0b130f`) + Card Dark (`#131f19`) | Facebook-style vertical post feed with inline 1/2/3/4+ photo collages, tag filter pills, and click-to-zoom lightbox |
| `/blog/[slug]` | SSR (`prerender = false`) | Night (`#0b130f`) + Card Dark (`#131f19`) | Shareable permalink page with full description, complete album gallery + lightbox, and Open Graph metadata |
| `/admin/login` | SSR (`prerender = false`) | Night (`#0b130f`) | Single-admin password login form issuing signed `HttpOnly` session cookie |
| `/admin` | SSR (`prerender = false`, guarded) | Night (`#0b130f`) + Card Dark (`#131f19`) | Top "Create Post" composer (title, description, tags, drag-and-drop multi-image R2 upload, reorder, cover pick, Draft/Publish) + existing posts management list |

### Homepage Section Map (`/` — Global Chrome + 7 Core Sections + Blog Teaser)

| # | Section / Component | Surface | Motion Mechanism |
|---|---|---|---|
| 0 | **Global Chrome:** `PageLoader`, `Navbar`, `ScrollProgressEdge`, `UtilityDock` | Adaptive | `@property --sticker-edge` peel loader (session-gated, `/` only); `--nav-progress` `color-mix()` ink shift + `Blog` link; right-edge lime scroll rail; floating dock with **Reduced Motion** toggle |
| 1 | **`OpeningHero`** (`#top`) | Night (`#0b130f`) | Word-by-word rotated kinetic headline (`cubic-bezier(.16, 1, .3, 1)`), chained to loader exit (`--opening-reveal-delay`), subtle pointer parallax (`--opening-x/y`) |
| 2 | **`PhilosophySection`** (`#about`) | Cream (`#f5f7f2`) | Smooth dark-to-light surface transition; editorial statement + 3 engineering principles |
| 3 | **`CraftChapters`** (`#craft`) | Cream (`#f5f7f2`) | Sticky left narrative column paired with 4 scrolling discipline chapters (Frontend & Motion, Systems & APIs, Cloud & Infra, Developer Tooling) scrubbed via `--chapter-progress` and per-chapter green `--chapter-accent` |
| 4 | **`ProjectsShowcase`** (`#work`) | Card Dark (`#131f19`) | Interactive **featured project card deck** (discard/advance CSS keyframes + `--card-x/y` tilt) + category filter pills (`All`, `Web`, `Systems`, `OSS`) + **Radix `<dialog>` case-study modal** + 1/3 peer testimonial switcher |
| 5 | **`WorkCollageTunnel`** (`#gallery`) | Night (`#0b130f`) | Tall sticky 3D Z-depth visual showcase across shipped UI/architecture frames driven by scrubbed `--zoom-outro-progress` + pure-CSS `clamp()` tile reveal |
| 6 | **`ExperienceSection`** (`#experience`) | Cream (`#f5f7f2`) | Scrubbed role/timeline panels highlighting impact, stack, and outcomes |
| 6.5 | **`LatestPostsStrip`** (`#writing`) | Card Dark (`#131f19`) | Compact 3-card preview of newest published R2 album posts (`GET /api/posts?limit=3`) with link to `/blog`; hides cleanly if no posts exist |
| 7 | **`ClosingCta` + `Footer`** (`#contact`) | Night (`#0b130f`) | High-contrast closing headline with static links (Email, GitHub, LinkedIn, Resume PDF) and anchor + `/blog` quick-links |

---

## Tech Stack (Source-Verified)

- **Framework:** Astro 6 (`astro`) with `@astrojs/cloudflare` v13+ adapter (native `workerd` runtime in `astro dev`, `astro preview`, and production Workers)
- **Islands UI:** `@astrojs/react` + React 19 + `@radix-ui/react-dialog` + `lucide-react`
- **Language:** TypeScript (strict mode, `astro/tsconfigs/strict`)
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` + modular feature CSS (`src/styles/*.css`) for keyframes, `@property`, and CSS-variable scroll math
- **Fonts:** Astro 6 built-in Fonts API (`fonts` + `fontProviders.google()` in `astro.config.mjs` + `<Font />` from `astro:assets`) self-hosting `Geist`, `Geist Mono`, and `Instrument Serif` at build time
- **Animation & Scroll:** `gsap` + `gsap/ScrollTrigger` + `lenis` (`duration: 1`, cubic ease-out `t => 1 - Math.pow(1 - t, 3)`) — zero WebGL / Three.js / Canvas
- **Storage & Deployment:** Cloudflare Workers + Workers Static Assets + Cloudflare R2 (`BLOG_BUCKET`), configured via `wrangler.jsonc` with `observability.enabled: true` and `observability.traces.enabled: true`
- **Validation:** `zod` (request body & R2 payload validation)
- **Testing & Quality:** Vitest + React Testing Library (unit/API/component tests with an in-memory `R2Bucket` test double), Playwright (E2E across `/`, `/blog`, `/blog/[slug]`, `/admin`), ESLint, `astro check` + `tsc --noEmit`

### Authoritative Documentation Sources
- Astro Cloudflare adapter & `cloudflare:workers` `env`: `https://docs.astro.build/en/guides/integrations-guide/cloudflare/`
- Cloudflare Workers Astro framework guide (`wrangler.jsonc`, `ASSETS`): `https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/`
- Cloudflare Workers R2 API (`put`/`get`/`delete`, `onlyIf.etagMatches`): `https://developers.cloudflare.com/r2/api/workers/workers-api-reference/`
- Cloudflare Workers Observability (Logs & Traces): `https://developers.cloudflare.com/workers/observability/logs/workers-logs/` and `https://developers.cloudflare.com/workers/observability/traces/`
- Astro 6 Fonts API (`fontProviders.google()`): `https://docs.astro.build/en/reference/configuration-reference/#fonts`
- Tailwind CSS v4 with Astro (`@tailwindcss/vite`): `https://tailwindcss.com/docs/installation/framework-guides/astro`

---

## R2 Data Model & API Contracts

### R2 Bucket Key Layout (`BLOG_BUCKET`)

```text
posts/index.json                     # Sorted AlbumPostSummary[] manifest (newest first)
posts/<postId>.json                  # Full AlbumPost JSON document
media/<postId>/<imageId>.<ext>       # Immutable uploaded image bytes (jpg|png|webp|avif)
```

### Core Types (`src/lib/blog/types.ts`)

```ts
export interface AlbumImage {
  id: string;
  key: string;         // "media/<postId>/<imageId>.<ext>"
  alt: string;
  contentType: "image/jpeg" | "image/png" | "image/webp" | "image/avif";
  size: number;
  width?: number;
  height?: number;
}

export interface AlbumPost {
  id: string;          // ULID / time-sortable ID or crypto.randomUUID()
  slug: string;        // unique URL-safe slug (e.g., "shipping-astro-on-r2")
  title: string;       // 1..140 chars
  description: string; // plain text caption/story (0..10000 chars)
  tags: string[];      // max 8 normalized lowercase tags
  status: "draft" | "published";
  coverImageId: string | null;
  images: AlbumImage[]; // 0..24 ordered images
  createdAt: string;   // ISO-8601 UTC
  updatedAt: string;   // ISO-8601 UTC
}
```

### API Endpoints (`export const prerender = false`)

| Method & Route | Auth | Purpose |
|---|---|---|
| `GET /api/posts` | Public | List published posts (`?limit=`, `?cursor=`, `?tag=`) from `posts/index.json` |
| `GET /api/posts/[slug]` | Public | Fetch a single published `AlbumPost` |
| `GET /api/media/[...key]` | Public | Stream `media/*` object from `BLOG_BUCKET` with `ETag` / `If-None-Match` (`304`) and `Cache-Control: public, max-age=31536000, immutable` |
| `POST /api/admin/login` | Public (same-origin) | Verify `ADMIN_PASSWORD`, set HMAC-signed `HttpOnly` session cookie |
| `POST /api/admin/logout` | Admin | Clear session cookie |
| `GET /api/admin/posts` | Admin | List all posts (drafts + published) |
| `POST /api/admin/posts` | Admin | Create new post (validates metadata + image keys, updates `posts/<id>.json` and `posts/index.json` with ETag lock) |
| `PATCH /api/admin/posts/[id]` | Admin | Update post title/description/tags/status/image order/cover; deletes removed R2 media keys |
| `DELETE /api/admin/posts/[id]` | Admin | Delete `posts/<id>.json`, all associated `media/<id>/*` objects, and remove entry from `posts/index.json` |
| `POST /api/admin/upload` | Admin | Multipart image upload (magic-byte verified JPEG/PNG/WebP/AVIF, max `10 MB` per file) → writes `media/<postId>/<imageId>.<ext>` and returns `AlbumImage` descriptor |

### Image & Concurrency Constraints
- **Allowed formats:** JPEG, PNG, WebP, AVIF — validated by inspecting file magic bytes (not trusting `File.type` alone).
- **Size & count limits:** Max `10 MB` per image, max `24` images per post, max `10,000` chars description.
- **Manifest concurrency:** All writes to `posts/index.json` read current `etag`, apply mutation, and write with `onlyIf: { etagMatches }` (or `etagDoesNotMatch: "*"` on initial create), retrying up to 3 times on `null` precondition failure.
- **Public URL override:** Optional `R2_PUBLIC_BASE_URL` env var lets media URLs resolve directly to a custom R2 public domain; defaults to `/api/media/<key>` so local dev and fresh deployments work with zero DNS setup.

---

## Commands

```bash
# Install dependencies
npm install

# Generate Cloudflare Worker binding types after editing wrangler.jsonc
npx wrangler types

# Local development (Astro 6 on Cloudflare workerd runtime with local R2 persistence)
npm run dev

# Static analysis, Astro check, TypeScript, lint, and unit tests
npx astro check
npx tsc --noEmit
npm run lint
npm run test -- --run

# Production build & local Worker preview
npm run build
npm run preview

# End-to-end tests (Playwright)
npx playwright test

# Deploy to Cloudflare Workers (after setting secrets via `npx wrangler secret put ADMIN_PASSWORD` & `SESSION_SECRET`)
npm run deploy
```

---

## Project Structure

```text
.
├── SPEC.md                             # Living specification (source of truth)
├── astro.config.mjs                    # Astro 6 + @astrojs/cloudflare + @astrojs/react + @tailwindcss/vite + Fonts API
├── wrangler.jsonc                      # Worker entrypoint, ASSETS, BLOG_BUCKET R2 binding, observability logs & traces
├── .dev.vars.example                   # Template for local ADMIN_PASSWORD & SESSION_SECRET (real .dev.vars gitignored)
├── tasks/
│   ├── plan.md                         # Technical implementation plan (Phase 2)
│   └── todo.md                         # Ordered verifiable tasks (Phase 3)
├── public/
│   └── media/                          # Local SVG/artboard visuals for portfolio projects & collage
├── src/
│   ├── env.d.ts                        # Astro + Wrangler Worker env typings
│   ├── middleware.ts                   # Auth cookie check for /admin & /api/admin/* + same-origin CSRF guard
│   ├── layouts/
│   │   └── BaseLayout.astro            # HTML shell, Astro <Font /> preloads, green tokens, SEO/OG metadata
│   ├── pages/
│   │   ├── index.astro                 # Prerendered portfolio showcase (/) + LatestPostsStrip island
│   │   ├── blog/
│   │   │   ├── index.astro             # SSR Facebook-style vertical album feed (/blog)
│   │   │   └── [slug].astro            # SSR single-post full album page (/blog/[slug])
│   │   ├── admin/
│   │   │   ├── login.astro             # SSR single-admin login page (/admin/login)
│   │   │   └── index.astro             # SSR guarded CMS dashboard & top composer (/admin)
│   │   └── api/
│   │       ├── posts/
│   │       │   ├── index.ts            # GET published posts
│   │       │   └── [slug].ts           # GET published post by slug
│   │       ├── media/
│   │       │   └── [...key].ts         # GET R2 image stream with ETag/304 & immutable cache
│   │       └── admin/
│   │           ├── login.ts            # POST login
│   │           ├── logout.ts           # POST logout
│   │           ├── upload.ts           # POST validated image upload to R2
│   │           └── posts/
│   │               ├── index.ts        # GET all posts, POST create post
│   │               └── [id].ts         # PATCH update post, DELETE post + media cleanup
│   ├── lib/
│   │   ├── auth/
│   │   │   └── session.ts              # Web Crypto constant-time password verify + HMAC-SHA256 session cookie
│   │   ├── blog/
│   │   │   ├── types.ts                # AlbumPost, AlbumPostSummary, AlbumImage + Zod schemas
│   │   │   ├── media.ts                # Magic-byte image sniffing, MIME/size/key validation, media URL builder
│   │   │   └── r2-store.ts             # R2-only repository with ETag optimistic concurrency & orphan cleanup
│   │   └── motion/
│   │       └── reduced-motion.ts       # Shared OS + localStorage reduced-motion sync helpers
│   ├── data/
│   │   ├── profile.ts                  # Typed placeholder profile (John Gabriel Gabon), links, experience, testimonials
│   │   ├── chapters.ts                 # 4 sticky craft chapters with green-spectrum accents
│   │   └── projects.ts                 # Typed placeholder projects + collage frames
│   ├── components/
│   │   ├── chrome/                     # PageLoader, Navbar (with Blog link + Radix drawer), ScrollProgressEdge, UtilityDock
│   │   ├── sections/                   # OpeningHero, PhilosophySection, CraftChapters, ProjectsShowcase, WorkCollageTunnel, ExperienceSection, LatestPostsStrip, ClosingCta
│   │   ├── blog/                       # PostFeedCard, PhotoCollageGrid (1/2/3/4+ mosaic), PhotoLightbox (Radix Dialog)
│   │   ├── admin/                      # AdminDashboard, PostComposer (drag-drop upload, reorder, cover pick), PostManageList
│   │   └── ui/                         # ProjectModal (Radix Dialog), FilterPills, SectionBadge
│   ├── hooks/
│   │   ├── useLenis.ts                 # Lenis lifecycle + GSAP ScrollTrigger sync + reduced-motion bypass
│   │   ├── useReducedMotion.tsx        # OS prefers-reduced-motion + UtilityDock override
│   │   └── usePointerVars.ts           # Throttled rAF pointer-to-CSS-variable updater
│   └── styles/
│       ├── globals.css                 # @import "tailwindcss"; + semantic green tokens & typography scale
│       ├── loader.css                  # @property --sticker-edge + sticker-peel keyframes
│       ├── opening.css                 # Hero kinetic word-in & pointer parallax styles
│       ├── deck.css                    # Card-deck discard/advance keyframes & tilt
│       └── scenes.css                  # Sticky chapters, collage tunnel CSS math, reduced-motion overrides
├── tests/
│   ├── unit/                           # R2 store, ETag retry, magic-byte validation, session crypto, data, hooks, React components
│   └── e2e/                            # Playwright tests for /, /blog, /blog/[slug], and /admin publish-to-feed flow
└── package.json
```

---

## Code Style

### Pattern 1 — Astro 6 + Cloudflare Workers R2 Access (`cloudflare:workers`)

```ts
// Astro 6 + @astrojs/cloudflare v13+ binding access
// Source: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
// Source: https://developers.cloudflare.com/r2/api/workers/workers-api-reference/
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { listPublishedPosts } from "../../../lib/blog/r2-store";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? 10), 1), 50);
  const tag = url.searchParams.get("tag")?.trim().toLowerCase() || undefined;
  const posts = await listPublishedPosts(env.BLOG_BUCKET, { limit, tag });

  return Response.json({ posts }, {
    headers: { "Cache-Control": "public, max-age=0, must-revalidate" },
  });
};
```

### Pattern 2 — CSS-Variable-Driven Scroll Choreography (Portfolio Island)

```tsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function CraftChapter({ id, accent, children }: { id: string; accent: string; children: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) {
      el?.style.setProperty("--chapter-progress", "1");
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top center",
        end: "bottom center",
        scrub: true,
        onUpdate: (self) => {
          el.style.setProperty("--chapter-progress", self.progress.toFixed(4));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id={id}
      style={{ "--chapter-accent": accent } as React.CSSProperties}
      className="portfolio-chapter"
    >
      {children}
    </section>
  );
}
```

### Conventions
- Strict TypeScript everywhere; zero `any`.
- Keep interactive React islands small and focused; use `.astro` for static shells and server-rendered pages.
- All animations degrade cleanly when `prefers-reduced-motion: reduce` OR the UtilityDock toggle is active (zero content trapped at `opacity: 0`).
- Use semantic green CSS tokens (`--surface-night`, `--surface-card`, `--surface-cream`, `--ink-dark`, `--ink-light`, `--accent-primary`, `--accent-secondary`) consistently across `/`, `/blog`, and `/admin`.
- Emit structured JSON logs on API errors and admin mutations (never log passwords, cookies, or secrets).

---

## Testing Strategy

- **Unit & Integration Tests (`tests/unit/`, Vitest + React Testing Library):**
  - `r2-store.test.ts`: Create, list, filter by tag, update, delete, orphan media cleanup, and `etagMatches` conflict retry using a faithful in-memory `R2Bucket` mock.
  - `media.test.ts`: Magic-byte verification (JPEG/PNG/WebP/AVIF accept; SVG/HTML/spoofed executable reject), size limit (`10 MB`), key sanitization against path traversal.
  - `session.test.ts`: Constant-time password verification, HMAC-SHA256 cookie signing/tamper rejection/expiry checks, CSRF `Origin` enforcement.
  - `data.test.ts`, `motion-hooks.test.tsx`, `chrome.test.tsx`, `projects-showcase.test.tsx`, `photo-collage.test.tsx`: Portfolio data integrity, reduced motion hook, project deck/modal, and 1/2/3/4+ collage rendering + lightbox keyboard navigation.
- **End-to-End Tests (`tests/e2e/`, Playwright against local Cloudflare Worker dev/preview):**
  - Portfolio (`/`): renders all 7 sections with zero console errors and zero horizontal overflow at `1440×900` and `390×844`; scrolling updates `--nav-progress`; Radix project modal works with keyboard (`Enter` / `Escape`); Reduced Motion toggle keeps 100% of content visible (`opacity: 1`).
  - Admin → Blog full round-trip: unauthenticated `/admin` redirects to `/admin/login`; login succeeds; creating a post with title, description, tags, and multiple uploaded images writes to local R2 and immediately appears in `/blog` with photo collage + working lightbox and on `/blog/[slug]`; deleting the post removes it from `/blog` and cleans up its media route (`404`).
- **Build & Quality Gate:** `npx astro check && npx tsc --noEmit && npm run lint && npm run test -- --run && npm run build`.

---

## Boundaries

- **Always:**
  - Respect both `prefers-reduced-motion: reduce` and the in-app Reduced Motion toggle.
  - Clean up GSAP contexts (`ctx.revert()`) and Lenis instances on unmount.
  - Verify uploaded image files by magic bytes and enforce size/count limits on the Worker before calling `R2Bucket.put`.
  - Keep `wrangler.jsonc` binding types synced (`npx wrangler types`) and observability (`enabled: true`, `traces.enabled: true`) configured.
  - Run `astro check`, `tsc --noEmit`, lint, and tests after each implementation slice.
- **Ask First:**
  - Introducing any database (D1, Postgres, Supabase) or external auth/storage SaaS.
  - Adding public write features (likes, comments, contact form API).
  - Adding heavy animation or 3D libraries (Three.js, Framer Motion, Lottie).
- **Never:**
  - Commit `.dev.vars`, `.env`, passwords, or session secrets.
  - Serve arbitrary R2 keys outside `media/` or allow `image/svg+xml` uploads (stored XSS vector).
  - Copy text, logos, mascot sprites, photos, or branding from `awsc-alpha.cloud`.
  - Leave content trapped at `opacity: 0` when JS is disabled or reduced motion is active.

---

## Success Criteria

1. **Astro + Cloudflare Workers architecture:** Project builds and runs locally on `workerd` (`npm run dev` / `npm run preview`) with `/` served from static assets and `/blog`, `/blog/[slug]`, `/admin`, `/api/*` running on the Worker with `BLOG_BUCKET` R2 binding.
2. **Portfolio visual & motion fidelity:** `/` renders the green palette (`#0b130f` / `#131f19` / `#f5f7f2` / `#34d399` / `#a3e635`), sticker-peel loader, kinetic hero with pointer parallax, adaptive `color-mix()` navbar (with `Blog` link), sticky craft chapters, filterable project card deck + Radix case-study modal, 3D Z-depth collage tunnel, experience timeline, compact "Latest Posts" teaser, and closing CTA.
3. **Facebook-style R2 album blog:** `/blog` displays newest-first posts with inline 1/2/3/4+ photo collages and a keyboard-accessible lightbox; `/blog/[slug]` renders the full shareable album with OG metadata; zero database used.
4. **Secure solo `/admin` CMS:** `/admin` and `/api/admin/*` reject unauthenticated/cross-origin requests; authenticated author can create, edit, reorder photos, choose cover, draft/publish, and delete posts with full R2 image cleanup.
5. **Accessibility & quality gates:** Full keyboard navigation, WCAG 2.1 AA contrast, 100% readable content under Reduced Motion, and passing `astro check`, `tsc --noEmit`, ESLint, Vitest, Playwright E2E, and `astro build`.

---

## Resolved Decisions (Former Open Questions)

1. **Worker & R2 Bucket Names:** `wrangler.jsonc` uses Worker name `gabonjohngabriel-portfolio` and R2 bucket `gabonjohngabriel-blog-media` bound as `BLOG_BUCKET`.
2. **Draft Preview:** Authenticated admins can preview draft posts directly at `/blog/[slug]` with a subtle "Draft Preview" banner; unauthenticated visitors receive `404`.
