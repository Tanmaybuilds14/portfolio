import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useContent } from "../content/ContentContext";
import {
  emptyExperienceProject,
  emptyExperienceRole,
  type ExperienceProject,
  type ExperienceRole,
} from "../content/types";
import { EditorDialog } from "./OpenSourceAdmin";
import { ScreenshotField } from "./ScreenshotField";

type EditingProject = {
  roleId: string;
  project: ExperienceProject;
};

function cloneExperienceProject(project: ExperienceProject): ExperienceProject {
  return {
    ...project,
    bullets: [...project.bullets],
    stack: [...project.stack],
    screenshots: [...project.screenshots],
    stats: project.stats.map((stat) => ({ ...stat })),
  };
}

export function ExperienceAdmin() {
  const { content, update } = useContent();
  const [editing, setEditing] = useState<EditingProject | null>(null);

  const updateRole = (id: string, patch: Partial<ExperienceRole>) => {
    update((draft) => ({
      ...draft,
      experience: draft.experience.map((role) => (role.id === id ? { ...role, ...patch } : role)),
    }));
  };

  const saveProject = (roleId: string, project: ExperienceProject) => {
    update((draft) => ({
      ...draft,
      experience: draft.experience.map((role) => {
        if (role.id !== roleId) return role;
        const exists = role.projects.some((item) => item.id === project.id);
        return {
          ...role,
          projects: exists
            ? role.projects.map((item) => (item.id === project.id ? project : item))
            : [...role.projects, project],
        };
      }),
    }));
    setEditing(null);
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[1.55rem] font-medium tracking-[-0.035em]">Work experience</h2>
          <p className="mt-1 text-sm text-muted">
            Edit roles and the projects delivered within them. These appear in the public
            experience section.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => update((draft) => ({ ...draft, experience: [emptyExperienceRole(), ...draft.experience] }))}
        >
          <Plus className="size-4" /> Add role
        </button>
      </div>

      <div className="mt-7 space-y-8">
        {content.experience.map((role) => (
          <article key={role.id} className="border border-line bg-surface p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <label>
                <span className="field-label">Role</span>
                <input className="field" value={role.role} onChange={(event) => updateRole(role.id, { role: event.target.value })} />
              </label>
              <label>
                <span className="field-label">Company / context</span>
                <input className="field" value={role.company} onChange={(event) => updateRole(role.id, { company: event.target.value })} />
              </label>
              <label>
                <span className="field-label">Period</span>
                <input className="field" value={role.period} onChange={(event) => updateRole(role.id, { period: event.target.value })} />
              </label>
              <label className="sm:col-span-3">
                <span className="field-label">Role summary</span>
                <textarea className="field" value={role.summary} onChange={(event) => updateRole(role.id, { summary: event.target.value })} />
              </label>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-5">
              <h3 className="font-medium">Projects in this role</h3>
              <button
                type="button"
                className="btn btn-secondary min-h-[38px] px-3 py-1.5 text-[0.75rem]"
                onClick={() => {
                  setEditing({ roleId: role.id, project: emptyExperienceProject() });
                }}
              >
                <Plus className="size-3.5" /> Add project
              </button>
            </div>

            <div className="mt-4 border-b border-line">
              {role.projects.map((project) => (
                <div key={project.id} className="flex flex-wrap items-center gap-4 border-t border-line py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{project.title || "Untitled project"}</p>
                    <p className="mt-1 text-[0.74rem] text-muted">
                      {project.context || "Add context"} / {project.period || "No period"}
                    </p>
                    <p className="mt-1 text-[0.72rem] text-muted">
                      {project.screenshots.length === 0
                        ? "No screenshots"
                        : `${project.screenshots.length} screenshot${project.screenshots.length === 1 ? "" : "s"}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary min-h-[38px] px-3 py-1.5 text-[0.75rem]"
                    onClick={() => setEditing({ roleId: role.id, project: cloneExperienceProject(project) })}
                  >
                    Edit project
                  </button>
                  <button
                    type="button"
                    className="grid size-[38px] place-items-center border border-[#b42318] text-[#9f1c12]"
                    onClick={() => {
                      if (window.confirm(`Remove ${project.title || "this project"}?`)) {
                        updateRole(role.id, {
                          projects: role.projects.filter((item) => item.id !== project.id),
                        });
                      }
                    }}
                    aria-label={`Delete ${project.title}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
              {role.projects.length === 0 ? (
                <p className="border-t border-line py-5 text-sm text-muted">
                  No projects in this role yet. Add one to describe what you delivered.
                </p>
              ) : null}
            </div>

            <button
              type="button"
              className="mt-5 text-[0.76rem] text-[#9f1c12] underline underline-offset-4"
              onClick={() => {
                if (window.confirm(`Delete the ${role.role || "empty"} role and its projects?`)) {
                  update((draft) => ({
                    ...draft,
                    experience: draft.experience.filter((item) => item.id !== role.id),
                  }));
                }
              }}
            >
              Delete role
            </button>
          </article>
        ))}
      </div>

      <EditorDialog
        open={Boolean(editing)}
        title="Experience project"
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <ExperienceProjectForm
            key={editing.project.id}
            project={editing.project}
            onCancel={() => setEditing(null)}
            onSave={(project) => saveProject(editing.roleId, project)}
          />
        ) : null}
      </EditorDialog>
    </section>
  );
}

function ExperienceProjectForm({
  project,
  onSave,
  onCancel,
}: {
  project: ExperienceProject;
  onSave: (project: ExperienceProject) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<ExperienceProject>(() => cloneExperienceProject(project));

  const set = <K extends keyof ExperienceProject>(key: K, value: ExperienceProject[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="space-y-4 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Project name</span>
          <input className="field" value={draft.title} onChange={(event) => set("title", event.target.value)} />
        </label>
        <label>
          <span className="field-label">Period</span>
          <input className="field" value={draft.period} onChange={(event) => set("period", event.target.value)} />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">Context</span>
          <input className="field" value={draft.context} onChange={(event) => set("context", event.target.value)} />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">Repository or path</span>
          <input className="field font-mono" value={draft.repo} onChange={(event) => set("repo", event.target.value)} />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">Summary</span>
          <textarea className="field" value={draft.summary} onChange={(event) => set("summary", event.target.value)} />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">What you delivered, one bullet per line</span>
          <textarea
            className="field min-h-[150px]"
            value={draft.bullets.join("\n")}
            onChange={(event) => set("bullets", event.target.value.split("\n"))}
          />
        </label>
        <label className="sm:col-span-2">
          <span className="field-label">Stack, separated by commas</span>
          <input className="field" value={draft.stack.join(", ")} onChange={(event) => set("stack", event.target.value.split(","))} />
        </label>
      </div>

      <div className="border-t border-line pt-5">
        <ScreenshotField
          screenshots={draft.screenshots}
          onChange={(next) => set("screenshots", next)}
          heading="Project screenshots"
          hint="Shown on the public experience section. The first image is the cover."
          emptyText="Add interface screenshots for this experience project."
          subject={draft.title || "Experience project"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {draft.stats.map((stat, index) => (
          <div key={index} className="grid grid-cols-[0.65fr_1fr] gap-2">
            <label>
              <span className="field-label">Value</span>
              <input
                className="field"
                value={stat.value}
                onChange={(event) => {
                  const stats = [...draft.stats];
                  stats[index] = { ...stat, value: event.target.value };
                  set("stats", stats);
                }}
              />
            </label>
            <label>
              <span className="field-label">Label</span>
              <input
                className="field"
                value={stat.label}
                onChange={(event) => {
                  const stats = [...draft.stats];
                  stats[index] = { ...stat, label: event.target.value };
                  set("stats", stats);
                }}
              />
            </label>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            onSave({
              ...draft,
              title: draft.title.trim() || "Untitled project",
              bullets: draft.bullets.map((bullet) => bullet.trim()).filter(Boolean),
              stack: draft.stack.map((item) => item.trim()).filter(Boolean),
            })
          }
        >
          Save project
        </button>
      </div>
    </div>
  );
}