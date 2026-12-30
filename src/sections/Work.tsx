import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useContent } from "../content/ContentContext";
import type { ProjectRecord } from "../content/types";
import { ProjectMedia } from "../components/ProjectMedia";

function ProjectDialog({
  project,
  onClose,
}: {
  project: ProjectRecord | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
      className="m-auto max-h-[92vh] w-[min(980px,calc(100%-2rem))] overflow-y-auto border border-ink bg-paper p-0 text-ink"
      aria-label={project ? `${project.title} case study` : "Project case study"}
    >
      {project ? (
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper px-5 py-4 sm:px-8">
            <p className="text-sm text-muted">
              {project.category}, {project.year}
            </p>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="grid size-10 place-items-center border border-line hover:border-ink"
              aria-label="Close case study"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="px-5 py-8 sm:px-10 sm:py-12">
            <h2 className="text-[clamp(2.4rem,6vw,4.8rem)] leading-[0.98] font-medium tracking-[-0.055em]">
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
                <div className={project.screenshots.length > 1 ? "grid gap-4 sm:grid-cols-2" : ""}>
                  {project.screenshots.map((screenshot, index) => (
                    <img
                      key={`${screenshot.slice(0, 40)}-${index}`}
                      src={screenshot}
                      alt={`${project.title} screenshot ${index + 1}`}
                      className={[
                        "w-full border border-line object-cover object-top",
                        index === 0 && project.screenshots.length > 1 ? "sm:col-span-2" : "",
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
                {project.stats.map((stat, index) => (
                  <div key={`${stat.label}-${index}`}>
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

            <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-7">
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
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

export function Work() {
  const { content } = useContent();
  const projects = content.projects.filter((project) => project.featured);
  const [selected, setSelected] = useState<ProjectRecord | null>(null);

  return (
    <section id="work" className="page-shell section-pad scroll-mt-20">
      <div className="grid gap-5 lg:grid-cols-12">
        <h2 className="section-title lg:col-span-7">Selected work</h2>
        <p className="max-w-[44ch] text-[0.93rem] leading-[1.75] text-muted lg:col-span-4 lg:col-start-9">
          Two systems: a webhook delivery pipeline and a realtime collaborative editor. Open a
          case study for the engineering decisions behind each one.
        </p>
      </div>

      <div className="mt-12 border-b border-line">
        {projects.length === 0 ? (
          <p className="border-t border-line py-12 text-muted">
            Featured projects will appear here. Mark one as featured in Portfolio Studio.
          </p>
        ) : null}
        {projects.map((project, index) => (
          <article
            key={project.id}
            className="grid gap-8 border-t border-line py-10 lg:grid-cols-12 lg:gap-10 lg:py-14"
          >
            <div className={index % 2 === 1 ? "lg:order-2 lg:col-span-5" : "lg:col-span-5"}>
              <p className="text-[0.78rem] text-muted">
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
                <button type="button" onClick={() => setSelected(project)} className="btn btn-secondary">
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
              <ProjectMedia project={project} />
            </div>
          </article>
        ))}
      </div>

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
