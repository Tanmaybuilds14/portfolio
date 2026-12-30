export const site = {
  name: "Tanmay Sarve",
  firstName: "Tanmay",
  monogram: "TS",
  role: "Full-stack developer",
  focus: "Backend & systems",
  location: "Pune, India",
  timeZone: "Asia/Kolkata",
  email: "sarvetanmay276@gmail.com",
  availability: "Open to internships & full-time roles",
  url: "https://tanmaysarve.vercel.app",
  github: "https://github.com/Tanmaybuilds14",
  linkedin: "https://www.linkedin.com/in/tanmay-sarve-29a384391/",
  bio: "I build full-stack products end to end — React interfaces on the surface, Node, Postgres and Redis underneath. I care most about the parts that are easy to get wrong: state, failure and the seams between systems.",
  intro:
    "I'm a full-stack developer from Pune, finishing a BCA. I build the whole path from browser to database — and the queues, sockets and schemas in between. My favourite problems are the ones where a clean UI has to stay honest about a complicated backend.",
};

export const hero = {
  lineOne: "I build the parts",
  lineTwo: "of the web that",
  emphasis: "have to work",
};

export const socials = [
  { label: "GitHub", href: site.github, handle: "@Tanmaybuilds14" },
  { label: "LinkedIn", href: site.linkedin, handle: "in/tanmay-sarve" },
  { label: "Email", href: `mailto:${site.email}`, handle: site.email },
];

export const stats = [
  { value: 16, suffix: "", label: "Public repositories" },
  { value: 9, suffix: "", label: "Live deployments" },
  { value: 2, suffix: "+", label: "Years writing code" },
];

export const stackTicker = [
  "TypeScript",
  "React 19",
  "Next.js 16",
  "Node.js",
  "PostgreSQL",
  "Redis",
  "BullMQ",
  "Yjs",
  "Prisma",
  "Docker",
  "Cloudflare",
  "WebSockets",
];

export type ProjectVisual = "relay" | "inkwell";

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  status: string;
  tagline: string;
  summary: string;
  tags: string[];
  stats: { value: string; label: string }[];
  highlights: { title: string; description: string }[];
  stack: { layer: string; value: string }[];
  sourceUrl: string;
  liveUrl?: string;
  visual: ProjectVisual;
};

export const featuredProjects: Project[] = [
  {
    slug: "relay",
    title: "Relay",
    category: "Backend infrastructure",
    year: "2026",
    status: "In active development",
    tagline: "Webhooks that never quietly fail.",
    summary:
      "A webhook delivery platform with at-least-once delivery, HMAC-signed requests, jittered retries and a replayable ledger — built as a TypeScript monorepo for Cloudflare.",
    tags: ["Next.js 16", "TypeScript", "BullMQ", "PostgreSQL", "Redis", "Cloudflare"],
    stats: [
      { value: "38ms", label: "p50 fan-out" },
      { value: "8×", label: "Jittered retries" },
      { value: "90d", label: "Replayable ledger" },
    ],
    highlights: [
      {
        title: "At-least-once fan-out",
        description:
          "An ingest API accepts an event, a queue-backed pipeline expands it to every subscribed endpoint, and each attempt is recorded before anything is acknowledged.",
      },
      {
        title: "Failure is a first-class path",
        description:
          "Exponential backoff with full jitter, dead-letter queues, idempotent delivery keys and an SSRF guard. Endpoints can be replayed without re-sending the original event.",
      },
      {
        title: "A ledger, not a black box",
        description:
          "Every request, response and retry is inspectable. Delivery metrics and endpoint health come from the same records the replay tooling uses.",
      },
      {
        title: "One contract, many processes",
        description:
          "Web, API, relay, worker and receiver are separate deployables sharing typed database, queue and security packages — with schema-drift tests in CI.",
      },
    ],
    stack: [
      { layer: "Web & API", value: "Next.js 16; React 19; TypeScript" },
      { layer: "Pipeline", value: "BullMQ; Redis 7; Node workers" },
      { layer: "Data", value: "PostgreSQL 16; typed SQL packages" },
      { layer: "Platform", value: "Cloudflare Workers; OpenNext; Docker" },
    ],
    sourceUrl: "https://github.com/Tanmaybuilds14/Relay-",
    visual: "relay",
  },
  {
    slug: "inkwell",
    title: "Inkwell",
    category: "Realtime & systems",
    year: "2026",
    status: "Source available",
    tagline: "Two people. One paragraph. Zero conflicts.",
    summary:
      "A self-hostable collaborative document platform. Yjs CRDTs merge every keystroke — with live presence, version history and permissions enforced on every WebSocket frame.",
    tags: ["Next.js 16", "Yjs", "Tiptap", "PostgreSQL", "Redis", "Prisma"],
    stats: [
      { value: "<300ms", label: "Edit propagation" },
      { value: "4", label: "Server-enforced roles" },
      { value: "5 min", label: "Snapshot interval" },
    ],
    highlights: [
      {
        title: "Conflict-free co-editing",
        description:
          "Documents are CRDTs, so two people typing into the same sentence at the same millisecond converge on every client. Edits fan out across sync instances over per-document Redis pub/sub.",
      },
      {
        title: "Presence that reads like a person",
        description:
          "Stable per-author colours, named carets, remote selection bands and an honest connection pill — Live, Connecting, Reconnecting or Offline, with edits queued locally.",
      },
      {
        title: "Permissions on every frame",
        description:
          "OWNER, EDITOR, COMMENTER and VIEWER are checked server-side on every HTTP request and every WebSocket frame. Share links use signed, revocable tokens — never raw document IDs.",
      },
      {
        title: "History as a hot swap",
        description:
          "Snapshots run every five minutes while a document is edited. Restoring publishes the old state over Redis; every connected client updates without a reload, and the pre-restore state is saved first.",
      },
    ],
    stack: [
      { layer: "Framework", value: "Next.js 16; React 19; Tiptap 3" },
      { layer: "Realtime", value: "Yjs 13; y-websocket; y-protocols" },
      { layer: "Persistence", value: "PostgreSQL; Prisma 7; Redis 7" },
      { layer: "Platform", value: "Clerk; Inngest; Resend; Docker" },
      { layer: "Tested with", value: "Vitest; Playwright; Artillery" },
    ],
    sourceUrl: "https://github.com/Tanmaybuilds14/Inkwell",
    liveUrl: "https://inkwell-kohl-two.vercel.app",
    visual: "inkwell",
  },
];

export const openSource = [
  {
    name: "stdlib",
    note: "Numerical computing for JavaScript",
    href: "https://github.com/Tanmaybuilds14/stdlib",
  },
  {
    name: "Rocket.Chat",
    note: "Secure team messaging platform",
    href: "https://github.com/Tanmaybuilds14/Rocket.Chat",
  },
  {
    name: "Zulip",
    note: "Threaded team chat, Python",
    href: "https://github.com/Tanmaybuilds14/zulip",
  },
];

export const skillGroups = [
  {
    title: "Languages",
    icon: "braces",
    items: ["TypeScript", "JavaScript", "SQL", "HTML", "CSS"],
  },
  {
    title: "Frontend",
    icon: "panels",
    items: ["React 19", "Next.js 16", "Tailwind v4", "Vite", "Motion"],
  },
  {
    title: "Backend",
    icon: "server",
    items: ["Node.js", "Express", "REST APIs", "WebSockets", "BullMQ", "Yjs"],
  },
  {
    title: "Data & infra",
    icon: "database",
    items: ["PostgreSQL", "Prisma", "MongoDB", "Redis", "Firebase", "Docker"],
  },
  {
    title: "Shipping",
    icon: "rocket",
    items: ["Cloudflare", "Vercel", "Git", "Vitest", "Playwright", "Figma"],
  },
];

export const principles = [
  {
    number: "01",
    title: "Model the failure first",
    body: "Retries, empty states and offline queues are part of the feature. If a screen cannot explain what the server is doing, the screen is wrong.",
  },
  {
    number: "02",
    title: "Data models before pixels",
    body: "Most hard bugs are schema bugs wearing a UI costume. I design entities, legal transitions and constraints before drawing the dashboard.",
  },
  {
    number: "03",
    title: "Ship small, read the logs",
    body: "Small releases and real feedback beat a perfect launch plan. Instrument the path, find where it actually hurts, then fix that.",
  },
];