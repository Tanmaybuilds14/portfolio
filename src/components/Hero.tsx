import { ArrowDownRight } from "lucide-react";
import { HeroBackground } from "./HeroBackground";
import { useContent } from "../content/ContentContext";

export function Hero() {
  const { content } = useContent();

  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-line">
      <HeroBackground />
      <div className="page-shell relative">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 text-[0.78rem] text-muted">
          <span>{content.site.role} / {content.site.focus}</span>
          <span>{content.site.location}</span>
        </div>

        <div className="grid gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
          <div className="lg:col-span-9">
            <p className="mb-6 text-[0.85rem] text-muted">{content.site.availability}</p>
            <h1 className="max-w-[13ch] text-[clamp(3.15rem,7.6vw,7.3rem)] leading-[0.94] font-medium tracking-[-0.06em]">
              I build the parts of the web that have to work.
            </h1>
          </div>

          <div className="flex flex-col justify-end lg:col-span-3">
            <p className="max-w-[38ch] text-[0.98rem] leading-[1.7] text-muted">
              {content.site.intro}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href="#work" className="btn btn-primary">
                Selected work
                <ArrowDownRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href={content.site.github}
                target="_blank"
                rel="noreferrer"
                className="text-[0.86rem] text-accent underline underline-offset-4"
              >
                GitHub profile
              </a>
            </div>
          </div>
        </div>

        <dl className="grid gap-px border-t border-line bg-line sm:grid-cols-3">
          {[
            ["16", "Public repositories"],
            ["9", "Live deployments"],
            ["2", "Upstream PRs in review"],
          ].map(([value, label]) => (
            <div key={label} className="bg-paper/95 py-5 sm:px-6 sm:first:pl-0">
              <dt className="text-[0.78rem] text-muted">{label}</dt>
              <dd className="mt-1 text-[1.65rem] leading-none font-medium tracking-[-0.04em]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}