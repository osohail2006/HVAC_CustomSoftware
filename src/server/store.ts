import "server-only";
import { mkdir, readFile, rename, writeFile } from "fs/promises";
import os from "os";
import path from "path";
import { seed } from "@/data/seed";
import type { Appointment, Customer, Equipment, Expense, Invoice, Job, Session, Technician, User } from "@/types";

/**
 * TEMPORARY dummy storage: one JSON file, created from src/data/seed.ts on first run.
 * Only files in src/server/data/ may import this. To move to a real database, rewrite the function
 * bodies there (each array below becomes a table, transaction() becomes a DB transaction) and delete this file.
 */
export type Db = {
  users: User[];
  sessions: Session[];
  customers: Customer[];
  technicians: Technician[];
  equipment: Equipment[];
  jobs: Job[];
  invoices: Invoice[];
  appointments: Appointment[];
  expenses: Expense[];
  counters: Record<string, number>;
};

// Vercel and other serverless platforms may have a read-only project directory.
// Use an ephemeral temp directory there; local development keeps .data/db.json.
const FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "furnace-ac-experts", "db.json")
  : path.join(process.cwd(), ".data", "db.json");
// On globalThis so hot reloads in development share one copy.
const g = globalThis as typeof globalThis & { __db?: Promise<Db>; __queue?: Promise<unknown> };

async function save(db: Db) {
  const json = JSON.stringify(db, null, 1);
  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    try {
      await writeFile(`${FILE}.tmp`, json);
      await rename(`${FILE}.tmp`, FILE);
    } catch {
      await writeFile(FILE, json);
    }
  } catch {
    // Serverless project filesystems can be read-only. Keep this instance in memory.
  }
}

async function load(): Promise<Db> {
  let text: string;
  try {
    text = await readFile(FILE, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") {
      const db = seed();
      g.__db = Promise.resolve(db);
      return db;
    }
    const db = seed();
    await save(db);
    return db;
  }
  return JSON.parse(text);
}

/** Read-only view of the data. Never modify what this returns; use transaction(). */
export function read(): Promise<Db> {
  g.__db ??= load().catch((e) => {
    g.__db = undefined;
    throw e;
  });
  return g.__db;
}

/** Runs changes one at a time on a copy. If `change` throws, nothing is saved. */
export function transaction<T>(change: (db: Db) => T): Promise<T> {
  const run = async () => {
    const draft = structuredClone(await read());
    const result = change(draft);
    await save(draft);
    g.__db = Promise.resolve(draft);
    return result;
  };
  const next = (g.__queue ?? Promise.resolve()).then(run, run);
  g.__queue = next.catch(() => {});
  return next;
}

export function nextId(db: Db, prefix: string, digits = 0) {
  db.counters[prefix] = (db.counters[prefix] ?? 0) + 1;
  return `${prefix}-${String(db.counters[prefix]).padStart(digits, "0")}`;
}
