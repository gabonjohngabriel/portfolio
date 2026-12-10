# Project Rules: gabonjohngabriel-portfolio

## Tech Stack
- Astro 7 (`output: "static"`, on-demand SSR with `export const prerender = false;`)
- `@astrojs/cloudflare` on Cloudflare Workers + Workers Static Assets + single R2 bucket (`BLOG_BUCKET`)
- `@astrojs/react` (React 19 islands for interactive UI), TypeScript strict mode, Tailwind CSS v4 (`@tailwindcss/vite`)
- GSAP + ScrollTrigger, Lenis, Radix UI (`@radix-ui/react-dialog`), Lucide, Zod
- Vitest + React Testing Library (unit/component) + Playwright (E2E)

## Commands
- Generate Worker types: `npx wrangler types`
- Dev (local `workerd` + R2): `npm run dev`
- Astro check: `npx astro check`
- TypeScript check: `npx tsc --noEmit`
- Lint: `npm run lint`
- Unit tests: `npm run test -- --run`
- Build: `npm run build`
- Preview Worker locally: `npm run preview`
- E2E tests: `npx playwright test`

## Conventions
- Strict TypeScript everywhere; zero `any`.
- Access Cloudflare Worker bindings via `import { env } from "cloudflare:workers"`.
- Run `npx wrangler types` after modifying `wrangler.jsonc`; never hand-write duplicate `Env` definitions.
- Keep GSAP/Lenis inside client-only React `useEffect` hooks with `gsap.context()` cleanup; never break SSR.
- Always respect both `prefers-reduced-motion: reduce` and `html[data-reduced-motion="true"]` (never trap content at `opacity: 0`).
- Use semantic green CSS tokens (`--surface-night`, `--surface-card`, `--surface-cream`, `--ink-dark`, `--ink-light`, `--accent-primary`, `--accent-secondary`).
- Validate uploaded R2 images by binary magic bytes (JPEG, PNG, WebP, AVIF only; max 10 MB; never allow SVG/HTML).

## Boundaries
- Always: run `astro check`, `tsc --noEmit`, `lint`, and `test` after each slice.
- Never: commit `.dev.vars`, `.env`, secrets, or bypass `src/middleware.ts` auth/CSRF guards.
- Ask first: adding a database (D1/Postgres/Supabase), public writes (likes/comments), or heavy 3D libraries.
