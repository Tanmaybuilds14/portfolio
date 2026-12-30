/**
 * Studio access gate.
 *
 * The portfolio is a static site, so this gate protects the editing UI, not
 * published content. A salted PBKDF2 hash travels with the portfolio content
 * (and is published with it); the passcode itself never leaves this browser.
 * The real write boundary is GitHub, which verifies the token and its push
 * permission whenever the studio publishes.
 */

const UNLOCK_KEY = "tanmay-studio-unlocked";
const ITERATIONS = 210_000;
const MIN_LENGTH = 8;

export type PasscodeRecord = {
  salt: string;
  hash: string;
  iterations: number;
};

function toHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

async function derive(passcode: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("Studio lock needs a secure connection (HTTPS or localhost) to hash the passcode.");
  }
  const material = await subtle.importKey(
    "raw",
    new TextEncoder().encode(passcode.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    material,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export function isValidPasscodeRecord(value: unknown): value is PasscodeRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<PasscodeRecord>;
  return (
    typeof record.salt === "string" &&
    typeof record.hash === "string" &&
    typeof record.iterations === "number" &&
    record.iterations > 0
  );
}

export async function createPasscodeRecord(passcode: string): Promise<PasscodeRecord> {
  const trimmed = passcode.trim();
  if (trimmed.length < MIN_LENGTH) {
    throw new Error(`Use a passcode of at least ${MIN_LENGTH} characters.`);
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(trimmed, salt, ITERATIONS);
  return { salt: toHex(salt), hash, iterations: ITERATIONS };
}

export async function passcodeMatches(passcode: string, record: PasscodeRecord) {
  const hash = await derive(passcode.trim(), fromHex(record.salt), record.iterations);
  return safeEqual(hash, record.hash);
}

export function unlockStudio(record: PasscodeRecord) {
  try {
    sessionStorage.setItem(UNLOCK_KEY, record.hash);
  } catch {
    // Without session storage the studio can only stay unlocked for this page view.
  }
}

export function isStudioUnlocked(record: PasscodeRecord | null | undefined) {
  if (!record) return false;
  try {
    return sessionStorage.getItem(UNLOCK_KEY) === record.hash;
  } catch {
    return false;
  }
}

export function lockStudio() {
  try {
    sessionStorage.removeItem(UNLOCK_KEY);
  } catch {
    // Nothing else to clear.
  }
}