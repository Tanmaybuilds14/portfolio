import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useContent } from "../content/ContentContext";
import { useLocalTime } from "../hooks/useLocalTime";

const links = [
  { href: "#work", label: "Work" },
  { href: "#open-source", label: "Open source" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { content } = useContent();
  const time = useLocalTime(content.site.timeZone);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <div className="page-shell flex h-[70px] items-center justify-between gap-6">
        <a href="#top" className="flex items-center gap-3 font-medium tracking-[-0.02em]">
          <span className="grid size-8 place-items-center bg-ink text-[0.68rem] font-medium text-surface">
            TS
          </span>
          <span className="hidden sm:inline">{content.site.name}</span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.84rem] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <span className="hidden text-[0.76rem] text-muted lg:inline">
            {content.site.location.split(",")[0]}, {time}
          </span>
          <a
            href={`mailto:${content.site.email}`}
            className="btn hidden min-h-[38px] px-4 py-2 text-[0.78rem] sm:inline-flex"
          >
            Email me
          </a>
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

      {open ? (
        <nav className="border-t border-line bg-paper md:hidden" aria-label="Mobile navigation">
          <div className="page-shell py-4">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[50px] items-center justify-between border-b border-line text-[1rem]"
              >
                {link.label}
                <span className="text-sm text-muted">↗</span>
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
          <p>© {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}