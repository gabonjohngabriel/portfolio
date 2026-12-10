export interface StaticContactLink {
  id: "email" | "github" | "linkedin" | "resume";
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export interface EngineeringPrinciple {
  id: string;
  index: string;
  title: string;
  body: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  impact: string[];
  stack: string[];
}

export interface PeerTestimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  role: string;
  location: string;
  availability: string;
  heroLines: string[];
  heroSubline: string;
  heroFact: string;
  philosophyLead: string;
  philosophyBody: string;
  principles: EngineeringPrinciple[];
  experience: ExperienceEntry[];
  testimonials: PeerTestimonial[];
  contactLinks: StaticContactLink[];
  closingHeadline: string;
  closingSubline: string;
}

export const PROFILE: ProfileData = {
  name: "John Gabriel Gabon",
  shortName: "J.G. Gabon",
  role: "Full-Stack & Systems Frontend Engineer",
  location: "Manila, PH · UTC+8",
  availability: "Open to staff-track product & platform roles",
  heroLines: ["Systems that feel", "fast before you", "measure them."],
  heroSubline:
    "I design and ship edge-first web software, crisp motion interfaces, and durable developer tooling — from CSS compositor math down to Cloudflare Workers storage.",
  heroFact: "7+ years shipping production TypeScript, React, Astro & edge infrastructure",
  philosophyLead:
    "Good software respects the reader's time, the browser's main thread, and the engineer maintaining it a year later.",
  philosophyBody:
    "Every animation runs on compositor properties. Every API boundary is validated at the edge. Every component degrades cleanly when motion is reduced or networks slow down.",
  principles: [
    {
      id: "compositor-first",
      index: "01",
      title: "Choreography in CSS, orchestration in TypeScript",
      body: "Scroll drivers write normalized 0→1 variables into CSS custom properties; transforms, blends, and reduced-motion fallbacks stay declarative and predictable.",
    },
    {
      id: "boring-storage",
      index: "02",
      title: "Smallest infrastructure that holds under load",
      body: "Pick static assets, edge Workers, and object storage before reaching for multi-tier databases — then guard every write boundary with strict schemas and ETags.",
    },
    {
      id: "accessible-by-default",
      index: "03",
      title: "Keyboard, contrast, and calm motion built in",
      body: "Focus management, semantic landmarks, WCAG AA contrast, and a persistent Reduced Motion override ship as core features rather than post-launch patches.",
    },
  ],
  experience: [
    {
      id: "exp-soarbyte",
      role: "Lead Frontend & Edge Engineer",
      organization: "SoarByte Studio",
      period: "2024 — Present",
      location: "Manila · Hybrid",
      summary:
        "Architected multi-tenant web applications, edge-rendered storefronts, and internal publishing platforms on Astro, React, and Cloudflare Workers.",
      impact: [
        "Cut median LCP from 2.9s to 0.8s by moving marketing and catalog routes onto Workers Static Assets with selective SSR islands.",
        "Built a zero-database R2 media & publishing pipeline serving 140k+ monthly image views with immutable edge caching.",
        "Standardized design-token systems and Playwright accessibility gates across 6 client repositories.",
      ],
      stack: ["Astro", "TypeScript", "React", "Cloudflare Workers", "R2", "Tailwind v4"],
    },
    {
      id: "exp-veridian",
      role: "Senior Product Engineer",
      organization: "Veridian Cloud Systems",
      period: "2022 — 2024",
      location: "Remote · APAC",
      summary:
        "Owned the real-time observability console, query workbench, and component library for an infrastructure telemetry platform.",
      impact: [
        "Redesigned high-density log streaming tables handling 50k+ rows at 60fps without layout thrashing.",
        "Led migration to strict TypeScript and Vitest/Playwright CI gates, cutting UI regressions by 64%.",
        "Shipped keyboard-first command palettes and WCAG 2.1 AA compliance across 42 dashboard workflows.",
      ],
      stack: ["TypeScript", "React", "Radix UI", "GSAP", "Node.js", "PostgreSQL"],
    },
    {
      id: "exp-canopy",
      role: "Full-Stack Engineer",
      organization: "Canopy Commerce Labs",
      period: "2020 — 2022",
      location: "Makati, PH",
      summary:
        "Built checkout pipelines, inventory sync workers, and merchant storefronts for regional specialty retail brands.",
      impact: [
        "Reduced checkout bundle JavaScript by 52% and lifted mobile conversion rate by 18%.",
        "Implemented idempotent webhook processors with structured telemetry and automated replay.",
      ],
      stack: ["TypeScript", "Next.js", "Edge Functions", "Redis", "Playwright"],
    },
    {
      id: "exp-fieldwork",
      role: "Software Engineer",
      organization: "Fieldwork Digital",
      period: "2019 — 2020",
      location: "Manila, PH",
      summary:
        "Delivered interactive editorial microsites, custom CMS integrations, and automated asset pipelines.",
      impact: [
        "Engineered reusable CSS scroll-choreography primitives shared across 12 editorial launches.",
        "Automated responsive image optimization pipelines reducing average page payload by 61%.",
      ],
      stack: ["JavaScript", "CSS Architecture", "SVG", "Node.js", "CI/CD"],
    },
  ],
  testimonials: [
    {
      id: "test-1",
      quote:
        "John pairs rare visual sensitivity with systems discipline. He took a sprawling dashboard and turned it into the fastest, cleanest surface our customers touch.",
      author: "Elena Navarro",
      role: "VP of Engineering",
      organization: "Veridian Cloud Systems",
    },
    {
      id: "test-2",
      quote:
        "He pushes back when an architecture is heavier than the problem demands — then ships a smaller Cloudflare solution in half the time that actually holds up in production.",
      author: "Marcus Tan",
      role: "Principal Architect",
      organization: "SoarByte Studio",
    },
    {
      id: "test-3",
      quote:
        "Few engineers care equally about cubic-bezier timing, keyboard focus traps, and R2 ETag locking. Reviewing his pull requests consistently raised the bar for the whole team.",
      author: "Hannah Reyes",
      role: "Staff Design Engineer",
      organization: "Canopy Commerce Labs",
    },
  ],
  contactLinks: [
    {
      id: "email",
      label: "Email",
      handle: "hello@gabonjohngabriel.dev",
      href: "mailto:hello@gabonjohngabriel.dev",
      external: false,
    },
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/gabonjohngabriel",
      href: "https://github.com/gabonjohngabriel",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/gabonjohngabriel",
      href: "https://linkedin.com/in/gabonjohngabriel",
      external: true,
    },
    {
      id: "resume",
      label: "Resume PDF",
      handle: "Download CV (Placeholder)",
      href: "/resume-john-gabriel-gabon.pdf",
      external: true,
    },
  ],
  closingHeadline: "Let's build something sharp, fast, and built to last.",
  closingSubline:
    "Available for senior/staff frontend & full-stack engineering roles, architecture reviews, and select studio collaborations.",
};
