import type { PortfolioContent } from "./types";

export type PublishConfig = {
  token: string;
  repository: string;
  branch: string;
};

export type PublishResult = {
  commitUrl: string;
  assets: number;
};

type Asset = {
  path: string;
  base64: string;
};

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

async function dataUrlAsset(dataUrl: string): Promise<Asset | null> {
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const extension = match[1] === "jpeg" ? "jpg" : match[1].replace("svg+xml", "svg");
  return {
    path: `public/uploads/portfolio-${hash}.${extension}`,
    base64: match[2],
  };
}

async function externalizeImages(content: PortfolioContent) {
  const assets: Asset[] = [];
  const paths = new Map<string, string>();

  const convert = async (value: string) => {
    if (!value.startsWith("data:image/")) return value;
    const known = paths.get(value);
    if (known) return known;
    const asset = await dataUrlAsset(value);
    if (!asset) return value;
    const publicPath = `./${asset.path.replace(/^public\//, "")}`;
    paths.set(value, publicPath);
    assets.push(asset);
    return publicPath;
  };

  const projects = await Promise.all(
    content.projects.map(async (project) => ({
      ...project,
      screenshots: await Promise.all(project.screenshots.map(convert)),
    })),
  );

  const experience = await Promise.all(
    content.experience.map(async (role) => ({
      ...role,
      projects: await Promise.all(
        role.projects.map(async (project) => ({
          ...project,
          screenshots: await Promise.all((project.screenshots ?? []).map(convert)),
        })),
      ),
    })),
  );

  const backgroundImage = await convert(content.appearance.backgroundImage);
  return {
    content: {
      ...content,
      projects,
      experience,
      appearance: { ...content.appearance, backgroundImage },
      updatedAt: new Date().toISOString(),
    },
    assets,
  };
}

async function github<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    let message = `GitHub request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      // Keep the status-based message.
    }
    if (response.status === 403 && message.toLowerCase().includes("personal access token")) {
      throw new Error(
        "GitHub rejected this token (403: Resource not accessible by personal access token). Make sure the fine-grained PAT is granted access to this repository with Repository permissions → Contents: Read and write (or use a classic token with the repo scope).",
      );
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export async function publishToGitHub(
  source: PortfolioContent,
  config: PublishConfig,
  onProgress?: (message: string) => void,
): Promise<PublishResult> {
  const [owner, repo, ...rest] = config.repository.split("/");
  if (!owner || !repo || rest.length > 0) {
    throw new Error("Use the repository format owner/name.");
  }
  if (!config.token.trim()) throw new Error("Add a GitHub token with contents write access.");

  const root = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const branch = encodeURIComponent(config.branch.trim() || "main");
  const token = config.token.trim();

  onProgress?.("Checking repository access…");
  const repository = await github<{
    full_name?: string;
    permissions?: { admin?: boolean; maintain?: boolean; push?: boolean; triage?: boolean; pull?: boolean };
  }>(root, token);
  const canWrite = Boolean(
    repository.permissions &&
      (repository.permissions.push || repository.permissions.admin || repository.permissions.maintain),
  );
  if (!canWrite) {
    throw new Error(
      `This GitHub token can read ${owner}/${repo} but cannot write to it. Publishing needs a token with Contents: read and write access.`,
    );
  }

  onProgress?.("Preparing images…");
  const { content, assets } = await externalizeImages(source);
  const contentBytes = new TextEncoder().encode(JSON.stringify(content, null, 2));

  onProgress?.("Reading the latest commit…");
  const reference = await github<{ object: { sha: string } }>(
    `${root}/git/ref/heads/${branch}`,
    token,
  );
  const commit = await github<{ tree: { sha: string } }>(
    `${root}/git/commits/${reference.object.sha}`,
    token,
  );

  const blobs: { path: string; sha: string }[] = [];
  const allAssets = [
    ...assets,
    {
      path: "public/portfolio-content.json",
      base64: bytesToBase64(contentBytes),
    },
  ];

  for (let index = 0; index < allAssets.length; index += 1) {
    onProgress?.(`Uploading ${index + 1} of ${allAssets.length}…`);
    const asset = allAssets[index];
    const blob = await github<{ sha: string }>(`${root}/git/blobs`, token, {
      method: "POST",
      body: JSON.stringify({ content: asset.base64, encoding: "base64" }),
    });
    blobs.push({ path: asset.path, sha: blob.sha });
  }

  onProgress?.("Creating the content commit…");
  const tree = await github<{ sha: string }>(`${root}/git/trees`, token, {
    method: "POST",
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: blobs.map((blob) => ({
        path: blob.path,
        mode: "100644",
        type: "blob",
        sha: blob.sha,
      })),
    }),
  });

  const nextCommit = await github<{ sha: string; html_url: string }>(`${root}/git/commits`, token, {
    method: "POST",
    body: JSON.stringify({
      message: "Update portfolio content",
      tree: tree.sha,
      parents: [reference.object.sha],
    }),
  });

  await github(`${root}/git/refs/heads/${branch}`, token, {
    method: "PATCH",
    body: JSON.stringify({ sha: nextCommit.sha }),
  });

  return { commitUrl: nextCommit.html_url, assets: assets.length };
}

export async function fetchPublishedContent(): Promise<PortfolioContent | null> {
  try {
    const response = await fetch(`./portfolio-content.json?ts=${Date.now()}`, {
      cache: "no-store",
    });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !type.includes("json")) return null;
    const content = (await response.json()) as PortfolioContent;
    return content.version === 1 && Array.isArray(content.projects) ? content : null;
  } catch {
    return null;
  }
}

export function savePublishConfig(config: Omit<PublishConfig, "token">) {
  try {
    localStorage.setItem("portfolio-publish-config", JSON.stringify(config));
  } catch {
    // Publishing still works for this session.
  }
}

export function loadPublishConfig(): Omit<PublishConfig, "token"> | null {
  try {
    const raw = localStorage.getItem("portfolio-publish-config");
    return raw ? (JSON.parse(raw) as Omit<PublishConfig, "token">) : null;
  } catch {
    return null;
  }
}