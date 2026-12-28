import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { CreateStorefrontInput, Storefront } from "@/types/storefront";

const globalForDb = globalThis as unknown as {
  __speakmeDb?: DatabaseSync;
};

function getDbPath(): string {
  if (process.env.SPEAKME_DB_PATH) {
    return process.env.SPEAKME_DB_PATH;
  }
  return path.join(process.cwd(), "data", "speakme.db");
}

export function getDb(): DatabaseSync {
  if (globalForDb.__speakmeDb) {
    return globalForDb.__speakmeDb;
  }

  const dbPath = getDbPath();
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  const journalMode =
    process.env.SPEAKME_SQLITE_JOURNAL_MODE ||
    (process.env.NODE_ENV === "production" ? "DELETE" : "WAL");

  db.exec(`
    PRAGMA journal_mode = ${journalMode};
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      template_id TEXT NOT NULL,
      language TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores (slug);
    CREATE INDEX IF NOT EXISTS idx_stores_phone ON stores (phone);
    CREATE INDEX IF NOT EXISTS idx_stores_created_at ON stores (created_at DESC);
  `);

  globalForDb.__speakmeDb = db;
  return db;
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return base || "my-shop";
}

export function isSlugAvailable(slug: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT 1 FROM stores WHERE slug = ? LIMIT 1")
    .get(slug);
  return !row;
}

export function suggestUniqueSlug(baseInput: string): string {
  const base = slugify(baseInput);
  if (isSlugAvailable(base)) {
    return base;
  }

  for (let i = 2; i <= 20; i++) {
    const candidate = `${base}-${i}`;
    if (isSlugAvailable(candidate)) {
      return candidate;
    }
  }

  const suffix = crypto.randomBytes(2).toString("hex");
  return `${base}-${suffix}`;
}

export function createStoreWithUniqueSlug(
  input: CreateStorefrontInput
): Storefront {
  const db = getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const baseSlug = slugify(
    input.slug ||
      `${input.business.name} ${input.location.landmark || ""}`.trim()
  );

  const insertStmt = db.prepare(`
    INSERT INTO stores (id, slug, template_id, language, phone, data, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN IMMEDIATE");
  try {
    let finalSlug = baseSlug;
    let attempt = 1;

    while (!isSlugAvailable(finalSlug)) {
      attempt += 1;
      finalSlug =
        attempt <= 20
          ? `${baseSlug}-${attempt}`
          : `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const store: Storefront = {
      ...input,
      id,
      slug: finalSlug,
      createdAt: now,
      updatedAt: now,
    };

    insertStmt.run(
      store.id,
      store.slug,
      store.templateId,
      store.language,
      store.contact.phone || "",
      JSON.stringify(store),
      store.createdAt,
      store.updatedAt
    );

    db.exec("COMMIT");
    return store;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getStoreBySlug(slug: string): Storefront | null {
  const db = getDb();
  const row = db
    .prepare("SELECT data FROM stores WHERE slug = ? LIMIT 1")
    .get(slug) as { data: string } | undefined;

  return row ? (JSON.parse(row.data) as Storefront) : null;
}

export function listStores(limit = 50): Storefront[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT data FROM stores ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Array<{ data: string }>;

  return rows.map((row) => JSON.parse(row.data) as Storefront);
}

export function updateStoreBySlug(
  slug: string,
  patch: Partial<Omit<Storefront, "id" | "slug" | "createdAt">>
): Storefront | null {
  const existing = getStoreBySlug(slug);
  if (!existing) return null;

  const updated: Storefront = {
    ...existing,
    ...patch,
    id: existing.id,
    slug: existing.slug,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  const db = getDb();
  db.prepare(
    `UPDATE stores
     SET template_id = ?, language = ?, phone = ?, data = ?, updated_at = ?
     WHERE slug = ?`
  ).run(
    updated.templateId,
    updated.language,
    updated.contact.phone || "",
    JSON.stringify(updated),
    updated.updatedAt,
    slug
  );

  return updated;
}
