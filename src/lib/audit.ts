import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const file = path.join(process.cwd(), "data", "audit.json");

export type AuditEntry = {
  at: string;
  email: string;
  role: string;
  action: string;
  target: string;
};

export async function recordAudit(entry: Omit<AuditEntry, "at">) {
  const current = await readAudit();
  const next = [
    { ...entry, at: new Date().toISOString() },
    ...current,
  ].slice(0, 300);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(next, null, 2), { encoding: "utf8", mode: 0o600 });
}

export async function readAudit(): Promise<AuditEntry[]> {
  try {
    const parsed = JSON.parse(await readFile(file, "utf8")) as AuditEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
