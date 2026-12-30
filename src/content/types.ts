import type { PasscodeRecord } from "./access";

export type ProjectStat = {
  value: string;
  label: string;
};

export type ProjectHighlight = {
  title: string;
  description: string;
};

export type ProjectStack = {
  layer: string;
  value: string;
};

export type ProjectVisualKind = "relay" | "inkwell" | "none";

export type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: string;
  status: string;
  tagline: string;
  summary: string;
  tags: string[];
  stats: ProjectStat[];
  highlights: ProjectHighlight[];
  stack: ProjectStack[];
  sourceUrl: string;
  liveUrl: string;
  featured: boolean;
  visual: ProjectVisualKind;
  screenshots: string[];
  accent: string;
};

export type ContributionStatus = "merged" | "open" | "closed" | "exploring";

export type Contribution = {
  id: string;
  repo: string;
  title: string;
  url: string;
  status: ContributionStatus;
  date: string;
  note: string;
};

export type ForkRecord = {
  id: string;
  name: string;
  note: string;
  href: string;
  language: string;
};

export type BackgroundKind = "paper" | "image";

export type Appearance = {
  background: BackgroundKind;
  backgroundImage: string;
  backgroundOpacity: number;
};

export type SiteSettings = {
  name: string;
  role: string;
  focus: string;
  location: string;
  timeZone: string;
  email: string;
  availability: string;
  github: string;
  linkedin: string;
  bio: string;
  intro: string;
};

export type ExperienceProject = {
  id: string;
  title: string;
  context: string;
  period: string;
  repo: string;
  summary: string;
  bullets: string[];
  stack: string[];
  screenshots: string[];
  stats: ProjectStat[];
};

export type ExperienceRole = {
  id: string;
  role: string;
  company: string;
  period: string;
  summary: string;
  projects: ExperienceProject[];
};

export type PortfolioContent = {
  version: 1;
  updatedAt: string;
  access: PasscodeRecord | null;
  site: SiteSettings;
  projects: ProjectRecord[];
  experience: ExperienceRole[];
  contributions: Contribution[];
  forks: ForkRecord[];
  appearance: Appearance;
};

export const emptyExperienceProject = (): ExperienceProject => ({
  id: `experience-project-${Date.now().toString(36)}`,
  title: "",
  context: "",
  period: "",
  repo: "",
  summary: "",
  bullets: [],
  stack: [],
  screenshots: [],
  stats: [
    { value: "", label: "" },
    { value: "", label: "" },
    { value: "", label: "" },
  ],
});

export const emptyExperienceRole = (): ExperienceRole => ({
  id: `experience-${Date.now().toString(36)}`,
  role: "",
  company: "",
  period: "",
  summary: "",
  projects: [],
});

export const emptyProject = (): ProjectRecord => ({
  id: `project-${Date.now().toString(36)}`,
  slug: "",
  title: "Untitled project",
  category: "Full-stack product",
  year: String(new Date().getFullYear()),
  status: "In progress",
  tagline: "",
  summary: "",
  tags: [],
  stats: [
    { value: "", label: "" },
    { value: "", label: "" },
    { value: "", label: "" },
  ],
  highlights: [],
  stack: [],
  sourceUrl: "",
  liveUrl: "",
  featured: false,
  visual: "none",
  screenshots: [],
  accent: "#2457d6",
});

export const emptyContribution = (): Contribution => ({
  id: `contribution-${Date.now().toString(36)}`,
  repo: "",
  title: "",
  url: "",
  status: "open",
  date: new Date().toISOString().slice(0, 10),
  note: "",
});