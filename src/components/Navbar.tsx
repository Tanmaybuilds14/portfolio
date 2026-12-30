import { useEffect, useState } from "react";
import { ArrowUp, Menu, Search, X } from "lucide-react";
import { useContent } from "../content/ContentContext";
import { useLocalTime } from "../hooks/useLocalTime";
import { useScrollSpy } from "../hooks/useScrollSpy";
import { NAV_LINKS, NAV_SECTIONS, modifierKeyLabel } from "../lib/navigation";

const SECTION_IDS = NAV_SECTIONS.map((section) => section.id);

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [open, setOpen] = useState(false);
  const { content } = useContent();
  const time = useLocalTime(content.site.timeZone);
  const { active, progress, scrolled } = useScrollSpy(SECTION_IDS);
  const modifier = modifierKeyLabel();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const openPalette = () => {
    setOpen(false);
    onOpenPalette();
  };

  return (
    <header
      className={[
        "sticky top-0 z-50 border-b border-line transition-colors duration-300",
        scrolled ? "bg-paper/90 backdrop-blur-md" : "bg-paper",
      ].join(" ")}
    >
      <div className="page-shell flex h-[70px] items-center justify-between gap-4">
        <a href="#top" className="flex shrink-0 items-center gap-3 font-medium tracking-[-0.02em]">
          <span className="grid size-8 place-items-center bg-ink text-[0.68rem] font-medium text-surface">
            TS
          </span>
          <span className="hidden sm:inline">{content.site.name}</span>
        </a>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? "location" : undefined}
                className={[
                  "group flex items-center gap-1.5 text-[0.84rem] underline-offset-4 transition-colors hover:underline",
                  isActive ? "text-ink" : "text-muted hover:text-ink",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className={[
                    "size-1.5 shrink-0 bg-accent transition-all duration-200",
                    isActive ? "scale-100 opacity-100" : "scale-0 opacity-0",
                  ].join(" ")}
                />
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <span className="hidden text-[0.76rem] text-muted xl:inline">
            {content.site.location.split(",")[0]}, {time}
          </span>
          <a
            href={`mailto:${content.site.email}`}
            className="btn hidden min-h-[38px] px-4 py-2 text-[0.78rem] lg:inline-flex"
          >
            Email me
          </a>
          <button
            type="button"
            onClick={openPalette}
            aria-label="Open command palette"
            aria-keyshortcuts="Control+K Meta+K"
            title={`Jump to anything (${modifier}+K)`}
            className="flex min-h-[38px] items-center gap-2 border border-line px-2.5 text-[0.76rem] text-muted transition-colors hover:border-ink hover:text-ink"
          >
            <Search className="size-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Jump to…</span>
            <span className="hidden items-center gap-1 sm:flex">
              <kbd className="kbd">{modifier}</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center border border-line md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      <div
        className="h-px w-full bg-line/60"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <span
          className="block h-px origin-left bg-accent transition-[transform] duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {open ? (
        <nav className="border-t border-line bg-paper md:hidden" aria-label="Mobile navigation">
          <div className="page-shell py-4">
            <button
              type="button"
              onClick={openPalette}
              className="mb-3 flex min-h-[48px] w-full items-center justify-between border border-line px-3 text-left text-[0.9rem] text-muted"
            >
              <span className="flex items-center gap-2">
                <Search className="size-4" aria-hidden="true" />
                Jump to a section or case study
              </span>
              <span className="flex items-center gap-1">
                <kbd className="kbd">{modifier}</kbd>
                <kbd className="kbd">K</kbd>
              </span>
            </button>
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                aria-current={active === link.id ? "location" : undefined}
                className={[
                  "flex min-h-[50px] items-center justify-between border-b border-line text-[1rem]",
                  active === link.id ? "text-accent" : "text-ink",
                ].join(" ")}
              >
                {link.label}
                <span className="text-sm text-muted">↘</span>
              </a>
            ))}
            <a
              href={`mailto:${content.site.email}`}
              className="mt-5 flex min-h-[48px] items-center justify-center bg-ink px-4 text-sm text-surface"
            >
              Email me
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export function Footer() {
  const { content } = useContent();
  const time = useLocalTime(content.site.timeZone);

  return (
    <footer className="border-t border-line bg-surface">
      <div className="page-shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-medium tracking-[-0.02em]">{content.site.name}</p>
          <p className="mt-1 text-sm text-muted">{content.site.role}</p>
        </div>
        <div className="text-sm text-muted">
          <p>{content.site.location}</p>
          <p className="mt-1">Local time {time}</p>
        </div>
        <div className="flex flex-col items-start gap-1.5 text-sm">
          <a className="text-link" href={content.site.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="text-link" href={content.site.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 text-sm text-muted lg:items-end">
          <a href="#admin" className="underline underline-offset-4 hover:text-ink">
            Portfolio studio
          </a>
          <a
            href="#top"
            className="flex items-center gap-1.5 text-muted transition-colors hover:text-ink"
          >
            Back to top
            <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
          <p>© {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
