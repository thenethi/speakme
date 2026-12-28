import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "speakme-http-e2e-"));
const dbPath = path.join(tmpDir, "e2e.db");

const server = spawn(
  process.execPath,
  [path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(PORT), "-H", "127.0.0.1"],
  {
    env: { ...process.env, SPEAKME_DB_PATH: dbPath, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  }
);

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.status === 200) return;
    } catch {
      // Wait for server startup
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Next.js server did not start within timeout.");
}

try {
  await waitForServer();

  // 1. Verify core pages + favicons
  for (const route of ["/", "/create", "/my-stores", "/icon.svg", "/apple-icon"]) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
  }

  // 2. Publish 3 businesses + 1 duplicate-name collision test via live POST /api/stores
  const createPayload = (name, category, templateId) => ({
    templateId,
    language: "en-IN",
    business: { name, category, tagline: `Best ${category} in town` },
    location: { formattedAddress: "Hyderabad, India", lat: 17.45, lng: 78.39, landmark: "Kukatpally", googleMapsUrl: "https://www.google.com/maps?q=17.45,78.39", serviceRadiusKm: 3 },
    services: [{ title: "Popular Service", description: "Fast and reliable", startingPriceINR: 99, isAvailable: true }],
    contact: { phone: "+919876543210", whatsappNumber: "+919876543210" },
    operations: { openingHours: "8:00 AM - 10:00 PM", homeDelivery: true, acceptsUPI: true, acceptsCash: true },
    media: {},
    seo: { metaDescription: `${name} storefront`, keywords: [category] },
  });

  const r1 = await fetch(`${BASE}/api/stores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(createPayload("Ramesh Kirana", "Kirana", "kirana-fresh")),
  });
  assert.equal(r1.status, 201);
  const { store: s1 } = await r1.json();

  // Duplicate name collision test
  const r2 = await fetch(`${BASE}/api/stores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(createPayload("Ramesh Kirana", "Kirana", "kirana-fresh")),
  });
  assert.equal(r2.status, 201);
  const { store: s2 } = await r2.json();
  assert.notEqual(s1.slug, s2.slug, "Duplicate shop names must generate unique slugs");

  // 3. Verify SSR /s/[slug] & /s/[slug]/share + switching across all 4 templates
  for (const tpl of ["kirana-fresh", "salon-luxe", "food-warm", "service-pro"]) {
    const patchRes = await fetch(`${BASE}/api/stores/${s1.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: tpl }),
    });
    assert.equal(patchRes.status, 200);

    const pageRes = await fetch(`${BASE}/s/${s1.slug}`);
    assert.equal(pageRes.status, 200, `Template ${tpl} SSR failed`);
    const html = await pageRes.text();
    assert.ok(html.includes("Ramesh Kirana"), `Template ${tpl} missing business name`);
  }

  const shareRes = await fetch(`${BASE}/s/${s1.slug}/share`);
  assert.equal(shareRes.status, 200);

  console.log(
    `LIVE HTTP E2E PASSED: slugs=[${s1.slug}, ${s2.slug}], all 4 templates SSR 200, /share 200, /my-stores 200, favicons 200.`
  );
} finally {
  server.kill();
  await new Promise((r) => setTimeout(r, 400));
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    // Ignore Windows temp lock
  }
}
