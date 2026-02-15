import { promises as fs } from "node:fs";
import path from "node:path";
import type { AuthDatabase } from "./types";

const dataDirectory = path.join(process.cwd(), "data");
const authPath = path.join(dataDirectory, "auth.json");
const authTempPath = path.join(dataDirectory, "auth.json.tmp");

const seedAuth: AuthDatabase = {
  users: [],
  sessions: [],
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureAuthFile() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    await fs.access(authPath);
  } catch {
    await fs.writeFile(authPath, JSON.stringify(seedAuth, null, 2), "utf8");
  }
}

export async function readAuthDatabase(): Promise<AuthDatabase> {
  await ensureAuthFile();
  const raw = await fs.readFile(authPath, "utf8");
  try {
    return JSON.parse(raw) as AuthDatabase;
  } catch {
    await fs.writeFile(authPath, JSON.stringify(seedAuth, null, 2), "utf8");
    return structuredClone(seedAuth);
  }
}

export async function writeAuthDatabase(nextData: AuthDatabase): Promise<void> {
  await ensureAuthFile();
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(async () => {
      await fs.writeFile(authTempPath, JSON.stringify(nextData, null, 2), "utf8");
      await fs.rename(authTempPath, authPath);
    });
  return writeQueue;
}

export async function mutateAuthDatabase(
  mutator: (draft: AuthDatabase) => void
): Promise<AuthDatabase> {
  const current = await readAuthDatabase();
  const draft = structuredClone(current);
  mutator(draft);
  await writeAuthDatabase(draft);
  return draft;
}
