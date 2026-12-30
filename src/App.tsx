import { useCallback, useEffect, useState } from "react";
import { ContentProvider } from "./content/ContentContext";
import { Admin } from "./admin/Admin";
import { Navbar, Footer } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Work } from "./sections/Work";
import { OpenSource } from "./sections/OpenSource";
import { About, Experience, Contact } from "./sections/About";
import { CommandPalette } from "./components/CommandPalette";
import { useRoute } from "./lib/router";

function useIsAdmin() {
  const [admin, setAdmin] = useState(() => window.location.hash === "#admin");

  useEffect(() => {
    const onChange = () => {
      const next = window.location.hash === "#admin";
      setAdmin(next);
      if (next) window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return admin;
}

function isTypingTarget(target: EventTarget | null) {
  if (!target || !(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export default function App() {
  const admin = useIsAdmin();
  const route = useRoute();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        return;
      }
      if (event.key === "/" && !admin && !paletteOpen && !isTypingTarget(event.target)) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [admin, paletteOpen]);

  // Leaving the studio (or the site) should never strand an open palette.
  useEffect(() => {
    if (admin) setPaletteOpen(false);
  }, [admin]);

  useEffect(() => {
    if (route.kind === "home") return;
    setPaletteOpen(false);
  }, [route.kind]);

  return (
    <ContentProvider>
      {admin ? (
        <Admin />
      ) : (
        <div className="min-h-screen bg-paper text-ink">
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Navbar onOpenPalette={openPalette} />
          <main id="main" tabIndex={-1}>
            <Hero />
            <Work />
            <OpenSource />
            <About />
            <Experience />
            <Contact />
          </main>
          <Footer />
          <CommandPalette open={paletteOpen} onClose={closePalette} />
        </div>
      )}
    </ContentProvider>
  );
}
