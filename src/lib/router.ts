import { useSyncExternalStore } from "react";

/**
 * Tiny hash router for shareable case studies.
 *
 * The site already uses plain anchors (`#work`, `#about`, `#admin`), so case
 * studies live under their own namespace: `#/project/<slug>`. Anything that is
 * not a project route is treated as "home" and left to the browser's anchor
 * scrolling.
 */

export type AppRoute = { kind: "home" } | { kind: "project"; slug: string };

const PROJECT_PREFIX = "/project/";
const HOME: AppRoute = { kind: "home" };

export function parseRoute(hash: string): AppRoute {
  const raw = hash.charAt(0) === "#" ? hash.slice(1) : hash;
  if (raw.startsWith(PROJECT_PREFIX)) {
    let slug = raw.slice(PROJECT_PREFIX.length);
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // A malformed escape sequence is not a route we can resolve.
      return HOME;
    }
    slug = slug.replace(/\/+$/, "");
    if (slug) return { kind: "project", slug };
  }
  return HOME;
}

export function projectHash(slug: string) {
  return `#${PROJECT_PREFIX}${encodeURIComponent(slug)}`;
}

const canUseDom = typeof window !== "undefined";

let current: AppRoute = canUseDom ? parseRoute(window.location.hash) : HOME;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function read() {
  if (!canUseDom) return;
  const next = parseRoute(window.location.hash);
  const changed =
    next.kind !== current.kind ||
    (next.kind === "project" && current.kind === "project" && next.slug !== current.slug);
  if (!changed) return;
  current = next;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1 && canUseDom) {
    // pushState does not emit hashchange, so both signals are needed: popstate
    // covers back/forward, hashchange covers typed anchors and manual edits.
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && canUseDom) {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    }
  };
}

function getSnapshot() {
  return current;
}

export function useRoute(): AppRoute {
  return useSyncExternalStore(subscribe, getSnapshot, () => HOME);
}

type NavigateOptions = {
  replace?: boolean;
  state?: Record<string, unknown> | null;
};

export function navigate(hash: string, options: NavigateOptions = {}) {
  if (!canUseDom) return;
  const url = hash || window.location.pathname + window.location.search;
  if (options.replace) {
    window.history.replaceState(options.state ?? null, "", url);
  } else {
    window.history.pushState(options.state ?? null, "", url);
  }
  read();
}

type ProjectHistoryState = {
  portfolioProject?: string;
  /** True only when this site pushed the entry from a normal page view. */
  owned?: boolean;
};

function historyState(): ProjectHistoryState {
  if (!canUseDom) return {};
  return (window.history.state ?? {}) as ProjectHistoryState;
}

/**
 * Opens a case study. The first open pushes a history entry so the browser Back
 * button closes the dialog; moving between case studies replaces that entry so
 * a long browse does not fill the stack with project URLs.
 */
export function openProject(slug: string) {
  if (!canUseDom) return;
  const switching = parseRoute(window.location.hash).kind === "project";
  const owned = switching ? Boolean(historyState().owned) : true;
  navigate(projectHash(slug), {
    replace: switching,
    state: { portfolioProject: slug, owned } satisfies ProjectHistoryState,
  });
}

/**
 * Closes the case study. Owned entries are popped with Back so the stack stays
 * honest; a cold deep link owns nothing, so its hash is cleared in place.
 */
export function closeProject() {
  if (!canUseDom) return;
  const state = historyState();
  if (state.owned && state.portfolioProject) {
    window.history.back();
    return;
  }
  navigate("", { replace: true });
}
