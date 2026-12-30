import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { defaultContent } from "./defaults";
import { clearStoredContent, loadStoredContent, storeContent } from "./storage";
import { fetchPublishedContent } from "./github";
import type { Appearance, PortfolioContent } from "./types";
import { isValidPasscodeRecord, type PasscodeRecord } from "./access";

const retiredSlugs = new Set([
  "jobportal",
  "ai-audit",
  "adshub",
  "tactyqal",
  "mcodes-3d-interface",
  "timber",
  "educase-api",
  "accredian-enterprise",
]);

function normalizeAppearance(stored: Partial<Appearance> | undefined): Appearance {
  const raw = (stored ?? {}) as Partial<Appearance> & { background?: string };
  const background = raw.background === "image" ? "image" : "paper";
  return {
    background,
    backgroundImage: typeof raw.backgroundImage === "string" ? raw.backgroundImage : "",
    backgroundOpacity:
      typeof raw.backgroundOpacity === "number"
        ? Math.max(0, Math.min(1, raw.backgroundOpacity))
        : 0.35,
  };
}

type ContentContextValue = {
  content: PortfolioContent;
  loaded: boolean;
  saved: boolean;
  update: (recipe: (draft: PortfolioContent) => PortfolioContent) => void;
  replace: (content: PortfolioContent) => void;
  reset: () => Promise<void>;
};

const ContentContext = createContext<ContentContextValue | null>(null);

function mergeWithDefaults(stored: PortfolioContent): PortfolioContent {
  const keptProjects = Array.isArray(stored.projects)
    ? stored.projects.filter((project) => !retiredSlugs.has(project.slug))
    : defaultContent.projects;

  return {
    ...defaultContent,
    ...stored,
    site: { ...defaultContent.site, ...stored.site },
    access: isValidPasscodeRecord(stored.access) ? (stored.access as PasscodeRecord) : null,
    appearance: normalizeAppearance(stored.appearance),
    projects: keptProjects.length > 0 ? keptProjects : defaultContent.projects,
    experience:
      Array.isArray(stored.experience) && stored.experience.length > 0
        ? stored.experience.map((role) => ({
            ...role,
            projects: Array.isArray(role.projects)
              ? role.projects.map((project) => ({
                  ...project,
                  screenshots: Array.isArray(project.screenshots) ? project.screenshots : [],
                }))
              : [],
          }))
        : defaultContent.experience,
    contributions: Array.isArray(stored.contributions)
      ? stored.contributions
      : defaultContent.contributions,
    forks: Array.isArray(stored.forks) ? stored.forks : defaultContent.forks,
  };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(defaultContent);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([loadStoredContent(), fetchPublishedContent()]).then(([stored, published]) => {
      if (!active) return;
      const initial = stored ?? published;
      if (initial) setContent(mergeWithDefaults(initial));
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback((recipe: (draft: PortfolioContent) => PortfolioContent) => {
    setContent((current) => {
      const next = { ...recipe(current), updatedAt: new Date().toISOString() };
      setSaved(false);
      storeContent(next).then((ok) => setSaved(ok));
      return next;
    });
  }, []);

  const replace = useCallback((next: PortfolioContent) => {
    const normalized = { ...mergeWithDefaults(next), updatedAt: new Date().toISOString() };
    setContent(normalized);
    setSaved(false);
    storeContent(normalized).then((ok) => setSaved(ok));
  }, []);

  const reset = useCallback(async () => {
    await clearStoredContent();
    setContent({ ...defaultContent, updatedAt: new Date().toISOString() });
    setSaved(true);
  }, []);

  const value = useMemo(
    () => ({ content, loaded, saved, update, replace, reset }),
    [content, loaded, saved, update, replace, reset],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useContent must be used inside ContentProvider");
  return context;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}