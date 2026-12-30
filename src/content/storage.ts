import { openDB, type IDBPDatabase } from "idb";
import type { PortfolioContent } from "./types";

const DB_NAME = "tanmay-portfolio-studio";
const STORE = "content";
const KEY = "current";

let dbPromise: Promise<IDBPDatabase> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(STORE)) {
          database.createObjectStore(STORE);
        }
      },
    });
  }
  return dbPromise;
}

export async function loadStoredContent(): Promise<PortfolioContent | null> {
  try {
    return ((await (await db()).get(STORE, KEY)) as PortfolioContent | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function storeContent(content: PortfolioContent) {
  try {
    await (await db()).put(STORE, content, KEY);
    return true;
  } catch {
    return false;
  }
}

export async function clearStoredContent() {
  try {
    await (await db()).delete(STORE, KEY);
  } catch {
    // The in-memory content still resets correctly.
  }
}

export function downloadContent(content: PortfolioContent) {
  const payload = JSON.stringify({ ...content, updatedAt: new Date().toISOString() }, null, 2);
  const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function importContentFile(file: File): Promise<PortfolioContent> {
  const parsed = JSON.parse(await file.text()) as Partial<PortfolioContent>;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.projects)) {
    throw new Error("That file is not a valid portfolio content export.");
  }
  return parsed as PortfolioContent;
}

export async function fileToDataUrl(file: File, maxWidth = 1800, quality = 0.84) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a PNG, JPEG, WebP, or AVIF image.");
  }
  if (file.size > 18 * 1024 * 1024) {
    throw new Error("Please choose an image smaller than 18 MB.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not process the image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp", quality);
}