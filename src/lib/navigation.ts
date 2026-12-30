export const NAV_SECTIONS = [
  { id: "top", label: "Top" },
  { id: "work", label: "Selected work" },
  { id: "open-source", label: "Open source" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

export const NAV_LINKS = NAV_SECTIONS.filter((section) => section.id !== "top");

/** ⌘ on Apple keyboards, Ctrl everywhere else. */
export function modifierKeyLabel() {
  if (typeof navigator === "undefined") return "Ctrl";
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent ?? "";
  return /Mac|iPhone|iPad|iPod/i.test(platform) ? "⌘" : "Ctrl";
}
