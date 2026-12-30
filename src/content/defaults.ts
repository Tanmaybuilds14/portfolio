import { featuredProjects, openSource, site } from "../data/portfolio";
import type {
  Contribution,
  ExperienceRole,
  ForkRecord,
  PortfolioContent,
  ProjectRecord,
} from "./types";

const keep = new Set(["relay", "inkwell"]);

const projects: ProjectRecord[] = featuredProjects
  .filter((project) => keep.has(project.slug))
  .map((project) => ({
    id: project.slug,
    slug: project.slug,
    title: project.title,
    category: project.category,
    year: project.year,
    status: project.status,
    tagline: project.tagline,
    summary: project.summary,
    tags: project.tags,
    stats: project.stats,
    highlights: project.highlights,
    stack: project.stack,
    sourceUrl: project.sourceUrl,
    liveUrl: project.liveUrl ?? "",
    featured: true,
    visual: project.visual === "relay" || project.visual === "inkwell" ? project.visual : "none",
    screenshots: [],
    accent: "#1d46b8",
  }));

export const contributions: Contribution[] = [
  {
    id: "stdlib-log1pmx",
    repo: "stdlib-js/stdlib",
    title: "fix: use series expansion in native log1pmx implementation",
    url: "https://github.com/stdlib-js/stdlib/pull/17431",
    status: "open",
    date: "2026-12-13",
    note: "Native math; needs review",
  },
  {
    id: "stdlib-variance",
    repo: "stdlib-js/stdlib",
    title: "fix: improve numerical stability of moving variance and stdev",
    url: "https://github.com/stdlib-js/stdlib/pull/17386",
    status: "open",
    date: "2026-12-11",
    note: "Statistics; needs review",
  },
  {
    id: "first-contributions",
    repo: "firstcontributions/first-contributions",
    title: "Add my name to contributors list",
    url: "https://github.com/firstcontributions/first-contributions/pull/115135",
    status: "merged",
    date: "2026-04-07",
    note: "First upstream pull request",
  },
];

const forks: ForkRecord[] = openSource.map((repo, index) => ({
  id: `fork-${index}`,
  name: repo.name,
  note: repo.note,
  href: repo.href,
  language: index === 0 ? "JavaScript" : index === 1 ? "TypeScript" : "Python",
}));

export const experience: ExperienceRole[] = [
  {
    id: "full-stack-intern-2026",
    role: "Full Stack Developer Intern",
    company: "Client & internal products",
    period: "Jul 2026 — Dec 2026",
    summary:
      "Built production business software across the full stack: data models, validated APIs, authenticated workflows, bilingual interfaces, document generation, testing and handover.",
    projects: [
      {
        id: "shipbuilder",
        title: "Shipbuilder",
        context:
          "Vessel Management & Order Management System · client / production B2B application",
        period: "Jul 2026 — Dec 2026",
        repo: "ship_management/ship-manager",
        summary:
          "A bilingual English/Japanese order management, master-data and report-generation platform for a Japanese vessel management and shipping company. Built in a three-person team and handed over with as-built documentation in both languages.",
        bullets: [
          "Delivered order entry, slab-based sales and payout pricing, 10+ master-data screens and 9+ PDF/CSV business documents.",
          "Designed a config-driven resource layer so validated CRUD, logical delete and CSV bulk updates come from one definition per master.",
          "Built serverless Chromium PDF generation with batch ZIP/merged-PDF output, carried totals and configurable CSV exports.",
          "Maintained 285 Vitest tests and 31 versioned database migrations through handover; tracked all 67 client requirements in a delivery matrix.",
        ],
        stack: [
          "Next.js 16",
          "React 19",
          "Supabase Postgres",
          "Firebase Auth",
          "TanStack Query",
          "Zod",
          "Puppeteer",
          "Vitest",
        ],
        screenshots: [],
        stats: [
          { value: "231", label: "Commits" },
          { value: "285", label: "Vitest tests" },
          { value: "31", label: "SQL migrations" },
        ],
      },
      {
        id: "sasugasu",
        title: "sasugasu",
        context: "Community Appreciation Point System · internal employee recognition product",
        period: "Dec 2026",
        repo: "point-transfer",
        summary:
          "An invitation-only employee recognition platform. Colleagues send thank-you messages, leaders approve them, and each approval awards 15 points toward community monthly and yearly goals. Replaced a legacy appreciation platform with a bilingual admin back office.",
        bullets: [
          "Kept Supabase unreachable from the browser: all reads and writes pass through authenticated Next.js server code with deny-all RLS.",
          "Moved daily limits, recipient rules, review and stale-message returns into atomic, locked Postgres functions using Asia/Tokyo boundaries.",
          "Implemented invitation-only onboarding, revocable five-day sessions, audit histories, goal analytics and bilingual reporting exports.",
          "Built an idempotent legacy CSV importer with dry-run validation and all-or-nothing commits; verified rules with PGlite and Playwright.",
        ],
        stack: [
          "Next.js 16",
          "React 19",
          "TypeScript",
          "Supabase",
          "Firebase Auth",
          "Resend",
          "Zod",
          "Playwright",
        ],
        screenshots: [],
        stats: [
          { value: "15", label: "Points per approval" },
          { value: "71", label: "Rule & database tests" },
          { value: "3", label: "Role levels" },
        ],
      },
    ],
  },
];

export const defaultContent: PortfolioContent = {
  version: 1,
  updatedAt: new Date().toISOString(),
  access: null,
  site: {
    name: site.name,
    role: site.role,
    focus: site.focus,
    location: site.location,
    timeZone: site.timeZone,
    email: site.email,
    availability: site.availability,
    github: site.github,
    linkedin: site.linkedin,
    bio: site.bio,
    intro: site.intro,
  },
  projects,
  experience,
  contributions,
  forks,
  appearance: {
    background: "paper",
    backgroundImage: "",
    backgroundOpacity: 0.35,
  },
};