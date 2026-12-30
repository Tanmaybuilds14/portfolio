import { ArrowUpRight } from "lucide-react";
import { useContent } from "../content/ContentContext";
import type { ContributionStatus } from "../content/types";
import { Reveal } from "../components/Reveal";

const statusLabels: Record<ContributionStatus, string> = {
  merged: "Merged",
  open: "In review",
  closed: "Closed",
  exploring: "Exploring",
};

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function OpenSource() {
  const { content } = useContent();
  const openCount = content.contributions.filter((item) => item.status === "open").length;

  return (
    <section id="open-source" className="page-shell section-pad scroll-mt-20">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="section-title">Open source, with the receipts.</h2>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="text-[0.93rem] leading-[1.75] text-muted">
            Patches sent upstream, including the ones still waiting on review. Currently{" "}
            {openCount === 1 ? "one pull request is" : `${openCount} pull requests are`} open in
            stdlib, a numerical computing library for JavaScript.
          </p>
          <a
            href={`${content.site.github}?tab=repositories`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-[0.84rem] text-accent underline underline-offset-4"
          >
            All public activity
          </a>
        </div>
      </div>

      <div className="mt-12 border-b border-line">
        <div className="hidden grid-cols-12 gap-4 border-b border-line pb-3 text-[0.72rem] text-muted md:grid">
          <span className="col-span-3">Repository</span>
          <span className="col-span-5">Contribution</span>
          <span className="col-span-2">Date</span>
          <span className="col-span-2">Status</span>
        </div>

        {content.contributions.map((contribution, index) => (
          <Reveal key={contribution.id} delay={Math.min(index * 60, 180)}>
            <a
              href={contribution.url}
              target="_blank"
              rel="noreferrer"
              className="group grid gap-2 border-b border-line py-6 transition-colors hover:bg-surface md:grid-cols-12 md:items-baseline md:gap-4 md:py-5"
            >
              <div className="md:col-span-3">
                <span className="font-mono text-[0.74rem] break-all">{contribution.repo}</span>
              </div>
              <div className="md:col-span-5">
                <p className="text-[0.9rem] leading-snug font-medium tracking-[-0.015em] underline-offset-4 group-hover:underline">
                  {contribution.title}
                </p>
              </div>
              <p className="text-[0.76rem] text-muted md:col-span-2">{formatDate(contribution.date)}</p>
              <div className="flex items-center justify-between gap-4 md:col-span-2">
                <span
                  className={[
                    "text-[0.76rem]",
                    contribution.status === "merged"
                      ? "status-merged"
                      : contribution.status === "open"
                        ? "status-open"
                        : "text-muted",
                  ].join(" ")}
                >
                  {statusLabels[contribution.status]}
                </span>
                <ArrowUpRight className="size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
            </a>
          </Reveal>
        ))}
        {content.contributions.length === 0 ? (
          <p className="py-8 text-sm text-muted">
            Upstream entries will appear here once you add a real pull request from Portfolio Studio.
          </p>
        ) : null}
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <h3 className="text-[1.15rem] font-medium tracking-[-0.025em]">Codebases I read</h3>
          <p className="mt-2 max-w-[28ch] text-[0.8rem] leading-relaxed text-muted">
            Forks used to study architecture and run larger systems locally.
          </p>
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3 lg:col-span-9">
          {content.forks.map((fork) => (
            <a
              key={fork.id}
              href={fork.href}
              target="_blank"
              rel="noreferrer"
              className="group flex min-h-[150px] flex-col bg-paper p-5 transition-colors hover:bg-surface"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-medium tracking-[-0.02em]">{fork.name}</span>
                <ArrowUpRight className="size-4 shrink-0 text-muted group-hover:text-accent" />
              </div>
              <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">{fork.note}</p>
              <span className="mt-auto pt-4 text-[0.7rem] text-muted">{fork.language}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export { formatDate };