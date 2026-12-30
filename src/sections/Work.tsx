import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, X } from "lucide-react";
import { useContent } from "../content/ContentContext";
import type { ProjectRecord } from "../content/types";
import { ProjectMedia } from "../components/ProjectMedia";
import { Reveal } from "../components/Reveal";
import { closeProject, openProject, projectHash, useRoute } from "../lib/router";
import { modifierKeyLabel } from "../lib/navigation";

type DialogProps = {
  project: ProjectRecord | null;
  missingSlug: string | null;
  projects: ProjectRecord[];
  onClose: () => void;
};

function ProjectDialog({ project, missingSlug, projects, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const isOpen = Boolean(project) || Boolean(missingSlug);

  const index = project ? projects.findIndex((item) => item.slug === project.slug) : -1;
  const previous = index > 0 ? projects[index - 1] : null;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (target?.isConnected) target.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setCopied(false);
    ref.current?.scrollTo({ top: 0 });
  }, [project?.slug, missingSlug]);

  const copyLink = () => {
    if (!project) return;
    const url = `${window.location.origin}${window.location.pathname}${projectHash(project.slug)}`;
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(done);
    } else {
      done();
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement | null;
    const typing =
      target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) === true
        ? true
        : target?.isContentEditable === true;
    if (typing) return;
    if (event.key === "ArrowRight" && next) {
      event.preventDefault();
      openProject(next.slug);
    } else if (event.key === "ArrowLeft" && previous) {
      event.preventDefault();
      openProject(previous.slug);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(event) => {
        // Closing is route-driven: let the URL change first, then the dialog
        // follows, so Escape can never leave the two out of sync.
        event.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[92vh] w-[min(980px,calc(100%-2rem))] overflow-y-auto border border-ink bg-paper p-0 text-ink"
      aria-labelledby={project ? "case-study-title" : "case-study-missing"}
    >
      {project ? (
        <div>
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper px-5 py-3.5 sm:px-8">
            <p className="font-mono text-[0.7rem] tracking-[0.08em] text-muted uppercase">
              case study / {project.slug}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="flex min-h-[36px] items-center gap-1.5 border border-line px-2.5 text-[0.74rem] text-muted transition-colors hover:border-ink hover:text-ink"
                aria-label="Copy a shareable link to this case study"
              >
                {copied ? (
                  <Check className="size-3.5 text-accent" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{copied ? "Link copied" : "Copy link"}</span>
              </button>
              <div className="flex items-center border border-line">
                <button
                  type="button"
                  onClick={() => previous && openProject(previous.slug)}
                  disabled={!previous}
                  aria-label={previous ? `Previous case study: ${previous.title}` : "No previous case study"}
                  className="grid size-9 place-items-center border-r border-line transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                </button>
                <span className="px-2 font-mono text-[0.68rem] text-muted">
                  {String(index + 1).padStart(2, "0")}/{String(projects.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => next && openProject(next.slug)}
                  disabled={!next}
                  aria-label={next ? `Next case study: ${next.title}` : "No next case study"}
                  className="grid size-9 place-items-center border-l border-line transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid size-9 place-items-center border border-line transition-colors hover:border-ink"
                aria-label="Close case study"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="px-5 py-8 sm:px-10 sm:py-12">
            <p className="text-sm text-muted">
              {project.category}, {project.year}
              {project.status ? ` · ${project.status}` : ""}
            </p>
            <h2
              id="case-study-title"
              className="mt-3 text-[clamp(2.4rem,6vw,4.8rem)] leading-[0.98] font-medium tracking-[-0.055em]"
            >
              {project.title}
            </h2>
            {project.tagline ? (
              <p className="mt-5 max-w-[28ch] text-[1.25rem] leading-snug tracking-[-0.025em] text-muted sm:text-[1.5rem]">
                {project.tagline}
              </p>
            ) : null}
            <p className="mt-6 max-w-[68ch] text-[0.96rem] leading-[1.75] text-muted">
              {project.summary}
            </p>

            <div className="mt-8">
              {project.screenshots.length > 0 ? (
                <div className={project.screenshots.length > 1 ? "grid items-start gap-4 sm:grid-cols-2" : ""}>
                  {project.screenshots.map((screenshot, screenshotIndex) => (
                    <img
                      key={`${screenshot.slice(0, 40)}-${screenshotIndex}`}
                      src={screenshot}
                      alt={`${project.title} screenshot ${screenshotIndex + 1}`}
                      className={[
                        "block h-auto max-h-[75vh] w-full border border-line bg-surface object-contain",
                        screenshotIndex === 0 && project.screenshots.length > 1 ? "sm:col-span-2" : "",
                      ].join(" ")}
                    />
                  ))}
                </div>
              ) : (
                <ProjectMedia project={project} />
              )}
            </div>

            {project.stats.some((stat) => stat.value || stat.label) ? (
              <dl className="mt-9 grid grid-cols-3 gap-4 border-y border-line py-5">
                {project.stats.map((stat, statIndex) => (
                  <div key={`${stat.label}-${statIndex}`}>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="text-[1.4rem] font-medium tracking-[-0.04em] sm:text-[1.8rem]">
                      {stat.value}
                    </dd>
                    <dd className="mt-1 text-[0.74rem] text-muted">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {project.highlights.length > 0 ? (
              <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <h3 className="text-[1.35rem] font-medium tracking-[-0.03em]">Engineering notes</h3>
                  <div className="mt-5">
                    {project.highlights.map((highlight) => (
                      <div key={highlight.title} className="border-t border-line py-5">
                        <h4 className="font-medium tracking-[-0.02em]">{highlight.title}</h4>
                        <p className="mt-2 text-[0.86rem] leading-[1.75] text-muted">
                          {highlight.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                {project.stack.length > 0 ? (
                  <div>
                    <h3 className="text-[1.35rem] font-medium tracking-[-0.03em]">Stack</h3>
                    <dl className="mt-5 border-b border-line">
                      {project.stack.map((item) => (
                        <div key={item.layer} className="border-t border-line py-3.5">
                          <dt className="text-[0.72rem] text-muted">{item.layer}</dt>
                          <dd className="mt-1 text-[0.84rem]">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-7">
              {project.liveUrl ? (
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                  Visit live site
                </a>
              ) : null}
              {project.sourceUrl ? (
                <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  View source
                </a>
              ) : null}
              <span className="ml-auto hidden items-center gap-1.5 text-[0.7rem] text-muted md:flex">
                <kbd className="kbd">←</kbd>
                <kbd className="kbd">→</kbd> browse
                <kbd className="kbd">esc</kbd> close
              </span>
            </div>

            <nav
              className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2"
              aria-label="More case studies"
            >
              {[previous, next].map((item, itemIndex) => (
                <button
                  key={itemIndex === 0 ? "previous" : "next"}
                  type="button"
                  disabled={!item}
                  onClick={() => item && openProject(item.slug)}
                  className={[
                    "group flex min-h-[86px] flex-col justify-between bg-paper p-4 text-left transition-colors",
                    item ? "hover:bg-surface" : "opacity-40",
                    itemIndex === 1 ? "sm:text-right sm:items-end" : "",
                  ].join(" ")}
                >
                  <span className="flex items-center gap-1.5 font-mono text-[0.64rem] tracking-[0.14em] text-muted uppercase">
                    {itemIndex === 0 ? (
                      <>
                        <ArrowLeft className="size-3" aria-hidden="true" /> Previous
                      </>
                    ) : (
                      <>
                        Next <ArrowRight className="size-3" aria-hidden="true" />
                      </>
                    )}
                  </span>
                  <span className="mt-2 text-[0.95rem] font-medium tracking-[-0.02em]">
                    {item ? item.title : "End of list"}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      ) : missingSlug ? (
        <div className="px-6 py-14 sm:px-10">
          <p className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">404 / case study</p>
          <h2
            id="case-study-missing"
            className="mt-4 text-[clamp(2rem,5vw,3.4rem)] leading-[1] font-medium tracking-[-0.05em]"
          >
            No case study at <span className="font-mono text-accent">{missingSlug}</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-[0.92rem] leading-[1.75] text-muted">
            The link may be out of date, or the project was renamed in Portfolio Studio. Slugs are
            part of the URL, so renaming one breaks old links.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onClose} className="btn btn-primary">
              Back to selected work
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                document.getElementById("work")?.scrollIntoView({ block: "start" });
              }}
              className="btn btn-secondary"
            >
              Jump to the work section
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

export function Work() {
  const { content } = useContent();
  const route = useRoute();
  const slug = route.kind === "project" ? route.slug : null;
  const projects = content.projects.filter((project) => project.slug);
  const featured = content.projects.filter((project) => project.featured);
  const selected = slug ? (projects.find((project) => project.slug === slug) ?? null) : null;
  const missingSlug = slug && !selected ? slug : null;

  // A deep link or a palette jump can land anywhere on the page; bring the work
  // section into view so closing the dialog lands somewhere sensible.
  useEffect(() => {
    if (!slug) return;
    const section = document.getElementById("work");
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.5 || rect.bottom < 0) {
      section.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [slug]);

  return (
    <section id="work" className="page-shell section-pad scroll-mt-20">
      <div className="grid gap-5 lg:grid-cols-12">
        <h2 className="section-title lg:col-span-7">Selected work</h2>
        <p className="max-w-[44ch] text-[0.93rem] leading-[1.75] text-muted lg:col-span-4 lg:col-start-9">
          Two systems: a webhook delivery pipeline and a realtime collaborative editor. Open a
          case study for the engineering decisions behind each one.
        </p>
      </div>

      <Reveal className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3 text-[0.72rem] text-muted">
        <span className="font-mono tracking-[0.12em] uppercase">
          {String(featured.length).padStart(2, "0")} case studies
        </span>
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Every case study has a shareable link</span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <kbd className="kbd">{modifierKeyLabel()}</kbd>
            <kbd className="kbd">K</kbd> jump anywhere
          </span>
        </span>
      </Reveal>

      <div className="mt-2 border-b border-line">
        {featured.length === 0 ? (
          <p className="border-t border-line py-12 text-muted">
            Featured projects will appear here. Mark one as featured in Portfolio Studio.
          </p>
        ) : null}
        {featured.map((project, index) => (
          <Reveal
            as="article"
            key={project.id}
            delay={Math.min(index * 70, 140)}
            className="grid items-start gap-8 border-t border-line py-10 lg:grid-cols-12 lg:gap-10 lg:py-14"
          >
            <div className={index % 2 === 1 ? "lg:order-2 lg:col-span-5" : "lg:col-span-5"}>
              <p className="flex items-center gap-3 text-[0.78rem] text-muted">
                <span className="font-mono">{String(index + 1).padStart(2, "0")}</span>
                <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
                {project.category} / {project.year}
              </p>
              <h3 className="mt-4 text-[2.2rem] leading-[1.02] font-medium tracking-[-0.05em] sm:text-[2.8rem]">
                {project.title}
              </h3>
              {project.tagline ? (
                <p className="mt-3 text-[1.02rem] leading-snug tracking-[-0.02em]">
                  {project.tagline}
                </p>
              ) : null}
              <p className="mt-5 text-[0.9rem] leading-[1.75] text-muted">{project.summary}</p>

              {project.stats.some((stat) => stat.value || stat.label) ? (
                <dl className="mt-7 grid grid-cols-3 gap-3 border-y border-line py-4">
                  {project.stats.map((stat, statIndex) => (
                    <div key={`${stat.label}-${statIndex}`}>
                      <dt className="sr-only">{stat.label}</dt>
                      <dd className="text-[1.2rem] font-medium tracking-[-0.04em]">{stat.value}</dd>
                      <dd className="mt-1 text-[0.68rem] leading-snug text-muted">{stat.label}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {project.tags.length > 0 ? (
                <p className="mt-5 text-[0.74rem] leading-relaxed text-muted">
                  {project.tags.join(", ")}
                </p>
              ) : null}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openProject(project.slug)}
                  className="btn btn-secondary"
                >
                  Read case study
                </button>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-1 text-[0.84rem] text-accent underline underline-offset-4"
                  >
                    Live site
                  </a>
                ) : null}
                {project.sourceUrl ? (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-1 text-[0.84rem] text-accent underline underline-offset-4"
                  >
                    Source
                  </a>
                ) : null}
              </div>
            </div>

            <div className={index % 2 === 1 ? "lg:order-1 lg:col-span-7" : "lg:col-span-7"}>
              <button
                type="button"
                onClick={() => openProject(project.slug)}
                aria-label={`Open the ${project.title} case study`}
                className="group relative block w-full text-left"
              >
                <ProjectMedia project={project} />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/0 opacity-0 transition-all duration-300 group-hover:bg-ink/40 group-hover:opacity-100"
                >
                  <span className="flex items-center gap-2 border border-surface/70 px-3 py-1.5 text-[0.75rem] text-surface">
                    Open case study
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </span>
              </button>
            </div>
          </Reveal>
        ))}
      </div>

      <ProjectDialog
        project={selected}
        missingSlug={missingSlug}
        projects={projects}
        onClose={closeProject}
      />
    </section>
  );
}
