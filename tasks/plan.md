# Implementation Plan: Developer Portfolio & R2 Album Blog (Astro 6 + Cloudflare Workers)

## Overview
Build John Gabriel Gabon's green-palette developer portfolio and Facebook-style visual album blog on **Astro 6 + Cloudflare Workers** (`@astrojs/cloudflare` v13+, `@astrojs/react` islands, TypeScript strict, Tailwind CSS v4 via `@tailwindcss/vite`, GSAP/ScrollTrigger, Lenis, Radix UI, Lucide, Zod). `/` is prerendered via Cloudflare Workers Static Assets with full scroll choreography and a client-hydrated "Latest Posts" teaser strip; `/blog`, `/blog/[slug]`, `/admin`, `/admin/login`, and `/api/*` run on-demand SSR backed **100% by Cloudflare R2** (`BLOG_BUCKET`, zero database).

## Architecture Decisions
1. **Astro 6 Native `workerd` + `cloudflare:workers` Bindings:** Use `output: "static"` with per-route `export const prerender = false;` for dynamic pages/API endpoints. Access `env.BLOG_BUCKET`, `env.ADMIN_PASSWORD`, `env.SESSION_SECRET`, and optional `env.R2_PUBLIC_BASE_URL` via `import { env } from "cloudflare:workers"`. Generate binding types via `npx wrangler types`.
2. **Single-Bucket R2 Album Store (`BLOG_BUCKET`):** Store post documents at `posts/<id>.json`, sorted summaries at `posts/index.json`, and validated images at `media/<postId>/<imageId>.<ext>`. Guard `posts/index.json` updates with R2 conditional `onlyIf: { etagMatches }` (bounded 3-attempt retry) and delete orphaned media objects whenever a post is edited or deleted.
3. **Magic-Byte Media Validation & Streaming Proxy:** Reject uploads whose magic bytes don't match JPEG, PNG, WebP, or AVIF (blocking SVG/HTML XSS vectors), enforce `10 MB` per file and `24` images per post, and stream bytes directly from `env.BLOG_BUCKET.get(key)` at `GET /api/media/[...key]` with `ETag` / `304` and immutable cache headers.
4. **Stateless Web Crypto Admin Auth & CSRF Guard:** Verify `ADMIN_PASSWORD` in constant time (`crypto.subtle.digest("SHA-256")` + constant-time compare), issue HMAC-SHA256 signed `HttpOnly` session cookies (`SESSION_SECRET`), and enforce auth + same-origin `Origin` checks in `src/middleware.ts` for `/admin` and `/api/admin/*`. Authenticated admins can preview drafts at `/blog/[slug]`; unauthenticated visitors receive `404`.
5. **CSS-Variable Scroll Choreography & Dual-Layer Reduced Motion:** Keep GSAP ScrollTrigger (`scrub: true`) and rAF pointer listeners writing normalized CSS custom properties (`--nav-progress`, `--opening-x/y`, `--chapter-progress`, `--card-x/y`, `--zoom-outro-progress`) inside `gsap.context()`, synced to Lenis, and cleanly bypassed when OS `prefers-reduced-motion: reduce` or the UtilityDock toggle is active.
6. **Cloudflare Observability & Context Rules:** Configure `wrangler.jsonc` with `compatibility_date: "2026-12-10"`, `compatibility_flags: ["nodejs_compat"]`, `observability: { enabled: true, traces: { enabled: true } }`, and add a concise root `AGENTS.md` codifying project commands, conventions, and boundaries.

## Dependency Graph
```text
Phase 1: Foundation
  Task 1: Astro 6 + Cloudflare Workers Scaffold & Config
      └── Task 2: Green Tokens, BaseLayout, Lint, Vitest & AGENTS.md
              ├── Task 3: Portfolio Placeholder Data (profile, chapters, projects)
              └── Task 4: Motion & Reduced-Motion Hooks (useReducedMotion, useLenis, usePointerVars)

Phase 2: r2-album-store (can run parallel with Tasks 3–4 once Task 2 finishes)
  Task 5: Album Types, Zod Schemas & Magic-Byte Media Validator
      └── Task 6: R2-Only Album Store (ETag Optimistic Lock & Media Cleanup)
              └── Task 7: Public Blog Read & R2 Media Streaming API Endpoints

Phase 3: portfolio-showcase (/)
  Task 8: Global Chrome (PageLoader, Navbar w/ Blog Link, ScrollProgressEdge, UtilityDock)
      ├── Task 9: OpeningHero, PhilosophySection & Sticky CraftChapters
      └── Task 10: ProjectsShowcase (Card Deck, Filters, Radix Modal & Testimonials)
              └── Task 11: WorkCollageTunnel, ExperienceSection, LatestPostsStrip, ClosingCta & / Assembly

Phase 4: blog-admin-cms (/blog, /blog/[slug], /admin)
  Task 12: Web Crypto Session Auth, Login/Logout API & Route/CSRF Middleware
      └── Task 13: Admin Post CRUD & R2 Multi-Image Upload API Endpoints
              ├── Task 14: Facebook-Style /blog Feed, PhotoCollageGrid, Lightbox & /blog/[slug]
              └── Task 15: /admin/login & /admin Top Composer + Post Management Dashboard

Phase 5: Verification
  Task 16: Playwright E2E Suite (Portfolio + Admin-to-Blog R2 Round-Trip)
```

## Task List

### Phase 1: Foundation
- [x] Task 1: Scaffold Astro 6 + Cloudflare Workers config (`package.json`, `astro.config.mjs`, `wrangler.jsonc`, `tsconfig.json`, `.dev.vars.example`, `.gitignore`)
- [x] Task 2: Configure green design tokens, `BaseLayout.astro` (Astro Fonts API), ESLint, Vitest harness & `AGENTS.md`
- [x] Task 3: Author typed placeholder data modules for John Gabriel Gabon (`profile.ts`, `chapters.ts`, `projects.ts`)
- [x] Task 4: Implement motion & preference hooks (`useReducedMotion`, `useLenis`, `usePointerVars`)

### Checkpoint: Foundation
- [x] `npx wrangler types`, `npx astro check`, `npx tsc --noEmit`, `npm run lint`, `npm run test -- --run`, and `npm run build` pass

### Phase 2: Module 1 — `r2-album-store`
- [x] Task 5: Implement album Zod schemas, slug helper & magic-byte image validator (`types.ts`, `media.ts`)
- [x] Task 6: Implement R2-only album repository with ETag optimistic locking & orphan cleanup (`r2-store.ts` + in-memory R2 test double)
- [x] Task 7: Build public read & media streaming endpoints (`/api/posts`, `/api/posts/[slug]`, `/api/media/[...key]`)

### Checkpoint: R2 Album Store & Public API
- [x] All R2 store, ETag conflict retry, magic-byte validation, and public API unit tests pass; `astro check` and `astro build` pass

### Phase 3: Module 2 — `portfolio-showcase` (`/`)
- [x] Task 8: Build Global Chrome (`PageLoader`, adaptive `Navbar` with `Blog` link & Radix drawer, `ScrollProgressEdge`, `UtilityDock`)
- [x] Task 9: Build `OpeningHero`, `PhilosophySection` & sticky `CraftChapters`
- [x] Task 10: Build `ProjectsShowcase` (filterable card deck, discard/advance keyframes, Radix modal, testimonial switcher)
- [x] Task 11: Build `WorkCollageTunnel`, `ExperienceSection`, `LatestPostsStrip`, `ClosingCta` & assemble `src/pages/index.astro`

### Checkpoint: Portfolio Showcase Assembly
- [x] All 7 portfolio sections + `LatestPostsStrip` + chrome render cleanly on `/`; unit tests, `astro check`, and `astro build` pass

### Phase 4: Module 3 — `blog-admin-cms` (`/blog`, `/blog/[slug]`, `/admin`)
- [x] Task 12: Implement Web Crypto admin session auth, `/api/admin/login`, `/api/admin/logout` & `src/middleware.ts` CSRF/auth guard
- [x] Task 13: Build `/api/admin/upload`, `/api/admin/posts`, and `/api/admin/posts/[id]` (create, edit + removed-media cleanup, delete + full cleanup)
- [x] Task 14: Build Facebook-style `/blog` vertical feed, `PhotoCollageGrid` (1/2/3/4+ mosaic), Radix `PhotoLightbox`, and `/blog/[slug]` permalink (with admin draft preview)
- [x] Task 15: Build `/admin/login` and `/admin` dashboard with top "Create Post" composer (drag-drop upload, reorder, cover pick, Draft/Publish) & post manager

### Checkpoint: Full Application Integration
- [x] Full create → upload → publish → `/blog` collage/lightbox → `/blog/[slug]` → edit → delete cleanup flow works on local `workerd` R2; unit tests and production build pass

### Phase 5: End-to-End & Quality Verification
- [x] Task 16: Add Playwright E2E suite verifying desktop & mobile portfolio (motion, modal, Reduced Motion, overflow) and complete `/admin` → `/blog` R2 round-trip

### Checkpoint: Complete
- [x] All acceptance criteria in `SPEC.md` verified; `astro check`, `tsc --noEmit`, ESLint, Vitest, Playwright, and `astro build` pass cleanly

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Astro 6 + `@astrojs/cloudflare` v13 `workerd` dev/preview quirks with React 19 / GSAP SSR | High | Keep GSAP/Lenis strictly inside client-only React islands (`useEffect`), never imported at module top-level during SSR if DOM-dependent; verify `npm run build` & `npm run preview` at Checkpoint 1 |
| Concurrent writes to `posts/index.json` in R2 | Med | Use conditional `R2Bucket.put(..., { onlyIf: { etagMatches } })` (and `etagDoesNotMatch: "*"` on initial write) with 3-attempt read-modify-write retry; unit-test conflict retry explicitly |
| Malicious file upload (SVG XSS, oversized file, key traversal) | High | Inspect binary magic bytes for JPEG/PNG/WebP/AVIF only, enforce 10 MB limit before `put()`, generate UUID keys under `media/<postId>/`, and restrict `/api/media/[...key]` strictly to `media/` prefix |
| GSAP ScrollTrigger & Lenis desync or content stuck at `opacity: 0` | High | Sync Lenis scroll to `ScrollTrigger.update`, wrap triggers in `gsap.context()`, force progress vars to `1` and visible defaults under `@media (prefers-reduced-motion: reduce)` and `[data-reduced-motion="true"]` |
| Sticky sections broken by `overflow: hidden` | Med | Use `overflow-x: clip` on page wrappers instead of `overflow: hidden` |

## Parallelization Opportunities
- Once Task 2 finishes, Tasks 3–4 (portfolio foundation) and Tasks 5–7 (`r2-album-store`) have zero shared files and can be built cleanly back-to-back or in parallel.
- Once Task 8 finishes, Tasks 9 and 10 are independent section slices.
- Once Task 13 finishes, Tasks 14 (`/blog`) and 15 (`/admin`) are independent UI slices sharing only `src/lib/blog/types.ts` and `src/lib/blog/media.ts`.
