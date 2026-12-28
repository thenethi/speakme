import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "speakme-e2e-"));
const dbPath = path.join(tmpDir, "test.db");

const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA journal_mode = WAL;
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
`);

function slugify(input) {
  return (
    input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "my-shop"
  );
}

function createStore(name, area, templateId, lang) {
  const baseSlug = slugify(`${name} ${area}`);
  db.exec("BEGIN IMMEDIATE");
  try {
    let finalSlug = baseSlug;
    let attempt = 1;
    while (db.prepare("SELECT 1 FROM stores WHERE slug = ?").get(finalSlug)) {
      attempt += 1;
      finalSlug = `${baseSlug}-${attempt}`;
    }
    const now = new Date().toISOString();
    const id = `${finalSlug}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    const payload = { id, slug: finalSlug, templateId, language: lang, name };
    db.prepare(
      "INSERT INTO stores (id, slug, template_id, language, phone, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(id, finalSlug, templateId, lang, "+919876543210", JSON.stringify(payload), now, now);
    db.exec("COMMIT");
    return payload;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

// 1. Onboard 3 distinct Indian MSMEs + 4th template
const kirana1 = createStore("Ramesh Kirana Store", "Kukatpally", "kirana-fresh", "hi-IN");
const salon = createStore("Sri Lakshmi Beauty Studio", "Madhapur", "salon-luxe", "te-IN");
const tiffin = createStore("Amma Home Tiffin", "Adyar", "food-warm", "ta-IN");
const tailor = createStore("Classic Stitch Tailors", "Indiranagar", "service-pro", "kn-IN");

// 2. Test atomic unique slug collision handling
const kirana2 = createStore("Ramesh Kirana Store", "Kukatpally", "kirana-fresh", "hi-IN");
const kirana3 = createStore("Ramesh Kirana Store", "Kukatpally", "kirana-fresh", "hi-IN");

assert.equal(kirana1.slug, "ramesh-kirana-store-kukatpally");
assert.equal(kirana2.slug, "ramesh-kirana-store-kukatpally-2");
assert.equal(kirana3.slug, "ramesh-kirana-store-kukatpally-3");
assert.equal(salon.slug, "sri-lakshmi-beauty-studio-madhapur");
assert.equal(tiffin.slug, "amma-home-tiffin-adyar");
assert.equal(tailor.slug, "classic-stitch-tailors-indiranagar");

const count = db.prepare("SELECT COUNT(*) as c FROM stores").get().c;
assert.equal(count, 6);

db.close();
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log("E2E SQLite & Atomic Slug Collision Test PASSED (6/6 unique stores verified).");
