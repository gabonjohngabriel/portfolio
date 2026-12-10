# Task List: Developer Portfolio & R2 Album Blog (Astro 6 + Cloudflare Workers)

Canonical task list for [SPEC.md](../SPEC.md) and [plan.md](./plan.md).

---

## Task 1: Scaffold Astro 6 + Cloudflare Workers Config & Dependencies

**Description:** Initialize the Astro 6 project at the repository root with `@astrojs/cloudflare`, `@astrojs/react`, React 19, `@tailwindcss/vite`, Tailwind CSS v4, `gsap`, `lenis`, `@radix-ui/react-dialog`, `lucide-react`, `zod`, `wrangler`, and dev/test tooling; configure `astro.config.mjs` (adapter, React, Tailwind Vite plugin, Fonts API for `Geist`, `Geist Mono`, `Instrument Serif`), `wrangler.jsonc` (`gabonjohngabriel-portfolio`, `ASSETS`, `BLOG_BUCKET` -> `gabonjohngabriel-blog-media`, `observability.enabled` + `traces.enabled`), `tsconfig.json`, `.dev.vars.example`, and `.gitignore`.

**Acceptance criteria:**
- [x] `package.json` includes all dependencies and scripts (`dev`, `build`, `preview`, `deploy`, `check`, `lint`, `test`, `test:e2e`, `cf-typegen`)
- [x] `wrangler.jsonc` configures `compatibility_date: "2026-12-10"`, `nodejs_compat`, `ASSETS`, `BLOG_BUCKET`, and `observability` (logs + traces)
- [x] `npx wrangler types` succeeds and generates Worker binding types

**Verification:**
- [x] Types generate cleanly: `npx wrangler types`
- [x] Check succeeds: `npx astro check`

**Dependencies:** None

**Files likely touched:**
- `package.json`
- `astro.config.mjs`
- `wrangler.jsonc`
- `tsconfig.json`
- `.dev.vars.example`
- `.gitignore`

**Estimated scope:** Medium (6 config files)

---

## Task 2: Configure Green Design Tokens, BaseLayout, ESLint, Vitest & AGENTS.md

**Description:** Define Tailwind CSS v4 and the semantic green palette tokens (`--surface-night`, `--surface-card`, `--surface-cream`, `--ink-dark`, `--ink-light`, `--accent-primary`, `--accent-secondary`) in `src/styles/globals.css`, create `src/layouts/BaseLayout.astro` with Astro 6 `<Font />` preloads and SEO/OG meta tags, configure `vitest.config.ts` and `eslint.config.mjs`, and add root `AGENTS.md` with project rules and commands.

**Acceptance criteria:**
- [x] `src/styles/globals.css` imports Tailwind v4 and defines all semantic green tokens + reduced-motion base rules
- [x] `src/layouts/BaseLayout.astro` renders `<Font />` tags for `--font-geist`, `--font-geist-mono`, and `--font-display`, skip-to-content link, and Open Graph tags
- [x] Starter `/` page builds cleanly with `npm run build` and `npm run test -- --run` runs cleanly

**Verification:**
- [x] Tests pass: `npm run test -- --run`
- [x] Build succeeds: `npx astro check && npx tsc --noEmit && npm run lint && npm run build`

**Dependencies:** Task 1

**Files likely touched:**
- `src/styles/globals.css`
- `src/layouts/BaseLayout.astro`
- `vitest.config.ts`
- `eslint.config.mjs`
- `AGENTS.md`

**Estimated scope:** Medium (5 files)

---

## Task 3: Author Typed Portfolio Placeholder Data Modules

**Description:** Create strongly typed placeholder content personalized for **John Gabriel Gabon**: profile metadata, static contact links (email `mailto:`, GitHub, LinkedIn, resume PDF placeholder), 3 engineering principles, 4 green-spectrum craft chapters, 6 featured projects across (`Web`, `Systems`, `OSS`), 3 peer testimonials, 12 collage frames, and 4 experience timeline entries, plus a data-integrity unit test.

**Acceptance criteria:**
- [x] All data structures are strictly typed with zero `any`
- [x] Static contact links include email, GitHub, LinkedIn, and resume PDF placeholder
- [x] Unit test validates unique slugs/IDs, valid categories, and non-empty fields

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/data.test.ts`
- [x] Type-check passes: `npx tsc --noEmit`

**Dependencies:** Task 2

**Files likely touched:**
- `src/data/profile.ts`
- `src/data/chapters.ts`
- `src/data/projects.ts`
- `tests/unit/data.test.ts`

**Estimated scope:** Medium (4 files)

---

## Task 4: Implement Motion & Preference Hooks

**Description:** Implement `MotionPrefsProvider` + `useReducedMotion` (merging OS `prefers-reduced-motion: reduce` with persisted `localStorage` dock toggle and syncing `[data-reduced-motion]` on `<html>`), `useLenis` (smooth scrolling synced to GSAP ScrollTrigger, bypassed under reduced motion), and `usePointerVars` (rAF-throttled normalized `-1..1` CSS variable updater), with unit tests.

**Acceptance criteria:**
- [x] `useReducedMotion` reacts to OS media query changes and manual toggle persistence
- [x] `useLenis` initializes Lenis (`duration: 1`, cubic ease-out) and cleans up on unmount or reduced motion
- [x] `usePointerVars` updates target CSS variables cleanly without layout thrash

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/motion-hooks.test.tsx`
- [x] Type-check passes: `npx tsc --noEmit`

**Dependencies:** Task 2

**Files likely touched:**
- `src/hooks/useReducedMotion.tsx`
- `src/hooks/useLenis.ts`
- `src/hooks/usePointerVars.ts`
- `tests/unit/motion-hooks.test.tsx`

**Estimated scope:** Medium (4 files)

---

## Checkpoint: Foundation (After Tasks 1–4)
- [x] `npx wrangler types && npx astro check && npx tsc --noEmit && npm run lint && npm run test -- --run && npm run build` all pass

---

## Task 5: Implement Album Schema, Slug Helpers & Magic-Byte Image Validator

**Description:** Create `src/lib/blog/types.ts` (strict TypeScript interfaces + Zod schemas for `AlbumImage`, `AlbumPost`, `AlbumPostSummary`, create/update payloads, and slug sanitization) and `src/lib/blog/media.ts` (magic-byte sniffing for JPEG/PNG/WebP/AVIF, explicit rejection of SVG/HTML/spoofed files, `10 MB` limit, UUID key generation under `media/<postId>/`, path-traversal validation, and `getMediaUrl()` supporting optional `R2_PUBLIC_BASE_URL`).

**Acceptance criteria:**
- [x] Magic-byte detection accepts valid JPEG, PNG, WebP, AVIF and rejects SVG, HTML, text, and mismatched MIME headers
- [x] Size limit (`10 MB`), image count limit (`24`), and safe `media/<postId>/<uuid>.<ext>` key validation are enforced
- [x] Unit tests cover all valid/invalid byte signatures, traversal attempts, and URL formatting

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/media.test.ts`
- [x] Type-check passes: `npx tsc --noEmit`

**Dependencies:** Task 2

**Files likely touched:**
- `src/lib/blog/types.ts`
- `src/lib/blog/media.ts`
- `tests/unit/media.test.ts`

**Estimated scope:** Small (3 files)

---

## Task 6: Implement R2-Only Album Store with ETag Optimistic Locking & Cleanup

**Description:** Build `src/lib/blog/r2-store.ts` implementing full CRUD against `R2Bucket`: `listPublishedPosts` (with tag/limit/cursor), `listAllPosts`, `getPostBySlug`, `getPostById`, `createPost`, `updatePost` (deleting removed R2 image keys), and `deletePost` (deleting post JSON + all `media/<postId>/*` keys). Protect `posts/index.json` updates via conditional `put(..., { onlyIf: { etagMatches } })` (and `etagDoesNotMatch: "*"` on initial create) with 3-attempt retry. Include a faithful in-memory `R2Bucket` mock and comprehensive unit tests.

**Acceptance criteria:**
- [x] Empty R2 bucket gracefully returns `[]` and creates `posts/index.json` on first write
- [x] Concurrent ETag mismatch triggers automatic read-modify-write retry and preserves both writes
- [x] Updating a post removes deselected image keys from R2; deleting a post removes post JSON, all media keys, and index entry

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/r2-store.test.ts`
- [x] Type-check passes: `npx tsc --noEmit`

**Dependencies:** Task 5

**Files likely touched:**
- `src/lib/blog/r2-store.ts`
- `tests/unit/helpers/mock-r2.ts`
- `tests/unit/r2-store.test.ts`

**Estimated scope:** Small (3 files)

---

## Task 7: Build Public Blog Read & R2 Media Streaming Endpoints

**Description:** Implement SSR API endpoints (`export const prerender = false;`) using `import { env } from "cloudflare:workers"`: `GET /api/posts` (published feed with `?limit=`, `?tag=`, `?cursor=`), `GET /api/posts/[slug]` (published post detail), and `GET /api/media/[...key]` (validates `media/` prefix, streams `object.body` directly from R2, handles `If-None-Match` → `304`, sets immutable `Cache-Control` and `X-Content-Type-Options: nosniff`).

**Acceptance criteria:**
- [x] `/api/posts` never returns draft posts and clamps `limit` (`1..50`)
- [x] `/api/media/[...key]` rejects non-`media/` or traversal keys with `400/404`, streams valid images, and returns `304` on matching `If-None-Match`
- [x] Unit tests verify response headers, status codes, and draft isolation

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/public-api.test.ts`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Task 6

**Files likely touched:**
- `src/pages/api/posts/index.ts`
- `src/pages/api/posts/[slug].ts`
- `src/pages/api/media/[...key].ts`
- `tests/unit/public-api.test.ts`

**Estimated scope:** Medium (4 files)

---

## Checkpoint: R2 Album Store & Public API (After Tasks 5–7)
- [x] `npx astro check && npx tsc --noEmit && npm run lint && npm run test -- --run && npm run build` all pass

---

## Task 8: Build Global Chrome (PageLoader, Adaptive Navbar, ScrollProgressEdge, UtilityDock)

**Description:** Implement the four global chrome components: session-gated `@property --sticker-edge` peel `PageLoader` (`loader.css`, `/` only), fixed `Navbar` whose ink blends smoothly via `color-mix()` driven by `--nav-progress` (with anchor links `#about`, `#craft`, `#work`, `#experience`, `#contact`, top-level `Blog` link to `/blog`, and Radix mobile drawer), right-edge lime `ScrollProgressEdge`, and floating `UtilityDock` (Reduced Motion toggle + scroll-to-top).

**Acceptance criteria:**
- [x] `PageLoader` plays once per session (`sessionStorage`) and is skipped immediately under Reduced Motion
- [x] `Navbar` updates `--nav-progress` (`0 → 1`) on `/` and renders clean cross-route navigation on `/blog` and `/admin`
- [x] `UtilityDock` toggles Reduced Motion state with accessible `aria-pressed` feedback

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/chrome.test.tsx`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Tasks 3, 4

**Files likely touched:**
- `src/styles/loader.css`
- `src/components/chrome/PageLoader.tsx`
- `src/components/chrome/Navbar.tsx`
- `src/components/chrome/ScrollProgressEdge.tsx`
- `src/components/chrome/UtilityDock.tsx`
- `tests/unit/chrome.test.tsx`

**Estimated scope:** Medium (6 files — cohesive chrome slice)

---

## Task 9: Build OpeningHero, PhilosophySection & Sticky CraftChapters

**Description:** Implement `OpeningHero` (`#top`) on `#0b130f` with staggered kinetic word-by-word headline entrance (`cubic-bezier(.16, 1, .3, 1)`), loader-exit delay chaining (`--opening-reveal-delay`), and subtle fine-pointer parallax (`--opening-x/y`); `PhilosophySection` (`#about`) on `#f5f7f2` with editorial statement + 3 principles; and `CraftChapters` (`#craft`) with a sticky left narrative column paired with 4 scrubbed discipline chapters (`--chapter-progress`, per-chapter green `--chapter-accent`).

**Acceptance criteria:**
- [x] Hero words and all 4 craft chapters remain 100% visible under Reduced Motion (`--chapter-progress: 1`)
- [x] Left column in `CraftChapters` stays sticky on desktop (`>= 900px`) using `overflow-x: clip` and stacks cleanly on mobile
- [x] Surface transitions meet WCAG 2.1 AA contrast

**Verification:**
- [x] Tests pass: `npm run test -- --run`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Tasks 3, 4, 8

**Files likely touched:**
- `src/styles/opening.css`
- `src/styles/scenes.css`
- `src/components/sections/OpeningHero.tsx`
- `src/components/sections/PhilosophySection.tsx`
- `src/components/sections/CraftChapters.tsx`

**Estimated scope:** Medium (5 files)

---

## Task 10: Build ProjectsShowcase (Card Deck, Filters, Radix Modal & Testimonials)

**Description:** Implement `ProjectsShowcase` (`#work`) on `#131f19` featuring category filter pills (`All`, `Web`, `Systems`, `OSS`), interactive featured project card deck with CSS discard/advance keyframes (`deck.css`) and `--card-x/y` hover tilt (disabled under Reduced Motion), bespoke crisp SVG/CSS project artboards, accessible Radix `<dialog>` case-study modal (`ProjectModal`), and 1/3 peer testimonial switcher.

**Acceptance criteria:**
- [x] Category filters update the active deck and count accurately
- [x] Next/Prev controls advance/discard cards with wrap-around and keyboard support
- [x] "Inspect Case Study" opens `ProjectModal` with architecture notes, stack tags, and external links, closing cleanly on `Escape` or backdrop click

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/projects-showcase.test.tsx`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Tasks 3, 4

**Files likely touched:**
- `src/styles/deck.css`
- `src/components/ui/ProjectModal.tsx`
- `src/components/sections/ProjectsShowcase.tsx`
- `tests/unit/projects-showcase.test.tsx`

**Estimated scope:** Medium (4 files)

---

## Task 11: Build WorkCollageTunnel, ExperienceSection, LatestPostsStrip, ClosingCta & Assemble `/`

**Description:** Implement `WorkCollageTunnel` (`#gallery`) with scrubbed `--zoom-outro-progress` driving pure-CSS `clamp()` staggered tile reveals, `ExperienceSection` (`#experience`) on `#f5f7f2`, `LatestPostsStrip` (`#writing`) hydrating up to 3 published posts from `GET /api/posts?limit=3` (degrading cleanly when empty), and `ClosingCta` + `Footer` (`#contact`) with static links — then assemble all sections + Global Chrome into prerendered `src/pages/index.astro`.

**Acceptance criteria:**
- [x] `WorkCollageTunnel` degrades to a clean static grid under Reduced Motion
- [x] `LatestPostsStrip` renders up to 3 latest posts linking to `/blog/[slug]` and hides gracefully when R2 has zero published posts
- [x] `src/pages/index.astro` is prerendered static HTML with zero console errors

**Verification:**
- [x] Tests pass: `npm run test -- --run`
- [x] Build succeeds: `npx astro check && npx tsc --noEmit && npm run lint && npm run build`

**Dependencies:** Tasks 7, 8, 9, 10

**Files likely touched:**
- `src/components/sections/WorkCollageTunnel.tsx`
- `src/components/sections/ExperienceSection.tsx`
- `src/components/sections/LatestPostsStrip.tsx`
- `src/components/sections/ClosingCta.tsx`
- `src/pages/index.astro`

**Estimated scope:** Medium (5 files)

---

## Checkpoint: Portfolio Showcase Assembly (After Tasks 8–11)
- [x] Prerendered `/` builds cleanly; all portfolio unit tests pass; `astro check`, `tsc`, ESLint, and `astro build` pass

---

## Task 12: Implement Web Crypto Admin Auth, Login/Logout API & Route/CSRF Middleware

**Description:** Implement `src/lib/auth/session.ts` using Web Crypto (`crypto.subtle` SHA-256 constant-time password comparison + HMAC-SHA256 signed stateless session cookie with expiration), `src/middleware.ts` guarding `/admin` (redirecting to `/admin/login`), `/api/admin/*` (returning `401` JSON, except `/api/admin/login`), and enforcing same-origin `Origin` checks on mutating admin routes, plus `POST /api/admin/login` and `POST /api/admin/logout`.

**Acceptance criteria:**
- [x] Tampered, expired, or missing cookies are rejected consistently
- [x] Password verification uses constant-time comparison and never logs secrets
- [x] Cross-origin `POST`/`PATCH`/`DELETE` to `/api/admin/*` is rejected with `403`

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/session.test.ts`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Task 2

**Files likely touched:**
- `src/lib/auth/session.ts`
- `src/middleware.ts`
- `src/pages/api/admin/login.ts`
- `src/pages/api/admin/logout.ts`
- `tests/unit/session.test.ts`

**Estimated scope:** Medium (5 files)

---

## Task 13: Build Admin Post CRUD & R2 Multi-Image Upload Endpoints

**Description:** Implement authenticated SSR endpoints (`export const prerender = false;`): `POST /api/admin/upload` (multipart file upload validated via `media.ts` magic bytes & `10 MB` cap → writes `media/<postId>/<imageId>.<ext>` to `BLOG_BUCKET`), `GET/POST /api/admin/posts` (list drafts + published; create post), and `PATCH/DELETE /api/admin/posts/[id]` (update post + remove deselected R2 images; delete post + remove all R2 images), with structured JSON error logging and unit tests.

**Acceptance criteria:**
- [x] `POST /api/admin/upload` rejects SVG/non-images/oversized files (`400`/`413`) and persists validated images to R2
- [x] `POST`, `PATCH`, and `DELETE` validate Zod payloads, enforce `max 24 images`, and clean up removed/deleted R2 media keys
- [x] Unit tests cover create, upload, edit-with-media-removal, and delete cleanup paths

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/admin-api.test.ts`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Tasks 6, 12

**Files likely touched:**
- `src/pages/api/admin/upload.ts`
- `src/pages/api/admin/posts/index.ts`
- `src/pages/api/admin/posts/[id].ts`
- `tests/unit/admin-api.test.ts`

**Estimated scope:** Medium (4 files)

---

## Task 14: Build Facebook-Style `/blog` Feed, Smart Photo Collage, Lightbox & `/blog/[slug]` Page

**Description:** Build the visitor-facing SSR album blog in the shared green design system: `PhotoCollageGrid` (smart 1 full, 2 split, 3 asymmetric mosaic, 4+ grid with `+N` badge), accessible Radix `PhotoLightbox` (keyboard Left/Right/Escape, image counter, alt text), `PostFeedCard` (author header, formatted timestamp, title, description, tags, inline collage, permalink button), `src/pages/blog/index.astro` (SSR vertical feed with tag filter pills & meaningful empty state), and `src/pages/blog/[slug].astro` (SSR full uncompressed album + OG tags + subtle "Draft Preview" banner when viewed by an authenticated admin; `404` for unauthenticated draft access).

**Acceptance criteria:**
- [x] `PhotoCollageGrid` renders distinct, balanced layouts for 1, 2, 3, 4, and 5+ (`+N` overlay) photos with zero layout shift
- [x] Clicking any photo opens `PhotoLightbox` with keyboard `ArrowLeft`/`ArrowRight`/`Escape` navigation
- [x] `/blog/[slug]` serves `404` for drafts to visitors and renders a "Draft Preview" banner for authenticated admins

**Verification:**
- [x] Tests pass: `npm run test -- --run tests/unit/photo-collage.test.tsx`
- [x] Build succeeds: `npx astro check && npm run build`

**Dependencies:** Tasks 7, 8, 12

**Files likely touched:**
- `src/components/blog/PhotoCollageGrid.tsx`
- `src/components/blog/PhotoLightbox.tsx`
- `src/components/blog/PostFeedCard.tsx`
- `src/pages/blog/index.astro`
- `src/pages/blog/[slug].astro`
- `tests/unit/photo-collage.test.tsx`

**Estimated scope:** Medium (6 files — cohesive blog UI slice)

---

## Task 15: Build `/admin/login` & `/admin` Composer Dashboard

**Description:** Build the solo-author CMS UI: `src/pages/admin/login.astro` (accessible password login form with error feedback), `src/pages/admin/index.astro` (guarded SSR shell passing initial posts + media base URL), `PostComposer` (Facebook-style top composer with title, description, tags, drag-and-drop multi-image uploader showing upload progress, move-left/move-right reordering, "Set as cover" badge, alt-text input, remove button, and Save Draft / Publish actions), `PostManageList` (filter Draft/Published, Edit-in-composer, quick Publish/Unpublish, Delete with confirmation), and `AdminDashboard` orchestrator.

**Acceptance criteria:**
- [x] Unauthenticated visit to `/admin` redirects cleanly to `/admin/login`; valid login redirects to `/admin`
- [x] Composer supports selecting/dropping multiple images, reordering, picking a cover photo, and creating or editing a post live against R2
- [x] All controls are keyboard-accessible with clear loading, error, and empty states

**Verification:**
- [x] Tests pass: `npm run test -- --run`
- [x] Build succeeds: `npx astro check && npx tsc --noEmit && npm run lint && npm run build`

**Dependencies:** Tasks 12, 13, 14

**Files likely touched:**
- `src/pages/admin/login.astro`
- `src/pages/admin/index.astro`
- `src/components/admin/PostComposer.tsx`
- `src/components/admin/PostManageList.tsx`
- `src/components/admin/AdminDashboard.tsx`

**Estimated scope:** Medium (5 files)

---

## Checkpoint: Full Application Integration (After Tasks 12–15)
- [x] `npx astro check && npx tsc --noEmit && npm run lint && npm run test -- --run && npm run build` all pass
- [x] Local `npm run dev` (Cloudflare `workerd`) supports full `/admin` login → multi-image upload → publish → `/blog` collage + lightbox → `/blog/[slug]` → edit → delete cleanup

---

## Task 16: Playwright E2E Suite (Portfolio + Admin-to-Blog R2 Round-Trip)

**Description:** Configure Playwright against the local Astro + Cloudflare Workers server (`npm run preview` / `npm run dev` with local `.dev.vars` test credentials) and write two E2E suites: `tests/e2e/portfolio.spec.ts` (desktop `1440×900` & mobile `390×844` zero console errors, zero horizontal overflow, scroll `--nav-progress`, Radix project modal keyboard flow, Reduced Motion dock toggle visibility) and `tests/e2e/blog-admin.spec.ts` (unauthenticated redirect, login, upload 2 PNG images + publish post, verify inline collage + lightbox on `/blog` and full album on `/blog/[slug]`, delete post and verify removal + media `404`).

**Acceptance criteria:**
- [x] Portfolio E2E passes at `1440×900` and `390×844` with zero console errors and zero horizontal overflow
- [x] Admin → Blog E2E proves full R2 upload, publish, feed render, lightbox, permalink, and delete cleanup round-trip
- [x] `npx playwright test` exits `0`

**Verification:**
- [x] E2E passes: `npx playwright test`
- [x] Full quality gate passes: `npx astro check && npx tsc --noEmit && npm run lint && npm run test -- --run && npm run build`

**Dependencies:** Tasks 11, 15

**Files likely touched:**
- `playwright.config.ts`
- `tests/e2e/portfolio.spec.ts`
- `tests/e2e/blog-admin.spec.ts`

**Estimated scope:** Small (3 files)

---

## Checkpoint: Complete
- [x] All unit tests, Playwright E2E tests, `astro check`, `tsc --noEmit`, ESLint, and production `astro build` pass cleanly
- [x] Walkthrough artifact created with verification evidence; ready for human review & Cloudflare deploy
