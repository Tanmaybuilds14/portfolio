import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { slugify } from "../content/ContentContext";
import { emptyProject, type ProjectRecord } from "../content/types";
import { ScreenshotField } from "./ScreenshotField";

function cloneProject(project: ProjectRecord): ProjectRecord {
  return JSON.parse(JSON.stringify(project)) as ProjectRecord;
}

export function ProjectEditor({
  project,
  onSave,
  onClose,
}: {
  project: ProjectRecord | null;
  onSave: (project: ProjectRecord) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<ProjectRecord>(() =>
    cloneProject(project ?? emptyProject()),
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (project) {
      setDraft(cloneProject(project));
      setError("");
      if (dialog && !dialog.open) dialog.showModal();
    } else if (dialog?.open) {
      dialog.close();
    }
  }, [project]);

  const set = <K extends keyof ProjectRecord>(key: K, value: ProjectRecord[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const save = () => {
    if (!draft.title.trim()) {
      setError("Give the project a title before saving.");
      return;
    }
    onSave({
      ...draft,
      title: draft.title.trim(),
      slug: draft.slug.trim() || slugify(draft.title),
      tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
    });
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto max-h-[94vh] w-[min(1040px,calc(100%-1.5rem))] overflow-y-auto border border-ink bg-paper p-0 text-ink"
      aria-label="Project editor"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-paper px-5 py-4 sm:px-7">
        <div>
          <p className="text-[0.72rem] text-muted">Project editor</p>
          <h2 className="text-[1.1rem] font-medium tracking-[-0.025em]">{draft.title || "New project"}</h2>
        </div>
        <button type="button" onClick={onClose} className="grid size-10 place-items-center border border-line" aria-label="Close editor">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-9 px-5 py-7 sm:px-7">
        {error ? (
          <p role="alert" className="border-l-2 border-[#b42318] bg-[#fff0ed] px-4 py-3 text-sm text-[#8f1d14]">
            {error}
          </p>
        ) : null}

        <section>
          <h3 className="text-[1rem] font-medium">Basics</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="field-label">Title</span>
              <input className="field" value={draft.title} onChange={(event) => set("title", event.target.value)} />
            </label>
            <label>
              <span className="field-label">Slug</span>
              <input className="field" value={draft.slug} onChange={(event) => set("slug", event.target.value)} placeholder="auto-generated from title" />
            </label>
            <label>
              <span className="field-label">Category</span>
              <input className="field" value={draft.category} onChange={(event) => set("category", event.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label>
                <span className="field-label">Year</span>
                <input className="field" value={draft.year} onChange={(event) => set("year", event.target.value)} />
              </label>
              <label>
                <span className="field-label">Status</span>
                <input className="field" value={draft.status} onChange={(event) => set("status", event.target.value)} />
              </label>
            </div>
            <label className="sm:col-span-2">
              <span className="field-label">Tagline</span>
              <input className="field" value={draft.tagline} onChange={(event) => set("tagline", event.target.value)} />
            </label>
            <label className="sm:col-span-2">
              <span className="field-label">Summary</span>
              <textarea className="field" value={draft.summary} onChange={(event) => set("summary", event.target.value)} />
            </label>
            <label className="sm:col-span-2">
              <span className="field-label">Tags, separated by commas</span>
              <input className="field" value={draft.tags.join(", ")} onChange={(event) => set("tags", event.target.value.split(","))} />
            </label>
            <label>
              <span className="field-label">Live URL</span>
              <input className="field" type="url" value={draft.liveUrl} onChange={(event) => set("liveUrl", event.target.value)} placeholder="https://" />
            </label>
            <label>
              <span className="field-label">Source URL</span>
              <input className="field" type="url" value={draft.sourceUrl} onChange={(event) => set("sourceUrl", event.target.value)} placeholder="https://github.com/" />
            </label>
            <label>
              <span className="field-label">Fallback artwork</span>
              <select className="field" value={draft.visual} onChange={(event) => set("visual", event.target.value as ProjectRecord["visual"])}>
                <option value="none">Typographic cover</option>
                <option value="relay">Relay architecture</option>
                <option value="inkwell">Collaborative document</option>
              </select>
            </label>
            <label>
              <span className="field-label">Accent color</span>
              <span className="flex gap-2">
                <input type="color" className="h-[44px] w-14 border border-line-strong bg-surface p-1" value={draft.accent} onChange={(event) => set("accent", event.target.value)} />
                <input className="field" value={draft.accent} onChange={(event) => set("accent", event.target.value)} />
              </span>
            </label>
            <label className="flex min-h-[44px] items-center gap-3 sm:col-span-2">
              <input type="checkbox" className="size-4 accent-[#1d46b8]" checked={draft.featured} onChange={(event) => set("featured", event.target.checked)} />
              <span className="text-[0.85rem]">Feature in Selected work</span>
            </label>
          </div>
        </section>

        <section className="border-t border-line pt-7">
          <ScreenshotField
            screenshots={draft.screenshots}
            onChange={(next) => set("screenshots", next)}
            subject={draft.title || "Project"}
            emptyText="Upload a product shot, or keep the generated cover for this project."
          />
        </section>

        <section className="border-t border-line pt-7">
          <h3 className="text-[1rem] font-medium">Headline numbers</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {draft.stats.map((stat, index) => (
              <div key={index} className="grid grid-cols-[0.7fr_1fr] gap-2">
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
        </section>

        <section className="border-t border-line pt-7">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-[1rem] font-medium">Engineering notes</h3>
            <button type="button" className="btn btn-secondary" onClick={() => set("highlights", [...draft.highlights, { title: "", description: "" }])}>
              Add note
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {draft.highlights.map((highlight, index) => (
              <div key={index} className="border border-line bg-surface p-4">
                <div className="flex items-start gap-3">
                  <label className="flex-1">
                    <span className="field-label">Heading</span>
                    <input
                      className="field"
                      value={highlight.title}
                      onChange={(event) => {
                        const highlights = [...draft.highlights];
                        highlights[index] = { ...highlight, title: event.target.value };
                        set("highlights", highlights);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="mt-6 grid size-9 place-items-center border border-line text-muted hover:text-[#9f1c12]"
                    onClick={() => set("highlights", draft.highlights.filter((_, i) => i !== index))}
                    aria-label="Remove engineering note"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <label className="mt-3 block">
                  <span className="field-label">Detail</span>
                  <textarea
                    className="field"
                    value={highlight.description}
                    onChange={(event) => {
                      const highlights = [...draft.highlights];
                      highlights[index] = { ...highlight, description: event.target.value };
                      set("highlights", highlights);
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line pt-7">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-[1rem] font-medium">Stack</h3>
            <button type="button" className="btn btn-secondary" onClick={() => set("stack", [...draft.stack, { layer: "", value: "" }])}>
              Add layer
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {draft.stack.map((item, index) => (
              <div key={index} className="flex items-end gap-3">
                <label className="w-1/3">
                  <span className="field-label">Layer</span>
                  <input
                    className="field"
                    value={item.layer}
                    onChange={(event) => {
                      const stack = [...draft.stack];
                      stack[index] = { ...item, layer: event.target.value };
                      set("stack", stack);
                    }}
                  />
                </label>
                <label className="flex-1">
                  <span className="field-label">Technology</span>
                  <input
                    className="field"
                    value={item.value}
                    onChange={(event) => {
                      const stack = [...draft.stack];
                      stack[index] = { ...item, value: event.target.value };
                      set("stack", stack);
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="grid size-[44px] shrink-0 place-items-center border border-line text-muted hover:text-[#9f1c12]"
                  onClick={() => set("stack", draft.stack.filter((_, i) => i !== index))}
                  aria-label="Remove stack layer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-4 sm:px-7">
        <p className="text-[0.74rem] text-muted">Changes are stored in this browser when you save.</p>
        <div className="flex gap-3">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={save}>Save project</button>
        </div>
      </div>
    </dialog>
  );
}

export { cloneProject };