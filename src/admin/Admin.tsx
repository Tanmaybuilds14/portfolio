import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, ImagePlus, Lock, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { useContent } from "../content/ContentContext";
import { downloadContent, fileToDataUrl, importContentFile } from "../content/storage";
import {
  loadPublishConfig,
  publishToGitHub,
  savePublishConfig,
  type PublishConfig,
} from "../content/github";
import type { BackgroundKind, ProjectRecord } from "../content/types";
import { emptyProject } from "../content/types";
import { HeroBackground } from "../components/HeroBackground";
import { ProjectEditor } from "./ProjectEditor";
import { OpenSourceAdmin } from "./OpenSourceAdmin";
import { ExperienceAdmin } from "./ExperienceAdmin";
import { StudioGate } from "./StudioGate";
import { isStudioUnlocked, lockStudio } from "../content/access";

type Tab = "projects" | "experience" | "appearance" | "open-source" | "settings";

const tabs: { id: Tab; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "appearance", label: "Appearance" },
  { id: "open-source", label: "Open source" },
  { id: "settings", label: "Site & publish" },
];

const backgroundOptions: {
  id: BackgroundKind;
  name: string;
  description: string;
}[] = [
  {
    id: "paper",
    name: "Plain paper",
    description: "Flat mineral white. No canvas, pattern, or decoration.",
  },
  {
    id: "image",
    name: "Custom image",
    description: "Use your own photograph or artwork, softened for readable type.",
  },
];

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-[1.55rem] font-medium tracking-[-0.035em]">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}

export function Admin() {
  const { content, loaded, update } = useContent();
  const [unlocked, setUnlocked] = useState(false);
  const record = content.access ?? null;

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper px-5 text-sm text-muted">
        Opening studio…
      </main>
    );
  }

  if (!unlocked || !isStudioUnlocked(record)) {
    return (
      <StudioGate
        record={record}
        onRecordCreated={(next) => update((draft) => ({ ...draft, access: next }))}
        onUnlocked={() => setUnlocked(true)}
        onReset={() => update((draft) => ({ ...draft, access: null }))}
      />
    );
  }

  return (
    <AdminWorkspace
      onLock={() => {
        lockStudio();
        setUnlocked(false);
      }}
    />
  );
}

function AdminWorkspace({ onLock }: { onLock: () => void }) {
  const { content, loaded, saved, update, replace, reset } = useContent();
  const [tab, setTab] = useState<Tab>("projects");
  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [importError, setImportError] = useState("");
  const [publishConfig, setPublishConfig] = useState<Omit<PublishConfig, "token">>(
    () => loadPublishConfig() ?? { repository: "Tanmaybuilds14/portfolio", branch: "main" },
  );
  const [token, setToken] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [publishError, setPublishError] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previous = document.title;
    document.title = "Portfolio Studio — Tanmay Sarve";
    return () => {
      document.title = previous;
    };
  }, []);

  const saveProject = (project: ProjectRecord) => {
    update((draft) => {
      const exists = draft.projects.some((item) => item.id === project.id);
      return {
        ...draft,
        projects: exists
          ? draft.projects.map((item) => (item.id === project.id ? project : item))
          : [project, ...draft.projects],
      };
    });
    setEditing(null);
  };

  const moveProject = (id: string, direction: -1 | 1) => {
    update((draft) => {
      const index = draft.projects.findIndex((project) => project.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= draft.projects.length) return draft;
      const projects = [...draft.projects];
      [projects[index], projects[target]] = [projects[target], projects[index]];
      return { ...draft, projects };
    });
  };

  const publish = async () => {
    setPublishing(true);
    setPublishError("");
    setPublishMessage("Starting…");
    setCommitUrl("");
    savePublishConfig(publishConfig);
    try {
      const result = await publishToGitHub(
        content,
        { ...publishConfig, token },
        setPublishMessage,
      );
      setPublishMessage(`Published ${result.assets} image${result.assets === 1 ? "" : "s"}. Your host will redeploy from the new commit.`);
      setCommitUrl(result.commitUrl);
      setToken("");
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "Publishing failed.");
      setPublishMessage("");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-[70px] max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center bg-ink text-[0.68rem] font-medium text-surface">TS</span>
            <div>
              <p className="font-medium tracking-[-0.02em]">Portfolio studio</p>
              <p className="text-[0.7rem] text-muted">
                {!loaded ? "Loading…" : saved ? "Saved locally" : "Saving…"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[0.72rem] text-muted">
              {content.projects.length} projects, {content.contributions.length} contributions
            </span>
            <a href="#top" className="btn btn-secondary min-h-[38px] px-3 py-1.5 text-[0.76rem]">
              View site <ExternalLink className="size-3.5" />
            </a>
            <button
              type="button"
              onClick={onLock}
              className="btn btn-secondary min-h-[38px] px-3 py-1.5 text-[0.76rem]"
            >
              <Lock className="size-3.5" aria-hidden="true" /> Lock studio
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 lg:grid-cols-[220px_1fr]">
        <aside className="min-w-0 overflow-hidden border-b border-line bg-surface lg:min-h-[calc(100vh-70px)] lg:border-r lg:border-b-0">
          <nav className="flex w-full min-w-0 gap-1 overflow-x-auto p-3 lg:flex-col lg:p-5" aria-label="Studio sections">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={tab === item.id ? "page" : undefined}
                className={[
                  "min-h-[42px] shrink-0 px-3 text-left text-[0.84rem] transition-colors",
                  tab === item.id ? "bg-ink text-surface" : "text-muted hover:bg-paper hover:text-ink",
                ].join(" ")}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {tab === "projects" ? (
            <section>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <SectionTitle
                  title="Projects"
                  description="Edit existing projects, upload screenshots, and choose what appears in Selected work."
                />
                <button type="button" className="btn btn-primary" onClick={() => setEditing(emptyProject())}>
                  <Plus className="size-4" /> New project
                </button>
              </div>

              <div className="mt-7 border-b border-line">
                {content.projects.map((project, index) => (
                  <article key={project.id} className="flex flex-wrap items-center gap-4 border-t border-line py-4">
                    <div className="h-14 w-[88px] shrink-0 overflow-hidden border border-line bg-surface">
                      {project.screenshots[0] ? (
                        <img src={project.screenshots[0]} alt="" className="h-full w-full object-cover object-top" />
                      ) : (
                        <div className="grid h-full place-items-center text-[0.65rem] text-muted">No image</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium tracking-[-0.02em]">{project.title}</p>
                      <p className="mt-0.5 text-[0.74rem] text-muted">
                        {project.category}, {project.year} / {project.screenshots.length} image{project.screenshots.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <label className="flex min-h-[40px] items-center gap-2 text-[0.74rem] text-muted">
                      <input
                        type="checkbox"
                        className="size-4 accent-[#1d46b8]"
                        checked={project.featured}
                        onChange={(event) =>
                          update((draft) => ({
                            ...draft,
                            projects: draft.projects.map((item) =>
                              item.id === project.id ? { ...item, featured: event.target.checked } : item,
                            ),
                          }))
                        }
                      />
                      Featured
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="grid size-9 place-items-center border border-line disabled:opacity-30"
                        disabled={index === 0}
                        onClick={() => moveProject(project.id, -1)}
                        aria-label={`Move ${project.title} up`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="grid size-9 place-items-center border border-line disabled:opacity-30"
                        disabled={index === content.projects.length - 1}
                        onClick={() => moveProject(project.id, 1)}
                        aria-label={`Move ${project.title} down`}
                      >
                        ↓
                      </button>
                      <button type="button" className="btn btn-secondary min-h-[36px] px-3 py-1.5 text-[0.74rem]" onClick={() => setEditing(project)}>
                        Edit project
                      </button>
                      <button
                        type="button"
                        className="grid size-9 place-items-center border border-[#b42318] text-[#9f1c12]"
                        onClick={() => {
                          if (window.confirm(`Delete ${project.title}? This cannot be undone.`)) {
                            update((draft) => ({
                              ...draft,
                              projects: draft.projects.filter((item) => item.id !== project.id),
                            }));
                          }
                        }}
                        aria-label={`Delete ${project.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {tab === "appearance" ? (
            <section className="max-w-5xl">
              <SectionTitle
                title="Hero background"
                description="Choose the backdrop and preview it before returning to the site."
              />

              <div className="relative mt-7 h-64 overflow-hidden border border-line bg-paper">
                <HeroBackground settings={content.appearance} />
                <div className="relative z-10 flex h-full flex-col justify-end p-6">
                  <p className="max-w-[18ch] bg-paper/85 text-[2rem] leading-[1.02] font-medium tracking-[-0.05em]">
                    The work should be the loudest thing here.
                  </p>
                </div>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {backgroundOptions.map((option) => {
                  const active = content.appearance.background === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        update((draft) => ({
                          ...draft,
                          appearance: { ...draft.appearance, background: option.id },
                        }))
                      }
                      className={[
                        "min-h-[132px] border p-4 text-left transition-colors",
                        active ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong",
                      ].join(" ")}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-medium">{option.name}</span>
                        <span className={active ? "text-accent" : "text-muted"}>{active ? "Selected" : ""}</span>
                      </span>
                      <span className="mt-2 block text-[0.78rem] leading-relaxed text-muted">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>

              {content.appearance.background === "image" ? (
                <div className="mt-6 border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-medium">Background image</h3>
                      <p className="mt-1 text-[0.78rem] text-muted">Wide images work best. They are compressed before saving.</p>
                    </div>
                    <label className="btn btn-secondary cursor-pointer">
                      <ImagePlus className="size-4" /> Upload image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        className="sr-only"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          const image = await fileToDataUrl(file, 2200, 0.86);
                          update((draft) => ({
                            ...draft,
                            appearance: { ...draft.appearance, backgroundImage: image },
                          }));
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  {content.appearance.backgroundImage ? (
                    <div className="mt-4 flex items-end gap-4">
                      <img src={content.appearance.backgroundImage} alt="Background preview" className="h-28 w-48 border border-line object-cover" />
                      <button
                        type="button"
                        className="btn btn-danger min-h-[38px] px-3 py-1.5 text-[0.75rem]"
                        onClick={() =>
                          update((draft) => ({
                            ...draft,
                            appearance: { ...draft.appearance, backgroundImage: "" },
                          }))
                        }
                      >
                        Remove image
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {content.appearance.background === "image" ? (
                <div className="mt-7 max-w-md border border-line bg-surface p-5">
                  <label>
                    <span className="field-label">
                      Image strength: {Math.round(content.appearance.backgroundOpacity * 100)}%
                    </span>
                    <input
                      type="range"
                      min="0.1"
                      max="0.8"
                      step="0.02"
                      className="w-full accent-[#1d46b8]"
                      value={content.appearance.backgroundOpacity}
                      onChange={(event) =>
                        update((draft) => ({
                          ...draft,
                          appearance: {
                            ...draft.appearance,
                            backgroundOpacity: Number(event.target.value),
                          },
                        }))
                      }
                    />
                  </label>
                </div>
              ) : null}
            </section>
          ) : null}

          {tab === "experience" ? <ExperienceAdmin /> : null}

          {tab === "open-source" ? <OpenSourceAdmin /> : null}

          {tab === "settings" ? (
            <div className="max-w-4xl space-y-12">
              <section>
                <SectionTitle title="Site details" description="Identity and contact information used across the portfolio." />
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {(
                    [
                      ["name", "Name"],
                      ["role", "Role"],
                      ["focus", "Focus"],
                      ["email", "Email"],
                      ["location", "Location"],
                      ["timeZone", "Time zone"],
                      ["availability", "Availability"],
                      ["github", "GitHub URL"],
                      ["linkedin", "LinkedIn URL"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className={key === "availability" ? "sm:col-span-2" : ""}>
                      <span className="field-label">{label}</span>
                      <input
                        className="field"
                        value={content.site[key]}
                        onChange={(event) =>
                          update((draft) => ({
                            ...draft,
                            site: { ...draft.site, [key]: event.target.value },
                          }))
                        }
                      />
                    </label>
                  ))}
                  <label className="sm:col-span-2">
                    <span className="field-label">Short biography</span>
                    <textarea
                      className="field"
                      value={content.site.bio}
                      onChange={(event) =>
                        update((draft) => ({
                          ...draft,
                          site: { ...draft.site, bio: event.target.value },
                        }))
                      }
                    />
                  </label>
                  <label className="sm:col-span-2">
                    <span className="field-label">Hero introduction</span>
                    <textarea
                      className="field"
                      value={content.site.intro}
                      onChange={(event) =>
                        update((draft) => ({
                          ...draft,
                          site: { ...draft.site, intro: event.target.value },
                        }))
                      }
                    />
                  </label>
                </div>
              </section>

              <section className="border-t border-line pt-9">
                <SectionTitle
                  title="Publish from the browser"
                  description="Optional: commit content and images to your portfolio repository. Vercel, Netlify, and GitHub Pages can redeploy from that commit."
                />
                <div className="mt-6 border border-line bg-surface p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label>
                      <span className="field-label">Repository</span>
                      <input
                        className="field font-mono"
                        value={publishConfig.repository}
                        onChange={(event) => setPublishConfig({ ...publishConfig, repository: event.target.value })}
                        placeholder="owner/repository"
                      />
                    </label>
                    <label>
                      <span className="field-label">Branch</span>
                      <input
                        className="field font-mono"
                        value={publishConfig.branch}
                        onChange={(event) => setPublishConfig({ ...publishConfig, branch: event.target.value })}
                      />
                    </label>
                    <label className="sm:col-span-2">
                      <span className="field-label">Fine-grained personal access token</span>
                      <input
                        className="field font-mono"
                        type="password"
                        autoComplete="off"
                        value={token}
                        onChange={(event) => setToken(event.target.value)}
                        placeholder="github_pat_…"
                      />
                      <span className="mt-2 block text-[0.72rem] leading-relaxed text-muted">
                        Needs Contents: read and write on this repository. GitHub is asked to confirm
                        write access before any commit is created. The token is used only for this
                        request and is never saved or exported. Publishing writes
                        public/portfolio-content.json and public/uploads/.
                      </span>
                    </label>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <button type="button" className="btn btn-primary" disabled={publishing} onClick={publish}>
                      <Upload className="size-4" />
                      {publishing ? "Publishing…" : "Publish to GitHub"}
                    </button>
                    {commitUrl ? (
                      <a href={commitUrl} target="_blank" rel="noreferrer" className="text-link text-sm">
                        View commit
                      </a>
                    ) : null}
                  </div>
                  {publishMessage ? <p className="mt-4 text-sm text-muted">{publishMessage}</p> : null}
                  {publishError ? (
                    <p role="alert" className="mt-4 border-l-2 border-[#b42318] bg-[#fff0ed] px-4 py-3 text-sm text-[#8f1d14]">
                      {publishError}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="border-t border-line pt-9">
                <SectionTitle title="Backup and transfer" description="Content is stored in IndexedDB in this browser. Export regularly, or move your studio to another browser." />
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className="btn btn-secondary" onClick={() => downloadContent(content)}>
                    <Download className="size-4" /> Export content
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => importRef.current?.click()}>
                    <Upload className="size-4" /> Import content
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json"
                    className="sr-only"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      try {
                        const imported = await importContentFile(file);
                        replace(imported);
                        setImportError("");
                      } catch (error) {
                        setImportError(error instanceof Error ? error.message : "Import failed.");
                      }
                      event.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={async () => {
                      if (window.confirm("Reset all projects, screenshots, and settings to the original content?")) {
                        await reset();
                      }
                    }}
                  >
                    <RefreshCw className="size-4" /> Reset to defaults
                  </button>
                </div>
                {importError ? <p className="mt-4 text-sm text-[#9f1c12]">{importError}</p> : null}
                <p className="mt-5 text-[0.76rem] text-muted">
                  Last content update: {new Date(content.updatedAt).toLocaleString()}
                </p>
              </section>
            </div>
          ) : null}
        </main>
      </div>

      {editing ? (
        <ProjectEditor project={editing} onSave={saveProject} onClose={() => setEditing(null)} />
      ) : null}
    </div>
  );
}

export default Admin;