import { useEffect, useState, type FormEvent } from "react";
import {
  createPasscodeRecord,
  passcodeMatches,
  unlockStudio,
  type PasscodeRecord,
} from "../content/access";

type StudioGateProps = {
  record: PasscodeRecord | null;
  onRecordCreated: (record: PasscodeRecord) => void;
  onUnlocked: () => void;
  onReset: () => void;
};

export function StudioGate({ record, onRecordCreated, onUnlocked, onReset }: StudioGateProps) {
  const [passcode, setPasscode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setup = !record;

  useEffect(() => {
    const previous = document.title;
    document.title = "Portfolio Studio — Tanmay Sarve";
    return () => {
      document.title = previous;
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (setup) {
        if (passcode.trim().length < 8) {
          setError("Use a passcode of at least 8 characters.");
          return;
        }
        if (passcode.trim() !== confirm.trim()) {
          setError("The two passcodes do not match.");
          return;
        }
        const next = await createPasscodeRecord(passcode);
        onRecordCreated(next);
        unlockStudio(next);
        onUnlocked();
        return;
      }

      if (await passcodeMatches(passcode, record)) {
        unlockStudio(record);
        onUnlocked();
      } else {
        setError("That passcode is not correct.");
      }
    } catch (gateError) {
      setError(gateError instanceof Error ? gateError.message : "The passcode could not be checked.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    if (
      !window.confirm(
        "Reset the studio lock? You will choose a new passcode next. Published content is only replaced when you publish again.",
      )
    ) {
      return;
    }
    onReset();
    setPasscode("");
    setConfirm("");
    setError("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-5 py-14 text-ink">
      <div className="w-full max-w-[460px]">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center bg-ink text-[0.7rem] font-medium text-surface">TS</span>
          <p className="text-[0.8rem] text-muted">Portfolio studio</p>
        </div>

        <h1 className="mt-9 text-[clamp(2.1rem,5vw,2.7rem)] leading-[1.02] font-medium tracking-[-0.045em]">
          {setup ? "Set a studio passcode." : "This studio is locked."}
        </h1>
        <p className="mt-4 text-[0.9rem] leading-[1.75] text-muted">
          {setup
            ? "Choose a passcode for the editing studio. It is saved with your portfolio content and asked for on every device that opens the studio."
            : "Enter the passcode to edit projects, screenshots, work experience, and publishing settings."}
        </p>

        <form onSubmit={submit} className="mt-8 border-t border-line pt-7">
          <label className="block">
            <span className="field-label">
              {setup ? "New passcode, at least 8 characters" : "Studio passcode"}
            </span>
            <input
              className="field"
              type="password"
              autoComplete={setup ? "new-password" : "current-password"}
              minLength={setup ? 8 : undefined}
              required
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              autoFocus
            />
          </label>

          {setup ? (
            <label className="mt-4 block">
              <span className="field-label">Confirm passcode</span>
              <input
                className="field"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
          ) : null}

          {error ? (
            <p role="alert" className="mt-4 border-l-2 border-[#b42318] bg-[#fff0ed] px-4 py-3 text-sm text-[#8f1d14]">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
            {busy ? "Checking…" : setup ? "Save passcode and open studio" : "Unlock studio"}
          </button>
        </form>

        <div className="mt-8 border-t border-line pt-6 text-[0.8rem] leading-[1.75] text-muted">
          <p>
            Only a salted PBKDF2 hash is stored, and it is kept for this tab session after you
            unlock. The passcode itself never leaves this browser.
          </p>
          <p className="mt-3">
            This is a gate for the editing screen, not server authentication. The real boundary is
            GitHub: publishing needs a token with write access to the repository.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 text-[0.82rem]">
          <a href="#top" className="text-link">
            Back to portfolio
          </a>
          {!setup ? (
            <button type="button" onClick={reset} className="underline underline-offset-4 hover:text-ink">
              Forgot passcode?
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}