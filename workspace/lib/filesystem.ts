// Server-only — only import this in API routes or server components.
import path from "path";
import fs from "fs/promises";

export function getDealRoot(): string {
  const root = process.env.DEAL_ROOT;
  if (!root) throw new Error("DEAL_ROOT environment variable is not set");
  return root;
}

export function dealPath(...segments: string[]): string {
  const root = path.resolve(getDealRoot());
  const resolved = path.resolve(root, ...segments);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new Error("Path traversal blocked");
  }
  return resolved;
}

export async function readDealFile(relativePath: string): Promise<string | null> {
  try {
    return await fs.readFile(dealPath(relativePath), "utf-8");
  } catch {
    return null;
  }
}

export async function writeDealFile(
  relativePath: string,
  content: string
): Promise<void> {
  const fullPath = dealPath(relativePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, "utf-8");
}

export async function getDealFileStat(
  relativePath: string
): Promise<{ mtime: Date; size: number } | null> {
  try {
    const stat = await fs.stat(dealPath(relativePath));
    return { mtime: stat.mtime, size: stat.size };
  } catch {
    return null;
  }
}

export async function listDealDirectory(relativePath: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dealPath(relativePath), {
      withFileTypes: true,
    });
    return entries.filter((e) => e.isFile()).map((e) => e.name);
  } catch {
    return [];
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
}
