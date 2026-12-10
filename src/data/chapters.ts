export interface CraftChapterItem {
  id: string;
  index: string;
  discipline: string;
  headline: string;
  summary: string;
  accent: string;
  deliverables: string[];
  metricLabel: string;
  metricValue: string;
}

export const CRAFT_CHAPTERS: CraftChapterItem[] = [
  {
    id: "chapter-frontend",
    index: "01",
    discipline: "Frontend & Motion",
    headline: "Kinetic typography & compositor-only choreography",
    summary:
      "Interfaces that respond immediately to scroll and pointer intent without stealing main-thread frames — backed by strict design tokens, Radix accessibility primitives, and zero-flicker reduced-motion fallbacks.",
    accent: "#10b981",
    deliverables: [
      "CSS custom-property scroll math & @property transitions",
      "WCAG 2.1 AA keyboard-navigable dialogs, drawers & decks",
      "Responsive typography scales across 320px–1440px+",
    ],
    metricLabel: "Frame budget",
    metricValue: "< 8ms / frame",
  },
  {
    id: "chapter-systems",
    index: "02",
    discipline: "Systems & APIs",
    headline: "Strict contracts, magic-byte safety & optimistic locks",
    summary:
      "Every API route validates inputs with Zod, streams binary payloads without buffering unbounded memory, and protects shared state with conditional ETag concurrency and stateless Web Crypto auth.",
    accent: "#059669",
    deliverables: [
      "Zod-validated REST endpoints & typed client contracts",
      "Web Crypto HMAC sessions & constant-time secret checks",
      "Zero-database R2 manifest locking with conflict retry",
    ],
    metricLabel: "Type safety",
    metricValue: "100% strict TS",
  },
  {
    id: "chapter-cloud",
    index: "03",
    discipline: "Cloud & Edge Infra",
    headline: "Static speed at the edge, Workers where state lives",
    summary:
      "Hybrid Astro deployments serving prerendered pages from Cloudflare Workers Static Assets while dynamic album feeds, media proxies, and admin mutations execute globally on workerd.",
    accent: "#65a30d",
    deliverables: [
      "Cloudflare Workers + Static Assets + R2 object storage",
      "Immutable edge caching with ETag / 304 validation",
      "Structured Workers Logs & distributed Traces enabled",
    ],
    metricLabel: "Cold-path TTFB",
    metricValue: "< 45ms edge",
  },
  {
    id: "chapter-tooling",
    index: "04",
    discipline: "Developer Tooling",
    headline: "Fast feedback loops that catch regressions before merge",
    summary:
      "Automated unit, component, and Playwright E2E suites paired with generated Cloudflare binding types so every PR proves behavior across desktop, mobile, and reduced-motion modes.",
    accent: "#0d9488",
    deliverables: [
      "Vitest + RTL with faithful in-memory R2 test doubles",
      "Playwright cross-viewport & keyboard E2E verification",
      "Generated wrangler types & zero-warning ESLint gates",
    ],
    metricLabel: "CI Gate",
    metricValue: "Check + Unit + E2E",
  },
];
