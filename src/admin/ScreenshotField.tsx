import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { fileToDataUrl } from "../content/storage";

type ScreenshotFieldProps = {
  screenshots: string[];
  onChange: (next: string[]) => void;
  heading?: string;
  hint?: string;
  emptyText: string;
  subject?: string;
  maxWidth?: number;
};

/**
 * Shared screenshot manager used by portfolio projects and experience projects.
 * The first image is always the cover; images are compressed to WebP on upload.
 */
export function ScreenshotField({
  screenshots,
  onChange,
  heading = "Screenshots",
  hint = "The first image is the cover. PNG, JPEG, WebP or AVIF, up to 18 MB each.",
  emptyText,
  subject = "project",
  maxWidth = 1800,
}: ScreenshotFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      const images = await Promise.all(
        Array.from(files).map((file) => fileToDataUrl(file, maxWidth, 0.84)),
      );
      onChange([...screenshots, ...images]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= screenshots.length) return;
    const images = [...screenshots];
    [images[index], images[target]] = [images[target], images[index]];
    onChange(images);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-[1rem] font-medium">{heading}</h3>
          <p className="mt-1 text-[0.78rem] text-muted">{hint}</p>
        </div>
        <label className="btn btn-secondary cursor-pointer">
          <ImagePlus className="size-4" aria-hidden="true" />
          {uploading ? "Processing…" : "Add screenshots"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            multiple
            className="sr-only"
            disabled={uploading}
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-4 border-l-2 border-[#b42318] bg-[#fff0ed] px-4 py-3 text-sm text-[#8f1d14]">
          {error}
        </p>
      ) : null}

      {screenshots.length === 0 ? (
        <p className="mt-5 border border-dashed border-line-strong py-10 text-center text-sm text-muted">
          {emptyText}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {screenshots.map((screenshot, index) => (
            <figure key={`${screenshot.slice(0, 64)}-${index}`} className="border border-line bg-surface p-2">
              <img
                src={screenshot}
                alt={`${subject} screenshot ${index + 1}`}
                className="aspect-[16/10] w-full border border-line object-cover object-top"
              />
              <figcaption className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[0.7rem] text-muted">
                  {index === 0 ? "Cover" : `Image ${index + 1}`}
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    className="min-h-[32px] min-w-[32px] border border-line px-2 py-1 text-[0.7rem] disabled:opacity-30"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    aria-label={`Move screenshot ${index + 1} earlier`}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="min-h-[32px] min-w-[32px] border border-line px-2 py-1 text-[0.7rem] disabled:opacity-30"
                    disabled={index === screenshots.length - 1}
                    onClick={() => move(index, 1)}
                    aria-label={`Move screenshot ${index + 1} later`}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="grid min-h-[32px] min-w-[32px] place-items-center border border-[#b42318] px-2 py-1 text-[#9f1c12]"
                    onClick={() => onChange(screenshots.filter((_, i) => i !== index))}
                    aria-label={`Remove screenshot ${index + 1}`}
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                  </button>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}