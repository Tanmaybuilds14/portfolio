import { skillGroups, principles } from "../data/portfolio";
import { useContent } from "../content/ContentContext";
import { Reveal } from "../components/Reveal";

export function About() {
  const { content } = useContent();

  return (
    <section id="about" className="border-y border-line bg-surface">
      <div className="page-shell section-pad">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h2 className="section-title max-w-[15ch]">I like the parts that are easy to get wrong.</h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-[1rem] leading-[1.75] text-ink">{content.site.bio}</p>
            <p className="mt-5 text-[0.9rem] leading-[1.75] text-muted">
              I'm finishing a Bachelor of Computer Applications in Pune. I practise data structures,
              read large codebases, and rebuild interfaces when I want to understand the decisions
              behind them.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-line pt-8 md:grid-cols-3">
          {principles.map((principle, index) => (
            <Reveal key={principle.title} delay={index * 80}>
              <h3 className="text-[1.05rem] font-medium tracking-[-0.025em]">{principle.title}</h3>
              <p className="mt-3 text-[0.84rem] leading-[1.75] text-muted">{principle.body}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="border-b border-line pb-4 text-[1.35rem] font-medium tracking-[-0.035em]">
            The toolkit
          </h3>
          <dl className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-5">
            {skillGroups.map((group) => (
              <div key={group.title} className="bg-surface py-6 sm:pr-5 lg:py-7">
                <dt className="text-[0.82rem] font-medium">{group.title}</dt>
                <dd className="mt-4">
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item} className="text-[0.8rem] text-muted">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  const { content } = useContent();

  return (
    <section id="experience" className="page-shell section-pad scroll-mt-20">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="section-title">Work experience</h2>
          <p className="mt-5 max-w-[36ch] text-[0.9rem] leading-[1.75] text-muted">
            Production work delivered during my internship, across business rules, data,
            interfaces and handover.
          </p>
        </div>

        <div className="lg:col-span-8">
          <div className="border-b border-line">
            {content.experience.map((role) => (
              <Reveal as="article" key={role.id} className="border-t border-line py-9">
                <div className="grid gap-3 sm:grid-cols-[130px_1fr] sm:gap-6">
                  <p className="text-[0.78rem] leading-relaxed text-muted">{role.period}</p>
                  <div>
                    <h3 className="text-[1.5rem] font-medium tracking-[-0.035em]">{role.role}</h3>
                    <p className="mt-1 text-[0.86rem] text-muted">{role.company}</p>
                    <p className="mt-4 max-w-[66ch] text-[0.88rem] leading-[1.75] text-muted">
                      {role.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-10 space-y-12">
                  {role.projects.map((project) => (
                    <div key={project.id} className="border-t border-line pt-8">
                      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                      <div>
                        <p className="text-[0.76rem] text-muted">{project.period}</p>
                        <h4 className="mt-2 text-[1.7rem] leading-tight font-medium tracking-[-0.04em]">
                          {project.title}
                        </h4>
                        <p className="mt-2 text-[0.84rem] leading-relaxed text-muted">
                          {project.context}
                        </p>
                        {project.repo ? (
                          <p className="mt-3 font-mono text-[0.7rem] text-muted">{project.repo}</p>
                        ) : null}
                        <p className="mt-5 text-[0.86rem] leading-[1.75] text-muted">
                          {project.summary}
                        </p>
                        <p className="mt-5 text-[0.74rem] leading-relaxed text-muted">
                          {project.stack.join(", ")}
                        </p>
                      </div>

                      <div>
                        {project.stats.some((stat) => stat.value || stat.label) ? (
                          <dl className="grid grid-cols-3 gap-4 border-y border-line py-5">
                            {project.stats.map((stat, index) => (
                              <div key={`${stat.label}-${index}`}>
                                <dt className="sr-only">{stat.label}</dt>
                                <dd className="text-[1.5rem] font-medium tracking-[-0.04em]">
                                  {stat.value}
                                </dd>
                                <dd className="mt-1 text-[0.7rem] leading-snug text-muted">
                                  {stat.label}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        ) : null}
                        <ul className="mt-2">
                          {project.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex gap-3 border-b border-line py-4 text-[0.84rem] leading-[1.7] text-muted"
                            >
                              <span className="mt-[0.65em] size-1.5 shrink-0 bg-accent" aria-hidden="true" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                          </ul>
                        </div>
                      </div>

                      {project.screenshots.length > 0 ? (
                        <div className="mt-8">
                          <figure className="overflow-hidden border border-line bg-surface">
                            <img
                              src={project.screenshots[0]}
                              alt={`${project.title} interface`}
                              loading="lazy"
                              className="block h-auto max-h-[560px] w-full object-contain"
                            />
                          </figure>
                          {project.screenshots.length > 1 ? (
                            <div className="mt-4 grid items-start gap-4 sm:grid-cols-2">
                              {project.screenshots.slice(1).map((screenshot, index) => (
                                <figure
                                  key={`${screenshot.slice(0, 48)}-${index}`}
                                  className="overflow-hidden border border-line bg-surface"
                                >
                                  <img
                                    src={screenshot}
                                    alt={`${project.title} screenshot ${index + 2}`}
                                    loading="lazy"
                                    className="block h-auto max-h-[420px] w-full object-contain"
                                  />
                                </figure>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </Reveal>
            ))}

            <article className="grid gap-2 border-t border-line py-8 sm:grid-cols-[130px_1fr] sm:gap-6">
              <p className="text-[0.78rem] text-muted">2024 — now</p>
              <div>
                <h3 className="text-[1.06rem] font-medium tracking-[-0.025em]">
                  Bachelor of Computer Applications
                </h3>
                <p className="mt-2 text-[0.84rem] leading-[1.75] text-muted">
                  Databases, operating systems, algorithms and application architecture, alongside
                  consistent DSA practice and production project work.
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const { content } = useContent();

  return (
    <section id="contact" className="page-shell section-pad">
      <div className="border-y border-line py-10 sm:py-14">
        <p className="text-[0.84rem] text-muted">{content.site.availability}</p>
        <h2 className="mt-6 max-w-[16ch] text-[clamp(2.6rem,6.3vw,5.8rem)] leading-[0.98] font-medium tracking-[-0.055em]">
          Have a system that needs to hold up?
        </h2>
        <a
          href={`mailto:${content.site.email}`}
          className="mt-9 inline-block max-w-full border-b-2 border-accent pb-1 text-[clamp(1.15rem,3.1vw,2.3rem)] leading-tight tracking-[-0.035em] break-all text-accent hover:border-ink hover:text-ink"
        >
          {content.site.email}
        </a>
        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[0.84rem]">
          <a href={content.site.github} target="_blank" rel="noreferrer" className="text-link">
            GitHub
          </a>
          <a href={content.site.linkedin} target="_blank" rel="noreferrer" className="text-link">
            LinkedIn
          </a>
          <a href="#work" className="text-link">
            Back to selected work
          </a>
        </div>
      </div>
    </section>
  );
}