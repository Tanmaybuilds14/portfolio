import { useContent } from "../content/ContentContext";
import type { Appearance } from "../content/types";

/**
 * The hero is intentionally flat by default. A custom image is the only
 * decorative backdrop, and only when the site owner chooses to upload one.
 */
export function HeroBackground({ settings }: { settings?: Appearance }) {
  const { content } = useContent();
  const appearance = settings ?? content.appearance;

  if (appearance.background !== "image" || !appearance.backgroundImage) return null;

  const opacity = Math.max(0, Math.min(1, appearance.backgroundOpacity));

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <img
        src={appearance.backgroundImage}
        alt=""
        className="h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-paper"
        style={{ opacity: Math.max(0.18, 1 - opacity * 0.75) }}
      />
    </div>
  );
}