import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { useContent } from "../content/ContentContext";
import type { Contribution, ContributionStatus, ForkRecord } from "../content/types";
import { emptyContribution } from "../content/types";

function EditorDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto max-h-[92vh] w-[min(640px,calc(100%-2rem))] overflow-y-auto border border-ink bg-paper p-0 text-ink">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-medium tracking-[-0.02em]">{title}</h2>
        <button type="button" onClick={onClose} className="grid size-9 place-items-center border border-line" aria-label="Close editor">
          <X className="size-4" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function OpenSourceAdmin() {
  const { content, update } = useContent();
  const [editingContribution, setEditingContribution] = useState<Contribution | null>(null);
  const [editingFork, setEditingFork] = useState<ForkRecord | null>(null);
  const [contributionDraft, setContributionDraft] = useState<Contribution | null>(null);
  const [forkDraft, setForkDraft] = useState<ForkRecord | null>(null);

  useEffect(() => {
    if (editingContribution) setContributionDraft({ ...editingContribution });
  }, [editingContribution]);

  useEffect(() => {
    if (editingFork) setForkDraft({ ...editingFork });
  }, [editingFork]);

  const saveContribution = () => {
    if (!contributionDraft?.title.trim() || !contributionDraft.repo.trim()) return;
    update((draft) => {
      const exists = draft.contributions.some((item) => item.id === contributionDraft.id);
      return {
        ...draft,
        contributions: exists
          ? draft.contributions.map((item) => (item.id === contributionDraft.id ? contributionDraft : item))
          : [contributionDraft, ...draft.contributions],
      };
    });
    setEditingContribution(null);
  };

  const saveFork = () => {
    if (!forkDraft?.name.trim()) return;
    update((draft) => {
      const exists = draft.forks.some((item) => item.id === forkDraft.id);
      return {
        ...draft,
        forks: exists
          ? draft.forks.map((item) => (item.id === forkDraft.id ? forkDraft : item))
          : [...draft.forks, forkDraft],
      };
    });
    setEditingFork(null);
  };

  return (
    <div className="space-y-12">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[1.55rem] font-medium tracking-[-0.035em]">Upstream contributions</h2>
            <p className="mt-1 text-sm text-muted">Pull requests shown with their real review state.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setEditingContribution(emptyContribution())}>
            <Plus className="size-4" /> Add contribution
          </button>
        </div>

        <div className="mt-6 border-b border-line">
          {content.contributions.map((contribution) => (
            <div key={contribution.id} className="flex flex-wrap items-center gap-4 border-t border-line py-4">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.7rem] text-muted">{contribution.repo}</p>
                <p className="mt-1 text-[0.86rem] font-medium">{contribution.title}</p>
              </div>
              <span className="text-[0.74rem] text-muted">{contribution.status}</span>
              <div className="flex gap-2">
                <button type="button" className="btn btn-secondary min-h-[38px] px-3 py-1.5 text-[0.75rem]" onClick={() => setEditingContribution(contribution)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="grid size-[38px] place-items-center border border-[#b42318] text-[#9f1c12]"
                  onClick={() => {
                    if (window.confirm(`Remove ${contribution.title}?`)) {
                      update((draft) => ({
                        ...draft,
                        contributions: draft.contributions.filter((item) => item.id !== contribution.id),
                      }));
                    }
                  }}
                  aria-label={`Delete ${contribution.title}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[1.55rem] font-medium tracking-[-0.035em]">Codebases I read</h2>
            <p className="mt-1 text-sm text-muted">Forks and larger projects you study.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setEditingFork({
                id: `fork-${Date.now().toString(36)}`,
                name: "",
                note: "",
                href: "",
                language: "",
              })
            }
          >
            <Plus className="size-4" /> Add repository
          </button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {content.forks.map((fork) => (
            <div key={fork.id} className="border border-line bg-surface p-4">
              <p className="font-medium">{fork.name}</p>
              <p className="mt-1 text-[0.76rem] text-muted">{fork.language}</p>
              <p className="mt-3 text-[0.8rem] text-muted">{fork.note}</p>
              <div className="mt-4 flex gap-2">
                <button type="button" className="btn btn-secondary min-h-[36px] px-3 py-1.5 text-[0.72rem]" onClick={() => setEditingFork(fork)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="grid size-[36px] place-items-center border border-[#b42318] text-[#9f1c12]"
                  onClick={() => {
                    if (window.confirm(`Remove ${fork.name}?`)) {
                      update((draft) => ({ ...draft, forks: draft.forks.filter((item) => item.id !== fork.id) }));
                    }
                  }}
                  aria-label={`Delete ${fork.name}`}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <EditorDialog open={Boolean(editingContribution)} title="Contribution" onClose={() => setEditingContribution(null)}>
        {contributionDraft ? (
          <div className="space-y-4 p-5">
            <label className="block">
              <span className="field-label">Repository</span>
              <input className="field font-mono" value={contributionDraft.repo} onChange={(event) => setContributionDraft({ ...contributionDraft, repo: event.target.value })} placeholder="owner/repository" />
            </label>
            <label className="block">
              <span className="field-label">Pull request title</span>
              <input className="field" value={contributionDraft.title} onChange={(event) => setContributionDraft({ ...contributionDraft, title: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">URL</span>
              <input className="field" type="url" value={contributionDraft.url} onChange={(event) => setContributionDraft({ ...contributionDraft, url: event.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label>
                <span className="field-label">Status</span>
                <select className="field" value={contributionDraft.status} onChange={(event) => setContributionDraft({ ...contributionDraft, status: event.target.value as ContributionStatus })}>
                  <option value="open">In review</option>
                  <option value="merged">Merged</option>
                  <option value="closed">Closed</option>
                  <option value="exploring">Exploring</option>
                </select>
              </label>
              <label>
                <span className="field-label">Date</span>
                <input className="field" type="date" value={contributionDraft.date} onChange={(event) => setContributionDraft({ ...contributionDraft, date: event.target.value })} />
              </label>
            </div>
            <label className="block">
              <span className="field-label">Note</span>
              <input className="field" value={contributionDraft.note} onChange={(event) => setContributionDraft({ ...contributionDraft, note: event.target.value })} />
            </label>
            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingContribution(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={saveContribution}>Save contribution</button>
            </div>
          </div>
        ) : null}
      </EditorDialog>

      <EditorDialog open={Boolean(editingFork)} title="Repository" onClose={() => setEditingFork(null)}>
        {forkDraft ? (
          <div className="space-y-4 p-5">
            <label className="block">
              <span className="field-label">Name</span>
              <input className="field" value={forkDraft.name} onChange={(event) => setForkDraft({ ...forkDraft, name: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">What you use it for</span>
              <textarea className="field" value={forkDraft.note} onChange={(event) => setForkDraft({ ...forkDraft, note: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">URL</span>
              <input className="field" type="url" value={forkDraft.href} onChange={(event) => setForkDraft({ ...forkDraft, href: event.target.value })} />
            </label>
            <label className="block">
              <span className="field-label">Primary language</span>
              <input className="field" value={forkDraft.language} onChange={(event) => setForkDraft({ ...forkDraft, language: event.target.value })} />
            </label>
            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <button type="button" className="btn btn-secondary" onClick={() => setEditingFork(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={saveFork}>Save repository</button>
            </div>
          </div>
        ) : null}
      </EditorDialog>
    </div>
  );
}

export { EditorDialog };