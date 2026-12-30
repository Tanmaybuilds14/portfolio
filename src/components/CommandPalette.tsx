import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Braces,
  Command,
  CornerDownRight,
  Copy,
  CopyCheck,
  ExternalLink,
  FileText,
  Mail,
  Search,
} from "lucide-react";
import { useContent } from "../content/ContentContext";
import { navigate, openProject } from "../lib/router";
import { NAV_SECTIONS } from "../lib/navigation";
import { fuzzyMatch, matchScore } from "../lib/search";



type Group = "Navigate" | "Case studies" | "Actions";

type Item = {
  id: string;
  group: Group;
  label: string;
  detail?: string;
  icon: ReactNode;
  hint?: string;
  search: string;
  run: () => void;
};

type Result = Item & { indices: number[] | null };

function Highlight({ text, indices }: { text: string; indices: number[] | null }) {
  if (!indices || indices.length === 0) return <>{text}</>;
  const matched = new Set(indices);
  const out: ReactNode[] = [];
  let buffer = "";
  let highlighting = false;
  const flush = (key: number) => {
    if (!buffer) return;
    out.push(
      highlighting ? (
        <mark key={key} className="palette-mark">
          {buffer}
        </mark>
      ) : (
        <span key={key}>{buffer}</span>
      ),
    );
    buffer = "";
  };
  for (let index = 0; index < text.length; index += 1) {
    const isMatch = matched.has(index);
    if (isMatch !== highlighting) {
      flush(index);
      highlighting = isMatch;
    }
    buffer += text[index];
  }
  flush(text.length);
  return <>{out}</>;
}

function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { content } = useContent();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  const items = useMemo<Item[]>(() => {
    const close = () => onClose();
    const navigateItems: Item[] = NAV_SECTIONS.map((section) => ({
      id: `nav-${section.id}`,
      group: "Navigate",
      label: section.label,
      detail: `#${section.id}`,
      icon: <CornerDownRight className="size-4" aria-hidden="true" />,
      search: `${section.label} ${section.id} section jump`,
      run: () => {
        close();
        navigate(`#${section.id}`);
        scrollToSection(section.id);
      },
    }));

    const projectItems: Item[] = content.projects
      .filter((project) => project.slug)
      .map((project) => ({
        id: `project-${project.slug}`,
        group: "Case studies",
        label: project.title,
        detail: project.category,
        icon: <FileText className="size-4" aria-hidden="true" />,
        search: `${project.title} ${project.category} ${project.tags.join(" ")} ${project.summary} case study project`,
        run: () => {
          close();
          openProject(project.slug);
        },
      }));

    const actionItems: Item[] = [
      {
        id: "action-email",
        group: "Actions",
        label: "Email me",
        detail: content.site.email,
        icon: <Mail className="size-4" aria-hidden="true" />,
        search: `email mail contact ${content.site.email}`,
        run: () => {
          close();
          window.location.href = `mailto:${content.site.email}`;
        },
      },
      {
        id: "action-github",
        group: "Actions",
        label: "GitHub profile",
        detail: "Opens in a new tab",
        icon: <ExternalLink className="size-4" aria-hidden="true" />,
        search: "github profile repositories open source",
        run: () => {
          close();
          window.open(content.site.github, "_blank", "noreferrer");
        },
      },
      {
        id: "action-linkedin",
        group: "Actions",
        label: "LinkedIn",
        detail: "Opens in a new tab",
        icon: <ArrowUpRight className="size-4" aria-hidden="true" />,
        search: "linkedin profile",
        run: () => {
          close();
          window.open(content.site.linkedin, "_blank", "noreferrer");
        },
      },
      {
        id: "action-studio",
        group: "Actions",
        label: "Portfolio studio",
        detail: "Content editor",
        icon: <Braces className="size-4" aria-hidden="true" />,
        search: "admin studio editor dashboard content manage",
        run: () => {
          close();
          navigate("#admin");
          window.scrollTo({ top: 0 });
        },
      },
      {
        id: "action-copy",
        group: "Actions",
        label: copied ? "Link copied" : "Copy link to this page",
        detail: "Shareable URL",
        icon: copied ? (
          <CopyCheck className="size-4" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        ),
        search: "copy link share url clipboard",
        run: () => {
          const url = window.location.href;
          const done = () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          };
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(url).then(done).catch(done);
          } else {
            done();
          }
        },
      },
    ];

    return [...navigateItems, ...projectItems, ...actionItems];
  }, [content, copied, onClose]);

  const typed = useMemo<Result[]>(() => {
    const trimmed = query.trim();
    if (!trimmed) return items.map((item) => ({ ...item, indices: [] as number[] | null }));
    const scored: { item: Item; indices: number[] | null; score: number }[] = [];
    for (const item of items) {
      const haystack = `${item.label} ${item.detail ?? ""} ${item.search}`;
      const indices = fuzzyMatch(trimmed, haystack);
      if (!indices) continue;
      scored.push({ item, indices, score: matchScore(indices, trimmed) });
    }
    // Keep results grouped so a section header never repeats mid-list; inside a
    // group the best match wins.
    const order: Record<Group, number> = { Navigate: 0, "Case studies": 1, Actions: 2 };
    scored.sort(
      (a, b) => order[a.item.group] - order[b.item.group] || a.score - b.score,
    );
    return scored.map(({ item, indices }) => ({ ...item, indices }));
  }, [items, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      restoreRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCopied(false);
      restoreRef.current?.focus?.();
      restoreRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const element = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    element?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const runItem = (item: Item | undefined) => {
    if (!item) return;
    item.run();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (typed.length === 0 ? 0 : (value + 1) % typed.length));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (typed.length === 0 ? 0 : (value - 1 + typed.length) % typed.length));
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      runItem(typed[active]);
      return;
    }
    if (event.key === "Tab" && typed.length > 0) {
      // Keep the focus loop inside the palette while results are visible.
      event.preventDefault();
      setActive((value) => (value + (event.shiftKey ? -1 : 1) + typed.length) % typed.length);
    }
  };

  let lastGroup: Group | null = null;

  return (
    <dialog
      ref={dialogRef}
      className="palette m-auto w-[min(680px,calc(100%-1.5rem))] max-h-[86vh] overflow-hidden border border-ink bg-surface p-0 text-ink"
      aria-label="Jump to a section, case study or action"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
        <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={typed[active] ? `palette-option-${typed[active].id}` : undefined}
          aria-label="Search sections, case studies and actions"
          placeholder="Jump to a section, case study, or action…"
          className="min-w-0 flex-1 bg-transparent text-[0.95rem] outline-none placeholder:text-muted"
          autoComplete="off"
          spellCheck={false}
        />
        <kbd className="kbd hidden sm:inline-flex">esc</kbd>
      </div>

      <div ref={listRef} id="palette-list" role="listbox" aria-label="Results" className="palette-list max-h-[54vh] overflow-y-auto py-2">
        {typed.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-[0.92rem] font-medium">No matches for “{query.trim()}”</p>
            <p className="mt-2 text-[0.8rem] text-muted">
              Try a project name like “Relay”, a section like “experience”, or an action like “email”.
            </p>
          </div>
        ) : null}

        {typed.map((item, index) => {
          const header = item.group !== lastGroup ? item.group : null;
          lastGroup = item.group;
          const isActive = index === active;
          return (
            <div key={item.id}>
              {header ? (
                <p className="px-4 pt-3 pb-1.5 font-mono text-[0.64rem] tracking-[0.16em] text-muted uppercase">
                  {header}
                </p>
              ) : null}
              <button
                type="button"
                id={`palette-option-${item.id}`}
                role="option"
                aria-selected={isActive}
                data-index={index}
                onMouseMove={() => setActive(index)}
                onClick={() => runItem(item)}
                className={[
                  "group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                  isActive ? "bg-ink text-surface" : "text-ink hover:bg-paper",
                ].join(" ")}
              >
                <span className={isActive ? "text-surface" : "text-muted"}>{item.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.9rem] font-medium tracking-[-0.01em]">
                    <Highlight text={item.label} indices={item.indices} />
                  </span>
                  {item.detail ? (
                    <span
                      className={[
                        "block truncate text-[0.72rem]",
                        isActive ? "text-surface/70" : "text-muted",
                      ].join(" ")}
                    >
                      {item.detail}
                    </span>
                  ) : null}
                </span>
                {isActive ? (
                  <kbd className="kbd border-surface/30 text-surface">↵</kbd>
                ) : (
                  <span className={`font-mono text-[0.66rem] ${item.group === "Case studies" ? "text-muted" : "text-transparent"}`}>
                    {item.group === "Case studies" ? "case study" : "·"}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line bg-paper px-4 py-2.5 text-[0.68rem] text-muted">
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↑</kbd>
          <kbd className="kbd">↓</kbd> navigate
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↵</kbd> open
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">esc</kbd> close
        </span>
        <span className="ml-auto hidden items-center gap-1.5 sm:flex">
          <Command className="size-3" aria-hidden="true" />
          <kbd className="kbd">K</kbd> toggle
        </span>
      </div>
    </dialog>
  );
}
