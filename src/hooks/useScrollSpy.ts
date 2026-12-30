import { useEffect, useState } from "react";

type ScrollState = {
  active: string;
  progress: number;
  scrolled: boolean;
};

/**
 * Tracks which section owns the viewport plus overall reading progress.
 * One rAF-throttled scroll listener; no IntersectionObserver churn.
 */
export function useScrollSpy(ids: readonly string[], offset = 140): ScrollState {
  const [state, setState] = useState<ScrollState>({
    active: ids[0] ?? "",
    progress: 0,
    scrolled: false,
  });
  const key = ids.join("|");

  useEffect(() => {
    const sections = key.split("|").filter(Boolean);
    let frame = 0;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      let active = sections[0] ?? "";
      for (const id of sections) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offset) active = id;
      }
      if (max > 0 && y >= max - 4 && sections.length > 0) {
        active = sections[sections.length - 1];
      }

      setState((previous) => {
        if (
          previous.active === active &&
          previous.scrolled === y > 8 &&
          Math.abs(previous.progress - progress) < 0.002
        ) {
          return previous;
        }
        return { active, progress, scrolled: y > 8 };
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key, offset]);

  return state;
}
